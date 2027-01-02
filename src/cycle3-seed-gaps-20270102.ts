/* Jan2 2027 cycle3 Lane C: seed DISCOVERED merge audit +
 * surplus owner-tap queue + camera gap52 / property gap6
 * lawful hunts. DISCOVERED only, official/operator link-out,
 * no scraping/copying/signup/key, execution DISABLED,
 * connected/live 0. URLs verbatim from Jan2 search results.
 * No shared registry/pin edits: integrator folds rows later. */
import { seedFillCounts, SEED_FILL_ROWS, SEED_FILL_SURPLUS }
  from './inventory-seed-fill-20270101.ts';
import { PROVIDER_REGISTRY_SEED, providerRegistryCounts }
  from './provider-registry-2100.ts';

export const CYCLE3_DATE = '2027-01-02' as const;
export const CYCLE3_EXECUTION = 'DISABLED' as const;

/* ---- Seed merge audit (derived, never re-typed) ----
 * Cycle8 fold (Jan2 2027): the fill IS merged. Seed is 2,100
 * unique = base 1,016 + 1,084 DISCOVERED folded into
 * provider-registry-2100 (own freeAccess class, wired/catalog
 * never inflated); every filled id sits in the seed as
 * DISCOVERED, surplus 382 stays beyond target. Consumers of
 * the fill module: this audit + cycle4-seed-merge (2). */
const fill = seedFillCounts();
const seedIds = new Set(PROVIDER_REGISTRY_SEED.map((p) => p.id));
const registryCounts = providerRegistryCounts();
export const SEED_MERGE_AUDIT = {
  target: fill.target,
  seedUnique: registryCounts.seedUnique, // 2100 folded
  baseSeedUnique: registryCounts.baseSeedUnique, // 1016
  partsBefore: fill.partsBefore, // 89+791+131+0disc+1084gap+5 = 2100
  partsAfterFill: fill.partsAfter, // 89+791+131+1084disc+0gap+5
  filledDiscovered: fill.filled,
  filledByAuth: fill.byAuthFilled, // A371 F119 G278 B316
  mergedIntoSeed: SEED_FILL_ROWS.filter((r) => seedIds.has(r.id)).length,
  mergeRemainsRows: fill.filled
    - SEED_FILL_ROWS.filter((r) => seedIds.has(r.id)).length,
  consumerImports: 2, // cycle3-seed-gaps + cycle4-seed-merge
  mergeStepsOwed: [
    'DONE cycle8: 1084 DISCOVERED rows folded into provider-registry-2100 seed (seedUnique 1016->2100, shortfall 1084->0, DISCOVERED freeAccess class)',
    'DONE cycle8: platform-inventory-completeness providers-2100 parts gain discovered bucket (gap 1084->0, discovered 1084, wired/catalog unchanged)',
    'Panel/registry view reads the folded seed via ProviderRegistry2100Panel; DISCOVERED rows stay faded/inert until triaged',
    'A371 keyless: dated probe each before any bright/wired claim; F119+G278 catalog/manual link-out only',
    'B316 filled: owner tap one by one, secure paste Netlify env NAME only, dated TEST LIVE; skip hard captcha/charge/ID',
  ],
} as const;

/* Surplus 382 is BEYOND the 2,100 target (never counted in
 * it) and owner-tap only: B237 free-key + C145 OAuth. Queue
 * order: filled B316 first (inside target), then surplus
 * B237, then surplus C145 last. Total owner-tap owed across
 * both series = 316+237+145 = 698, series never summed into
 * the 2,100. */
export const SURPLUS_TAP_QUEUE = {
  surplusTotal: fill.surplus,
  surplusByAuth: fill.byAuthSurplus, // B237 + C145 = 382
  surplusInTarget: 0,
  queueOrder: [
    { rank: 1, series: 'FILLED_GAP', authClass: 'B', rows: fill.byAuthFilled.B ?? 0 },
    { rank: 2, series: 'SURPLUS_BEYOND_TARGET', authClass: 'B', rows: fill.byAuthSurplus.B ?? 0 },
    { rank: 3, series: 'SURPLUS_BEYOND_TARGET', authClass: 'C', rows: fill.byAuthSurplus.C ?? 0 },
  ],
  ownerTapOwedTotal: (fill.byAuthFilled.B ?? 0) + fill.surplus,
  rule: 'Owner tap only, one by one; secure paste to Netlify env NAME only, dated TEST LIVE; skip on hard captcha/charge/ID; stored is not connected',
} as const;

