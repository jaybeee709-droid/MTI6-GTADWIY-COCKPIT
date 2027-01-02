/* REPLAY 2027-01-01 onto c27e294: c27 provider sweeps1-12 (1430) + profiles3065 supersede seed999/shortfall1101 pins; historical. */
/* Bot21/30 inventory fill: providers hunt plan + rows (2026-12-30).
 * Owner: full up provider inventory to 2,100 unique, keyless first.
 * Repo-first: seed is DERIVED from provider-registry-2100 (999
 * unique, shortfall 1,101 at write time); every row below is
 * deduped against that seed by the registry's own normalized id
 * (validator-enforced, test-pinned). Candidates are
 * KEYLESS_CANDIDATE_UNTESTED only: listing connects nothing, no
 * signup, no key fetch, no wallet, no execution. Faded/inert
 * until a dated probe passes; licence UNKNOWN = gap, never wired;
 * keyed = tap queue, owner tap only. Hunt quotas are gross
 * targets before dedupe/triage attrition, never claims.
 * CAN_EXECUTE=false, UNKNOWN never zero. Shared seed/panel rows
 * are integrator-only; seed-ready rows exported below. */
import {
  PROVIDER_REGISTRY_SEED, PROVIDER_IMPORT_LANES, providerRegistryCounts,
} from './provider-registry-2100.ts';
import {
  INVENTORY_FILL_CANDIDATES, INVENTORY_FILL_STATE, inventoryFillNorm,
  type InventoryFillCandidate,
} from './provider-discovered-pool-20270102.ts';
/* Cycle8: candidate rows moved verbatim to the discovered pool
 * (registry folds them as DISCOVERED); re-exported here so
 * existing importers keep working. */
export {
  INVENTORY_FILL_CANDIDATES, INVENTORY_FILL_STATE, inventoryFillNorm,
  type InventoryFillCandidate,
};

export const INVENTORY_FILL_DATE = '2026-12-30' as const;
export const INVENTORY_FILL_CAN_EXECUTE = false as const;
/* ---- Hunt plan: RETIRED as a count-fill (cycle8 fold closed
 * the shortfall with DISCOVERED rows, shortfall 0). Quotas
 * below are the pre-fold gross targets (sum 1,084) kept as
 * triage/surplus hunt lanes only; they no longer sum to a
 * shortfall and must never be quoted as providers owed. ---- */
export interface InventoryFillHuntLane {
  id: string; catalog: string; unit: string; quota: number;
  keylessFilter: string; dedupeKey: string; batch: string;
  evidenceFields: string; stopRule: string;
}
const STOP = 'Skip to next on key/account/captcha/charge/ID demand, 429, or UNKNOWN licence; never evade, never duplicate-account around quota';
const EVIDENCE = 'name, one-sentence function, method, auth class, licence + attribution, quota/limits, coverage, evidence URL, probe date/result';
export const INVENTORY_FILL_HUNT_PLAN: InventoryFillHuntLane[] = [
  { id: 'hunt-mobility-database', catalog: 'Mobility Database', unit: 'distinct transit agency / feed provider', quota: 243, /* Jan2 cycle7 integrator: seed 1014->1016, shortfall 1086->1084, largest quota -2 */
    keylessFilter: 'authentication_type = none only; GTFS/GTFS-RT/GBFS feed URL public', dedupeKey: 'normalized agency name + country (feed ids are not providers)',
    batch: '50 agencies per batch, one country at a time', evidenceFields: EVIDENCE, stopRule: STOP },
  { id: 'hunt-apis-guru', catalog: 'APIs.guru OpenAPI Directory', unit: 'distinct provider domain', quota: 180,
    keylessFilter: 'OpenAPI security empty/absent on read operations, confirmed on provider docs', dedupeKey: 'provider domain, then normalized name vs seed',
    batch: '40 domains per batch', evidenceFields: EVIDENCE, stopRule: STOP },
  { id: 'hunt-public-apis-noauth', catalog: 'public-apis community list (Auth = No subset)', unit: 'distinct API provider', quota: 140,
    keylessFilter: 'Auth column No + HTTPS Yes, re-verified on provider site (list alone never suffices)', dedupeKey: 'normalized provider name vs seed + candidate rows',
    batch: '40 providers per batch', evidenceFields: EVIDENCE, stopRule: STOP },
  { id: 'hunt-open-data-publishers', catalog: 'data.gov / data.europa.eu / national open-data portals', unit: 'distinct publishing agency', quota: 150,
    keylessFilter: 'open licence recorded + keyless API/download (api.data.gov keyed catalog stays tap)', dedupeKey: 'normalized agency name + jurisdiction',
    batch: '30 agencies per portal', evidenceFields: EVIDENCE, stopRule: STOP },
  { id: 'hunt-camera-operators', catalog: 'World camera agency registries', unit: 'distinct DOT / city / business camera operator', quota: 120,
    keylessFilter: 'official public still/HLS/embed with licence; private cameras excluded always', dedupeKey: 'normalized operator name + country; gap countries first (Africa/Asia)',
    batch: '20 operators per batch, stills dated never live video', evidenceFields: EVIDENCE, stopRule: STOP },
  { id: 'hunt-socrata-ckan-publishers', catalog: 'Socrata / CKAN portal federation', unit: 'distinct publishing agency per portal, deduped across portals', quota: 90,
    keylessFilter: 'anonymous SODA/CKAN read; allowlisted dataset ids only, app token never fetched', dedupeKey: 'normalized agency name (same agency on two portals = one provider)',
    batch: '15 portals per batch', evidenceFields: EVIDENCE, stopRule: STOP },
  { id: 'hunt-gbfs-operators', catalog: 'GBFS systems catalog (MobilityData)', unit: 'distinct bike/scooter-share operator', quota: 45,
    keylessFilter: 'public gbfs.json discovery with no auth; operator licence recorded', dedupeKey: 'normalized operator name + city (systems are not providers)',
    batch: '25 operators per batch', evidenceFields: EVIDENCE, stopRule: STOP },
  { id: 'hunt-national-met-hydro', catalog: 'National met/hydro open-data services (WMO members)', unit: 'distinct national service', quota: 40,
    keylessFilter: 'documented keyless API/download + open licence (keyed services to tap queue)', dedupeKey: 'normalized service name + country',
    batch: '10 services per batch', evidenceFields: EVIDENCE, stopRule: STOP },
  { id: 'hunt-stac-publishers', catalog: 'STAC catalog index / EO data publishers', unit: 'distinct catalog publisher', quota: 40,
    keylessFilter: 'keyless STAC catalog read; per-collection licence; requester-pays/signed assets excluded', dedupeKey: 'normalized publisher name (collections are not providers)',
    batch: '10 catalogs per batch', evidenceFields: EVIDENCE, stopRule: STOP },
  { id: 'hunt-biodiversity-publishers', catalog: 'GBIF / ChecklistBank dataset publishers', unit: 'distinct dataset publisher', quota: 36,
    keylessFilter: 'CC0/CC BY datasets with keyless download/API; sensitive-species rules honoured', dedupeKey: 'normalized publisher name (datasets are not providers)',
    batch: '20 publishers per batch', evidenceFields: EVIDENCE, stopRule: STOP },
];

