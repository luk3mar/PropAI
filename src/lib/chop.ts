import type { Snapshot } from "./types";
export function isChopApprox(s: Snapshot): boolean {
  // Simple heuristic: tiny OR (<3) or VWAP distance near zero AND very small ATR.
  const orH = s.OR_HIGH - s.OR_LOW;
  const dist = Math.abs(s.PRICE - s.VWAP);
  const tinyOR = orH < 3;
  const flatATR = s.ATR5M < 2;
  return (tinyOR && dist < 0.5) || flatATR;
}
