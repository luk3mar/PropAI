# Prop AI - Educational Prop Trading Coach

A streamlined web application that analyzes TradingView market snapshots and generates objective trade plans using systematic strategies.

## 🚀 Quick Start

```bash
npm install
npm run dev
```

### OpenAI API Setup

1. Get your API key from [OpenAI Platform](https://platform.openai.com/api-keys)
2. Create a `.env.local` file in the project root:
```bash
OPENAI_API_KEY=your_actual_api_key_here
```
3. Restart the development server

Visit `http://localhost:3000` to get started.

## ✨ Features

- **AI-Powered Image Analysis**: Upload TradingView chart screenshots for intelligent analysis
- **Three Strategies**: ORB (Opening Range Breakout), VWAP continuation, and EMA pullback
- **Instant Plans**: Get precise entry, stop, and target levels with position sizing
- **Risk Management**: Automatic risk calculation and contract sizing
- **TradingView Integration**: Webhook support for automated alerts
- **Drag & Drop Interface**: Modern, intuitive image upload experience

## 📊 How It Works

1. **Upload Chart**: Drag & drop a TradingView chart screenshot
2. **AI Analysis**: Our AI analyzes the chart and extracts key market data
3. **Trade Plan**: Receive objective entry, stop, targets and position sizing

## 🎯 Trading Strategies

### ORB (Opening Range Breakout)
- **Timing**: Before 10:45 AM ET
- **Setup**: 3-14 point opening range
- **Entry**: Break above/below range + retest
- **Stop**: 50% of range or ATR-based
- **Targets**: 1R and 2R with trailing

### VWAP Continuation
- **Setup**: Price within 0.6×ATR of VWAP
- **Filter**: EMAs aligned with trend
- **Entry**: HL/LH break at VWAP
- **Stop**: 0.75-2.0 points (ATR-based)
- **Trail**: 1-minute swing levels

### EMA 9/20 Pullback
- **Setup**: Clear EMA separation, trend side of VWAP
- **Entry**: Pullback to EMA20
- **Stop**: Fixed 2.5 points or ATR-based
- **Trail**: EMA9 or 5-minute swings

## 🔧 API Endpoints

### POST `/api/analyze-image`
Analyze TradingView chart screenshots with AI and generate trade plans.

**Input:**
```json
FormData with:
- image: Chart screenshot file
- risk: Risk per trade amount
```

**Output:**
```json
{
  "plan": {
    "status": "PLAN",
    "entry": 6445.5,
    "stop": 6450,
    "tp1": 6441,
    "tp2": 6436.5,
    "stopPts": 4.5,
    "contracts": 1,
    "meta": {
      "strategy": "ORB",
      "regime": "normal"
    }
  }
}
```

### POST `/api/webhook/tradingview`
Webhook endpoint for TradingView alerts.

### POST `/api/plan`
Generate trade plans from snapshot text (legacy endpoint).

### POST `/api/ocr`
Image-to-text conversion (legacy endpoint).

## 📱 TradingView Integration

1. Copy the Pine Script from `pine/prop_ai_snapshot_v1.pine`
2. Paste into TradingView Pine Editor
3. Add to chart
4. Copy the snapshot block or enable alerts

## ⚠️ Important Disclaimer

**This is an educational tool only, not financial advice.** Futures trading involves substantial risk of loss. Past performance does not guarantee future results. Always verify signals with your own market analysis and use proper risk management.

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, TailwindCSS
- **Backend**: Next.js API Routes
- **Validation**: Zod schemas
- **Image Processing**: Sharp + Tesseract.js (OCR coming soon)

## 📁 Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── plan/route.ts      # Trade plan generation
│   │   ├── ocr/route.ts       # Image OCR processing
│   │   └── webhook/tradingview/route.ts  # TradingView alerts
│   ├── analyze/page.tsx       # Analysis interface
│   ├── tutorial/page.tsx      # Usage guide
│   └── page.tsx               # Home page
├── lib/
│   ├── snapshot.ts            # Snapshot parsing
│   └── engine.ts              # Strategy logic
└── components/                 # UI components
```

## 🚧 Development

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run typecheck    # TypeScript checking
npm run lint         # ESLint checking
```

## 📈 Example Usage

Test with this sample snapshot:

```
# PROP-AI SNAPSHOT v1
SYMBOL=ES1!
DATE=2025-01-15
SESSION=RTH
OR_START=09:30
OR_END=09:45
OR_HIGH=6454.50
OR_LOW=6445.75
VWAP=6448.00
EMA9=6438.75
EMA20=6441.00
PDH=6491.50
PDL=6371.75
ATR5M=4.25
PRICE=6444.25
TIME=10:15
```

Expected result: A PLAN with ORB strategy, entry around 6445.5, stop at 6450, and targets at 6441 and 6436.5.

---

**Built for educational purposes. Trade responsibly.**
