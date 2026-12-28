"use client";

import { useState } from "react";
import { Check, Copy, Download, X } from "lucide-react";
import { QualityScoreCard } from "./QualityScoreCard";
import { HandoffCard } from "./HandoffCard";

export function CallRecordModal({ record, onClose }) {
  const [tab, setTab] = useState("overview");
  const [copied, setCopied] = useState(false);

  const structuredRecord = {
    call_id: record.call_id,
    customer_intent: record.customer_intent,
    order_id: record.order_id,
    customer_verified: record.customer_verified,
    resolution_status: record.resolution_status,
    tools_used: record.tools_used,
    handed_off_to_human: record.handed_off_to_human,
    language: record.language,
    customer_sentiment: record.customer_sentiment,
    voice_settings: record.voice_settings,
    call_summary: record.call_summary,
  };

  const jsonString = JSON.stringify(structuredRecord, null, 2);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([JSON.stringify(record, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${record.call_id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-stone-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-150 px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-mono text-base font-bold text-ink">
                {record.call_id}
              </h2>
              <span className="rounded-full bg-sage-50 px-2.5 py-0.5 text-[11px] font-semibold text-sage-700 ring-1 ring-inset ring-sage-600/20">
                {record.resolution_status}
              </span>
              {record.order_id && (
                <span className="rounded-full bg-stone-100 px-2 py-0.5 font-mono text-[11px] text-stone-600">
                  {record.order_id}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-stone-500">
              {record.customer_intent} · {record.language} ·{" "}
              {record.duration_seconds ?? 0}s
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-500 transition hover:bg-stone-100 hover:text-ink"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center justify-between border-b border-stone-150 px-5 py-2">
          <div className="flex items-center gap-1 rounded-lg bg-stone-150/70 p-0.5 text-xs">
            {["overview", "transcript", "json"].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-md px-3 py-1 font-medium capitalize transition ${
                  tab === t
                    ? "bg-white text-ink shadow-sm"
                    : "text-stone-600 hover:text-ink"
                }`}
              >
                {t === "json" ? "JSON Record" : t}
              </button>
            ))}
          </div>

          <button
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-100 px-2.5 py-1 text-[11px] font-medium text-stone-700 transition hover:bg-stone-200"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
        </div>

        {/* Body */}
        <div className="thin-scroll flex-1 space-y-4 overflow-y-auto p-5">
          {tab === "overview" && (
            <>
              <div className="rounded-xl border border-stone-200 bg-white p-3.5 text-xs">
                <p className="font-semibold text-ink">Call Summary</p>
                <p className="mt-1 leading-relaxed text-stone-600">
                  {record.call_summary}
                </p>
              </div>

              {record.handoff_payload && (
                <HandoffCard handoff={record.handoff_payload} />
              )}

              {record.quality_score && (
                <QualityScoreCard qualityScore={record.quality_score} />
              )}

              <div className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
                <div className="rounded-xl bg-stone-50 p-3 ring-1 ring-stone-200/70">
                  <span className="text-[10px] uppercase text-stone-400">
                    Verified
                  </span>
                  <p className="mt-0.5 font-semibold text-ink">
                    {record.customer_verified ? "Yes" : "No"}
                  </p>
                </div>
                <div className="rounded-xl bg-stone-50 p-3 ring-1 ring-stone-200/70">
                  <span className="text-[10px] uppercase text-stone-400">
                    Sentiment
                  </span>
                  <p className="mt-0.5 font-semibold text-ink">
                    {record.customer_sentiment}
                  </p>
                </div>
                <div className="rounded-xl bg-stone-50 p-3 ring-1 ring-stone-200/70">
                  <span className="text-[10px] uppercase text-stone-400">
                    Speed / Tone
                  </span>
                  <p className="mt-0.5 font-semibold text-ink">
                    {record.voice_settings.speed}x · {record.voice_settings.tone}
                  </p>
                </div>
                <div className="rounded-xl bg-stone-50 p-3 ring-1 ring-stone-200/70">
                  <span className="text-[10px] uppercase text-stone-400">
                    Tools Used
                  </span>
                  <p className="mt-0.5 truncate font-mono text-[11px] font-semibold text-ink">
                    {record.tools_used.length > 0
                      ? record.tools_used.join(", ")
                      : "None"}
                  </p>
                </div>
              </div>
            </>
          )}

          {tab === "transcript" && (
            <div className="space-y-2.5">
              {(record.transcript || []).length === 0 ? (
                <p className="py-8 text-center text-xs text-stone-400">
                  No transcript lines saved.
                </p>
              ) : (
                (record.transcript || []).map((entry, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl p-3 text-xs ${
                      entry.type === "user"
                        ? "bg-ink text-white"
                        : entry.type === "assistant"
                          ? "bg-stone-150/80 text-ink"
                          : "border border-stone-200 bg-stone-50 font-mono text-[11px] text-stone-600"
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between text-[10px] opacity-75">
                      <span className="font-semibold uppercase">
                        {entry.type}
                      </span>
                      <span>
                        {new Date(entry.timestamp).toLocaleTimeString()}
                        {entry.latency?.totalMs
                          ? ` · ${entry.latency.totalMs}ms`
                          : ""}
                      </span>
                    </div>
                    <p className="leading-relaxed">{entry.text}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "json" && (
            <div className="relative">
              <button
                onClick={handleCopy}
                className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-white/90 px-2 py-1 text-[11px] font-medium text-stone-700 ring-1 ring-stone-200 transition hover:bg-stone-100"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-sage-600" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" /> Copy
                  </>
                )}
              </button>
              <pre className="overflow-x-auto rounded-xl bg-ink p-4 font-mono text-xs leading-relaxed text-stone-100">
                {jsonString}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
