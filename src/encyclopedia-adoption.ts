/* MTI6 Encyclopedia adoption of the universal controls
 * (2026-12-16).
 *
 * Bridges what is already built — the frozen encyclopedia
 * index + explorer (packages/knowledge-data: 2,784 records =
 * 28 families / 60 majors / 334 types / 404 strategies /
 * 1,014 actions / 944 sub-actions, all UNVERIFIED), the
 * per-screen control deck for `encyclopedia`
 * (screen-controls.ts), the universal Standard/Advanced/All
 * view mode (settings-first `core.view-mode`, app-types
 * ViewMode) and the Blueprint taxonomy law (blueprint.ts) —
 * into ONE pure decision layer the Encyclopedia screen can
 * call instead of inventing its own nav:
 *
 *   expandable hierarchy  Family → Major → Type → Strategy
 *                         → Action → Sub-action
 *   scrollable selector   one per level, options derived
 *                         from the selected parent
 *   search filter         mode-scoped, favorites-aware
 *   favorites             pure toggle over recorded ids
 *   zoom panel            tap a record, zoom out on it
 *   unclassified bucket   DISCOVERED_BUT_UNCLASSIFIED
 *
 * HONEST STATE: adoption CONTRACT, ready to wire. It does
 * not by itself wire any screen (screens family stays
 * untouched in background lanes), so adoption is
 * CONTRACT_READY / wired:false until a screen actually
 * calls it and that is verified in preview. Nothing here
 * affects canonical data, ids, taxonomy, provenance,
 * financial state, permissions or execution. Execution
 * stays DISABLED; no record is invented, promoted past
 * UNVERIFIED, or re-parented.
 *
 * TAXONOMY LAW (strict): Crypto = DEX and CEX World. Anything
 * that makes money and is not crypto is Earnings and is
 * never placed in this encyclopedia or relabeled Crypto
 * World. The encyclopedia corpus is crypto taxonomy, so
 * every record here sits in DEX and CEX World; a discovered
 * non-crypto money item classifies to Earnings, and an
 * item whose kind or path cannot be evidenced lands in
 * DISCOVERED_BUT_UNCLASSIFIED — never guessed.
 *
 * DEAD ENDS ARE GAPS: a non-terminal record with no
 * recorded children is a DEAD_END_GAP (NO_DATA below it),
 * shown as a gap in every mode. That is distinct from
 * MODE_HIDDEN (children exist but this mode does not show
 * that level) and from TERMINAL (SUB_ACTION, childless by
 * design). The three are never conflated. */

import {
  ENCYCLOPEDIA_COUNTS,
  ENCYCLOPEDIA_INDEX,
  type EncyclopediaIndexEntry,
} from './encyclopedia-data';
import {
  ENCYCLOPEDIA_LEVELS,
  ancestryOf,
  citationOf,
  descendantCensus,
  encyclopediaById,
  encyclopediaChildrenOf,
  encyclopediaDeadEnds,
  provenanceOf,
  searchEncyclopedia,
  searchFacets,
  type EncyclopediaLevel,
} from './encyclopedia-explorer';
import { SCREEN_CONTROL_DECKS } from './screen-controls';
import { SETTINGS_FIRST } from './settings-first';
import { classifyMoney } from './blueprint';

export type { EncyclopediaLevel };

/* ---------- 1. Adoption contract + census ---------- */

export const ENCYCLOPEDIA_ADOPTION = {
  screenId: 'encyclopedia',
  adoption: 'CONTRACT_READY',
  wired: false,
  affectsCanonical: false,
  execution: 'DISABLED',
  canExecute: false,
  truthState: 'UNVERIFIED',
  world: 'DEX and CEX World',
  taxonomyLaw:
    'Crypto = DEX and CEX World; non-crypto money-making = Earnings. ' +
    'Nothing is relabeled across that line, and Earnings items ' +
    'are never placed in this encyclopedia.',
} as const;

export const LEVEL_LABELS: Record<EncyclopediaLevel, string> = {
  FAMILY: 'Family',
  MAJOR_ACTIVITY: 'Major',
  TYPE: 'Type',
  STRATEGY: 'Strategy',
  ACTION: 'Action',
  SUB_ACTION: 'Sub-action',
};

const DECLARED_COUNTS: Record<EncyclopediaLevel, number> = {
  FAMILY: ENCYCLOPEDIA_COUNTS.families,
  MAJOR_ACTIVITY: ENCYCLOPEDIA_COUNTS.majors,
  TYPE: ENCYCLOPEDIA_COUNTS.types,
  STRATEGY: ENCYCLOPEDIA_COUNTS.strategies,
  ACTION: ENCYCLOPEDIA_COUNTS.actions,
  SUB_ACTION: ENCYCLOPEDIA_COUNTS.subActions,
};

export interface LevelMeta {
  level: EncyclopediaLevel;
  label: string;
  depth: number;
  /** Recorded census count for this level (declared). */
  count: number;
  childLevel: EncyclopediaLevel | null;
  terminal: boolean;
}

export const ENCYCLOPEDIA_LEVEL_META: LevelMeta[] =
  ENCYCLOPEDIA_LEVELS.map((level, depth) => ({
    level,
    label: LEVEL_LABELS[level],
    depth,
    count: DECLARED_COUNTS[level],
    childLevel:
      depth + 1 < ENCYCLOPEDIA_LEVELS.length
        ? ENCYCLOPEDIA_LEVELS[depth + 1]
        : null,
    terminal: depth === ENCYCLOPEDIA_LEVELS.length - 1,
  }));

