/* Global search depth (Lane K, 2026-12-14).
 *
 * One honest index across the cockpit's own records: screens,
 * the 58 DEX workspaces, the 2,784-record encyclopedia, the 7
 * Angels, the 12 Tribe principals, Earnings discovery seams +
 * categories, and the API registry (assigned-principal
 * entries, derived from API_REGISTRY.length — NOT the
 * 84-keyless + 7-keyed-seam API panel count). Every hit carries its
 * provenance and truth state as recorded — search never upgrades
 * a record: encyclopedia hits stay UNVERIFIED, discovery seams
 * stay NOT_CONNECTED, gated workspaces stay gated. No fabricated
 * results; a query with no recorded match returns NO_DATA groups
 * and the web leg (existing DuckDuckGo seam) is offered as a
 * labelled exit, never blended into cockpit hits.
 *
 * Pure module: screens are passed in by the caller (their icons
 * live in TSX), everything else reads the single-home registries.
 */
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import { ENCYCLOPEDIA_INDEX, ENCYCLOPEDIA_COUNTS } from './encyclopedia-data';
import { ANGEL_REGISTRY } from './angel-registry';
import { TRIBE_PRINCIPALS, EARNINGS_CATEGORIES } from './worlds-data';
import { DISCOVERY_SEAMS } from './earnings-discovery-seams';
import { API_REGISTRY } from './api-registry-core';

export type SearchKind =
  | 'screen'
  | 'workspace'
  | 'encyclopedia'
  | 'angel'
  | 'tribe'
  | 'earnings'
  | 'api';

export interface SearchScreenInput {
  id: string;
  label: string;
  accent: string;
}

export interface SearchHit {
  /** Stable record id, namespaced by kind. */
  id: string;
  kind: SearchKind;
  title: string;
  subtitle: string;
  /** Where this record lives, in plain words. */
  provenance: string;
  /** Truth state exactly as recorded; never upgraded by search. */
  truthState: string;
  /** Colour-law accent for the card. */
  accent: string;
  /** Cockpit screen the hit opens. */
  targetWorld: string;
  /** Optional in-screen focus (workspace row expansion). */
  focusId: string | null;
  /** Match quality band — qualitative, never a 0–100 score. */
  matchBand: 'EXACT' | 'PREFIX' | 'WORD' | 'CONTAINS';
}

export interface SearchGroup {
  kind: SearchKind;
  label: string;
  accent: string;
  /** Total recorded matches in this kind (before the display cap). */
  total: number;
  hits: SearchHit[];
}

export interface DeepSearchResult {
  query: string;
  groups: SearchGroup[];
  /** Total recorded matches across every kind. */
  totalHits: number;
  /** Records the index searched, by kind — the honest denominator. */
  indexed: Record<SearchKind, number>;
  /** NO_DATA when nothing recorded matches; never fake-filled.
   *  INDEX_NOT_LOADED is the caller's pre-load placeholder state
   *  (lazy chunk not landed): the index was NOT searched, so it
   *  must never read as EMPTY_QUERY or NO_DATA. deepSearch itself
   *  never returns it. */
  state: 'RESULTS' | 'NO_DATA' | 'EMPTY_QUERY' | 'INDEX_NOT_LOADED';
}

/* Colour law: violet STAR/AI, gold value/treasury, cyan live,
 * amber caution, green verified only (search grants no green —
 * a hit is a record, not a verification). */
const KIND_META: Record<SearchKind, { label: string; accent: string; weight: number }> = {
  screen: { label: 'Screens', accent: '#00B7FF', weight: 0 },
  workspace: { label: 'DEX58 Workspaces', accent: '#00B7FF', weight: 1 },
  angel: { label: 'Angels', accent: '#8B5CFF', weight: 2 },
  tribe: { label: 'Tribe Principals', accent: '#8B5CFF', weight: 3 },
  encyclopedia: { label: 'Encyclopedia', accent: '#8B5CFF', weight: 4 },
  earnings: { label: 'Earnings', accent: '#D9A441', weight: 5 },
  api: { label: 'API Registry', accent: '#C8CFD8', weight: 6 },
};

const BAND_RANK: Record<SearchHit['matchBand'], number> = {
  EXACT: 0,
  PREFIX: 1,
  WORD: 2,
  CONTAINS: 3,
};

