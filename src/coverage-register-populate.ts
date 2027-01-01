/**
 * Coverage register population model — per country / state / city / town.
 *
 * Pure model, no fetch, no execution. Rows are fed in at whatever
 * granularity is known (a country row, a town row, …) and the register
 * is populated from them:
 *
 *   country ── state ── city ── town        (state = state/province/region)
 *
 * Honesty rules (same law as the rest of MTI6):
 *  - Coverage state is WIRED | CATALOG | FADED | GAP. Bright = wired or
 *    catalogued and usable; faded = known place, waiting on a feed /
 *    sign-up, fully inert; gap = named, nothing connected.
 *  - WIRED requires at least one named source AND a dated evidence
 *    stamp, else it is downgraded to FADED with an issue recorded.
 *    CATALOG requires a named source, else downgraded to GAP.
 *    A claim is never upgraded by this module.
 *  - Population is a number or UNKNOWN (null) — never zero. A missing,
 *    zero, negative or non-finite population becomes UNKNOWN and is
 *    counted separately; it is never summed as 0.
 *  - Missing ancestors of a fed row are synthesized as GAP /
 *    NOT_CONNECTED placeholders (synthesized: true) so a town can be
 *    registered before its state row exists; a later explicit row for
 *    that ancestor upgrades the placeholder in place.
 *  - A place that is not in the register is GAP. An ancestor's state
 *    is reported separately and is NOT inherited as coverage.
 *  - wholeWorldDone is always false here: this module models whatever
 *    rows it is fed, it does not claim the world is covered.
 */

export const COVERAGE_REGISTER_CAN_EXECUTE = false;
export const COVERAGE_REGISTER_NO_FETCH = true;
export const COVERAGE_REGISTER_WHOLE_WORLD_DONE = false;

export type CoverageLevel = 'COUNTRY' | 'STATE' | 'CITY' | 'TOWN';
export type CoverageState = 'WIRED' | 'CATALOG' | 'FADED' | 'GAP';

export const COVERAGE_LEVELS: readonly CoverageLevel[] = [
  'COUNTRY', 'STATE', 'CITY', 'TOWN',
];

export const COVERAGE_LEVEL_DEPTH: Record<CoverageLevel, number> = {
  COUNTRY: 0, STATE: 1, CITY: 2, TOWN: 3,
};

export const COVERAGE_PARENT_LEVEL: Record<CoverageLevel, CoverageLevel | null> = {
  COUNTRY: null, STATE: 'COUNTRY', CITY: 'STATE', TOWN: 'CITY',
};

/** Strongest first; used only to merge duplicate rows, never to upgrade a claim. */
const STATE_RANK: Record<CoverageState, number> = {
  WIRED: 3, CATALOG: 2, FADED: 1, GAP: 0,
};

/** One fed row: a place path plus what is honestly known about it. */
export interface CoveragePlaceInput {
  country: string;
  state?: string | null;
  city?: string | null;
  town?: string | null;
  /** People, or null/omitted for UNKNOWN. Never 0. */
  population?: number | null;
  populationYear?: number | null;
  coverage?: CoverageState;
  /** Named sources behind the coverage claim (feeds, catalogs, links). */
  sources?: string[];
  /** YYYY-MM-DD date the coverage was last evidenced; required for WIRED. */
  evidenceDate?: string | null;
  note?: string;
}

export interface CoverageNode {
  /** Slug path id, e.g. "usa/new-york/new-york-city/bronx". */
  id: string;
  name: string;
  level: CoverageLevel;
  parentId: string | null;
  /** Display names from country down to this place. */
  path: string[];
  population: number | null;
  populationState: 'KNOWN' | 'UNKNOWN';
  populationYear: number | null;
  /** State as fed in, before honesty downgrades. */
  declaredState: CoverageState;
  /** Effective state after downgrades; this is what counts use. */
  state: CoverageState;
  sources: string[];
  evidenceDate: string | null;
  /** True when created only as a missing ancestor placeholder. */
  synthesized: boolean;
  note: string;
  childIds: string[];
}

