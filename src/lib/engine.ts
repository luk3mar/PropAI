import { Snapshot, PlanResponse, TradePlan, WaitResponse, NoTradeResponse, ErrorResponse } from "./types";

// Point value mapping per symbol
const POINT_VALUE: Record<string, number> = {
  ES: 50, MES: 5, NQ: 20, MNQ: 2, YM: 5, MYM: 0.5, RTY: 50, M2K: 5
};

// Helper functions
function pointValue(symbolRaw: string): number {
  const sym = symbolRaw.replace(/[^A-Z]/g, "");
  if (sym.startsWith("MES")) return 5;
  if (sym.startsWith("ES")) return 50;
  if (sym.startsWith("MNQ")) return 2;
  if (sym.startsWith("NQ")) return 20;
  if (sym.startsWith("MYM")) return 0.5;
  if (sym.startsWith("YM")) return 5;
  if (sym.startsWith("M2K")) return 5;
  if (sym.startsWith("RTY")) return 50;
  return 50; // default
}

function tickSize(s: Snapshot): number {
  return s.TICK ?? 0.25;
}

function snap(x: number, s: Snapshot): number {
  const tick = tickSize(s);
  return Math.round(x / tick) * tick;
}

function timeNum(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  if (hours === undefined || minutes === undefined) {
    return 0; // Return 0 for invalid time format
  }
  return hours * 100 + minutes;
}

function sameSideLong(s: Snapshot): boolean {
  return s.EMA9 > s.EMA20 && s.PRICE > s.VWAP;
}

function sameSideShort(s: Snapshot): boolean {
  return s.EMA9 < s.EMA20 && s.PRICE < s.VWAP;
}

function nearestOREdge(s: Snapshot): number {
  return Math.abs(s.PRICE - s.OR_HIGH) < Math.abs(s.PRICE - s.OR_LOW) ? s.OR_HIGH : s.OR_LOW;
}

// Parse and derive missing values
function parseAndDerive(s: Snapshot): Snapshot {
  const derived = { ...s };
  
  // Calculate OR_HEIGHT if missing
  if (!derived.OR_HEIGHT) {
    derived.OR_HEIGHT = derived.OR_HIGH - derived.OR_LOW;
  }
  
  // Calculate EMA_SLOPE if missing
  if (!derived.EMA_SLOPE) {
    derived.EMA_SLOPE = (derived.EMA9 - derived.EMA20) / Math.max(0.25, derived.ATR5M);
  }
  
  // Calculate DIST_VWAP if missing
  if (!derived.DIST_VWAP) {
    derived.DIST_VWAP = Math.abs(derived.PRICE - derived.VWAP);
  }
  
  // Set TICK if missing
  if (!derived.TICK) {
    derived.TICK = 0.25;
  }
  
  return derived;
}

// Volatility regime determination
function volatilityRegime(s: Snapshot): { regime: "calm" | "normal" | "hot"; volFactor: number } {
  const orHeight = s.OR_HEIGHT ?? (s.OR_HIGH - s.OR_LOW);
  
  if (s.ATR5M > 7 || orHeight > 12) {
    return { regime: "hot", volFactor: 1.25 };
  } else if (s.ATR5M < 3 || orHeight < 4) {
    return { regime: "calm", volFactor: 0.8 };
  } else {
    return { regime: "normal", volFactor: 1.0 };
  }
}

// Global guardrails
function checkGuardrails(s: Snapshot): NoTradeResponse | null {
  const time = timeNum(s.TIME);
  
  // Time windows check
  const inAm = time >= 935 && time <= 1115;
  const inPm = time >= 1345 && time <= 1530;
  if (!inAm && !inPm) {
    return {
      status: "NO_TRADE",
      reason: "outside window",
      snapshot: s
    };
  }
  
  // VWAP chop check
  if (s.VWAP_CROSSES_60B !== undefined && s.VWAP_CROSSES_60B >= 6) {
    return {
      status: "NO_TRADE",
      reason: "VWAP chop",
      snapshot: s
    };
  }
  
  // OR quality check (for ORB strategy)
  const orHeight = s.OR_HEIGHT ?? (s.OR_HIGH - s.OR_LOW);
  if (orHeight < 3 || orHeight > 14) {
    // Note: This doesn't block other strategies, just ORB
  }
  
  return null;
}

