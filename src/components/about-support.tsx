"use client";

import Link from "next/link";
import { useState } from "react";
import { trackShare, withShareTags } from "@/lib/analytics";
import { BUY_ME_A_COFFEE_URL, CONSULTING_HREF, CONTACT_EMAIL, FOUNDER_NAME, LINKEDIN_URL, SHARE_URL } from "@/lib/support-links";

// "About & Support StatsPuck": the quiet sign-off at the bottom of the home page.
// Name and LinkedIn come from src/lib/support-links.ts. Until filled in they show as amber placeholders.

const CHIP = "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition";

const isPlaceholder = (value: string) => value.startsWith("[");

function Placeholder({ value, className }: { value: string; className: string }) {
  if (!isPlaceholder(value)) return <span className={className}>{value}</span>;
  return <span className="rounded border border-dashed border-[#F59E0B]/60 px-1 font-semibold text-[#F59E0B]">{value}</span>;
}

function LinkedInIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 text-[#38BDF8]" fill="currentColor">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3v-11zm6.5 0h3.8v1.5h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1v5.45h-4v-4.83c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.91h-4v-11z" />
    </svg>
  );
}

export function AboutSupport() {
  const [toast, setToast] = useState("");

  async function share() {
    const link = withShareTags(SHARE_URL, "copy_link");
    trackShare("copy_link", "about", { item: "StatsPuck home", kind: "site" });
    try {
      await navigator.clipboard.writeText(link);
      setToast("Link Copied!");
    } catch {
      setToast(link);
    }
    window.setTimeout(() => setToast(""), 2200);
  }

  return (
    <section id="about" className="mt-14 scroll-mt-24">
      <div className="relative overflow-hidden rounded-2xl border border-[#262B36] bg-[#14171F] p-6 sm:p-8">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[#E11D48] via-[#38BDF8]/60 to-transparent" />
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#E11D48] uppercase">About & Support</p>
            <h2 className="display mt-1 text-2xl font-bold sm:text-3xl">Built independently in Calgary.</h2>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
              <p>
                StatsPuck is built and maintained by <Placeholder value={FOUNDER_NAME} className="font-semibold text-[#F8FAFC]" />, an independent hockey analyst and developer
                based in Calgary, Alberta. Every grade, rating, and model on this site is designed, coded, and verified from two decades of NHL data—built to replace hot takes
                with objective math.
              </p>
              <p>
                StatsPuck&apos;s core data and tools are free to explore with <span className="font-semibold text-[#F8FAFC]">zero ads</span>. The goal is simple: build
                research-grade tools that help fans, media, player agencies, and hockey operations departments make smarter decisions.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {isPlaceholder(LINKEDIN_URL) ? (
                <span className={`${CHIP} border-dashed border-[#F59E0B]/60 text-[#F59E0B]`} title="Add your LinkedIn URL in src/lib/support-links.ts">
                  <LinkedInIcon />
                  LinkedIn {LINKEDIN_URL}
                </span>
              ) : (
                <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={`${CHIP} border-[#262B36] text-[#F8FAFC] hover:border-[#38BDF8]/60`}>
                  <LinkedInIcon />
                  LinkedIn
                </a>
              )}
              <a href={`mailto:${CONTACT_EMAIL}`} className={`${CHIP} border-[#262B36] text-[#F8FAFC] hover:border-[#38BDF8]/60`}>
                <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 text-[#38BDF8]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
                {CONTACT_EMAIL}
              </a>
              <Link href={CONSULTING_HREF} className={`${CHIP} border-[#38BDF8]/40 bg-[#38BDF8]/[0.06] text-[#F8FAFC] hover:border-[#38BDF8]`}>
                Front Office & Consulting Inquiries <span className="text-[#38BDF8]">→</span>
              </Link>
            </div>
          </div>

          <div className="grid gap-2.5">
            <button
              type="button"
              onClick={share}
              className="flex items-center justify-between gap-3 rounded-xl bg-[#E11D48] px-4 py-3 text-left text-sm font-semibold text-white shadow-[0_6px_20px_-8px_rgba(225,29,72,0.7)] transition hover:bg-[#F43F5E]"
            >
              <span>Share StatsPuck</span>
              <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                <path d="M8 7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v10h-2V7H10v2H8V7zm-4 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8zm2 0v8h8v-8H6z" />
              </svg>
            </button>
            {/* Placeholder link: swap BUY_ME_A_COFFEE_URL in src/lib/support-links.ts */}
            <a
              href={BUY_ME_A_COFFEE_URL}
              target={BUY_ME_A_COFFEE_URL.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 rounded-xl border border-[#262B36] bg-[#0B0D10]/60 px-4 py-3 text-sm font-semibold text-[#F8FAFC] transition hover:border-[#38BDF8]/60"
            >
              <span>Buy Me a Coffee</span>
              <span className="text-[#38BDF8]">☕</span>
            </a>
            <p className="px-1 text-xs leading-relaxed text-[#94A3B8]">
              If StatsPuck has helped you win an argument, a fantasy league or a negotiation, the best thank-you is to pass it along.
            </p>
          </div>
        </div>
      </div>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center">
        {toast ? <span className="rounded-full border border-[#10B981]/40 bg-[#0B0D10] px-4 py-2 text-sm text-[#10B981] shadow-lg">{toast}</span> : null}
      </div>
    </section>
  );
}
