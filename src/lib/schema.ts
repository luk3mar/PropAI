import { z } from "zod";
export const AttemptsSchema = z.object({
  ORB_15_30: z.number().nonnegative(),
  VWAP_CONTINUATION: z.number().nonnegative(),
  EMA_9_20_PULLBACK: z.number().nonnegative()
});
export const PropRulesSchema = z.object({
  account_equity: z.number().positive(),
  profit_target: z.number().positive(),
  daily_loss_limit: z.number().positive(),
  trailing_dd: z.number().positive(),
  risk_pct_of_daily: z.number().min(0.05).max(0.5),
  max_trades_per_day: z.number().int().positive(),
  max_attempts: z.object({ ORB: z.number().int().nonnegative(), VWAP: z.number().int().nonnegative(), EMA: z.number().int().nonnegative() }),
  news_embargo_min: z.number().int().nonnegative(),
  trade_windows_et: z.array(z.tuple([z.string(), z.string()])),
  contract_caps: z.object({ ES: z.number().int().nonnegative(), MES: z.number().int().nonnegative() })
});
export const PlanInputSchema = z.object({
  snapshot_text: z.string().min(10),
  PropRules: PropRulesSchema,
  state: z.object({ attempts_today: AttemptsSchema, realized_pnl_usd: z.number() })
});
