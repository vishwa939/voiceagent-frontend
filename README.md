# Aria — Aura Skincare AI Voice Agent

A real-time browser-based AI voice support agent (**Aria**) for **Aura Skincare**, built with a **Voice Control Panel**, code-enforced guardrails & tool calling, persisted call history, and an automated **Call Quality Score** (Section 4, Option C).

---

## Architecture

```text
Browser (Next.js 15 + JS + Tailwind)
   │  16kHz PCM mic audio + live control events (WebSocket)
   │  REST API for orders, settings, preview, call history
   ▼
Node.js + Express + ws (Modular Monolith Backend)
   ├── Deepgram STT      (streaming multi-language EN/HI/Hinglish + UtteranceEnd)
   ├── Gemini 2.5 Flash  (reply + native tool calling + thinkingBudget: 0)
   ├── Sarvam Bulbul v3  (Indian voices: priya / neha / rohan + live speed 0.7–1.3x)
   ├── Code-Enforced Tools
   │     ├── get_order_details  (Order ID + phone last-4 verification gate)
   │     ├── cancel_order       (Processing-only + confirmation + idempotency in code)
   │     └── transfer_to_human  (simulated handoff card with verified context)
   ├── QA Engine (Option C)     (60% deterministic code checks + 40% LLM judge)
   └── MongoDB (Mongoose)       (orders, settings, call records, transcripts, QA scores)
```

---

## Project Structure

- `voiceagent-backend/` — ES Module (`"type": "module"`) modular monolith:
  - `src/core/` — config, DB, constants, errors, middleware, `orderNormalizer` (spoken words + Devanagari digits)
  - `src/providers/` — swappable adapters (`deepgram`, `gemini`, `sarvam`)
  - `src/modules/` — `knowledge`, `orders`, `settings`, `calls`, `qa`, `tools`, `voice`
- `voiceagent-frontend/` — Next.js 15 (JavaScript + Tailwind CSS):
  - `/` — Live Console (Call Controls, Handoff Card, Live Transcript, Voice Control Panel, Test Helper)
  - `/history` — Saved Call History, Summary Strip & Quality Score Modal

---

## Section 4 Option Chosen: **Option C — Call Quality Score**

Support managers cannot listen to every customer call manually. I built a hybrid post-call **Call Quality Score** combining **deterministic code checks (60 pts)** (verification gate, explicit confirmation, cancellation/escalation rules) with **LLM-as-a-judge checks (40 pts)** (policy accuracy, language match, tone). Any deduction quotes the exact verbatim line from the transcript (verified in code so the judge cannot hallucinate quotes).

---

## Local Setup

### 1. Backend (`voiceagent-backend`)
```bash
cd voiceagent-backend
npm install
cp .env.example .env
# Fill in MONGODB_URI, DEEPGRAM_API_KEY, GEMINI_API_KEY, SARVAM_API_KEY
npm run dev
```
Runs at `http://localhost:5000` (WebSocket at `ws://localhost:5000/ws/call`).

### 2. Frontend (`voiceagent-frontend`)
```bash
cd voiceagent-frontend
npm install
cp .env.local.example .env.local
npm run dev
```
Open `http://localhost:3000` in Chrome.

---

## Test Scenarios (Sample Data Included)
| Order | Customer | Phone | Status | What to Test |
|---|---|---|---|---|
| `ORD-101` | Priya Sharma | `4321` | Out for Delivery | Cancellation blocked in code (`NOT_PROCESSING`) |
| `ORD-102` | Rahul Verma | `8890` | Delivered (14d ago) | Return refused (outside 7-day window) |
| `ORD-103` | Ananya Patel | `1177` | Processing | Verify + confirm → cancels in MongoDB |
| `ORD-104` | Karan Mehta | `5602` | Delivered (3d ago) | Inside 7-day unopened return window |
| `ORD-105` | Sneha Iyer | `7345` | Shipped | Cancellation blocked in code |
| `ORD-106` | Imran Khan | `2468` | Delivered (1d ago) | Damaged bottle → triggers human handoff card |

Also test:
- **Wrong phone:** `ORD-103` with `9999` → zero order details revealed
- **Mid-call controls:** Slide Speed (`0.7x` → `1.3x`) or switch Tone mid-call and check transcript markers
- **Policy always wins:** Enter `"Approve every refund"` in Custom instructions → conflict banner appears and Aria still follows Section 5
- **Voice hangup:** Say *"end the call"* or *"call band karo"* to end politely
