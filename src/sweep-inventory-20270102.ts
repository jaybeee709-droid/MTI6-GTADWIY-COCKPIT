/* Lane F (scaleup, 2027-01-02): sweep pin + 30-list inventory
 * disposition, measured read-only at cycle8 integrate head
 * 3e83830. Snapshot, not a live pin: suite counts move every
 * time a lane lands a *-test.mjs, so the integrator recounts
 * at integration (gap-fill rule: never pin an exact suite
 * count in a lane file). This module imports nothing, fetches
 * nothing, executes nothing. Execution DISABLED.
 *
 * Method: scripts/*-tests?.mjs discovered by the run-all-tests
 * rule (runner excludes itself) counted per commit via
 * git ls-tree; inventory parts/thin derived by bundling
 * src/platform-inventory-completeness.ts to /tmp with a borrowed
 * esbuild (integrate tree has no node_modules — its bundled
 * suites are UNMEASURED in place, never passed by omission);
 * colour-law suite run in place (plain node, no bundle). */

export const SWEEP_INVENTORY_20270102 = {
  date: '2027-01-02',
  base: '3e83830',
  baseLabel: 'cycle8 integrate (read-only)',
  execution: 'DISABLED',
  canExecute: false,
} as const;

/* ---- Slice 1: sweep pin 1062 disposition ----
 * Pin was EXACT at cycle7 631ccf1 (1062 discovered) and stayed
 * exact through cycle8 Lane A 6058e69 + Lane B 5b0d393. Then
 * Lane C and Lane D each landed one suite without re-pinning,
 * and the cycle8 integrator 3e83830 re-pinned profile splits
 * only. Measured at base: 1064 discovered, pin stale by +2.
 * Sole gap-audit violation at 1064: 'sweep-discovered:1064!=1062'
 * (all other derived counts clean; at 1062 violations = []). */
export const SWEEP_PIN = {
  pin: 1062,
  pinExactAt: '631ccf1',
  discoveredAtBase: 1064,
  delta: 2,
  disposition: {
    /** Suites present when the pin was exact. */
    atPin: 1062,
    /** Landed after the pin, not yet re-pinned. */
    addedUnpinned: 2,
    removedSincePin: 0,
    /** atPin + addedUnpinned - removedSincePin. */
    total: 1064,
  },
  addedAfterPin: [
    { suite: 'scripts/cycle8-gaps-20270102-test.mjs', commit: '85d5a55',
      lane: 'cycle8 Lane C (camera/property gaps)' },
    { suite: 'scripts/cycle8-probes-20270102-test.mjs', commit: '0963aee',
      lane: 'cycle8 Lane D (probe ledger)' },
  ],
  /** Every site that must move together in the re-pin commit. */
  pinSites: [
    'src/gap-audit-completion.ts (sweepSuitesDiscovered !== 1062 + history comment)',
    'scripts/gap-audit-completion-test.mjs (sweep === 1062)',
    'scripts/gap-fill-20270101-test.mjs (pin string + discovered === 1062)',
  ],
  failingAtBase: [
    'gap-audit-completion: sweep check + violations-empty check (1 violation)',
    'gap-fill-20270101: gap-audit pin re-pinned check',
  ],
  /* SELF-COUNT: landing this lane's own test suite increments
   * discovered by 1, and every other scaleup suite landing in
   * the same integrate adds 1 more. Re-pin target is therefore
   * a formula, not 1064: 1064 + new suites in that integrate.
   * TS-only landing (no suite) re-pins to 1064. */
  repinFormula: '1064 + new *-test(s).mjs suites landing in the same integrate',
  repinIfThisSuiteLandsAlone: 1065,
} as const;

