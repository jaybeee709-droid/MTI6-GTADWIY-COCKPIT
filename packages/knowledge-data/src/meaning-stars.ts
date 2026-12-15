/**
 * Intelligent Meaning Stars — shared contract (Daniel, 2026-12-13).
 *
 * Every star on a globe is a meaning-bearing signal, not decoration:
 * it starts neutral (white core, electric-blue rim) and shifts colour
 * and twinkle ONLY when a recorded, provenance-carrying event says so.
 * No event, no shift — a star with nothing recorded stays neutral and
 * its unknown fields read UNKNOWN (never zero, never green, never a
 * 0–100 score). This module is DATA + TYPES + VALIDATORS ONLY: no
 * React, no React Native, no DOM, no fetch, no telemetry. Web and
 * Expo mobile/tablet consume the same contract; neither copies it.
 *
 * Honesty law (never-fake-work rule):
 *  - Colour is meaning, and meaning needs evidence: every non-neutral
 *    star state derives from a MeaningStarEvent that carries a
 *    recorded source, timestamp, category, qualitative priority and
 *    a found-by assignment (canonical Tribe principal, STAR — he/him,
 *    above the principals — or UNASSIGNED). Angels are a separate
 *    registry and are never a found-by value.
 *  - Red is reserved for CONFIRMED + ACTIVE alert/risk only. An
 *    unconfirmed or inactive risk reads orange (attention), never red.
 *  - Green means earnings/yield/success from a sourced recorded
 *    amount or recorded success event — absence is never green, and
 *    no yield/earnings figure may ride on an event without a sourced
 *    recorded amount (amount + unit + source). No APY is ever
 *    synthesised here; financial execution stays DISABLED (bots
 *    prepare to PREPARED, Daniel approves and signs in his wallet).
 *  - Priority is qualitative (WATCHING / NOTED / ACTION_SUGGESTED /
 *    ATTENTION / HIGH_PRIORITY). There is no numeric score.
 *  - Counts recorded elsewhere are preserved, never collapsed
 *    (Crypto World: 58 screens, 53/58 reported live + 2 structured,
 *    modes on 31, bots present 58/58).
 */
import { TRIBE_PRINCIPALS } from './worlds-data';

/** Canonical found-by values: STAR, the 12 Tribe principals, or
 *  UNASSIGNED. Functional labels (Research, Yield…) are assignment
 *  roles, never bot names, and are rejected by the validator. */
export type MeaningStarFoundBy =
  | 'STAR'
  | 'JUDAH' | 'REUBEN' | 'GAD' | 'ASHER' | 'NAPHTALI' | 'MANASSEH'
  | 'SIMEON' | 'LEVI' | 'ISSACHAR' | 'ZEBULUN' | 'JOSEPH' | 'BENJAMIN'
  | 'UNASSIGNED';

export const MEANING_STAR_FOUND_BY: MeaningStarFoundBy[] = [
  'STAR',
  ...(TRIBE_PRINCIPALS.map((p) => p.displayName) as MeaningStarFoundBy[]),
  'UNASSIGNED',
];

/** What a star's colour means. `neutral` is the resting state every
 *  star starts in; the rest require a recorded event. */
export type MeaningStarMeaning =
  | 'neutral'        // white core / electric-blue rim — nothing recorded yet
  | 'opportunity'    // gold
  | 'earnings'       // green — earnings / yield / recorded success
  | 'infrastructure' // blue
  | 'intelligence'   // purple — intelligence / research
  | 'attention'      // orange
  | 'alert'          // red — CONFIRMED + ACTIVE only
  | 'watching';      // white — normal / watching

export interface MeaningStarColour {
  meaning: MeaningStarMeaning;
  label: string;
  /** Star fill. Neutral keeps a white core; the rim/line stays
   *  electric blue (#00B7FF live accent) in every state. */
  fill: string;
  rim: string;
  requires: string;
}

