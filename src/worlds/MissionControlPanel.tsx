/* Mission Control — Goals & Milestones full-screen environment
 * (Daniel, Dec 13 2026; Track B). Mounted from Settings → Mission
 * Control via the existing Settings tab pattern — no competing nav.
 * Every figure is recorded-state only: UNKNOWN / NO_DATA, never $0
 * or invented. STAR (he/him) recommends; bots never spend, sign, or
 * complete a mission without Daniel. Colour law: violet = STAR,
 * green = profits/verified only (none recorded, so none shown),
 * red = confirmed+active alerts only (none, so none shown),
 * absence states are never green. All targets ≥44px. */
import React, { useEffect, useRef, useState } from 'react';
import { Crosshair, Lock, Target, X } from 'lucide-react';
import {
  CAMPUS_OVERLAY, CAMPUS_PHASES, CAMPUS_REGIONS, CAMPUS_TRIGGER_USD,
  COUNTS_LINE, EMPTY_SNAPSHOT, EQUIPMENT_PROGRAM, HEADER_FIELDS,
  LAND_REQUIREMENTS, MISSION_GOALS, MOTOR_TREE, campusUnlocked,
  progressLabel, wealthLabel, type MissionStatus, type WealthRecord,
} from '../mission-control-data';
import { EarningsVenturesPanel } from './EarningsVenturesPanel';

const TABS = ['Mission Control', 'Goals & Milestones', 'Ventures & To-Dos', 'Sovereign Campus', 'Equipment & Manufacturing'] as const;
type Tab = (typeof TABS)[number];

const chip = 'rounded-full border border-white/15 bg-[#151515] px-2.5 py-1 text-[11px] text-[#B8B8B8]';
const card = 'rounded-2xl border border-white/10 bg-[#101010] p-4';

function Unknown({ label }: { label: string }) {
  return (
    <div className={card}>
      <div className="text-[11px] uppercase tracking-wider text-[#B8B8B8]">{label}</div>
      <div className="mt-1 text-lg font-semibold text-white">UNKNOWN</div>
      <div className="text-[11px] text-[#B8B8B8]">NO_DATA — nothing recorded yet, never shown as $0</div>
    </div>
  );
}

function WealthCard({ label, record }: { label: string; record: WealthRecord | null }) {
  const labelText = wealthLabel(record);
  if (labelText === 'UNKNOWN') return <Unknown label={label} />;
  const unverified = record?.truthState !== 'VERIFIED';
  return (
    <div className={card}>
      <div className="text-[11px] uppercase tracking-wider text-[#B8B8B8]">{label}</div>
      <div className={`mt-1 text-lg font-semibold ${unverified ? 'text-[#FFB800]' : 'text-white'}`}>{labelText}</div>
      <div className="text-[11px] text-[#B8B8B8]">
        {unverified ? 'UNVERIFIED — recorded, not verified; never shown as verified' : `Source: ${record?.source} · ${record?.recordedAt}`}
      </div>
    </div>
  );
}

const WEALTH_FIELDS: Array<[string, 'netWorth'|'liquidCapital'|'platformValue'|'monthlyIncome'|'passiveIncome']> = [
  ['Net Worth','netWorth'],['Liquid Capital','liquidCapital'],['MTI6 Platform Value','platformValue'],
  ['Monthly Income','monthlyIncome'],['Passive Income','passiveIncome'],
];

const STATUS_ORDER: MissionStatus[] = ['ACTIVE', 'PLANNED', 'LOCKED', 'BLOCKED', 'COMPLETE'];

