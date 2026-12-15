/**
 * Globe X + Meaning Stars DEPTH (Daniel, 2026-12-13: "Next bunch
 * add more to build / Do all / Proceed / Build in parallel").
 *
 * Depth over the existing contracts — nothing here invents a star,
 * pin, count or colour:
 *  - Recorded-event depth: per-star event history (valid events
 *    newest-first, invalid events reported with violation codes,
 *    never silently dropped), qualitative freshness of the winning
 *    recorded event, and a measured universe summary counted ONLY
 *    from resolved recorded states handed in by the caller.
 *  - Constellations from RECORDED groupings: a constellation may
 *    be RECORDED only when the caller supplies a provenance string
 *    plus a hub and >=2 distinct members from recorded records
 *    (e.g. recorded alerts sharing a domain, recorded assignments
 *    sharing a role). EXAMPLE_STRUCTURE stays shape-only.
 *  - STAR compound filtering: colour/meaning AND priority AND
 *    found-by (STAR he/him, canonical Tribe, UNASSIGNED) in one
 *    deterministic local parse. Ununderstood = filter unchanged.
 *    Green still means earnings (sourced recorded amount /
 *    confirmed success) and red still means alert (CONFIRMED +
 *    ACTIVE only) — filtering manufactures neither.
 *  - Density depth: measured visible/hidden counts per density.
 *  - Globe X layer/mode polish: layer readiness from measured
 *    recorded counts handed in (null = UNKNOWN, never zero, never
 *    self-declared LIVE), verb coverage over layers/actions, and
 *    mode+layer availability that keeps NOT_CONNECTED honest.
 *
 * UNKNOWN never zero. No 0-100 score anywhere. Execution DISABLED.
 * DATA + PURE FUNCTIONS ONLY: no React/RN/DOM/fetch/telemetry.
 */
import {
  MEANING_STAR_COLOURS, MEANING_STAR_DENSITIES, MEANING_STAR_FOUND_BY,
  MEANING_STAR_PRIORITIES, applyMeaningStarDensity, applyMeaningStarFilter, constellationDrawState,
  constellationViolations, meaningStarColour, meaningStarEventViolations,
  parseMeaningStarFilterCommand,
  type MeaningStarConstellation, type MeaningStarDensity,
  type MeaningStarEvent, type MeaningStarFilter, type MeaningStarFoundBy,
  type MeaningStarMeaning, type MeaningStarPriority, type MeaningStarState,
} from './meaning-stars';
import {
  GLOBEX_COMMAND_ACTIONS, GLOBEX_LAYERS, GLOBEX_MODES, GLOBEX_VERBS,
  type GlobeXLayerId, type GlobeXModeId, type GlobeXState, type GlobeXVerbId,
} from './world-globe-x';
import { GLOBEX_SLICE_COMMANDS } from './world-globe-x-slices';

/* ------------------------------------------------ event history */
export interface StarEventHistory {
  starId: string;
  /** Valid recorded events for this star, newest first. */
  events: MeaningStarEvent[];
  /** Events naming this star that failed validation, with codes.
   *  Reported, never hidden and never allowed to shift the star. */
  rejected: { id: string; violations: string[] }[];
  /** Measured from the lists above; null when nothing was handed in
   *  for this star at all (UNKNOWN, not a claimed zero history). */
  recordedEventCount: number | null;
}

export function starEventHistory(
  starId: string, events: readonly MeaningStarEvent[],
): StarEventHistory {
  const mine = events.filter((e) => e.starId === starId);
  const valid: MeaningStarEvent[] = [];
  const rejected: StarEventHistory['rejected'] = [];
  for (const e of mine) {
    const v = meaningStarEventViolations(e);
    if (v.length === 0) valid.push(e);
    else rejected.push({ id: e.id || 'UNKNOWN', violations: v });
  }
  valid.sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
  return {
    starId, events: valid, rejected,
    recordedEventCount: mine.length === 0 ? null : valid.length,
  };
}

/** Merge recorded event lists from several stores: dedupe by id
 *  (first wins), invalid events reported with codes, never merged
 *  silently. Order: newest first. */
export function mergeStarEvents(
  ...lists: readonly (readonly MeaningStarEvent[])[]
): { events: MeaningStarEvent[]; rejected: { id: string; violations: string[] }[] } {
  const seen = new Set<string>();
  const events: MeaningStarEvent[] = [];
  const rejected: { id: string; violations: string[] }[] = [];
  for (const list of lists) {
    for (const e of list) {
      if (seen.has(e.id)) continue;
      seen.add(e.id);
      const v = meaningStarEventViolations(e);
      if (v.length === 0) events.push(e);
      else rejected.push({ id: e.id || 'UNKNOWN', violations: v });
    }
  }
  events.sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
  return { events, rejected };
}

/* --------------------------------------------------- freshness */
/** Qualitative freshness of a recorded timestamp. No numeric score;
 *  an unparseable/absent timestamp is UNKNOWN, never "fresh". */
