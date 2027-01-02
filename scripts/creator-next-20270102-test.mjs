/* MTI6 Creator Next (2027-01-02): Daniel next 5 detailed
 * Creator Studio screens fit what we got going, clean
 * and right, illustrative not live, honest NO_DATA /
 * PREPARED, canExecute false, execution DISABLED. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };

const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/creator-next-20270102.ts`, 'utf8');
const creator = readFileSync(`${root}src/creator-studio-20270101.ts`, 'utf8');

const section = (start, end) => {
  const a = src.indexOf(start);
  assert.ok(a >= 0, `missing section ${start}`);
  const b = end ? src.indexOf(end, a) : src.length;
  assert.ok(b > a, `missing end ${end}`);
  return src.slice(a, b);
};
const screensSrc = section('export const CREATOR_NEXT_SCREENS', '/* Clean and right');
const rulesSrc = section('export const CREATOR_NEXT_RULES', '/* Security, owner');
const truthSrc = section('export const CREATOR_NEXT_TRUTH', 'export interface CreatorNextCounts');

const all = (text, re) => [...text.matchAll(re)].map((x) => x[1]);
const screenIds = all(screensSrc, /id: '([^']+)'/g);
const screenRefs = all(screensSrc, /screenId: '([^']+)'/g);
const ruleIds = all(rulesSrc, /id: '([^']+)'/g);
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

check('extends design 2, does not duplicate it', () => {
  assert.ok(src.includes("from './creator-studio-design2-20270101'"));
  assert.ok(src.includes('creatorDesign2Counts'));
  assert.ok(src.includes('CREATOR_DESIGN2_SCREENS'));
  assert.ok(src.includes('CREATOR_TRIBE_ASSIGNMENTS'));
  assert.match(src, /never duplicated or recounted as new/);
  assert.ok(!src.includes('export const CREATOR_DESIGN2_SCREENS'));
  assert.ok(!src.includes('export const CREATOR_SCREENS'));
  assert.ok(!src.includes('export const CREATOR_TRIBE_ASSIGNMENTS:'));
});

check('counts: 5 next screens, 6 rules, unique ids', () => {
  assert.equal(screenIds.length, 5);
  assert.equal(ruleIds.length, 6);
  assert.equal(new Set([...screenIds, ...ruleIds]).size, 11);
});

check('the next 5 Daniel named, in order', () => {
  for (const title of [
    '3D Game World Editor',
    'STAR Command Theater',
    'Advanced Automation Builder',
    'Appearance Studio',
    'Mobile Creator Studio',
  ]) assert.ok(screensSrc.includes(`title: '${title}'`), title);
});

check('every next screen resolves to a real Creator screen', () => {
  assert.equal(screenRefs.length, 5);
  for (const ref of screenRefs) assert.ok(creatorScreenIds.includes(ref), ref);
  assert.deepEqual(screenRefs, [
    'game-development',
    'tribe-command',
    'automation-agent-builder',
    'appearance',
    'visual-design',
  ]);
});

check('honest states only, game editor NO_DATA, rest PREPARED', () => {
  for (const s of allStates) assert.ok(STATES.includes(s), s);
  assert.equal(stateOf(screensSrc, 'next-3d-game-world-editor'), 'NO_DATA');
  for (const id of screenIds.slice(1)) assert.equal(stateOf(screensSrc, id), 'PREPARED');
  assert.ok(!src.includes("state: 'LIVE'"));
  assert.match(src, /live: 0/);
});

check('illustrative not live, never carried', () => {
  assert.match(src, /illustrative, not live/);
  assert.match(src, /NOT\s*\n?\s*\* carried|never carried/);
  assert.match(truthSrc, /illustrative, not live/);
  assert.match(src, /absence is never green/);
  assert.match(src, /unmeasured is never zero/);
});

check('clean and right rules present', () => {
  for (const id of [
    'fits-not-duplicates',
    'own-section-full-screen',
    'illustrative-not-live',
    'graph-next-to-number',
    'maps-globe-same',
    'daniel-word-gates-locked',
  ]) assert.ok(ruleIds.includes(id), id);
  assert.match(rulesSrc, /full screen/);
  assert.match(rulesSrc, /instead of scrolling/);
  assert.match(rulesSrc, /graph next to it/);
});

check('Daniel word rule, 5 gates, personal existence-only', () => {
  assert.match(src, /Daniel word is rule/);
  assert.match(src, /5\s*\n?\s*\* reserved gates stay locked/);
  assert.match(src, /existence-only/);
  assert.match(src, /CREATOR_NEXT_GATES\.length !== 5/);
  assert.ok(src.includes('CREATOR_DESIGN2_GATES'));
  assert.ok(src.includes('CREATOR_DESIGN2_SECURITY_BOTS'));
  assert.ok(src.includes('CREATOR_DESIGN2_OWNER_RULES'));
});

check('STAR he/him, Angels separate, no wings', () => {
  assert.match(src, /STAR is male, he\/him/);
  assert.match(src, /Angels MICHAEL/);
  assert.match(src, /separate registry, never/);
  assert.match(src, /no bot gets wings/);
});

check('canExecute false every row, execution DISABLED', () => {
  const rows = all(src, /canExecute: (false|true)/g);
  assert.ok(rows.length >= 11);
  assert.ok(rows.every((v) => v === 'false'));
  assert.match(src, /Execution\s*\n?\s*\* is DISABLED/);
  assert.ok(src.includes('validateCreatorNext'));
  assert.ok(src.includes('creatorNextCounts'));
});

check('no secret fields, network, or env in source', () => {
  assert.ok(!/process\.env|fetch\(|XMLHttpRequest|WebSocket/.test(src));
  assert.ok(!/apiKey|secretKey|password:|privateKey|seedPhrase/.test(src));
});

console.log(`creator-next-20270102: ${pass} pass, 0 fail; nextScreens=5 rules=6 resolvedRefs=5 live=0`);
