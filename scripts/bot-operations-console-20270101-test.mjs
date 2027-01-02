/* Bot Operations Console MTI6 twist (2027-01-01): extends
 * STAR PC Console seed, 12 sections, 14 bot lanes (STAR +
 * 12 Tribe + Angels separate), 5 reserved gates, 6 approval
 * batching rules, honest NO_DATA / NOT_CONNECTED states,
 * canExecute false everywhere, execution DISABLED. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };

const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/bot-operations-console-20270101.ts`, 'utf8');
const seed = readFileSync(`${root}src/star-pc-console.ts`, 'utf8');

const section = (start, end) => {
  const a = src.indexOf(start);
  assert.ok(a >= 0, `missing section ${start}`);
  const b = end ? src.indexOf(end, a) : src.length;
  assert.ok(b > a, `missing end ${end}`);
  return src.slice(a, b);
};
const sectionsSrc = section('export const BOT_OPS_SECTIONS', 'export interface BotOpsLane');
const lanesSrc = section('export const BOT_OPS_LANES', 'export interface BotOpsReservedGate');
const gatesSrc = section('export const BOT_OPS_RESERVED_GATES', 'export interface BotOpsApprovalRule');
const batchSrc = section('export const BOT_OPS_APPROVAL_BATCHING', 'export const BOT_OPS_TRUTH');
const truthSrc = section('export const BOT_OPS_TRUTH', 'export interface BotOpsCounts');
const countsSrc = section('export function botOpsCounts', null);

const all = (text, re) => [...text.matchAll(re)].map((x) => x[1]);
const sectionIds = all(sectionsSrc, /id: '([^']+)'/g);
const laneIds = all(lanesSrc, /id: '([^']+)'/g);
const gateIds = all(gatesSrc, /id: '([^']+)'/g);
const batchIds = all(batchSrc, /id: '([^']+)'/g);
const bots = all(lanesSrc, /bot: '([^']+)'/g);
const STATES = ['READY_IN_PAGE', 'PREPARED', 'SHADOW_ONLY', 'NO_DATA', 'NOT_CONNECTED'];
const sectionStates = all(sectionsSrc, /state: '([A-Z_]+)'/g);
const laneStates = all(lanesSrc, /state: '([A-Z_]+)'/g);
const stateOf = (text, id) => {
  const at = text.indexOf(`id: '${id}'`);
  assert.ok(at >= 0, `missing id ${id}`);
  const m = text.slice(at).match(/state: '([A-Z_]+)'/);
  assert.ok(m, `missing state for ${id}`);
  return m[1];
};

check('extends seed, does not duplicate it', () => {
  assert.ok(src.includes("from './star-pc-console'"));
  assert.ok(src.includes('starPcCounts'));
  assert.match(src, /does not duplicate/);
  assert.ok(seed.includes('STAR_PC_LANES'));
  assert.ok(!src.includes('export const STAR_PC_LANES'));
});

check('counts: 12 sections, 14 lanes, 5 reserved gates, 6 batching rules', () => {
  assert.equal(sectionIds.length, 12);
  assert.equal(laneIds.length, 14);
  assert.equal(gateIds.length, 5);
  assert.equal(batchIds.length, 6);
});

check('unique ids in each collection', () => {
  for (const ids of [sectionIds, laneIds, gateIds, batchIds]) {
    assert.equal(new Set(ids).size, ids.length);
  }
});

check('section ids exact and in order', () => {
  assert.deepEqual(sectionIds, [
    'chat', 'tasks', 'goals', 'feed', 'ideas', 'spaces',
    'files', 'settings', 'memory', 'skills', 'connectors', 'schedules']);
});

check('every section: MTI6 twist, handles inside, asked only when, glyph', () => {
  for (const field of ['mti6Twist:', 'botHandlesInside:', 'danielAskedOnlyWhen:']) {
    assert.equal(all(sectionsSrc, new RegExp(field, 'g')).length, 12, field);
  }
  const icons = all(sectionsSrc, /icon: '([^']+)'/g);
  assert.equal(icons.length, 12);
  for (const icon of icons) assert.match(icon, /^[A-Z]{2}$/);
});

check('honest section states: connectors NOT_CONNECTED, schedules SHADOW_ONLY', () => {
  assert.equal(stateOf(sectionsSrc, 'connectors'), 'NOT_CONNECTED');
  assert.equal(stateOf(sectionsSrc, 'schedules'), 'SHADOW_ONLY');
  assert.equal(stateOf(sectionsSrc, 'chat'), 'READY_IN_PAGE');
  assert.equal(stateOf(sectionsSrc, 'settings'), 'READY_IN_PAGE');
});

check('STAR first he/him, then 12 Tribe in canonical order, Angels separate', () => {
  assert.deepEqual(bots.slice(0, 13), [
    'STAR', 'JUDAH', 'REUBEN', 'GAD', 'ASHER', 'NAPHTALI', 'MANASSEH',
    'SIMEON', 'LEVI', 'ISSACHAR', 'ZEBULUN', 'JOSEPH', 'BENJAMIN']);
  assert.match(bots[13], /^ANGELS \(MICHAEL, GABRIEL, RAPHAEL, URIEL\)$/);
  assert.match(src, /STAR is male, he\/him/);
  assert.match(lanesSrc, /never Tribe members/);
  assert.match(src, /[Nn]o bot gets wings/);
  assert.match(src, /identity is permanent, roles are assignments/);
});

check('every lane: assignment, handles without asking, stops at', () => {
  for (const field of ['assignment:', 'handlesWithoutAsking:', 'stopsAt:']) {
    assert.equal(all(lanesSrc, new RegExp(field, 'g')).length, 14, field);
  }
});

check('honest lane states: brain and cameras NO_DATA, watch SHADOW_ONLY', () => {
  assert.equal(stateOf(lanesSrc, 'lane-joseph'), 'NO_DATA');
  assert.equal(stateOf(lanesSrc, 'lane-naphtali'), 'NO_DATA');
  assert.equal(stateOf(lanesSrc, 'lane-benjamin'), 'SHADOW_ONLY');
});

check('every state used is declared; census sums to 26', () => {
  for (const s of [...sectionStates, ...laneStates]) {
    assert.ok(STATES.includes(s), `undeclared state ${s}`);
  }
  assert.equal(sectionStates.length + laneStates.length, 26);
  assert.ok(countsSrc.includes('for (const section of BOT_OPS_SECTIONS)'));
  assert.ok(countsSrc.includes('for (const lane of BOT_OPS_LANES)'));
  for (const s of STATES) assert.ok(countsSrc.includes(`${s}: 0`), s);
});

check('reserved gates exact: money signing, production, passwords, destructive, credentials', () => {
  assert.deepEqual(gateIds, [
    'money-signing', 'production', 'passwords', 'destructive', 'credentials']);
  assert.match(gatesSrc, /Daniel approves and signs/);
  assert.match(gatesSrc, /PR #1/);
  assert.match(gatesSrc, /never used/);
  assert.match(gatesSrc, /seed phrases or private keys/);
});

check('approval batching: one ask, plain Proceed, gates never batched away', () => {
  assert.match(batchSrc, /one ask naming the whole bunch/);
  assert.match(batchSrc, /plain Proceed is a go-ahead/);
  assert.match(batchSrc, /never demand an exact override phrase/);
  assert.match(batchSrc, /holds local/);
  assert.match(batchSrc, /exact screen/);
  assert.match(batchSrc, /never clears a reserved gate/);
  assert.match(batchSrc, /good or not good/);
});

check('canExecute false on every row, execution DISABLED, no true anywhere', () => {
  const rows = 12 + 14 + 5 + 6;
  assert.equal(all(src, /(canExecute: false)/g).length >= rows, true);
  assert.doesNotMatch(src, /canExecute: true/);
  assert.match(src, /Execution is DISABLED/);
  assert.ok(countsSrc.includes('canExecute: false'));
});

check('truth block: extends seed, handle inside, gates only, NO_DATA never zero', () => {
  assert.match(truthSrc, /extends the STAR PC Console seed/);
  assert.match(truthSrc, /bots just handle it/);
  assert.match(truthSrc, /Only the reserved gates stop them/);
  assert.match(truthSrc, /NO_DATA, never zero/);
  assert.match(truthSrc, /brain quality is NO_DATA until measured/);
});

check('no inflated claims, no emoji, no secret fields, no network', () => {
  assert.doesNotMatch(src,
    /LIVE NOW|bots are running|execution enabled|fully autonomous|guaranteed profit|better than any/i);
  assert.doesNotMatch(src, /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
  assert.doesNotMatch(src, /apiKey|password:|secret:|fetch\(|process\.env/);
});

console.log(`bot-operations-console-20270101: ${pass} pass, 0 fail; sections=${sectionIds.length} lanes=${laneIds.length} reservedGates=${gateIds.length} approvalRules=${batchIds.length}`);
