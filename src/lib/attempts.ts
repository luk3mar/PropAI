export function remainingAttempts(strategy: "ORB_15_30"|"VWAP_CONTINUATION"|"EMA_9_20_PULLBACK", state: any, rules: any) {
  const map = { ORB_15_30: "ORB", VWAP_CONTINUATION: "VWAP", EMA_9_20_PULLBACK: "EMA" } as const;
  const used = state.attempts_today[strategy] ?? 0;
  const cap = rules.max_attempts[map[strategy]];
  return Math.max(0, cap - used);
}
