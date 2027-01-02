/* World Globe Meaning Stars layer (2026-12-13, Tracks 2–3).
 *
 * Stars on the World Globe are recorded signals, not decoration and
 * not crypto pins (D6: crypto stays sphere-only). Two recorded
 * sources reach this surface today:
 *  - recorded Angel-registry alerts (loadAngelStore): red ONLY when
 *    verified ACTIVE + CONFIRMED + evidence (isVerifiedActiveAlert), orange attention otherwise,
 *    white watching when resolved. Angels are a separate registry,
 *    so found-by is UNASSIGNED here — never an Angel name.
 *  - recorded Tribe principal assignments (loadAssignments):
 *    purple intelligence stars; role labels are assignments only,
 *    identity is the canonical principal, STAR (he/him) sits above.
 * No recorded financial-outcome registry is wired to the web yet,
 * so Daily Victory honestly reads NO_BASELINE, no bot holds a Green
 * Victory Badge, and star evolution reads UNKNOWN — PLANNED wiring,
 * never faked (Anti-Fake-Win law in meaning-stars-victory.ts).
 * STAR filtering: type "show only green stars" / "show only red
 * stars" (deterministic parser in the shared contract) or tap a
 * colour. Density Minimal/Standard/Advanced/Intelligence Universe;
 * constellations are provenance-gated and EXAMPLE_STRUCTURE stays
 * labelled shape-only. Visual depth (Dec 14): star map plotting
 * recorded stars only (display-only layout, never geography),
 * violet lines for RECORDED constellations only, tap-a-star
 * pop-up detail with recorded relationship lines
 * (starRelationshipLines), trace-focus dimming non-neighbours,
 * constellation quest counts from recorded memberships/overlaps.
 * No relationship, colour or count is suggested or invented. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { isVerifiedActiveAlert, loadAngelStore } from '../angel-security';
import { alertTone } from '../globe-living-depth';
import { loadAssignments } from '../principal-assignments';
import { TRIBE_PRINCIPALS } from '../worlds-data';
import {
  MEANING_STAR_COLOURS, MEANING_STAR_CONSTELLATION_EXAMPLE,
  MEANING_STAR_DENSITIES, applyMeaningStarDensity,
  constellationDrawState, meaningStarColour,
  resolveMeaningStar,
  type MeaningStarDensity, type MeaningStarEvent,
  type MeaningStarFilter, type MeaningStarState,
} from '../meaning-stars';
import {
  CELEBRATION_LEVELS, botGreenVictoryBadges, computeDailyVictory,
  starEvolution, type CelebrationLevel,
} from '../meaning-stars-victory';
import {
  loadMeaningStarsSettings, saveMeaningStarsSettings,
} from '../meaning-stars-settings';
import {
  constellationOverlaps, densityCounts, parseStarQuery, resolveStarView,
  recordedConstellationsFromGroups, starFreshness, starMemberships,
  POSITIONAL_HUB_LABEL,
  starNeighbours, starRelationshipGraph, starRelationshipLines,
  summarizeStarUniverse,
  type RecordedStarGroup, type StarQuery,
} from '../meaning-stars-depth';

interface NamedStar { id: string; name: string; state: MeaningStarState }

/* Recorded constellation groups (depth): recorded alerts sharing a
 * recorded domain, recorded assignments sharing a recorded role.
 * Provenance names the recorded store; groups under hub+2 members
 * are rejected by the contract, never padded. */