/** Census derived from the declared counts; total is the sum,
 *  cross-checked against the index in the validator. */
export const ENCYCLOPEDIA_CENSUS = {
  byLevel: { ...DECLARED_COUNTS },
  total: ENCYCLOPEDIA_LEVEL_META.reduce((n, l) => n + l.count, 0),
  indexTotal: ENCYCLOPEDIA_INDEX.length,
  truthState: 'UNVERIFIED' as const,
};

const levelIndex = (level: string): number =>
  (ENCYCLOPEDIA_LEVELS as readonly string[]).indexOf(level);

const entryOf = (id: string): EncyclopediaIndexEntry | null =>
  encyclopediaById().get(id) ?? null;

export const isDeadEnd = (id: string): boolean => {
  const e = entryOf(id);
  if (!e || e.level === 'SUB_ACTION') return false;
  return encyclopediaChildrenOf(id).length === 0;
};

/* ---------- 2. Standard / Advanced / All modes ---------- */

/** The universal view mode, same words as app-types ViewMode
 *  and settings-first `core.view-mode`. Mode changes what is
 *  SHOWN, never what exists: hidden levels are MODE_HIDDEN,
 *  not gaps, and the census is the same in every mode. */
export type EncyclopediaMode = 'Standard' | 'Advanced' | 'All';
export const ENCYCLOPEDIA_MODES: readonly EncyclopediaMode[] = [
  'Standard', 'Advanced', 'All',
];
export const DEFAULT_ENCYCLOPEDIA_MODE: EncyclopediaMode = 'Standard';

const MODE_LEVELS: Record<EncyclopediaMode, EncyclopediaLevel[]> = {
  Standard: ['FAMILY', 'MAJOR_ACTIVITY', 'TYPE'],
  Advanced: ['FAMILY', 'MAJOR_ACTIVITY', 'TYPE', 'STRATEGY', 'ACTION'],
  All: [...ENCYCLOPEDIA_LEVELS],
};

const MODE_FIELDS: Record<EncyclopediaMode, string[]> = {
  Standard: ['title', 'definition', 'childCount', 'breadcrumb', 'gapLabel'],
  Advanced: [
    'title', 'definition', 'childCount', 'breadcrumb', 'gapLabel',
    'id', 'descendantTotal', 'provenanceBatch', 'favorite',
  ],
  All: [
    'title', 'definition', 'childCount', 'breadcrumb', 'gapLabel',
    'id', 'descendantTotal', 'provenanceBatch', 'favorite',
    'sourceFile', 'artifactSha256', 'identityAnchor', 'citation',
  ],
};

export interface ModeVisibility {
  mode: EncyclopediaMode;
  visibleLevels: EncyclopediaLevel[];
  hiddenLevels: EncyclopediaLevel[];
  maxDepth: number;
  fields: string[];
  /** Dead-end gaps are labelled in EVERY mode (honesty is
   *  not a density setting); only their detail grows. */
  showDeadEndGaps: true;
  showUnclassifiedBucket: true;
  showProvenance: boolean;
  censusTotal: number;
}

export function modeVisibility(
  mode: EncyclopediaMode = DEFAULT_ENCYCLOPEDIA_MODE,
): ModeVisibility {
  const visible = MODE_LEVELS[mode];
  return {
    mode,
    visibleLevels: [...visible],
    hiddenLevels: ENCYCLOPEDIA_LEVELS.filter((l) => !visible.includes(l)),
    maxDepth: visible.length - 1,
    fields: [...MODE_FIELDS[mode]],
    showDeadEndGaps: true,
    showUnclassifiedBucket: true,
    showProvenance: mode !== 'Standard',
    censusTotal: ENCYCLOPEDIA_CENSUS.total,
  };
}

export const levelVisibleInMode = (
  level: string,
  mode: EncyclopediaMode,
): boolean =>
  (MODE_LEVELS[mode] as readonly string[]).includes(level);

/* ---------- 3. Hierarchical expandable nav ---------- */

export type ChildrenState =
  | 'EXPANDED'        // children recorded, level shown, expanded
  | 'COLLAPSED'       // children recorded, level shown, collapsed
  | 'MODE_HIDDEN'     // children recorded, level hidden by mode
  | 'DEAD_END_GAP'    // non-terminal, zero recorded children: gap
  | 'TERMINAL';       // SUB_ACTION, childless by design

export interface NavNode {
  id: string;
  title: string;
  level: EncyclopediaLevel;
  label: string;
  depth: number;
  childCount: number;
  descendantTotal: number;
  expandable: boolean;
  expanded: boolean;
  childrenState: ChildrenState;
  /** Honest gap / hidden / terminal wording, else null. */
  gapLabel: string | null;
  favorite: boolean;
  truthState: 'UNVERIFIED';
  world: 'DEX and CEX World';
  visibleChildren: NavNode[];
}

export interface NavOptions {
  mode?: EncyclopediaMode;
  expandedIds?: readonly string[];
  favorites?: readonly string[];
}