/* ---- Camera gap hunt: 52 -> 50 catalog, 2 faded candidates
 * do NOT close. Traffic gap stays everywhere (tourist/weather
 * link-out only, stills NEAR-LIVE at best, never LIVE). ---- */
export const CAMERA_HUNT_20270102 = [
  { country: 'Lesotho', name: 'Afriski Mountain Resort (official site; resort cams via aggregators)',
    kind: 'tourist/weather', state: 'CATALOG_LINK_OUT',
    url: 'https://Afriski.net/',
    note: 'Named operator, official homepage link-out; aggregator pages credit resort cams, no direct cam URL verified on official site yet; traffic gap stays' },
  { country: 'Angola', name: 'Hotel Presidente Luanda cam (city-webcams aggregator)',
    kind: 'city/tourist', state: 'CATALOG_LINK_OUT',
    url: 'https://city-webcams.com/angola/hotel-presidente-luanda',
    note: 'Aggregator page, third-party operated, operator direct URL not verified; link/embed at source only, no recording/scraping; traffic gap stays' },
  { country: 'Papua New Guinea', name: 'Windy weather/airport cams via webcam.travel country page',
    kind: 'weather', state: 'FADED_INERT',
    url: 'https://www.webcam.travel/en/country/Papua-New-Guinea_R307866',
    note: 'Aggregator index, individual operators unnamed, free Windy account noted; candidate only, does NOT close gap' },
  { country: 'Mozambique', name: 'APOPO HeroRAT cam (location conflict: Maputo claim vs US ambassador stream)',
    kind: 'wildlife', state: 'FADED_INERT',
    url: 'https://worldcam.tv/de/webcam/apopo-rat-colony-webcam-maputo-mozambique',
    note: 'Aggregator claims Maputo; operator stream describes Aziz as US-based ambassador; location unverified, does NOT close gap' },
] as const;

/* ---- Property gap hunt: remaining original gaps were
 * Comoros, Eritrea, Guinea-Bissau, Afghanistan, North Korea,
 * Kiribati (16 - Jan1 3 - cycle2 7 = 6). Catalog/faded rows
 * below account for 3; 3 stay GAP (no lawful official
 * platform found: Facebook-only / no MLS / no market). ---- */
export const PROPERTY_HUNT_20270102 = [
  { country: 'Afghanistan', name: 'Zarland Real Estate (Kabul)',
    state: 'CATALOG_LINK_OUT', url: 'https://www.zarlandrealestate.com/',
    note: 'Named agency official site, buy/sell/rent Kabul; link-out only, no listings held, terms re-read before wiring' },
  { country: 'Eritrea', name: 'Gezawti Eritrean Real Estate',
    state: 'FADED_INERT', url: 'https://gezawti.com?login=success',
    note: 'Named Asmara agency/search site but crawl stale (~199d); faded until freshness re-verified on official site' },
  { country: 'Comoros', name: 'DMI Immobilier (Djaha Moistoifa Immobilier)',
    state: 'FADED_INERT', url: 'https://www.facebook.com/realestatecomoros/',
    note: 'Registered agency (UCCIA directory) since 2014 but no official website found, social page only; faded, never scraped' },
] as const;
export const PROPERTY_GAP_STILL = [
  { country: 'Guinea-Bissau', reason: 'Agencies found are Facebook-only (IMB/REVU), no official platform site; stays GAP' },
  { country: 'Kiribati', reason: 'No MLS, listings via Facebook/word-of-mouth, demo-only agent page refused; stays GAP' },
  { country: 'North Korea', reason: 'No lawful public property market/platform; stays GAP' },
] as const;