/* ---- Found but NOT keyless: tap / gap, faded inert ----------
 * Cycle8: AEMET/KNMI/Meteostat (tap) and Open Notify/Unpaywall
 * (gap) also sit in the seed as DISCOVERED via sweeps; that
 * claims no key, licence or contact-email use — the tap/gap
 * truth below still governs their next step. */
export interface InventoryFillRow {
  id: string; name: string; disposition: 'TAP' | 'GAP';
  truth: string; nextStep: string;
  faded: true; inert: true; canExecute: false;
}
const R = (r: Omit<InventoryFillRow, 'faded' | 'inert' | 'canExecute'>): InventoryFillRow =>
  ({ ...r, faded: true, inert: true, canExecute: false });

export const INVENTORY_FILL_TAP: InventoryFillRow[] = [
  ['tap-aemet', 'AEMET OpenData', 'Free API key required for Spanish weather data.'],
  ['tap-knmi', 'KNMI Data Platform', 'API key required for Dutch weather datasets.'],
  ['tap-dmi', 'DMI Open Data', 'API key required for Danish weather data.'],
  ['tap-met-office-datahub', 'UK Met Office DataHub', 'Free account/API key required; SMHI/GeoSphere/ECCC keyless legs carry meanwhile.'],
  ['tap-electricity-maps', 'Electricity Maps', 'API key required for grid carbon data; UK Carbon Intensity keyless leg covers GB.'],
  ['tap-acled', 'ACLED', 'Account/API key required for conflict event data; never scrape around it.'],
  ['tap-meteostat', 'Meteostat', 'Key via RapidAPI/account for station weather history.'],
  ['tap-bhl', 'Biodiversity Heritage Library', 'API key required for BHL API v3.'],
].map(([id, name, truth]) => R({ id, name, disposition: 'TAP', truth,
  nextStep: 'Owner tap only: official signup prepared, secure paste to Netlify env name only, dated TEST LIVE; skip on hard captcha/charge/ID beyond ruling.' }));

export const INVENTORY_FILL_GAP: InventoryFillRow[] = [
  ['gap-open-notify', 'Open Notify', 'Keyless ISS endpoints but licence UNKNOWN/unverified; link-out only until terms proven.'],
  ['gap-lorem-picsum', 'Lorem Picsum', 'Keyless placeholder images but per-photo Unsplash licence; never display as ours.'],
  ['gap-stooq', 'Stooq', 'Keyless CSV quotes but reuse terms unclear for display/redistribution; observation link-out only.'],
  ['gap-unpaywall', 'Unpaywall', 'API requires a contact email parameter; no personal email is ever sent by a leg.'],
].map(([id, name, truth]) => R({ id, name, disposition: 'GAP', truth,
  nextStep: 'Licence/terms audit from primary source first; only then propose wiring or tap queue.' }));

