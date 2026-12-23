/* Device / preview check registry test — plain node, NO network.
 * Run: node scripts/next-fn-device-checks-test.mjs
 * Proves: 8 checks all UNMEASURED by default; PASS/FAIL only from
 * dated, sourced, noted evidence; everything else stays
 * UNMEASURED (never 0, never pass). Fixed `today` throughout. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as D from '../src/next-fn-device-checks.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let n = 0;
const check = (name, fn) => { fn(); n += 1; console.log(`ok ${n} - ${name}`); };
const TODAY = { today: '2026-12-23' };
const ev = (over = {}) => ({
  checkId: 'galaxy-360-render', outcome: 'PASS', date: '2026-12-23',
  source: 'DANIEL', note: 'Home and STAR ball fit, nothing cut off', ...over,
});

check('registry: exactly the 8 named checks, all UNMEASURED, execution DISABLED', () => {
  assert.deepEqual(D.DEVICE_CHECKS.map((c) => c.id), [
    'preview-unlock', 'galaxy-360-render', 'restart-persistence',
    'browser-read-approve-shadow', 'graphics-auto-tier-device',
    'six-modes-manual-override', 'per-screen-settings', 'live-digital-speak',
  ]);
  assert.ok(D.DEVICE_CHECKS.every((c) => c.status === 'UNMEASURED' && c.execution === 'DISABLED'));
  assert.equal(D.canExecuteTransaction(), false);
  assert.equal(D.DEVICE_CHECK_TRUTH.unmeasuredIsZero, false);
  assert.equal(D.DEVICE_CHECK_TRUTH.unmeasuredIsPass, false);
  assert.deepEqual(D.validateDeviceChecks(), []);
});

check('plain labels + big-tap data on every check', () => {
  for (const c of D.DEVICE_CHECKS) {
    assert.ok(c.label.trim() && c.tapLabel.trim() && c.tapLabel.length <= 24, c.id);
    assert.ok(c.tapTargetPx >= 48, c.id);
    assert.ok(c.steps.length >= 2 && c.steps.every((s) => s.trim()), c.id);
    assert.ok(c.evidenceNeeded.trim(), c.id);
  }
  // The 6 modes are named in plain words in the manual-override check.
  const modes = D.getDeviceCheck('six-modes-manual-override').steps.join(' ');
  for (const m of ['ARROWS', 'REALISTIC', '3D', 'LIVE DIGITAL', 'HOLOGRAM', 'ROBOT']) {
    assert.ok(modes.includes(m), m);
  }
  assert.equal(D.getDeviceCheck('nope'), null);
});

check('registry is frozen: status cannot be flipped in place', () => {
  assert.throws(() => { D.DEVICE_CHECKS[0].status = 'PASS'; }, TypeError);
  assert.equal(D.DEVICE_CHECKS[0].status, 'UNMEASURED');
});

check('no evidence -> UNMEASURED for all 8, plain line never 0/pass', () => {
  const s = D.classifyAllDeviceChecks(undefined, TODAY);
  assert.equal(s.results.length, 8);
  assert.ok(s.results.every((r) => r.status === 'UNMEASURED' && r.evidenceDate === null));
  assert.deepEqual([s.passCount, s.failCount, s.unmeasuredCount], [0, 0, 8]);
  assert.match(s.plainLine, /UNMEASURED/);
  assert.ok(s.results.every((r) => /not checked on device yet/.test(r.plainLine) && !/\b0\b/.test(r.plainLine)));
  assert.equal(D.classifyAllDeviceChecks(null, TODAY).unmeasuredCount, 8);
  assert.equal(D.classifyAllDeviceChecks([], TODAY).unmeasuredCount, 8);
});

check('PASS only with dated, sourced, noted evidence', () => {
  const r = D.classifyDeviceCheck('galaxy-360-render', ev(), TODAY);
  assert.equal(r.status, 'PASS');
  assert.equal(r.evidenceDate, '2026-12-23');
  assert.equal(r.source, 'DANIEL');
  assert.equal(r.stale, false);
  assert.match(r.plainLine, /works — Daniel saw it on 2026-12-23/);
  // Datetime evidence and DEVICE source also count where allowed.
  const d = D.classifyDeviceCheck('graphics-auto-tier-device',
    ev({ checkId: 'graphics-auto-tier-device', date: '2026-12-22T18:04:00', source: 'DEVICE', note: 'AUTO picked MEDIUM, REALISTIC shown' }), TODAY);
  assert.equal(d.status, 'PASS');
  assert.equal(d.evidenceDate, '2026-12-22');
});

check('FAIL with dated evidence; bare fail stays UNMEASURED', () => {
  const r = D.classifyDeviceCheck('live-digital-speak',
    ev({ checkId: 'live-digital-speak', outcome: 'FAIL', note: 'Tapped speak, no sound came out' }), TODAY);
  assert.equal(r.status, 'FAIL');
  assert.match(r.plainLine, /does not work/);
  assert.equal(D.classifyDeviceCheck('live-digital-speak', 'FAIL', TODAY).status, 'UNMEASURED');
  assert.equal(D.classifyDeviceCheck('live-digital-speak', ev({ checkId: 'live-digital-speak', outcome: 'FAIL', note: '' }), TODAY).status, 'UNMEASURED');
});

check('junk evidence never passes: 0, false, true, bare words, numbers', () => {
  for (const junk of [0, 1, false, true, 'PASS', 'works', 100, [], {}]) {
    assert.equal(D.classifyDeviceCheck('galaxy-360-render', junk, TODAY).status, 'UNMEASURED', String(junk));
  }
});

check('bad dates stay UNMEASURED: missing, fake day, future, loose format', () => {
  for (const date of [undefined, '', 'yesterday', '12/23/2026', '2026-02-30', '2026-13-01', '2026-12-24', '2027-01-01', '2026-12-23T99:99']) {
    const r = D.classifyDeviceCheck('galaxy-360-render', ev({ date }), TODAY);
    assert.equal(r.status, 'UNMEASURED', String(date));
  }
  assert.equal(D.classifyDeviceCheck('galaxy-360-render', ev({ date: '2026-12-24' }), TODAY).reason, 'date-in-future');
});

check('wrong check, wrong outcome, blank note, unknown source stay UNMEASURED', () => {
  assert.equal(D.classifyDeviceCheck('galaxy-360-render', ev({ checkId: 'preview-unlock' }), TODAY).reason, 'evidence-for-other-check');
  assert.equal(D.classifyDeviceCheck('galaxy-360-render', ev({ outcome: 'OK' }), TODAY).status, 'UNMEASURED');
  assert.equal(D.classifyDeviceCheck('galaxy-360-render', ev({ outcome: 'pass' }), TODAY).status, 'UNMEASURED');
  assert.equal(D.classifyDeviceCheck('galaxy-360-render', ev({ note: '  ' }), TODAY).status, 'UNMEASURED');
  assert.equal(D.classifyDeviceCheck('galaxy-360-render', ev({ source: 'BOT' }), TODAY).status, 'UNMEASURED');
  assert.equal(D.classifyDeviceCheck('made-up-check', ev({ checkId: 'made-up-check' }), TODAY).status, 'UNMEASURED');
});

check('Daniel-only checks reject device-only evidence', () => {
  for (const id of ['preview-unlock', 'browser-read-approve-shadow']) {
    const dev = D.classifyDeviceCheck(id, ev({ checkId: id, source: 'DEVICE', note: 'Device log line' }), TODAY);
    assert.equal(dev.status, 'UNMEASURED', id);
    assert.equal(dev.reason, 'source-not-allowed-for-this-check');
    const dan = D.classifyDeviceCheck(id, ev({ checkId: id, note: 'Daniel tapped it and saw it work' }), TODAY);
    assert.equal(dan.status, 'PASS', id);
  }
});

check('old evidence keeps status but is flagged stale', () => {
  const r = D.classifyDeviceCheck('restart-persistence',
    ev({ checkId: 'restart-persistence', date: '2026-11-01', note: 'Mode stayed after reopening' }), TODAY);
  assert.equal(r.status, 'PASS');
  assert.equal(r.stale, true);
  assert.match(r.plainLine, /old, check again/);
});

check('classifyAll: latest valid evidence wins, same-day FAIL wins, junk ignored', () => {
  const s = D.classifyAllDeviceChecks([
    ev({ date: '2026-12-20', note: 'Looked fine then' }),
    ev({ outcome: 'FAIL', date: '2026-12-22', note: 'Drawer cut off on the right' }),
    ev({ checkId: 'preview-unlock', note: 'Unlocked and home opened' }),
    ev({ checkId: 'preview-unlock', outcome: 'FAIL', note: 'Same day, lock came back' }),
    ev({ checkId: 'not-a-check', note: 'Ignored' }),
    'junk', 0, null,
    ev({ checkId: 'per-screen-settings', date: 'not-a-date', note: 'Invalid, ignored' }),
  ], TODAY);
  const byId = Object.fromEntries(s.results.map((r) => [r.id, r.status]));
  assert.equal(byId['galaxy-360-render'], 'FAIL'); // latest dated wins
  assert.equal(byId['preview-unlock'], 'FAIL'); // same-day tie: FAIL wins
  assert.equal(byId['per-screen-settings'], 'UNMEASURED'); // invalid evidence ignored
  assert.deepEqual(s.unknownIds, ['not-a-check']);
  assert.deepEqual([s.passCount, s.failCount, s.unmeasuredCount], [0, 2, 6]);
  assert.match(s.plainLine, /not checked yet/);
});

check('source pins: no network/storage/execution seams in the module', () => {
  const src = readFileSync(join(ROOT, 'src/next-fn-device-checks.ts'), 'utf8');
  for (const banned of ['fetch(', 'localStorage', 'sessionStorage', 'indexedDB', 'XMLHttpRequest', 'WebSocket', 'speechSynthesis']) {
    assert.ok(!src.includes(banned), banned);
  }
  assert.ok(!/^import /m.test(src), 'no imports');
});

console.log(`\n${n} checks passed — device/preview registry honest: UNMEASURED until dated Daniel/device evidence.`);