export function cycle3Counts() {
  const camCatalog = CAMERA_HUNT_20270102.filter((r) => r.state === 'CATALOG_LINK_OUT').length;
  const camFaded = CAMERA_HUNT_20270102.length - camCatalog;
  const propCatalog = PROPERTY_HUNT_20270102.filter((r) => r.state === 'CATALOG_LINK_OUT').length;
  const propFaded = PROPERTY_HUNT_20270102.length - propCatalog;
  return {
    seed: {
      target: SEED_MERGE_AUDIT.target,
      partsBeforeSum: Object.values(SEED_MERGE_AUDIT.partsBefore).reduce((s, n) => s + n, 0),
      partsAfterSum: Object.values(SEED_MERGE_AUDIT.partsAfterFill).reduce((s, n) => s + n, 0),
      seedUnique: SEED_MERGE_AUDIT.seedUnique,
      baseSeedUnique: SEED_MERGE_AUDIT.baseSeedUnique,
      filledDiscovered: SEED_MERGE_AUDIT.filledDiscovered,
      mergedIntoSeed: SEED_MERGE_AUDIT.mergedIntoSeed,
      mergeRemainsRows: SEED_MERGE_AUDIT.mergeRemainsRows,
      surplus: SURPLUS_TAP_QUEUE.surplusTotal,
      surplusParts: SURPLUS_TAP_QUEUE.surplusByAuth,
      ownerTapOwedTotal: SURPLUS_TAP_QUEUE.ownerTapOwedTotal,
    },
    camera: { gapBefore: 52, catalogNew: camCatalog, fadedCandidates: camFaded,
      gapAfter: 52 - camCatalog, trafficGapClosed: 0 },
    property: { gapBefore: 6, catalogNew: propCatalog, fadedNew: propFaded,
      gapAfter: PROPERTY_GAP_STILL.length },
    connected: 0, live: 0, execution: CYCLE3_EXECUTION,
  };
}

export function cycle3Problems(): string[] {
  const p: string[] = [];
  const c = cycle3Counts();
  if (c.seed.partsBeforeSum !== 2100 || c.seed.partsAfterSum !== 2100)
    p.push('seed parts do not sum to 2100');
  if (c.seed.baseSeedUnique + c.seed.filledDiscovered !== 2100)
    p.push('base seed + filled != 2100');
  if (c.seed.seedUnique !== 2100)
    p.push('folded seedUnique != 2100');
  if (c.seed.mergedIntoSeed !== c.seed.filledDiscovered
    || c.seed.mergeRemainsRows !== 0)
    p.push('fold incomplete: mergedIntoSeed != filled or remains != 0');
  if (SEED_MERGE_AUDIT.consumerImports < 1)
    p.push('fill module has no consumer');
  if ((c.seed.surplusParts.B ?? 0) + (c.seed.surplusParts.C ?? 0) !== c.seed.surplus)
    p.push('surplus parts do not sum');
  if (SURPLUS_TAP_QUEUE.queueOrder.reduce((s, q) => s + q.rows, 0)
    !== c.seed.ownerTapOwedTotal) p.push('tap queue rows != owner-tap owed');
  if (SEED_FILL_SURPLUS.some((r) => r.authClass !== 'B' && r.authClass !== 'C'))
    p.push('surplus not owner-tap only');
  if (c.camera.gapBefore !== c.camera.catalogNew + c.camera.gapAfter)
    p.push('camera parts do not sum');
  if (c.property.gapBefore !== c.property.catalogNew + c.property.fadedNew + c.property.gapAfter)
    p.push('property parts do not sum');
  for (const r of [...CAMERA_HUNT_20270102, ...PROPERTY_HUNT_20270102]) {
    if (!r.url.startsWith('https://')) p.push(`${r.country} url not https`);
    if (/[?&](api[_-]?key|token|secret|password)=/i.test(r.url))
      p.push(`${r.country} secret-shaped url`);
  }
  const countries = [...CAMERA_HUNT_20270102, ...PROPERTY_HUNT_20270102]
    .map((r) => r.country);
  if (new Set(countries).size !== countries.length) p.push('duplicate hunt country');
  return p;
}
