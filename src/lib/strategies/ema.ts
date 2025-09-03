import type { Snapshot, PropRules } from "../types";
import { sizeFromRisk } from "../risk";
export function planEMA(s: Snapshot, rules: PropRules) {
  const trendUp = (s.EMA9 > s.EMA20) && (s.PRICE > s.VWAP);
  const trendDn = (s.EMA9 < s.EMA20) && (s.PRICE < s.VWAP);
  const emaGap = Math.abs(s.EMA9 - s.EMA20);
  const braided = emaGap < 0.25;
  if (braided || !(trendUp || trendDn)) return null;

  if (trendUp) {
    // assume pullback land near EMA20; use 2.5–3.0pt stop if tighter than swing (approx here)
    const stopPts = 2.5;
    const { contracts, R, dpp, perContract } = sizeFromRisk(stopPts, rules, "ES");
    const entry = s.PRICE + 0.25;
    return {
      strategy: "EMA_9_20_PULLBACK", bias: "LONG",
      plan: { entry, stop: entry - stopPts, tp1: entry + stopPts, tp2: entry + 2*stopPts, trail: "EMA9 / 5m swing lows", r_pts: stopPts },
      risk: { risk_per_trade_usd: R, dollars_per_point: dpp, contracts: { ES: contracts, MES: 0 }, risk_per_contract_usd: perContract },
      notes: ["9>20 with VWAP below; using fixed 2.5pt stop if tighter than structure."]
    };
  } else {
    const stopPts = 2.5;
    const { contracts, R, dpp, perContract } = sizeFromRisk(stopPts, rules, "ES");
    const entry = s.PRICE - 0.25;
    return {
      strategy: "EMA_9_20_PULLBACK", bias: "SHORT",
      plan: { entry, stop: entry + stopPts, tp1: entry - stopPts, tp2: entry - 2*stopPts, trail: "EMA9 / 5m swing highs", r_pts: stopPts },
      risk: { risk_per_trade_usd: R, dollars_per_point: dpp, contracts: { ES: contracts, MES: 0 }, risk_per_contract_usd: perContract },
      notes: ["9<20 with VWAP above; using fixed 2.5pt stop if tighter than structure."]
    };
  }
}
