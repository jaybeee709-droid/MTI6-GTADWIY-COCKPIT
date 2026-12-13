/* World Globe Meaning Stars layer (2026-12-13, Tracks 2–3).
 *
 * Stars on the World Globe are recorded signals, not decoration and
 * not crypto pins (D6: crypto stays sphere-only). Two recorded
 * sources reach this surface today:
 *  - recorded Angel-registry alerts (loadAngelStore): red ONLY when
 *    CONFIRMED + ACTIVE (isRedAlert), orange attention otherwise,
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
 * labelled shape-only. */
import React, { useMemo, useState } from 'react';
import { loadAngelStore } from '../angel-security';
import { isRedAlert, alertTone } from '../globe-living-depth';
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
  densityCounts, parseStarQuery, resolveStarView,
  recordedConstellationsFromGroups, starFreshness, summarizeStarUniverse,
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
    const red = isRedAlert(a);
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
  `min-h-[44px] rounded-md border px-2 font-mono text-[9px] font-bold backdrop-blur ${
    active ? 'border-[#00B7FF] bg-[#00B7FF]/25 text-white'
      : 'border-white/25 bg-[#050505]/85 text-[#B8B8B8] hover:border-[#00B7FF]/70 hover:text-white'}`;

export const MeaningStarsLayer: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(loadMeaningStarsSettings);
  const [command, setCommand] = useState('');
  const [reply, setReply] = useState<string | null>(null);
  const [query, setQuery] = useState<StarQuery | null>(null);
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
      <button type="button" onClick={() => setOpen((o) => !o)}
        aria-pressed={open} aria-label="Toggle Meaning Stars layer"
        className={btn(open)}>
        ★ MEANING STARS
      </button>
      {open && (
        <div role="dialog" aria-label="Meaning Stars layer"
          className="absolute left-2 top-14 z-50 max-h-[76dvh] w-[min(380px,94vw)] space-y-3 overflow-y-auto rounded-xl border border-[#00B7FF]/40 bg-[#050505]/96 p-3 shadow-[0_0_30px_rgba(0,183,255,.25)] backdrop-blur">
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

          {visible.length === 0 ? (
            <p className="rounded-lg border border-white/15 p-2 font-mono text-[10px] text-[#B8B8B8]">
              No recorded stars match. Nothing recorded = neutral/UNKNOWN —
              no star, colour or count is invented to fill the sky.
            </p>
          ) : visible.map(({ id, name, state }) => (
            <div key={id} className="rounded-lg border border-white/15 bg-white/5 p-2 backdrop-blur-md">
              <p className="font-mono text-[11px] font-bold text-white">
                <span style={{ color: state.fill }}
                  className={!settings.reducedMotion && state.priority === 'HIGH_PRIORITY' ? 'animate-pulse' : ''}>★</span>
                {' '}{name} · {meaningStarColour(state.meaning).label.toUpperCase()}
              </p>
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
                {example.label}: {example.hubStarId} → {example.memberStarIds.join(', ')}<br />
                STATE: EXAMPLE_STRUCTURE — {constellationDrawState(example)}.
                {example.provenance}<br />
                Recorded constellations draw as fact only from recorded,
                provenance-carrying groups (hub + 2 recorded members).
              </p>
              {recordedConstellations.constellations.length === 0 ? (
                <p className="font-mono text-[9px] text-[#B8B8B8]">
                  None recorded yet on this device — no grouping is invented.
                </p>
              ) : recordedConstellations.constellations.map((c) => (
                <p key={c.id} className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
                  ★ {c.label}: {c.hubStarId} → {c.memberStarIds.join(', ')}<br />
                  STATE: RECORDED · {constellationDrawState(c)} · {c.provenance}
                </p>
              ))}
            </div>
          )}

          <div className="rounded-lg border border-[#32D74B]/40 p-2">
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

          <p className="flex flex-wrap gap-x-2 gap-y-1 font-mono text-[8px] text-[#B8B8B8]">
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
