import { NextRequest, NextResponse } from "next/server";
import { parseSnapshot, SnapshotSchema } from "@/lib/snapshot";
import { planFromSnapshot } from "@/lib/engine";

export const runtime = "nodejs";

// Optional: secure with a token in the URL or header for each user
export async function POST(req: NextRequest) {
  const body = await req.json().catch(()=>({}));
  const message: string = body.message || body.text || "";
  if (!message) return NextResponse.json({ error: "Missing 'message'" }, { status: 400 });

  const { ok, snapshot, missing } = parseSnapshot(message);
  if (!ok) return NextResponse.json({ error: "Invalid snapshot", missing, snapshot }, { status: 422 });

  const parsed = SnapshotSchema.parse(snapshot);
  const plan = planFromSnapshot(parsed, body.risk ?? 250);

  // return plan; in production you might store it & notify the user session
  return NextResponse.json({ received: true, plan, snapshot: parsed });
}
