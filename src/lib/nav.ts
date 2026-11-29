// Site navigation: one list used by the ☰ menu drawer and the footer, so they never drift apart.
// Order matters: it is the order visitors see.

export type NavLink = { label: string; href: string; blurb?: string };
export type NavEntry =
  | ({ kind: "link" } & NavLink)
  | { kind: "group"; label: string; blurb: string; items: NavLink[] };

export const NAV: NavEntry[] = [
  { kind: "link", label: "Game Edge", href: "/game-edge", blurb: "Tonight's pregame matchup reports" },
  { kind: "link", label: "Ref Watch", href: "/ref-watch", blurb: "Every referee graded, plus the Ref Edge" },
  {
    kind: "group",
    label: "Drafting",
    blurb: "Every pick since 2005, graded",
    items: [
      { label: "Draft Rater", href: "/draft-rater" },
      { label: "Draft Classes", href: "/draft-rater/drafts" },
      { label: "Draft Lottery Simulator", href: "/lottery" },
    ],
  },
  { kind: "link", label: "Development", href: "/development", blurb: "League-by-league routes to the NHL" },
  {
    kind: "group",
    label: "Asset Management",
    blurb: "Trades, contracts and roster building",
    items: [
      { label: "Trade Machine", href: "/trade-machine" },
      { label: "UFA & RFA Tracker", href: "/ufa-tracker" },
      { label: "Rumor & Buzz Tracker", href: "/rumors" },
      { label: "Trade Rater", href: "/trade-machine/rater" },
      { label: "Trade Trees", href: "/trade-machine/trees" },
      { label: "Perfect Roster", href: "/perfect-roster" },
    ],
  },
  {
    kind: "group",
    label: "Leaderboards",
    blurb: "Players, teams and GMs ranked",
    items: [
      { label: "Overall Skill", href: "/leaderboards" },
      { label: "Teams", href: "/leaderboards?board=teams" },
      { label: "General Managers", href: "/leaderboards?board=gms" },
      { label: "Franchise Rankings", href: "/trade-machine/rankings" },
      { label: "Best Contract Value", href: "/leaderboards?board=contracts" },
      { label: "Draft Steals", href: "/leaderboards?board=steals" },
      { label: "Lottery Luck", href: "/leaderboards?board=lottery" },
      { label: "Milestone Watch", href: "/leaderboards?board=milestones" },
      { label: "Season Leaders", href: "/leaderboards?board=seasons" },
      { label: "Trophy Favorites", href: "/trophies" },
    ],
  },
  { kind: "link", label: "Card Studio", href: "/card-studio", blurb: "Make share-ready graphics" },
];

export const INFO_LINKS: NavLink[] = [
  { label: "Methodology", href: "/methodology" },
  { label: "About / Support", href: "/#about" },
  { label: "Contact", href: "/contact" },
];

/** Path part of a nav href ("/leaderboards?board=teams" -> "/leaderboards"). */
export function navPath(href: string): string {
  return href.split(/[?#]/)[0] || "/";
}

/**
 * The one nav href that owns this page: the most specific match across the whole menu,
 * so /trade-machine/rankings lights up "Franchise Rankings", not "Trade Machine".
 */
export function activeNavHref(pathname: string): string | null {
  const all = [...NAV.flatMap((entry) => (entry.kind === "link" ? [entry] : entry.items)), ...INFO_LINKS.filter((link) => !link.href.startsWith("/#"))];
  const matches = all.filter((link) => isActivePath(pathname, link.href));
  matches.sort((a, b) => navPath(b.href).length - navPath(a.href).length);
  return matches[0]?.href ?? null;
}

/** True when the current page belongs to this link (exact page, or a page below it). */
export function isActivePath(pathname: string, href: string): boolean {
  const path = navPath(href);
  if (path === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
}
