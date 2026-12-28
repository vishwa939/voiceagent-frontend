"use client";

import { useEffect, useState } from "react";
import {
  Award,
  CheckCircle2,
  Headphones,
  Loader2,
  PhoneCall,
  RefreshCw,
} from "lucide-react";
import { api } from "@/lib/api";
import { Navbar } from "@/components/Navbar";
import { CallRecordModal } from "@/components/CallRecordModal";

export default function HistoryPage() {
  const [backendOnline, setBackendOnline] = useState(null);
  const [missingProviders, setMissingProviders] = useState([]);
  const [summary, setSummary] = useState({
    totalCalls: 0,
    resolvedCount: 0,
    handoffCount: 0,
    avgQualityScore: 0,
  });
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCall, setSelectedCall] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const loadHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const [health, res] = await Promise.all([api.health(), api.listCalls()]);
      setBackendOnline(true);
      setMissingProviders(health.missingProviders || []);
      setSummary(res.summary);
      setCalls(res.data);
    } catch (err) {
      setBackendOnline(false);
      setError(
        err instanceof Error
          ? err.message
          : "Could not load call history from backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleOpenCall = async (callId) => {
    setLoadingDetail(true);
    try {
      const fullRecord = await api.getCallById(callId);
      setSelectedCall(fullRecord);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load call record."
      );
    } finally {
      setLoadingDetail(false);
    }
  };

  return (
    <div className="min-h-screen bg-porcelain">
      <Navbar
        backendOnline={backendOnline}
        missingProviders={missingProviders}
      />

      <main className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-ink">
              Call History & Quality Scores
            </h2>
            <p className="text-xs text-stone-500">
              Click any call to inspect full transcript, tools used, JSON
              record, and QA breakdown.
            </p>
          </div>
          <button
            onClick={loadHistory}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-700 shadow-sm transition hover:bg-stone-50 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-stone-200/90 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-stone-500">
              <PhoneCall className="h-3.5 w-3.5 text-sage-600" />
              Total Calls
            </div>
            <p className="mt-1 font-mono text-2xl font-bold text-ink">
              {summary.totalCalls}
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200/90 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-stone-500">
              <CheckCircle2 className="h-3.5 w-3.5 text-sage-600" />
              Resolved
            </div>
            <p className="mt-1 font-mono text-2xl font-bold text-ink">
              {summary.resolvedCount}
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200/90 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-stone-500">
              <Headphones className="h-3.5 w-3.5 text-amber-600" />
              Human Handoffs
            </div>
            <p className="mt-1 font-mono text-2xl font-bold text-ink">
              {summary.handoffCount}
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200/90 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-stone-500">
              <Award className="h-3.5 w-3.5 text-sage-600" />
              Avg QA Score
            </div>
            <p className="mt-1 font-mono text-2xl font-bold text-ink">
              {summary.avgQualityScore}
              <span className="text-xs font-normal text-stone-400">/100</span>
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-terracotta-100 bg-terracotta-50 px-4 py-3 text-xs text-terracotta-700">
            {error}
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-sm">
          {loading ? (
            <div className="flex items-center justify-center py-16 text-xs text-stone-400">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading saved calls...
            </div>
          ) : calls.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm font-medium text-stone-600">
                No saved calls yet
              </p>
              <p className="mt-1 text-xs text-stone-400">
                Start a call in Live Console and hang up to see call records and
                QA scores here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-stone-150 bg-stone-50 text-[10px] uppercase tracking-wide text-stone-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Call ID</th>
                    <th className="px-4 py-3 font-semibold">Intent</th>
                    <th className="px-4 py-3 font-semibold">Order</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Language</th>
                    <th className="px-4 py-3 font-semibold">QA Score</th>
                    <th className="px-4 py-3 font-semibold">Summary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {calls.map((call) => (
                    <tr
                      key={call.call_id}
                      onClick={() => handleOpenCall(call.call_id)}
                      className="cursor-pointer transition hover:bg-sage-50/40"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-mono font-semibold text-ink">
                        {call.call_id}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-stone-700">
                        {call.customer_intent}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-stone-600">
                        {call.order_id || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                            call.resolution_status === "RESOLVED"
                              ? "bg-sage-50 text-sage-700 ring-sage-600/20"
                              : call.resolution_status === "HANDED_OFF"
                                ? "bg-amber-50 text-amber-800 ring-amber-200"
                                : "bg-stone-100 text-stone-600 ring-stone-200"
                          }`}
                        >
                          {call.resolution_status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-stone-600">
                        {call.language}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className="font-mono font-semibold text-ink">
                          {call.quality_score?.overall ?? 0}/100
                        </span>
                        <span className="ml-1.5 rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-bold text-stone-700">
                          {call.quality_score?.grade || "N/A"}
                        </span>
                      </td>
                      <td className="max-w-xs truncate px-4 py-3 text-stone-500">
                        {call.call_summary}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {loadingDetail && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/20 backdrop-blur-[1px]">
          <div className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-medium text-ink shadow-md">
            <Loader2 className="h-4 w-4 animate-spin text-sage-600" />
            Loading call record...
          </div>
        </div>
      )}

      {selectedCall && (
        <CallRecordModal
          record={selectedCall}
          onClose={() => setSelectedCall(null)}
        />
      )}
    </div>
  );
}
