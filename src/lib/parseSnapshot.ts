import type { Snapshot } from "./types";
const reqKeys = ["SYMBOL","DATE","SESSION","OR_START","OR_END","OR_HIGH","OR_LOW","VWAP","EMA9","EMA20","PDH","PDL","ATR5M","PRICE","TIME"] as const;
export function parseSnapshot(text: string): { data?: Snapshot; error?: string; fix?: string } {
  if (!/#\s*PROP-AI SNAPSHOT v1/.test(text)) {
    return { error: "Snapshot header '# PROP-AI SNAPSHOT v1' not found.", fix: "Enable the Pine overlay and include the printed block in your screenshot or paste the text." };
  }
  const obj: any = {};
  for (const k of reqKeys) {
    const re = new RegExp(`${k}\\s*=\\s*([^\\n\\r]+)`);
    const m = text.match(re);
    if (!m) return { error: `Missing field: ${k}`, fix: "Use the provided Pine overlay without edits." };
    obj[k] = m[1]!.trim();
  }
  // numeric conversions
  const numKeys = ["OR_HIGH","OR_LOW","VWAP","EMA9","EMA20","PDH","PDL","ATR5M","PRICE"] as const;
  for (const k of numKeys) {
    const v = Number(obj[k]);
    if (!isFinite(v)) return { error: `Invalid number for ${k}`, fix: "Ensure Pine prints numeric values with default format." };
    obj[k] = v;
  }
  // sanity checks
  if (!(obj.OR_HIGH > obj.OR_LOW)) return { error: "OR_HIGH must be > OR_LOW", fix: "Wait for OR to freeze; don't crop values." };
  return { data: obj as Snapshot };
}