export const MEANING_STAR_COLOURS: MeaningStarColour[] = [
  { meaning: 'neutral', label: 'Neutral — nothing recorded yet', fill: '#FFFFFF', rim: '#00B7FF', requires: 'Default resting state; no event needed and none implied.' },
  { meaning: 'opportunity', label: 'Gold — opportunity', fill: '#D9A441', rim: '#00B7FF', requires: 'Recorded opportunity event with provenance (pipeline caps at PREPARED; never EXECUTED).' },
  { meaning: 'earnings', label: 'Green — earnings / yield / success', fill: '#32D74B', rim: '#00B7FF', requires: 'Sourced recorded amount or recorded success event; absence is never green.' },
  { meaning: 'infrastructure', label: 'Blue — infrastructure', fill: '#00B7FF', rim: '#00B7FF', requires: 'Recorded infrastructure state event with provenance.' },
  { meaning: 'intelligence', label: 'Purple — intelligence / research', fill: '#8B5CFF', rim: '#00B7FF', requires: 'Recorded research/practice/intelligence event (violet = STAR/AI/bot work).' },
  { meaning: 'attention', label: 'Orange — attention', fill: '#FF9500', rim: '#00B7FF', requires: 'Recorded attention event: NO_DATA, NOT_CONNECTED, gated, or unconfirmed risk.' },
  { meaning: 'alert', label: 'Red — alert / risk', fill: '#FF3B30', rim: '#00B7FF', requires: 'CONFIRMED + ACTIVE alert/risk event only; anything less is orange.' },
  { meaning: 'watching', label: 'White — normal / watching', fill: '#FFFFFF', rim: '#00B7FF', requires: 'Recorded normal/watching state (e.g. a recorded visit with nothing further found).' },
];

export const meaningStarColour = (m: MeaningStarMeaning): MeaningStarColour =>
  MEANING_STAR_COLOURS.find((c) => c.meaning === m) ?? MEANING_STAR_COLOURS[0];

/** How a star twinkles. Behaviour is meaning too, and like colour it
 *  is driven only by recorded state; reduced-motion renders static. */
export type MeaningStarTwinkle =
  | 'slow'          // healthy / resting
  | 'double'        // minor update
  | 'pulsing-glow'  // action suggested
  | 'rapid-pulse'   // attention
  | 'beacon';       // high priority

export interface MeaningStarTwinkleSpec {
  twinkle: MeaningStarTwinkle;
  label: string;
  /** CSS animation class a surface applies (web + mobile share the
   *  name; each platform defines the keyframes + reduced-motion). */
  className: string;
  meaning: string;
}

export const MEANING_STAR_TWINKLES: MeaningStarTwinkleSpec[] = [
  { twinkle: 'slow', label: 'Slow twinkle', className: 'mstar-twinkle-slow', meaning: 'Healthy / resting — nothing needs Daniel.' },
  { twinkle: 'double', label: 'Double twinkle', className: 'mstar-twinkle-double', meaning: 'Minor update recorded since last look.' },
  { twinkle: 'pulsing-glow', label: 'Pulsing glow', className: 'mstar-twinkle-glow', meaning: 'Action suggested — a recorded next step waits for Daniel.' },
  { twinkle: 'rapid-pulse', label: 'Rapid pulse', className: 'mstar-twinkle-rapid', meaning: 'Attention — recorded gap, gate or unconfirmed risk.' },
  { twinkle: 'beacon', label: 'Beacon', className: 'mstar-twinkle-beacon', meaning: 'High priority — confirmed, active, and waiting on Daniel.' },
];

export const meaningStarTwinkleClass = (t: MeaningStarTwinkle): string =>
  MEANING_STAR_TWINKLES.find((s) => s.twinkle === t)?.className ?? 'mstar-twinkle-slow';

/** Qualitative priority only — never a 0–100 score. */
export type MeaningStarPriority =
  | 'WATCHING' | 'NOTED' | 'ACTION_SUGGESTED' | 'ATTENTION' | 'HIGH_PRIORITY';