/* ---- Candidate rows as folded (cycle8): in-seed candidates
 * carry freeAccess DISCOVERED in the registry; the rest are
 * duplicate-of-sweep names whose sweep row carries the state. */
export const INVENTORY_FILL_SEED_ROWS = INVENTORY_FILL_CANDIDATES.map((c) => ({
  id: c.id, name: c.name, function: c.function,
  connectionMethod: c.connectionMethod, freeAccess: 'DISCOVERED',
  lane: c.lane, relation: c.relation, fallbackGroup: c.fallbackGroup,
  nextProvider: null, source: `inventory-fill-2026-12-30 ${c.evidence}`,
  execution: 'DISABLED',
}));

export function inventoryFillCounts() {
  const seed = providerRegistryCounts();
  const quotaTotal = INVENTORY_FILL_HUNT_PLAN.reduce((s, l) => s + l.quota, 0);
  return {
    seedUnique: seed.seedUnique, target: seed.target,
    shortfall: seed.shortfall, importLanes: PROVIDER_IMPORT_LANES.length,
    candidates: INVENTORY_FILL_CANDIDATES.length,
    huntLanes: INVENTORY_FILL_HUNT_PLAN.length, quotaTotal,
    tap: INVENTORY_FILL_TAP.length, gap: INVENTORY_FILL_GAP.length,
    baseSeedUnique: seed.baseSeedUnique, discovered: seed.discovered,
    candidatesInSeed: INVENTORY_FILL_CANDIDATES
      .filter((c) => PROVIDER_REGISTRY_SEED.some((x) => x.id === c.id)).length,
    projectedIfAllCandidatesPass: seed.seedUnique,
    remainingAfterCandidates: seed.shortfall,
    canExecute: INVENTORY_FILL_CAN_EXECUTE,
  };
}

export function inventoryFillProblems(): string[] {
  const p: string[] = [];
  const seen = new Set<string>();
  for (const c of INVENTORY_FILL_CANDIDATES) {
    if (seen.has(c.id)) p.push(`duplicate candidate ${c.id}`); seen.add(c.id);
    const inSeed = PROVIDER_REGISTRY_SEED.find((x) => x.id === c.id);
    if (inSeed && inSeed.freeAccess !== 'DISCOVERED')
      p.push(`candidate in seed not DISCOVERED: ${c.name}`);
    if (c.id !== inventoryFillNorm(c.name)) p.push(`${c.name} id not normalized`);
    if ((c.function.match(/\./g) ?? []).length !== 1 || !c.function.endsWith('.'))
      p.push(`${c.name} function not one sentence`);
    if (!c.evidence.startsWith('https://')) p.push(`${c.name} evidence not https`);
    if (/api[_-]?key=|token=|secret|password/i.test(c.evidence))
      p.push(`${c.name} secret-shaped evidence url`);
    if (!c.licenceNote || /^UNKNOWN/i.test(c.licenceNote))
      p.push(`${c.name} licence UNKNOWN must be gap, not candidate`);
    if (c.state !== 'KEYLESS_CANDIDATE_UNTESTED' || !c.faded || !c.inert
      || c.canExecute !== false) p.push(`${c.name} state promoted`);
    if (/deepseek/i.test(c.name)) p.push('excluded provider present');
  }
  const counts = inventoryFillCounts();
  if (counts.shortfall !== 0)
    p.push(`shortfall ${counts.shortfall} != 0 after cycle8 fold`);
  if (counts.baseSeedUnique + counts.discovered !== counts.seedUnique)
    p.push('base + discovered != seedUnique');
  if (counts.seedUnique + counts.shortfall !== counts.target)
    p.push('seed + shortfall != target');
  const laneIds = new Set<string>();
  for (const l of INVENTORY_FILL_HUNT_PLAN) {
    if (laneIds.has(l.id)) p.push(`duplicate hunt lane ${l.id}`); laneIds.add(l.id);
    if (!Number.isInteger(l.quota) || l.quota <= 0) p.push(`${l.id} quota`);
    if (!l.keylessFilter || !l.dedupeKey || !l.batch || !l.evidenceFields
      || !/429/.test(l.stopRule)) p.push(`${l.id} incomplete plan row`);
  }
  for (const row of [...INVENTORY_FILL_TAP, ...INVENTORY_FILL_GAP]) {
    if (seen.has(inventoryFillNorm(row.name)))
      p.push(`tap/gap duplicates candidate: ${row.name}`);
    const tapInSeed = PROVIDER_REGISTRY_SEED
      .find((x) => x.id === inventoryFillNorm(row.name));
    if (tapInSeed && tapInSeed.freeAccess !== 'DISCOVERED')
      p.push(`tap/gap in seed not DISCOVERED: ${row.name}`);
    if (!row.faded || !row.inert || row.canExecute !== false)
      p.push(`${row.id} must stay faded/inert`);
  }
  if (INVENTORY_FILL_SEED_ROWS.length !== INVENTORY_FILL_CANDIDATES.length)
    p.push('seed rows != candidates');
  if (INVENTORY_FILL_CAN_EXECUTE !== false) p.push('CAN_EXECUTE promoted');
  return p;
}