export interface CoverageRegister {
  nodes: CoverageNode[];
  byId: Record<string, CoverageNode>;
  issues: string[];
  wholeWorldDone: false;
}

export interface CoverageCounts {
  total: number;
  wired: number;
  catalog: number;
  faded: number;
  gap: number;
  byLevel: Record<CoverageLevel, { total: number; wired: number; catalog: number; faded: number; gap: number }>;
  unknownPopulationCount: number;
  /** (wired + catalog) / total, or null when total is 0 (UNKNOWN, not 0). */
  coverageRatio: number | null;
}

export function slugifyPlace(name: string): string {
  return name.trim().toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function coveragePlaceId(pathNames: string[]): string {
  return pathNames.map(slugifyPlace).join('/');
}

function cleanName(v: string | null | undefined): string {
  return typeof v === 'string' ? v.trim() : '';
}

function validEvidenceDate(v: string | null | undefined): string | null {
  if (typeof v !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v.trim());
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1
    && d.getUTCDate() === +m[3] ? v.trim() : null;
}

/** Effective state after honesty downgrades; appends an issue when downgraded. */
function effectiveState(
  declared: CoverageState, sources: string[], evidenceDate: string | null,
  id: string, issues: string[],
): CoverageState {
  if (declared === 'WIRED' && (sources.length === 0 || !evidenceDate)) {
    issues.push(`${id}: WIRED without ${sources.length === 0 ? 'a named source' : 'dated evidence'} — downgraded to FADED`);
    return 'FADED';
  }
  if (declared === 'CATALOG' && sources.length === 0) {
    issues.push(`${id}: CATALOG without a named source — downgraded to GAP`);
    return 'GAP';
  }
  return declared;
}

function blankNode(pathNames: string[], synthesized: boolean): CoverageNode {
  const level = COVERAGE_LEVELS[pathNames.length - 1];
  return {
    id: coveragePlaceId(pathNames),
    name: pathNames[pathNames.length - 1],
    level,
    parentId: pathNames.length > 1 ? coveragePlaceId(pathNames.slice(0, -1)) : null,
    path: [...pathNames],
    population: null,
    populationState: 'UNKNOWN',
    populationYear: null,
    declaredState: 'GAP',
    state: 'GAP',
    sources: [],
    evidenceDate: null,
    synthesized,
    note: synthesized ? 'NOT_CONNECTED — ancestor placeholder, no row fed yet' : '',
    childIds: [],
  };
}

/**
 * Populate a register from fed rows. Rows must give a contiguous path
 * from country down (a town row needs its city, state and country);
 * non-contiguous rows are rejected with an issue, never guessed at.
 * Duplicate rows for one place merge: sources union, strongest declared
 * state wins (then honesty downgrades apply), latest evidence date
 * wins, conflicting known populations keep the larger and are flagged.
 */
export function populateCoverageRegister(
  inputs: CoveragePlaceInput[],
  opts: { synthesizeAncestors?: boolean } = {},
): CoverageRegister {
  const synthesize = opts.synthesizeAncestors !== false;
  const issues: string[] = [];
  const byId: Record<string, CoverageNode> = {};

  const ensureAncestors = (pathNames: string[]): boolean => {
    for (let depth = 1; depth < pathNames.length; depth++) {
      const ancestorPath = pathNames.slice(0, depth);
      const ancestorId = coveragePlaceId(ancestorPath);
      if (!byId[ancestorId]) {
        if (!synthesize) {
          issues.push(`${coveragePlaceId(pathNames)}: missing ancestor ${ancestorId} and synthesizeAncestors is off — row skipped`);
          return false;
        }
        byId[ancestorId] = blankNode(ancestorPath, true);
      }
    }
    return true;
  };

  for (const input of inputs) {
    const names = [input.country, input.state, input.city, input.town].map(cleanName);
    const deepest = names.reduce((acc, n, i) => (n ? i : acc), -1);
    if (deepest < 0 || !names[0]) {
      issues.push('row without a country — skipped');
      continue;
    }
    if (names.slice(0, deepest + 1).some((n) => !n)) {
      issues.push(`${names.filter(Boolean).join(' / ')}: skipped level in path (town needs city, city needs state) — row skipped, place not guessed`);
      continue;
    }
    const pathNames = names.slice(0, deepest + 1);
    const id = coveragePlaceId(pathNames);
    if (!ensureAncestors(pathNames)) continue;

    let population: number | null = null;
    if (input.population !== undefined && input.population !== null) {
      if (typeof input.population === 'number' && Number.isFinite(input.population) && input.population > 0) {
        population = Math.round(input.population);
      } else {
        issues.push(`${id}: population ${String(input.population)} is not a positive number — recorded UNKNOWN, never zero`);
      }
    }
    const sources = [...new Set((input.sources ?? []).map((s) => s.trim()).filter(Boolean))].sort();
    const evidenceDate = validEvidenceDate(input.evidenceDate);
    if (input.evidenceDate && !evidenceDate) {
      issues.push(`${id}: evidenceDate "${input.evidenceDate}" is not a valid YYYY-MM-DD date — ignored`);
    }
    const declared = input.coverage ?? 'GAP';

    const existing = byId[id];
    if (!existing || existing.synthesized) {
      const node = existing ?? blankNode(pathNames, false);
      node.synthesized = false;
      node.population = population;
      node.populationState = population === null ? 'UNKNOWN' : 'KNOWN';
      node.populationYear = population === null ? null : (input.populationYear ?? null);
      node.declaredState = declared;
      node.sources = sources;
      node.evidenceDate = evidenceDate;
      node.state = effectiveState(declared, sources, evidenceDate, id, issues);
      node.note = input.note?.trim()
        || (node.state === 'GAP' ? 'NOT_CONNECTED — named place, nothing connected yet' : '');
      byId[id] = node;
      continue;
    }

    // Duplicate row for a real node: merge, flag conflicts.
    issues.push(`${id}: duplicate row merged`);
    existing.sources = [...new Set([...existing.sources, ...sources])].sort();
    if (STATE_RANK[declared] > STATE_RANK[existing.declaredState]) {
      existing.declaredState = declared;
    }
    if (evidenceDate && (!existing.evidenceDate || evidenceDate > existing.evidenceDate)) {
      existing.evidenceDate = evidenceDate;
    }
    if (population !== null) {
      if (existing.population !== null && existing.population !== population) {
        issues.push(`${id}: conflicting populations ${existing.population} vs ${population} — kept larger, verify source`);
        existing.population = Math.max(existing.population, population);
      } else {
        existing.population = population;
      }
      existing.populationState = 'KNOWN';
      existing.populationYear = input.populationYear ?? existing.populationYear;
    }
    if (input.note?.trim()) existing.note = input.note.trim();
    existing.state = effectiveState(
      existing.declaredState, existing.sources, existing.evidenceDate, id, issues);
  }

  const nodes = Object.values(byId).sort((a, b) =>
    COVERAGE_LEVEL_DEPTH[a.level] - COVERAGE_LEVEL_DEPTH[b.level]
    || a.id.localeCompare(b.id));
  for (const node of nodes) node.childIds = [];
  for (const node of nodes) {
    if (node.parentId && byId[node.parentId]) byId[node.parentId].childIds.push(node.id);
  }
  for (const node of nodes) node.childIds.sort();

  return { nodes, byId, issues, wholeWorldDone: false };
}

/** Re-derive structural problems from a built register (independent of populate). */
export function validateCoverageRegister(register: CoverageRegister): string[] {
  const issues: string[] = [];
  const seen = new Set<string>();
  for (const node of register.nodes) {
    if (seen.has(node.id)) issues.push(`${node.id}: duplicate node id`);
    seen.add(node.id);
    if (node.id !== coveragePlaceId(node.path)) issues.push(`${node.id}: id does not match path`);
    if (COVERAGE_LEVEL_DEPTH[node.level] !== node.path.length - 1) {
      issues.push(`${node.id}: level ${node.level} does not match path depth ${node.path.length}`);
    }
    const parentLevel = COVERAGE_PARENT_LEVEL[node.level];
    if (parentLevel === null) {
      if (node.parentId !== null) issues.push(`${node.id}: country must have no parent`);
    } else {
      const parent = node.parentId ? register.byId[node.parentId] : undefined;
      if (!parent) issues.push(`${node.id}: parent ${String(node.parentId)} missing`);
      else if (parent.level !== parentLevel) {
        issues.push(`${node.id}: parent level ${parent.level}, expected ${parentLevel}`);
      }
    }
    if (node.population !== null && !(node.population > 0)) {
      issues.push(`${node.id}: population must be positive or UNKNOWN, never zero`);
    }
    if ((node.population === null) !== (node.populationState === 'UNKNOWN')) {
      issues.push(`${node.id}: populationState disagrees with population`);
    }
    if (node.state === 'WIRED' && (node.sources.length === 0 || !node.evidenceDate)) {
      issues.push(`${node.id}: WIRED without named source + dated evidence`);
    }
    if (node.state === 'CATALOG' && node.sources.length === 0) {
      issues.push(`${node.id}: CATALOG without a named source`);
    }
    if (node.synthesized && node.state !== 'GAP') {
      issues.push(`${node.id}: synthesized placeholder must stay GAP until a real row is fed`);
    }
  }
  return issues;
}

export function childrenOf(register: CoverageRegister, id: string): CoverageNode[] {
  const node = register.byId[id];
  return node ? node.childIds.map((c) => register.byId[c]) : [];
}

export function descendantsOf(register: CoverageRegister, id: string): CoverageNode[] {
  const out: CoverageNode[] = [];
  const walk = (nodeId: string) => {
    for (const child of childrenOf(register, nodeId)) {
      out.push(child);
      walk(child.id);
    }
  };
  walk(id);
  return out;
}

/** Ancestors from country down to (excluding) the node itself. */
export function ancestorsOf(register: CoverageRegister, id: string): CoverageNode[] {
  const out: CoverageNode[] = [];
  let node = register.byId[id];
  while (node?.parentId) {
    node = register.byId[node.parentId];
    if (node) out.unshift(node);
  }
  return out;
}

/** Exact-name lookup (case-insensitive); same town name in two states stays two nodes. */
export function findPlaces(
  register: CoverageRegister,
  name: string,
  opts: { level?: CoverageLevel; country?: string } = {},
): CoverageNode[] {
  const needle = name.trim().toLowerCase();
  return register.nodes.filter((n) =>
    n.name.toLowerCase() === needle
    && (!opts.level || n.level === opts.level)
    && (!opts.country || n.path[0].toLowerCase() === opts.country.trim().toLowerCase()));
}

/**
 * Coverage for one exact path. A missing place is GAP / NOT_CONNECTED;
 * the nearest registered ancestor is reported separately and its state
 * is never inherited as this place's coverage.
 */
export function coverageForPath(
  register: CoverageRegister,
  pathNames: string[],
): { node: CoverageNode | null; state: CoverageState; nearestAncestor: CoverageNode | null; note: string } {
  const clean = pathNames.map((n) => n.trim()).filter(Boolean);
  const node = register.byId[coveragePlaceId(clean)] ?? null;
  if (node) return { node, state: node.state, nearestAncestor: null, note: node.note };
  let nearestAncestor: CoverageNode | null = null;
  for (let depth = clean.length - 1; depth >= 1 && !nearestAncestor; depth--) {
    nearestAncestor = register.byId[coveragePlaceId(clean.slice(0, depth))] ?? null;
  }
  return {
    node: null,
    state: 'GAP',
    nearestAncestor,
    note: `NOT_CONNECTED — ${clean.join(' / ')} is not in the register`
      + (nearestAncestor
        ? `; nearest registered ancestor ${nearestAncestor.path.join(' / ')} is ${nearestAncestor.state}, not inherited`
        : '; no registered ancestor'),
  };
}

/** Counts over the whole register, or over one subtree (root included). */
export function coverageCounts(register: CoverageRegister, rootId?: string): CoverageCounts {
  const scope = rootId
    ? [register.byId[rootId], ...descendantsOf(register, rootId)].filter(Boolean)
    : register.nodes;
  const byLevel = Object.fromEntries(COVERAGE_LEVELS.map((level) => [
    level, { total: 0, wired: 0, catalog: 0, faded: 0, gap: 0 },
  ])) as CoverageCounts['byLevel'];
  const counts: CoverageCounts = {
    total: scope.length, wired: 0, catalog: 0, faded: 0, gap: 0,
    byLevel, unknownPopulationCount: 0, coverageRatio: null,
  };
  for (const node of scope) {
    const key = node.state.toLowerCase() as 'wired' | 'catalog' | 'faded' | 'gap';
    counts[key] += 1;
    byLevel[node.level].total += 1;
    byLevel[node.level][key] += 1;
    if (node.populationState === 'UNKNOWN') counts.unknownPopulationCount += 1;
  }
  counts.coverageRatio = counts.total === 0
    ? null
    : (counts.wired + counts.catalog) / counts.total;
  return counts;
}

/**
 * Population summed at ONE level only (summing country + town would
 * double-count). UNKNOWN places are counted, never added as zero.
 */
export function populationAtLevel(
  register: CoverageRegister,
  level: CoverageLevel,
  rootId?: string,
): { level: CoverageLevel; knownPopulation: number; knownCount: number; unknownCount: number } {
  const scope = (rootId
    ? [register.byId[rootId], ...descendantsOf(register, rootId)].filter(Boolean)
    : register.nodes).filter((n) => n.level === level);
  let knownPopulation = 0;
  let knownCount = 0;
  let unknownCount = 0;
  for (const node of scope) {
    if (node.population === null) unknownCount += 1;
    else { knownPopulation += node.population; knownCount += 1; }
  }
  return { level, knownPopulation, knownCount, unknownCount };
}

/** Named gaps, optionally at one level — the work queue for populating further. */
export function coverageGaps(
  register: CoverageRegister,
  level?: CoverageLevel,
): CoverageNode[] {
  return register.nodes.filter((n) => n.state === 'GAP' && (!level || n.level === level));
}

export function coverageRegisterSummary(register: CoverageRegister): string {
  const c = coverageCounts(register);
  const perLevel = COVERAGE_LEVELS
    .map((l) => `${l.toLowerCase()} ${c.byLevel[l].total}`).join(', ');
  return `coverage register: ${c.total} places (${perLevel}); `
    + `wired ${c.wired}, catalog ${c.catalog}, faded ${c.faded}, gap ${c.gap}; `
    + `population UNKNOWN for ${c.unknownPopulationCount}; wholeWorldDone false`;
}

/**
 * Seed skeleton: the Bronx pilot path only, honestly GAP with UNKNOWN
 * population. Everything else is populated by feeding real rows —
 * no country/state/city/town coverage is claimed here.
 */
export const COVERAGE_REGISTER_SEED_INPUTS: CoveragePlaceInput[] = [
  {
    country: 'USA', state: 'New York', city: 'New York City', town: 'Bronx',
    population: null, coverage: 'GAP',
    note: 'NOT_CONNECTED — pilot path skeleton only; feed real rows to populate',
  },
];

export function buildSeedCoverageRegister(): CoverageRegister {
  return populateCoverageRegister(COVERAGE_REGISTER_SEED_INPUTS);
}