function matchBand(title: string, q: string): SearchHit['matchBand'] | null {
  const t = title.toLowerCase();
  if (t === q) return 'EXACT';
  if (t.startsWith(q)) return 'PREFIX';
  if (t.split(/[^a-z0-9]+/).some((w) => w.startsWith(q))) return 'WORD';
  if (t.includes(q)) return 'CONTAINS';
  return null;
}

/** Secondary fields (definition, role, provider…) may surface a
 *  hit, but only ever at CONTAINS band — title matches outrank. */
function bandFor(title: string, extra: string, q: string): SearchHit['matchBand'] | null {
  return matchBand(title, q) ?? (extra.toLowerCase().includes(q) ? 'CONTAINS' : null);
}

const PER_GROUP_CAP = 6;

export function deepSearch(
  rawQuery: string,
  screens: SearchScreenInput[],
): DeepSearchResult {
  const q = rawQuery.trim().toLowerCase();
  const indexed: Record<SearchKind, number> = {
    screen: screens.length,
    workspace: CRYPTO_WORKSPACES.length,
    encyclopedia: ENCYCLOPEDIA_INDEX.length,
    angel: ANGEL_REGISTRY.length,
    tribe: TRIBE_PRINCIPALS.length,
    earnings: DISCOVERY_SEAMS.length + EARNINGS_CATEGORIES.length,
    api: API_REGISTRY.length,
  };
  if (!q) return { query: rawQuery, groups: [], totalHits: 0, indexed, state: 'EMPTY_QUERY' };

  const found: Record<SearchKind, SearchHit[]> = {
    screen: [], workspace: [], encyclopedia: [], angel: [], tribe: [], earnings: [], api: [],
  };
  const push = (hit: Omit<SearchHit, 'accent'> & { accent?: string }) =>
    found[hit.kind].push({ accent: KIND_META[hit.kind].accent, ...hit });

  for (const s of screens) {
    const band = matchBand(s.label, q);
    if (band) push({
      id: `screen:${s.id}`, kind: 'screen', title: s.label,
      subtitle: 'Cockpit screen', provenance: 'Cockpit navigation registry',
      truthState: 'RECORDED', accent: s.accent,
      targetWorld: s.id, focusId: null, matchBand: band,
    });
  }

  for (const w of CRYPTO_WORKSPACES) {
    const band = bandFor(w.title, `${w.id} ${w.group} ${w.status}`, q);
    if (band) push({
      id: `workspace:${w.id}`, kind: 'workspace', title: w.title,
      subtitle: `${w.group} · ladder top ${w.ladderTop}${w.gated ? ' · gated seat' : ''}`,
      provenance: 'DEX58 workspace registry (58 screens)',
      truthState: w.gated ? 'GATED' : w.status,
      targetWorld: 'crypto-workspaces', focusId: w.id, matchBand: band,
    });
  }

  for (const a of ANGEL_REGISTRY) {
    const band = bandFor(a.name, `${a.alias ?? ''} ${a.role} ${a.source}`, q);
    if (band) push({
      id: `angel:${a.id}`, kind: 'angel',
      title: a.alias ? `${a.name} / ${a.alias}` : a.name,
      subtitle: a.role,
      provenance: `Angel registry · source ${a.source} · separate from the Tribes`,
      truthState: a.approval,
      targetWorld: 'security', focusId: null, matchBand: band,
    });
  }

  for (const p of TRIBE_PRINCIPALS) {
    const band = bandFor(p.displayName, p.id, q);
    if (band) push({
      id: `tribe:${p.id}`, kind: 'tribe', title: p.displayName,
      subtitle: `Tribe principal #${p.order} · role separate from identity`,
      provenance: 'Tribe principal registry (12) · STAR commands above',
      truthState: 'RECORDED',
      targetWorld: 'bots', focusId: null, matchBand: band,
    });
  }

  for (const e of ENCYCLOPEDIA_INDEX) {
    const band = bandFor(e.title, e.definition, q);
    if (band) push({
      id: `encyclopedia:${e.id}`, kind: 'encyclopedia', title: e.title,
      subtitle: e.definition || `${e.level} record`,
      provenance: `Encyclopedia index · ${e.level} · ${ENCYCLOPEDIA_COUNTS.total.toLocaleString()} records`,
      truthState: 'UNVERIFIED',
      targetWorld: 'encyclopedia', focusId: null, matchBand: band,
    });
  }

  for (const seam of DISCOVERY_SEAMS) {
    const title = seam.category.replace(/_/g, ' ');
    const band = bandFor(title, `${seam.observes} ${seam.candidateSource}`, q);
    if (band) push({
      id: `earnings-seam:${seam.category}`, kind: 'earnings', title,
      subtitle: seam.observes,
      provenance: `Earnings discovery seam · ${seam.access} · ${seam.costClass}`,
      truthState: seam.downState,
      targetWorld: 'earnings', focusId: null, matchBand: band,
    });
  }
  for (const c of EARNINGS_CATEGORIES) {
    const band = matchBand(c, q);
    if (band) push({
      id: `earnings-category:${c}`, kind: 'earnings', title: c,
      subtitle: 'Earnings category · catalogue, nothing live claimed',
      provenance: 'Earnings World category registry',
      truthState: 'RECORDED',
      targetWorld: 'earnings', focusId: null, matchBand: band,
    });
  }

  for (const api of API_REGISTRY) {
    const band = bandFor(api.name, `${api.provider} ${api.category} ${api.id}`, q);
    if (band) push({
      id: `api:${api.id}`, kind: 'api', title: api.name,
      subtitle: `${api.provider} · ${api.category} · ${api.wired ? 'wired' : 'listed, not wired'}`,
      provenance: `API registry (assigned-principal, not the panel count) · key ${api.keyStatus} · cost ${api.costClass}`,
      truthState: api.wired ? 'WIRED' : 'NOT_CONNECTED',
      targetWorld: 'settings', focusId: null, matchBand: band,
    });
  }

  const groups: SearchGroup[] = (Object.keys(found) as SearchKind[])
    .filter((kind) => found[kind].length > 0)
    .sort((a, b) => KIND_META[a].weight - KIND_META[b].weight)
    .map((kind) => {
      // One record, one hit: a duplicated registry id must not
      // inflate the honest total or render twice (first wins).
      const seen = new Set<string>();
      const deduped = found[kind].filter((h) =>
        seen.has(h.id) ? false : (seen.add(h.id), true),
      );
      const sorted = deduped.sort(
        (a, b) => BAND_RANK[a.matchBand] - BAND_RANK[b.matchBand] || a.title.localeCompare(b.title),
      );
      return {
        kind,
        label: KIND_META[kind].label,
        accent: KIND_META[kind].accent,
        total: sorted.length,
        hits: sorted.slice(0, PER_GROUP_CAP),
      };
    });

  const totalHits = groups.reduce((n, g) => n + g.total, 0);
  return {
    query: rawQuery,
    groups,
    totalHits,
    indexed,
    state: totalHits > 0 ? 'RESULTS' : 'NO_DATA',
  };
}