function navNode(
  entry: EncyclopediaIndexEntry,
  opts: Required<NavOptions>,
): NavNode {
  const depth = levelIndex(entry.level);
  const meta = ENCYCLOPEDIA_LEVEL_META[depth];
  const children = encyclopediaChildrenOf(entry.id);
  const expanded = opts.expandedIds.includes(entry.id);
  let childrenState: ChildrenState;
  let gapLabel: string | null = null;
  if (meta.terminal) {
    childrenState = 'TERMINAL';
    gapLabel = 'Terminal level — no level below Sub-action by design.';
  } else if (children.length === 0) {
    childrenState = 'DEAD_END_GAP';
    gapLabel =
      `Gap: no ${LEVEL_LABELS[meta.childLevel as EncyclopediaLevel]} ` +
      'records below this record (NO_DATA, never invented).';
  } else if (!levelVisibleInMode(meta.childLevel as string, opts.mode)) {
    childrenState = 'MODE_HIDDEN';
    gapLabel =
      `${children.length} ${LEVEL_LABELS[meta.childLevel as EncyclopediaLevel]} ` +
      `record(s) exist below; ${opts.mode} mode does not show that level.`;
  } else {
    childrenState = expanded ? 'EXPANDED' : 'COLLAPSED';
  }
  const expandable = childrenState === 'EXPANDED' || childrenState === 'COLLAPSED';
  return {
    id: entry.id,
    title: entry.title,
    level: entry.level as EncyclopediaLevel,
    label: LEVEL_LABELS[entry.level as EncyclopediaLevel],
    depth,
    childCount: children.length,
    descendantTotal: descendantCensus(entry.id).total,
    expandable,
    expanded: childrenState === 'EXPANDED',
    childrenState,
    gapLabel,
    favorite: opts.favorites.includes(entry.id),
    truthState: 'UNVERIFIED',
    world: 'DEX and CEX World',
    visibleChildren:
      childrenState === 'EXPANDED'
        ? children.map((c) => navNode(c, opts))
        : [],
  };
}

const withDefaults = (opts: NavOptions = {}): Required<NavOptions> => ({
  mode: opts.mode ?? DEFAULT_ENCYCLOPEDIA_MODE,
  expandedIds: opts.expandedIds ?? [],
  favorites: opts.favorites ?? [],
});

/** Root nav: the 28 recorded families, index order. */
export function rootNav(opts: NavOptions = {}): NavNode[] {
  const o = withDefaults(opts);
  return ENCYCLOPEDIA_INDEX
    .filter((e) => e.level === 'FAMILY')
    .map((e) => navNode(e, o));
}

/** One node by id, or null for an unknown id (never invented). */
export function navNodeFor(id: string, opts: NavOptions = {}): NavNode | null {
  const e = entryOf(id);
  return e ? navNode(e, withDefaults(opts)) : null;
}

/** Pure expand/collapse toggle over the expanded-id list. */
export function toggleExpanded(
  expandedIds: readonly string[],
  id: string,
): string[] {
  return expandedIds.includes(id)
    ? expandedIds.filter((x) => x !== id)
    : [...expandedIds, id];
}

/** Ids to expand so `id` is reachable: its recorded ancestors.
 *  Unknown id expands nothing. */
export function expandPathFor(id: string): string[] {
  return ancestryOf(id).chain.slice(0, -1).map((a) => a.id);
}

/* ---------- 4. Scrollable selector per level ---------- */

export type SelectorState =
  | 'READY'           // options recorded under the selected parent
  | 'AWAITING_PARENT' // no valid parent selected yet
  | 'DEAD_END_GAP'    // parent recorded, zero children: gap
  | 'MODE_HIDDEN';    // level hidden by the current mode

export interface SelectorOption {
  id: string;
  title: string;
  level: EncyclopediaLevel;
  childCount: number;
  deadEnd: boolean;
  favorite: boolean;
}

export interface LevelSelector {
  level: EncyclopediaLevel;
  label: string;
  depth: number;
  /** Universal control shape: one tap picks from a scrollable list. */
  kind: 'selector';
  scrollable: true;
  state: SelectorState;
  options: SelectorOption[];
  optionCount: number;
  selectedId: string | null;
  gapLabel: string | null;
}

/** How much of `path` is a real recorded chain: each entry must
 *  exist, sit at its level, and parent to the previous entry. */
function validPrefixLength(path: readonly string[]): number {
  let n = 0;
  for (let i = 0; i < Math.min(path.length, ENCYCLOPEDIA_LEVELS.length); i++) {
    const e = entryOf(path[i]);
    if (!e || e.level !== ENCYCLOPEDIA_LEVELS[i]) break;
    if (i === 0 ? e.parent !== '' : e.parent !== path[i - 1]) break;
    n += 1;
  }
  return n;
}

/**
 * One scrollable selector per level for a selection path
 * (familyId, majorId, …). Options are always the recorded
 * children of the selected parent — a parent with none yields
 * DEAD_END_GAP with zero options, never filler options.
 */