export type StarFreshness = 'RECORDED_TODAY' | 'RECORDED_RECENT' | 'RECORDED_STALE' | 'UNKNOWN';

export function starFreshness(timestamp: string, now: Date): {
  freshness: StarFreshness; label: string;
} {
  const t = Date.parse(timestamp);
  if (Number.isNaN(t)) {
    return { freshness: 'UNKNOWN', label: 'UNKNOWN — no recorded timestamp' };
  }
  const ageMs = now.getTime() - t;
  if (ageMs < 0) {
    return { freshness: 'UNKNOWN', label: 'UNKNOWN — recorded timestamp is in the future; not trusted as fresh' };
  }
  const day = 86_400_000;
  if (ageMs < day) return { freshness: 'RECORDED_TODAY', label: 'Recorded within the last day' };
  if (ageMs < 7 * day) return { freshness: 'RECORDED_RECENT', label: 'Recorded within the last week' };
  return { freshness: 'RECORDED_STALE', label: 'Recorded over a week ago — may no longer describe now' };
}

/* ---------------------------------------------- universe summary */
export interface StarUniverseSummary {
  /** Measured count of resolved states handed in. */
  totalRecordedStars: number;
  byMeaning: Record<MeaningStarMeaning, number>;
  byPriority: Record<MeaningStarPriority | 'UNKNOWN', number>;
  byFoundBy: Partial<Record<MeaningStarFoundBy | 'UNKNOWN', number>>;
  /** Stars whose winning event carries a sourced recorded amount. */
  withRecordedAmount: number;
  note: string;
}

/** Counts are measured ONLY from the states handed in — an empty
 *  hand-in summarises as an empty recorded universe on this
 *  surface, never as a claim about the whole world. */
export function summarizeStarUniverse(
  states: readonly MeaningStarState[],
): StarUniverseSummary {
  const byMeaning = Object.fromEntries(
    MEANING_STAR_COLOURS.map((c) => [c.meaning, 0]),
  ) as Record<MeaningStarMeaning, number>;
  const byPriority = Object.fromEntries(
    [...MEANING_STAR_PRIORITIES, 'UNKNOWN'].map((p) => [p, 0]),
  ) as Record<MeaningStarPriority | 'UNKNOWN', number>;
  const byFoundBy: StarUniverseSummary['byFoundBy'] = {};
  let withRecordedAmount = 0;
  for (const s of states) {
    byMeaning[s.meaning] += 1;
    byPriority[s.priority] += 1;
    byFoundBy[s.foundBy] = (byFoundBy[s.foundBy] ?? 0) + 1;
    if (s.recordedAmount) withRecordedAmount += 1;
  }
  return {
    totalRecordedStars: states.length, byMeaning, byPriority, byFoundBy,
    withRecordedAmount,
    note: 'Measured from recorded stars on this surface only. '
      + 'Red = CONFIRMED + ACTIVE alerts only; green = sourced recorded '
      + 'earnings/success only; neutral/UNKNOWN = nothing recorded yet.',
  };
}

/** Measured visible/hidden per density over the same states. */
export function densityCounts(states: readonly MeaningStarState[]): {
  density: MeaningStarDensity; visible: number; hidden: number;
  showConstellations: boolean; state: 'RECORDED' | 'PLANNED';
}[] {
  return MEANING_STAR_DENSITIES.map((d) => {
    const view = applyMeaningStarDensity(states, d.id);
    return {
      density: d.id, visible: view.visible.length,
      hidden: states.length - view.visible.length,
      showConstellations: view.showConstellations, state: view.state,
    };
  });
}

/* ------------------------------------- recorded constellations */

/** Honesty label for the constellation "hub": the hub is POSITIONAL
 *  — simply the first recorded member of the group, used as the
 *  layout anchor lines are drawn from. It is NOT a leader, centre,
 *  strongest member, or measured centrality; no such measurement
 *  exists in the recorded data. Every surface that renders a hub
 *  (lines, "hub -> members" lists, quest copy) carries this label
 *  so position is never read as importance. */
export const POSITIONAL_HUB_LABEL =
  'Hub is positional only — the first recorded member, used as the layout anchor. Not a leader, centre, or measured centrality.';

export interface RecordedStarGroup {
  id: string;
  label: string;
  relation: string;
  /** Provenance of the grouping, from the recorded store. Required. */
  provenance: string;
  /** Star ids from recorded records; first is the hub — POSITIONAL
   *  layout anchor only (see POSITIONAL_HUB_LABEL), never a leader. */
  starIds: string[];
}

/** Build RECORDED constellations only from provenance-carrying
 *  recorded groups with a hub + >=2 distinct members. Groups that
 *  fail are reported, never drawn and never padded with invented
 *  members. */