// Strategy 1: ORB Retest
function checkORB(s: Snapshot, volFactor: number): TradePlan | NoTradeResponse | null {
  const time = timeNum(s.TIME);
  const orHeight = s.OR_HEIGHT ?? (s.OR_HIGH - s.OR_LOW);
  
  // Eligibility checks
  if (time > 1045) return null;
  if (orHeight < 3 || orHeight > 14) return null;
  
  // Check if price is outside OR by at least TICK
  const tick = tickSize(s);
  const breakUp = s.PRICE > s.OR_HIGH + 0;
  const breakDown = s.PRICE < s.OR_LOW - 0;
  
  if (!breakUp && !breakDown) return null;
  
  // Check VWAP proximity to OR edge (demote if too close)
  if (Math.abs(s.VWAP - nearestOREdge(s)) <= 2.0) {
    return null; // Demote ORB
  }
  
  // Calculate entry and stop
  let entry: number, stop: number;
  if (breakUp) {
    entry = s.OR_HIGH + tick;
    const stopPts = snap(Math.min(0.5 * orHeight, 1.2 * s.ATR5M) * volFactor, s);
    stop = entry - stopPts;
  } else {
    entry = s.OR_LOW - tick;
    const stopPts = snap(Math.min(0.5 * orHeight, 1.2 * s.ATR5M) * volFactor, s);
    stop = entry + stopPts;
  }
  
  // Calculate targets
  const stopPts = Math.abs(entry - stop);
  const tp1 = breakUp ? entry + stopPts : entry - stopPts;
  
  // TP2 based on regime
  const { regime } = volatilityRegime(s);
  let tp2R: number;
  if (regime === "calm") tp2R = 1.5;
  else if (regime === "normal") tp2R = 2.0;
  else tp2R = 2.5;
  
  const tp2 = breakUp ? entry + stopPts * tp2R : entry - stopPts * tp2R;
  
  // Position sizing
  const dollarPerPoint = pointValue(s.SYMBOL);
  const contracts = Math.floor(250 / (stopPts * dollarPerPoint));
  
  if (contracts < 1) {
    return {
      status: "NO_TRADE",
      reason: "risk too small for stop",
      snapshot: s
    };
  }
  
  return {
    status: "PLAN",
    snapshot: s,
    plan: {
      strategy: "ORB",
      regime,
      slope: s.EMA_SLOPE ?? 0,
      entry: snap(entry, s),
      stop: snap(stop, s),
      tp1: snap(tp1, s),
      tp2: snap(tp2, s),
      stopPts: snap(stopPts, s),
      contracts,
      notes: "TP1→BE; trail 1m swings; cancel if VWAP reclaimed."
    }
  };
}

// Strategy 2: VWAP Continuation
function checkVWAP(s: Snapshot, volFactor: number): TradePlan | NoTradeResponse | null {
  // Eligibility checks
  if (!sameSideLong(s) && !sameSideShort(s)) return null;
  
  const slope = s.EMA_SLOPE ?? 0;
  if (Math.abs(slope) < 0.30) return null;
  
  const distVwap = s.DIST_VWAP ?? Math.abs(s.PRICE - s.VWAP);
  if (distVwap > 0.6 * s.ATR5M) return null;
  
  // Calculate entry and stop
  const tick = tickSize(s);
  const long = sameSideLong(s);
  
  const entry = long ? s.VWAP + tick : s.VWAP - tick;
  const atrStop = Math.max(0.75, 0.35 * s.ATR5M) * volFactor;
  const stop = long ? entry - snap(atrStop, s) : entry + snap(atrStop, s);
  
  // Calculate targets
  const stopPts = Math.abs(entry - stop);
  const tp1 = long ? entry + stopPts : entry - stopPts;
  
  // TP2 R-multiple based on slope
  let tp2R: number;
  if (Math.abs(slope) >= 0.5) tp2R = 2.5;
  else if (Math.abs(slope) >= 0.2) tp2R = 2.0;
  else tp2R = 1.5;
  
  const tp2 = long ? entry + stopPts * tp2R : entry - stopPts * tp2R;
  
  // Position sizing
  const dollarPerPoint = pointValue(s.SYMBOL);
  const contracts = Math.floor(250 / (stopPts * dollarPerPoint));
  
  if (contracts < 1) {
    return {
      status: "NO_TRADE",
      reason: "risk too small for stop",
      snapshot: s
    };
  }
  
  const { regime } = volatilityRegime(s);
  
  return {
    status: "PLAN",
    snapshot: s,
    plan: {
      strategy: "VWAP",
      regime,
      slope,
      entry: snap(entry, s),
      stop: snap(stop, s),
      tp1: snap(tp1, s),
      tp2: snap(tp2, s),
      stopPts: snap(stopPts, s),
      contracts,
      notes: "TP1→BE; trail 1m swings; cancel if VWAP reclaimed."
    }
  };
}