export const MissionControlPanel: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>('Mission Control');
  const openRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  /* Full-screen dialog (Wave4): focus lands on Close, Escape
   * closes, focus returns to the opener — it was a role=dialog
   * with none of the three. */
  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (!open) {
      /* Opener remounts only after close renders, so focus
       * return happens here, not in the click handler. */
      if (wasOpenRef.current) openRef.current?.focus();
      wasOpenRef.current = false;
      return;
    }
    wasOpenRef.current = true;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); openRef.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  const snap = EMPTY_SNAPSHOT;
  const unlocked = campusUnlocked(snap.verifiedWealthForCampus);
  const active = MISSION_GOALS.filter((g) => g.status === 'ACTIVE');

  if (!open) {
    return (
      <div className="space-y-3">
        <p className="text-xs text-[#B8B8B8]">
          Goals &amp; Milestones as missions, plus the Sovereign Campus program. Recorded state only —
          wealth and income read UNKNOWN until Daniel records them.
        </p>
        <button type="button" ref={openRef} onClick={() => setOpen(true)}
          aria-haspopup="dialog" aria-expanded={open}
          className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#8B5CFF] px-4 py-2 text-sm font-semibold text-[#050505]">
          <Crosshair className="h-4 w-4" /> Open Mission Control
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#050505] p-4 text-white sm:p-6" role="dialog" aria-modal="true" aria-label="Mission Control — Goals and Milestones">
      <div className="mx-auto max-w-6xl space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              <Target className="h-5 w-5 text-[#8B5CFF]" /> Mission Control — Goals &amp; Milestones
            </h2>
            <p className="text-xs text-[#B8B8B8]">
              Settings → Mission Control · recorded state only · STAR recommends, Daniel decides ·
              bots never spend, sign, or complete a mission without Daniel
            </p>
          </div>
          <button type="button" ref={closeRef} onClick={() => { setOpen(false); openRef.current?.focus(); }} aria-label="Close Mission Control"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/15 bg-[#151515]">
            <X className="h-5 w-5" />
          </button>
        </header>

        <nav className="flex flex-wrap gap-1.5" aria-label="Mission Control sections">
          {TABS.map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} aria-pressed={tab === t}
              className={`min-h-[44px] rounded-lg px-3 py-2 text-xs font-medium ${tab === t ? 'bg-[#8B5CFF] font-semibold text-[#050505]' : 'bg-[#151515] text-[#B8B8B8]'}`}>
              {t}
            </button>
          ))}
        </nav>

        {tab === 'Mission Control' && (
          <section className="space-y-4" aria-label="Mission Control home">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {WEALTH_FIELDS.map(([f, k]) => <WealthCard key={f} label={f} record={snap[k]} />)}
              {HEADER_FIELDS.slice(5).map((f) => <Unknown key={f} label={f} />)}
            </div>
            <div className={card}>
              <h3 className="text-sm font-semibold text-[#8B5CFF]">STAR Recommendations</h3>
              <p className="mt-1 text-xs text-[#B8B8B8]">
                NO_DATA — he has no recorded wealth, income, or mission progress to base a
                recommendation on yet. He will not invent one.
              </p>
            </div>
            <p className="text-[11px] text-[#B8B8B8]">{COUNTS_LINE}</p>
          </section>
        )}

        {tab === 'Goals & Milestones' && (
          <section className="space-y-4" aria-label="Goals as missions board">
            <p className="text-xs text-[#B8B8B8]">
              {active.length} active missions recorded · progress shows UNKNOWN until tasks are
              recorded — no 0–100 scores, qualitative status only.
            </p>
            {STATUS_ORDER.map((status) => {
              const goals = MISSION_GOALS.filter((g) => g.status === status);
              if (!goals.length) return null;
              return (
                <div key={status} className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#B8B8B8]">{status}</h3>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {goals.map((g) => (
                      <article key={g.id} className={card}>
                        <div className="flex flex-wrap gap-1.5">
                          <span className={chip}>{g.category}</span>
                          <span className={chip}>{g.status}</span>
                          <span className={chip}>Progress: {progressLabel(g)}</span>
                        </div>
                        <h4 className="mt-2 text-sm font-semibold">{g.title}</h4>
                        <p className="mt-1 text-xs text-[#B8B8B8]">Unlock: {g.unlockCondition}</p>
                        <p className="text-xs text-[#B8B8B8]">Assigned: {g.assignedTo} · {g.provenance}</p>
                      </article>
                    ))}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {tab === 'Ventures & To-Dos' && <EarningsVenturesPanel />}

        {tab === 'Sovereign Campus' && (
          <section className="space-y-4" aria-label="Sovereign Campus Program">
            <div className={card}>
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <Lock className="h-4 w-4 text-[#FFB020]" />
                ${CAMPUS_TRIGGER_USD.toLocaleString()} trigger — {unlocked ? 'UNLOCKED' : 'LOCKED'}
              </h3>
              <p className="mt-1 text-xs text-[#B8B8B8]">
                Locked until verified recorded wealth reaches the trigger. Verified wealth today: {wealthLabel(snap.verifiedWealthForCampus)}. No property, parcel, or price is claimed or listed here.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {CAMPUS_REGIONS.map((r) => (
                <div key={r.state} className={card}>
                  <h3 className="text-sm font-semibold">{r.state} — {r.tier}</h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {r.places.map((p) => <span key={p} className={chip}>{p}</span>)}
                  </div>
                </div>
              ))}
            </div>
            <div className={card}>
              <h3 className="text-sm font-semibold">Land requirements</h3>
              <ul className="mt-2 grid grid-cols-1 gap-1 text-xs text-[#B8B8B8] sm:grid-cols-2">
                {LAND_REQUIREMENTS.map((r) => <li key={r}>• {r}</li>)}
              </ul>
            </div>
            <div className={card}>
              <h3 className="text-sm font-semibold">Campus build phases 1–9 — all PLANNED / LOCKED</h3>
              <ol className="mt-2 flex flex-wrap gap-1.5">
                {CAMPUS_PHASES.map((p, i) => <li key={p} className={chip}>{i + 1}. {p}</li>)}
              </ol>
            </div>
            <div className={card}>
              <h3 className="text-sm font-semibold">Future build overlay — SIMULATION / PLANNED</h3>
              <p className="mt-1 text-xs text-[#B8B8B8]">Planning layer only. Nothing below exists, is owned, or is priced.</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {CAMPUS_OVERLAY.map((o) => <span key={o} className={chip}>{o}</span>)}
              </div>
            </div>
          </section>
        )}

        {tab === 'Equipment & Manufacturing' && (
          <section className="space-y-4" aria-label="Equipment program and manufacturing tree">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {EQUIPMENT_PROGRAM.map((e) => (
                <div key={e.stage} className={card}>
                  <h3 className="text-sm font-semibold">{e.stage} <span className={chip}>{e.state}</span></h3>
                  <ul className="mt-2 text-xs text-[#B8B8B8]">{e.items.map((i) => <li key={i}>• {i}</li>)}</ul>
                </div>
              ))}
            </div>
            <div className={card}>
              <h3 className="text-sm font-semibold">Manufacturing / motor tree — PLANNED</h3>
              <ol className="mt-2 space-y-2">
                {MOTOR_TREE.map((m, i) => (
                  <li key={m.stage} className="text-xs text-[#B8B8B8]">
                    <span className="font-semibold text-white">{i + 1}. {m.stage}</span> — {m.note} · {m.state}
                  </li>
                ))}
              </ol>
              <p className="mt-2 text-xs text-[#B8B8B8]">No stage is live, and no equipment is owned or priced here.</p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
