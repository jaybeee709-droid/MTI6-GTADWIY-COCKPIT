/* Fill-everything lane (owner Dec 26): behavioral checks —
 * provider registry seed/dedupe/fields, sixTiles OFF removes,
 * 9pm producer writes once, bot-result producer records.
 * Execution DISABLED. */
import { buildSync } from 'esbuild';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const root = new URL('../', import.meta.url).pathname;
const load = async (entry) => {
  const bundle = buildSync({ entryPoints: [`${root}${entry}`],
    bundle: true, format: 'esm', write: false }).outputFiles[0].text;
  return import(`data:text/javascript,${encodeURIComponent(bundle)}`);
};

const reg = await load('src/provider-registry-2100.ts');
const c = reg.providerRegistryCounts();
check('registry validator clean, no duplicates, fields complete',
  reg.providerRegistryProblems().length === 0,
  reg.providerRegistryProblems().slice(0, 5).join('; '));
check('seed unique + shortfall = 2100 target, shortfall named not hidden',
  c.seedUnique + c.shortfall === 2100 && c.seedUnique > 400,
  JSON.stringify(c));
check('relation counts sum to seed (fallback + complement)',
  (c.byRelation.FALLBACK ?? 0) + (c.byRelation.COMPLEMENT ?? 0) === c.seedUnique);
check('free-class counts sum to seed; UNKNOWN_TRIAGE never claimed free',
  Object.values(c.byFree).reduce((a, b) => a + b, 0) === c.seedUnique
  && reg.PROVIDER_REGISTRY_SEED.every((p) => p.freeAccess !== 'KEYLESS_VERIFIED'
    || p.source.includes('keyless-420')
    || p.source.includes('next-d-verified-2026-12-27')
    || p.source.includes('get2-c-verified-2026-12-27')
    || p.source.includes('get3-c-verified-2026-12-27'))); // laneD2: dated verified batches only
check('every provider: one-sentence function, method, lane, group',
  reg.PROVIDER_REGISTRY_SEED.every((p) =>
    p.function.endsWith('.') && (p.function.match(/\./g) ?? []).length === 1
    && p.connectionMethod && p.lane && p.fallbackGroup));
check('import lanes named with eligibility triage',
  reg.PROVIDER_IMPORT_LANES.length >= 5
  && reg.PROVIDER_IMPORT_LANES.every((l) => l.catalog && l.unit && l.eligibility));
check('execution disabled', reg.providerRegistryCanExecute() === false
  && reg.PROVIDER_REGISTRY_SEED.every((p) => p.execution === 'DISABLED'));

const land = await load('src/entry-landscapes.ts');
const prefs = land.loadLandscapePrefs();
check('six sections by default', land.sixTiles(prefs).length === 6);
const off = { ...prefs, enabled: prefs.enabled.slice(0, 3) };
check('OFF removes sections — wall shows only enabled, never refilled',
  land.sixTiles(off).length === 3
  && land.sixTiles(off).every((s) => off.enabled.includes(s.id)));

/* localStorage shim for alert producers */
const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => mem.get(k) ?? null,
  setItem: (k, v) => mem.set(k, v),
};
globalThis.window = { dispatchEvent: () => true };
const alerts = await load('src/living-world-alerts.ts');
const night = new Date(); night.setHours(22, 0, 0, 0);
const first = alerts.ensureNinePmAlert(night);
const second = alerts.ensureNinePmAlert(night);
check('9pm producer writes tonight list once, then no duplicate',
  first?.kind === 'NINE_PM' && second === null
  && alerts.loadAlerts().filter((a) => a.kind === 'NINE_PM').length === 1);
check('9pm detail carries NO_DATA honesty, no invented profit',
  /NO_DATA/.test(first.detail));
const rec = alerts.recordBotResult('Test lane', 'finished check', null);
check('bot-result producer: queue -> record + alert, amount NO_DATA',
  rec !== null && rec.amount === null
  && alerts.loadRecords().some((r) => r.label === 'Test lane')
  && alerts.loadAlerts().some((a) => a.kind === 'BOT_RESULT')
  && alerts.loadQueue().length === 0);
const big = alerts.recordBotResult('Recorded win', 'real recorded amount', 150);
check('big recorded amount raises BIG_PROFIT, toggle lit',
  big.amount === 150
  && alerts.loadAlerts().some((a) => a.kind === 'BIG_PROFIT')
  && alerts.toggleLit(alerts.loadAlerts(), false, night) === true);

console.log(`fill-everything: ${pass} pass, ${fail} fail; seed=${c.seedUnique} shortfall=${c.shortfall}`);
process.exit(fail ? 1 : 0);