// Strategy 3: 9/20 EMA Pullback
function checkEMA(s: Snapshot, volFactor: number): TradePlan | NoTradeResponse | null {
  // Eligibility checks
  if (!sameSideLong(s) && !sameSideShort(s)) return null;
  
  const slope = s.EMA_SLOPE ?? 0;
  if (Math.abs(slope) < 0.30) return null;
  
  // Calculate entry and stop
  const tick = tickSize(s);
  const long = sameSideLong(s);
  const anchor = s.EMA20;
  
  const entry = long ? anchor + tick : anchor - tick;
  const emaStop = Math.min(0.5 * s.ATR5M, 3.0) * volFactor;
  const stop = long ? entry - snap(emaStop, s) : entry + snap(emaStop, s);
  
  // Calculate targets
  const stopPts = Math.abs(entry - stop);
  const tp1 = long ? entry + stopPts : entry - stopPts;
  
  // TP2 based on slope and regime
  let tp2R: number;
  if (Math.abs(slope) >= 0.4) {
    tp2R = 2.5;
  } else {
    const { regime } = volatilityRegime(s);
    if (regime === "hot") tp2R = 2.5;
    else if (regime === "normal") tp2R = 2.0;
    else tp2R = 1.5;
  }
  
  const tp2 = long ? entry + stopPts * tp2R : entry - stopPts * tp2R;
  
  // Position sizing
  const dollarPerPoint = pointValue(s.SYMBOL);
  const contracts = Math.floor(250 / (stopPts * dollarPerPoint));
  
  if (contracts < 1) {
    return {
      status: "NO_TRADE",
      reason: "risk too small for stop",
      snapshot: s
    };
  }
  
  const { regime } = volatilityRegime(s);
  
  return {
    status: "PLAN",
    snapshot: s,
    plan: {
      strategy: "EMA",
      regime,
      slope,
      entry: snap(entry, s),
      stop: snap(stop, s),
      tp1: snap(tp1, s),
      tp2: snap(tp2, s),
      stopPts: snap(stopPts, s),
      contracts,
      notes: "TP1→BE; trail 1m swings; cancel if VWAP reclaimed."
    }
  };
}

// Main planning function
export function planFromSnapshot(snapshot: Snapshot, riskDollars = 250): PlanResponse {
  try {
    // Parse and derive missing values
    const s = parseAndDerive(snapshot);
    
    // Check global guardrails
    const guardrailCheck = checkGuardrails(s);
    if (guardrailCheck) return guardrailCheck;
    
    // Check for extreme levels (PDH/PDL proximity)
    const long = sameSideLong(s);
    if (long && s.PRICE >= s.PDH - 2.0) {
      return {
        status: "NO_TRADE",
        reason: "into PDH",
        snapshot: s
      };
    }
    if (!long && s.PRICE <= s.PDL + 2.0) {
      return {
        status: "NO_TRADE",
        reason: "into PDL",
        snapshot: s
      };
    }
    
    // Strategy selection order: ORB → VWAP → EMA
    const orbPlan = checkORB(s, volatilityRegime(s).volFactor);
    if (orbPlan) return orbPlan;
    
    const vwapPlan = checkVWAP(s, volatilityRegime(s).volFactor);
    if (vwapPlan) return vwapPlan;
    
    const emaPlan = checkEMA(s, volatilityRegime(s).volFactor);
    if (emaPlan) return emaPlan;
    
    // No clean setup found
    return {
      status: "WAIT",
      reason: "no clean setup",
      snapshot: s
    };
    
  } catch (error) {
    return {
      status: "ERROR",
      reason: error instanceof Error ? error.message : "Unknown error",
      snapshot: snapshot
    };
  }
}

// Legacy function for backward compatibility
export function planFromSnapshotLegacy(s: Snapshot, dollarsRisk = 250): any {
  return planFromSnapshot(s, dollarsRisk);
}
