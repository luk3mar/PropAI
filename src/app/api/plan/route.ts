import { NextRequest, NextResponse } from "next/server";
import { parseSnapshot, SnapshotSchema } from "@/lib/snapshot";
import { planFromSnapshot } from "@/lib/engine";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(()=>({}));
  const text: string | undefined = body.text ?? body.message ?? "";
  const dollarsRisk: number = body.risk ?? 250;

  if (!text) {
    return NextResponse.json({ error: "Missing 'text' (snapshot block)" }, { status: 400 });
  }

  // Parse the snapshot text
  const snap = parseSnapshot(text);
  
  if (!snap.ok) {
    return NextResponse.json({ 
      error: "Failed to parse snapshot",
      missing: snap.missing,
      raw: text
    }, { status: 422 });
  }

  // At this point, we have a valid snapshot
  const snapshot = snap.snapshot as any; // Type assertion since we know it's valid

  // Generate trade plan using our new engine
  const plan = planFromSnapshot(snapshot, dollarsRisk);
  return NextResponse.json({ plan, snapshot: snapshot });
}
