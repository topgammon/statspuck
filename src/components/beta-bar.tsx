"use client";

import { BETA_DISMISS_KEY } from "@/lib/beta";
import { openFeedback } from "@/lib/inbox";

// Thin Beta notice above the header. Once closed it stays closed for that visitor.
// A tiny script in layout.tsx hides it before the page paints, so it never flashes.

export function BetaBar() {
  function dismiss() {
    document.documentElement.setAttribute("data-beta-dismissed", "1");
    try {
      localStorage.setItem(BETA_DISMISS_KEY, "1");
    } catch {
      // Private mode: it just comes back next visit.
    }
  }

  return (
    <div className="beta-bar border-b border-[#262B36] bg-[#14171F]">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-1.5 text-xs text-[#94A3B8] sm:text-[13px]">
        <span className="flex-none rounded-full border border-[#E11D48]/50 bg-[#E11D48]/10 px-2 py-0.5 text-[10px] font-bold tracking-[0.14em] text-[#E11D48]">BETA</span>
        <p className="min-w-0 flex-1 leading-snug">
          StatsPuck is in Beta. Explore freely, but the data is still being refined. Spot something off?{" "}
          <button type="button" onClick={() => openFeedback()} className="font-semibold whitespace-nowrap text-[#38BDF8] hover:underline">
            Let us know →
          </button>
        </p>
        <button type="button" onClick={dismiss} aria-label="Hide beta notice" className="grid h-7 w-7 flex-none place-items-center rounded-full hover:bg-white/5 hover:text-white">
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
    </div>
  );
}