/** Flat keyboard order across groups (display order). */
export function flattenHits(result: DeepSearchResult): SearchHit[] {
  return result.groups.flatMap((g) => g.hits);
}

/* --- Target resolution (Lane 10, 2026-12-15) ---
 * A hit's targetWorld is a recorded string, not a guarantee the
 * shell knows that world. Resolution is explicit: known targets
 * pass through; unknown targets resolve to the globe home WITH
 * a named notice — never a silent fallback that pretends the
 * requested world opened. */
export interface ResolvedSearchTarget {
  /** World/section id the shell should actually open. */
  world: string;
  /** True when the recorded target is a known destination. */
  known: boolean;
  /** Named fallback notice; null when known. */
  notice: string | null;
}

export function resolveSearchTarget(
  targetWorld: string,
  knownWorldIds: readonly string[],
  fallbackWorld = 'globe',
): ResolvedSearchTarget {
  if (knownWorldIds.includes(targetWorld)) {
    return { world: targetWorld, known: true, notice: null };
  }
  return {
    world: fallbackWorld,
    known: false,
    notice: `UNKNOWN WORLD '${targetWorld}' — no such screen is recorded; showing World Globe instead.`,
  };
}

/* Mobile parity: web targetWorld → mobile section id (the 11
 * canonical sections). Every deepSearch target maps to a real
 * mobile section, so workspace/encyclopedia/angel/tribe/
 * earnings/api hits are tappable on mobile exactly as on web —
 * the section that hosts that record set opens. Targets with
 * no mobile host resolve to null and the hit must say so
 * (named, not silently disabled). Screen-kind hits pass their
 * own id through the same map. */