export function selectorLevels(
  path: readonly string[] = [],
  mode: EncyclopediaMode = DEFAULT_ENCYCLOPEDIA_MODE,
  favorites: readonly string[] = [],
): LevelSelector[] {
  const valid = validPrefixLength(path);
  return ENCYCLOPEDIA_LEVEL_META.map((meta) => {
    const base: LevelSelector = {
      level: meta.level,
      label: meta.label,
      depth: meta.depth,
      kind: 'selector',
      scrollable: true,
      state: 'AWAITING_PARENT',
      options: [],
      optionCount: 0,
      selectedId: meta.depth < valid ? path[meta.depth] : null,
      gapLabel: null,
    };
    if (!levelVisibleInMode(meta.level, mode)) {
      return {
        ...base,
        state: 'MODE_HIDDEN' as const,
        selectedId: null,
        gapLabel: `${meta.label} level exists (${meta.count} records); ${mode} mode does not show it.`,
      };
    }
    let rows: EncyclopediaIndexEntry[] | null = null;
    if (meta.depth === 0) {
      rows = ENCYCLOPEDIA_INDEX.filter((e) => e.level === 'FAMILY');
    } else if (meta.depth - 1 < valid) {
      rows = encyclopediaChildrenOf(path[meta.depth - 1])
        .filter((e) => e.level === meta.level);
    }
    if (rows === null) return base;
    if (rows.length === 0) {
      return {
        ...base,
        state: 'DEAD_END_GAP' as const,
        gapLabel:
          `Gap: the selected ${LEVEL_LABELS[ENCYCLOPEDIA_LEVELS[meta.depth - 1]]} ` +
          `has no recorded ${meta.label} records (NO_DATA, never invented).`,
      };
    }
    const options = rows.map((e) => ({
      id: e.id,
      title: e.title,
      level: meta.level,
      childCount: encyclopediaChildrenOf(e.id).length,
      deadEnd: isDeadEnd(e.id),
      favorite: favorites.includes(e.id),
    }));
    return { ...base, state: 'READY' as const, options, optionCount: options.length };
  });
}

export interface SelectionResult {
  path: string[];
  accepted: boolean;
  reason: string | null;
}

/** Pure selection: picking at a level truncates everything
 *  below it. A pick that is not a recorded child of the
 *  selected parent (or not a family at depth 0) is refused
 *  and the path is returned unchanged. */
export function selectAtLevel(
  path: readonly string[],
  depth: number,
  id: string,
): SelectionResult {
  const unchanged = { path: [...path], accepted: false };
  const e = entryOf(id);
  if (!e) return { ...unchanged, reason: `unknown id ${id}` };
  if (depth < 0 || depth >= ENCYCLOPEDIA_LEVELS.length
    || e.level !== ENCYCLOPEDIA_LEVELS[depth]) {
    return { ...unchanged, reason: `${id} is not a ${LEVEL_LABELS[ENCYCLOPEDIA_LEVELS[depth]] ?? 'valid'} record` };
  }
  if (depth === 0 && e.parent !== '') {
    return { ...unchanged, reason: `${id} is not a root family` };
  }
  if (depth > 0 && (validPrefixLength(path) < depth || e.parent !== path[depth - 1])) {
    return { ...unchanged, reason: `${id} is not a recorded child of the selected parent` };
  }
  return { path: [...path.slice(0, depth), id], accepted: true, reason: null };
}

/* ---------- 5. Breadcrumb ---------- */

export interface BreadcrumbCrumb {
  id: string;
  title: string;
  level: EncyclopediaLevel;
  label: string;
  depth: number;
  visibleInMode: boolean;
}

export interface Breadcrumb {
  state: 'READY' | 'UNKNOWN_ID';
  crumbs: BreadcrumbCrumb[];
  /** Full recorded ancestry, root first. */
  text: string;
  /** Only the crumbs the mode shows (ancestry is not rewritten). */
  visibleText: string;
  unresolvedParent: string | null;
  cycle: boolean;
}

export function breadcrumbFor(
  id: string,
  mode: EncyclopediaMode = DEFAULT_ENCYCLOPEDIA_MODE,
): Breadcrumb {
  const { chain, unresolvedParent, cycle } = ancestryOf(id);
  if (chain.length === 0) {
    return {
      state: 'UNKNOWN_ID', crumbs: [], text: '', visibleText: '',
      unresolvedParent: null, cycle: false,
    };
  }
  const crumbs = chain.map((e) => ({
    id: e.id,
    title: e.title,
    level: e.level as EncyclopediaLevel,
    label: LEVEL_LABELS[e.level as EncyclopediaLevel],
    depth: levelIndex(e.level),
    visibleInMode: levelVisibleInMode(e.level, mode),
  }));
  return {
    state: 'READY',
    crumbs,
    text: crumbs.map((c) => c.title).join(' › '),
    visibleText: crumbs.filter((c) => c.visibleInMode).map((c) => c.title).join(' › '),
    unresolvedParent,
    cycle,
  };
}

/* ---------- 6. Search filter (mode-scoped, favorites-aware) ---------- */

export interface SearchFilterOptions {
  mode?: EncyclopediaMode;
  level?: EncyclopediaLevel | 'ALL';
  favoritesOnly?: boolean;
  favorites?: readonly string[];
  limit?: number;
}

export interface SearchFilterResult {
  query: string;
  mode: EncyclopediaMode;
  /** Exact match total inside the mode's visible levels. */
  total: number;
  shown: number;
  state: 'MATCHES' | 'NO_MATCHES' | 'BROWSE_ALL';
  results: {
    id: string;
    title: string;
    level: EncyclopediaLevel;
    label: string;
    ancestorTitles: string[];
    childCount: number;
    deadEnd: boolean;
    favorite: boolean;
    matchedIn: string[];
    truthState: 'UNVERIFIED';
  }[];
  /** Matches that exist only in mode-hidden levels: counted
   *  honestly, not silently dropped or shown. */
  hiddenByMode: number;
}

