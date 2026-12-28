"use client";

import {
  AlertCircle,
  Loader2,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  X,
} from "lucide-react";

const STATUS_CONFIG = {
  idle: {
    label: "Ready",
    dot: "bg-stone-400",
    pill: "bg-stone-100 text-stone-700",
    description: "Click Start Call to speak naturally with Aria.",
  },
  connecting: {
    label: "Connecting...",
    dot: "bg-amber-500 animate-pulse",
    pill: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
    description: "Opening live voice session & microphone...",
  },
  listening: {
    label: "Listening",
    dot: "bg-sage-600 animate-pulse",
    pill: "bg-sage-50 text-sage-800 ring-1 ring-sage-600/20",
    description: "Speak naturally in English, Hindi, or Hinglish.",
  },
  thinking: {
    label: "Thinking",
    dot: "bg-amber-500 animate-pulse",
    pill: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
    description: "Checking policies & tools...",
  },
  speaking: {
    label: "Speaking",
    dot: "bg-sky-600 animate-pulse",
    pill: "bg-sky-50 text-sky-800 ring-1 ring-sky-200",
    description: "Talk over Aria anytime to interrupt.",
  },
  ended: {
    label: "Call Ended",
    dot: "bg-stone-400",
    pill: "bg-stone-100 text-stone-600",
    description: "Call record & QA score saved to history.",
  },
};

export function CallControls({
  status,
  thinkingStage,
  callId,
  micActive,
  isCallActive,
  error,
  onDismissError,
  onStartCall,
  onEndCall,
}) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.idle;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200/90 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl transition ${
              status === "listening"
                ? "bg-sage-600 text-white"
                : status === "speaking"
                  ? "bg-sky-600 text-white"
                  : status === "thinking" || status === "connecting"
                    ? "bg-amber-500 text-white"
                    : "bg-stone-150 text-stone-600"
            }`}
          >
            {status === "thinking" || status === "connecting" ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : status === "speaking" ? (
              <div className="flex items-center gap-0.5">
                <span className="voice-bar h-3 w-1 rounded-full bg-white" />
                <span
                  className="voice-bar h-5 w-1 rounded-full bg-white"
                  style={{ animationDelay: "0.15s" }}
                />
                <span
                  className="voice-bar h-4 w-1 rounded-full bg-white"
                  style={{ animationDelay: "0.3s" }}
                />
                <span
                  className="voice-bar h-2.5 w-1 rounded-full bg-white"
                  style={{ animationDelay: "0.45s" }}
                />
              </div>
            ) : isCallActive && !micActive ? (
              <MicOff className="h-5 w-5" />
            ) : (
              <Mic className="h-5 w-5" />
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${cfg.pill}`}
              >
                <span className={`h-2 w-2 rounded-full ${cfg.dot}`} />
                {cfg.label}
              </span>
              {callId && (
                <span className="font-mono text-[11px] font-medium text-stone-500">
                  {callId}
                </span>
              )}
              {isCallActive && (
                <span className="text-[11px] text-stone-400">
                  {micActive ? "Mic live" : "Text fallback active"}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-stone-500">
              {status === "thinking" && thinkingStage
                ? thinkingStage
                : cfg.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isCallActive ? (
            <button
              onClick={onStartCall}
              className="inline-flex items-center gap-2 rounded-xl bg-sage-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sage-700 active:scale-[0.99]"
            >
              <Phone className="h-4 w-4" />
              Start Call
            </button>
          ) : (
            <button
              onClick={onEndCall}
              className="inline-flex items-center gap-2 rounded-xl bg-terracotta-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-terracotta-700 active:scale-[0.99]"
            >
              <PhoneOff className="h-4 w-4" />
              End Call
            </button>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-terracotta-100 bg-terracotta-50 px-3.5 py-2.5 text-xs text-terracotta-700"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={onDismissError}
            className="rounded p-0.5 hover:bg-terracotta-100"
            aria-label="Dismiss error"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
