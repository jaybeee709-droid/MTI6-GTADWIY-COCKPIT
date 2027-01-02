/* MTI6 smart-next Lane D 2027-01-01 (base de58e6f): sweep/bundle/
 * gaps audit model. Dated pins recounted live by
 * scripts/gap-fill-20270101-test.mjs against the existing catalogs;
 * this module imports nothing (wiring it must not drag 1,430 sweep
 * rows or the property catalogs into a chunk). DISCOVERED only:
 * no scraping, no signup/key/probe/fetch, official links only,
 * connected/live 0, execution DISABLED. Companion doc:
 * docs/SMARTNEXT-SWEEP-BUNDLE-2027-01-01.md. */

export const GAP_FILL_20270101_EXECUTION = 'DISABLED' as const;
export function gapFill20270101CanExecute(): false { return false; }

/* Provider sweeps 1-12: header claims recounted row-by-row.
 * 128+123+77+139+123+107+133 = 830 (sweep7 era, the stale pin);
 * +121+119+120+120+120 = 1430. Names unique across all 12. */
export const SWEEP_ROWS_BY_FILE = [
  ['provider-sweep-20261231.ts', 128], ['provider-sweep2-20261231.ts', 123],
  ['provider-sweep3-thin-20261231.ts', 77], ['provider-sweep4-20261231.ts', 139],
  ['provider-sweep5-20261231.ts', 123], ['provider-sweep6-20261231.ts', 107],
  ['provider-sweep7-20261231.ts', 133], ['provider-sweep8-20261231.ts', 121],
  ['provider-sweep9-20261231.ts', 119], ['provider-sweep10-20261231.ts', 120],
  ['provider-sweep11-20270101.ts', 120], ['provider-sweep12-20270101.ts', 120],
] as const;
export const SWEEP_CLAIMED_TOTAL = 1430;
export const SWEEP_STALE_PIN_830 = {
  value: 830, era: 'after sweep7 (2026-12-31)',
  stillPinnedIn: ['src/connector-matrix-recount2-20261231.ts',
    'src/connector-profiles-batch10.ts', 'src/inventory-batch7-20261231.ts'],
  verdict: 'historical snapshot, internally consistent; NEVER quote as current sweep total',
} as const;
/* Test-suite sweep: run-all-tests --list measured 930 discovered at
 * de58e6f, already 934 while this lane ran (parallel lanes landing
 * suites). gap-audit-completion still pins 794 — stale by 136+;
 * integrator re-pins in the commit that lands suites, per
 * run-all-tests header rule. Never pin an exact suite count in a
 * lane file; recount at integration. */
export const SUITE_SWEEP = {
  discoveredAtBase: 941, stalePin: 941,
  stalePinIn: 'src/gap-audit-completion.ts (sweepSuitesDiscovered)',
} as const;

/* Bundle ceilings (scripts/bundle-budget.mjs) — never raised here. */
export const BUNDLE_CEILINGS_GZIP_KB = {
  entry: 665, totalJs: 1680, totalCss: 16, largestChunk: 665,
  walletconnect: 665, precacheJsCss: 680, largestWorldChunk: 160,
  worldChunkCount: 76,
} as const;
/* Safe trim steps, ranked safe-first. One variable per build:
 * build -> bundle-budget --json -> bundle-rootcause-test (SCCs, jsx
 * provider, boot gzip) -> route-smoke -> 360px/preview mount; a step
 * adding an SCC or breaking mount is reverted, not patched over.
 * Root cause (docs/BUNDLE-ROOTCAUSE-2026-12-30.md, re-verified in
 * vite.config.ts at de58e6f): manualChunks guard covers the lazy
 * ROOT only, shared deps (react/jsx-runtime) park in hash groups,
 * walkthroughs/core-registry rules unguarded, isEntryReachable memo
 * order-dependent, experimentalMinChunkSize 320000 merges shared
 * code into arbitrary groups -> circular chunk SCCs -> the Dec 29
 * `reading 'jsx'` mount break. Chunking moves bytes; it does not
 * close totalJs (content weight, owner-ruling territory). */
