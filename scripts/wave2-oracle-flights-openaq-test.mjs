/* Wave2: oracle.freshness wiring (unverified cap), flights
 * sanitization/truth, OpenAQ client attribution, CCC aircraft row.
 * Fake fetch only, no network/secrets. */
import assert from 'node:assert';
import { handleOracleFreshness } from '../netlify/functions/mti6-oracle-freshness.mjs';
import { ACTION_TIERS, ACTION_PROVIDER } from '../netlify/functions/mti6-proxy-guard.mjs';
import { loadBundled } from './workforce-test-helpers.mjs';
const K = await loadBundled('src/live-data-keyed-seams.ts', 'wave2-keyed');
const C = await loadBundled('src/connection-control-center.ts', 'wave2-ccc');
import { readFileSync } from 'node:fs';
let n = 0; const check = (name, fn) => { fn(); n++; console.log('ok', name); };

const now = Math.floor(Date.now() / 1000); // gateway uses server clock (retry lane10)
check('chainlink fresh fixture: math LIVE but top usable false, never LIVE truth', () => {
  const r = handleOracleFreshness({ provider: 'chainlink', purpose: 'PAPER', tier: 'major',
    nowSec: now, roundId: '10', answer: '300000000000', startedAt: now - 5,
    updatedAt: now - 5, answeredInRound: '10', decimals: 8, heartbeatSec: 3600, quorum: 2 });
  assert.equal(r.evaluation.status, 'LIVE');
  assert.equal(r.usable, false); assert.equal(r.evaluation.usable, false);
  assert.equal(r.truth, 'UNVERIFIED_EVALUATION'); assert.equal(r.executed, false);
});
check('chainlink stale 598s: STALE, price withheld for PAPER', () => {
  const r = handleOracleFreshness({ provider: 'chainlink', purpose: 'PAPER', tier: 'major',
    nowSec: now, roundId: '10', answer: '300000000000', startedAt: now - 598,
    updatedAt: now - 598, answeredInRound: '10', decimals: 8, heartbeatSec: 3600, quorum: 2 });
  assert.equal(r.evaluation.status, 'STALE'); assert.equal(r.evaluation.price, null);
});
check('pyth connected claim forced NOT_CONNECTED', () => {
  const r = handleOracleFreshness({ provider: 'pyth', purpose: 'DISPLAY', nowSec: now,
    price: '300000000', conf: '100', expo: -8, publishTime: now });
  assert.equal(r.truth, 'NOT_CONNECTED'); assert.equal(r.usable, false);
});
check('unknown key / connected key rejected', () => {
  assert.equal(handleOracleFreshness({ provider: 'chainlink', connected: true }).reason, 'INVALID_REQUEST');
  assert.equal(handleOracleFreshness(null).reason, 'INVALID_REQUEST');
});
check('guard: oracle.freshness status tier, no provider burn', () => {
  assert.equal(ACTION_TIERS['oracle.freshness'], 'status');
  assert.equal(ACTION_PROVIDER['oracle.freshness'], undefined);
});
check('dispatcher wires oracle.freshness + lists it', () => {
  const src = readFileSync(new URL('../netlify/functions/mti6-proxy.mjs', import.meta.url), 'utf8');
  assert.ok(src.includes('case "oracle.freshness"'));
  assert.ok(src.includes('"oracle.freshness", "paper.arenaStart", "paper.arenaStatus", "paper.arenaTick", "memory.status"'));
});
check('flights: hex/callsign sanitized, fetchedAt+truth present (static)', () => {
  const src = readFileSync(new URL('../netlify/functions/mti6-proxy-flights.mjs', import.meta.url), 'utf8');
  assert.ok(src.includes('/^~?[0-9a-fA-F]{6}$/'));
  assert.ok(src.includes('fetchedAt')); assert.ok(src.includes('seenAgeSec'));
  assert.ok(!src.includes('row.flight.trim()\n      : "UNKNOWN"'));
});
check('openaq client preserves attribution/provider/licenses', () => {
  const aq = K.parseOpenAqLocationsData({ reportedFound: 1,
    attribution: 'Air-quality station data via OpenAQ (openaq.org)',
    attributionRequired: true,
    locations: [{ id: 1, name: 'A', provider: 'P', owner: 'O',
      licenses: [{ name: 'CC BY', attribution: 'P', attributionRequired: true }] }] });
  assert.ok(aq.attribution.includes('OpenAQ')); assert.equal(aq.attributionRequired, true);
  assert.equal(aq.locations[0].provider, 'P');
  assert.equal(aq.locations[0].licenses[0].name, 'CC BY');
  const empty = K.parseOpenAqLocationsData({ reportedFound: 0, locations: [] });
  assert.equal(empty.attribution, null); assert.equal(empty.attributionRequired, false);
});
check('CCC adsb.lol LIVE dated row, board valid', () => {
  const row = C.CONNECTION_SEED.find((r) => r.id === 'adsb-lol');
  assert.equal(row.status, 'LIVE'); assert.equal(row.lastVerifiedAt, '2026-12-19');
  assert.deepEqual(C.connectionBoardProblems(C.CONNECTION_SEED, '2026-12-19T12:00:00Z'), []);
});
console.log(`wave2: ${n}/${n} passed`);
