import { NextRequest, NextResponse } from "next/server";
import { planFromSnapshot } from "@/lib/engine";
import { parseAISnapshot } from "@/lib/snapshot";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const imageFile = form.get("image") as File | null;
    const risk = form.get("risk") as string;

    if (!imageFile) {
      return NextResponse.json({ error: "Missing image file" }, { status: 400 });
    }

    if (!imageFile.type.startsWith("image/")) {
      return NextResponse.json({ error: "File must be an image" }, { status: 400 });
    }

    // Convert image to base64 for OpenAI
    const imageBuffer = Buffer.from(await imageFile.arrayBuffer());
    const base64Image = imageBuffer.toString('base64');
    const mimeType = imageFile.type;

    // Get OpenAI API key
    const openaiApiKey = process.env.OPENAI_API_KEY;
    if (!openaiApiKey) {
      return NextResponse.json({ 
        error: "OpenAI API key not configured",
        note: "Please add OPENAI_API_KEY to your environment variables"
      }, { status: 500 });
    }

    // Call OpenAI Vision API to analyze the chart
    const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiApiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a professional futures trading analyst. Analyze this TradingView chart screenshot and extract key market data in the exact format specified.

IMPORTANT: You must respond with ONLY a JSON object containing the extracted data. No other text or explanation.

Required fields (all must be present):
- SYMBOL: The trading symbol (e.g., "ES1!", "MES1!")
- DATE: Current date in YYYY-MM-DD format
- SESSION: Trading session (e.g., "RTH", "GLOBEX")
- OR_START: Opening range start time (e.g., "09:30")
- OR_END: Opening range end time (e.g., "09:45")
- OR_HIGH: Opening range high price (numeric)
- OR_LOW: Opening range low price (numeric)
- VWAP: Volume Weighted Average Price (numeric)
- EMA9: 9-period Exponential Moving Average (numeric)
- EMA20: 20-period Exponential Moving Average (numeric)
- PDH: Previous Day High (numeric)
- PDL: Previous Day Low (numeric)
- ATR5M: 5-minute Average True Range (numeric)
- PRICE: Current price (numeric)
- TIME: Current time in HH:MM format (24-hour)

Optional fields (include if visible):
- OR_HEIGHT: Opening range height (OR_HIGH - OR_LOW)
- DIST_VWAP: Distance from current price to VWAP
- EMA_SLOPE: Slope between EMA9 and EMA20
- VWAP_CROSSES_60B: Number of VWAP crosses in last 60 bars
- TICK: Tick size (default 0.25 for ES/MES)

Example response format:
{
  "SYMBOL": "ES1!",
  "DATE": "2025-01-15",
  "SESSION": "RTH",
  "OR_START": "09:30",
  "OR_END": "09:45",
  "OR_HIGH": 6454.50,
  "OR_LOW": 6445.75,
  "VWAP": 6448.00,
  "EMA9": 6438.75,
  "EMA20": 6441.00,
  "PDH": 6491.50,
  "PDL": 6371.75,
  "ATR5M": 4.25,
  "PRICE": 6444.25,
  "TIME": "10:15",
  "OR_HEIGHT": 8.75,
  "DIST_VWAP": 3.75,
  "EMA_SLOPE": -0.30,
  "TICK": 0.25
}

If you cannot determine any required field, estimate based on visible chart patterns and market context. All numeric values should be realistic for ES/MES futures trading.`
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Analyze this TradingView chart and extract the market data in the exact JSON format specified above. Look for price levels, indicators, and time information."
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:${mimeType};base64,${base64Image}`,
                  detail: "high"
                }
              }
            ]
          }
        ],
        max_tokens: 1000,
        temperature: 0.1
      })
    });

    if (!openaiResponse.ok) {
      const errorData = await openaiResponse.json();
      console.error("OpenAI API error:", errorData);
      return NextResponse.json({ 
        error: "Failed to analyze image with AI",
        details: errorData
      }, { status: 500 });
    }

    const openaiData = await openaiResponse.json();
    const aiResponse = openaiData.choices[0]?.message?.content;

    if (!aiResponse) {
      return NextResponse.json({ error: "No response from AI analysis" }, { status: 500 });
    }

    // Extract JSON from AI response
    let extractedData;
    try {
      // Try to find JSON in the response
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        extractedData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found in AI response");
      }
    } catch (parseError) {
      console.error("Failed to parse AI response:", aiResponse);
      return NextResponse.json({ 
        error: "Failed to parse AI analysis",
        rawResponse: aiResponse
      }, { status: 500 });
    }

    // Parse and validate the extracted data
    const parsedSnapshot = parseAISnapshot(extractedData);
    if (!parsedSnapshot.ok) {
      return NextResponse.json({ 
        error: "Missing required fields from AI analysis",
        missing: parsedSnapshot.missing,
        extractedData
      }, { status: 422 });
    }

    // At this point, we have a valid snapshot
    const snapshot = parsedSnapshot.snapshot as any; // Type assertion since we know it's valid

    // Generate trade plan using our new engine
    const plan = planFromSnapshot(snapshot, Number(risk) || 250);

    return NextResponse.json({
      success: true,
      extractedData,
      plan,
      aiAnalysis: {
        model: "gpt-4o",
        tokens: openaiData.usage?.total_tokens || 0
      }
    });

  } catch (error) {
    console.error("Image analysis error:", error);
    return NextResponse.json({ 
      error: "Internal server error during image analysis",
      details: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 });
  }
}