export function recordedConstellationsFromGroups(
  groups: readonly RecordedStarGroup[],
): { constellations: MeaningStarConstellation[]; rejected: { id: string; violations: string[] }[] } {
  const constellations: MeaningStarConstellation[] = [];
  const rejected: { id: string; violations: string[] }[] = [];
  for (const g of groups) {
    const unique = [...new Set(g.starIds.filter((s) => s.trim()))];
    const c: MeaningStarConstellation = {
      id: g.id, label: g.label,
      hubStarId: unique[0] ?? '', memberStarIds: unique.slice(1),
      relation: g.relation, provenance: g.provenance, state: 'RECORDED',
    };
    const v = constellationViolations(c);
    if (unique.length < 3) v.push('needs-hub-plus-two-recorded-members');
    if (v.length === 0 && constellationDrawState(c) === 'DRAW_RECORDED') {
      constellations.push(c);
    } else {
      rejected.push({ id: g.id || 'UNKNOWN', violations: [...new Set(v)] });
    }
  }
  return { constellations, rejected };
}

/** Resolve constellation members against recorded states; members
 *  with no recorded state read UNKNOWN (listed, never invented). */
export function constellationMembersResolved(
  c: MeaningStarConstellation, states: readonly MeaningStarState[],
): { hub: MeaningStarState | null; members: MeaningStarState[]; unknownStarIds: string[] } {
  const byId = new Map(states.map((s) => [s.starId, s]));
  const unknownStarIds: string[] = [];
  const hub = byId.get(c.hubStarId) ?? null;
  if (!hub) unknownStarIds.push(c.hubStarId);
  const members: MeaningStarState[] = [];
  for (const id of c.memberStarIds) {
    const s = byId.get(id);
    if (s) members.push(s); else unknownStarIds.push(id);
  }
  return { hub, members, unknownStarIds };
}

/* --------------------------------------- STAR compound filtering */
export interface StarQuery {
  understood: boolean;
  filter: MeaningStarFilter;
  /** Minimum qualitative priority, or null for any. */
  minPriority: MeaningStarPriority | null;
  foundBy: MeaningStarFoundBy | null;
  label: string;
  reply: string;
}

const PRIORITY_WORDS: Record<string, MeaningStarPriority> = {
  watching: 'WATCHING', noted: 'NOTED',
  action: 'ACTION_SUGGESTED', suggested: 'ACTION_SUGGESTED',
  attention: 'ATTENTION', high: 'HIGH_PRIORITY', urgent: 'HIGH_PRIORITY',
  priority: 'HIGH_PRIORITY',
};

/** Parse e.g. "show only red high priority stars", "purple stars
 *  found by JUDAH", "STAR's green stars". Deterministic and local;
 *  an ununderstood command changes nothing. */
export function parseStarQuery(text: string): StarQuery {
  const base = parseMeaningStarFilterCommand(text);
  const words = text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
  const upper = text.toUpperCase();
  let foundBy: MeaningStarFoundBy | null = null;
  for (const name of MEANING_STAR_FOUND_BY) {
    if (name === 'UNASSIGNED') {
      if (words.includes('unassigned')) foundBy = name;
    } else if (new RegExp(`\\b${name}\\b`).test(upper)) {
      // "STAR" the assistant vs STAR found-by: only count it when
      // the command says found-by / possessive, so "STAR show only
      // green stars" stays a colour filter.
      if (name !== 'STAR' || /\bfound by star\b/i.test(text) || /\bstar's\b/i.test(text)) {
        foundBy = name;
      }
    }
  }
  let minPriority: MeaningStarPriority | null = null;
  // 'attention'/'watching' double as colour words; only treat them
  // as priority when a different colour filter already matched.
  for (const w of words) {
    const p = PRIORITY_WORDS[w];
    if (!p) continue;
    if ((w === 'attention' && base.filter === 'attention')
      || (w === 'watching' && base.filter === 'watching')) continue;
    if (!minPriority
      || MEANING_STAR_PRIORITIES.indexOf(p) > MEANING_STAR_PRIORITIES.indexOf(minPriority)) {
      minPriority = p;
    }
  }
  const understood = base.understood || foundBy !== null || minPriority !== null;
  if (!understood) {
    return {
      understood: false, filter: 'all', minPriority: null, foundBy: null,
      label: 'All stars',
      reply: 'I did not understand that star filter — try "show only red high priority stars" or "purple stars found by JUDAH". Filter unchanged.',
    };
  }
  const parts = [
    base.filter === 'all' ? 'all colours' : meaningStarColour(base.filter).label,
    minPriority ? `priority ${minPriority} or above` : null,
    foundBy ? `found by ${foundBy}` : null,
  ].filter(Boolean) as string[];
  return {
    understood: true, filter: base.filter, minPriority, foundBy,
    label: parts.join(' · '),
    reply: `Showing stars matching: ${parts.join(' · ')}. `
      + 'A colour appears only from a recorded, provenance-carrying event; '
      + 'red is CONFIRMED + ACTIVE only, green is sourced recorded earnings/success only.',
  };
}

