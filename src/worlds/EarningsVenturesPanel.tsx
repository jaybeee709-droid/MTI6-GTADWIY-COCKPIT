/* Earnings Ventures — immersive venture screens + Mission
 * Control to-dos (Daniel, Dec 13 2026 night): buy land, build
 * hotels/houses to rent and sell, cars all ourselves, grow food
 * and sell it, buy land and build restaurants making meals with
 * food grown. Selected venture pops large in the centre;
 * sublayers are pinnable in-session. Every venture is
 * STRUCTURED/PLANNED — no property, car, crop, restaurant,
 * price or revenue is claimed. Cost/revenue UNKNOWN, never $0.
 * Bots research/prepare; Daniel approves every spend/sign/
 * commitment. Profits-only gate + $3M Sovereign Campus trigger
 * shown LOCKED on UNKNOWN. Colour law: violet = STAR, absence
 * never green, red only confirmed+active (none here). ≥44px. */
import React, { useState } from 'react';
import { Lock, Pin, PinOff } from 'lucide-react';
import {
  VENTURES, evaluateProfitsGate, UNKNOWN_PROFITS, ventureScreen,
  ventureSovereignLink, venturesSummary,
} from '../earnings-ventures';

const chip = 'rounded-full border border-white/15 bg-[#0E1834]/80 px-2.5 py-1 text-[11px] text-[#B8B8B8]';
const card = 'rounded-2xl border border-[#2E7CF6]/20 bg-[#0B1226] p-4';