/* ---- Slice 2: pin risks (named, none silently fixed here) ---- */
export const PIN_RISKS = [
  { id: 'sweep-pin-stale-plus2', severity: 'FAILING',
    risk: 'Pin 1062 vs discovered 1064 at base; 2 suites (cycle8-gaps, cycle8-probes) landed without the same-commit re-pin the run-all-tests header requires.',
    disposition: 'Integrator re-pins all 3 pin sites in the integrate commit, using repinFormula (self-count included).' },
  { id: 'sweep-pin-provenance-misattributed', severity: 'DOC',
    risk: 'History comment credits "+8 to 1062 at cycle5+step4 integrator", but measured: fd8e683 (cycle5+step4) discovered 1061 with pin 1059 (already stale by 2); 1062 first became exact at cycle7 631ccf1 after +1 suite, absorbing the earlier +2 drift. Provenance arithmetic does not re-derive.',
    disposition: 'Correct the history line in the re-pin commit; do not quote +8.' },
  { id: 'docs-banners-1054-stale', severity: 'DOC',
    risk: 'docs/START-HERE-2026-12-14.md + docs/COUNTS-REFRESH-2026-12-15.md banners still quote sweep 1054 (cycle5 laneB, 306a6c9); discovered is not passed, and 1054 is neither current discovered (1064) nor a pass count.',
    disposition: 'Refresh banners in the re-pin commit or mark superseded; never quote 1054 as current.' },
  { id: 'suite-sweep-stale-pin-field-941', severity: 'DOC',
    risk: 'src/gap-fill-20270101.ts SUITE_SWEEP.stalePin = 941 names a pin that no longer exists (actual pin 1062); only discoveredAtBase 941 is load-bearing (test asserts discovered >= 941). Field invites quoting 941 as the pin.',
    disposition: 'Rename/relabel as historical at next touch; value is a floor, not a pin.' },
  { id: 'integrate-tree-no-node-modules', severity: 'UNMEASURED',
    risk: 'Cycle8 integrate tree has no node_modules/esbuild, so every bundled suite (gap-audit, gap-fill, platform-inventory, ...) crashes on load in place. Counts above were measured via borrowed esbuild to /tmp; in-tree they are UNMEASURED, not passed.',
    disposition: 'Integrator installs/links deps before claiming any bundled-suite pass at this head.' },
  { id: 'inventory-hardcoded-stale-text', severity: 'DOC',
    risk: 'Derived parts moved but hardcoded thin/fill text did not: uc-profiles thin "14 profiles vs 999 seed providers" and fill-uc-profiles (seed is now 2100); fill-providers-1101 "import 1,101" (providers gap is 0, discovered 1084 folded); fill-gateway-probes "128 families / 127 rows" (probe defined for only 12 of 160 families; proper-census thin says 147 rows without a probe); method-fetchers + fallback-methods thin "no importing consumer in src/" and fill-method-consumers "zero importers" (inventory test pins exactly 2 importers each: an-ceejl-runtime-consumers + AnSurfacePanel).',
    disposition: 'Re-derive or date-stamp those strings at next inventory touch; parts/thin counts below are measured, the quoted strings are not.' },
  { id: 'cameras-thin-undercounts-gap', severity: 'DOC',
    risk: 'cameras-countries thin names Africa 49 + Asia 37 + North America 15 + Europe 12 = 113 of the 129 gap; 16 gap countries are in no named thin entry.',
    disposition: 'Name the remaining regions or label thin as largest-only.' },
  { id: 'cited-lists-manual-pin', severity: 'WATCH',
    risk: '3 of 30 inventory lists are CITED, not derived (screens-worlds 28, encyclopedia 2784, tool-router-tools 16); each is pinned by test against its source file, so drift fails loudly — but only when the bundled inventory suite can run (see no-node-modules).',
    disposition: 'Keep cited pins; run the suite where deps exist.' },
  { id: 'colour-law-zero-headroom', severity: 'WATCH',
    risk: 'Colour-law ceilings sit exactly at measured counts in all 9 non-zero categories; the next innocent legend/brand/law-string pairing fails the suite. Ruling owed, option A recommended (see COLOUR_LAW); no ceiling raised by this lane.',
    disposition: 'Owner ruling owed (A recommended); do not raise any ceiling without naming the new pairing.' },
] as const;

/* ---- Slice 4 (recorded, not raised): colour-law ruling ----
 * Measured in place at base: honesty-colour-law 57/57 PASS.
 * Options doc: docs/COLOUR-LAW-RULING-OPTIONS-2027-01-02.md
 * (cycle8 Lane B). Status PREPARED, not ruled. This lane
 * records it and raises nothing: no ceiling changed, ruling
 * not re-raised to the owner from here. */
export const COLOUR_LAW = {
  status: 'RULING_OWED',
  recommended: 'A',
  recommendation: 'Ratify the cycle5 ceilings as-is (B1 Chime-accent greying is a separate owner visual choice).',
  doNotRaiseCeilings: true,
  measured: { passed: 57, total: 57 },
  categories: 11,
  categoriesAtCeilingNonZero: 9,
  categoriesZero: 2,
  headroom: 0,
} as const;

/* ---- Slice 3: inventories 30, thin lists ----
 * Measured parts + thin per list at base. Denominators overlap
 * across lists (hookup-matrix 199 = proper-census 199 rows;
 * databases-rows 105 vs global-db-sources 86; cameras-countries
 * 179 country rows vs camera-sources 82 sources) and are NEVER
 * summed across lists. Parts sum to each list total only. */