export function applyStarQuery<T extends MeaningStarState>(
  states: readonly T[], query: StarQuery,
): T[] {
  if (!query.understood) return [...states];
  return states.filter((s) =>
    (query.filter === 'all' || s.meaning === query.filter)
    && (!query.minPriority || (s.priority !== 'UNKNOWN'
      && MEANING_STAR_PRIORITIES.indexOf(s.priority)
        >= MEANING_STAR_PRIORITIES.indexOf(query.minPriority)))
    && (!query.foundBy || s.foundBy === query.foundBy));
}

/* ------------------------------------------- Globe X depth polish */
export interface GlobeXLayerReadiness {
  id: GlobeXLayerId;
  label: string;
  state: GlobeXState;
  flatMapPins: 'recorded-only' | 'never' | 'panel-only';
  /** Measured recorded count handed in by the caller; null = UNKNOWN. */
  recordedCount: number | null;
  readiness: 'RECORDED_ROWS' | 'RECORDED_EMPTY' | 'UNKNOWN' | 'NOT_CONNECTED' | 'PLANNED';
  line: string;
}

/** Layer readiness from measured counts only. A layer with no
 *  measured count reads UNKNOWN (never zero, never LIVE); a
 *  NOT_CONNECTED layer stays NOT_CONNECTED even if a count is
 *  handed in, because no provider measured it. */
export function globeXLayerReadiness(
  recordedCounts: Partial<Record<GlobeXLayerId, number | null>>,
): GlobeXLayerReadiness[] {
  return GLOBEX_LAYERS.map((l) => {
    const raw = recordedCounts[l.id];
    const recordedCount = typeof raw === 'number' && Number.isFinite(raw) && raw >= 0
      ? Math.floor(raw) : null;
    let readiness: GlobeXLayerReadiness['readiness'];
    let line: string;
    if (l.state === 'NOT_CONNECTED') {
      readiness = 'NOT_CONNECTED';
      line = `${l.label}: NOT_CONNECTED — ${l.source}. No pins, no count claimed.`;
    } else if (recordedCount === null) {
      readiness = 'UNKNOWN';
      line = `${l.label}: ${l.state} — recorded count UNKNOWN (unmeasured is never zero). ${l.source}.`;
    } else if (recordedCount === 0) {
      readiness = 'RECORDED_EMPTY';
      line = `${l.label}: measured 0 recorded rows on this surface — honest empty, nothing invented to fill it.`;
    } else {
      readiness = 'RECORDED_ROWS';
      line = `${l.label}: ${recordedCount} recorded row(s) measured on this surface. ${l.source}.`;
    }
    if (l.flatMapPins === 'never') {
      line += ' Flat-map pins: never (D6 sphere-only).';
    }
    return {
      id: l.id, label: l.label, state: l.state,
      flatMapPins: l.flatMapPins, recordedCount, readiness, line,
    };
  });
}

/** Which layers/actions serve each operating verb — contract
 *  coverage only; serving a verb never claims the layer is LIVE. */
export function globeXVerbCoverage(): {
  verb: GlobeXVerbId; label: string; state: GlobeXState;
  actionIds: string[]; note: string;
}[] {
  return GLOBEX_VERBS.map((v) => ({
    verb: v.id, label: v.label, state: v.state,
    // Contract actions + slice commands (Monitor/Investigate/Save/
    // Alert) — omitting the latter falsely reported Monitor unwired.
    actionIds: [
      ...GLOBEX_COMMAND_ACTIONS.filter((a) => a.verb === v.id).map((a) => a.id),
      ...GLOBEX_SLICE_COMMANDS.filter((a) => a.verb === v.id).map((a) => a.id),
    ],
    note: v.evidence,
  }));
}

/** Mode + layer availability: a NOT_CONNECTED mode or layer stays
 *  NOT_CONNECTED in combination; SIMULATION modes stay labelled. */
export function globeXModeLayerAvailability(
  modeId: GlobeXModeId, layerId: GlobeXLayerId,
): { available: boolean; state: GlobeXState; line: string } {
  const mode = GLOBEX_MODES.find((m) => m.id === modeId);
  const layer = GLOBEX_LAYERS.find((l) => l.id === layerId);
  if (!mode || !layer) {
    return { available: false, state: 'UNKNOWN', line: 'UNKNOWN mode or layer — nothing claimed.' };
  }
  if (mode.state === 'NOT_CONNECTED' || layer.state === 'NOT_CONNECTED') {
    return {
      available: false, state: 'NOT_CONNECTED',
      line: `${mode.label} + ${layer.label}: NOT_CONNECTED — no provider, no pins, never simulated-as-live.`,
    };
  }
  if (mode.state === 'SIMULATION') {
    return {
      available: true, state: 'SIMULATION',
      line: `${mode.label} + ${layer.label}: SIMULATION presentation over recorded state; labelled, prepares/signs nothing.`,
    };
  }
  return {
    available: true, state: layer.state,
    line: `${mode.label} + ${layer.label}: ${layer.state} — ${layer.source}.`,
  };
}

