import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ExpectedChart } from "@/components/method-charts";
import { C, Flow, Formula, LETTER_BANDS, Ladder, MiniBars, NerdMath, Stat, WeightBars } from "@/components/methodology/visuals";
import { curves, meta } from "@/lib/data";
import { BUCKET_COLOR, BUCKET_LABEL, type Bucket } from "@/lib/development";
import { refGames, refLeague } from "@/lib/ref-watch";
import { DISCOUNT, PICK_SHARE, PREMIUM } from "@/lib/valuation";

// Site-wide methodology: one visual card per model, each with weights, a formula,
// thresholds and an "Expand the math (for nerds)" accordion. Every number here comes
// from the live model code (src/lib/*, pipelines/*), not from hand-typed copies where avoidable.

export const metadata: Metadata = {
  title: "Methodology",
  description: "How StatsPuck grades hockey: Overall Skill, Asset Value, Game Edge, Ref Watch, Drafting, Development, and Team & GM Grades, with the math behind each.",
  alternates: { canonical: "/methodology" },
};

const MODELS = [
  { id: "skill", name: "Overall Skill", scale: "0–99", color: C.gold, blurb: "How good a player is right now, vs today's NHL regulars." },
  { id: "asset", name: "Asset Value", scale: "−100 to 100", color: C.emerald, blurb: "What a player or pick is worth in a trade, contract included." },
  { id: "game-edge", name: "Game Edge", scale: "Matchup edges", color: C.ice, blurb: "Tonight's pregame matchups from play-by-play." },
  { id: "ref-watch", name: "Ref Watch", scale: "A+ to D-", color: C.violet, blurb: "Referees graded on consistency, plus the Ref Edge." },
  { id: "drafting", name: "Drafting", scale: "A+ to D-", color: C.crimson, blurb: "Every pick vs what that draft slot usually produces." },
  { id: "development", name: "Development", scale: "A+ to D-", color: C.blue, blurb: "Do a team's picks become NHLers faster than history says?" },
  { id: "teams-gms", name: "Team & GM Grades", scale: "A+ to D-", color: C.orange, blurb: "Drafting, development and trades rolled into one grade." },
];

