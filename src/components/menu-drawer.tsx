"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { INFO_LINKS, NAV, activeNavHref, type NavEntry } from "@/lib/nav";

// ☰ menu: Game Edge, Ref Watch, Drafting ▾, Development, Asset Management ▾, Leaderboards ▾,
// Card Studio, then the small Info links. The order and grouping live in src/lib/nav.ts.

function PrimaryLink({ href, label, blurb, active }: { href: string; label: string; blurb?: string; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`group relative flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition ${active ? "bg-[#38BDF8]/10" : "hover:bg-white/[0.04]"}`}
    >
      {active ? <span aria-hidden className="absolute top-2 bottom-2 left-0 w-0.5 rounded-full bg-[#38BDF8]" /> : null}
      <span className="min-w-0">
        <span className={`display block text-lg leading-tight font-bold ${active ? "text-[#38BDF8]" : "text-[#F8FAFC]"}`}>{label}</span>
        {blurb ? <span className="mt-0.5 block truncate text-xs text-[#94A3B8]">{blurb}</span> : null}
      </span>
      <span aria-hidden className="text-[#475569] transition group-hover:translate-x-0.5 group-hover:text-[#94A3B8]">
        →
      </span>
    </Link>
  );
}

function NavGroup({ entry, current, open, onToggle }: { entry: Extract<NavEntry, { kind: "group" }>; current: string | null; open: boolean; onToggle: () => void }) {
  const activeHref = entry.items.some((item) => item.href === current) ? current : null;
  const id = `nav-${entry.label.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={id}
        className={`relative flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${activeHref ? "bg-[#38BDF8]/[0.06]" : "hover:bg-white/[0.04]"}`}
      >
        {activeHref ? <span aria-hidden className="absolute top-2 bottom-2 left-0 w-0.5 rounded-full bg-[#38BDF8]" /> : null}
        <span className="min-w-0">
          <span className={`display block text-lg leading-tight font-bold ${activeHref ? "text-[#38BDF8]" : "text-[#F8FAFC]"}`}>{entry.label}</span>
          <span className="mt-0.5 block truncate text-xs text-[#94A3B8]">{entry.blurb}</span>
        </span>
        <svg aria-hidden viewBox="0 0 20 20" className={`h-4 w-4 flex-none text-[#94A3B8] transition-transform duration-200 ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m5 8 5 5 5-5" />
        </svg>
      </button>
      <div id={id} className={`grid transition-[grid-template-rows] duration-200 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <ul className="ml-4 overflow-hidden border-l border-[#262B36]" inert={!open}>
          {entry.items.map((item) => {
            const active = item.href === activeHref;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`-ml-px block border-l py-1.5 pr-2 pl-3.5 text-sm transition ${
                    active ? "border-[#38BDF8] font-semibold text-[#38BDF8]" : "border-transparent text-[#CBD5E1] hover:border-[#475569] hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export function MenuDrawer() {
  const [open, setOpen] = useState(false);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const pathname = usePathname();
  const closeRef = useRef<HTMLButtonElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  // Groups the visitor opened or closed by hand. The group holding the current page starts open.
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const current = activeNavHref(pathname);
  const openGroups = new Set(
    NAV.filter((entry) => entry.kind === "group" && (toggled[entry.label] ?? entry.items.some((item) => item.href === current))).map((entry) => entry.label),
  );
  const toggleGroup = (label: string) => setToggled((prev) => ({ ...prev, [label]: !openGroups.has(label) }));

  useEffect(() => {
    if (!open) return;
    const button = buttonRef.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      button?.focus();
    };
  }, [open]);


  const drawer = (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        onClick={() => setOpen(false)}
        className={`absolute inset-0 bg-black/60 backdrop-blur-[2px] transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        inert={!open}
        onClick={(event) => {
          // Any link inside the drawer closes it.
          if ((event.target as HTMLElement).closest("a")) setOpen(false);
        }}
        className={`absolute top-0 right-0 flex h-full w-[min(22rem,88vw)] flex-col border-l border-[#262B36] bg-[#14171F] shadow-[-20px_0_60px_rgba(0,0,0,0.5)] transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#262B36] px-5 py-4">
          <span className="display text-sm font-bold tracking-[0.18em] text-[#94A3B8] uppercase">Menu</span>
          <button
            ref={closeRef}
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#262B36] text-[#94A3B8] transition hover:border-[#38BDF8] hover:text-white"
          >
            <svg aria-hidden viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M5 5l10 10M15 5 5 15" />
            </svg>
          </button>
        </div>

        <nav aria-label="Site sections" className="flex-1 overflow-y-auto px-3 py-3">
          <ul className="grid gap-0.5">
            {NAV.map((entry) =>
              entry.kind === "link" ? (
                <li key={entry.label}>
                  <PrimaryLink href={entry.href} label={entry.label} blurb={entry.blurb} active={entry.href === current} />
                </li>
              ) : (
                <li key={entry.label}>
                  <NavGroup entry={entry} current={current} open={openGroups.has(entry.label)} onToggle={() => toggleGroup(entry.label)} />
                </li>
              ),
            )}
          </ul>

          <div className="mx-3 mt-4 border-t border-[#262B36] pt-4">
            <p className="text-[10px] font-semibold tracking-[0.18em] text-[#64748B] uppercase">Info</p>
            <ul className="mt-2 grid gap-0.5">
              {INFO_LINKS.map((link) => {
                const active = link.href === current;
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={`block rounded-lg px-2 py-1.5 text-sm transition ${active ? "text-[#38BDF8]" : "text-[#94A3B8] hover:bg-white/[0.03] hover:text-white"}`}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        <div className="border-t border-[#262B36] px-5 py-4 text-sm">
          <Link href="/" className="display font-bold tracking-[0.06em] text-[#94A3B8] transition hover:text-white">
            STATSPUCK Home
          </Link>
        </div>
      </aside>
    </div>
  );

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        aria-expanded={open}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#262B36] bg-[#14171F] text-sm font-semibold text-[#F8FAFC] transition hover:border-[#38BDF8]"
      >
        <svg aria-hidden viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M3 5h14M3 10h14M3 15h14" />
        </svg>
      </button>
      {mounted ? createPortal(drawer, document.body) : null}
    </>
  );
}
