/* BART/MBTA GTFS-RT keyless legs fixture tests, zero network.
 * CONFIGURED_UNTESTED; BART predicted-only canPaintObserved false
 * permanently, MBTA observed-candidate paint blocked until decode
 * + static GTFS join + dated gateway probe. Never LIVE. */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { BART_MBTA_GTFSRT_ACTIONS, handleBartMbtaGtfsRtLeg,
  parseGtfsRtSurface, bartMbtaGtfsRtCanExecute }
  from '../netlify/functions/mti6-proxy-bart-mbta-gtfsrt.mjs';
let pass = 0; const t = async (name, fn) => { await fn(); pass++; console.log('ok', name); };
const unwrap = async (r) => ({ status: r.status, body: await r.json() });

/* Minimal protobuf encoder for fixtures. */
const varint = (v) => { const out = []; let n = BigInt(v);
  do { let b = Number(n & 127n); n >>= 7n; if (n) b |= 128; out.push(b); } while (n);
  return out; };
const lenField = (field, payload) =>
  [...varint((field << 3) | 2), ...varint(payload.length), ...payload];
const header = (ts) => lenField(1, [
  ...lenField(1, [...Buffer.from('2.0')]),
  ...varint((2 << 3) | 0), ...varint(0),
  ...(ts === null ? [] : [...varint((3 << 3) | 0), ...varint(ts)]),
]);
const entity = (id) => lenField(2, lenField(1, [...Buffer.from(id)]));
const feedBytes = (ts, n) => new Uint8Array(
  [...header(ts), ...Array.from({ length: n }, (_, k) => entity(`e${k}`)).flat()]);
const binRes = (bytes, seen = {}) => async (url) => { seen.url = String(url); seen.calls = (seen.calls || 0) + 1;
  return { ok: true, status: 200, arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) }; };

