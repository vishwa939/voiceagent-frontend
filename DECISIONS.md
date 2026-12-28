# Architectural Decisions & Trade-offs (`DECISIONS.md`)

## 1. Who Uses This
- **The Customer** calls Aria in the browser (no login) in English, Hindi, or Hinglish to check, cancel, or escalate an Aura Skincare order quickly.
- **The Support Manager** configures Aria live (speed, tone, voice, language, reply length, custom instructions), verifies that brand policies cannot be overridden, and reviews saved call transcripts + Call Quality Scores.

## 2. Three Key Choices (and What I Rejected)

1. **Custom Streaming Pipeline (Deepgram + Gemini 2.5 Flash + Sarvam Bulbul v3) over Vapi / OpenAI Realtime API**
   - *Why:* Gives exact numeric speed control (`0.7x–1.3x`), natural Indian English/Hindi/Hinglish voices, live mid-call updates on every control (no *"Applies from next call"* fallbacks), per-turn latency breakdown, and full ownership of code-enforced tool logic in Express.
   - *Rejected:* OpenAI Realtime / Gemini Live (harder to expose a reliable numeric speed slider and live voice switching; faster credit burn) and Vapi/Retell (black-box orchestration).

2. **Modular Monolith (ES Modules) + MongoDB over Microservices**
   - *Why:* One Express + WebSocket process maps cleanly to domain modules (`knowledge`, `orders`, `settings`, `calls`, `qa`, `tools`, `voice`), with swappable AI vendor adapters in `src/providers/`. Easy to deploy, trace, and explain.
   - *Rejected:* Separate microservices (unnecessary latency, deployment overhead, and complexity for this scope).

3. **Hybrid Call Quality Score (60% Code Checks + 40% LLM Judge) over Pure LLM Scoring**
   - *Why:* Tool logs give objective truth for verification, explicit confirmation, and cancellation rules — an LLM judge alone can be inconsistent. Verifying quoted lines as substrings of the real transcript prevents hallucinated citations.
   - *Rejected:* Pure prompt-based QA scoring (unreliable on hard compliance rules).

## 3. Real Bugs Caught While Building & Testing

- **Sarvam deprecated model & voice mismatch:** Initial integration targeted `bulbul:v2` with speaker `anushka`. Live testing caught Sarvam's HTTP 400 deprecation error (`use bulbul:v3`) and speaker incompatibility — migrated to `bulbul:v3` with `priya`, `neha`, and `rohan`, and verified `0.7x` audio is **1.51× longer** than `1.3x`.
- **Deepgram `is_final: true` with `speech_final: false` hang:** In live browser tests, spoken transcripts sat stuck in the dashed `LISTENING...` bubble waiting for `speech_final: true`. Fixed by handling `UtteranceEnd`, resetting flush timers on interim words, and adding a safety flush timer.
- **False barge-ins & Gemini hidden thinking delay:** Server logs showed raw Deepgram `SpeechStarted` + sensitive mic RMS cancelling Aria 0.3s after playback started, while `gemini-2.5-flash` thinking tokens pushed turns to 3.4–20.5s. Fixed with sustained speech gating + `thinkingConfig: { thinkingBudget: 0 }`, bringing LLM latency down to ~1.0–1.6s.
- **Cross-order handoff name leak:** Brutal E2E testing caught that after verifying `ORD-101` (`Priya Sharma`), escalating unverified `ORD-106` carried over Priya's name. Fixed by attaching `customerName` only when the handoff order matches the verified active order.

## 4. What Would Break First at 50 Concurrent Calls

1. **In-memory `CallSession` state & single Node WebSocket process** — no horizontal scaling or reconnect stickiness without Redis pub/sub and a load balancer with sticky sessions.
2. **External AI API concurrency / rate limits** — 50 simultaneous Deepgram WebSockets + concurrent Sarvam TTS/Gemini calls would hit free-tier RPM/concurrency caps first; needs queueing, circuit breakers, and paid quotas.
3. **Full-buffer WAV TTS & non-streaming LLM replies** — under load, synthesizing full sentences before audio starts increases latency and memory; moving to streaming TTS/chunked PCM would keep time-to-first-audio low.
4. **Call ID generation** — `max + 1` works for low traffic, but at 50 concurrent calls an atomic MongoDB counter collection (`findOneAndUpdate` with `$inc`) is needed to guarantee zero `E11000` collisions.
