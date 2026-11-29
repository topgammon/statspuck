import type { ReactNode } from "react";

// Building blocks for /methodology: weight bars, formula cards, threshold ladders,
// a pipeline diagram and the "Expand the math (for nerds)" accordion. Server-rendered, no JS.

export const C = {
  canvas: "#0B0D10",
  panel: "#14171F",
  line: "#262B36",
  ink: "#F8FAFC",
  muted: "#94A3B8",
  crimson: "#E11D48",
  ice: "#38BDF8",
  gold: "#F59E0B",
  emerald: "#10B981",
  violet: "#8B5CF6",
  orange: "#F97316",
  red: "#EF4444",
  blue: "#3B82F6",
  slate: "#64748B",
};

export type Weight = { label: string; weight: number; color: string; note?: string };

/** One stacked bar plus a labelled legend. Weights are normalised, so pass raw numbers. */
export function WeightBars({ rows, caption }: { rows: Weight[]; caption?: string }) {
  const total = rows.reduce((sum, row) => sum + row.weight, 0) || 1;
  return (
    <figure>
      <div className="flex h-3 overflow-hidden rounded-full bg-white/5" role="img" aria-label={rows.map((r) => `${r.label} ${Math.round((100 * r.weight) / total)}%`).join(", ")}>
        {rows.map((row) => (
          <span key={row.label} style={{ width: `${(100 * row.weight) / total}%`, background: row.color }} className="h-full border-r border-[#0B0D10] last:border-r-0" />
        ))}
      </div>
      <ul className="mt-3 grid gap-1.5">
        {rows.map((row) => {
          const pct = (100 * row.weight) / total;
          return (
            <li key={row.label} className="grid grid-cols-[auto_1fr_auto] items-center gap-2 text-sm">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: row.color }} />
              <span className="min-w-0 truncate text-[#CBD5E1]">
                {row.label}
                {row.note ? <span className="text-[#64748B]"> · {row.note}</span> : null}
              </span>
              <span className="font-semibold text-[#F8FAFC] tabular-nums">{Number.isInteger(Math.round(pct * 10) / 10) || pct >= 10 ? Math.round(pct) : pct.toFixed(1)}%</span>
            </li>
          );
        })}
      </ul>
      {caption ? <figcaption className="mt-2 text-xs text-[#64748B]">{caption}</figcaption> : null}
    </figure>
  );
}