export const BUNDLE_TRIM_STEPS = [
  { rank: 1, id: 'vendor-react-leaf', risk: 'LOW',
    step: 'manualChunks FIRST rule: node_modules react/react-dom/react-jsx-runtime/scheduler -> vendor-react (true leaf, cannot join an SCC; jsx never hash-group-hosted again). Measure zustand with it, do not assume.',
    gate: 'SCC count not up, jsx provider = vendor-react, boot gzip ~flat, smoke + mount pass' },
  { rank: 2, id: 'vendor-icons-leaf', risk: 'LOW',
    step: 'lucide-react -> vendor-icons IF measurement shows icons parked in groups/walkthroughs (entry imports symbols from walkthroughs today). Keep core-registry (proven leaf). No src-data shared chunks yet.',
    gate: 'entry static imports shrink or flat; no new SCC' },
  { rank: 3, id: 'fix-or-delete-entry-guard', risk: 'LOW-MED',
    step: 'Replace isEntryReachable per-query memo (order-dependent under cycles) with one forward reachability set from entry; apply to EVERY forced rule (core-registry, walkthroughs), not only hash roots. Dead roots Gener8/TopCashbackWalkthroughPanel (walkthrough rule wins first) removed or documented.',
    gate: 'guard fixture in bundle-rootcause-test updated same commit; chunk assignment diff reviewed' },
  { rank: 4, id: 'drop-hash-grouping', risk: 'MED',
    step: 'Remove hash(basename)%24 grouping; let Rollup split on dynamic-import boundaries. Keep walkthroughs rule only if it leaves the boot closure after steps 1-2, else drop it (EarningsWorld lazy boundary owns panels).',
    gate: 'zero SCCs, worldChunks <= 76, largestWorld dissolves below 160' },
  { rank: 5, id: 'lower-min-chunk-size-stepwise', risk: 'MED',
    step: 'experimentalMinChunkSize 320000 -> 120000 -> 60000 -> 0, ONE value per build, only AFTER step 1 (Dec 29: lowering first detonated mount).',
    gate: 'per-step budget JSON + SCC + smoke + mount; revert single step on any regression' },
  { rank: 6, id: 'honest-boot-metric', risk: 'LOW',
    step: 'bundle-budget precache counts boot closure (entry + modulepreloads in dist/index.html, what the SW precaches), not entry-only. Ceiling change itself is an owner ruling; until then quote boot gzip beside precache.',
    gate: 'metric matches rootcause guard boot number on same dist' },
  { rank: 7, id: 'content-trim-owner-gated', risk: 'OWNER',
    step: 'totalJs/css only via content: lazy-fetched catalog JSON, avatar .webp assets (not base64), hls.js external, CSS consolidation. Each needs its ruling; no regrouping variant closes totalJs.',
    gate: 'owner ruling per item; ceilings still never raised' },
] as const;
export const BUNDLE_TRIM_FORBIDDEN = [
  'add LAZY_GROUP_ROOTS / change hash / change group count (re-rolls SCC dice)',
  'lower experimentalMinChunkSize before vendor-react leaf lands',
  'raise any ceiling in BUNDLE_CEILINGS_GZIP_KB',
  'quote entry/precache WITHIN without boot-closure gzip',
  'treat route-smoke PASS as browser mount proof (esbuild IIFE != native ESM init order)',
] as const;

/* Camera gap: 179 spine -> dedupe 129 -> gap2 74 -> gap3 57 ->
 * gap4 53 (4 LINK_OUT city/tourist/weather rows, trafficGapClosed 0).
 * Lawful fill candidates FROM EXISTING CATALOGS: zero new lawful
 * traffic rows exist in-repo for these 53 — every in-repo mention is
 * a documented GAP/enforcement/aggregator row. Buckets = next lawful
 * action, DISCOVERED, official operator link-out only, no scraping,
 * enforcement/surveillance refused, aggregator stills never LIVE. */
