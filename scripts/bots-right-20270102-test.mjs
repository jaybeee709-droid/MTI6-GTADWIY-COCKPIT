/* MTI6 bots right (2027-01-02): STAR and Tribe built right,
 * our rules in their mind, lanes/gates/channels referenced
 * not duplicated, honest NO_DATA, canExecute false. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };
const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/bots-right-20270102.ts`, 'utf8');
const ops = readFileSync(`${root}src/bot-operations-console-20270101.ts`, 'utf8');
const cmds = readFileSync(`${root}src/owner-commands-20270101.ts`, 'utf8');
const laneIds = [...ops.matchAll(/id: '(lane-[^']+)'/g)].map((x) => x[1]);
const gateIds = [...ops.matchAll(/id: '(money-signing|production|passwords|destructive|credentials)'/g)].map((x) => x[1]);
const channelIds = [...cmds.matchAll(/id: '(text|voice|sign-camera)'/g)].map((x) => x[1]);

check('extends lanes, gates, channels; duplicates none', () => {
  assert.ok(src.includes("from './bot-operations-console-20270101'"));
  assert.ok(src.includes("from './owner-commands-20270101'"));
  assert.ok(!src.includes('export const BOT_OPS_LANES'));
  assert.ok(!src.includes('export const BOT_OPS_RESERVED_GATES'));
  assert.ok(!src.includes('export const OWNER_COMMAND_CHANNELS'));
});
check('14 rows mirror lanes exactly: STAR, 12 Tribe, Angels', () => {
  const block = src.split('BOTS_RIGHT_ROWS')[1].split('export interface SourceCheck')[0];
  const ids = [...block.matchAll(/laneId: '([^']+)'/g)].map((x) => x[1]);
  assert.equal(laneIds.length, 14);
  assert.deepEqual(ids, laneIds);
  assert.equal(ids[0], 'lane-star');
  assert.equal(ids[13], 'lane-angels');
  assert.equal([...block.matchAll(/canExecute: false/g)].length, 14);
  assert.equal([...block.matchAll(/fallback: NO_DATA/g)].length, 14);
  assert.equal([...block.matchAll(/count: 'UNKNOWN'/g)].length, 14);
});
check('identity permanent, STAR he/him, Angels separate no wings', () => {
  for (const s of ['STAR, he/him, leads above the Tribe',
    'JUDAH, REUBEN, GAD, ASHER, NAPHTALI, MANASSEH, SIMEON, LEVI, ISSACHAR, ZEBULUN, JOSEPH, BENJAMIN',
    'MICHAEL, GABRIEL, RAPHAEL, URIEL',
    'separate registry, never Tribe', 'no wings',
    'roles are assignments only'])
    assert.ok(src.includes(s), s);
});
check('our rules in their mind, Daniel words', () => {
  const block = src.split('BOTS_MIND_RULES')[1].split('export interface BotRightRow')[0];
  assert.equal([...block.matchAll(/^  '/gm)].length, 8);
  for (const s of ['No scams', 'No stealing', 'No hurting people',
    'protect Daniel, his family, all the good people',
    'Sites not known to scam people',
    'look anywhere at what a site is good for',
    'if it is pulling scams, we out',
    'Daniel word is rule', 'Stop means stop completely'])
    assert.ok(src.includes(s), s);
});
check('source checks: scam means we out, unknown name-only', () => {
  const block = src.split('BOTS_SOURCE_CHECKS')[1].split('BOTS_TRAINING_STEPS')[0];
  const ids = [...block.matchAll(/\{ id: '([^']+)'/g)].map((x) => x[1]);
  assert.deepEqual(ids, ['known-to-scam', 'what-good-for', 'official-first',
    'no-secret-asks', 'unknown-places', 'prove-before-connected']);
  assert.ok([...block.matchAll(/we out/gi)].length >= 4);
  assert.ok(src.includes('Tor, torrents, seeds, and unknown sources: catalogued by name'));
  assert.ok(src.includes('Never fetched, never seeded, never downloaded'));
  assert.ok(src.includes('seed phrases, private keys, passwords'));
});
check('training honest, proof owed, brain NO_DATA', () => {
  const block = src.split('BOTS_TRAINING_STEPS')[1].split('BOTS_RIGHT_LAWS')[0];
  assert.equal([...block.matchAll(/^  '/gm)].length, 6);
  assert.ok(src.includes('brain quality NO_DATA until a measured eval'));
  assert.ok(src.includes('best is not proven until a measured eval Daniel authorizes'));
  assert.ok(src.includes('Live tick count moving past the frozen count'));
  assert.ok(src.includes('Automatic never trades, signs, or moves money'));
  assert.ok(src.includes('zero inference spent'));
});
check('gates 5 and channels 3 carried through', () => {
  assert.equal(gateIds.length, 5);
  assert.deepEqual(channelIds, ['text', 'voice', 'sign-camera']);
  assert.ok(src.includes('gates: BOT_OPS_RESERVED_GATES.length'));
  assert.ok(src.includes('channels: OWNER_COMMAND_CHANNELS.length'));
  assert.ok(src.includes('5 reserved gates are never handed to bots'));
  assert.ok(src.includes('personal section existence only, never values'));
  assert.ok(src.includes('text, voice on his tap, or sign through camera on his tap'));
});
check('honest counts, no secrets or network', () => {
  assert.ok(src.includes('connected: 0'));
  assert.ok(src.includes('live: 0'));
  assert.ok(src.includes("execution: 'DISABLED'"));
  assert.ok(src.includes('BOTS_RIGHT_CAN_EXECUTE = false'));
  assert.ok(src.includes('validateBotsRight'));
  assert.ok(!/canExecute: true/.test(src));
  assert.ok(!/process\.env|fetch\(|https?:\/\//.test(src));
  assert.ok(!/(api[_-]?key|token|password)\s*[:=]\s*['"][A-Za-z0-9]/.test(src));
});
console.log(`bots-right-20270102: ${pass} pass, 0 fail; bots=14 tribe=12 mindRules=8 sourceChecks=6 training=6 laws=10 gates=5 channels=3 live=0`);