export function searchFilter(
  query: string,
  opts: SearchFilterOptions = {},
): SearchFilterResult {
  const mode = opts.mode ?? DEFAULT_ENCYCLOPEDIA_MODE;
  const limit = Math.max(1, Math.min(opts.limit ?? 50, 500));
  const favorites = opts.favorites ?? [];
  const visible = MODE_LEVELS[mode].filter(
    (l) => !opts.level || opts.level === 'ALL' || l === opts.level,
  );
  const facets = searchFacets(query);
  const hiddenByMode = ENCYCLOPEDIA_LEVELS
    .filter((l) => !visible.includes(l)
      && (!opts.level || opts.level === 'ALL' || l === opts.level))
    .reduce((n, l) => n + facets[l], 0);

  let rows: SearchFilterResult['results'] = [];
  let total = 0;
  if (opts.favoritesOnly) {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    for (const id of favorites) {
      const e = entryOf(id);
      if (!e || !visible.includes(e.level as EncyclopediaLevel)) continue;
      const ancestors = ancestryOf(id).chain.slice(0, -1).map((a) => a.title);
      const hay = `${e.title} ${e.definition} ${e.id} ${ancestors.join(' ')}`.toLowerCase();
      if (!tokens.every((t) => hay.includes(t))) continue;
      rows.push({
        id: e.id, title: e.title,
        level: e.level as EncyclopediaLevel,
        label: LEVEL_LABELS[e.level as EncyclopediaLevel],
        ancestorTitles: ancestors,
        childCount: encyclopediaChildrenOf(e.id).length,
        deadEnd: isDeadEnd(e.id),
        favorite: true,
        matchedIn: tokens.length ? ['FAVORITE'] : [],
        truthState: 'UNVERIFIED',
      });
    }
    rows.sort((a, b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id));
    total = rows.length;
    rows = rows.slice(0, limit);
  } else {
    total = visible.reduce((n, l) => n + facets[l], 0);
    const seen = new Set<string>();
    for (const level of visible) {
      for (const r of searchEncyclopedia(query, { level, limit }).results) {
        if (seen.has(r.entry.id)) continue;
        seen.add(r.entry.id);
        rows.push({
          id: r.entry.id, title: r.entry.title,
          level: r.entry.level as EncyclopediaLevel,
          label: LEVEL_LABELS[r.entry.level as EncyclopediaLevel],
          ancestorTitles: r.ancestorTitles,
          childCount: r.childCount,
          deadEnd: isDeadEnd(r.entry.id),
          favorite: favorites.includes(r.entry.id),
          matchedIn: r.matchedIn,
          truthState: 'UNVERIFIED',
        });
      }
    }
    rows = rows.slice(0, limit);
  }
  return {
    query,
    mode,
    total,
    shown: rows.length,
    state: total === 0 ? 'NO_MATCHES'
      : query.trim() === '' ? 'BROWSE_ALL' : 'MATCHES',
    results: rows,
    hiddenByMode,
  };
}

/* ---------- 7. Favorites (local pref, recorded ids only) ---------- */

/** Persistence key for the wiring screen; this module itself
 *  stores nothing (pure), and a favorite never upgrades a
 *  record's truth state. */
export const FAVORITES_STORE_KEY = 'mti6_encyclopedia_favorites_v1';

export interface FavoriteToggle {
  favorites: string[];
  accepted: boolean;
  reason: string | null;
}

export function toggleFavorite(
  favorites: readonly string[],
  id: string,
): FavoriteToggle {
  if (!entryOf(id)) {
    return { favorites: [...favorites], accepted: false, reason: `unknown id ${id}` };
  }
  return {
    favorites: favorites.includes(id)
      ? favorites.filter((x) => x !== id)
      : [...favorites, id],
    accepted: true,
    reason: null,
  };
}

/** Favorite entries in saved order; stale ids are reported as
 *  missing, never replaced with invented records. */
export function favoriteEntries(favorites: readonly string[]): {
  entries: { id: string; title: string; level: EncyclopediaLevel; label: string; breadcrumb: string }[];
  missingIds: string[];
} {
  const entries: ReturnType<typeof favoriteEntries>['entries'] = [];
  const missingIds: string[] = [];
  for (const id of favorites) {
    const e = entryOf(id);
    if (!e) { missingIds.push(id); continue; }
    entries.push({
      id: e.id, title: e.title,
      level: e.level as EncyclopediaLevel,
      label: LEVEL_LABELS[e.level as EncyclopediaLevel],
      breadcrumb: breadcrumbFor(id, 'All').text,
    });
  }
  return { entries, missingIds };
}

/* ---------- 8. Zoom panel ---------- */

export interface ZoomPanel {
  state: 'READY' | 'UNKNOWN_ID';
  id: string | null;
  title: string | null;
  level: EncyclopediaLevel | null;
  label: string | null;
  definition: string | null;
  breadcrumb: Breadcrumb | null;
  childCount: number;
  descendantTotal: number;
  childrenState: ChildrenState | null;
  gapLabel: string | null;
  /** Mode-visible children preview (capped); childCount is exact. */
  childrenPreview: SelectorOption[];
  childrenShown: number;
  favorite: boolean;
  provenance: {
    batch: string;
    sourceFile: string;
    artifactSha256: string | null;
    truthState: 'UNVERIFIED';
    importStatus: 'TAXONOMY_IMPORTED';
    identityAnchor: 'UNKNOWN';
  } | null;
  citation: string | null;
  /** Closing the zoom returns focus to the recorded parent. */
  closeReturnsTo: string | null;
  cue: 'zoom-in';
  visibleEquivalent: string;
  execution: 'DISABLED';
  affectsCanonical: false;
}

