"use client";

import { useEffect } from "react";
import { BUY_ME_A_COFFEE_URL } from "@/lib/support-links";

// Ko-fi tip panel shown inside the site (no redirect). Opened by the "Buy Me a Coffee" button.
// Close with ×, Escape, or a click outside the panel.

const EMBED_URL = `${BUY_ME_A_COFFEE_URL.replace(/\/$/, "")}/?hidefeed=true&widget=true&embed=true`;

export function KofiModal({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <div className="kofi-fade fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Support StatsPuck on Ko-fi">
      <button type="button" className="absolute inset-0 cursor-default" aria-label="Close" onClick={onClose} />
      <div className="kofi-rise relative flex max-h-[94dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-[#262B36] bg-[#14171F] shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between gap-4 border-b border-[#262B36] px-5 py-4">
          <div>
            <p className="text-[11px] tracking-[0.18em] text-[#E11D48] uppercase">Support StatsPuck</p>
            <h2 className="text-lg font-semibold text-[#F8FAFC]">Buy Me a Coffee ☕</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 flex-none place-items-center rounded-full text-[#94A3B8] hover:bg-white/5 hover:text-white">
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {/* Ko-fi's panel is light, so it sits on its own rounded card inside the dark modal. */}
          <div className="overflow-hidden rounded-2xl bg-[#f9f9f9]">
            <iframe src={EMBED_URL} title="Support StatsPuck on Ko-fi" className="block h-[690px] w-full border-0" loading="lazy" />
          </div>
        </div>
        <p className="border-t border-[#262B36] px-5 py-3 text-center text-xs text-[#94A3B8]">
          Payments are handled securely by Ko-fi.{" "}
          <a href={BUY_ME_A_COFFEE_URL} target="_blank" rel="noopener noreferrer" className="text-[#38BDF8] hover:underline">
            Open Ko-fi in a new tab
          </a>
        </p>
      </div>
    </div>
  );
}
