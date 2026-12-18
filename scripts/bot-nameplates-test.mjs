/* Bot nameplates/board test — plain node, no deps, no fetch.
 * Run: node scripts/bot-nameplates-test.mjs */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/bot-nameplates.ts', 'bot-nameplates');
const { CANONICAL_TRIBE, ROLE_LABELS } = await loadBundled('src/principal-registry.ts', 'principal-registry');

let n = 0;
const check = (name, fn) => { fn(); n += 1; console.log(`ok ${n} - ${name}`); };
const board = M.buildBotNameplates();
const panel = readFileSync(new URL('../src/worlds/BotNameplatesPanel.tsx', import.meta.url), 'utf8');
const shell = readFileSync(new URL('../src/worlds/GtadwiyWorld.tsx', import.meta.url), 'utf8');

check('board = STAR first + 12 Tribe in registry order, MANASSEH seated, no DAN', () => {
  assert.equal(board.length, 13);
  assert.equal(board[0].name, 'STAR');
  assert.deepEqual(board.slice(1).map((b) => b.name), [...CANONICAL_TRIBE]);
  assert.ok(board.some((b) => b.name === 'MANASSEH'));
  assert.ok(!board.some((b) => b.name === 'DAN'));
  assert.deepEqual(M.botNameplateViolations(board), []);
});
check('roles are the 12 assignment labels, each bot has area/status/plain job', () => {
  assert.deepEqual(board.slice(1).map((b) => b.role), [...ROLE_LABELS]);
  for (const b of board) {
    assert.ok(M.CONNECTION_AREAS.includes(b.area), b.id);
    assert.ok(M.BOT_TRUTH_STATUSES.includes(b.status), b.id);
    assert.ok(b.job.length >= 20, b.id);
  }
  assert.equal(new Set(board.map((b) => b.area)).size, 7);
});
check('honest status: nothing LIVE/WORKING without evidence; validator catches it', () => {
  assert.ok(board.every((b) => b.status !== 'LIVE' && b.status !== 'WORKING'));
  const fake = board.map((b, i) => (i === 1 ? { ...b, status: 'LIVE' } : b));
  assert.ok(M.botNameplateViolations(fake).some((v) => v.startsWith('unproven-live')));
});
check('markets/wallets watch-only; speech says execution DISABLED + roll-to-next', () => {
  const watch = board.filter((b) => b.watchOnly);
  assert.ok(watch.length >= 3);
  for (const b of watch) assert.match(M.nameplateSpeech(b, board), /Execution DISABLED\. Watch only/);
  assert.match(M.rollToNext(board, 'star'), /rolls to JUDAH/);
  assert.match(M.rollToNext(board, board[12].id), /rolls to STAR/);
});
check('panel: >=56px taps, visibility toggle, read-to-me, no fetch/geolocation/gateway', () => {
  assert.match(panel, /min-h-\[56px\]/);
  assert.match(panel, /SHOW BOT LABELS/);
  assert.match(panel, /speechSynthesis/);
  assert.match(panel, /READ TO ME/);
  assert.ok(!/fetch\(|geolocation|localStorage/.test(panel));
  assert.match(shell, /<BotNameplatesPanel \/>/);
});

console.log(`\nbot-nameplates: ${n}/${n} passed`);
