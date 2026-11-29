// Umami analytics (free, cookieless). The script tag lives in src/app/layout.tsx.
// FOUNDER: paste your Umami "Website ID" below once your account is set up. Until then nothing is tracked.
export const UMAMI_WEBSITE_ID = "";
export const UMAMI_SCRIPT_URL = "https://cloud.umami.is/script.js";

type EventData = Record<string, string | number | boolean | null | undefined>;

declare global {
  interface Window {
    umami?: { track: (event: string, data?: Record<string, string | number | boolean>) => void };
  }
}

/** Send a custom event to Umami. Safe to call anywhere: does nothing if Umami is blocked or not set up. */
export function track(event: string, data?: EventData) {
  if (typeof window === "undefined") return;
  try {
    const clean: Record<string, string | number | boolean> = {};
    for (const [key, value] of Object.entries(data ?? {})) {
      if (value === undefined || value === null || value === "") continue;
      clean[key] = typeof value === "string" ? value.slice(0, 200) : value;
    }
    window.umami?.track(event, clean);
  } catch {
    // Analytics must never break the page.
  }
}

/** Where a share went. Used as utm_source on the shared link and as the "method" on the Share event. */
export type ShareMethod = "x" | "reddit" | "bluesky" | "facebook" | "copy_link" | "copy_image" | "download" | "native";

/** Which part of the site the share came from. */
export type ShareSource = "share_modal" | "card_studio" | "roster_builder" | "about";

/**
 * Record one share. `item` is what was shared (player, team, trade, card), `kind` its type.
 * Shows in Umami under Events → "Share", with these properties to filter by.
 */
export function trackShare(method: ShareMethod, source: ShareSource, details: { item?: string; kind?: string; format?: string } = {}) {
  track("Share", { method, source, item: details.item, kind: details.kind, format: details.format, page: typeof window === "undefined" ? undefined : window.location.pathname });
}

/**
 * Add referral tags to a link we hand out, so people who click it show up in Umami
 * as coming from a share (Sources → UTM). Keeps any existing query string and #hash.
 */
export function withShareTags(url: string, method: ShareMethod): string {
  try {
    const parsed = new URL(url);
    parsed.searchParams.set("utm_source", method === "copy_link" ? "shared_link" : method);
    parsed.searchParams.set("utm_medium", method === "copy_link" ? "share" : "social");
    parsed.searchParams.set("utm_campaign", "share");
    return parsed.toString();
  } catch {
    return url;
  }
}
