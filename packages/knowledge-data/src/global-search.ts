/* Global search depth (Lane K, 2026-12-14).
 *
 * One honest index across the cockpit's own records: screens,
 * the 58 DEX workspaces, the 2,784-record encyclopedia, the 7
 * Angels, the 12 Tribe principals, Earnings discovery seams +
 * categories, and the API panel registry. Every hit carries its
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
  /** NO_DATA when nothing recorded matches; never fake-filled. */
  state: 'RESULTS' | 'NO_DATA' | 'EMPTY_QUERY';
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
  earnings: { label: 'Earnings', accent: '#D4AF37', weight: 5 },
  api: { label: 'API Panel', accent: '#C8CFD8', weight: 6 },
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
      provenance: `API panel registry · key ${api.keyStatus} · cost ${api.costClass}`,
      truthState: api.wired ? 'WIRED' : 'NOT_CONNECTED',
      targetWorld: 'settings', focusId: null, matchBand: band,
    });
  }

  const groups: SearchGroup[] = (Object.keys(found) as SearchKind[])
    .filter((kind) => found[kind].length > 0)
    .sort((a, b) => KIND_META[a].weight - KIND_META[b].weight)
    .map((kind) => {
      const sorted = found[kind].sort(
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