export const CAMERA_GAP_53_BUCKETS = [
  { id: 'aggregator-stills-verify-operator', countries: ['Lesotho', 'Madagascar', 'Mozambique', 'Uganda'],
    next: 'operator-verify the aggregator stills (gap4 header: not operator-verified); catalogue LINK_OUT only if a named public operator + official URL is confirmed, else stays GAP' },
  { id: 'app-only-internal-no-public', countries: ['Bangladesh', 'Cuba', 'Haiti', 'Kuwait', 'Mongolia', 'North Korea', 'Qatar', 'Yemen'],
    next: 'app-only (Mongolia) / internal enforcement (Qatar/Kuwait/Bangladesh) / no public cam found (North Korea/Yemen/Cuba/Haiti): stays GAP; recheck only for a public operator portal, never enforcement feeds' },
  { id: 'documented-no-public-found', countries: ['Algeria', 'Bhutan', 'Brunei', 'Suriname', 'Turkmenistan'],
    next: 'historical GAP_NO_PUBLIC_FOUND rows (camera-gap-africa/asia/sa, Dec 30): dated recheck of the named authority (e.g. Algerienne des Autoroutes) for a public portal; no aggregator substitution' },
  { id: 'no-operator-row-in-catalogs', countries: [
      'Afghanistan', 'Angola', 'Benin', 'Burkina Faso', 'Burundi', 'Cameroon',
      'Central African Rep.', 'Chad', 'Congo', 'Côte d\'Ivoire', 'Djibouti',
      'Eq. Guinea', 'Eritrea', 'Fr. S. Antarctic Lands', 'Gabon', 'Gambia',
      'Guinea', 'Guinea-Bissau', 'Liberia', 'Libya', 'Mali', 'Mauritania',
      'Myanmar', 'Niger', 'Papua New Guinea', 'S. Sudan', 'Sierra Leone',
      'Solomon Is.', 'Somalia', 'Somaliland', 'Sudan', 'Syria', 'Timor-Leste',
      'Togo', 'W. Sahara', 'eSwatini'],
    next: 'no operator row in any camera catalog at de58e6f: hunt national road/weather/port authority public cams first (official link-out), then named city/tourist operator; UNKNOWN never zero' },
] as const;

/* Property gap: base property-platforms 326 = wired 0 + catalog 249
 * + faded 7 + gap 70 (gap by region Africa 40, LatAm 12, APAC 8,
 * Oceania 7, Middle East 2, Europe 1). Regional fill modules already
 * in-repo cover 54 of the 70 gap countries but are NOT folded into
 * the base counts — integrator folds counts, never sums both series.
 * Remaining original gaps 16; plus 21 unmapped-entity gaps the base
 * never counted (Europe microstates 3, Oceania entities 11, LatAm 7).
 * Discrepancy flagged: property-me-fill counts gapBefore 3 vs base
 * Middle East gap 2 — recount at fold time, do not average. */
export const PROPERTY_GAP = {
  base: { wired: 0, catalog: 249, faded: 7, gap: 70, total: 326 },
  filledByExistingFills: 54,
  remainingOriginalGaps: [
    'Burundi', 'Cape Verde', 'Comoros', 'Equatorial Guinea', 'Eritrea',
    'Eswatini', 'Guinea-Bissau', 'Lesotho', 'Seychelles', 'South Sudan',
    'Haiti', 'Suriname', 'Afghanistan', 'North Korea', 'Timor-Leste',
    'Kiribati'],
  unmappedEntityGaps: [
    'Liechtenstein', 'San Marino', 'Vatican City',
    'Tuvalu', 'Nauru', 'Palau', 'Marshall Islands',
    'Federated States of Micronesia', 'Niue', 'Wallis and Futuna',
    'Northern Mariana Islands', 'Tokelau', 'Norfolk Island',
    'Pitcairn Islands',
    'Antigua and Barbuda', 'Dominica', 'Grenada', 'Guatemala',
    'Saint Kitts and Nevis', 'Saint Lucia',
    'Saint Vincent and the Grenadines'],
  lawfulCandidates: [
    'Global portals already catalogued (Properstar, ListGlobally, Mansion Global, Christies/Sothebys Intl) as LINK_OUT for remaining-gap countries — reference, never re-type; town entered on official site',
    'Named single-agency/franchise official sites already noted in fill rows (e.g. Pam Golding Eswatini) — verify official homepage, catalogue CATALOG link-out, no listings held',
    'Government housing/land notices + local classifieds for customary-tenure entities (Oceania notes) — official link only, terms re-read before any wiring',
    'NZ/French-overseas portal sections for Niue/Wallis and Futuna (fill notes) — official section link, DISCOVERED until terms read',
  ],
  meGapDiscrepancy: 'RESOLVED scope difference: ME fill 17 incl Palestine unmapped outside 326; gapBefore 3 = Yemen+Syria (base gap 2 in 54/70) + Palestine unmapped fill; unmappedFilled 9 + unmappedGap 21 = 30',
} as const;

