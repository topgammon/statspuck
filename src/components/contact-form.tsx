"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { sendToInbox, useTurnstile } from "@/lib/inbox";

const noSubscribe = () => () => {};

// The Contact page form. Messages go to info@statspuck.com (and are saved as a backup).
// Link straight to a topic with /contact?topic=front-office (or any slug below).

export const CONTACT_TOPICS = [
  { slug: "general", label: "General feedback" },
  { slug: "front-office", label: "Front Office & Consulting" },
  { slug: "data", label: "Data correction" },
  { slug: "idea", label: "Feature idea" },
  { slug: "bug", label: "Bug report" },
  { slug: "media", label: "Media / press" },
  { slug: "partnerships", label: "Partnerships" },
];

const FIELD = "rounded-lg border border-[#262B36] bg-[#0B0D10] px-3 py-2 outline-none focus:border-[#38BDF8]";

export function ContactForm() {
  const urlTopic = useSyncExternalStore(
    noSubscribe,
    () => new URLSearchParams(window.location.search).get("topic"),
    () => null,
  );
  const [picked, setTopic] = useState<string | null>(null);
  const topic = picked ?? (CONTACT_TOPICS.some((t) => t.slug === urlTopic) ? urlTopic! : CONTACT_TOPICS[0].slug);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const { ref: turnstileRef, getToken, reset } = useTurnstile();
  const isFrontOffice = topic === "front-office";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const get = (key: string) => String(form.get(key) ?? "").trim();
    setError("");
    if (!get("email")) return setError("Please add your email so we can reply.");
    if (get("message").length < 3) return setError("Please write a short message.");
    setStatus("sending");
    const token = await getToken();
    const result = await sendToInbox(
      {
        kind: "contact",
        topic: CONTACT_TOPICS.find((t) => t.slug === topic)?.label ?? topic,
        name: get("name"),
        email: get("email"),
        organization: isFrontOffice ? get("organization") : "",
        role: isFrontOffice ? get("role") : "",
        message: get("message"),
        page_url: window.location.href,
        website: get("website"),
      },
      token,
    );
    reset();
    if (result.ok) setStatus("sent");
    else {
      setStatus("idle");
      setError(result.error ?? "Something went wrong.");
    }
  }

  if (status === "sent") {
    return (
      <div className="mt-6 rounded-2xl border border-[#10B981]/40 bg-[#10B981]/[0.06] p-6">
        <p className="display text-2xl font-bold text-[#F8FAFC]">Thanks, message sent.</p>
        <p className="mt-2 text-sm text-[#94A3B8]">It went straight to the StatsPuck inbox. If it needs a reply, you&apos;ll hear back at the email you gave.</p>
        <button type="button" onClick={() => setStatus("idle")} className="mt-4 text-sm font-semibold text-[#38BDF8] hover:underline">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mt-6 grid gap-4 rounded-2xl border border-[#262B36] bg-[#14171F] p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          <span className="text-[#94A3B8]">Name</span>
          <input name="name" autoComplete="name" maxLength={120} className={FIELD} />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="text-[#94A3B8]">
            Email <span className="text-[#E11D48]">*</span>
          </span>
          <input name="email" type="email" autoComplete="email" required maxLength={200} className={FIELD} />
        </label>
      </div>
      <label className="grid gap-1 text-sm">
        <span className="text-[#94A3B8]">Topic</span>
        <select name="topic" value={topic} onChange={(e) => setTopic(e.target.value)} className={FIELD}>
          {CONTACT_TOPICS.map((t) => (
            <option key={t.slug} value={t.slug}>
              {t.label}
            </option>
          ))}
        </select>
      </label>
      {isFrontOffice ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-sm">
            <span className="text-[#94A3B8]">
              Organization <span className="text-xs">(optional)</span>
            </span>
            <input name="organization" autoComplete="organization" maxLength={160} placeholder="Team, agency or company" className={FIELD} />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="text-[#94A3B8]">
              Role <span className="text-xs">(optional)</span>
            </span>
            <input name="role" autoComplete="organization-title" maxLength={120} placeholder="e.g. Scout, Agent, Analyst" className={FIELD} />
          </label>
        </div>
      ) : null}
      <label className="grid gap-1 text-sm">
        <span className="text-[#94A3B8]">
          Message <span className="text-[#E11D48]">*</span>
        </span>
        <textarea name="message" rows={6} required maxLength={5000} className={FIELD} />
      </label>
      {/* Hidden from people; bots fill it in. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <div ref={turnstileRef} />
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={status === "sending"}
          className="rounded-lg bg-[#E11D48] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#F43F5E] disabled:cursor-wait disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
        {error ? (
          <p role="alert" className="text-sm text-[#EF4444]">
            {error}
          </p>
        ) : (
          <p className="text-xs text-[#94A3B8]">Or email info@statspuck.com directly.</p>
        )}
      </div>
    </form>
  );
}
