import type { Snapshot, PropRules } from "../types";
import { sizeFromRisk } from "../risk";
export function planVWAP(s: Snapshot, rules: PropRules) {
  const IN_TREND_LONG = (s.EMA9 > s.EMA20) && (s.PRICE > s.VWAP);
  const IN_TREND_SHORT = (s.EMA9 < s.EMA20) && (s.PRICE < s.VWAP);
  const nearVWAP = Math.abs(s.PRICE - s.VWAP) <= 2.0;
  if (!(nearVWAP && (IN_TREND_LONG || IN_TREND_SHORT))) return null;

  if (IN_TREND_LONG) {
    const stopPts = Math.max(0.75, Math.min(2.0, s.PRICE - (s.VWAP - 0.5)));
    const { contracts, R, dpp, perContract } = sizeFromRisk(stopPts, rules, "ES");
    const entry = s.PRICE + 0.25;
    return {
      strategy: "VWAP_CONTINUATION", bias: "LONG",
      plan: { entry, stop: entry - stopPts, tp1: entry + stopPts, tp2: entry + 2*stopPts, trail: "1m swing lows", r_pts: stopPts },
      risk: { risk_per_trade_usd: R, dollars_per_point: dpp, contracts: { ES: contracts, MES: 0 }, risk_per_contract_usd: perContract },
      notes: ["VWAP pullback with EMAs aligned up; using 0.75–2.0pt stop."]
    };
  } else {
    const stopPts = Math.max(0.75, Math.min(2.0, (s.VWAP + 0.5) - s.PRICE));
    const { contracts, R, dpp, perContract } = sizeFromRisk(stopPts, rules, "ES");
    const entry = s.PRICE - 0.25;
    return {
      strategy: "VWAP_CONTINUATION", bias: "SHORT",
      plan: { entry, stop: entry + stopPts, tp1: entry - stopPts, tp2: entry - 2*stopPts, trail: "1m swing highs", r_pts: stopPts },
      risk: { risk_per_trade_usd: R, dollars_per_point: dpp, contracts: { ES: contracts, MES: 0 }, risk_per_contract_usd: perContract },
      notes: ["VWAP pullback with EMAs aligned down; using 0.75–2.0pt stop."]
    };
  }
}