/** Order recorded stars for display: qualitative priority first
 *  (HIGH_PRIORITY .. WATCHING, UNKNOWN last), then newest recorded
 *  timestamp. No numeric score is computed or exposed; ties keep
 *  input order. Unparseable timestamps sort last, never as epoch. */
export function sortRecordedStars<T extends MeaningStarState>(
  states: readonly T[],
): T[] {
  const rank = (s: T) => s.priority === 'UNKNOWN'
    ? -1 : MEANING_STAR_PRIORITIES.indexOf(s.priority);
  const when = (s: T) => { const t = Date.parse(s.timestamp);
    return Number.isFinite(t) ? t : null; };
  return states.map((s, i) => ({ s, i })).sort((a, b) =>
    rank(b.s) - rank(a.s)
    || ((when(b.s) ?? -Infinity) - (when(a.s) ?? -Infinity))
    || a.i - b.i).map((x) => x.s);
}

/** One explicit star-view resolution so a stale STAR compound
 *  query can never silently override a colour tap (the UI bug this
 *  fixes): query applies only while active; choosing a colour
 *  clears it. Returns visible states + an honest label. */
export function resolveStarView<T extends MeaningStarState>(args: {
  states: readonly T[]; density: MeaningStarDensity;
  filter: MeaningStarFilter; query: StarQuery | null;
}): { visible: T[]; hiddenByDensity: number; label: string } {
  const d = applyMeaningStarDensity(args.states, args.density);
  const colour = applyMeaningStarFilter(d.visible, args.filter);
  const visible = sortRecordedStars(
    args.query?.understood ? applyStarQuery(colour, args.query) : colour);
  return { visible, hiddenByDensity: args.states.length - d.visible.length,
    label: args.query?.understood ? `STAR query: ${args.query.label}`
      : `Colour filter: ${args.filter}` };
}

/** Depth contract integrity for tests + sibling tracks. */
export function meaningStarsDepthViolations(): string[] {
  const v: string[] = [];
  const empty = summarizeStarUniverse([]);
  if (empty.totalRecordedStars !== 0) v.push('empty-universe-not-empty');
  if (Object.values(empty.byMeaning).some((n) => n !== 0)) v.push('empty-universe-invented-colour');
  if (starFreshness('UNKNOWN', new Date()).freshness !== 'UNKNOWN') v.push('freshness-unknown-not-unknown');
  if (parseStarQuery('make it sparkle sideways').understood) v.push('gibberish-understood');
  if (parseStarQuery('show only red high priority stars').filter !== 'alert') v.push('red-query-not-alert');
  const readiness = globeXLayerReadiness({});
  if (readiness.some((r) => r.readiness === 'RECORDED_ROWS')) v.push('readiness-invented-rows');
  if (readiness.some((r) => (r.state as string) === 'LIVE')) v.push('readiness-self-declared-live');
  const crypto = readiness.find((r) => r.id === 'crypto');
  if (crypto?.flatMapPins !== 'never') v.push('crypto-pins-not-never');
  const cov = globeXVerbCoverage();
  if (cov.some((c) => c.actionIds.length === 0)) v.push('verb-uncovered');
  if (!cov.find((c) => c.verb === 'monitor')?.actionIds.includes('cmd-monitor')) v.push('monitor-unwired');
  const bad = recordedConstellationsFromGroups([{
    id: 'x', label: 'x', relation: 'r', provenance: '', starIds: ['a', 'b'],
  }]);
  if (bad.constellations.length !== 0) v.push('unprovenanced-constellation-recorded');
  return v;
}

export const MEANING_STARS_DEPTH_LAW =
  'Depth counts only recorded stars handed in; freshness is qualitative; constellations are RECORDED only from provenance-carrying recorded groups; STAR compound filters manufacture no colour — red CONFIRMED + ACTIVE only, green sourced recorded only, UNKNOWN never zero, no score, execution DISABLED.' as const;

/* --------------------------------- constellation relationships */
/** Relationship depth over RECORDED constellations only (Lane
 *  W2-5). EXAMPLE_STRUCTURE / PLANNED shapes never contribute a
 *  relationship line, an overlap or a membership — shape is not
 *  evidence. Members with no recorded state read UNKNOWN and are
 *  listed, never invented; a shared member is a recorded overlap,
 *  not a score, and no colour is manufactured by relating. */
export interface ConstellationOverlap {
  aId: string; bId: string;
  /** Star ids recorded in both constellations (hub or member). */
  sharedStarIds: string[];
  line: string;
}

export interface StarMembership {
  starId: string;
  constellationIds: string[];
  asHub: string[];
  line: string;
}