function recordedWorldStars(): { stars: NamedStar[]; groups: RecordedStarGroup[] } {
  const stars: NamedStar[] = [];
  const byDomain = new Map<string, string[]>();
  const byRole = new Map<string, string[]>();
  for (const a of loadAngelStore().alerts) {
    const red = isVerifiedActiveAlert(a);
    const resolved = a.state === 'RESOLVED' || a.state === 'POST_INCIDENT_REVIEW';
    const event: MeaningStarEvent = {
      id: `mstar-alert-${a.id}`, starId: `alert-${a.id}`,
      meaning: red ? 'alert' : resolved ? 'watching' : 'attention',
      twinkle: red ? 'beacon' : resolved ? 'slow' : 'rapid-pulse',
      priority: red ? 'HIGH_PRIORITY' : resolved ? 'WATCHING' : 'ATTENTION',
      category: a.domain || 'security',
      status: `${alertTone(a).label} — ${a.title}`,
      source: a.source || 'recorded alert store (this device)',
      timestamp: a.lastUpdated || a.updatedAt || a.detectedAt,
      foundBy: 'UNASSIGNED',
      confirmed: red, active: red,
    };
    stars.push({
      id: event.starId, name: a.title || a.id,
      state: resolveMeaningStar(event.starId, [event], event.category),
    });
    const domain = a.domain || 'security';
    byDomain.set(domain, [...(byDomain.get(domain) ?? []), event.starId]);
  }
  const assignments = loadAssignments();
  for (const p of TRIBE_PRINCIPALS) {
    const rec = assignments[p.id];
    const last = rec?.history[rec.history.length - 1];
    if (!rec || !last || (!rec.currentRole && !rec.currentTask)) continue;
    const event: MeaningStarEvent = {
      id: `mstar-assignment-${p.id}`, starId: `principal-${p.id}`,
      meaning: 'intelligence', twinkle: 'double', priority: 'NOTED',
      category: 'Tribe assignment (recorded)',
      status: `${p.displayName} — assignment: ${rec.currentRole ?? 'UNKNOWN role'}`
        + `${rec.currentTask ? ` · ${rec.currentTask}` : ''} (assignment record, not live activity)`,
      source: 'mti6_principal_assignments_v1 recorded assignment (this device)',
      timestamp: last.at,
      foundBy: p.displayName as MeaningStarEvent['foundBy'],
    };
    stars.push({
      id: event.starId, name: p.displayName,
      state: resolveMeaningStar(event.starId, [event], event.category),
    });
    if (rec.currentRole) {
      byRole.set(rec.currentRole,
        [...(byRole.get(rec.currentRole) ?? []), event.starId]);
    }
  }
  const groups: RecordedStarGroup[] = [
    ...[...byDomain.entries()].map(([domain, starIds]) => ({
      id: `constellation-alerts-${domain}`,
      label: `Recorded ${domain} alerts`,
      relation: 'recorded-alerts-sharing-domain',
      provenance: 'recorded alert store on this device (loadAngelStore); grouping by recorded domain only',
      starIds,
    })),
    ...[...byRole.entries()].map(([role, starIds]) => ({
      id: `constellation-role-${role}`,
      label: `Recorded assignment role: ${role}`,
      relation: 'recorded-assignments-sharing-role',
      provenance: 'mti6_principal_assignments_v1 recorded assignments (this device); role is an assignment, identity stays canonical',
      starIds,
    })),
  ];
  return { stars, groups };
}

const btn = (active: boolean) =>
  `min-h-[44px] max-w-full break-words rounded-md border px-2 font-mono text-[10px] font-bold backdrop-blur ${
    active ? 'border-[#00B7FF] bg-[#00B7FF]/25 text-white'
      : 'border-white/25 bg-[#050505]/85 text-[#B8B8B8] hover:border-[#00B7FF]/70 hover:text-white'}`;