/** A short formula on a dark card. Children are lines of the formula. */
export function Formula({ label = "The formula", children }: { label?: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-[#262B36] bg-[#0B0D10] p-4">
      <p className="text-[10px] font-semibold tracking-[0.18em] text-[#38BDF8] uppercase">{label}</p>
      <div className="mt-2 space-y-1 font-mono text-[13px] leading-6 break-words text-[#F8FAFC]">{children}</div>
    </div>
  );
}

export type Band = { label: string; range: string; color: string; note?: string };

/** Horizontal ladder of grade or rating bands, best first. */
export function Ladder({ bands, title = "Grade thresholds" }: { bands: Band[]; title?: string }) {
  return (
    <div>
      <p className="text-[10px] font-semibold tracking-[0.18em] text-[#94A3B8] uppercase">{title}</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {bands.map((band) => (
          <span
            key={band.label}
            className="inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs"
            style={{ borderColor: `${band.color}55`, background: `${band.color}14` }}
            title={band.note}
          >
            <span className="font-bold" style={{ color: band.color }}>
              {band.label}
            </span>
            <span className="text-[#CBD5E1] tabular-nums">{band.range}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** "Expand the math (for nerds)". Native <details>, so it works without JavaScript. */
export function NerdMath({ children, title = "Expand the math (for nerds)" }: { children: ReactNode; title?: string }) {
  return (
    <details className="group rounded-xl border border-[#262B36] bg-[#0B0D10]/60 open:border-[#38BDF8]/40">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-[#F8FAFC] select-none [&::-webkit-details-marker]:hidden">
        <span className="inline-flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-md bg-[#38BDF8]/10 font-mono text-xs text-[#38BDF8]">∑</span>
          {title}
        </span>
        <svg aria-hidden viewBox="0 0 20 20" className="h-4 w-4 text-[#94A3B8] transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="m5 8 5 5 5-5" />
        </svg>
      </summary>
      <div className="space-y-3 border-t border-[#262B36] px-4 py-4 text-sm leading-6 text-[#CBD5E1] [&_code]:rounded [&_code]:bg-white/5 [&_code]:px-1 [&_code]:font-mono [&_code]:text-[12.5px] [&_code]:text-[#F8FAFC] [&_li]:ml-4 [&_li]:list-disc [&_strong]:text-[#F8FAFC]">
        {children}
      </div>
    </details>
  );
}

/** Small labelled number tile. */
export function Stat({ value, label, color = C.ink }: { value: string; label: string; color?: string }) {
  return (
    <div className="rounded-xl border border-[#262B36] bg-[#0B0D10]/60 px-3 py-2.5">
      <p className="display text-2xl leading-none font-bold tabular-nums" style={{ color }}>
        {value}
      </p>
      <p className="mt-1 text-[11px] leading-tight text-[#94A3B8]">{label}</p>
    </div>
  );
}

/** Left-to-right flow of boxes with arrows; wraps to a column on phones. */
export function Flow({ steps }: { steps: { title: string; sub: string; color: string }[] }) {
  return (
    <ol className="flex flex-col items-stretch gap-2 md:flex-row md:items-center">
      {steps.map((step, index) => (
        <li key={step.title} className="flex flex-1 flex-col items-stretch gap-2 md:flex-row md:items-center">
          <div className="flex-1 rounded-xl border bg-[#0B0D10]/60 px-3 py-2.5" style={{ borderColor: `${step.color}66` }}>
            <p className="text-[10px] font-semibold tracking-[0.16em] uppercase" style={{ color: step.color }}>
              Step {index + 1}
            </p>
            <p className="mt-0.5 text-sm font-semibold text-[#F8FAFC]">{step.title}</p>
            <p className="text-xs leading-snug text-[#94A3B8]">{step.sub}</p>
          </div>
          {index < steps.length - 1 ? (
            <span aria-hidden className="self-center text-[#475569] md:px-0.5">
              <span className="md:hidden">↓</span>
              <span className="hidden md:inline">→</span>
            </span>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

/** Vertical bars, e.g. year-by-year discounting. Values 0..max. */
export function MiniBars({ values, labels, color, max, format }: { values: number[]; labels: string[]; color: string; max?: number; format: (v: number) => string }) {
  const top = max ?? Math.max(...values, 1);
  return (
    <div className="flex h-32 items-end gap-1.5" role="img" aria-label={values.map((v, i) => `${labels[i]} ${format(v)}`).join(", ")}>
      {values.map((value, index) => (
        <div key={labels[index]} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
          <span className="text-[10px] text-[#CBD5E1] tabular-nums">{format(value)}</span>
          <div className="w-full rounded-t-md" style={{ height: `${Math.max(4, (value / top) * 100)}%`, background: color, opacity: 0.35 + 0.65 * (value / top) }} />
          <span className="text-[10px] text-[#64748B]">{labels[index]}</span>
        </div>
      ))}
    </div>
  );
}

/** The standard A+ to D- ladder used for every percentile letter on the site. */
export const LETTER_BANDS: Band[] = [
  { label: "A+", range: "97–100", color: C.gold },
  { label: "A", range: "90–96", color: C.gold },
  { label: "A-", range: "82–89", color: C.emerald },
  { label: "B+", range: "72–81", color: C.emerald },
  { label: "B", range: "60–71", color: C.emerald },
  { label: "B-", range: "48–59", color: C.ice },
  { label: "C+", range: "38–47", color: C.ice },
  { label: "C", range: "28–37", color: C.muted },
  { label: "C-", range: "18–27", color: C.orange },
  { label: "D+", range: "10–17", color: C.red },
  { label: "D", range: "4–9", color: C.red },
  { label: "D-", range: "0–3", color: C.red },
];