export interface InventoryRow {
  id: string;
  derivation: 'DERIVED' | 'CITED';
  total: number;
  parts: { wired: number; catalog: number; faded: number;
    discovered: number; gap: number; avoid: number };
  thin: string[];
}
export const INVENTORY_30: InventoryRow[] = [
  { id: 'screens-worlds', derivation: 'CITED', total: 28,
    parts: { wired: 0, catalog: 28, faded: 0, discovered: 0, gap: 0, avoid: 0 },
    thin: ['per-screen bright/faded state unrecorded'] },
  { id: 'screen-ways', derivation: 'DERIVED', total: 35,
    parts: { wired: 20, catalog: 0, faded: 15, discovered: 0, gap: 0, avoid: 0 },
    thin: [] },
  { id: 'dex-cex-areas', derivation: 'DERIVED', total: 35,
    parts: { wired: 0, catalog: 25, faded: 0, discovered: 0, gap: 10, avoid: 0 },
    thin: ['wired = 0 of 35', 'checklist 37 vs registry 35'] },
  { id: 'coin-catalog', derivation: 'DERIVED', total: 127,
    parts: { wired: 0, catalog: 100, faded: 7, discovered: 0, gap: 15, avoid: 5 },
    thin: ['15 DISCOVERED_UNVERIFIED'] },
  { id: 'asset-universe', derivation: 'DERIVED', total: 21,
    parts: { wired: 9, catalog: 10, faded: 0, discovered: 0, gap: 2, avoid: 0 },
    thin: [] },
  { id: 'encyclopedia', derivation: 'CITED', total: 2784,
    parts: { wired: 0, catalog: 2784, faded: 0, discovered: 0, gap: 0, avoid: 0 },
    thin: ['0 verified of 2,784'] },
  { id: 'providers-2100', derivation: 'DERIVED', total: 2100,
    parts: { wired: 89, catalog: 791, faded: 131, discovered: 1084, gap: 0, avoid: 5 },
    thin: ['DISCOVERED 1084 awaiting triage/probe/owner tap', 'Universal connection methods lane: 2 seed rows'] },
  { id: 'keyless-420', derivation: 'DERIVED', total: 420,
    parts: { wired: 25, catalog: 369, faded: 26, discovered: 0, gap: 0, avoid: 0 },
    thin: ['11 duplicate entries'] },
  { id: 'gateway-families', derivation: 'DERIVED', total: 160,
    parts: { wired: 108, catalog: 0, faded: 52, discovered: 0, gap: 0, avoid: 0 },
    thin: ['probe defined for only 12 of 160 families'] },
  { id: 'hookup-matrix', derivation: 'DERIVED', total: 199,
    parts: { wired: 118, catalog: 14, faded: 29, discovered: 0, gap: 38, avoid: 0 },
    thin: [] },
  { id: 'proper-census', derivation: 'DERIVED', total: 199,
    parts: { wired: 49, catalog: 83, faded: 29, discovered: 0, gap: 38, avoid: 0 },
    thin: ['147 rows without a probe definition'] },
  { id: 'master-chain-legs', derivation: 'DERIVED', total: 212,
    parts: { wired: 28, catalog: 124, faded: 38, discovered: 0, gap: 17, avoid: 5 },
    thin: [] },
  { id: 'acquisition-queue', derivation: 'DERIVED', total: 332,
    parts: { wired: 10, catalog: 165, faded: 59, discovered: 0, gap: 93, avoid: 5 },
    thin: ['no answering leg: voice-conversation', 'no answering leg: speech-io', 'no answering leg: avatars-expressions', 'no answering leg: cities-freeroam-drone', 'no answering leg: maritime', 'no answering leg: traffic', 'no answering leg: search-knowledge', 'no answering leg: guardian-security', 'no answering leg: game-world', 'no answering leg: news-civic'] },
  { id: 'cameras-countries', derivation: 'DERIVED', total: 179,
    parts: { wired: 12, catalog: 28, faded: 10, discovered: 0, gap: 129, avoid: 0 },
    thin: ['Africa 49 gap', 'Asia 37 gap', 'North America 15 gap', 'Europe 12 gap'] },
  { id: 'camera-sources', derivation: 'DERIVED', total: 82,
    parts: { wired: 34, catalog: 30, faded: 1, discovered: 0, gap: 17, avoid: 0 },
    thin: ['South America 1 source', 'Africa 2 sources'] },
  { id: 'databases-rows', derivation: 'DERIVED', total: 105,
    parts: { wired: 20, catalog: 35, faded: 28, discovered: 0, gap: 22, avoid: 0 },
    thin: ['zero wired: buildings-3d', 'zero wired: webcam-directories', 'zero wired: oceans', 'zero wired: population', 'zero wired: security', 'zero wired: government-open-data', 'zero wired: property-cadastral', 'zero wired: infrastructure'] },
  { id: 'global-db-sources', derivation: 'DERIVED', total: 86,
    parts: { wired: 28, catalog: 38, faded: 18, discovered: 0, gap: 0, avoid: 2 },
    thin: [] },
  { id: 'connector-catalog', derivation: 'DERIVED', total: 47,
    parts: { wired: 1, catalog: 0, faded: 0, discovered: 0, gap: 46, avoid: 0 },
    thin: ['1 wired of 47'] },
  { id: 'uc-profiles', derivation: 'DERIVED', total: 14,
    parts: { wired: 4, catalog: 5, faded: 3, discovered: 0, gap: 0, avoid: 2 },
    thin: ['14 profiles vs 999 seed providers'] },
  { id: 'method-fetchers', derivation: 'DERIVED', total: 19,
    parts: { wired: 1, catalog: 16, faded: 0, discovered: 0, gap: 2, avoid: 0 },
    thin: ['1 wired-evidenced of 19', 'no importing consumer in src/'] },
  { id: 'fallback-methods', derivation: 'DERIVED', total: 29,
    parts: { wired: 2, catalog: 20, faded: 0, discovered: 0, gap: 7, avoid: 0 },
    thin: ['2 wired-evidenced of 29', 'no importing consumer in src/'] },
  { id: 'resource-az', derivation: 'DERIVED', total: 160,
    parts: { wired: 95, catalog: 48, faded: 15, discovered: 0, gap: 0, avoid: 2 },
    thin: ['US station gas prices NO_DATA', 'live stock quotes key-tap only', 'translation self-host owed', 'per-town RSS catalog growing — GDELT covers gaps', 'housing prices link-out only'] },
  { id: 'inventory-az-boxes', derivation: 'DERIVED', total: 48,
    parts: { wired: 0, catalog: 48, faded: 0, discovered: 0, gap: 0, avoid: 0 },
    thin: ['0 wired — cards, not connections'] },
  { id: 'bots-roster', derivation: 'DERIVED', total: 22,
    parts: { wired: 0, catalog: 22, faded: 0, discovered: 0, gap: 0, avoid: 0 },
    thin: ['only 3 approved worker names; rest NAME_PENDING'] },
  { id: 'tool-router-tools', derivation: 'CITED', total: 16,
    parts: { wired: 0, catalog: 0, faded: 16, discovered: 0, gap: 0, avoid: 0 },
    thin: ['0 available until owner confirms grants'] },
  { id: 'miss-nothing', derivation: 'DERIVED', total: 589,
    parts: { wired: 78, catalog: 278, faded: 110, discovered: 0, gap: 95, avoid: 28 },
    thin: [] },
  { id: 'owner-tap-queue', derivation: 'DERIVED', total: 63,
    parts: { wired: 0, catalog: 0, faded: 63, discovered: 0, gap: 0, avoid: 0 },
    thin: ['all entries await owner tap; none wired by listing'] },
  { id: 'keyless-hookups-20261230', derivation: 'DERIVED', total: 62,
    parts: { wired: 27, catalog: 0, faded: 20, discovered: 0, gap: 12, avoid: 3 },
    thin: [] },
  { id: 'api-acquisition-legs', derivation: 'DERIVED', total: 104,
    parts: { wired: 54, catalog: 0, faded: 33, discovered: 0, gap: 0, avoid: 17 },
    thin: [] },
  { id: 'key-seams', derivation: 'DERIVED', total: 82,
    parts: { wired: 0, catalog: 19, faded: 0, discovered: 0, gap: 63, avoid: 0 },
    thin: ['63 provider seams missing from the registry'] },
];