export function zoomPanelFor(
  id: string,
  opts: NavOptions & { childPreviewCap?: number } = {},
): ZoomPanel {
  const o = withDefaults(opts);
  const e = entryOf(id);
  if (!e) {
    return {
      state: 'UNKNOWN_ID', id: null, title: null, level: null,
      label: null, definition: null, breadcrumb: null,
      childCount: 0, descendantTotal: 0, childrenState: null,
      gapLabel: 'Unknown id — no record to zoom into (never invented).',
      childrenPreview: [], childrenShown: 0, favorite: false,
      provenance: null, citation: null, closeReturnsTo: null,
      cue: 'zoom-in', visibleEquivalent: 'Zoom refused: unknown record',
      execution: 'DISABLED', affectsCanonical: false,
    };
  }
  const node = navNode(e, o);
  const cap = Math.max(0, Math.min(opts.childPreviewCap ?? 24, 100));
  const childVisible = node.childrenState === 'EXPANDED'
    || node.childrenState === 'COLLAPSED';
  const preview = childVisible
    ? encyclopediaChildrenOf(id).slice(0, cap).map((c) => ({
      id: c.id, title: c.title,
      level: c.level as EncyclopediaLevel,
      childCount: encyclopediaChildrenOf(c.id).length,
      deadEnd: isDeadEnd(c.id),
      favorite: o.favorites.includes(c.id),
    }))
    : [];
  const prov = provenanceOf(e);
  return {
    state: 'READY',
    id: e.id,
    title: e.title,
    level: e.level as EncyclopediaLevel,
    label: node.label,
    definition: e.definition,
    breadcrumb: breadcrumbFor(id, o.mode),
    childCount: node.childCount,
    descendantTotal: node.descendantTotal,
    childrenState: node.childrenState,
    gapLabel: node.gapLabel,
    childrenPreview: preview,
    childrenShown: preview.length,
    favorite: node.favorite,
    provenance: prov ? {
      batch: prov.batch,
      sourceFile: prov.sourceFile,
      artifactSha256: prov.artifactSha256,
      truthState: prov.truthState,
      importStatus: prov.importStatus,
      identityAnchor: prov.identityAnchor,
    } : null,
    citation: o.mode === 'All' ? citationOf(id) : null,
    closeReturnsTo: e.parent || null,
    cue: 'zoom-in',
    visibleEquivalent: `Zoomed into ${e.title} (${node.label}, UNVERIFIED)`,
    execution: 'DISABLED',
    affectsCanonical: false,
  };
}

/** Pure zoom open/close decision for the wiring screen. */
export function zoomTransition(
  currentZoomId: string | null,
  action: { type: 'open'; id: string } | { type: 'close' },
): { zoomedId: string | null; cue: 'zoom-in' | 'zoom-out'; accepted: boolean; visibleEquivalent: string } {
  if (action.type === 'close') {
    return {
      zoomedId: null, cue: 'zoom-out', accepted: currentZoomId !== null,
      visibleEquivalent: 'Zoom closed, back to the hierarchy',
    };
  }
  const e = entryOf(action.id);
  if (!e) {
    return {
      zoomedId: currentZoomId, cue: 'zoom-out', accepted: false,
      visibleEquivalent: 'Zoom refused: unknown record',
    };
  }
  return {
    zoomedId: action.id, cue: 'zoom-in', accepted: true,
    visibleEquivalent: `Zoomed into ${e.title}`,
  };
}

/* ---------- 9. DISCOVERED_BUT_UNCLASSIFIED bucket ---------- */

export const UNCLASSIFIED_BUCKET = {
  id: 'DISCOVERED_BUT_UNCLASSIFIED',
  label: 'Discovered but unclassified',
  world: null,
  detail:
    'Discovered items with no evidenced kind or no valid recorded ' +
    'path wait here. Placement is never guessed; classifying one ' +
    'needs evidence and Daniel approval workflow for canonical truth.',
  affectsCanonical: false,
} as const;

export type DiscoveredKind = 'crypto' | 'non-crypto-money' | 'other' | 'unknown';

export interface DiscoveredItem {
  id: string;
  label: string;
  kind: DiscoveredKind;
  /** Claimed encyclopedia path (familyId …), if any. */
  pathIds?: readonly string[];
}

export interface Placement {
  itemId: string;
  /** 'DEX and CEX World' | 'Earnings' | 'NOT_APPLICABLE' | bucket id. */
  placement: string;
  bucket: 'DISCOVERED_BUT_UNCLASSIFIED' | null;
  encyclopediaEligible: boolean;
  /** Valid recorded depth reached (0 = none). */
  classifiedDepth: number;
  complete: boolean;
  reason: string;
}

/**
 * Taxonomy placement for a discovered item. Crypto with a
 * valid recorded path places in DEX and CEX World at that depth;
 * crypto without one, and unknown kind, go to the bucket.
 * Non-crypto money is Earnings — classified, but never
 * encyclopedia-eligible. An invalid claimed path is never
 * repaired by guessing a parent.
 */