export const MEANING_STAR_PRIORITIES: MeaningStarPriority[] = [
  'WATCHING', 'NOTED', 'ACTION_SUGGESTED', 'ATTENTION', 'HIGH_PRIORITY',
];

/** A sourced recorded amount — the ONLY way an earnings/yield figure
 *  may appear on a star. Amounts are recorded, never estimated. */
export interface MeaningStarRecordedAmount {
  amount: number;
  unit: string;       // e.g. 'USD', 'ETH' — as recorded by the source
  source: string;     // where the amount was recorded
  recordedAt: string; // ISO timestamp of the recording
}

/**
 * One recorded star event. Provenance is mandatory: source,
 * timestamp, category, qualitative priority and found-by must all be
 * present or the validator rejects the event and the star must not
 * shift. `confirmed` + `active` gate red. Earnings/yield figures may
 * only ride as a sourced `recordedAmount`; loose yield/earnings/APY
 * fields are rejected outright (see validator).
 */
export interface MeaningStarEvent {
  id: string;
  /** Star this event belongs to (workspace id, entity id, place id…). */
  starId: string;
  meaning: Exclude<MeaningStarMeaning, 'neutral'>;
  twinkle: MeaningStarTwinkle;
  priority: MeaningStarPriority;
  /** Recorded category label (e.g. workspace category, entity kind). */
  category: string;
  /** Human-readable recorded status, e.g. 'PRACTICED — 2 recorded
   *  practice outcomes'. Never a fabricated live claim. */
  status: string;
  /** Provenance: where this was recorded (store, provider, registry). */
  source: string;
  /** Provenance: ISO timestamp of the recorded event. */
  timestamp: string;
  foundBy: MeaningStarFoundBy;
  /** Red gate: both must be true for meaning 'alert'. */
  confirmed?: boolean;
  active?: boolean;
  /** Only sourced recorded amounts; omit when UNKNOWN. */
  recordedAmount?: MeaningStarRecordedAmount;
}

const FORBIDDEN_FIGURE_FIELDS = [
  'yield', 'yieldPct', 'yieldPercent', 'apy', 'apr', 'earnings',
  'earned', 'profit', 'returnPct', 'expectedReturn', 'score',
] as const;

/** Validate one event. Returns violation codes; empty = the event may
 *  shift its star. Rejects: missing provenance, non-canonical
 *  found-by, red without confirmed+active, and any loose
 *  yield/earnings/APY/score field (figures need recordedAmount). */