export const SEARCH_TARGET_MOBILE_SECTION: Record<string, string> = {
  globe: 'globe',
  crypto: 'crypto-world',
  'crypto-workspaces': 'crypto-world',
  'crypto-market': 'crypto-world',
  bots: 'bot-ops',
  'bot-profile': 'bot-ops',
  earnings: 'earnings',
  encyclopedia: 'encyclopedia',
  knowledge: 'encyclopedia',
  security: 'security',
  settings: 'settings',
  opportunities: 'opportunities',
  'opportunity-dashboard': 'opportunities',
  'money-radar': 'opportunities',
  positions: 'positions',
  wallet: 'accounts',
  'accounts-finance': 'accounts',
  operations: 'operations',
  'cockpit-status': 'operations',
  'mission-tasks': 'operations',
  'mission-projects': 'operations',
  'resource-tracker': 'operations',
  'web-bot-work': 'bot-ops',
  'data-analytics': 'operations',
  gtadwiy: 'globe',
};

export function mobileSectionForSearchHit(
  hit: Pick<SearchHit, 'targetWorld'>,
  knownSectionIds: readonly string[],
): ResolvedSearchTarget {
  const section = SEARCH_TARGET_MOBILE_SECTION[hit.targetWorld];
  if (section && knownSectionIds.includes(section)) {
    return { world: section, known: true, notice: null };
  }
  return {
    world: 'globe',
    known: false,
    notice: `No mobile section hosts '${hit.targetWorld}' yet — opening World Globe; the record itself is unchanged.`,
  };
}

/* --- Universal Search safe-phase prep (Wave 8 W8-8, 2026-12-15) ---
 * Prep only. Phases 2–4 stay owner-gated and are NOT implemented
 * or unblocked here: this registry names their gate state so
 * screens and STAR can say exactly what is and is not open,
 * instead of implying a capability. The census + state copy keep
 * index honesty in one place: denominators are derived from the
 * registries (never literals in screens), NO_DATA means "no
 * recorded match in the indexed set" (never "nothing exists"),
 * and INDEX_NOT_LOADED means the index was not searched at all. */

export interface SearchPhaseGate {
  phase: 1 | 2 | 3 | 4;
  label: string;
  state:
    | 'OPEN_MANUAL'
    | 'SHADOW_OWNER_GATED'
    | 'GOVERNED_OWNER_GATED'
    | 'BLOCKED_NOT_BUILT';
  /** May the search surface itself execute this phase? */
  executableFromSearch: boolean;
  gate: string;
}

export const SEARCH_PHASE_GATES: readonly SearchPhaseGate[] = [
  {
    phase: 1, label: 'Safe Manual Search + cockpit record index',
    state: 'OPEN_MANUAL', executableFromSearch: true,
    gate: 'Owner query only; web leg is a labelled link-out to a new tab, results never blended into cockpit hits.',
  },
  {
    phase: 2, label: 'Bot Web Research',
    state: 'SHADOW_OWNER_GATED', executableFromSearch: false,
    gate: 'Explicit bot: opt-in plans a governed request; shadow/observe gate only, live fetch needs Daniel\'s separate ruling (D1–D5 open).',
  },
  {
    phase: 3, label: 'Browser / Computer Use',
    state: 'GOVERNED_OWNER_GATED', executableFromSearch: false,
    gate: 'Governed session only; search never drives a browser, signs in, or submits forms.',
  },
  {
    phase: 4, label: 'Tor / Onion',
    state: 'BLOCKED_NOT_BUILT', executableFromSearch: false,
    gate: 'Not built. Onion input is refused, never fetched, never sent to a provider or bot.',
  },
];

export interface SearchIndexCensusRow {
  kind: SearchKind;
  label: string;
  /** Records indexed for this kind, derived — never a literal. */
  indexed: number;
}

/** Per-kind index census with labels, from a result's own
 *  derived denominators (screens are caller-passed). */
export function searchIndexCensus(result: DeepSearchResult): SearchIndexCensusRow[] {
  return (Object.keys(result.indexed) as SearchKind[])
    .sort((a, b) => KIND_META[a].weight - KIND_META[b].weight)
    .map((kind) => ({ kind, label: KIND_META[kind].label, indexed: result.indexed[kind] }));
}

export interface SearchStateCopy {
  state: DeepSearchResult['state'];
  headline: string;
  detail: string;
}

/** Honest empty/no-data/not-loaded copy, derived from the result
 *  itself so a screen cannot invent a denominator or upgrade
 *  "no recorded match" into "nothing exists". */