export function classifyDiscoveredItem(item: DiscoveredItem): Placement {
  const base = { itemId: item.id, classifiedDepth: 0, complete: false };
  if (item.kind === 'non-crypto-money') {
    return {
      ...base, placement: classifyMoney('non-crypto-money'), bucket: null,
      encyclopediaEligible: false,
      reason: 'Non-crypto money-making is Earnings, never DEX and CEX World encyclopedia.',
    };
  }
  if (item.kind === 'other') {
    return {
      ...base, placement: classifyMoney('other'), bucket: null,
      encyclopediaEligible: false,
      reason: 'Not a money surface; taxonomy world NOT_APPLICABLE.',
    };
  }
  if (item.kind === 'unknown') {
    return {
      ...base, placement: UNCLASSIFIED_BUCKET.id,
      bucket: 'DISCOVERED_BUT_UNCLASSIFIED', encyclopediaEligible: false,
      reason: 'Kind unknown — classification comes from evidence, never names alone.',
    };
  }
  const path = item.pathIds ?? [];
  const valid = validPrefixLength(path);
  if (valid === 0 || valid !== path.length) {
    return {
      ...base, placement: UNCLASSIFIED_BUCKET.id,
      bucket: 'DISCOVERED_BUT_UNCLASSIFIED', encyclopediaEligible: false,
      classifiedDepth: valid,
      reason: path.length === 0
        ? 'Crypto, but no recorded encyclopedia path evidenced yet.'
        : 'Claimed path does not resolve as a recorded chain; never repaired by guessing.',
    };
  }
  return {
    itemId: item.id,
    placement: classifyMoney('crypto'),
    bucket: null,
    encyclopediaEligible: true,
    classifiedDepth: valid,
    complete: valid === ENCYCLOPEDIA_LEVELS.length,
    reason: `Valid recorded path to ${LEVEL_LABELS[ENCYCLOPEDIA_LEVELS[valid - 1]]} depth.`,
  };
}

/** Bucket view over caller-supplied discovered items only.
 *  An empty supply is a measured zero of the supply, not a
 *  claim about the world; the census is untouched either way. */
export function unclassifiedBucketView(items: readonly DiscoveredItem[]): {
  bucket: typeof UNCLASSIFIED_BUCKET;
  supplied: number;
  bucketed: Placement[];
  placed: Placement[];
  state: 'EMPTY_SUPPLY' | 'HAS_UNCLASSIFIED' | 'ALL_PLACED';
} {
  const placements = items.map(classifyDiscoveredItem);
  const bucketed = placements.filter((p) => p.bucket !== null);
  return {
    bucket: UNCLASSIFIED_BUCKET,
    supplied: items.length,
    bucketed,
    placed: placements.filter((p) => p.bucket === null),
    state: items.length === 0 ? 'EMPTY_SUPPLY'
      : bucketed.length > 0 ? 'HAS_UNCLASSIFIED' : 'ALL_PLACED',
  };
}

/* ---------- 10. Dead-end gaps (measured, honest) ---------- */

export function deadEndGaps(): {
  levels: {
    level: EncyclopediaLevel; label: string; total: number;
    withChildren: number; deadEnds: number;
    sampleDeadEndIds: string[]; gapState: 'GAP_NO_DATA_BELOW' | 'NO_GAPS' | 'TERMINAL_BY_DESIGN';
  }[];
  totalDeadEnds: number;
  terminalRecords: number;
  truthState: 'UNVERIFIED';
  detail: string;
} {
  const d = encyclopediaDeadEnds();
  return {
    levels: d.levels.map((l) => ({
      level: l.level,
      label: LEVEL_LABELS[l.level],
      total: l.total,
      withChildren: l.withChildren,
      deadEnds: l.deadEnds,
      sampleDeadEndIds: l.sampleDeadEndIds,
      gapState: l.childLevel === null ? 'TERMINAL_BY_DESIGN' as const
        : l.deadEnds > 0 ? 'GAP_NO_DATA_BELOW' as const : 'NO_GAPS' as const,
    })),
    totalDeadEnds: d.totalDeadEnds,
    terminalRecords: d.terminalRecords,
    truthState: d.truthState,
    detail:
      'Dead ends are gaps to show (NO_DATA below the record), never ' +
      'children to invent. Filling one needs its own MAP → REVIEW → ' +
      'AUTHORIZE import with provenance.',
  };
}

/* ---------- 11. Universal-control adoption map ---------- */

const DECK_CAPABILITY: Record<string, string> = {
  'encyclopedia.family-filter': 'selectorLevels (one scrollable selector per level)',
  'encyclopedia.search-depth': 'searchFilter (mode-scoped, favorites-aware)',
  'encyclopedia.unverified-labels': 'truthState UNVERIFIED on every node/result/panel',
  'encyclopedia.dead-end-gaps-shown': 'deadEndGaps + DEAD_END_GAP nav/selector states',
  'encyclopedia.bookmarks': 'toggleFavorite / favoriteEntries (local pref)',
  'encyclopedia.reading-mode': 'presentation density only; distinct from Standard/Advanced/All',
};

/** The encyclopedia screen-controls deck + the universal view
 *  mode, each mapped to the pure capability that adopts it.
 *  Derived from the real decks — no control is re-typed. */
