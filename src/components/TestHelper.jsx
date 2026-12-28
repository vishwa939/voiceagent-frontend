"use client";

import { FlaskConical, Loader2, RotateCcw, Send } from "lucide-react";
import { TEST_SCENARIOS } from "@/lib/constants";

const STATUS_BADGE = {
  Processing: "bg-sky-50 text-sky-700 ring-sky-200",
  Shipped: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  "Out for Delivery": "bg-amber-50 text-amber-800 ring-amber-200",
  Delivered: "bg-sage-50 text-sage-700 ring-sage-600/20",
  Cancelled: "bg-terracotta-50 text-terracotta-700 ring-terracotta-200",
};

export function TestHelper({
  orders,
  loading,
  resetting,
  isCallActive,
  onResetOrders,
  onRunScenario,
}) {
  return (
    <div className="rounded-2xl border border-stone-200/90 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2 border-b border-stone-150 pb-3">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 text-sage-600" />
          <div>
            <h2 className="text-sm font-semibold text-ink">Test Helper</h2>
            <p className="text-[11px] text-stone-400">
              Sample orders & phone digits (live status)
            </p>
          </div>
        </div>

        <button
          onClick={onResetOrders}
          disabled={resetting}
          className="inline-flex items-center gap-1 rounded-lg bg-stone-100 px-2.5 py-1.5 text-[11px] font-medium text-stone-700 transition hover:bg-stone-200 disabled:opacity-50"
        >
          {resetting ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <RotateCcw className="h-3 w-3" />
          )}
          Reset Demo Data
        </button>
      </div>

      <div className="thin-scroll mt-3 max-h-[250px] overflow-auto rounded-xl border border-stone-150">
        {loading ? (
          <div className="flex items-center justify-center py-8 text-xs text-stone-400">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="py-6 text-center text-xs text-stone-400">
            No orders found. Click Reset Demo Data to seed ORD-101 to ORD-106.
          </div>
        ) : (
          <table className="w-full text-left text-[11px]">
            <thead className="sticky top-0 bg-stone-50 text-[10px] uppercase tracking-wide text-stone-500">
              <tr>
                <th className="px-2.5 py-2 font-semibold">Order</th>
                <th className="px-2.5 py-2 font-semibold">Customer</th>
                <th className="px-2.5 py-2 font-semibold">Phone</th>
                <th className="px-2.5 py-2 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {orders.map((order) => (
                <tr
                  key={order.orderId}
                  className="transition hover:bg-stone-50/70"
                  title={`${order.item} · ₹${order.value} ${order.paymentMethod} · ${order.notes}`}
                >
                  <td className="whitespace-nowrap px-2.5 py-2 font-mono font-semibold text-ink">
                    {order.orderId}
                  </td>
                  <td className="px-2.5 py-2">
                    <div className="font-medium text-ink">
                      {order.customerName}
                    </div>
                    <div className="text-[10px] text-stone-400">
                      ₹{order.value} {order.paymentMethod}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-2.5 py-2 font-mono text-stone-600">
                    {order.phoneLast4}
                  </td>
                  <td className="whitespace-nowrap px-2.5 py-2">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                        STATUS_BADGE[order.status] ||
                        "bg-stone-100 text-stone-600 ring-stone-200"
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-3">
        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-stone-400">
          Quick Test Scenarios {isCallActive ? "(click to send)" : "(say aloud)"}
        </p>
        <div className="space-y-1.5">
          {TEST_SCENARIOS.map((sc) => (
            <button
              key={sc.title}
              type="button"
              disabled={!isCallActive || !onRunScenario}
              onClick={() => onRunScenario?.(sc.prompt)}
              className="group flex w-full items-center justify-between gap-2 rounded-xl border border-stone-150 bg-stone-50/60 px-2.5 py-1.5 text-left transition hover:border-sage-600/40 hover:bg-sage-50/40 disabled:cursor-default disabled:hover:border-stone-150 disabled:hover:bg-stone-50/60"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[11px] font-semibold text-ink">
                    {sc.title}
                  </span>
                  <span className="shrink-0 rounded bg-white px-1.5 py-0.5 text-[9px] font-medium text-stone-500 ring-1 ring-stone-200">
                    {sc.badge}
                  </span>
                </div>
                <p className="truncate text-[10px] text-stone-500">
                  “{sc.prompt}”
                </p>
              </div>
              {isCallActive && (
                <Send className="h-3 w-3 shrink-0 text-stone-300 transition group-hover:text-sage-600" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
