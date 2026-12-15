import React, { useMemo, useState } from 'react';
import { Pin, Sparkles, Store } from 'lucide-react';
import {
  EARN, EarnBadge, PopSheet, QuestHeader, QuestRing, cardGradient,
  explorerTier, heroGradient,
} from './earnings-design';
import {
  EARNINGS_SCREENS, EARNINGS_SCREEN_GROUPS, earningsScreenProgress,
  earningsScreensCensus, findEarningsScreen, starEarningsScreensLine,
  type EarningsScreen,
} from '../earnings-screens';

/* Earnings Screens — platforms / metals / mobiles / rentals
 * (2026-12-13, Track B). Standalone immersive panel mounted
 * additively in EarningsWorld (no Track-A Earnings shell exists
 * on base 63c4c16). Click a named screen (Shopify, Amazon, Temu,
 * Gold, Gems, Diamonds, Mobiles, Rentals + every rentable
 * sub-screen) and it opens large: themed zones, pinnable
 * sublayers (in-session), canonical Tribe presenter, recorded-
 * only mission progress, requirements/risks/bot research tasks,
 * owner/partner/watch, related screens.
 * Honest states: every screen STRUCTURED, listings NO_DATA,
 * price UNKNOWN, account/booking NOT_CONNECTED, partnership
 * NONE_CLAIMED, pins NO_PINS (D4). Colour law: amber structured,
 * blue surface, purple bots, silver neutral; green unused here
 * (absence is never green), red unused (no confirmed alert). */

const VISITS_KEY = 'mti6_earnings_screens_visits_v1';

function loadVisits(): Record<string, number> {
  try {
    const raw = localStorage.getItem(VISITS_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    const out: Record<string, number> = {};
    for (const s of EARNINGS_SCREENS) {
      const v = parsed[s.id];
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) out[s.id] = Math.floor(v);
    }
    return out;
  } catch { return {}; }
}

const Chip: React.FC<{ children: React.ReactNode; tone?: string }> = ({ children, tone }) => (
  <span className={`inline-block rounded border px-1.5 py-0.5 font-mono text-[10px] ${tone ?? 'border-white/20 text-[#B8B8B8]'}`}>
    {children}
  </span>
);
const AMBER = 'border-[#FFB020]/50 text-[#FFB020]';
const PURPLE = 'border-[#8B5CFF]/50 text-[#B79CFF]';

const ListBlock: React.FC<{ title: string; items: string[] }> = ({ title, items }) => (
  <div className="rounded-lg border border-[#2E7CF6]/20 bg-[#0E1834]/80 p-3">
    <p className="font-mono text-[10px] text-[#00B7FF]">{title}</p>
    <ul className="mt-1.5 space-y-1">
      {items.map((item) => (
        <li key={item} className="text-[11px] leading-relaxed text-[#B8B8B8]">· {item}</li>
      ))}
    </ul>
  </div>
);

