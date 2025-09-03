import { z } from "zod";

export const SnapshotSchema = z.object({
  SYMBOL: z.string(),
  DATE: z.string(),
  SESSION: z.string(),
  OR_START: z.string(),
  OR_END: z.string(),
  OR_HIGH: z.coerce.number(),
  OR_LOW: z.coerce.number(),
  VWAP: z.coerce.number(),
  EMA9: z.coerce.number(),
  EMA20: z.coerce.number(),
  PDH: z.coerce.number(),
  PDL: z.coerce.number(),
  ATR5M: z.coerce.number(),
  PRICE: z.coerce.number(),
  TIME: z.string(),
  // Optional fields
  OR_HEIGHT: z.coerce.number().optional(),
  DIST_VWAP: z.coerce.number().optional(),
  EMA_SLOPE: z.coerce.number().optional(),
  VWAP_CROSSES_60B: z.coerce.number().optional(),
  TICK: z.coerce.number().optional(),
  OR_TZ: z.string().optional(),
  EXCHANGE_TZ: z.string().optional(),
});

export type Snapshot = z.infer<typeof SnapshotSchema>;

export function parseSnapshot(raw: string) {
  // Keep only the block if extra text is around
  const start = raw.indexOf("# PROP-AI SNAPSHOT");
  const slice = start >= 0 ? raw.slice(start) : raw;
  const lines = slice
    .split(/\r?\n/)
    .map(s => s.trim())
    .filter(Boolean);

  const kv: Record<string, string> = {};
  for (const line of lines) {
    const m = line.match(/^([A-Z0-9_]+)\s*[:=]\s*(.+)$/); // accept ":" or "="
    if (!m) continue;
    let [, key, val] = m;
    if (!key || !val) continue;

    // OCR cleanups:
    val = val!
      .replace(/O(?=\d)/g, "0")
      .replace(/S(?=\d)/g, "5");

    // Normalize time like 0930 -> 09:30
    if ((key === "OR_START" || key === "OR_END" || key === "TIME") && /^\d{4}$/.test(val)) {
      val = val.slice(0, 2) + ":" + val.slice(2, 4);
    }

    kv[key] = val!;
  }

  const result = SnapshotSchema.safeParse(kv);
  const missing = result.success ? [] :
    result.error.issues.map(i => (i.path[0] as string));

  return {
    ok: result.success,
    missing,
    snapshot: result.success ? result.data : (kv as Partial<Snapshot>)
  };
}

// New function for parsing AI-extracted data
export function parseAISnapshot(aiData: any) {
  try {
    // Validate required fields
    const requiredFields = [
      "SYMBOL", "DATE", "SESSION", "OR_START", "OR_END",
      "OR_HIGH", "OR_LOW", "VWAP", "EMA9", "EMA20",
      "PDH", "PDL", "ATR5M", "PRICE", "TIME"
    ];

    const missingFields = requiredFields.filter(field => !aiData[field]);
    if (missingFields.length > 0) {
      return {
        ok: false,
        missing: missingFields,
        snapshot: aiData as Partial<Snapshot>
      };
    }

    // Parse the data
    const result = SnapshotSchema.safeParse(aiData);
    const missing = result.success ? [] :
      result.error.issues.map(i => (i.path[0] as string));

    return {
      ok: result.success,
      missing,
      snapshot: result.success ? result.data : (aiData as Partial<Snapshot>)
    };
  } catch (error) {
    return {
      ok: false,
      missing: ["parsing_error"],
      snapshot: aiData as Partial<Snapshot>
    };
  }
}
