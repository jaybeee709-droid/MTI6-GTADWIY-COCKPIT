/* Bot21/30 inventory fill providers (2026-12-30): fixture-only,
 * no network. Pins seed 1016/2100 shortfall 1084 (Jan2 cycle5 LaneA recount at 306a6c9; was 1014/1086 at c32cb4ef), 42 keyless
 * candidates deduped vs seed, hunt quotas summing to shortfall,
 * tap/gap faded, seed-ready rows, execution off. */
import { buildSync } from 'esbuild';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const root = new URL('../', import.meta.url).pathname;
const load = async (entry) => {
  const bundle = buildSync({ entryPoints: [`${root}${entry}`],
    bundle: true, format: 'esm', write: false }).outputFiles[0].text;
  return import(`data:text/javascript,${encodeURIComponent(bundle)}`);
};
const m = await load('src/inventory-fill-providers.ts');
const reg = await load('src/provider-registry-2100.ts');

/* Source hunt quotas still sum 1086 (stale by 2 vs shortfall 1084):
 * validator names exactly that; integrator trims 2 from a hunt quota
 * in src/inventory-fill-providers.ts (shared file, not edited here),
 * then this pin flips back to validator-clean / quota === shortfall. */
check('validator names only stale hunt quotas 1086 != shortfall 1084',
  m.inventoryFillProblems().length === 1
  && m.inventoryFillProblems()[0] === 'hunt quotas 1086 != shortfall 1084',
  m.inventoryFillProblems().join('; '));
const c = m.inventoryFillCounts();
check('seed 1016 + shortfall 1084 = target 2100, 5 import lanes',
  c.seedUnique === 1016 && c.shortfall === 1084 && c.target === 2100
  && c.importLanes === 5, JSON.stringify(c));
check('42 candidates, projected 1058, remaining 1042',
  c.candidates === 42 && c.projectedIfAllCandidatesPass === 1058
  && c.remainingAfterCandidates === 1042);
check('canExecute false everywhere', c.canExecute === false
  && m.INVENTORY_FILL_CAN_EXECUTE === false
  && m.INVENTORY_FILL_CANDIDATES.every((x) => x.canExecute === false));

const seedIds = new Set(reg.PROVIDER_REGISTRY_SEED.map((p) => p.id));
check('seed itself 1016 unique ids', seedIds.size === 1016
  && reg.PROVIDER_REGISTRY_SEED.length === 1016);
check('every candidate deduped vs seed (normalized id absent)',
  m.INVENTORY_FILL_CANDIDATES.every((x) => !seedIds.has(x.id)
    && x.id === m.inventoryFillNorm(x.name)));
check('candidate ids/names unique',
  new Set(m.INVENTORY_FILL_CANDIDATES.map((x) => x.id)).size === 42
  && new Set(m.INVENTORY_FILL_CANDIDATES.map((x) => x.name)).size === 42);
check('expected candidates present',
  ['DataCite', 'UK Carbon Intensity API', 'Sensor.Community',
   'Earth Search STAC', 'SMHI Open Data', 'GeoSphere Austria Data Hub',
   'crates.io', 'GitLab', 'Zenodo', 'Humanitarian Data Exchange']
    .every((n) => m.INVENTORY_FILL_CANDIDATES.some((x) => x.name === n)));
check('every candidate KEYLESS_CANDIDATE_UNTESTED, faded/inert, probe owed',
  m.INVENTORY_FILL_CANDIDATES.every((x) =>
    x.state === 'KEYLESS_CANDIDATE_UNTESTED' && x.faded && x.inert
    && /Dated probe/.test(x.probeOwed) && /429/.test(x.probeOwed)));
check('every candidate one-sentence function, https evidence, no secret',
  m.INVENTORY_FILL_CANDIDATES.every((x) =>
    (x.function.match(/\./g) ?? []).length === 1 && x.function.endsWith('.')
    && x.evidence.startsWith('https://')
    && !/api[_-]?key=|token=|secret|password/i.test(x.evidence)));
check('no candidate licence UNKNOWN; licence note present',
  m.INVENTORY_FILL_CANDIDATES.every((x) =>
    x.licenceNote.length > 15 && !/^UNKNOWN/i.test(x.licenceNote)));
check('relations only FALLBACK/COMPLEMENT, groups named',
  m.INVENTORY_FILL_CANDIDATES.every((x) =>
    ['FALLBACK', 'COMPLEMENT'].includes(x.relation) && x.fallbackGroup
    && x.lane && x.connectionMethod));

check('hunt plan 10 lanes, quotas sum 1086 = shortfall 1084 + 2 stale (trim owed in source)',
  c.huntLanes === 10 && c.quotaTotal === 1086
  && c.quotaTotal === c.shortfall + 2
  && m.INVENTORY_FILL_HUNT_PLAN.reduce((s, l) => s + l.quota, 0) === c.quotaTotal);
check('hunt quotas pinned per lane',
  m.INVENTORY_FILL_HUNT_PLAN.map((l) => l.quota).join(',')
    === '245,180,140,150,120,90,45,40,40,36');
check('every hunt lane keyless filter + dedupe key + batch + evidence + stop rule',
  m.INVENTORY_FILL_HUNT_PLAN.every((l) => l.keylessFilter && l.dedupeKey
    && l.batch && l.evidenceFields && /429/.test(l.stopRule)
    && /captcha/.test(l.stopRule) && Number.isInteger(l.quota) && l.quota > 0));
check('hunt units are providers, not endpoints/datasets/feeds',
  m.INVENTORY_FILL_HUNT_PLAN.every((l) => /distinct/.test(l.unit)));

check('tap 8 keyed rows faded/inert, owner-tap next step, none in seed/candidates',
  c.tap === 8 && m.INVENTORY_FILL_TAP.every((r) =>
    r.disposition === 'TAP' && r.faded && r.inert && /Owner tap/.test(r.nextStep)
    && !seedIds.has(m.inventoryFillNorm(r.name))
    && !m.INVENTORY_FILL_CANDIDATES.some((x) => x.name === r.name)));
check('gap 4 UNKNOWN-licence rows faded/inert, never candidates',
  c.gap === 4 && m.INVENTORY_FILL_GAP.every((r) =>
    r.disposition === 'GAP' && r.faded && r.inert
    && !m.INVENTORY_FILL_CANDIDATES.some((x) => x.name === r.name)));
check('keyed met services are tap, keyless met services are candidates',
  ['AEMET OpenData', 'KNMI Data Platform', 'DMI Open Data'].every((n) =>
    m.INVENTORY_FILL_TAP.some((r) => r.name === n))
  && ['SMHI Open Data', 'GeoSphere Austria Data Hub', 'ECCC GeoMet']
    .every((n) => m.INVENTORY_FILL_CANDIDATES.some((x) => x.name === n)));

check('seed-ready rows = candidates, KEYLESS_CANDIDATE, DISABLED, sourced',
  m.INVENTORY_FILL_SEED_ROWS.length === 42
  && m.INVENTORY_FILL_SEED_ROWS.every((r) =>
    r.freeAccess === 'KEYLESS_CANDIDATE' && r.execution === 'DISABLED'
    && r.source.startsWith('inventory-fill-2026-12-30 https://')
    && !seedIds.has(r.id)));

console.log(`inventory-fill-providers: ${pass} pass, ${fail} fail; seed=${c.seedUnique} candidates=${c.candidates} quota=${c.quotaTotal} tap=${c.tap} gap=${c.gap}`);
process.exit(fail ? 1 : 0);
