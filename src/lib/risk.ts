import type { PropRules } from "./types";
export function dollarsPerPoint(symbol: string) {
  return symbol.startsWith("ES") ? 50 : symbol.startsWith("MES") ? 5 : 50;
}
export function sizeFromRisk(stopPts: number, rules: PropRules, symbol: string) {
  const dpp = dollarsPerPoint(symbol);
  const R = rules.risk_pct_of_daily * rules.daily_loss_limit;
  const perContract = stopPts * dpp;
  const contracts = Math.max(0, Math.floor(R / Math.max(0.25, perContract))); // avoid /0; min 0.25pt sanity
  const cap = symbol.startsWith("ES") ? rules.contract_caps.ES : rules.contract_caps.MES;
  return { contracts: Math.min(contracts, cap), R, dpp, perContract };
}