export const INVENTORY_COUNTS = {
  lists: 30,
  derived: 27,
  cited: 3,
  listsWithGap: 16,
  listsWithThin: 22,
  listsThinEmpty: 8,
  thinEntries: 50,
  listsWiredZero: 9,
  validatorProblemsAtBase: 0,
} as const;

/** Lists with no thin entry named (8). Six are validator-exempt
 *  in platform-inventory-completeness; global-db-sources and
 *  api-acquisition-legs have gap 0 and wired > 0. Thin-empty is
 *  not thin-free: hookup-matrix gap 38, master-chain-legs gap
 *  17, miss-nothing gap 95 carry no thin entry. */
export const THIN_EMPTY_LISTS = [
  'screen-ways', 'asset-universe', 'hookup-matrix',
  'master-chain-legs', 'global-db-sources', 'miss-nothing',
  'keyless-hookups-20261230', 'api-acquisition-legs',
] as const;

/** Wired = 0 lists (9): catalog/faded/gap only, nothing bright. */
export const WIRED_ZERO_LISTS = [
  'screens-worlds', 'dex-cex-areas', 'coin-catalog',
  'encyclopedia', 'inventory-az-boxes', 'bots-roster',
  'tool-router-tools', 'owner-tap-queue', 'key-seams',
] as const;