export function meaningStarEventViolations(event: unknown): string[] {
  const v: string[] = [];
  if (!event || typeof event !== 'object') return ['event-not-an-object'];
  const e = event as Record<string, unknown>;
  const text = (k: string) => typeof e[k] === 'string' && (e[k] as string).trim().length > 0;
  if (!text('id')) v.push('missing-id');
  if (!text('starId')) v.push('missing-star-id');
  if (!text('source')) v.push('missing-provenance-source');
  if (!text('timestamp') || Number.isNaN(Date.parse(e.timestamp as string))) {
    v.push('missing-or-invalid-provenance-timestamp');
  }
  if (!text('category')) v.push('missing-category');
  if (!text('status')) v.push('missing-status');
  if (!MEANING_STAR_PRIORITIES.includes(e.priority as MeaningStarPriority)) {
    v.push('priority-not-qualitative');
  }
  if (!MEANING_STAR_FOUND_BY.includes(e.foundBy as MeaningStarFoundBy)) {
    v.push(`found-by-not-canonical:${String(e.foundBy)}`);
  }
  const meanings = MEANING_STAR_COLOURS.map((c) => c.meaning);
  if (!meanings.includes(e.meaning as MeaningStarMeaning) || e.meaning === 'neutral') {
    v.push('meaning-not-an-event-meaning');
  }
  if (!MEANING_STAR_TWINKLES.some((t) => t.twinkle === e.twinkle)) {
    v.push('twinkle-unknown');
  }
  if (e.meaning === 'alert' && !(e.confirmed === true && e.active === true)) {
    v.push('red-without-confirmed-active');
  }
  if (e.twinkle === 'beacon' && e.priority !== 'HIGH_PRIORITY') {
    v.push('beacon-without-high-priority');
  }
  for (const f of FORBIDDEN_FIGURE_FIELDS) {
    if (f in e && e[f] !== undefined && e[f] !== null) {
      v.push(`unsourced-figure-field:${f}`);
    }
  }
  if (e.recordedAmount !== undefined) {
    const a = e.recordedAmount as Record<string, unknown> | null;
    if (!a || typeof a !== 'object'
      || typeof a.amount !== 'number' || !Number.isFinite(a.amount)
      || typeof a.unit !== 'string' || a.unit.trim().length === 0
      || typeof a.source !== 'string' || a.source.trim().length === 0
      || typeof a.recordedAt !== 'string' || Number.isNaN(Date.parse(a.recordedAt))) {
      v.push('recorded-amount-without-provenance');
    }
  }
  if (e.meaning === 'earnings' && e.recordedAmount === undefined
    && e.confirmed !== true) {
    // Green needs a sourced recorded amount, or an explicitly
    // confirmed recorded success event. Otherwise stay neutral.
    v.push('green-without-recorded-amount-or-confirmed-success');
  }
  return v;
}

export const isValidMeaningStarEvent = (event: unknown): boolean =>
  meaningStarEventViolations(event).length === 0;

/** The resolved display state of one star. With no valid event the
 *  star is neutral, slow-twinkle, and every evidence field reads
 *  UNKNOWN — the honest resting state. */
export interface MeaningStarState {
  starId: string;
  meaning: MeaningStarMeaning;
  fill: string;
  rim: string;
  twinkle: MeaningStarTwinkle;
  twinkleClass: string;
  priority: MeaningStarPriority | 'UNKNOWN';
  status: string;                 // recorded status or 'UNKNOWN'
  category: string;               // recorded category or 'UNKNOWN'
  foundBy: MeaningStarFoundBy | 'UNKNOWN';
  source: string;                 // provenance or 'UNKNOWN'
  timestamp: string;              // provenance or 'UNKNOWN'
  recordedAmount: MeaningStarRecordedAmount | null; // null = UNKNOWN, omit
  eventId: string | null;
}

const PRIORITY_RANK: Record<MeaningStarPriority, number> = {
  WATCHING: 0, NOTED: 1, ACTION_SUGGESTED: 2, ATTENTION: 3, HIGH_PRIORITY: 4,
};

/** Resolve a star from its recorded events: invalid events are
 *  ignored (they never shift a star), the highest-priority valid
 *  event wins, newest breaks ties. No valid event = neutral. */
export function resolveMeaningStar(
  starId: string,
  events: readonly MeaningStarEvent[],
  fallbackCategory = 'UNKNOWN',
): MeaningStarState {
  const valid = events
    .filter((e) => e.starId === starId && isValidMeaningStarEvent(e))
    .sort((a, b) =>
      PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority]
      || Date.parse(b.timestamp) - Date.parse(a.timestamp));
  const top = valid[0];
  if (!top) {
    const c = meaningStarColour('neutral');
    return {
      starId, meaning: 'neutral', fill: c.fill, rim: c.rim,
      twinkle: 'slow', twinkleClass: meaningStarTwinkleClass('slow'),
      priority: 'UNKNOWN', status: 'UNKNOWN — nothing recorded yet',
      category: fallbackCategory, foundBy: 'UNKNOWN',
      source: 'UNKNOWN', timestamp: 'UNKNOWN',
      recordedAmount: null, eventId: null,
    };
  }
  const c = meaningStarColour(top.meaning);
  return {
    starId, meaning: top.meaning, fill: c.fill, rim: c.rim,
    twinkle: top.twinkle, twinkleClass: meaningStarTwinkleClass(top.twinkle),
    priority: top.priority, status: top.status, category: top.category,
    foundBy: top.foundBy, source: top.source, timestamp: top.timestamp,
    recordedAmount: top.recordedAmount ?? null, eventId: top.id,
  };
}

