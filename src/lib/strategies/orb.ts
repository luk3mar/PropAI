import type { Snapshot, PropRules } from "../types";
import { sizeFromRisk } from "../risk";
export function planORB(s: Snapshot, rules: PropRules) {
  const OR_HEIGHT = s.OR_HIGH - s.OR_LOW;
  if (OR_HEIGHT < 3 || OR_HEIGHT > 12) return null;
  // Pick direction by context: favor breakout in direction where PRICE is closer to which boundary got probed last.
  const longBias = (s.PRICE >= (s.OR_LOW + OR_HEIGHT*0.6));
  const dir = longBias ? "LONG" : "SHORT" as const;
  if (dir === "LONG") {
    const stopCandidate = Math.max(s.OR_HIGH - OR_HEIGHT*0.5, s.OR_LOW);
    const stopPts = Math.max(0.5, s.OR_HIGH - stopCandidate);
    const { contracts, R, dpp, perContract } = sizeFromRisk(stopPts, rules, "ES");
    const entry = s.OR_HIGH + 0.25;
    return {
      strategy: "ORB_15_30", bias: "LONG",
      plan: { entry, stop: stopCandidate, tp1: entry + stopPts, tp2: entry + stopPts*2, trail: "5m swing lows / VWAP hold", r_pts: stopPts },
      risk: { risk_per_trade_usd: R, dollars_per_point: dpp, contracts: { ES: contracts, MES: 0 }, risk_per_contract_usd: perContract },
      notes: [`OR height=${OR_HEIGHT.toFixed(2)}; using 0.5*OR stop or OR_LOW.`]
    };
  } else {
    const stopCandidate = Math.min(s.OR_LOW + OR_HEIGHT*0.5, s.OR_HIGH);
    const stopPts = Math.max(0.5, stopCandidate - s.OR_LOW);
    const { contracts, R, dpp, perContract } = sizeFromRisk(stopPts, rules, "ES");
    const entry = s.OR_LOW - 0.25;
    return {
      strategy: "ORB_15_30", bias: "SHORT",
      plan: { entry, stop: stopCandidate, tp1: entry - stopPts, tp2: entry - stopPts*2, trail: "5m swing highs / VWAP hold", r_pts: stopPts },
      risk: { risk_per_trade_usd: R, dollars_per_point: dpp, contracts: { ES: contracts, MES: 0 }, risk_per_contract_usd: perContract },
      notes: [`OR height=${OR_HEIGHT.toFixed(2)}; using 0.5*OR stop or OR_HIGH.`]
    };
  }
}