export function sweepInventoryProblems(
  rows: InventoryRow[] = INVENTORY_30,
): string[] {
  const bad: string[] = [];
  const d = SWEEP_PIN.disposition;
  if (d.atPin + d.addedUnpinned - d.removedSincePin !== d.total)
    bad.push('sweep-disposition-sum');
  if (d.total !== SWEEP_PIN.discoveredAtBase)
    bad.push('sweep-total-vs-discovered');
  if (SWEEP_PIN.pin + SWEEP_PIN.delta !== SWEEP_PIN.discoveredAtBase)
    bad.push('sweep-pin-plus-delta');
  if (SWEEP_PIN.addedAfterPin.length !== d.addedUnpinned)
    bad.push('sweep-added-named-count');
  if (rows.length !== INVENTORY_COUNTS.lists)
    bad.push(`inventory-lists:${rows.length}`);
  const derived = rows.filter((r) => r.derivation === 'DERIVED').length;
  const cited = rows.filter((r) => r.derivation === 'CITED').length;
  if (derived + cited !== rows.length) bad.push('inventory-derivation-sum');
  if (derived !== INVENTORY_COUNTS.derived
    || cited !== INVENTORY_COUNTS.cited)
    bad.push(`inventory-derivation:${derived}+${cited}`);
  const ids = new Set<string>();
  for (const r of rows) {
    if (ids.has(r.id)) bad.push(`dup:${r.id}`);
    ids.add(r.id);
    const p = r.parts;
    const sum = p.wired + p.catalog + p.faded + p.discovered
      + p.gap + p.avoid;
    if (sum !== r.total) bad.push(`parts-sum:${r.id}:${sum}!=${r.total}`);
    for (const [k, v] of Object.entries(p))
      if (!Number.isInteger(v) || v < 0) bad.push(`part:${r.id}:${k}`);
  }
  const withGap = rows.filter((r) => r.parts.gap > 0).length;
  const withThin = rows.filter((r) => r.thin.length > 0).length;
  const thinEntries = rows.reduce((s, r) => s + r.thin.length, 0);
  const wiredZero = rows.filter((r) => r.parts.wired === 0).length;
  if (withGap !== INVENTORY_COUNTS.listsWithGap)
    bad.push(`lists-with-gap:${withGap}`);
  if (withThin + INVENTORY_COUNTS.listsThinEmpty !== rows.length)
    bad.push('thin-split-sum');
  if (withThin !== INVENTORY_COUNTS.listsWithThin)
    bad.push(`lists-with-thin:${withThin}`);
  if (thinEntries !== INVENTORY_COUNTS.thinEntries)
    bad.push(`thin-entries:${thinEntries}`);
  if (wiredZero !== INVENTORY_COUNTS.listsWiredZero)
    bad.push(`wired-zero:${wiredZero}`);
  for (const id of THIN_EMPTY_LISTS) {
    const r = rows.find((x) => x.id === id);
    if (!r || r.thin.length !== 0) bad.push(`thin-empty:${id}`);
  }
  for (const id of WIRED_ZERO_LISTS) {
    const r = rows.find((x) => x.id === id);
    if (!r || r.parts.wired !== 0) bad.push(`wired-zero-list:${id}`);
  }
  if (COLOUR_LAW.categoriesAtCeilingNonZero + COLOUR_LAW.categoriesZero
    !== COLOUR_LAW.categories)
    bad.push('colour-categories-sum');
  if (COLOUR_LAW.measured.passed !== COLOUR_LAW.measured.total)
    bad.push('colour-measured');
  if (SWEEP_INVENTORY_20270102.canExecute !== false)
    bad.push('can-execute');
  return bad;
}

export function sweepInventory20270102CanExecute(): false { return false; }