function recordedOnly(
  constellations: readonly MeaningStarConstellation[],
): MeaningStarConstellation[] {
  return constellations.filter((c) => c.state === 'RECORDED'
    && constellationViolations(c).length === 0
    && constellationDrawState(c) === 'DRAW_RECORDED');
}

export function constellationOverlaps(
  constellations: readonly MeaningStarConstellation[],
): ConstellationOverlap[] {
  const recorded = recordedOnly(constellations);
  const out: ConstellationOverlap[] = [];
  for (let i = 0; i < recorded.length; i += 1) {
    for (let j = i + 1; j < recorded.length; j += 1) {
      const a = recorded[i];
      const b = recorded[j];
      const aIds = new Set([a.hubStarId, ...a.memberStarIds]);
      const shared = [b.hubStarId, ...b.memberStarIds]
        .filter((id) => aIds.has(id));
      if (shared.length === 0) continue;
      out.push({
        aId: a.id, bId: b.id, sharedStarIds: [...new Set(shared)],
        line: `${a.label} and ${b.label} share recorded star(s): ${[...new Set(shared)].join(', ')} — recorded overlap only, no combined meaning or colour inferred.`,
      });
    }
  }
  return out;
}

export function starMemberships(
  constellations: readonly MeaningStarConstellation[],
): StarMembership[] {
  const byStar = new Map<string, { all: string[]; hub: string[] }>();
  for (const c of recordedOnly(constellations)) {
    const hub = byStar.get(c.hubStarId) ?? { all: [], hub: [] };
    hub.all.push(c.id); hub.hub.push(c.id);
    byStar.set(c.hubStarId, hub);
    for (const m of c.memberStarIds) {
      const entry = byStar.get(m) ?? { all: [], hub: [] };
      entry.all.push(c.id);
      byStar.set(m, entry);
    }
  }
  return [...byStar.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([starId, e]) => ({
      starId,
      constellationIds: e.all,
      asHub: e.hub,
      line: e.all.length === 1
        ? `${starId}: recorded in 1 constellation${e.hub.length ? ' (as positional hub — first recorded member, layout anchor only, not a leader)' : ''} — membership is recorded grouping, not importance.`
        : `${starId}: recorded in ${e.all.length} constellations${e.hub.length ? `, positional hub of ${e.hub.length} (first recorded member, layout anchor only, not a leader)` : ''} — membership is recorded grouping, not importance.`,
    }));
}

/** Relationship lines for one star: each recorded constellation
 *  it belongs to, the relation, provenance, and member meanings
 *  as recorded (UNKNOWN members named). No recorded membership
 *  reads NO_DATA — never a suggested constellation. */
export function starRelationshipLines(
  starId: string,
  constellations: readonly MeaningStarConstellation[],
  states: readonly MeaningStarState[],
): { lines: string[]; state: 'RECORDED' | 'NO_DATA' } {
  const mine = recordedOnly(constellations).filter(
    (c) => c.hubStarId === starId || c.memberStarIds.includes(starId),
  );
  if (mine.length === 0) {
    return {
      state: 'NO_DATA',
      lines: [`${starId}: no recorded constellation membership — NO_DATA, no relationship suggested.`],
    };
  }
  const byId = new Map(states.map((s) => [s.starId, s]));
  const lines = mine.map((c) => {
    const role = c.hubStarId === starId ? 'positional hub (first recorded member, layout anchor only — not a leader, centre, or stronger star)' : 'member';
    const others = [c.hubStarId, ...c.memberStarIds]
      .filter((id) => id !== starId)
      .map((id) => {
        const s = byId.get(id);
        return s ? `${id} (${s.meaning})` : `${id} (UNKNOWN — no recorded state)`;
      });
    return `${c.label}: ${starId} is ${role}; relation ${c.relation}; with ${others.join(', ')}. Provenance: ${c.provenance}`;
  });
  return { lines, state: 'RECORDED' };
}

/** Freshness + history display line for one star: winning-event
 *  freshness, recorded event count (null = UNKNOWN history, never
 *  zero), rejected events named with codes. Display honesty only;
 *  an old winning event never recolours the star. */
export function starHistoryDisplayLine(
  state: MeaningStarState,
  events: readonly MeaningStarEvent[],
  now: Date,
): { line: string; freshness: StarFreshness } {
  const history = starEventHistory(state.starId, events);
  const fresh = starFreshness(state.timestamp, now);
  const count = history.recordedEventCount === null
    ? 'recorded history UNKNOWN (nothing handed in — never claimed zero)'
    : `${history.recordedEventCount} valid recorded event(s)`;
  const rejected = history.rejected.length > 0
    ? ` · ${history.rejected.length} rejected event(s) reported, never merged: ${history.rejected.map((r) => `${r.id} [${r.violations.join(', ')}]`).join('; ')}`
    : '';
  return {
    freshness: fresh.freshness,
    line: `${state.starId}: ${state.meaning} · ${fresh.label} · ${count}${rejected}. Colour stands only from its recorded provenance-carrying event.`,
  };
}