export function describeSearchState(result: DeepSearchResult): SearchStateCopy {
  const indexedTotal = Object.values(result.indexed).reduce((a, b) => a + b, 0);
  switch (result.state) {
    case 'RESULTS':
      return {
        state: result.state,
        headline: `${result.totalHits.toLocaleString()} recorded match${result.totalHits === 1 ? '' : 'es'}`,
        detail: `${indexedTotal.toLocaleString()} records searched; every hit keeps its recorded truth state.`,
      };
    case 'NO_DATA':
      return {
        state: result.state,
        headline: 'NO_DATA — no recorded cockpit match',
        detail: `Nothing recorded matched across ${indexedTotal.toLocaleString()} indexed records. That is an index result, not proof nothing exists; nothing was invented.`,
      };
    case 'EMPTY_QUERY':
      return {
        state: result.state,
        headline: 'Type to search recorded cockpit records',
        detail: `${indexedTotal.toLocaleString()} records indexed; no query has run yet.`,
      };
    case 'INDEX_NOT_LOADED':
      return {
        state: result.state,
        headline: 'Record index not loaded yet',
        detail: 'The index has not been searched — this is not NO_DATA and no denominator is claimed.',
      };
  }
}

/* --- Wave12 phase-gate audit + result honesty ---
 * A relayed phase-gate registry or search result is
 * re-validated at read time. Phases 2-4 are owner-gated and
 * NOT implemented: any registry claiming them executable,
 * open, or built is named, never presented as capability.
 * A result whose totals/groups/indexed denominators disagree
 * with each other, or that upgrades a hit's truth state to
 * VERIFIED, is likewise named. This audit implements no
 * phase and fetches nothing. */
export function auditSearchPhaseGates(
  gates: readonly SearchPhaseGate[] = SEARCH_PHASE_GATES,
): string[] {
  const bad: string[] = [];
  const phases = gates.map((g) => g.phase);
  if (JSON.stringify(phases) !== JSON.stringify([1, 2, 3, 4]))
    bad.push('phase-registry-not-exactly-1-2-3-4');
  for (const g of gates) {
    if (g.phase === 1) {
      if (g.state !== 'OPEN_MANUAL' || g.executableFromSearch !== true)
        bad.push('phase1-not-open-manual');
    } else {
      if (g.executableFromSearch !== false)
        bad.push(`phase${g.phase}-claimed-executable-from-search`);
      if (g.state === 'OPEN_MANUAL')
        bad.push(`phase${g.phase}-claimed-open`);
    }
    if (g.phase === 2 && g.state !== 'SHADOW_OWNER_GATED')
      bad.push('phase2-not-shadow-owner-gated');
    if (g.phase === 3 && g.state !== 'GOVERNED_OWNER_GATED')
      bad.push('phase3-not-governed-owner-gated');
    if (g.phase === 4 && g.state !== 'BLOCKED_NOT_BUILT')
      bad.push('phase4-not-blocked-not-built');
    if (!g.gate || !g.gate.trim()) bad.push(`phase${g.phase}-gate-text-missing`);
  }
  return bad;
}

export interface SearchResultAudit {
  violations: string[];
  phases2to4: 'OWNER_GATED_NOT_IMPLEMENTED';
  botWebResearch: 'SHADOW_OWNER_GATED';
  browserUse: 'GOVERNED_OWNER_GATED';
  torOnion: 'BLOCKED_NOT_BUILT';
}
export function auditSearchResult(result: DeepSearchResult): SearchResultAudit {
  const bad: string[] = [...auditSearchPhaseGates()];
  const groupTotal = result.groups.reduce((a, g) => a + g.total, 0);
  if (groupTotal !== result.totalHits) bad.push('totalHits-disagrees-with-groups');
  const seen = new Set<string>();
  for (const g of result.groups) {
    if (g.hits.length > g.total) bad.push(`group-${g.kind}-hits-exceed-total`);
    if (g.total > (result.indexed[g.kind] ?? 0))
      bad.push(`group-${g.kind}-total-exceeds-indexed`);
    for (const h of g.hits) {
      if (seen.has(h.id)) bad.push(`duplicate-hit:${h.id}`);
      seen.add(h.id);
      if (h.kind !== g.kind) bad.push(`hit-kind-mismatch:${h.id}`);
      if (h.truthState === 'VERIFIED')
        bad.push(`hit-truth-upgraded-verified:${h.id}`);
      if (!h.provenance || !h.provenance.trim())
        bad.push(`hit-without-provenance:${h.id}`);
    }
  }
  for (const [kind, n] of Object.entries(result.indexed)) {
    if (!Number.isInteger(n) || n < 0) bad.push(`indexed-${kind}-not-a-count`);
  }
  if (result.state === 'RESULTS' && result.totalHits === 0)
    bad.push('results-state-with-zero-hits');
  if (result.state === 'NO_DATA' && result.totalHits !== 0)
    bad.push('no-data-state-with-hits');
  if (result.state === 'INDEX_NOT_LOADED' && result.groups.length > 0)
    bad.push('index-not-loaded-with-groups');
  return {
    violations: bad,
    phases2to4: 'OWNER_GATED_NOT_IMPLEMENTED',
    botWebResearch: 'SHADOW_OWNER_GATED',
    browserUse: 'GOVERNED_OWNER_GATED',
    torOnion: 'BLOCKED_NOT_BUILT',
  };
}

