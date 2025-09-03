"use client";
import { create } from "zustand";
import type { PropRules } from "@/lib/types";
const DEFAULT: PropRules = {
  account_equity: 50000,
  profit_target: 3000,
  daily_loss_limit: 1000,
  trailing_dd: 2000,
  risk_pct_of_daily: 0.25,
  max_trades_per_day: 3,
  max_attempts: { ORB: 1, VWAP: 2, EMA: 2 },
  news_embargo_min: 10,
  trade_windows_et: [["09:35","11:00"],["13:30","15:30"]],
  contract_caps: { ES: 2, MES: 30 }
};
type Store = { rules: PropRules; setRules: (r: PropRules)=>void; resetDefault: ()=>void; };
export const useRules = create<Store>((set)=>({
  rules: DEFAULT,
  setRules: (r) => set({ rules: r }),
  resetDefault: () => set({ rules: DEFAULT })
}));