/** Relationship-depth integrity for tests + sibling tracks. */
export function meaningStarsRelationshipViolations(): string[] {
  const v: string[] = [];
  const example = [{
    id: 'ex', label: 'Example', hubStarId: 'a',
    memberStarIds: ['b', 'c'], relation: 'r',
    provenance: 'EXAMPLE_STRUCTURE — shape only',
    state: 'EXAMPLE_STRUCTURE' as const,
  }];
  if (constellationOverlaps(example).length !== 0) v.push('example-overlap-recorded');
  if (starMemberships(example).length !== 0) v.push('example-membership-recorded');
  if (starRelationshipLines('a', example, []).state !== 'NO_DATA') {
    v.push('example-relationship-recorded');
  }
  const now = new Date('2026-12-14T12:00:00Z');
  const neutral = {
    starId: 's', meaning: 'neutral' as const, fill: '', rim: '',
    twinkle: 'slow' as const, twinkleClass: '', priority: 'UNKNOWN' as const,
    status: 'UNKNOWN', category: 'UNKNOWN', foundBy: 'UNKNOWN' as const,
    source: 'UNKNOWN', timestamp: 'UNKNOWN',
    recordedAmount: null, eventId: null,
  };
  const display = starHistoryDisplayLine(neutral, [], now);
  if (!display.line.includes('UNKNOWN')) v.push('empty-history-not-unknown');
  if (display.freshness !== 'UNKNOWN') v.push('unknown-timestamp-fresh');
  return v;
}

/* -------------------------------- recorded relationship graph */
/** Direct star-to-star relationship depth (Lane 24, 2026-12-15).
 *  Edges exist ONLY as hub↔member pairs inside RECORDED,
 *  provenance-carrying constellations (recordedOnly gate above):
 *  EXAMPLE_STRUCTURE / PLANNED shapes contribute no edge, no
 *  neighbour, no connected/isolated claim. An edge carries the
 *  recorded relation + provenance verbatim; endpoint meanings are
 *  read from recorded states handed in, UNKNOWN when no recorded
 *  state exists — never inferred from the relationship. Degree is
 *  a measured count of recorded edges, not importance, strength
 *  or a score; layout distance still means nothing. */
export interface RecordedRelationshipEdge {
  constellationId: string;
  constellationLabel: string;
  relation: string;
  provenance: string;
  hubStarId: string;
  memberStarId: string;
  hubMeaning: MeaningStarMeaning | 'UNKNOWN';
  memberMeaning: MeaningStarMeaning | 'UNKNOWN';
  line: string;
}