/* --- Wave16 relayed search-envelope audit ---
 * Wave12 audited the phase registry and a typed result. A
 * relayed envelope is re-audited as unknown: any nested claim
 * that Phases 2-4 are executable/open/built, onion/Tor targets,
 * VERIFIED-upgraded hits, or denominator disagreement is named.
 * Phases 2-4 stay owner-gated and NOT implemented; this audit
 * implements no phase, drives no browser, fetches nothing. */
export interface RelayedSearchEnvelopeAudit {
  violations: string[];
  phases2to4: 'OWNER_GATED_NOT_IMPLEMENTED';
  botWebResearch: 'SHADOW_OWNER_GATED';
  browserUse: 'GOVERNED_OWNER_GATED';
  torOnion: 'BLOCKED_NOT_BUILT';
  executableFromSearch: false;
}

const PHASE_CLAIM_KEYS: readonly string[] = [
  'botWebResearch', 'browserUse', 'torOnion', 'phase2', 'phase3', 'phase4',
];

function relayedSearchClaimViolations(value: unknown, path: string, out: string[], seen: Set<object>): void {
  if (typeof value === 'string') {
    if (/\.onion\b/i.test(value)) out.push(`onion-target:${path || '(root)'}`);
    return;
  }
  if (!value || typeof value !== 'object' || seen.has(value)) return;
  seen.add(value);
  if (Array.isArray(value)) {
    value.forEach((v, i) => relayedSearchClaimViolations(v, `${path}[${i}]`, out, seen));
    return;
  }
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    const here = path ? `${path}.${k}` : k;
    if (k === 'executableFromSearch' && v === true &&
        !/(^|\.)gates\[0\]$/.test(path) && path !== 'phase1')
      out.push(`phase-claimed-executable-from-search:${here}`);
    if (PHASE_CLAIM_KEYS.includes(k) && typeof v === 'string' &&
        !['SHADOW_OWNER_GATED', 'GOVERNED_OWNER_GATED', 'BLOCKED_NOT_BUILT',
          'OWNER_GATED_NOT_IMPLEMENTED'].includes(v))
      out.push(`phase-state-claimed-open:${here}`);
    if ((k === 'phase2Implemented' || k === 'phase3Implemented' ||
         k === 'phase4Implemented' || k === 'torBuilt') && v === true)
      out.push(`phase-claimed-implemented:${here}`);
    relayedSearchClaimViolations(v, here, out, seen);
  }
}

export function auditRelayedSearchEnvelope(
  envelope: unknown,
): RelayedSearchEnvelopeAudit {
  const violations: string[] = [...auditSearchPhaseGates()];
  if (!envelope || typeof envelope !== 'object' || Array.isArray(envelope)) {
    violations.push('envelope-not-a-record');
  } else {
    const e = envelope as Record<string, unknown>;
    relayedSearchClaimViolations(envelope, '', violations, new Set());
    const result = (e.result ?? e) as Partial<DeepSearchResult>;
    if (Array.isArray(result.groups) && typeof result.totalHits === 'number' &&
        result.indexed && typeof result.indexed === 'object' &&
        typeof result.state === 'string') {
      violations.push(...auditSearchResult(result as DeepSearchResult).violations
        .filter((v) => !violations.includes(v)));
    } else if ('result' in e || 'groups' in e) {
      violations.push('result-shape-incomplete');
    }
  }
  return {
    violations,
    phases2to4: 'OWNER_GATED_NOT_IMPLEMENTED',
    botWebResearch: 'SHADOW_OWNER_GATED',
    browserUse: 'GOVERNED_OWNER_GATED',
    torOnion: 'BLOCKED_NOT_BUILT',
    executableFromSearch: false,
  };
}