export const ENCYCLOPEDIA_UNIVERSAL_CONTROLS = (() => {
  const deck = SCREEN_CONTROL_DECKS.find((d) => d.screenId === 'encyclopedia');
  const viewMode = SETTINGS_FIRST
    .flatMap((g) => g.controls)
    .find((c) => c.id === 'core.view-mode');
  return [
    ...(deck?.controls ?? []).map((c) => ({
      controlId: c.id,
      kind: c.kind,
      state: c.state,
      capability: DECK_CAPABILITY[c.id] ?? 'UNMAPPED',
      adoption: 'CONTRACT_READY' as const,
      wired: false as const,
      affectsCanonical: false as const,
    })),
    {
      controlId: 'core.view-mode',
      kind: 'selector' as const,
      state: viewMode?.state ?? 'MISSING',
      capability: 'modeVisibility (Standard/Advanced/All level + field visibility)',
      adoption: 'CONTRACT_READY' as const,
      wired: false as const,
      affectsCanonical: false as const,
    },
  ];
})();

/* ---------- 12. Validator ---------- */

export function encyclopediaAdoptionProblems(): string[] {
  const bad: string[] = [];
  if (ENCYCLOPEDIA_CENSUS.total !== 2784) bad.push(`census:${ENCYCLOPEDIA_CENSUS.total}!=2784`);
  if (ENCYCLOPEDIA_CENSUS.indexTotal !== ENCYCLOPEDIA_CENSUS.total) {
    bad.push('index-total!=declared-total');
  }
  const expected = [28, 60, 334, 404, 1014, 944];
  ENCYCLOPEDIA_LEVEL_META.forEach((m, i) => {
    if (m.count !== expected[i]) bad.push(`${m.level}:${m.count}!=${expected[i]}`);
    const measured = ENCYCLOPEDIA_INDEX.filter((e) => e.level === m.level).length;
    if (measured !== m.count) bad.push(`${m.level} measured ${measured}!=declared ${m.count}`);
  });
  // Modes nest: Standard ⊂ Advanced ⊂ All, census constant.
  const vis = ENCYCLOPEDIA_MODES.map((m) => modeVisibility(m));
  for (let i = 1; i < vis.length; i++) {
    if (!vis[i - 1].visibleLevels.every((l) => vis[i].visibleLevels.includes(l))) {
      bad.push(`mode-nesting:${vis[i].mode}`);
    }
  }
  if (vis.some((v) => v.censusTotal !== 2784 || !v.showDeadEndGaps)) {
    bad.push('mode-census-or-gap-honesty');
  }
  if (rootNav().length !== 28) bad.push('root-nav!=28 families');
  const selectors = selectorLevels([], 'All');
  if (selectors.length !== 6 || selectors[0].optionCount !== 28
    || selectors[0].state !== 'READY'
    || selectors.slice(1).some((s) => s.state !== 'AWAITING_PARENT')) {
    bad.push('selector-levels-root-shape');
  }
  // Taxonomy strictness.
  if (classifyMoney('crypto') !== 'DEX and CEX World') bad.push('crypto!=DEX and CEX World');
  if (classifyMoney('non-crypto-money') !== 'Earnings') bad.push('non-crypto!=Earnings');
  if (classifyDiscoveredItem({ id: 'x', label: 'x', kind: 'unknown' }).bucket
    !== 'DISCOVERED_BUT_UNCLASSIFIED') bad.push('unknown-not-bucketed');
  if (classifyDiscoveredItem({ id: 'x', label: 'x', kind: 'non-crypto-money' })
    .encyclopediaEligible) bad.push('earnings-encyclopedia-eligible');
  // Dead ends: gaps sum, terminal is not a gap.
  const gaps = deadEndGaps();
  if (gaps.levels.reduce((n, l) => n + l.deadEnds, 0) !== gaps.totalDeadEnds) {
    bad.push('dead-end-sum');
  }
  const terminal = gaps.levels[gaps.levels.length - 1];
  if (terminal.deadEnds !== 0 || terminal.gapState !== 'TERMINAL_BY_DESIGN'
    || gaps.terminalRecords !== 944) bad.push('terminal-mislabelled-as-gap');
  // Favorites refuse unknown ids; zoom refuses unknown ids.
  if (toggleFavorite([], 'no-such-id').accepted) bad.push('favorite-unknown-accepted');
  if (zoomPanelFor('no-such-id').state !== 'UNKNOWN_ID') bad.push('zoom-unknown-not-refused');
  if (breadcrumbFor('no-such-id').state !== 'UNKNOWN_ID') bad.push('breadcrumb-unknown');
  // Universal controls all mapped, none wired, none canonical.
  if (ENCYCLOPEDIA_UNIVERSAL_CONTROLS.length !== 7
    || ENCYCLOPEDIA_UNIVERSAL_CONTROLS.some(
      (c) => c.capability === 'UNMAPPED' || c.wired || c.affectsCanonical)) {
    bad.push('universal-controls-map');
  }
  const viewMode = SETTINGS_FIRST.flatMap((g) => g.controls)
    .find((c) => c.id === 'core.view-mode');
  if (JSON.stringify(viewMode?.options) !== JSON.stringify([...ENCYCLOPEDIA_MODES])) {
    bad.push('view-mode-options-drift');
  }
  if (ENCYCLOPEDIA_ADOPTION.wired || ENCYCLOPEDIA_ADOPTION.canExecute
    || ENCYCLOPEDIA_ADOPTION.execution !== 'DISABLED') bad.push('adoption-honesty');
  return bad;
}