export const MeaningStarsLayer: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(loadMeaningStarsSettings);
  const [command, setCommand] = useState('');
  const [reply, setReply] = useState<string | null>(null);
  const [query, setQuery] = useState<StarQuery | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [trace, setTrace] = useState(true);
  const [viewedIds, setViewedIds] = useState<ReadonlySet<string>>(new Set());
  const toggleRef = useRef<HTMLButtonElement>(null);
  /* Non-modal dialog (Wave4): Escape closes the star detail
   * first, then the panel, returning focus to the toggle. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (selectedId) setSelectedId(null);
      else { setOpen(false); toggleRef.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, selectedId]);
  const selectStar = (id: string | null) => {
    setSelectedId(id);
    if (id) setViewedIds((v) => new Set(v).add(id));
  };
  const { stars, groups } = useMemo(recordedWorldStars, [open]);

  const update = (patch: Partial<typeof settings>) =>
    setSettings((s) => saveMeaningStarsSettings({ ...s, ...patch }));

  const densityView = applyMeaningStarDensity(
    stars.map((s) => s.state), settings.density);
  const view = resolveStarView({ states: stars.map((s) => s.state),
    density: settings.density, filter: settings.filter, query });
  const byId = new Map(stars.map((s) => [s.id, s]));
  const visible = view.visible.map((s) => byId.get(s.starId)!).filter(Boolean);
  const summary = summarizeStarUniverse(stars.map((s) => s.state));
  const densities = densityCounts(stars.map((s) => s.state));
  const recordedConstellations = recordedConstellationsFromGroups(groups);
  const memberships = starMemberships(recordedConstellations.constellations);
  const overlaps = constellationOverlaps(recordedConstellations.constellations);
  const selected = selectedId ? byId.get(selectedId) ?? null : null;
  const selectedRelations = selected
    ? starRelationshipLines(selected.id, recordedConstellations.constellations,
      stars.map((s) => s.state))
    : null;
  /* Recorded relationship graph + direct neighbours, shared
   * contract only: EXAMPLE_STRUCTURE contributes no edge, an
   * isolated star reads NO_DATA — never a suggested grouping. */
  const relationshipGraph = starRelationshipGraph(
    recordedConstellations.constellations, stars.map((s) => s.state));
  const selectedNeighbours = selected
    ? starNeighbours(selected.id, recordedConstellations.constellations)
    : null;
  /* Recorded neighbours of the selected star (same recorded
   * constellation only — never a suggested relationship). */
  const relatedIds = new Set<string>();
  if (selected) {
    for (const c of recordedConstellations.constellations) {
      const ids = [c.hubStarId, ...c.memberStarIds];
      if (ids.includes(selected.id)) ids.forEach((i) => relatedIds.add(i));
    }
  }
  /* Display layout only: deterministic golden-angle placement so
   * the map is stable between opens. Position is NOT geography,
   * distance is NOT relationship strength — lines alone carry the
   * recorded relationship, and only for RECORDED constellations. */
  const starPos = new Map(visible.map((s, i) => {
    const angle = i * 2.399963;
    const radius = visible.length <= 1 ? 0 : 14 + 34 * Math.sqrt((i + 0.5) / visible.length);
    return [s.id, {
      x: 50 + radius * Math.cos(angle),
      y: 50 + radius * 0.82 * Math.sin(angle),
    }];
  }));

  const today = new Date();
  const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
    + `-${String(today.getDate()).padStart(2, '0')}`;
  const nowLocalTime = `${String(today.getHours()).padStart(2, '0')}:`
    + String(today.getMinutes()).padStart(2, '0');
  // No recorded financial-outcome/baseline registry is wired yet:
  // outcomes [] + baseline null => NO_BASELINE, honestly.
  const victory = computeDailyVictory({
    date, outcomes: [], baseline: null, settings, nowLocalTime,
  });
  const badges = botGreenVictoryBadges([]);
  const evolution = starEvolution({ recordedEventCount: null, verifiedWinCount: null });
  const example = MEANING_STAR_CONSTELLATION_EXAMPLE;

  const runCommand = () => {
    const parsed = parseStarQuery(command);
    setReply(parsed.reply);
    if (parsed.understood) {
      update({ filter: parsed.filter });
      setQuery(parsed);
    }
  };

  return (
    <>
      <button type="button" ref={toggleRef} onClick={() => setOpen((o) => !o)}
        aria-expanded={open} aria-controls="mti6-meaning-stars-panel"
        aria-label="Toggle Meaning Stars layer"
        className={btn(open)}>
        ★ MEANING STARS
      </button>
      {open && (
        <div role="dialog" id="mti6-meaning-stars-panel" aria-label="Meaning Stars layer"
          className="fixed left-2 right-2 top-14 z-50 mx-auto max-h-[76dvh] w-[min(380px,calc(100vw-1rem))] max-w-full space-y-3 overflow-x-hidden overflow-y-auto rounded-xl border border-[#00B7FF]/40 bg-[#050505]/96 p-3 shadow-[0_0_30px_rgba(0,183,255,.25)] backdrop-blur">
          <p className="font-mono text-[11px] font-bold text-white">
            ★ MEANING STARS — WORLD GLOBE
          </p>
          <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
            Neutral white/electric-blue until a recorded event shifts a star.
            Red only CONFIRMED + ACTIVE. Green only verified recorded
            net-positive. UNKNOWN never zero. Crypto pins stay sphere-only (D6).
          </p>

          <div className="flex flex-wrap gap-1.5" aria-label="Star density">
            {MEANING_STAR_DENSITIES.map((d) => (
              <button key={d.id} type="button" className={btn(settings.density === d.id)}
                aria-pressed={settings.density === d.id}
                onClick={() => update({ density: d.id as MeaningStarDensity })}>
                {d.label.toUpperCase()}{d.state === 'PLANNED' ? ' · PLANNED' : ''}
              </button>
            ))}
          </div>
          <p className="font-mono text-[9px] text-[#B8B8B8]">{densityView.note}</p>

          <form onSubmit={(e) => { e.preventDefault(); runCommand(); }}
            className="flex gap-1.5">
            <input value={command} onChange={(e) => setCommand(e.target.value)}
              aria-label="Ask STAR to filter stars, for example show only green stars"
              placeholder='STAR: "show only green stars"'
              className="min-h-[44px] min-w-0 flex-1 rounded-md border border-[#8B5CFF]/50 bg-[#101010] px-2 font-mono text-[10px] text-white" />
            <button type="submit" className={btn(false)}>ASK STAR</button>
          </form>
          <div className="flex flex-wrap gap-1.5" aria-label="Star colour filter">
            {(['all', 'earnings', 'alert', 'opportunity', 'intelligence', 'attention', 'watching', 'neutral'] as MeaningStarFilter[])
              .map((f) => (
                <button key={f} type="button" className={btn(settings.filter === f)}
                  aria-pressed={settings.filter === f}
                  onClick={() => { setQuery(null); setReply(null); update({ filter: f }); }}>
                  {f === 'all' ? 'ALL' : meaningStarColour(f).label.split(' — ')[0].toUpperCase()}
                </button>
              ))}
          </div>
          {reply && <p className="font-mono text-[9px] text-[#e6dcff]">STAR: {reply}</p>}
          {query?.understood && (
            <button type="button" className={btn(false)}
              onClick={() => { setQuery(null); setReply(null); }}>
              CLEAR STAR QUERY ({view.label})
            </button>)}
          <p className="font-mono text-[9px] text-[#B8B8B8]">
            {visible.length} of {stars.length} recorded star(s) shown
            (measured from recorded alerts + assignments on this device).
            {query && <> STAR query: {query.label}.</>}
          </p>
          <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
            MEASURED UNIVERSE: {summary.totalRecordedStars} recorded star(s) ·{' '}
            {MEANING_STAR_COLOURS.filter((c) => summary.byMeaning[c.meaning] > 0)
              .map((c) => `${c.label.split(' — ')[0]} ${summary.byMeaning[c.meaning]}`)
              .join(' · ') || 'no colours recorded yet'}
            {' '}· with sourced recorded amount: {summary.withRecordedAmount}.<br />
            DENSITY COUNTS: {densities.map((d) =>
              `${d.density} ${d.visible} shown/${d.hidden} hidden`).join(' · ')}.
          </p>

          {/* Star map: recorded stars only. Lines = RECORDED
              constellations; layout is display-only. */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="font-mono text-[10px] font-bold text-white">
                ★ STAR MAP — RECORDED RELATIONSHIPS
              </p>
              <button type="button" className={btn(trace)} aria-pressed={trace}
                onClick={() => setTrace((t) => !t)}>
                TRACE {trace ? 'ON' : 'OFF'}
              </button>
              {selected && (
                <button type="button" className={btn(false)}
                  onClick={() => selectStar(null)}>
                  CLEAR FOCUS
                </button>)}
            </div>
            <div className="relative h-56 overflow-hidden rounded-xl border border-[#8B5CFF]/40 bg-[radial-gradient(ellipse_at_center,#0a1a3a_0%,#050505_75%)]"
              role="group" aria-label="Meaning Stars map of recorded stars">
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100"
                preserveAspectRatio="none" aria-hidden="true">
                {recordedConstellations.constellations.flatMap((c) => {
                  const hub = starPos.get(c.hubStarId);
                  if (!hub) return [];
                  const dim = trace && selected
                    && ![c.hubStarId, ...c.memberStarIds].includes(selected.id);
                  return c.memberStarIds.flatMap((m) => {
                    const p = starPos.get(m);
                    if (!p) return [];
                    return [(
                      <line key={`${c.id}-${m}`} x1={hub.x} y1={hub.y}
                        x2={p.x} y2={p.y} stroke="#8B5CFF"
                        strokeWidth={dim ? 0.15 : 0.4}
                        strokeOpacity={dim ? 0.15 : 0.75} />
                    )];
                  });
                })}
              </svg>
              {visible.length === 0 ? (
                <p className="absolute inset-0 flex items-center justify-center p-3 text-center font-mono text-[9px] text-[#B8B8B8]">
                  No recorded stars to plot — the sky stays honestly empty.
                </p>
              ) : visible.map(({ id, name, state }) => {
                const p = starPos.get(id)!;
                const isSel = selectedId === id;
                const dim = trace && selected && !relatedIds.has(id);
                return (
                  <button key={id} type="button"
                    aria-pressed={isSel}
                    aria-label={`Star ${name}, ${meaningStarColour(state.meaning).label}. Tap for recorded detail.`}
                    onClick={() => selectStar(isSel ? null : id)}
                    className={`absolute flex min-h-[44px] min-w-[44px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[18px] ${
                      settings.reducedMotion ? '' : 'transition-opacity'} ${
                      isSel ? 'ring-2 ring-[#00B7FF] bg-[#00B7FF]/15' : ''} ${
                      dim ? 'opacity-30' : 'opacity-100'}`}
                    style={{ left: `${p.x}%`, top: `${p.y}%`, color: state.fill }}>
                    <span className={!settings.reducedMotion
                      && state.priority === 'HIGH_PRIORITY' ? 'animate-pulse' : ''}>★</span>
                  </button>
                );
              })}
            </div>
            <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
              Layout is display-only (stable placement, not geography;
              distance is not strength). {POSITIONAL_HUB_LABEL} Violet lines join RECORDED
              constellations only — EXAMPLE_STRUCTURE is never drawn as
              fact. Tap a star for its recorded detail and relationships.
            </p>
            <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
              CONSTELLATION QUEST (recorded only):{' '}
              {recordedConstellations.constellations.length} recorded
              constellation(s) · {memberships.length} star membership(s) ·{' '}
              {overlaps.length} recorded overlap(s) ·{' '}
              {recordedConstellations.rejected.length} group(s) not yet
              drawable (need positional hub + 2 recorded members — never padded).
            </p>
            <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
              RECORDED RELATIONSHIP GRAPH · {relationshipGraph.state}:{' '}
              {relationshipGraph.line}
            </p>
            <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
              RECORDED SKY CHARTED: {stars.length === 0
                ? 'UNKNOWN — no recorded stars on this device yet (never 0%)'
                : `${memberships.length}/${stars.length} recorded star(s) in a recorded constellation`}
              {' '}· VIEWED THIS SESSION: {viewedIds.size}/{stars.length}
              {' '}(session only, resets — no XP, level or streak)
            </p>
            {stars.length > 0 && (
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10"
                role="progressbar" aria-label="Recorded stars in a recorded constellation"
                aria-valuenow={memberships.length} aria-valuemin={0}
                aria-valuemax={stars.length}>
                <div className="h-full rounded-full bg-[#00B7FF]"
                  style={{ width: `${Math.min(100, (memberships.length / stars.length) * 100)}%` }} />
              </div>
            )}
            {recordedConstellations.constellations.length > 0 && (
              <div className="flex flex-wrap gap-1.5"
                aria-label="Recorded constellations">
                {recordedConstellations.constellations.map((c) => (
                  <button key={c.id} type="button" className={btn(
                    selectedId !== null
                    && [c.hubStarId, ...c.memberStarIds].includes(selectedId))}
                    aria-label={`${c.label} constellation — opens ${c.hubStarId}, the positional hub (first recorded member, layout anchor only, not a leader)`}
                    onClick={() => selectStar(c.hubStarId)}>
                    ✦ {c.label.toUpperCase()} · {c.memberStarIds.length + 1} STARS
                  </button>
                ))}
              </div>
            )}
            {overlaps.map((o) => (
              <p key={`${o.aId}-${o.bId}`}
                className="font-mono text-[10px] leading-relaxed text-[#e6dcff]">
                ✦ {o.line}
              </p>
            ))}
          </div>

          {selected && selectedRelations && (
            <div role="dialog" aria-label={`Recorded detail for ${selected.name}`}
              className="space-y-2 rounded-xl border border-[#00B7FF]/60 bg-[#0a1428]/95 p-3 shadow-[0_0_24px_rgba(0,183,255,.3)]">
              <div className="flex items-start justify-between gap-2">
                <p className="font-mono text-[12px] font-bold text-white">
                  <span style={{ color: selected.state.fill }}>★</span>{' '}
                  {selected.name}
                </p>
                <button type="button" className={btn(false)}
                  aria-label="Close star detail"
                  onClick={() => selectStar(null)}>✕ CLOSE</button>
              </div>
              <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
                {meaningStarColour(selected.state.meaning).label.toUpperCase()}<br />
                RECORDED STATUS: {selected.state.status}<br />
                CATEGORY: {selected.state.category} · PRIORITY:{' '}
                {selected.state.priority}<br />
                FOUND BY: {selected.state.foundBy} · SOURCE:{' '}
                {selected.state.source}<br />
                TIMESTAMP: {selected.state.timestamp} · FRESHNESS:{' '}
                {(() => { const f = starFreshness(selected.state.timestamp, today);
                  return `${f.freshness} — ${f.label}`; })()}<br />
                YIELD: {selected.state.recordedAmount
                  ? `${selected.state.recordedAmount.amount} ${selected.state.recordedAmount.unit} (recorded, ${selected.state.recordedAmount.source})`
                  : 'UNKNOWN — no sourced recorded amount'}
              </p>
              <p className="font-mono text-[10px] font-bold text-white">
                RECORDED RELATIONSHIPS · {selectedRelations.state}
              </p>
              {selectedRelations.lines.map((l) => (
                <p key={l} className="font-mono text-[10px] leading-relaxed text-[#e6dcff]">
                  ✦ {l}
                </p>
              ))}
              {selectedNeighbours && (
                <p className="font-mono text-[10px] leading-relaxed text-[#e6dcff]">
                  RECORDED NEIGHBOURS · {selectedNeighbours.state}
                  {selectedNeighbours.state === 'NO_DATA'
                    ? ' — no recorded edge; no neighbour is suggested.'
                    : ''}
                </p>
              )}
              {selectedNeighbours?.neighbours.map((n) => (
                <p key={n.starId} className="font-mono text-[10px] leading-relaxed text-[#e6dcff]">
                  ✦ {n.line}
                </p>
              ))}
              {relatedIds.size > 1 && (
                <div className="flex flex-wrap gap-1.5"
                  aria-label="Recorded constellation neighbours">
                  {[...relatedIds].filter((i) => i !== selected.id).map((i) => {
                    const n = byId.get(i);
                    return (
                      <button key={i} type="button" className={btn(false)}
                        disabled={!n}
                        onClick={() => n && selectStar(i)}>
                        ★ {n ? n.name : `${i} (UNKNOWN)`}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {visible.length === 0 ? (
            <p className="rounded-lg border border-white/15 p-2 font-mono text-[10px] text-[#B8B8B8]">
              No recorded stars match. Nothing recorded = neutral/UNKNOWN —
              no star, colour or count is invented to fill the sky.
            </p>
          ) : visible.map(({ id, name, state }) => (
            <div key={id} className={`rounded-lg border bg-white/5 p-2 backdrop-blur-md ${
              selectedId === id ? 'border-[#00B7FF]/70' : 'border-white/15'}`}>
              <button type="button" aria-pressed={selectedId === id}
                aria-label={`Focus star ${name} on the map`}
                onClick={() => selectStar(selectedId === id ? null : id)}
                className="flex min-h-[44px] w-full items-center text-left">
                <span className="font-mono text-[11px] font-bold text-white">
                  <span style={{ color: state.fill }}
                    className={!settings.reducedMotion && state.priority === 'HIGH_PRIORITY' ? 'animate-pulse' : ''}>★</span>
                  {' '}{name} · {meaningStarColour(state.meaning).label.toUpperCase()}
                </span>
              </button>
              <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
                RECORDED STATUS: {state.status}<br />
                CATEGORY: {state.category} · PRIORITY: {state.priority}<br />
                FOUND BY: {state.foundBy} · SOURCE: {state.source}<br />
                TIMESTAMP: {state.timestamp} · FRESHNESS:{' '}
                {(() => { const f = starFreshness(state.timestamp, today);
                  return `${f.freshness} — ${f.label}`; })()}<br />
                YIELD: {state.recordedAmount
                  ? `${state.recordedAmount.amount} ${state.recordedAmount.unit} (recorded, ${state.recordedAmount.source})`
                  : 'UNKNOWN — no sourced recorded amount'}<br />
                EVOLUTION: {evolution.label} ({evolution.basis})
              </p>
            </div>
          ))}

          {densityView.showConstellations && (
            <div className="rounded-lg border border-[#8B5CFF]/40 p-2">
              <p className="font-mono text-[10px] font-bold text-white">CONSTELLATIONS</p>
              <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
                {example.label}: {example.hubStarId} (positional hub) · {example.memberStarIds.join(', ')}<br />
                STATE: EXAMPLE_STRUCTURE — {constellationDrawState(example)}.
                {example.provenance}<br />
                Recorded constellations draw as fact only from recorded,
                provenance-carrying groups (positional hub + 2 recorded members). {POSITIONAL_HUB_LABEL}
              </p>
              {recordedConstellations.constellations.length === 0 ? (
                <p className="font-mono text-[9px] text-[#B8B8B8]">
                  None recorded yet on this device — no grouping is invented.
                </p>
              ) : recordedConstellations.constellations.map((c) => (
                <p key={c.id} className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
                  ★ {c.label}: {c.hubStarId} (positional hub) · {c.memberStarIds.join(', ')}<br />
                  STATE: RECORDED · {constellationDrawState(c)} · {c.provenance}
                </p>
              ))}
            </div>
          )}

          <div className={`rounded-lg border p-2 ${
            victory.state === 'VICTORY' ? 'border-[#32D74B]/60' : 'border-white/15'}`}>
            <p className="font-mono text-[10px] font-bold text-white">
              DAILY VICTORY · {victory.scheduledTime} · {victory.state}
            </p>
            <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
              {victory.message}<br />
              Recorded outcome/baseline registry: PLANNED (not wired) —
              unrealized, projected, simulated and practice outcomes
              are never celebrated.
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <label className="font-mono text-[9px] text-[#B8B8B8]">
                TIME{' '}
                <input type="time" aria-label="Daily Victory time"
                  value={victory.scheduledTime}
                  onChange={(e) => {
                    const [h, m] = e.target.value.split(':').map(Number);
                    if (Number.isInteger(h) && Number.isInteger(m)) {
                      update({ dailyVictory: { ...settings.dailyVictory, hour: h, minute: m } });
                    }
                  }}
                  className="min-h-[44px] rounded-md border border-white/25 bg-[#101010] px-2 font-mono text-[10px] text-white" />
              </label>
              <button type="button" className={btn(settings.dailyVictory.enabled)}
                aria-pressed={settings.dailyVictory.enabled}
                onClick={() => update({
                  dailyVictory: { ...settings.dailyVictory, enabled: !settings.dailyVictory.enabled },
                })}>
                {settings.dailyVictory.enabled ? 'ON' : 'OFF'}
              </button>
              <button type="button" className={btn(settings.reducedMotion)}
                aria-pressed={settings.reducedMotion}
                onClick={() => update({ reducedMotion: !settings.reducedMotion })}>
                REDUCED MOTION {settings.reducedMotion ? 'ON' : 'OFF'}
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Celebration level">
              {CELEBRATION_LEVELS.map((c) => (
                <button key={c.id} type="button" className={btn(settings.celebration === c.id)}
                  aria-pressed={settings.celebration === c.id}
                  onClick={() => update({ celebration: c.id as CelebrationLevel })}>
                  {c.label.toUpperCase()}
                </button>
              ))}
            </div>
            <p className="mt-2 font-mono text-[9px] text-[#B8B8B8]">
              BOT GREEN VICTORY BADGES: {badges.some((b) => b.badge)
                ? badges.filter((b) => b.badge)
                  .map((b) => `${b.foundBy} ${b.badge}`).join(' · ')
                : 'none earned in a wired registry yet — a badge needs a verified recorded net-positive win found by STAR or a canonical Tribe principal.'}
            </p>
          </div>

          <p className="flex flex-wrap gap-x-2 gap-y-1 font-mono text-[10px] text-[#B8B8B8]">
            {MEANING_STAR_COLOURS.map((c) => (
              <span key={c.meaning}>
                <span style={{ color: c.fill }}>★</span> {c.label.toUpperCase()}
              </span>
            ))}
          </p>
        </div>
      )}
    </>
  );
};