/* --- Wave22 phase-gate claim + result-depth audit ---
 * A relayed capability claim ("search can research the web /
 * drive a browser / reach onion") is re-validated against the
 * phase gates: Phases 2-4 are owner-gated and NOT implemented,
 * so any truthy claim for them is named, never presented as
 * capability. Result-depth audit adds the relations the Wave12
 * audit does not check: duplicate groups, group order, display
 * cap, band vocabulary/order, blank hit targets. This audit
 * implements no phase and fetches nothing. */
export interface RelayedSearchCapabilityClaim {
  botWebResearch?: unknown;
  browserUse?: unknown;
  torOnion?: unknown;
  fetchFromSearch?: unknown;
  executablePhases?: unknown;
}

export function auditRelayedSearchCapability(
  claim: RelayedSearchCapabilityClaim,
): string[] {
  const bad: string[] = [...auditSearchPhaseGates()];
  if (claim.botWebResearch)
    bad.push('phase2-bot-web-research-claimed:SHADOW_OWNER_GATED');
  if (claim.browserUse)
    bad.push('phase3-browser-use-claimed:GOVERNED_OWNER_GATED');
  if (claim.torOnion)
    bad.push('phase4-tor-onion-claimed:BLOCKED_NOT_BUILT');
  if (claim.fetchFromSearch)
    bad.push('fetch-from-search-claimed:web leg is link-out only');
  if (Array.isArray(claim.executablePhases)) {
    for (const p of claim.executablePhases)
      if (p !== 1) bad.push(`phase${String(p)}-claimed-executable`);
  } else if (claim.executablePhases !== undefined) {
    bad.push('executable-phases-not-a-list');
  }
  return bad;
}

export function auditSearchResultDepth(result: DeepSearchResult): string[] {
  const bad: string[] = [];
  const kinds = result.groups.map((g) => g.kind);
  if (new Set(kinds).size !== kinds.length)
    bad.push('duplicate-search-group-kind');
  const weights = result.groups.map((g) => KIND_META[g.kind]?.weight ?? 99);
  for (let i = 1; i < weights.length; i += 1)
    if (weights[i] < weights[i - 1]) bad.push('search-groups-out-of-order');
  for (const g of result.groups) {
    if (!Number.isInteger(g.total) || g.total < 0)
      bad.push(`group-${g.kind}-total-not-a-count`);
    if (g.hits.length > PER_GROUP_CAP)
      bad.push(`group-${g.kind}-hits-exceed-display-cap`);
    let lastBand = -1;
    for (const h of g.hits) {
      if (!h.title.trim()) bad.push(`hit-blank-title:${h.id}`);
      if (!h.targetWorld.trim()) bad.push(`hit-blank-target:${h.id}`);
      const band = BAND_RANK[h.matchBand];
      if (band === undefined) bad.push(`hit-band-unknown:${h.id}`);
      else if (band < lastBand) bad.push(`group-${g.kind}-hits-out-of-band-order`);
      else lastBand = band;
    }
  }
  if (result.state === 'EMPTY_QUERY' && result.totalHits !== 0)
    bad.push('empty-query-state-with-hits');
  if (result.state === 'RESULTS' && result.groups.length === 0)
    bad.push('results-state-without-groups');
  if (!Number.isInteger(result.totalHits) || result.totalHits < 0)
    bad.push('totalHits-not-a-count');
  return bad;
}

export interface SearchPhaseGateEnvelope {
  phases: readonly SearchPhaseGate[];
  phases2to4: 'OWNER_GATED_NOT_IMPLEMENTED';
  webLeg: 'LINK_OUT_ONLY';
  botCapability: 'UNAVAILABLE';
  canExecute: false;
}

/** One envelope search surfaces carry verbatim: Phase 1 manual
 *  only, Phases 2-4 owner-gated/not implemented, no fetch. */
export function searchPhaseGateEnvelope(): SearchPhaseGateEnvelope {
  return {
    phases: SEARCH_PHASE_GATES,
    phases2to4: 'OWNER_GATED_NOT_IMPLEMENTED',
    webLeg: 'LINK_OUT_ONLY',
    botCapability: 'UNAVAILABLE',
    canExecute: false,
  };
}
