"use client";

import { useEffect, useState, type FormEvent } from "react";
import { OPEN_FEEDBACK_EVENT, sendToInbox, useTurnstile } from "@/lib/inbox";

// Small "Feedback" button on every page + the Feedback / Report Bug modal.
// The modal also opens from the Beta bar (openFeedback() in src/lib/inbox.ts).
// The current page address is attached automatically.

const CATEGORIES = [
  { id: "Bug", hint: "Something broken, stuck or not loading" },
  { id: "Suggestion", hint: "An idea, a tool you want, something to improve" },
  { id: "Data looks wrong", hint: "A number, grade or player detail that seems off" },
];

const FIELD = "w-full rounded-lg border border-[#262B36] bg-[#0B0D10] px-3 py-2 text-sm outline-none focus:border-[#38BDF8]";

export function FeedbackWidget() {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState(CATEGORIES[0].id);

  useEffect(() => {
    function onOpen(event: Event) {
      const wanted = (event as CustomEvent<{ category?: string }>).detail?.category;
      if (wanted && CATEGORIES.some((c) => c.id === wanted)) setCategory(wanted);
      setOpen(true);
    }
    window.addEventListener(OPEN_FEEDBACK_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_FEEDBACK_EVENT, onOpen);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed right-3 bottom-3 z-40 inline-flex items-center gap-1.5 rounded-full border border-[#262B36] bg-[#14171F]/95 px-3 py-2 text-xs font-semibold text-[#94A3B8] shadow-lg backdrop-blur transition hover:border-[#38BDF8]/60 hover:text-white sm:right-4 sm:bottom-4"
        aria-label="Send feedback or report a bug"
      >
        <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
        </svg>
        <span>Feedback</span>
      </button>
      {open ? <FeedbackModal category={category} setCategory={setCategory} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

function FeedbackModal({ category, setCategory, onClose }: { category: string; setCategory: (c: string) => void; onClose: () => void }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const { ref: turnstileRef, getToken, reset } = useTurnstile();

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

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const get = (key: string) => String(form.get(key) ?? "").trim();
    setError("");
    if (get("message").length < 3) return setError("Please tell us a little about it.");
    setStatus("sending");
    const token = await getToken();
    const result = await sendToInbox(
      { kind: "feedback", topic: category, message: get("message"), email: get("email"), page_url: window.location.href, website: get("website") },
      token,
    );
    reset();
    if (result.ok) setStatus("sent");
    else {
      setStatus("idle");
      setError(result.error ?? "Something went wrong.");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Send feedback">
      <button type="button" className="absolute inset-0 cursor-default" aria-label="Close feedback" onClick={onClose} />
      <div className="relative max-h-[94dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[#262B36] bg-[#14171F] shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between gap-4 border-b border-[#262B36] px-5 py-4">
          <div>
            <p className="text-[11px] tracking-[0.18em] text-[#94A3B8] uppercase">Beta feedback</p>
            <h2 className="text-lg font-semibold text-[#F8FAFC]">Report a bug or suggest something</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 flex-none place-items-center rounded-full text-[#94A3B8] hover:bg-white/5 hover:text-white">
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {status === "sent" ? (
          <div className="px-5 py-8 text-center">
            <p className="display text-2xl font-bold text-[#10B981]">Got it, thank you!</p>
            <p className="mt-2 text-sm text-[#94A3B8]">Every report gets read. This is exactly how StatsPuck gets better during the beta.</p>
            <button type="button" onClick={onClose} className="mt-5 rounded-lg bg-[#E11D48] px-5 py-2 text-sm font-bold text-white hover:bg-[#F43F5E]">
              Back to the site
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="grid gap-4 px-5 py-5">
            <fieldset className="grid gap-2">
              <legend className="mb-2 text-sm text-[#94A3B8]">What kind of feedback?</legend>
              {CATEGORIES.map((c) => (
                <label
                  key={c.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 transition ${category === c.id ? "border-[#38BDF8] bg-[#38BDF8]/[0.07]" : "border-[#262B36] bg-[#0B0D10]/50 hover:border-[#38BDF8]/50"}`}
                >
                  <input type="radio" name="category" value={c.id} checked={category === c.id} onChange={() => setCategory(c.id)} className="mt-1 accent-[#38BDF8]" />
                  <span>
                    <span className="block text-sm font-semibold text-[#F8FAFC]">{c.id}</span>
                    <span className="block text-xs text-[#94A3B8]">{c.hint}</span>
                  </span>
                </label>
              ))}
            </fieldset>
            <label className="grid gap-1 text-sm">
              <span className="text-[#94A3B8]">Tell us more</span>
              <textarea name="message" rows={4} maxLength={5000} required className={FIELD} placeholder={category === "Data looks wrong" ? "Which player or number, and what should it be?" : "What happened, or what would you like to see?"} />
            </label>
            <label className="grid gap-1 text-sm">
              <span className="text-[#94A3B8]">
                Email <span className="text-xs">(optional, only if you&apos;d like a reply)</span>
              </span>
              <input name="email" type="email" autoComplete="email" maxLength={200} className={FIELD} />
            </label>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
            <div ref={turnstileRef} />
            <p className="text-xs text-[#94A3B8]">The page you&apos;re on is attached automatically.</p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={status === "sending"}
                className="rounded-lg bg-[#E11D48] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#F43F5E] disabled:cursor-wait disabled:opacity-60"
              >
                {status === "sending" ? "Sending…" : "Send feedback"}
              </button>
              {error ? (
                <p role="alert" className="text-sm text-[#EF4444]">
                  {error}
                </p>
              ) : null}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