export const EarningsVenturesPanel: React.FC = () => {
  const [selectedId, setSelectedId] = useState(VENTURES[0].id);
  const [pinned, setPinned] = useState<Set<string>>(new Set());
  const screen = ventureScreen(selectedId);
  const summary = venturesSummary();
  const profits = evaluateProfitsGate(UNKNOWN_PROFITS);
  const sovereign = ventureSovereignLink();
  if (!screen) return null;
  const v = screen.venture;
  const togglePin = (id: string) => setPinned((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  return (
    <section className="space-y-4" aria-label="Earnings Ventures and Mission Control to-dos">
      <div className={card}>
        <h3 className="text-sm font-semibold text-white">
          Earnings Ventures — land · build · rent/sell · cars · farm · restaurants
        </h3>
        <p className="mt-1 text-xs text-[#B8B8B8]">
          Daniel: we buy land and build hotels/houses to rent and sell, cars all ourselves;
          once food is grown we sell it, and buy land to build restaurants making meals with
          food grown. {summary.ventures} ventures ({summary.structured} STRUCTURED,{' '}
          {summary.planned} PLANNED) · {summary.missions} Mission Control missions ·{' '}
          {summary.todos} to-dos with dependencies ({summary.danielApprovalTodos} stop at
          Daniel). Nothing here is owned, built, priced or earning — cost and revenue read
          UNKNOWN, never $0.
        </p>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-[#2E7CF6]/20 bg-[#0E1834]/80 p-3">
            <p className="flex items-center gap-2 text-xs font-semibold text-white">
              <Lock className="h-4 w-4 text-[#D9A441]" /> Profits-only funding gate — {profits.state}
            </p>
            <p className="mt-1 text-xs text-[#B8B8B8]">{profits.reason}</p>
          </div>
          <div className="rounded-xl border border-[#2E7CF6]/20 bg-[#0E1834]/80 p-3">
            <p className="flex items-center gap-2 text-xs font-semibold text-white">
              <Lock className="h-4 w-4 text-[#D9A441]" /> $3M Sovereign Campus trigger — {sovereign.triggerState}
            </p>
            <p className="mt-1 text-xs text-[#B8B8B8]">
              Unlocks only on sourced VERIFIED wealth at or above $3,000,000, for Daniel
              review — never auto-spend. Verified wealth today: UNKNOWN / NO_DATA.
            </p>
          </div>
        </div>
      </div>

      <nav className="flex flex-wrap gap-1.5" aria-label="Ventures">
        {VENTURES.map((x) => (
          <button key={x.id} type="button" onClick={() => setSelectedId(x.id)}
            aria-pressed={selectedId === x.id}
            className={`min-h-[44px] rounded-lg px-3 py-2 text-xs font-medium ${selectedId === x.id ? 'bg-[#8B5CFF] font-semibold text-[#050505]' : 'bg-[#0E1834]/80 text-[#B8B8B8]'}`}>
            {x.title}
          </button>
        ))}
      </nav>

      {/* Selected venture, large centre immersive screen */}
      <article className={card} aria-label={`${v.title} immersive screen`}>
        <div className="flex flex-wrap gap-1.5">
          <span className={chip}>{v.state}</span>
          <span className={chip}>{v.category}</span>
          <span className={chip}>Presenter: {v.presenter} ({v.assignmentRole} assignment)</span>
          <span className={chip}>Cost: UNKNOWN</span>
          <span className={chip}>Revenue: UNKNOWN</span>
          <span className={chip}>{screen.mapLabel}</span>
        </div>
        <h4 className="mt-2 text-lg font-semibold text-white">{v.title}</h4>
        <p className="mt-1 text-xs text-[#B8B8B8]">{v.intent}</p>
        <p className="text-xs text-[#B8B8B8]">{screen.presenterLine}.</p>

        <h5 className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#B8B8B8]">Phases</h5>
        <ol className="mt-2 flex flex-wrap gap-1.5">
          {v.phases.map((p, i) => <li key={p} className={chip}>{i + 1}. {p}</li>)}
        </ol>

        <h5 className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#B8B8B8]">Sections</h5>
        <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2">
          {screen.sections.map((s) => (
            <div key={s.id} className="rounded-xl border border-[#2E7CF6]/20 bg-[#0E1834]/80 p-3">
              <p className="text-xs font-semibold text-white">{s.label} <span className={chip}>{s.state}</span></p>
              <p className="mt-1 text-xs text-[#B8B8B8]">{s.note}</p>
            </div>
          ))}
        </div>

        <h5 className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#B8B8B8]">
          Sublayers — pin in-session
        </h5>
        <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2">
          {screen.sublayers.map((s) => {
            const isPinned = pinned.has(`${v.id}:${s.id}`);
            return (
              <div key={s.id} className={`rounded-xl border bg-[#0E1834]/80 p-3 ${isPinned ? 'border-[#8B5CFF]' : 'border-[#2E7CF6]/20'}`}>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-white">{s.label} <span className={chip}>{s.state}</span></p>
                  <button type="button" onClick={() => togglePin(`${v.id}:${s.id}`)}
                    aria-pressed={isPinned} aria-label={`${isPinned ? 'Unpin' : 'Pin'} ${s.label}`}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/15 text-[#B8B8B8]">
                    {isPinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
                  </button>
                </div>
                <p className="mt-1 text-xs text-[#B8B8B8]">{s.note}</p>
                {isPinned && <p className="mt-1 text-[11px] text-[#B79CFF]">Pinned this session</p>}
              </div>
            );
          })}
        </div>

        <h5 className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#B8B8B8]">
          Mission Control missions &amp; progress
        </h5>
        <div className="mt-2 space-y-2">
          {screen.missions.map((m) => (
            <div key={m.id} className="rounded-xl border border-[#2E7CF6]/20 bg-[#0E1834]/80 p-3">
              <p className="text-xs font-semibold text-white">{m.name}</p>
              <p className="mt-1 text-xs text-[#B8B8B8]">
                {m.status} · {m.category} · assigned {m.assignedBot} ({m.assignmentRole} assignment)
                · progress {m.progress.band} ({m.progress.requirementsMet ?? 'UNKNOWN'} of{' '}
                {m.progress.requirementsTotal ?? 'UNKNOWN'} requirements recorded met)
                · budget UNKNOWN · cost UNKNOWN
              </p>
              {m.dependencies.length > 0 && (
                <p className="text-xs text-[#B8B8B8]">
                  Depends on: {m.dependencies.map((d) => d.id).join(', ')}
                </p>
              )}
            </div>
          ))}
        </div>

        <h5 className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#B8B8B8]">
          To-do list — bots research/prepare, Daniel approves
        </h5>
        <ol className="mt-2 space-y-1.5">
          {screen.todos.map((t, i) => (
            <li key={t.id} className="rounded-lg border border-[#2E7CF6]/20 bg-[#0E1834]/80 px-3 py-2 text-xs text-[#B8B8B8]">
              <span className="font-semibold text-white">{i + 1}. {t.title}</span>
              {' '}· {t.status} · {t.assignedBot} ({t.assignmentRole} assignment) · {t.kind}
              {t.requiresDanielApproval ? ' · WAITING ON DANIEL approval' : ''}
              {t.dependencies.length > 0 ? ` · after: ${t.dependencies.join(', ')}` : ''}
            </li>
          ))}
        </ol>

        <h5 className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#B8B8B8]">Gates</h5>
        <ul className="mt-2 space-y-1 text-xs text-[#B8B8B8]">
          {v.gates.map((g) => <li key={g}>• {g}</li>)}
        </ul>
        <p className="mt-3 text-xs text-[#B8B8B8]">
          Sovereign Campus link: {screen.sovereignCampusLink}
        </p>
        <p className="mt-1 text-xs text-[#B8B8B8]">
          Depends on ventures: {screen.dependsOn.map((x) => x?.title).join('; ') || 'none — research can start'}
          {' '}· Related: {screen.related.map((x) => x?.title).join('; ') || 'none'}
        </p>
        <p className="mt-1 text-[11px] text-[#B8B8B8]">
          Provenance: {v.provenance}. Truth state UNVERIFIED structure; execution DISABLED —
          no spend, sign, commitment or completion by bots.
        </p>
      </article>
    </section>
  );
};
