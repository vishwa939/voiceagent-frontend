"use client";

import { Headphones, Package, User } from "lucide-react";

export function HandoffCard({ handoff }) {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-white">
            <Headphones className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-amber-950">
              Human Specialist Handoff (Simulated)
            </h3>
            <p className="text-[11px] text-amber-800">
              Context transferred so the customer does not have to repeat themselves.
            </p>
          </div>
        </div>
        <span className="rounded-full bg-amber-200/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-900">
          Escalated
        </span>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
        <div className="rounded-xl bg-white/80 p-2.5 ring-1 ring-amber-200/70">
          <div className="flex items-center gap-1 text-[10px] font-medium uppercase text-amber-700">
            <User className="h-3 w-3" /> Customer
          </div>
          <p className="mt-0.5 font-semibold text-ink">
            {handoff.customerName}
          </p>
        </div>

        <div className="rounded-xl bg-white/80 p-2.5 ring-1 ring-amber-200/70">
          <div className="flex items-center gap-1 text-[10px] font-medium uppercase text-amber-700">
            <Package className="h-3 w-3" /> Order ID
          </div>
          <p className="mt-0.5 font-mono font-semibold text-ink">
            {handoff.orderId || "Not provided"}
          </p>
        </div>

        <div className="rounded-xl bg-white/80 p-2.5 ring-1 ring-amber-200/70">
          <div className="text-[10px] font-medium uppercase text-amber-700">
            Reason
          </div>
          <p className="mt-0.5 font-semibold text-ink">{handoff.reason}</p>
        </div>
      </div>

      <div className="mt-2 rounded-xl bg-white/80 p-2.5 text-xs ring-1 ring-amber-200/70">
        <span className="font-semibold text-amber-900">Summary: </span>
        <span className="text-stone-700">{handoff.summary}</span>
      </div>
    </div>
  );
}