export const EarningsScreensPanel: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [visits, setVisits] = useState<Record<string, number>>(() => loadVisits());
  const [pinned, setPinned] = useState<Set<string>>(new Set());
  const census = useMemo(() => earningsScreensCensus(), []);
  const progress = earningsScreenProgress(visits);
  const selected: EarningsScreen | null = selectedId ? findEarningsScreen(selectedId) : null;

  const open = (id: string) => {
    setSelectedId(id);
    setVisits((prev) => {
      const next = { ...prev, [id]: (prev[id] ?? 0) + 1 };
      try { localStorage.setItem(VISITS_KEY, JSON.stringify(next)); } catch { /* in-memory */ }
      return next;
    });
  };
  const togglePin = (key: string) => setPinned((prev) => {
    const next = new Set(prev);
    if (next.has(key)) next.delete(key); else next.add(key);
    return next;
  });

  return (
    <section className="space-y-4 rounded-2xl border border-[#2E7CF6]/30 p-4"
      style={{ background: heroGradient }}
      aria-label="Earnings screens — platforms, gold, gems, diamonds, mobiles, rentals">
      <QuestHeader eyebrow="QUEST BOARD · CLICK EACH SCREEN, IT POPS UP"
        title="Earnings Screens — Platforms · Gold · Gems · Diamonds · Mobiles · Rentals"
        right={(
          <span className="flex items-center gap-3">
            <QuestRing done={progress.visited} total={progress.total}
              label="SCREENS EXPLORED" accent={EARN.goldBright} />
            <span className="space-y-1">
              <EarnBadge tone="gold"><Sparkles className="h-3 w-3" />
                {explorerTier(progress.visited, progress.total)}</EarnBadge>
              <span className="block font-mono text-[10px]" style={{ color: EARN.muted }}>
                TIER FROM RECORDED VISITS ONLY
              </span>
            </span>
          </span>
        )} />
      <div className="flex flex-wrap items-center gap-2">
        <Store className="h-4 w-4 text-[#FFB020]" />
        <Chip tone={AMBER}>{census.total} SCREENS · ALL STRUCTURED</Chip>
        <Chip>LISTINGS NO_DATA · PRICE UNKNOWN</Chip>
        <Chip>ACCOUNT/BOOKING NOT_CONNECTED · NO_PINS</Chip>
        <Chip tone={PURPLE}>STAR + TRIBE PRESENT · BOTS PREPARE ONLY</Chip>
      </div>
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        {starEarningsScreensLine()} Mission progress: {progress.state} · {progress.visited}/{progress.total} screens
        visited (recorded on this device only — never sales, bookings, or earnings).
      </p>

      {!selected && EARNINGS_SCREEN_GROUPS.map((group) => (
        <div key={group} className="space-y-2">
          <p className="font-mono text-[10px] text-[#00B7FF]">{group.toUpperCase()}</p>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {EARNINGS_SCREENS.filter((s) => s.group === group).map((s) => (
              <button key={s.id} type="button" onClick={() => open(s.id)}
                aria-label={`Open ${s.label} immersive screen`}
                className="min-h-[44px] space-y-1.5 rounded-2xl border p-3 text-left shadow-lg transition-transform hover:-translate-y-0.5"
                style={{ borderColor: `${s.theme.accent}66`, background: cardGradient(s.theme.accent) }}>
                <span className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold tracking-wide text-white">{s.label}</span>
                  <Chip tone={AMBER}>{s.state}</Chip>
                </span>
                <span className="block text-[11px] leading-relaxed text-[#B8B8B8]">{s.theme.motif}</span>
                <span className="flex flex-wrap gap-1">
                  <Chip tone={PURPLE}>{s.presenter} PRESENTS</Chip>
                  <Chip>{s.canonicalRefs.length ? s.canonicalRefs.join(' · ') : 'EXPANSION LANE'}</Chip>
                  {(visits[s.id] ?? 0) > 0
                    ? <EarnBadge tone="gold">EXPLORED ✓ RECORDED</EarnBadge>
                    : <EarnBadge tone="cyan">QUEST OPEN</EarnBadge>}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}

      {selected && (
        <PopSheet title={selected.label} accent={selected.theme.accent}
          eyebrow={`${selected.group.toUpperCase()} · ${selected.theme.motif.toUpperCase()}`}
          provenance={`${selected.stateEvidence} Sitemap ${selected.sitemapNodeId} · ${selected.immersiveTemplateId} · presenter ${selected.presenter} (assignment, STAR above).`}
          nextAction={selected.mission.label}
          onClose={() => setSelectedId(null)}>
          <p className="max-w-3xl text-xs leading-relaxed text-[#C7CEDA]">{selected.summary}</p>

          <div className="flex flex-wrap gap-1.5">
            <Chip tone={AMBER}>{selected.state} · {selected.truthState} · BAND {selected.band}</Chip>
            <Chip tone={PURPLE}>PRESENTER {selected.presenter} (ASSIGNMENT) · STAR ABOVE</Chip>
            <Chip>{selected.canonicalRefs.length ? `CANONICAL: ${selected.canonicalRefs.join(' · ')}` : 'EXPANSION LANE — CANONICAL 20 UNTOUCHED'}</Chip>
            <Chip>SITEMAP {selected.sitemapNodeId}</Chip>
            <Chip>{selected.immersiveTemplateId}</Chip>
            <Chip>LISTINGS {selected.listings} · PRICE {selected.price}</Chip>
            <Chip>ACCOUNT {selected.account} · BOOKING {selected.booking}</Chip>
            <Chip>PARTNERSHIP {selected.partnership}</Chip>
            <Chip>D4 {selected.pinRule} · {selected.pins}</Chip>
            <Chip>EXECUTION {selected.execution}</Chip>
            {selected.profitsOnly && <Chip tone={AMBER}>PROFITS-ONLY DISTRIBUTION</Chip>}
          </div>
          <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
            {selected.stateEvidence} {selected.relationNote}
          </p>
          {(selected.hardAssetFamily || selected.group === 'Gold · Gems · Diamonds') && (
            <p className="font-mono text-[10px] leading-relaxed text-[#FFB020]">
              HARD ASSETS REUSE · FAMILY {selected.hardAssetFamily ?? 'UNKNOWN'} · SPOT: {selected.spot}
              {' '}AUTHENTICITY: {selected.authenticity}
            </p>
          )}

          {/* Themed immersive zones */}
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            {selected.theme.zones.map((zone) => (
              <div key={zone.label} className="rounded-lg border bg-[#0E1834]/80 p-3"
                style={{ borderColor: `${selected.theme.accent}44` }}>
                <p className="text-xs font-semibold text-white">{zone.label}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#B8B8B8]">{zone.note}</p>
                <p className="mt-2"><Chip tone={AMBER}>{zone.state}</Chip></p>
              </div>
            ))}
          </div>

          {/* Sublayers — pinnable in-session */}
          <div className="space-y-2">
            <p className="font-mono text-[10px] text-[#00B7FF]">SUBLAYERS — PIN IN-SESSION</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {[...selected.sublayers]
                .sort((a, b) => Number(pinned.has(`${selected.id}:${b.id}`)) - Number(pinned.has(`${selected.id}:${a.id}`)))
                .map((sub) => {
                  const key = `${selected.id}:${sub.id}`;
                  const isPinned = pinned.has(key);
                  return (
                    <div key={sub.id} className={`rounded-lg border bg-[#0E1834]/80 p-3 ${isPinned ? 'border-[#00B7FF]/60' : 'border-[#2E7CF6]/20'}`}>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-white">{sub.label}</p>
                        <button type="button" onClick={() => togglePin(key)} aria-pressed={isPinned}
                          aria-label={`${isPinned ? 'Unpin' : 'Pin'} ${sub.label} sublayer`}
                          className="flex min-h-[44px] items-center gap-1 rounded border border-white/20 px-2 font-mono text-[10px] text-white">
                          <Pin className="h-3 w-3" /> {isPinned ? 'PINNED' : 'PIN'}
                        </button>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#B8B8B8]">{sub.note}</p>
                      <p className="mt-2"><Chip tone={AMBER}>{sub.state}</Chip></p>
                    </div>
                  );
                })}
            </div>
          </div>

          <div className="grid gap-2 lg:grid-cols-3">
            <ListBlock title="REQUIREMENTS — BEFORE ANYTHING IS PREPARED" items={selected.requirements} />
            <ListBlock title="RISKS — QUALITATIVE, NOTHING PROMISED" items={selected.risks} />
            <ListBlock title="BOT RESEARCH TASKS — PREPARE ONLY, DANIEL APPROVES" items={selected.botResearchTasks} />
          </div>

          <div className="grid gap-2 lg:grid-cols-2">
            <div className="rounded-lg border border-[#2E7CF6]/20 bg-[#0E1834]/80 p-3">
              <p className="font-mono text-[10px] text-[#00B7FF]">MISSION — RECORDED ONLY</p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[#B8B8B8]">{selected.mission.label}</p>
              <p className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
                {selected.mission.progressRule} This screen: {(visits[selected.id] ?? 0) > 0
                  ? `${visits[selected.id]} recorded visit(s)` : 'NO_DATA — not visited yet'}.
              </p>
            </div>
            <div className="rounded-lg border border-[#2E7CF6]/20 bg-[#0E1834]/80 p-3">
              <p className="font-mono text-[10px] text-[#00B7FF]">LAWFUL OFFICIAL-SOURCE SEAMS ONLY</p>
              <ul className="mt-1.5 space-y-1.5">
                {selected.officialSourceSeams.map((seam) => (
                  <li key={seam.label} className="text-[11px] leading-relaxed text-[#B8B8B8]">
                    · {seam.label} <Chip tone={AMBER}>{seam.state}</Chip>
                    <span className="block text-[10px] text-white/50">{seam.note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] text-[#00B7FF]">RELATED SCREENS</span>
            {selected.related.map((rel) => {
              const target = findEarningsScreen(rel);
              return target ? (
                <button key={rel} type="button" onClick={() => open(rel)}
                  className="min-h-[44px] rounded-lg border px-3 font-mono text-[11px] text-white"
                  style={{ borderColor: `${target.theme.accent}66` }}>
                  {target.label} →
                </button>
              ) : null;
            })}
          </div>
        </PopSheet>
      )}
    </section>
  );
};
