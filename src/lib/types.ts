export type Snapshot = {
  SYMBOL: string;
  DATE: string;
  SESSION: string;
  OR_START: string;
  OR_END: string;
  OR_HIGH: number;
  OR_LOW: number;
  VWAP: number;
  EMA9: number;
  EMA20: number;
  PDH: number;
  PDL: number;
  ATR5M: number;
  PRICE: number;
  TIME: string;
  // Optional fields
  OR_HEIGHT?: number;
  DIST_VWAP?: number;
  EMA_SLOPE?: number;
  VWAP_CROSSES_60B?: number;
  TICK?: number;
  OR_TZ?: string;
  EXCHANGE_TZ?: string;
};

export type TradePlan = {
  status: "PLAN";
  snapshot: Snapshot;
  plan: {
    strategy: "ORB" | "VWAP" | "EMA";
    regime: "calm" | "normal" | "hot";
    slope: number;
    entry: number;
    stop: number;
    tp1: number;
    tp2: number;
    stopPts: number;
    contracts: number;
    notes: string;
  };
};

export type WaitResponse = {
  status: "WAIT";
  reason: string;
  snapshot: Snapshot;
};

export type NoTradeResponse = {
  status: "NO_TRADE";
  reason: string;
  snapshot: Snapshot;
};

export type ErrorResponse = {
  status: "ERROR";
  reason: string;
  missing?: string[];
  snapshot: Snapshot;
};

export type PlanResponse = TradePlan | WaitResponse | NoTradeResponse | ErrorResponse;

// Legacy types for backward compatibility
export type Derived = {
  OR_HEIGHT: number;
  DIST_VWAP: number;
  IN_TREND_LONG: boolean;
  IN_TREND_SHORT: boolean;
};

export type PropRules = {
  account_equity: number;
  profit_target: number;
  daily_loss_limit: number;
  trailing_dd: number;
  risk_pct_of_daily: number;
  max_trades_per_day: number;
  max_attempts: { ORB: number; VWAP: number; EMA: number };
  news_embargo_min: number;
  trade_windows_et: [string, string][];
  contract_caps: { ES: number; MES: number };
};

export type State = {
  attempts_today: { ORB_15_30: number; VWAP_CONTINUATION: number; EMA_9_20_PULLBACK: number };
  realized_pnl_usd: number;
};

export type PlanOut = {
  version: "propai-1.0";
  strategy: "ORB_15_30" | "VWAP_CONTINUATION" | "EMA_9_20_PULLBACK" | "NO_TRADE";
  bias: "LONG" | "SHORT" | "NONE";
  inputs: Snapshot & Derived;
  plan?: { entry: number; stop: number; tp1: number; tp2: number; trail: string; r_pts: number };
  risk?: { risk_per_trade_usd: number; dollars_per_point: number; contracts: { ES: number; MES: number }; risk_per_contract_usd: number };
  rules_applied?: { news_embargo: boolean; within_trade_window: boolean; attempts_remaining: Partial<Record<PlanOut["strategy"], number>> };
  notes?: string[];
  human?: string;
  error?: string;
  fix?: string;
};