export default function MethodologyPage() {
  const discount = Array.from({ length: 7 }, (_, k) => Math.pow(DISCOUNT, k));
  const buckets: Bucket[] = ["NHL", "AHL", "CHL", "NCAA", "USHL", "SHL", "Liiga", "KHL", "Other"];

  return (
    <article>
      {/* ---- Hero -------------------------------------------------------------- */}
      <header className="max-w-3xl">
        <p className="text-sm font-semibold tracking-[0.2em] text-[#E11D48] uppercase">Methodology</p>
        <h1 className="display mt-2 text-4xl leading-[0.95] font-bold sm:text-6xl">How StatsPuck grades hockey</h1>
        <p className="mt-4 text-lg text-[#94A3B8]">
          Every number on the site comes from free, public NHL data, run through the same handful of models every night. No hand-entered ratings, no team bias. Here is each
          model at a glance, with the full math one click away.
        </p>
      </header>

      {/* ---- Pipeline overview -------------------------------------------------- */}
      <section className="mt-8 rounded-2xl border border-[#262B36] bg-[#14171F] p-5 sm:p-6" aria-labelledby="pipeline">
        <h2 id="pipeline" className="text-[11px] font-semibold tracking-[0.18em] text-[#94A3B8] uppercase">
          The big picture
        </h2>
        <div className="mt-3">
          <Flow
            steps={[
              { title: "NHL data", sub: "Box scores, play-by-play, shifts, contracts, every night", color: C.slate },
              { title: "Impact", sub: "One value per game for every skater and goalie", color: C.crimson },
              { title: "Seven models", sub: "Skill, value, matchups, refs, drafting, development, GMs", color: C.ice },
              { title: "Grades", sub: "0–99 ratings and A+ to D- letters, ranked vs peers", color: C.gold },
            ]}
          />
        </div>
      </section>

      {/* ---- Core currency + letter scale --------------------------------------- */}
      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#262B36] bg-[#14171F] p-5 sm:p-6">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#E11D48] uppercase">The core currency</p>
          <h2 className="display mt-1 text-2xl font-bold">Impact</h2>
          <p className="mt-2 text-sm text-[#94A3B8]">
            One number for how much NHL hockey a player gave his team. <strong className="text-[#F8FAFC]">1.0 Impact ≈ one game from an average NHL regular.</strong> Skaters
            and goalies share the scale.
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <Stat value="0.7" label="Fourth-liner, per game" color={C.muted} />
            <Stat value="1.0" label="Average regular, per game" color={C.ice} />
            <Stat value="1.5" label="MVP-level star, per game" color={C.gold} />
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Formula label="Skaters, per game">
              <p>0.50 for dressing</p>
              <p>+ box score (G, A, SH pts, shots, blocks, FOW, +/−)</p>
              <p>− PIM, faceoff losses</p>
              <p>+ ice-time trust (−0.25 to +0.35)</p>
            </Formula>
            <Formula label="Goalies, per start">
              <p>1.35 per start</p>
              <p>+ 0.65 × goals saved above average</p>
              <p className="text-[#94A3B8]">(~55 starts = a full season)</p>
            </Formula>
          </div>
        </div>
        <div className="rounded-2xl border border-[#262B36] bg-[#14171F] p-5 sm:p-6">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#38BDF8] uppercase">One letter scale</p>
          <h2 className="display mt-1 text-2xl font-bold">Percentiles become letters</h2>
          <p className="mt-2 text-sm text-[#94A3B8]">
            Every letter on StatsPuck is a percentile among the right peers: picks vs picks, teams vs teams, refs vs refs. The cut lines never change.
          </p>
          <div className="mt-4 flex h-9 overflow-hidden rounded-lg" role="img" aria-label="Letter grade bands from A+ (97th percentile) down to D- (bottom 4%)">
            {LETTER_BANDS.map((band, index) => {
              const [lo, hi] = band.range.split("–").map(Number);
              return (
                <span
                  key={band.label}
                  className="flex items-center justify-center text-[10px] font-bold text-[#0B0D10]"
                  style={{ width: `${hi - lo + 1}%`, background: band.color, opacity: 1 - index * 0.035 }}
                  title={`${band.label}: ${band.range} percentile`}
                >
                  {hi - lo + 1 >= 6 ? band.label : ""}
                </span>
              );
            })}
          </div>
          <div className="mt-4">
            <Ladder bands={LETTER_BANDS} title="Percentile ranges" />
          </div>
        </div>
      </section>

      {/* ---- Model grid (jump links) ------------------------------------------- */}
      <section className="mt-10" aria-labelledby="models">
        <h2 id="models" className="display text-3xl font-bold">
          The seven models
        </h2>
        <p className="mt-1 text-[#94A3B8]">Tap a model to jump to its card.</p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {MODELS.map((model) => (
            <li key={model.id}>
              <a
                href={`#${model.id}`}
                className="group flex h-full flex-col rounded-xl border border-[#262B36] bg-[#14171F] p-4 transition hover:border-[color:var(--tone)]"
                style={{ ["--tone" as string]: model.color }}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="display text-lg font-bold text-[#F8FAFC]">{model.name}</span>
                  <span className="rounded-full px-2 py-0.5 text-[10px] font-bold whitespace-nowrap" style={{ color: model.color, background: `${model.color}1A` }}>
                    {model.scale}
                  </span>
                </span>
                <span className="mt-1 text-sm text-[#94A3B8]">{model.blurb}</span>
                <span className="mt-auto pt-2 text-xs font-semibold text-[#64748B] transition group-hover:text-[#F8FAFC]">See the math ↓</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-6 grid gap-6">
        {/* ---- 1. Overall Skill ------------------------------------------------ */}
        <ModelCard
          id="skill"
          index={1}
          color={C.gold}
          name="Overall Skill"
          tagline="An EA-style 0–99 rating built only from real data over a player's last three NHL seasons, ranked against today's NHL regulars at his position."
          tool={{ href: "/leaderboards", label: "Overall Skill leaderboard" }}
          left={
            <>
              <Formula>
                <p>Overall = 72 + 9 × z</p>
                <p className="text-[#94A3B8]">z = 0.72 × Production + 0.28 × Style</p>
                <p className="text-[#94A3B8]">(both as standard scores vs regulars)</p>
              </Formula>
              <div className="grid grid-cols-3 gap-2">
                <Stat value="72" label="Average NHL regular" color={C.ice} />
                <Stat value="+9" label="Per standard deviation" />
                <Stat value="3 yrs" label="Seasons in the window" />
              </div>
            </>
          }
          right={
            <>
              <SubHead>What drives the Overall</SubHead>
              <WeightBars
                rows={[
                  { label: "Production", note: "Impact per game", weight: 72, color: C.gold },
                  { label: "Style axes", note: "the six skills below", weight: 28, color: C.ice },
                ]}
              />
              <SubHead className="mt-5">Style axes · forwards</SubHead>
              <WeightBars
                rows={[
                  { label: "Offense", weight: 40, color: C.crimson },
                  { label: "Possession", weight: 16, color: C.ice },
                  { label: "Defense", weight: 14, color: C.emerald },
                  { label: "Skating", weight: 14, color: C.violet },
                  { label: "Physicality", weight: 8, color: C.orange },
                  { label: "Discipline", weight: 8, color: C.slate },
                ]}
              />
            </>
          }
          ladder={[
            { label: "Elite", range: "90–99", color: C.gold },
            { label: "Star", range: "80–89", color: C.emerald },
            { label: "Regular", range: "65–79", color: C.ice },
            { label: "Depth", range: "50–64", color: C.ink },
            { label: "Fringe", range: "35–49", color: C.orange },
          ]}
          ladderTitle="Rating tiers"
        >
          <NerdMath>
            <p>
              <strong>Who counts as a regular.</strong> The reference pool is current players with 80+ games over the window (goalies: 60+). A skater needs 40 games to get a
              rating, a goalie 30 games and 300 shots.
            </p>
            <p>
              <strong>The Overall.</strong> Production is Impact per game. Style is the position-weighted blend of the six axes. Both are turned into standard scores against
              the regulars, combined <code>0.72 × prod + 0.28 × style</code>, re-standardised, then mapped <code>72 + 9z</code> and clamped to 35–99. Only true outliers
              reach the high 90s.
            </p>
            <p>
              <strong>Defensemen</strong> weight the axes differently: Defense 30%, Offense 24%, Skating 16%, Physicality 12%, Possession 10%, Discipline 8%.
            </p>
            <p>
              <strong>Goalies:</strong> <code>0.55 × Impact/game + 0.30 × save % + 0.15 × starts per season</code>, all as standard scores, same <code>72 + 9z</code> map.
            </p>
            <p>
              <strong>Each axis</strong> is a blend of league percentiles among regulars at the position, shown as <code>30 + 69 × percentile</code>:
            </p>
            <ul>
              <li>Offense = .35 goals/gp + .35 assists/gp + .20 shots/gp + .10 PP minutes</li>
              <li>Defense = .40 PK minutes + .30 blocks/gp + .30 +/− per game</li>
              <li>Skating = .55 NHL EDGE top-speed pct + .45 bursts over 20 mph (before 2021-22: .60 TOI + .40 even-strength TOI)</li>
              <li>Physicality = .45 size + .35 blocks + .20 PIM</li>
              <li>Discipline = 1 − PIM percentile</li>
              <li>Possession = .45 faceoff % + .30 shots + .25 +/− (150+ draws), else .55 shots + .45 +/−</li>
            </ul>
            <p>Axes without real data yet (hits, takeaways, rebound control, puck-playing, clutch) are labelled &quot;Soon&quot; on profiles. They are never guessed.</p>
          </NerdMath>
        </ModelCard>

        {/* ---- 2. Asset Value -------------------------------------------------- */}
        <ModelCard
          id="asset"
          index={2}
          color={C.emerald}
          name="Asset Value"
          tagline="Every active player and every draft pick on one trade scale. The best asset in hockey rates 100; underwater contracts go below zero."
          tool={{ href: "/trade-machine", label: "Trade Machine" }}
          left={
            <>
              <Flow
                steps={[
                  { title: "Current form", sub: "Impact per 82, last 2 seasons", color: C.ice },
                  { title: "Age curve", sub: "Project each year left", color: C.violet },
                  { title: "Market price", sub: "What teams pay per Impact", color: C.gold },
                  { title: "Surplus", sub: "Worth minus cap hit", color: C.emerald },
                ]}
              />
              <Formula>
                <p>Surplus(year k) = {DISCOUNT}^k × ({PREMIUM} × Market(Impact) − AAV)</p>
                <p>Value = Σ contract years + team control</p>
                <p className="text-[#94A3B8]">Rating = 100 × (Value ÷ top asset)^0.85</p>
              </Formula>
            </>
          }
          right={
            <>
              <SubHead>How much each future year counts</SubHead>
              <MiniBars values={discount} labels={discount.map((_, i) => `Y${i + 1}`)} color={C.emerald} max={1} format={(v) => `${Math.round(v * 100)}%`} />
              <p className="mt-2 text-xs text-[#64748B]">Each later year is worth {Math.round((1 - DISCOUNT) * 100)}% less than the one before.</p>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <Stat value={`${PREMIUM}×`} label="Scarcity premium on Impact" color={C.gold} />
                <Stat value="0.80–1" label="Durability multiplier" color={C.ice} />
                <Stat value={`${Math.round(PICK_SHARE * 100)}%`} label="Of a pick's expected Impact" color={C.emerald} />
              </div>
            </>
          }
          ladder={[
            { label: "Franchise", range: "70–100", color: C.gold },
            { label: "Core", range: "40–69", color: C.emerald },
            { label: "Useful", range: "15–39", color: C.ice },
            { label: "Marginal", range: "0–14", color: C.slate },
            { label: "Underwater", range: "below 0", color: C.red },
          ]}
          ladderTitle="Rating tiers"
        >
          <NerdMath>
            <p>
              <strong>Current form.</strong> Impact per 82 games (goalies: per season) over the last two seasons, recency-weighted, then blended with the league average for his
              age using a prior of 25 games (skaters) or 12 starts (goalies). A player with no recent games starts from 85% of his age average.
            </p>
            <p>
              <strong>Age curve.</strong> Built from the same players&apos; year-over-year changes (the delta method), not a plain average by age, which would be flattened by
              survivor bias. Early-20s players project up; players past about 29 project down.
            </p>
            <p>
              <strong>Market price.</strong> Fitted on today&apos;s veteran, non-entry-level contracts: <code>salary = min + b × (rate − r)^p</code>, with <code>p ≥ 1.3</code>{" "}
              so stars keep their surplus under the max contract. <code>min</code> is the 3rd percentile of real AAVs.
            </p>
            <p>
              <strong>Team control.</strong> Entry-level players add 2 years at 75% weight. Everyone else adds 3 re-sign years at 35% weight, counting only the scarcity premium
              (<code>({PREMIUM} − 1) × market</code>) because he would be paid market price.
            </p>
            <p>
              <strong>Durability.</strong> Availability over finished seasons scales projected Impact from 0.80 (never plays) to 1.00 (95%+ of games).
            </p>
            <p>
              <strong>Draft picks.</strong> The Draft Rater&apos;s expected-Impact curve for the slot over 7 seasons, × {Math.round(PICK_SHARE * 100)}% (value above a free
              replacement) × the same premium and discounting. Each draft year further out is one more {DISCOUNT} step.
            </p>
          </NerdMath>
        </ModelCard>

        {/* ---- 3. Game Edge ---------------------------------------------------- */}
        <ModelCard
          id="game-edge"
          index={3}
          color={C.ice}
          name="Game Edge"
          tagline="Pregame matchup reports built from every shot in the NHL's free play-by-play and shift charts: what kind of chances a team creates, which goalies handle them, and which lines click."
          tool={{ href: "/game-edge", label: "Game Edge" }}
          left={
            <>
              <SubHead>Every shot gets a chance type</SubHead>
              <ul className="grid gap-1.5 sm:grid-cols-2">
                {[
                  ["Rebound", "≤ 2.5 s after a saved shot", C.crimson],
                  ["Rush", "≤ 5 s after the puck left the D / neutral zone", C.orange],
                  ["Royal-Road", "≤ 2 s after a cross-ice event", C.violet],
                  ["Tip / Deflection", "Official NHL shot type", C.gold],
                  ["Net-Front", "Inside 10 ft, crease / low slot", C.emerald],
                  ["Slot", "Between the dots", C.ice],
                  ["Point", "Blue line or outside the dots", C.slate],
                ].map(([name, rule, color]) => (
                  <li key={name} className="flex items-start gap-2 rounded-lg border border-[#262B36] bg-[#0B0D10]/60 px-2.5 py-2">
                    <span className="mt-1 h-2 w-2 flex-none rounded-full" style={{ background: color }} />
                    <span className="text-xs leading-snug">
                      <span className="block font-semibold text-[#F8FAFC]">{name}</span>
                      <span className="text-[#94A3B8]">{rule}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </>
          }
          right={
            <>
              <Formula label="Goalie matchup fit">
                <p>Fit = Σ (opp shots by type × (goalie SV%ₜ − league SV%ₜ))</p>
                <p className="pl-8">÷ opp shots × 100</p>
                <p className="text-[#94A3B8]">+0.6 = stops 0.6% more of this opponent&apos;s shots than an average goalie</p>
              </Formula>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <Stat value="40" label="Shots of prior per chance type" color={C.ice} />
                <Stat value="60+" label="5v5 minutes for a line" />
                <Stat value="±3" label="Chemistry bonus in Perfect Roster" color={C.emerald} />
              </div>
            </>
          }
          ladder={[
            { label: "Edge", range: "fit above 0", color: C.emerald },
            { label: "Even", range: "≈ 0", color: C.muted },
            { label: "Risk", range: "fit below 0", color: C.red },
          ]}
          ladderTitle="How to read a matchup"
        >
          <NerdMath>
            <p>
              <strong>Small samples are shrunk.</strong> A goalie&apos;s save % on each chance type is <code>(saves + 40 × league SV%) ÷ (shots + 40)</code>. Zone save % uses a
              30-shot prior and needs 5+ shots to show.
            </p>
            <p>
              <strong>Line chemistry</strong> uses 5v5 shift overlaps: shot-attempt and goal share for forward lines (60+ minutes together) and defense pairs (80+ minutes),
              compared with each player apart (with-or-without-you). Only units still together are listed.
            </p>
            <p>
              <strong>Window.</strong> This season only by default; the &quot;+ last season&quot; toggle adds last season at full weight.
            </p>
            <p>
              <strong>Honest limits.</strong> The NHL feed has no passes or zone entries, so Rush and Royal-Road are timing and coordinate proxies. Real tracking data would
              sharpen them.
            </p>
          </NerdMath>
        </ModelCard>

        {/* ---- 4. Ref Watch ---------------------------------------------------- */}
        <ModelCard
          id="ref-watch"
          index={4}
          color={C.violet}
          name="Ref Watch"
          tagline={`Every NHL referee graded on consistency, not on how many penalties they call, from ${refGames.toLocaleString()} games of play-by-play. Plus a style label and tonight's Ref Edge.`}
          tool={{ href: "/ref-watch", label: "Ref Watch" }}
          left={
            <>
              <SubHead>What hurts a consistency grade</SubHead>
              <WeightBars
                rows={[
                  { label: "Home-ice lean", note: "net home PPs", weight: 1.2, color: C.crimson },
                  { label: "Game management", note: "even-up calls", weight: 1.0, color: C.violet },
                  { label: "Crunch-time swing", note: "late, close games", weight: 0.9, color: C.orange },
                  { label: "Third-period swing", note: "vs periods 1–2", weight: 0.9, color: C.ice },
                ]}
                caption="Each part is how far the ref sits from league norm, in standard deviations."
              />
            </>
          }
          right={
            <>
              <Formula>
                <p>Grade = 100 − percentile(inconsistency)</p>
              </Formula>
              <SubHead className="mt-4">Style label</SubHead>
              <div className="flex flex-wrap gap-1.5">
                {[
                  ["Strict Whistle", "calls ≥ 0.8 SD above league", C.crimson],
                  ["Let Them Play", "calls ≥ 0.8 SD below", C.emerald],
                  ["Game Manager", "even-up calls ≥ 1 SD", C.violet],
                  ["Balanced", "everyone else", C.ice],
                ].map(([label, rule, color]) => (
                  <span key={label} className="rounded-lg border px-2.5 py-1.5 text-xs" style={{ borderColor: `${color}55`, background: `${color}14` }}>
                    <span className="font-bold" style={{ color }}>
                      {label}
                    </span>{" "}
                    <span className="text-[#CBD5E1]">{rule}</span>
                  </span>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Stat value={refLeague.rate.toFixed(1)} label="League calls per 60 minutes" color={C.violet} />
                <Stat value="15" label="Games needed for a grade" />
              </div>
            </>
          }
          ladder={LETTER_BANDS}
          ladderTitle="Grade thresholds (percentile)"
        >
          <NerdMath>
            <p>
              <strong>Isolating one ref.</strong> Two referees work every game, and some teams draw more calls. A ridge regression separates them:{" "}
              <code>calls/60 = μ + ref₁ + ref₂ + home team + away team</code>, with shrinkage λ = 15 for refs and 25 for teams, solved over 40 passes. A ref&apos;s
              &quot;isolated&quot; rate is <code>μ + his effect</code>.
            </p>
            <p>
              <strong>Small-sample priors</strong> pull every split toward league average: home lean 20 games, game management 60 calls, crunch time 2 hours, period splits 10
              games, infraction mix 25 games.
            </p>
            <p>
              <strong>Inconsistency</strong> = <code>1.2 × |home| + 1.0 × |mgmt| + 0.9 × |crunch| + 0.9 × |3rd-period|</code>, each divided by its spread across graded refs.
            </p>
            <p>
              <strong>Ref Edge (pregame).</strong> Expected power plays per side = <code>(opponent penalties taken + own drawn) ÷ 2 × crew whistle factor</code>, ± half the
              crew&apos;s home lean, ± a quarter of each team&apos;s history with these refs. Expected PP goals = PPs × the average of own PP% and opponent (1 − PK%).
            </p>
          </NerdMath>
        </ModelCard>

        {/* ---- 5. Drafting ----------------------------------------------------- */}
        <ModelCard
          id="drafting"
          index={5}
          color={C.crimson}
          name="Drafting"
          tagline="Every NHL pick since 2005 judged on the Impact he has produced, minus what players taken at that same slot usually produce by the same point in their careers."
          tool={{ href: "/draft-rater", label: "Draft Rater" }}
          left={
            <>
              <Formula>
                <p>Score = career Impact − Expected(slot, years since draft)</p>
                <p className="text-[#94A3B8]">Letter = percentile of Score among graded picks</p>
              </Formula>
              <div className="grid grid-cols-3 gap-2">
                <Stat value={meta.gradedPickCount.toLocaleString()} label="Picks with a letter" color={C.crimson} />
                <Stat value={meta.developingCount.toLocaleString()} label="Still developing" color={C.blue} />
                <Stat value={`${meta.graduateQg}`} label="Impact to graduate early" />
              </div>
              <SubHead className="mt-1">Stamps</SubHead>
              <div className="flex flex-wrap gap-1.5">
                {[
                  ["ELITE", C.gold],
                  ["STEAL", C.emerald],
                  ["LATE BLOOMER", C.violet],
                  ["STALLED", C.orange],
                  ["BUST", C.red],
                  ["DEVELOPING", C.blue],
                  ["RETIRED", C.slate],
                ].map(([label, color]) => (
                  <span key={label} className="rounded-md border px-2 py-0.5 text-[10px] font-bold tracking-[0.12em]" style={{ color, borderColor: `${color}66` }}>
                    {label}
                  </span>
                ))}
              </div>
            </>
          }
          right={
            <>
              <SubHead>Expected Impact by slot (skaters)</SubHead>
              <ExpectedChart curves={curves} />
            </>
          }
          ladder={LETTER_BANDS}
          ladderTitle="Grade thresholds (percentile)"
          deepLink={{ href: "/draft-rater/methodology", label: "Full Draft Rater methodology, every stamp rule" }}
        >
          <NerdMath>
            <p>
              <strong>The expected line</strong> is what the whole historical slot produced, busts included, smoothed so a later pick is never expected to beat an earlier one.
              It runs the whole career (prorated for the season in progress) and flattens after year 21. Typical miss around year 8: {meta.skater.mae} Impact for skaters,{" "}
              {meta.goalie.mae} for goalies.
            </p>
            <p>
              <strong>The development window.</strong> Skaters are protected through year {meta.skaterWindow}, goalies through year {meta.goalieWindow}. Inside it, a player
              under {meta.graduateQg} Impact gets no letter and is left out of team averages. Reaching {meta.graduateQg} Impact ends the window early.
            </p>
            <p>
              <strong>Skater ice-time trust.</strong> Minutes vs position average (15.5 F, 19.5 D), with penalty-kill minutes counted 1.35×. Heavy minutes add up to +0.35 per
              game, light minutes take away up to 0.25.
            </p>
            <p>
              <strong>Stamps</strong> follow fixed rules: e.g. STEAL = pick #20 or later with an A/A+ or 200+ Impact above slot; BUST = a first-rounder still at D+ or lower from
              year 6 (goalies year 8).
            </p>
          </NerdMath>
        </ModelCard>

        {/* ---- 6. Development -------------------------------------------------- */}
        <ModelCard
          id="development"
          index={6}
          color={C.blue}
          name="Development"
          tagline="Once a team owns a pick, does he become an NHL player more often, and grow faster, than history says a player from that exact draft slot should?"
          tool={{ href: "/development", label: "Development" }}
          left={
            <>
              <SubHead>Two equal parts</SubHead>
              <WeightBars
                rows={[
                  { label: "Graduation vs expected", note: "hit 25 and 100 Impact by D+6", weight: 50, color: C.blue },
                  { label: "Growth surge", note: "Impact gained D+2 → D+6 vs slot", weight: 50, color: C.emerald },
                ]}
              />
              <Formula>
                <p>Dev = 100 × (Grad ÷ σ_grad + Growth ÷ σ_growth) ÷ 2</p>
                <p className="text-[#94A3B8]">Team = average Dev of its picks, centred so 0 = league average</p>
              </Formula>
            </>
          }
          right={
            <>
              <SubHead>Every season, every pick, bucketed by league</SubHead>
              <div className="flex flex-wrap gap-1.5">
                {buckets.map((bucket) => (
                  <span key={bucket} className="inline-flex items-center gap-1.5 rounded-full border border-[#262B36] px-2.5 py-1 text-xs text-[#CBD5E1]">
                    <span className="h-2 w-2 rounded-full" style={{ background: BUCKET_COLOR[bucket] }} />
                    {BUCKET_LABEL[bucket]}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-1" role="img" aria-label="Window from the draft season D+0 through D+6">
                {Array.from({ length: 7 }, (_, i) => (
                  <span
                    key={i}
                    className="flex h-8 flex-1 items-center justify-center rounded-md text-[11px] font-semibold"
                    style={{ background: i >= 2 ? `${C.emerald}33` : `${C.blue}26`, color: i >= 2 ? C.emerald : C.blue }}
                  >
                    D+{i}
                  </span>
                ))}
              </div>
              <p className="mt-2 text-xs text-[#64748B]">Graduation is checked across D+0 to D+6; growth is measured from D+2 (green) through D+6.</p>
            </>
          }
          ladder={LETTER_BANDS}
          ladderTitle="Grade thresholds (percentile vs other franchises)"
        >
          <NerdMath>
            <p>
              <strong>Graduation.</strong> <code>Grad = (hit 25 − p25 at slot) + (hit 100 − p100 at slot)</code>, where p25 / p100 are the smoothed historical shares of picks
              at that exact slot who reached 25 and 100 Impact by D+6 (never rising for later picks).
            </p>
            <p>
              <strong>Same window for everyone.</strong> Only picks whose D+6 season is finished count, so every pick is judged over six years. Forfeited picks never count.
            </p>
            <p>
              <strong>Undrafted gems.</strong> An undrafted signing who reaches 100+ career Impact is scored like a pick from a slot where history expects nothing, at half
              weight, and joins his debut franchise&apos;s (and that GM&apos;s) average.
            </p>
            <p>
              <strong>GMs</strong> with few picks are pulled toward the league average (a 6-pick prior), and need 5 graded picks for a letter.
            </p>
          </NerdMath>
        </ModelCard>

        {/* ---- 7. Team & GM Grades --------------------------------------------- */}
        <ModelCard
          id="teams-gms"
          index={7}
          color={C.orange}
          name="Team & GM Grades"
          tagline="Three pillars, each ranked against the other franchises (or every other GM career), then averaged into one Overall grade."
          tool={{ href: "/leaderboards?board=teams", label: "Team & GM leaderboards" }}
          left={
            <>
              <SubHead>The Overall grade</SubHead>
              <WeightBars
                rows={[
                  { label: "Drafting", note: "Draft Score", weight: 1, color: C.crimson },
                  { label: "Development", note: "Dev grade", weight: 1, color: C.blue },
                  { label: "Trades", note: "net Asset Value won", weight: 1, color: C.emerald },
                ]}
              />
              <Formula>
                <p>Overall = mean(Draft, Development, Trades ratings)</p>
                <p className="text-[#94A3B8]">needs at least 2 of the 3 pillars</p>
              </Formula>
            </>
          }
          right={
            <>
              <Formula label="Drafting pillar">
                <p>Draft Score = avg(pick Score) − league avg</p>
                <p className="text-[#94A3B8]">#1 overall hits capped at +250 (lottery luck); misses count in full</p>
              </Formula>
              <div className="mt-2">
                <Formula label="Trades pillar">
                  <p>Trade score = net Asset Value ÷ (trades + 6)</p>
                  <p className="text-[#94A3B8]">then ranked vs every GM with 2+ trades</p>
                </Formula>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <Stat value="0.0" label="Average franchise" color={C.ice} />
                <Stat value="5" label="Graded picks for a GM letter" />
                <Stat value="15" label="To appear on the GM board" />
              </div>
            </>
          }
          ladder={LETTER_BANDS}
          ladderTitle="Grade thresholds (percentile)"
        >
          <NerdMath>
            <p>
              <strong>Every graduated pick counts the same</strong> in a team&apos;s Draft Score. Prospects still in their development window are left out until they graduate.
            </p>
            <p>
              <strong>Centering.</strong> Because the #1 overall cap trims upside but never trims misses, the raw league average sits below zero, so every team and GM is measured
              against it: 0.0 is an average NHL franchise. Centering never changes a ranking or letter.
            </p>
            <p>
              <strong>Small GM samples</strong> are pulled toward 0.0: six graded picks keep half of the raw average, sixty keep about 91%.
            </p>
            <p>
              <strong>A draft class letter</strong> asks a different question (how much value did the class produce?), so it weights earlier picks more:{" "}
              <code>1 ÷ √pick number</code>.
            </p>
            <p>
              <strong>Trades</strong> count for the GM who held the job on the trade date. The 6-trade prior keeps a GM with two lucky deals from topping the board.
            </p>
          </NerdMath>
        </ModelCard>
      </div>

      {/* ---- Data + honesty ---------------------------------------------------- */}
      <section className="mt-10 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-[#262B36] bg-[#14171F] p-5">
          <h2 className="display text-xl font-bold">Where the data comes from</h2>
          <ul className="mt-3 space-y-1.5 text-sm text-[#CBD5E1]">
            <li>• NHL public API: rosters, box scores, play-by-play, shift charts, standings, draft history</li>
            <li>• NHL EDGE: skating speed and bursts (2021-22 onward)</li>
            <li>• Public contract and cap figures</li>
            <li>• Refreshed automatically every night</li>
          </ul>
        </div>
        <div className="rounded-2xl border border-[#262B36] bg-[#14171F] p-5">
          <h2 className="display text-xl font-bold">What the models can&apos;t see (yet)</h2>
          <ul className="mt-3 space-y-1.5 text-sm text-[#CBD5E1]">
            <li>• Passes, zone entries and puck tracking aren&apos;t in the free feed</li>
            <li>• Box scores undersell some shutdown defenders</li>
            <li>• &quot;Missed games&quot; mixes injuries, scratches and minor-league stints</li>
            <li>• StatsPuck is in beta: numbers are still being refined</li>
          </ul>
          <p className="mt-3 text-sm text-[#94A3B8]">
            Spot something off?{" "}
            <Link href="/contact?topic=data" className="font-semibold text-[#38BDF8] hover:underline">
              Tell us
            </Link>
            .
          </p>
        </div>
      </section>
    </article>
  );
}

function SubHead({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`mb-2 text-[10px] font-semibold tracking-[0.18em] text-[#94A3B8] uppercase ${className}`}>{children}</p>;
}

function ModelCard({
  id,
  index,
  color,
  name,
  tagline,
  tool,
  left,
  right,
  ladder,
  ladderTitle,
  deepLink,
  children,
}: {
  id: string;
  index: number;
  color: string;
  name: string;
  tagline: string;
  tool: { href: string; label: string };
  left: ReactNode;
  right: ReactNode;
  ladder: { label: string; range: string; color: string }[];
  ladderTitle: string;
  deepLink?: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 overflow-hidden rounded-2xl border border-[#262B36] bg-[#14171F]" aria-labelledby={`${id}-title`}>
      <div className="h-1" style={{ background: `linear-gradient(90deg, ${color}, ${color}00)` }} />
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold tracking-[0.18em] uppercase" style={{ color }}>
              Model {index} of 7
            </p>
            <h2 id={`${id}-title`} className="display mt-1 text-3xl font-bold">
              {name}
            </h2>
            <p className="mt-2 text-[#94A3B8]">{tagline}</p>
          </div>
          <Link
            href={tool.href}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#262B36] bg-[#0B0D10]/60 px-3 py-1.5 text-xs font-semibold text-[#F8FAFC] transition hover:border-[#38BDF8]/60"
          >
            Open {tool.label} <span className="text-[#38BDF8]">→</span>
          </Link>
        </div>
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="grid content-start gap-3">{left}</div>
          <div className="min-w-0">{right}</div>
        </div>
        <div className="mt-5 border-t border-[#262B36] pt-4">
          <Ladder bands={ladder} title={ladderTitle} />
        </div>
        <div className="mt-4">{children}</div>
        {deepLink ? (
          <p className="mt-3 text-sm">
            <Link href={deepLink.href} className="font-semibold text-[#38BDF8] hover:underline">
              {deepLink.label} →
            </Link>
          </p>
        ) : null}
      </div>
    </section>
  );
}
