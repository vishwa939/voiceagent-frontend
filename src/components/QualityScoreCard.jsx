"use client";

import { Award, CheckCircle2, Quote, XCircle } from "lucide-react";

const GRADE_STYLE = {
  A: "bg-sage-600 text-white",
  B: "bg-sage-100 text-sage-800",
  C: "bg-amber-100 text-amber-800",
  D: "bg-orange-100 text-orange-800",
  F: "bg-terracotta-600 text-white",
};

export function QualityScoreCard({ qualityScore }) {
  const gradeClass =
    GRADE_STYLE[qualityScore.grade] || "bg-stone-200 text-stone-700";

  return (
    <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white ring-1 ring-stone-200">
            <Award className="h-4 w-4 text-sage-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink">
              Call Quality Score
            </h3>
            <p className="text-[11px] text-stone-500">
              Hybrid QA: Code checks ({qualityScore.code_score}/60) + LLM judge (
              {qualityScore.llm_score}/40)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-2xl font-bold text-ink">
            {qualityScore.overall}
            <span className="text-xs font-normal text-stone-400">/100</span>
          </span>
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold ${gradeClass}`}
          >
            {qualityScore.grade}
          </span>
        </div>
      </div>

      {qualityScore.summary && (
        <p className="mt-2.5 text-xs text-stone-600">{qualityScore.summary}</p>
      )}

      <div className="mt-3 space-y-2">
        {qualityScore.checks?.map((check) => (
          <div
            key={check.id}
            className="rounded-xl border border-stone-200/80 bg-white p-2.5 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {check.passed ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-sage-600" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0 text-terracotta-600" />
                )}
                <span className="font-semibold text-ink">{check.label}</span>
                <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[9px] font-medium uppercase text-stone-500">
                  {check.category === "code" ? "Code Rule" : "LLM Judge"}
                </span>
              </div>
              <span className="font-mono text-[11px] font-semibold text-stone-600">
                {check.score}/{check.maxScore}
              </span>
            </div>

            {check.evidence && (
              <p className="mt-1 pl-6 text-[11px] text-stone-500">
                {check.evidence}
              </p>
            )}

            {check.quotedLine && (
              <div className="ml-6 mt-1.5 flex items-start gap-1.5 rounded-lg bg-terracotta-50 px-2.5 py-1.5 text-[11px] text-terracotta-700">
                <Quote className="mt-0.5 h-3 w-3 shrink-0" />
                <span className="italic">“{check.quotedLine}”</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