export function gapFill20270101Counts() {
  const sweepTotal = SWEEP_ROWS_BY_FILE.reduce((s, [, n]) => s + n, 0);
  const cameraGap = CAMERA_GAP_53_BUCKETS.reduce((s, b) => s + b.countries.length, 0);
  return {
    sweepTotal, sweepFiles: SWEEP_ROWS_BY_FILE.length,
    cameraGap, cameraBuckets: CAMERA_GAP_53_BUCKETS.length,
    propertyBaseTotal: PROPERTY_GAP.base.wired + PROPERTY_GAP.base.catalog
      + PROPERTY_GAP.base.faded + PROPERTY_GAP.base.gap,
    propertyGap: PROPERTY_GAP.base.gap,
    propertyFilled: PROPERTY_GAP.filledByExistingFills,
    propertyRemaining: PROPERTY_GAP.remainingOriginalGaps.length,
    propertyUnmapped: PROPERTY_GAP.unmappedEntityGaps.length,
    trimSteps: BUNDLE_TRIM_STEPS.length,
    connected: 0, live: 0, execution: GAP_FILL_20270101_EXECUTION,
  };
}

export function gapFill20270101Problems(): string[] {
  const out: string[] = [];
  const c = gapFill20270101Counts();
  if (c.sweepTotal !== SWEEP_CLAIMED_TOTAL) out.push(`sweep ${c.sweepTotal}!=${SWEEP_CLAIMED_TOTAL}`);
  if (SWEEP_ROWS_BY_FILE.slice(0, 7).reduce((s, [, n]) => s + n, 0) !== SWEEP_STALE_PIN_830.value)
    out.push('sweep7 subtotal != stale pin 830');
  if (c.cameraGap !== 53) out.push(`camera gap buckets sum ${c.cameraGap}!=53`);
  const camNames = CAMERA_GAP_53_BUCKETS.flatMap((b) => [...b.countries]);
  if (new Set(camNames).size !== camNames.length) out.push('camera gap country duplicated across buckets');
  if (c.propertyBaseTotal !== PROPERTY_GAP.base.total) out.push('property base partition != 326');
  if (c.propertyFilled + c.propertyRemaining !== c.propertyGap)
    out.push(`property filled+remaining ${c.propertyFilled}+${c.propertyRemaining}!=gap ${c.propertyGap}`);
  const propNames = [...PROPERTY_GAP.remainingOriginalGaps, ...PROPERTY_GAP.unmappedEntityGaps];
  if (new Set(propNames).size !== propNames.length) out.push('property gap country duplicated');
  const ranks = BUNDLE_TRIM_STEPS.map((s) => s.rank);
  if (JSON.stringify(ranks) !== JSON.stringify(ranks.map((_, i) => i + 1)))
    out.push('trim steps not ranked 1..n safe-first');
  if (BUNDLE_CEILINGS_GZIP_KB.totalJs !== 1680 || BUNDLE_CEILINGS_GZIP_KB.entry !== 665)
    out.push('ceiling moved');
  if (gapFill20270101CanExecute() !== false) out.push('execution not DISABLED');
  return out;
}