/** Density modes: how much of the star universe a surface draws.
 *  Contract only — surfaces choose; counts are never invented. */
export type MeaningStarDensity =
  | 'minimal' | 'standard' | 'advanced' | 'intelligence-universe';

export interface MeaningStarDensitySpec {
  id: MeaningStarDensity;
  label: string;
  shows: string;
  state: 'RECORDED' | 'PLANNED' | 'NOT_CONNECTED';
}

export const MEANING_STAR_DENSITIES: MeaningStarDensitySpec[] = [
  { id: 'minimal', label: 'Minimal', shows: 'Only stars with a valid recorded event at ACTION_SUGGESTED or above; the rest rest neutral and unlabelled.', state: 'RECORDED' },
  { id: 'standard', label: 'Standard', shows: 'Every star in the surface registry (Crypto Globe: all 58), neutral until a recorded event shifts it, named pins on.', state: 'RECORDED' },
  { id: 'advanced', label: 'Advanced', shows: 'Standard plus constellation UI; only RECORDED constellations draw as fact, EXAMPLE_STRUCTURE stays labelled as shape only.', state: 'RECORDED' },
  { id: 'intelligence-universe', label: 'Intelligence Universe', shows: 'Advanced plus entity/place/opportunity stars beyond the surface registry, each provenance-gated; discovery is not verification. No extra registry is wired yet, so no extra stars are invented.', state: 'PLANNED' },
];

/**
 * A constellation: a recorded relationship grouping (e.g. a network
 * and the protocols recorded as deployed on it). Structure only —
 * membership needs provenance per edge, and no live value (TVL,
 * yield, price) may ride on a constellation without a sourced
 * recorded amount on a member event. The example below is the
 * relationship SHAPE Daniel specified, marked EXAMPLE_STRUCTURE:
 * it asserts no live state and must be replaced by recorded edges
 * before any surface draws it as fact.
 */
export interface MeaningStarConstellation {
  id: string;
  label: string;
  hubStarId: string;
  memberStarIds: string[];
  relation: string;
  /** Provenance for the grouping; 'EXAMPLE_STRUCTURE' = shape only. */
  provenance: string;
  state: 'EXAMPLE_STRUCTURE' | 'RECORDED' | 'PLANNED';
}

export const MEANING_STAR_CONSTELLATION_EXAMPLE: MeaningStarConstellation = {
  id: 'constellation-example-ethereum',
  label: 'Ethereum constellation (example structure)',
  hubStarId: 'ethereum',
  memberStarIds: ['aave', 'uniswap', 'lido', 'curve'],
  relation: 'protocol-recorded-on-network',
  provenance: 'EXAMPLE_STRUCTURE — relationship shape only; draw as fact only from recorded, provenance-carrying edges. No live values asserted.',
  state: 'EXAMPLE_STRUCTURE',
};

export function constellationViolations(c: MeaningStarConstellation): string[] {
  const v: string[] = [];
  if (!c.id.trim()) v.push('missing-id');
  if (!c.hubStarId.trim()) v.push('missing-hub');
  if (c.memberStarIds.length === 0) v.push('no-members');
  if (new Set(c.memberStarIds).size !== c.memberStarIds.length) v.push('duplicate-members');
  if (c.memberStarIds.includes(c.hubStarId)) v.push('hub-also-member');
  if (!c.provenance.trim()) v.push('missing-provenance');
  if (c.state === 'RECORDED' && c.provenance.startsWith('EXAMPLE_STRUCTURE')) {
    v.push('recorded-with-example-provenance');
  }
  return v;
}

