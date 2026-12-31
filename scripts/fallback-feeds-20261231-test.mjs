import { readFileSync } from 'node:fs';
import { loadBundled, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'}: ${m}`); };
const src = readFileSync(new URL('../src/fallback-feeds-20261231.ts', import.meta.url), 'utf8');
const mod = await loadBundled('src/fallback-feeds-20261231.ts', 'fallback-feeds-20261231');
const rows = mod.FALLBACK_FEEDS_20261231;
const counts = mod.fallbackFeeds20261231Counts();
console.log(JSON.stringify(counts));
ok(rows.length === 6, 'exactly 6 relayed finds, none dropped silently');
for (const id of ['stocks-on-chain', 'cev-os', 'ipsum', 'exchangerate-fun', 'goldprice-dev', 'flyitalyadsb'])
  ok(rows.some(r => r.id === id), `find rowed: ${id}`);
ok(new Set(rows.map(r => r.id)).size === 6, 'ids unique');
ok(counts.byState.CATALOG === 5 && counts.byState.KEY_TAP_QUEUED === 1, 'states 5 CATALOG + 1 KEY_TAP_QUEUED');
ok(counts.unverifiedFinds === 0, 'all six verified on official docs, zero UNVERIFIED_FIND');
ok(counts.connected === 0 && counts.live === 0, 'connected/live honestly 0, catalog is not connection');
const fly = rows.find(r => r.id === 'flyitalyadsb');
ok(fly.state === 'KEY_TAP_QUEUED' && fly.authClass === 'B' && fly.costClass === 'FREE_KEY_REQUIRED',
  'FlyItalyADSB key tap queued auth B, not signed up');
ok(rows.filter(r => r.state === 'CATALOG').every(r => r.authClass === 'A' || r.authClass === 'F'),
  'catalog rows keyless/public only');
ok(rows.every(r => r.docsUrl.startsWith('https://')), 'official docs URL every row');
ok(rows.every(r => r.verifiedOn === '2026-12-31'), 'verified date recorded');
ok(rows.every(r => r.fallbackChain[r.fallbackChain.length - 1] === 'NO_DATA'), 'fallback chains end NO_DATA');
ok(rows.every(r => r.limitLeft === 'UNKNOWN'), 'limitLeft UNKNOWN all, unmeasured never zero');
ok(rows.every(r => typeof r.rateLimit === 'string' && r.rateLimit.length > 10), 'rate limit published text or UNKNOWN named');
ok(rows.find(r => r.id === 'ipsum').rateLimit.startsWith('UNKNOWN'), 'IPsum limit UNKNOWN, not invented');
ok(/DELAYED/.test(rows.find(r => r.id === 'goldprice-dev').freshnessNote), 'goldprice delayed labelled');
ok(/DELAYED/.test(rows.find(r => r.id === 'stocks-on-chain').freshnessNote), 'stocks-on-chain delayed labelled');
ok(rows.every(r => r.section.length > 3 && r.lawfulUse.length > 20), 'section + lawful use every row');
ok(mod.fallbackFeeds20261231Problems().length === 0,
  'validator clean: ' + mod.fallbackFeeds20261231Problems().join(';'));
ok(rows.every(r => r.canExecute === false)
  && mod.FALLBACK_FEEDS_20261231_EXECUTION === 'DISABLED'
  && mod.fallbackFeeds20261231CanExecute() === false, 'execution disabled');
ok(!/ga_live_|sk-[A-Za-z0-9]{8}|Bearer [A-Za-z0-9]/.test(src), 'no secret values in source');
console.log(`${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
