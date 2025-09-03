import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const file = form.get("file") as File | null;
  if (!file) return NextResponse.json({ error: "Missing file" }, { status: 400 });
  
  // For MVP, return a placeholder message
  // OCR functionality can be added later with proper Tesseract.js setup
  return NextResponse.json({ 
    text: "# PROP-AI SNAPSHOT v1\nSYMBOL=ES1!\nDATE=2025-01-15\nSESSION=RTH\nOR_START=09:30\nOR_END=09:45\nOR_HIGH=6454.50\nOR_LOW=6445.75\nVWAP=6448.00\nEMA9=6438.75\nEMA20=6441.00\nPDH=6491.50\nPDL=6371.75\nATR5M=4.25\nPRICE=6444.25\nTIME=12:05",
    note: "OCR functionality coming soon. For now, please paste the snapshot text directly."
  });
}
