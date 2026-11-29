"use client";

import { useCallback, useEffect, useRef } from "react";
import { track } from "@/lib/analytics";

// Contact form + Feedback button: sends to functions/api/contact.js (saved to D1, emailed to info@).

/** Public Turnstile site key (safe to ship). The secret lives only on Cloudflare. */
export const TURNSTILE_SITE_KEY = "0x4AAAAAAGYXuwRbTv9ElQ_q";
const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type Turnstile = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

let scriptPromise: Promise<void> | null = null;
function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = TURNSTILE_SRC;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        scriptPromise = null;
        reject(new Error("Turnstile failed to load"));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

/** Invisible Cloudflare spam check. Attach `ref` to an empty div inside the form. */
export function useTurnstile() {
  const ref = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const token = useRef("");

  useEffect(() => {
    let cancelled = false;
    loadTurnstile()
      .then(() => {
        if (cancelled || !ref.current || !window.turnstile) return;
        widget.current = window.turnstile.render(ref.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: "dark",
          "refresh-expired": "auto",
          callback: (value: string) => {
            token.current = value;
          },
          "expired-callback": () => {
            token.current = "";
          },
        });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      if (widget.current && window.turnstile) window.turnstile.remove(widget.current);
      widget.current = null;
    };
  }, []);

  /** Waits up to ~8 seconds for the check to finish. */
  const getToken = useCallback(async () => {
    for (let i = 0; i < 40 && !token.current; i++) await new Promise((r) => setTimeout(r, 200));
    return token.current;
  }, []);

  const reset = useCallback(() => {
    token.current = "";
    if (widget.current && window.turnstile) window.turnstile.reset(widget.current);
  }, []);

  return { ref, getToken, reset };
}

export type InboxMessage = {
  kind: "contact" | "feedback";
  topic: string;
  message: string;
  name?: string;
  email?: string;
  organization?: string;
  role?: string;
  page_url?: string;
  website?: string; // hidden honeypot field
};

export async function sendToInbox(payload: InboxMessage, token: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...payload, token }),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (res.ok && data.ok) {
      track(payload.kind === "feedback" ? "Feedback sent" : "Contact sent", { topic: payload.topic });
      return { ok: true };
    }
    return { ok: false, error: data.error || "Something went wrong. Please try again." };
  } catch {
    return { ok: false, error: "Couldn't reach StatsPuck. Check your connection and try again." };
  }
}

/** Open the Feedback / Report Bug modal from anywhere (beta bar, buttons). */
export const OPEN_FEEDBACK_EVENT = "statspuck:open-feedback";
export function openFeedback(category?: string) {
  window.dispatchEvent(new CustomEvent(OPEN_FEEDBACK_EVENT, { detail: { category } }));
}