await t('2 actions, execution disabled', () => {
  assert.deepEqual(BART_MBTA_GTFSRT_ACTIONS, ['bart.gtfsRt', 'mbta.gtfsRt']);
  assert.equal(bartMbtaGtfsRtCanExecute(), false);
});
await t('surface walk: header version/timestamp + entity count, no decode', () => {
  const s = parseGtfsRtSurface(feedBytes(1767225600, 3));
  assert.equal(s.entityCount, 3); assert.equal(s.headerVersion, '2.0');
  assert.equal(s.headerIncrementality, 0); assert.equal(s.headerTimestamp, 1767225600);
  assert.equal(s.headerTimestampIso, '2026-01-01T00:00:00.000Z');
});
await t('absent header timestamp stays null, never 0', () => {
  const s = parseGtfsRtSurface(feedBytes(null, 1));
  assert.equal(s.headerTimestamp, null); assert.equal(s.headerTimestampIso, null);
});
await t('malformed/truncated/headerless -> null, no partial count', () => {
  assert.equal(parseGtfsRtSurface(new Uint8Array([])), null);
  assert.equal(parseGtfsRtSurface(new Uint8Array(entity('x'))), null); // no header
  const good = feedBytes(1767225600, 2);
  assert.equal(parseGtfsRtSurface(good.subarray(0, good.length - 1)), null);
  assert.equal(parseGtfsRtSurface(new Uint8Array([0x0b, 0x00])), null); // wire type 3
});
await t('bart default tripUpdates: predicted, canPaintObserved false, fixed URL', async () => {
  const seen = {};
  const r = await unwrap(await handleBartMbtaGtfsRtLeg('bart.gtfsRt', {}, binRes(feedBytes(1767225600, 5), seen)));
  assert.equal(r.status, 200); assert.equal(seen.url, 'https://api.bart.gov/gtfsrt/tripupdate.aspx');
  assert.equal(seen.calls, 1);
  const d = r.body.data;
  assert.equal(d.connection, 'CONFIGURED_UNTESTED'); assert.equal(d.execution, 'DISABLED');
  assert.equal(d.feed, 'tripUpdates'); assert.equal(d.truth, 'PREDICTED_ARRIVAL');
  assert.equal(d.canPaintObserved, false); assert.equal(d.positionsDecoded, false);
  assert.equal(d.count, 5); assert.equal(d.state, 'RESULTS');
  assert.match(d.paintBlockedBy.join(' '), /no BART vehicle-positions feed/);
  assert.match(d.licence, /BART Developer License/);
  assert.ok(!JSON.stringify(d).includes('"LIVE"'));
});
await t('bart alerts header-only: EMPTY_ANSWERED measured 0, not NO_DATA', async () => {
  const seen = {};
  const r = await unwrap(await handleBartMbtaGtfsRtLeg('bart.gtfsRt', { feed: 'alerts' }, binRes(feedBytes(1767225600, 0), seen)));
  assert.equal(seen.url, 'https://api.bart.gov/gtfsrt/alerts.aspx');
  assert.equal(r.body.data.state, 'EMPTY_ANSWERED'); assert.equal(r.body.data.count, 0);
  assert.equal(r.body.data.truth, 'SERVICE_ALERTS_AS_REPORTED');
  assert.match(r.body.data.note, /no active alerts, not no service/);
});
await t('mbta default vehiclePositions: observed candidate, paint blocked x3', async () => {
  const seen = {};
  const r = await unwrap(await handleBartMbtaGtfsRtLeg('mbta.gtfsRt', {}, binRes(feedBytes(1767225600, 7), seen)));
  assert.equal(seen.url, 'https://cdn.mbta.com/realtime/VehiclePositions.pb');
  const d = r.body.data;
  assert.equal(d.truth, 'OBSERVED_CANDIDATE'); assert.equal(d.canPaintObserved, false);
  assert.equal(d.entitiesDecoded, false); assert.equal(d.count, 7);
  assert.deepEqual(d.paintBlockedBy,
    ['protobuf entity decode not done', 'static GTFS join not done', 'dated gateway probe owed']);
  assert.match(d.licence, /acknowledge MassDOT/);
});
await t('mbta tripUpdates: predicted, schedule-based SCHEDULED named', async () => {
  const seen = {};
  const r = await unwrap(await handleBartMbtaGtfsRtLeg('mbta.gtfsRt', { feed: 'tripUpdates' }, binRes(feedBytes(1767225600, 2), seen)));
  assert.equal(seen.url, 'https://cdn.mbta.com/realtime/TripUpdates.pb');
  assert.equal(r.body.data.truth, 'PREDICTED_ARRIVAL');
  assert.match(r.body.data.note, /SCHEDULED/);
});
await t('bad feed / unknown key / non-object / unknown action: zero upstream', async () => {
  let calls = 0; const f = async () => { calls++; throw new Error('no'); };
  assert.equal((await handleBartMbtaGtfsRtLeg('bart.gtfsRt', { feed: 'vehiclePositions' }, f)).status, 400);
  assert.equal((await handleBartMbtaGtfsRtLeg('mbta.gtfsRt', { feed: 'alerts' }, f)).status, 400);
  assert.equal((await handleBartMbtaGtfsRtLeg('bart.gtfsRt', { url: 'https://evil.example' }, f)).status, 400);
  assert.equal((await handleBartMbtaGtfsRtLeg('bart.gtfsRt', 'x', f)).status, 400);
  assert.equal((await handleBartMbtaGtfsRtLeg('bart.alerts', {}, f)).status, 400);
  assert.equal(calls, 0);
});
await t('429/402 hard stop one call, no retry; 404/500/empty/shape mapped', async () => {
  for (const [status, code] of [[429, 'RATE_LIMITED'], [402, 'QUOTA'], [404, 'NOT_FOUND'], [500, 'UPSTREAM_ERROR']]) {
    let calls = 0;
    const f = async () => { calls++; return { ok: false, status, arrayBuffer: async () => new ArrayBuffer(0) }; };
    const r = await unwrap(await handleBartMbtaGtfsRtLeg('mbta.gtfsRt', {}, f));
    assert.equal(calls, 1); assert.equal(r.status, status === 500 ? 502 : status);
    assert.equal(r.body.error.code, code);
  }
  const empty = await unwrap(await handleBartMbtaGtfsRtLeg('bart.gtfsRt', {}, binRes(new Uint8Array([]))));
  assert.equal(empty.status, 502);
  const junk = await unwrap(await handleBartMbtaGtfsRtLeg('bart.gtfsRt', {},
    binRes(new TextEncoder().encode('<html>not protobuf</html>'))));
  assert.equal(junk.status, 502); assert.match(junk.body.error.message, /NO_DATA/);
});
await t('dispatcher registration present (integrator owns census/matrix/guard pins)', () => {
  const proxy = readFileSync(new URL('../netlify/functions/mti6-proxy.mjs', import.meta.url), 'utf8');
  assert.match(proxy, /handleBartMbtaGtfsRtLeg/);
  assert.match(proxy, /case "bart\.gtfsRt": case "mbta\.gtfsRt":/);
  const listed = [...proxy.match(/actions: \[(.*?)\]/s)[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
  const cased = [...proxy.matchAll(/case "([^"]+)":/g)].map((x) => x[1]);
  assert.equal(listed.length, 229); assert.equal(cased.length, 229);
  assert.ok(listed.includes('bart.gtfsRt') && listed.includes('mbta.gtfsRt'));
  assert.ok(listed.every((a) => cased.includes(a)));
});
console.log(`\n${pass}/${pass} bart-mbta-gtfsrt checks passed`);
