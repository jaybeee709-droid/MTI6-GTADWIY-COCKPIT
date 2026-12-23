/* Next-Functions Roadmap test — plain node, no deps.
 * Run: node scripts/next-fn-roadmap-test.mjs
 * Imports the TS registry directly (Node >= 22.18 type
 * stripping). Verifies queue order, derived counts, gated
 * rows never auto-start, evidence paths exist, and execution
 * stays DISABLED. No network call, nothing connected. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as M from '../src/next-fn-roadmap.ts';
import { functionHooksSummary } from '../src/function-hooks-audit.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let n = 0;
const check = (name, fn) => { fn(); n += 1; console.log(`ok ${n} - ${name}`); };
const rows = M.NEXT_FN_ROADMAP;
const byId = Object.fromEntries(rows.map((r) => [r.id, r]));

check('hooks baseline derived from audit: 32 present / 5 gated', () => {
  const h = functionHooksSummary();
  assert.equal(M.HOOKS_BASELINE.present, h.present);
  assert.equal(M.HOOKS_BASELINE.gatedMissing, h.missing);
  assert.equal(M.HOOKS_BASELINE.present, 32);
  assert.equal(M.HOOKS_BASELINE.gatedMissing, 5);
  assert.equal(byId['hooks-complete'].status, 'DONE');
});

check('queue order is the ordered next-functions list', () => {
  assert.deepEqual([...rows].sort((a, b) => a.order - b.order).map((r) => r.id), [
    'hooks-complete', 'gateway-live-tests',
    'dexpaprika-key', 'openaq-key', 'coinbase-key', 'uphold-key',
    'tailscale-join', 'preview-unlock', 'device-proof',
    'ci-verify', 'save-exact-code',
    'photoreal-3d', 'room-hologram-ar',
    'workforce-runtime', 'wallet-watch-only-address',
    'ruling-manasseh', 'ruling-runtime', 'ruling-dex',
  ]);
  assert.equal(M.nextUp().id, 'gateway-live-tests');
  assert.deepEqual(M.nextFnProblems(), []);
});

check('derived counts add up, nothing hand-stored', () => {
  const s = M.nextFnSummary();
  assert.equal(s.total, rows.length);
  assert.equal(s.done + s.next + s.waitingOwner + s.gated, s.total);
  assert.equal(s.done, 1);
  assert.equal(s.next, 4);
  assert.equal(s.waitingOwner, 9);
  assert.equal(s.gated, 4);
  assert.equal(s.ownerTapNeeded, rows.filter((r) => r.ownerTapNeeded).length);
  assert.equal(s.autoStartable, rows.filter((r) => M.canAutoStart(r)).length);
  assert.equal(s.hooksPresent, 32);
  assert.equal(s.hooksGatedMissing, 5);
  // Summary recomputes from whatever rows it is given.
  assert.equal(M.nextFnSummary(rows.slice(0, 2)).total, 2);
  assert.equal(M.nextFnSummary([]).total, 0);
});

check('gated never auto; waiting/done never auto; tap blocks auto', () => {
  for (const r of M.gatedRows()) {
    assert.equal(M.canAutoStart(r), false, r.id);
    assert.equal(r.ownerTapNeeded, true, r.id);
  }
  assert.deepEqual(M.gatedRows().map((r) => r.id),
    ['workforce-runtime', 'ruling-manasseh', 'ruling-runtime', 'ruling-dex']);
  for (const r of rows) {
    if (r.status !== 'NEXT' || r.ownerTapNeeded) {
      assert.equal(M.canAutoStart(r), false, r.id);
    }
  }
  assert.deepEqual(rows.filter((r) => M.canAutoStart(r)).map((r) => r.id),
    ['gateway-live-tests', 'ci-verify', 'photoreal-3d', 'room-hologram-ar']);
});

check('owner-tap rows are the sign-ups, device, save, wallet', () => {
  assert.deepEqual(M.waitingOnOwner().map((r) => r.id), [
    'dexpaprika-key', 'openaq-key', 'coinbase-key', 'uphold-key',
    'tailscale-join', 'preview-unlock', 'device-proof',
    'save-exact-code', 'wallet-watch-only-address',
  ]);
  for (const r of M.waitingOnOwner()) assert.equal(r.ownerTapNeeded, true, r.id);
  assert.match(byId['wallet-watch-only-address'].note, /public address only, watch-only/);
  assert.match(byId['wallet-watch-only-address'].note, /never collected/);
  assert.match(byId['ruling-dex'].note, /observation-only/);
  assert.match(byId['workforce-runtime'].note, /stay OFF/);
});

check('every row: plain label, honest note, evidence exists', () => {
  for (const r of rows) {
    assert.ok(r.label.length > 0 && r.label.length <= 40, r.id);
    assert.ok(r.note.length > 20, r.id);
    assert.ok(M.NEXT_FN_STATUSES.includes(r.status), r.id);
    assert.equal(typeof r.ownerTapNeeded, 'boolean', r.id);
    for (const p of r.evidence) assert.ok(existsSync(join(ROOT, p)), `${r.id}: ${p}`);
  }
});

check('execution DISABLED everywhere, no live claim made', () => {
  assert.ok(rows.every((r) => r.execution === 'DISABLED'));
  assert.equal(M.NEXT_FN_EXECUTION, 'DISABLED');
  assert.equal(M.canExecuteTransaction(), false);
  const src = readFileSync(join(ROOT, 'src/next-fn-roadmap.ts'), 'utf8');
  assert.match(src, /ran NO/);
  assert.match(src, /KEY STORED is not connected/);
  assert.doesNotMatch(src, /'LIVE_VERIFIED'|'CONNECTED' as|execution: 'ENABLED'/);
});

check('validator catches fabrication (negative controls)', () => {
  const base = rows[1];
  assert.ok(M.nextFnProblems([{ ...base, status: 'GATED', ownerTapNeeded: false }])
    .some((p) => /owner tap/.test(p)));
  assert.ok(M.nextFnProblems([{ ...base, execution: 'ENABLED' }])
    .some((p) => /DISABLED/.test(p)));
  assert.ok(M.nextFnProblems([rows[0], rows[0]])
    .some((p) => /duplicate/.test(p)));
  assert.ok(M.nextFnProblems([{ ...base, order: 7 }])
    .some((p) => /order gap/.test(p)));
  assert.ok(M.nextFnProblems([{ ...base, label: '  ' }])
    .some((p) => /plain label/.test(p)));
  assert.ok(M.nextFnProblems([{ ...base, evidence: [] }])
    .some((p) => /no evidence/.test(p)));
  // A tap-needed NEXT row is legal but must not auto-start.
  const tapNext = { ...base, order: 1, ownerTapNeeded: true };
  assert.deepEqual(M.nextFnProblems([tapNext]), []);
  assert.equal(M.canAutoStart(tapNext), false);
});

console.log(`\n${n} checks passed`);