export function recordedRelationshipEdges(
  constellations: readonly MeaningStarConstellation[],
  states: readonly MeaningStarState[] = [],
): RecordedRelationshipEdge[] {
  const byId = new Map(states.map((s) => [s.starId, s]));
  const seen = new Set<string>();
  const edges: RecordedRelationshipEdge[] = [];
  for (const c of recordedOnly(constellations)) {
    for (const memberStarId of c.memberStarIds) {
      if (memberStarId === c.hubStarId) continue;
      const key = `${c.id}|${c.hubStarId}|${memberStarId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const hubMeaning = byId.get(c.hubStarId)?.meaning ?? 'UNKNOWN';
      const memberMeaning = byId.get(memberStarId)?.meaning ?? 'UNKNOWN';
      edges.push({
        constellationId: c.id,
        constellationLabel: c.label,
        relation: c.relation,
        provenance: c.provenance,
        hubStarId: c.hubStarId,
        memberStarId,
        hubMeaning,
        memberMeaning,
        line: `${c.hubStarId} (${hubMeaning}) — ${memberStarId} (${memberMeaning}): `
          + `recorded relation ${c.relation} in ${c.label}. Provenance: ${c.provenance}`,
      });
    }
  }
  return edges.sort((a, b) =>
    a.constellationId.localeCompare(b.constellationId)
    || a.memberStarId.localeCompare(b.memberStarId));
}

export interface StarNeighbour {
  starId: string;
  /** Recorded constellations this neighbour is recorded through. */
  viaConstellationIds: string[];
  relations: string[];
  line: string;
}

/** Recorded neighbours of one star: direct recorded edges only.
 *  No recorded edge reads NO_DATA — no neighbour is suggested by
 *  colour, category, proximity on the map or anything else. */
export function starNeighbours(
  starId: string,
  constellations: readonly MeaningStarConstellation[],
): { neighbours: StarNeighbour[]; state: 'RECORDED' | 'NO_DATA' } {
  const byNeighbour = new Map<string, { via: string[]; relations: string[] }>();
  for (const e of recordedRelationshipEdges(constellations)) {
    const other = e.hubStarId === starId ? e.memberStarId
      : e.memberStarId === starId ? e.hubStarId : null;
    if (!other) continue;
    const entry = byNeighbour.get(other) ?? { via: [], relations: [] };
    if (!entry.via.includes(e.constellationId)) entry.via.push(e.constellationId);
    if (!entry.relations.includes(e.relation)) entry.relations.push(e.relation);
    byNeighbour.set(other, entry);
  }
  const neighbours = [...byNeighbour.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, e]) => ({
      starId: id,
      viaConstellationIds: e.via,
      relations: e.relations,
      line: `${id}: recorded neighbour of ${starId} via ${e.via.join(', ')} `
        + `(relation ${e.relations.join(', ')}) — recorded grouping only, `
        + 'no strength or importance inferred.',
    }));
  return { neighbours, state: neighbours.length ? 'RECORDED' : 'NO_DATA' };
}

export interface StarRelationshipGraph {
  state: 'RECORDED' | 'NO_DATA';
  edges: RecordedRelationshipEdge[];
  /** Recorded stars with at least one recorded edge. */
  connectedStarIds: string[];
  /** Recorded stars handed in with no recorded edge. Isolated is
   *  a recorded fact about grouping, never a judgement. */
  isolatedStarIds: string[];
  hubStarIds: string[];
  /** Measured recorded-edge count per connected star. A count of
   *  recorded groupings — never a score or ranking. */
  recordedDegree: { starId: string; edges: number }[];
  line: string;
}

export function starRelationshipGraph(
  constellations: readonly MeaningStarConstellation[],
  states: readonly MeaningStarState[] = [],
): StarRelationshipGraph {
  const edges = recordedRelationshipEdges(constellations, states);
  const degree = new Map<string, number>();
  for (const e of edges) {
    degree.set(e.hubStarId, (degree.get(e.hubStarId) ?? 0) + 1);
    degree.set(e.memberStarId, (degree.get(e.memberStarId) ?? 0) + 1);
  }
  const connectedStarIds = [...degree.keys()].sort();
  const connected = new Set(connectedStarIds);
  const isolatedStarIds = states.map((s) => s.starId)
    .filter((id) => !connected.has(id)).sort();
  const hubStarIds = [...new Set(edges.map((e) => e.hubStarId))].sort();
  const recordedDegree = connectedStarIds.map((starId) => ({
    starId, edges: degree.get(starId) ?? 0,
  }));
  return {
    state: edges.length ? 'RECORDED' : 'NO_DATA',
    edges,
    connectedStarIds,
    isolatedStarIds,
    hubStarIds,
    recordedDegree,
    line: edges.length
      ? `${edges.length} recorded relationship edge(s) joining `
        + `${connectedStarIds.length} recorded star(s) across `
        + `${hubStarIds.length} recorded hub(s); ${isolatedStarIds.length} `
        + 'recorded star(s) isolated (no recorded grouping — never '
        + 'padded into one). Edge counts are measured recorded '
        + 'groupings, not importance or strength.'
      : 'NO_DATA — no recorded relationship edges; no grouping is '
        + 'suggested or invented to connect the sky.',
  };
}

/** Graph-depth integrity: example shapes contribute nothing, a
 *  recorded hub+2 group yields exactly its recorded edges, and an
 *  unrecorded endpoint reads UNKNOWN. */
export function meaningStarsGraphViolations(): string[] {
  const v: string[] = [];
  const example = [{
    id: 'ex', label: 'Example', hubStarId: 'a',
    memberStarIds: ['b', 'c'], relation: 'r',
    provenance: 'EXAMPLE_STRUCTURE — shape only',
    state: 'EXAMPLE_STRUCTURE' as const,
  }];
  if (recordedRelationshipEdges(example).length !== 0) v.push('example-edge-recorded');
  if (starNeighbours('a', example).state !== 'NO_DATA') v.push('example-neighbour-recorded');
  if (starRelationshipGraph(example).state !== 'NO_DATA') v.push('example-graph-recorded');
  const recorded = [{
    id: 'rec', label: 'Recorded group', hubStarId: 'a',
    memberStarIds: ['b', 'c'], relation: 'recorded-relation',
    provenance: 'recorded store on this device; grouping by recorded field only',
    state: 'RECORDED' as const,
  }];
  const edges = recordedRelationshipEdges(recorded);
  if (edges.length !== 2) v.push('recorded-edges-miscounted');
  if (edges.some((e) => e.hubMeaning !== 'UNKNOWN'
    || e.memberMeaning !== 'UNKNOWN')) v.push('unrecorded-endpoint-not-unknown');
  const graph = starRelationshipGraph(recorded);
  if (graph.connectedStarIds.join(',') !== 'a,b,c') v.push('graph-connected-wrong');
  if (graph.recordedDegree.find((d) => d.starId === 'a')?.edges !== 2) {
    v.push('graph-degree-wrong');
  }
  if (starNeighbours('b', recorded).neighbours[0]?.starId !== 'a') {
    v.push('neighbour-wrong');
  }
  return v;
}