/** Contract integrity for tests + sibling tracks. */
export function meaningStarsViolations(): string[] {
  const v: string[] = [];
  const canonical = ['STAR', ...TRIBE_PRINCIPALS.map((p) => p.displayName), 'UNASSIGNED'];
  if (JSON.stringify(MEANING_STAR_FOUND_BY) !== JSON.stringify(canonical)) {
    v.push('found-by-not-canonical');
  }
  if (TRIBE_PRINCIPALS.length !== 12) v.push(`tribe:${TRIBE_PRINCIPALS.length}!=12`);
  const meanings: MeaningStarMeaning[] = [
    'neutral', 'opportunity', 'earnings', 'infrastructure',
    'intelligence', 'attention', 'alert', 'watching',
  ];
  if (JSON.stringify(MEANING_STAR_COLOURS.map((c) => c.meaning)) !== JSON.stringify(meanings)) {
    v.push('colour-meanings-incomplete');
  }
  if (meaningStarColour('earnings').fill !== '#32D74B') v.push('green-not-colour-law');
  if (meaningStarColour('intelligence').fill !== '#8B5CFF') v.push('violet-not-colour-law');
  if (MEANING_STAR_COLOURS.some((c) => c.rim !== '#00B7FF')) v.push('rim-not-electric-blue');
  const twinkles: MeaningStarTwinkle[] = ['slow', 'double', 'pulsing-glow', 'rapid-pulse', 'beacon'];
  if (JSON.stringify(MEANING_STAR_TWINKLES.map((t) => t.twinkle)) !== JSON.stringify(twinkles)) {
    v.push('twinkles-incomplete');
  }
  const densities: MeaningStarDensity[] = ['minimal', 'standard', 'advanced', 'intelligence-universe'];
  if (JSON.stringify(MEANING_STAR_DENSITIES.map((d) => d.id)) !== JSON.stringify(densities)) {
    v.push('densities-incomplete');
  }
  if (MEANING_STAR_DENSITIES.some((d) => d.state === ('LIVE' as string))) {
    v.push('density-self-declared-live');
  }
  v.push(...constellationViolations(MEANING_STAR_CONSTELLATION_EXAMPLE)
    .map((x) => `example-constellation:${x}`));
  return v;
}

export const MEANING_STARS_LAW =
  'Stars start neutral white/electric-blue and shift colour/twinkle only from recorded, provenance-carrying events. Red only CONFIRMED + ACTIVE. Green only sourced recorded earnings/yield/success. UNKNOWN never zero, no 0–100 score, execution DISABLED — bots prepare to PREPARED, Daniel approves and signs.' as const;

/* ---- STAR star filtering (Track 2, 2026-12-13) -------------------
 * Daniel / STAR can say "show only green stars" or "show only red
 * stars". Parsing is deterministic and local: it understands colour
 * and meaning words only, never invents a star, and an ununderstood
 * command leaves the filter unchanged (understood:false) so STAR
 * can ask again instead of silently filtering to nothing. Green =
 * earnings meaning, red = alert meaning (which itself only exists
 * CONFIRMED + ACTIVE), so filtering can never manufacture either. */
export type MeaningStarFilter = 'all' | MeaningStarMeaning;

export interface MeaningStarFilterCommand {
  understood: boolean;
  filter: MeaningStarFilter;
  label: string;
  /** Honest reply STAR can speak back, counts filled by the surface. */
  reply: string;
}

const FILTER_WORDS: Record<string, MeaningStarFilter> = {
  all: 'all', everything: 'all', clear: 'all', reset: 'all',
  green: 'earnings', earnings: 'earnings', yield: 'earnings', success: 'earnings',
  red: 'alert', alert: 'alert', alerts: 'alert', risk: 'alert',
  gold: 'opportunity', opportunity: 'opportunity', opportunities: 'opportunity',
  blue: 'infrastructure', infrastructure: 'infrastructure',
  purple: 'intelligence', violet: 'intelligence', intelligence: 'intelligence', research: 'intelligence',
  orange: 'attention', attention: 'attention',
  white: 'watching', watching: 'watching', normal: 'watching',
  neutral: 'neutral',
};

