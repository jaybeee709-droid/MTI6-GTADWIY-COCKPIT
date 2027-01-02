/* MTI6 Creator Studio design 2 (2027-01-01): Daniel
 * nine-screen grid — 9 screens with panels, 12 Tribe
 * assignments, security and owner rules carried through,
 * illustrative numbers not carried, honest NO_DATA /
 * NOT_CONNECTED, canExecute false, execution DISABLED. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };

const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/creator-studio-design2-20270101.ts`, 'utf8');
const creator = readFileSync(`${root}src/creator-studio-20270101.ts`, 'utf8');

const section = (start, end) => {
  const a = src.indexOf(start);
  assert.ok(a >= 0, `missing section ${start}`);
  const b = end ? src.indexOf(end, a) : src.length;
  assert.ok(b > a, `missing end ${end}`);
  return src.slice(a, b);
};
const screensSrc = section('export const CREATOR_DESIGN2_SCREENS', '/* Tribe assignments');
const tribeSrc = section('export const CREATOR_TRIBE_ASSIGNMENTS', '/* Security and owner');
const truthSrc = section('export const CREATOR_DESIGN2_TRUTH', 'export interface CreatorDesign2Counts');

const all = (text, re) => [...text.matchAll(re)].map((x) => x[1]);
const screenIds = all(screensSrc, /id: '([^']+)'/g);
const screenRefs = all(screensSrc, /screenId: '([^']+)'/g);
const tribeIds = all(tribeSrc, /id: '([^']+)'/g);
const creatorScreenIds = all(
  creator.slice(creator.indexOf('export const CREATOR_SCREENS'), creator.indexOf('export interface CreatorWorker')),
  /id: '([^']+)'/g,
);
const STATES = ['READY_IN_PAGE', 'PREPARED', 'SHADOW_ONLY', 'NO_DATA', 'NOT_CONNECTED'];
const allStates = all(src, /state: '([A-Z_]+)'/g);
const stateOf = (text, id) => {
  const at = text.indexOf(`id: '${id}'`);
  assert.ok(at >= 0, `missing id ${id}`);
  const m = text.slice(at).match(/state: '([A-Z_]+)'/);
  assert.ok(m, `missing state for ${id}`);
  return m[1];
};

check('extends creator design, does not duplicate it', () => {
  assert.ok(src.includes("from './creator-studio-design-20270101'"));
  assert.ok(src.includes('creatorDesignCounts'));
  assert.ok(src.includes('CREATOR_SECURITY_BOTS'));
  assert.ok(src.includes('CREATOR_OWNER_RULES'));
  assert.match(src, /never duplicated or recounted as new/);
  assert.ok(!src.includes('export const CREATOR_DESIGN_SCREENS'));
  assert.ok(!src.includes('export const CREATOR_SIDEBAR'));
  assert.ok(!src.includes('export const CREATOR_HOME_CARDS'));
});

check('counts: 9 grid screens, 12 Tribe assignments, unique ids', () => {
  assert.equal(screenIds.length, 9);
  assert.equal(tribeIds.length, 12);
  assert.equal(new Set([...screenIds, ...tribeIds]).size, 21);
});

check('9 screens are the grid screens in order', () => {
  assert.deepEqual(screenRefs, [
    'creator-home', 'app-builder', 'coding-workspace', 'visual-design',
    'game-development', 'tribe-command', 'project-manager',
    'testing-laboratory', 'deployment-center',
  ]);
  for (const title of ['Creator Studio Home', 'STAR AI App Builder',
    'AI Coding Workspace', 'Visual Design Studio', 'Game Development Studio',
    'Tribe Development Command Center', 'Project Manager',
    'Testing Laboratory', 'Deployment Center']) {
    assert.ok(screensSrc.includes(title), `missing screen ${title}`);
  }
});

check('every grid screen resolves to a real creator screen', () => {
  for (const ref of screenRefs) {
    assert.ok(creatorScreenIds.includes(ref), `unresolved screen ref ${ref}`);
  }
  assert.match(src, /resolvedScreenRefs: CREATOR_DESIGN2_SCREENS\.filter/);
});

check('panels from the grid, incl. game, tribe command, testing', () => {
  for (const panel of ['8 tool cards', 'numbered build plan', 'file explorer',
    'elements list', '3D world canvas with play control',
    '12 Tribe assignment cards', 'project rows with type status updated columns',
    'test results ring', 'review and approve and schedule deploy controls']) {
    assert.ok(screensSrc.includes(panel), `missing panel ${panel}`);
  }
});

check('12 Tribe assignments, assignments only, canonical principals named', () => {
  assert.deepEqual(tribeIds, [
    'vision-tribe', 'creation-tribe', 'development-tribe', 'research-tribe',
    'design-tribe', 'testing-tribe', 'security-tribe-assignment',
    'deployment-tribe', 'data-tribe', 'automation-tribe', 'game-tribe',
    'integration-tribe',
  ]);
  assert.match(src, /assignments only, never identity/);
  for (const name of ['JUDAH', 'REUBEN', 'GAD', 'ASHER', 'NAPHTALI', 'MANASSEH',
    'SIMEON', 'LEVI', 'ISSACHAR', 'ZEBULUN', 'JOSEPH', 'BENJAMIN']) {
    assert.ok(src.includes(name), `missing principal ${name}`);
  }
  assert.match(tribeSrc, /check every build/);
});

check('security carried through: Angels separate no wings, STAR he/him', () => {
  assert.ok(src.includes('export const CREATOR_DESIGN2_SECURITY_BOTS = CREATOR_SECURITY_BOTS'));
  assert.match(src, /Angels MICHAEL, GABRIEL, RAPHAEL, URIEL are a/);
  assert.match(src, /separate registry, never Tribe members, and no bot/);
  assert.match(src, /STAR is male, he\/him, his face Daniel portrait, above/);
  assert.ok(!/STAR[^.]*\bshe\b/i.test(src));
  assert.match(src, /angels: design\.angels/);
});

check('owner word is rule, gates locked, carried through not redefined', () => {
  assert.ok(src.includes('export const CREATOR_DESIGN2_OWNER_RULES = CREATOR_OWNER_RULES'));
  assert.ok(src.includes('export const CREATOR_DESIGN2_GATES = CREATOR_DESIGN_GATES'));
  assert.match(src, /Daniel word is rule/);
  assert.match(src, /voice, text, or sign language through camera when/);
  assert.match(src, /5 reserved gates stay locked/);
  assert.match(src, /existence-only to/);
  assert.match(screensSrc, /owner review required/);
});

check('illustrative grid numbers are not carried as real', () => {
  assert.match(src, /illustrative only and are NOT/);
  assert.match(truthSrc, /illustrative only; real screens show NO_DATA or NOT_CONNECTED/);
  assert.ok(!/84%|Passed\s+42|Jan 2[0-9], 2026|My Projects \(6\)|Version 1\.0\.0/.test(src));
  assert.match(screensSrc, /never fake checkmarks/);
  assert.match(screensSrc, /never a green ring/);
});

check('honest states only, nothing claimed live or ready', () => {
  for (const s of allStates) assert.ok(STATES.includes(s), `bad state ${s}`);
  assert.ok(!allStates.includes('READY_IN_PAGE'));
  assert.equal(stateOf(screensSrc, 'design2-testing-laboratory'), 'NO_DATA');
  assert.equal(stateOf(screensSrc, 'design2-deployment-center'), 'NOT_CONNECTED');
  assert.equal(stateOf(tribeSrc, 'testing-tribe'), 'NO_DATA');
  assert.equal(stateOf(tribeSrc, 'deployment-tribe'), 'NOT_CONNECTED');
});

check('canExecute false on every row, execution DISABLED', () => {
  const rows = screenIds.length + tribeIds.length;
  const falses = all(src, /(canExecute: false)/g).length;
  assert.ok(falses >= rows, `canExecute false ${falses} < rows ${rows}`);
  assert.ok(!src.includes('canExecute: true'));
  assert.match(src, /Execution is DISABLED/);
});

check('no secret fields, network, env, or storage in source', () => {
  assert.ok(!/process\.env|fetch\(|localStorage|indexedDB|apiKey|password:/.test(src));
});

console.log(`creator-studio-design2-20270101: ${pass} pass, 0 fail; screens=9 tribeAssignments=12`);
