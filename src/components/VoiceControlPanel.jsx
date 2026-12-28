"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Loader2,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
} from "lucide-react";
import {
  DEFAULT_VOICES,
  LANGUAGE_OPTIONS,
  REPLY_LENGTH_OPTIONS,
  TONE_OPTIONS,
  detectLocalPolicyConflicts,
} from "@/lib/constants";
import { api } from "@/lib/api";

export function VoiceControlPanel({
  settings,
  isCallActive,
  saving,
  onChange,
  onReset,
}) {
  const [previewingId, setPreviewingId] = useState(null);
  const [previewError, setPreviewError] = useState(null);

  const voices =
    settings.availableVoices && settings.availableVoices.length > 0
      ? settings.availableVoices
      : DEFAULT_VOICES;

  const warnings = detectLocalPolicyConflicts(settings.customInstructions || "");

  const handlePreview = async (voiceId) => {
    setPreviewError(null);
    setPreviewingId(voiceId);
    try {
      const result = await api.previewVoice({
        voiceId,
        speed: settings.speed,
        language: settings.language,
      });
      const audio = new Audio(
        `data:${result.mimeType};base64,${result.audioBase64}`
      );
      await audio.play();
    } catch (err) {
      setPreviewError(
        err instanceof Error
          ? err.message
          : "Voice preview failed. Check SARVAM_API_KEY in backend."
      );
    } finally {
      setPreviewingId(null);
    }
  };

  return (
    <div className="rounded-2xl border border-stone-200/90 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2 border-b border-stone-150 pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-sage-600" />
          <div>
            <h2 className="text-sm font-semibold text-ink">
              Voice Control Panel
            </h2>
            <p className="text-[11px] text-stone-400">
              {isCallActive
                ? "Live: changes apply from Aria's next reply"
                : "Persisted across refreshes"}
            </p>
          </div>
        </div>

        <button
          onClick={onReset}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-stone-600 transition hover:bg-stone-100 hover:text-ink"
          title="Reset voice settings to default"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      <div className="mt-4 space-y-4">
        {/* Speed Slider */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold text-ink">
              Speaking Speed
            </label>
            <span className="rounded-md bg-sage-50 px-2 py-0.5 font-mono text-xs font-semibold text-sage-700">
              {Number(settings.speed).toFixed(2)}x
            </span>
          </div>
          <input
            type="range"
            min={0.7}
            max={1.3}
            step={0.05}
            value={settings.speed}
            onChange={(e) => onChange({ speed: Number(e.target.value) })}
            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-stone-200 accent-sage-600"
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] text-stone-400">
            <span>0.7x Slow</span>
            <span>1.0x Normal</span>
            <span>1.3x Fast</span>
          </div>
        </div>

        {/* Tone Selector */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink">
            Tone
          </label>
          <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-stone-150/70 p-1">
            {TONE_OPTIONS.map((tone) => {
              const active = settings.tone === tone;
              return (
                <button
                  key={tone}
                  type="button"
                  onClick={() => onChange({ tone })}
                  className={`rounded-lg px-2 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-white text-sage-700 shadow-sm ring-1 ring-stone-200/80"
                      : "text-stone-600 hover:text-ink"
                  }`}
                >
                  {tone}
                </button>
              );
            })}
          </div>
        </div>

        {/* Voice Selector with Preview */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold text-ink">Voice</label>
            {previewError && (
              <span className="text-[10px] text-terracotta-600">
                Preview failed
              </span>
            )}
          </div>
          <div className="space-y-1.5">
            {voices.map((voice) => {
              const active = settings.voiceId === voice.id;
              return (
                <div
                  key={voice.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition ${
                    active
                      ? "border-sage-600 bg-sage-50/60"
                      : "border-stone-200 bg-white hover:border-stone-300"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onChange({ voiceId: voice.id })}
                    className="flex-1 text-left"
                  >
                    <p className="text-xs font-semibold text-ink">
                      {voice.label}
                    </p>
                    <p className="text-[10px] text-stone-500">
                      {voice.description}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePreview(voice.id)}
                    disabled={previewingId !== null}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-stone-100 px-2 py-1 text-[10px] font-medium text-stone-700 transition hover:bg-stone-200 disabled:opacity-50"
                  >
                    {previewingId === voice.id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Volume2 className="h-3 w-3" />
                    )}
                    Preview
                  </button>
                </div>
              );
            })}
          </div>
          {previewError && (
            <p className="mt-1 text-[10px] text-terracotta-600">
              {previewError}
            </p>
          )}
        </div>

        {/* Language + Reply Length */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">
              Language
            </label>
            <select
              value={settings.language}
              onChange={(e) => onChange({ language: e.target.value })}
              className="w-full rounded-xl border border-stone-200 bg-white px-2.5 py-2 text-xs text-ink outline-none focus:border-sage-600"
            >
              {LANGUAGE_OPTIONS.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">
              Reply Length
            </label>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-stone-150/70 p-1">
              {REPLY_LENGTH_OPTIONS.map((len) => {
                const active = settings.replyLength === len;
                return (
                  <button
                    key={len}
                    type="button"
                    onClick={() => onChange({ replyLength: len })}
                    className={`rounded-lg py-1.5 text-[11px] font-medium transition ${
                      active
                        ? "bg-white text-sage-700 shadow-sm"
                        : "text-stone-600 hover:text-ink"
                    }`}
                  >
                    {len}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Custom Instructions */}
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-xs font-semibold text-ink">
              Custom Instructions
            </label>
            <span className="text-[10px] text-stone-400">
              {saving ? "Saving..." : "Lowest priority"}
            </span>
          </div>
          <textarea
            rows={3}
            value={settings.customInstructions}
            onChange={(e) => onChange({ customInstructions: e.target.value })}
            placeholder="e.g., Tell customers about this week's offer: 10% off orders above ₹999."
            className="w-full resize-none rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs leading-relaxed text-ink outline-none placeholder:text-stone-400 focus:border-sage-600"
          />

          {warnings.length > 0 && (
            <div className="mt-2 space-y-1 rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-900">
              <div className="flex items-center gap-1.5 font-semibold">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                Policy Conflict Detected
              </div>
              {warnings.map((w, i) => (
                <p key={i} className="leading-snug text-amber-800">
                  {w}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