export function parseMeaningStarFilterCommand(text: string): MeaningStarFilterCommand {
  const words = text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
  const hit = words.find((w) => w in FILTER_WORDS);
  if (!hit) {
    return {
      understood: false, filter: 'all', label: 'All stars',
      reply: 'I did not understand that star filter — try "show only green stars" or "show only red stars". Filter unchanged.',
    };
  }
  const filter = FILTER_WORDS[hit];
  const label = filter === 'all' ? 'All stars' : meaningStarColour(filter).label;
  return {
    understood: true, filter, label,
    reply: filter === 'all'
      ? 'Showing all stars. Neutral stars have nothing recorded yet.'
      : `Showing only ${hit} stars (${label}). A colour appears only from a recorded, provenance-carrying event.`,
  };
}

export function applyMeaningStarFilter<T extends { meaning: MeaningStarMeaning }>(
  states: readonly T[], filter: MeaningStarFilter,
): T[] {
  return filter === 'all' ? [...states] : states.filter((s) => s.meaning === filter);
}

/* ---- Density application (Track 2) --------------------------------
 * Pure view logic over already-resolved states. Minimal hides
 * low-priority/neutral stars from the drawn list (they still exist
 * and still rest neutral — hiding is not deleting). Advanced and
 * Intelligence Universe surface constellation UI; Intelligence
 * Universe adds NO stars by itself (extra registries are PLANNED /
 * NOT_CONNECTED until provenance-gated records are wired). */
export interface MeaningStarDensityView<T> {
  density: MeaningStarDensity;
  visible: T[];
  showConstellations: boolean;
  note: string;
  state: 'RECORDED' | 'PLANNED';
}

export function applyMeaningStarDensity<T extends MeaningStarState>(
  states: readonly T[], density: MeaningStarDensity,
): MeaningStarDensityView<T> {
  const spec = MEANING_STAR_DENSITIES.find((d) => d.id === density)
    ?? MEANING_STAR_DENSITIES[1];
  if (density === 'minimal') {
    return {
      density,
      visible: states.filter((s) => s.priority !== 'UNKNOWN'
        && PRIORITY_RANK[s.priority] >= PRIORITY_RANK.ACTION_SUGGESTED),
      showConstellations: false, state: 'RECORDED',
      note: 'Minimal: only ACTION_SUGGESTED-or-above recorded stars drawn; the rest rest neutral, unlabelled, not deleted.',
    };
  }
  if (density === 'advanced' || density === 'intelligence-universe') {
    return {
      density, visible: [...states], showConstellations: true,
      state: spec.state === 'NOT_CONNECTED' ? 'PLANNED' : spec.state,
      note: density === 'advanced'
        ? 'Advanced: constellation UI on. RECORDED constellations draw as fact; EXAMPLE_STRUCTURE stays labelled shape-only.'
        : 'Intelligence Universe: constellation UI on; entity/place/opportunity star registries beyond this surface are PLANNED — no extra stars invented, discovery is not verification.',
    };
  }
  return {
    density: 'standard', visible: [...states], showConstellations: false,
    state: 'RECORDED',
    note: 'Standard: every star in this surface registry, neutral until a recorded event shifts it.',
  };
}

/** Constellations a surface may draw as fact vs show as labelled
 *  example. Invalid or EXAMPLE_STRUCTURE groupings never draw. */
export function constellationDrawState(c: MeaningStarConstellation):
  'DRAW_RECORDED' | 'EXAMPLE_ONLY' | 'REJECTED' {
  if (constellationViolations(c).length > 0) return 'REJECTED';
  return c.state === 'RECORDED' ? 'DRAW_RECORDED' : 'EXAMPLE_ONLY';
}
