"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { History, PhoneCall, ShieldCheck, Sparkles } from "lucide-react";

export function Navbar({ backendOnline, missingProviders = [] }) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-porcelain/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-600 text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold tracking-tight text-ink sm:text-base">
                Aura Skincare
              </h1>
              <span className="rounded-full bg-sage-50 px-2 py-0.5 text-[11px] font-medium text-sage-700 ring-1 ring-inset ring-sage-600/20">
                Aria Voice Agent
              </span>
            </div>
            <p className="text-[11px] text-stone-500">
              AI Support Console · English, Hindi & Hinglish
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-1 rounded-xl bg-stone-150/80 p-1">
          <Link
            href="/"
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              pathname === "/"
                ? "bg-white text-ink shadow-sm"
                : "text-stone-600 hover:text-ink"
            }`}
          >
            <PhoneCall className="h-3.5 w-3.5" />
            Live Console
          </Link>
          <Link
            href="/history"
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              pathname === "/history"
                ? "bg-white text-ink shadow-sm"
                : "text-stone-600 hover:text-ink"
            }`}
          >
            <History className="h-3.5 w-3.5" />
            Call History
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-stone-600 ring-1 ring-stone-200 sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 text-sage-600" />
            Policy Always Wins
          </span>

          {backendOnline === null ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-medium text-stone-500">
              <span className="h-2 w-2 rounded-full bg-stone-400" />
              Checking API
            </span>
          ) : backendOnline ? (
            <span
              className="inline-flex items-center gap-1.5 rounded-full bg-sage-50 px-2.5 py-1 text-[11px] font-medium text-sage-700 ring-1 ring-inset ring-sage-600/20"
              title={
                missingProviders.length > 0
                  ? `Missing API keys: ${missingProviders.join(", ")}`
                  : "All services reachable"
              }
            >
              <span className="h-2 w-2 rounded-full bg-sage-600" />
              {missingProviders.length > 0
                ? `Online (${missingProviders.length} key missing)`
                : "API Online"}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-terracotta-50 px-2.5 py-1 text-[11px] font-medium text-terracotta-700 ring-1 ring-inset ring-terracotta-600/20">
              <span className="h-2 w-2 rounded-full bg-terracotta-600" />
              Backend Offline
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
