"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  MessageSquare,
  Send,
  ShieldAlert,
  SlidersHorizontal,
  Wrench,
} from "lucide-react";

const formatTime = (iso) => {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return "";
  }
};

function ToolCallCard({ event }) {
  const [open, setOpen] = useState(false);
  const ok = Boolean(event?.result?.ok);
  const reason =
    typeof event?.result?.reason === "string" ? event.result.reason : null;

  return (
    <div className="mx-auto my-2 w-full max-w-[92%] rounded-xl border border-stone-200 bg-stone-50/90 text-xs">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Wrench className="h-3.5 w-3.5 text-stone-500" />
          <span className="font-mono font-semibold text-ink">{event.name}</span>
          {ok ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-sage-50 px-2 py-0.5 text-[10px] font-semibold text-sage-700 ring-1 ring-inset ring-sage-600/20">
              <CheckCircle2 className="h-3 w-3" /> OK
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-terracotta-50 px-2 py-0.5 text-[10px] font-semibold text-terracotta-700 ring-1 ring-inset ring-terracotta-600/20">
              <ShieldAlert className="h-3 w-3" /> {reason || "BLOCKED"}
            </span>
          )}
          <span className="font-mono text-[10px] text-stone-400">
            {event.latencyMs}ms
          </span>
        </div>
        {open ? (
          <ChevronDown className="h-3.5 w-3.5 text-stone-400" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 text-stone-400" />
        )}
      </button>

      {open && (
        <div className="space-y-1.5 border-t border-stone-200/80 px-3 py-2 font-mono text-[11px]">
          <div>
            <span className="text-stone-500">args: </span>
            <span className="text-ink">{JSON.stringify(event.args)}</span>
          </div>
          <div className="overflow-x-auto">
            <span className="text-stone-500">result: </span>
            <span className="text-stone-700">
              {JSON.stringify(event.result)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export function LiveTranscript({
  transcript,
  partialText,
  isCallActive,
  onSendText,
}) {
  const [draft, setDraft] = useState("");
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [transcript, partialText]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSendText(draft);
    setDraft("");
  };

  return (
    <div className="flex h-[540px] flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-stone-150 px-4 py-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-sage-600" />
          <h2 className="text-sm font-semibold text-ink">Live Transcript</h2>
        </div>
        <span className="text-[11px] text-stone-400">
          Per-turn latency & tool cards shown inline
        </span>
      </div>

      <div
        ref={scrollContainerRef}
        className="thin-scroll flex-1 space-y-3 overflow-y-auto px-4 py-4"
      >
        {transcript.length === 0 && !partialText && (
          <div className="flex h-full flex-col items-center justify-center text-center text-stone-400">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100">
              <MessageSquare className="h-5 w-5 text-stone-400" />
            </div>
            <p className="text-sm font-medium text-stone-600">
              No active conversation yet
            </p>
            <p className="mt-1 max-w-xs text-xs text-stone-400">
              Start a call to speak with Aria. You can also change Speed, Tone,
              or Voice live mid-call from the panel on the right.
            </p>
          </div>
        )}

        {transcript.map((entry, idx) => {
          if (entry.type === "tool" && entry.meta) {
            return (
              <ToolCallCard
                key={`${entry.timestamp}-${idx}`}
                event={entry.meta}
              />
            );
          }

          if (entry.type === "setting_change") {
            return (
              <div
                key={`${entry.timestamp}-${idx}`}
                className="flex items-center justify-center gap-1.5 py-1"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-50 px-3 py-1 text-[11px] font-medium text-sage-700 ring-1 ring-inset ring-sage-600/15">
                  <SlidersHorizontal className="h-3 w-3" />
                  {entry.text}
                </span>
              </div>
            );
          }

          const isUser = entry.type === "user";

          return (
            <div
              key={`${entry.timestamp}-${idx}`}
              className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
            >
              <div className="mb-1 flex items-center gap-2 text-[10px] text-stone-400">
                <span className="font-semibold uppercase tracking-wide text-stone-500">
                  {isUser ? "Customer" : "Aria"}
                </span>
                <span>{formatTime(entry.timestamp)}</span>
              </div>

              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  isUser
                    ? "rounded-tr-sm bg-ink text-white"
                    : "rounded-tl-sm bg-stone-150/80 text-ink"
                }`}
              >
                {entry.text}
              </div>

              {entry.latency?.totalMs !== undefined &&
                entry.latency?.totalMs !== null && (
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-stone-400">
                    <Clock className="h-2.5 w-2.5" />
                    <span
                      className={
                        entry.latency.totalMs < 1500
                          ? "font-semibold text-sage-700"
                          : entry.latency.totalMs < 2000
                            ? "font-semibold text-amber-700"
                            : "font-semibold text-terracotta-600"
                      }
                    >
                      {entry.latency.totalMs}ms total
                    </span>
                    {entry.latency.sttMs ? (
                      <span>· STT {entry.latency.sttMs}ms</span>
                    ) : null}
                    {entry.latency.llmMs ? (
                      <span>· LLM {entry.latency.llmMs}ms</span>
                    ) : null}
                    {entry.latency.ttsMs ? (
                      <span>· TTS {entry.latency.ttsMs}ms</span>
                    ) : null}
                  </div>
                )}
            </div>
          );
        })}

        {partialText && (
          <div className="flex flex-col items-end opacity-70">
            <span className="mb-1 text-[10px] font-semibold uppercase text-stone-400">
              Listening...
            </span>
            <div className="max-w-[85%] rounded-2xl rounded-tr-sm border border-dashed border-stone-300 bg-stone-50 px-3.5 py-2 text-sm italic text-stone-600">
              {partialText}
            </div>
          </div>
        )}

      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-stone-150 bg-stone-50/60 px-3 py-2.5"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={!isCallActive}
          placeholder={
            isCallActive
              ? "Optional: type a customer message to test without a mic..."
              : "Start a call to speak or type..."
          }
          className="flex-1 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-ink outline-none transition placeholder:text-stone-400 focus:border-sage-600 disabled:bg-stone-100"
        />
        <button
          type="submit"
          disabled={!isCallActive || !draft.trim()}
          className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-sage-600 text-white transition hover:bg-sage-700 disabled:cursor-not-allowed disabled:bg-stone-300"
          aria-label="Send message"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
