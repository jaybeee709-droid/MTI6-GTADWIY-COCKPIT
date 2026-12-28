/* STAR PC Console data (2026-12-28): 10 lanes, 12 capability
 * rows, 7 gates, honest states only. Bot runtime OFF / shadow,
 * Browser Manager Stage 0 shadow, execution DISABLED, money /
 * main / PR #1 / secrets need Daniel specific yes, seed and
 * private keys never. No claim that anything is running or
 * connected beyond its named state. Source-text parsing, like
 * the other scripts/*-test.mjs checks, so it runs anywhere. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };

const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/star-pc-console.ts`, 'utf8');

/* Slice the source into its exported sections. */
const section = (start, end) => {
  const a = src.indexOf(start);
  assert.ok(a >= 0, `missing section ${start}`);
  const b = end ? src.indexOf(end, a) : src.length;
  assert.ok(b > a, `missing end ${end}`);
  return src.slice(a, b);
};
const lanesSrc = section('export const STAR_PC_LANES', 'export interface StarPcCapability');
const capsSrc = section('export const STAR_PC_CAPABILITIES', 'export interface StarPcGate');
const gatesSrc = section('export const STAR_PC_GATES', 'export const STAR_PC_TRUTH');
const truthSrc = section('export const STAR_PC_TRUTH', 'export interface StarPcCounts');
const countsSrc = section('export function starPcCounts', null);

const all = (text, re) => [...text.matchAll(re)].map((x) => x[1]);
const laneIds = all(lanesSrc, /id: '([^']+)'/g);
const capIds = all(capsSrc, /id: '([^']+)'/g);
const gateIds = all(gatesSrc, /id: '([^']+)'/g);
const laneTitles = all(lanesSrc, /title: '([^']+)'/g);
const laneStates = all(lanesSrc, /state: '([A-Z_]+)'/g);
const capStates = all(capsSrc, /state: '([A-Z_]+)'/g);
const STATES = ['READY_IN_PAGE', 'SHADOW_ONLY', 'PREPARED',
  'NEEDS_DANIEL_YES', 'NOT_CONNECTED', 'FORBIDDEN'];
const stateOf = (text, id) => {
  const at = text.indexOf(`id: '${id}'`);
  assert.ok(at >= 0, `missing id ${id}`);
  const m = text.slice(at).match(/state: '([A-Z_]+)'/);
  assert.ok(m, `missing state for ${id}`);
  return m[1];
};

check('exports: state type, lane/capability/gate interfaces, data, counts fn', () => {
  for (const name of ['StarPcState', 'StarPcLane', 'StarPcCapability',
    'StarPcGate', 'STAR_PC_LANES', 'STAR_PC_CAPABILITIES',
    'STAR_PC_GATES', 'STAR_PC_TRUTH', 'starPcCounts']) {
    assert.ok(src.includes(name), `missing export ${name}`);
  }
  for (const s of STATES) assert.ok(src.includes(`'${s}'`), `missing state ${s}`);
});

check('counts: 10 lanes, 12 capabilities, 7 gates', () => {
  assert.equal(laneIds.length, 10);
  assert.equal(capIds.length, 12);
  assert.equal(gateIds.length, 7);
});

check('unique ids in each collection', () => {
  assert.equal(new Set(laneIds).size, laneIds.length);
  assert.equal(new Set(capIds).size, capIds.length);
  assert.equal(new Set(gateIds).size, gateIds.length);
});

check('lane titles exact and in order', () => {
  assert.deepEqual(laneTitles, [
    'Chat & voice', 'Browser work', 'Files & saves', 'Code & push',
    'APIs & keys', 'Email & drives', 'Maps & cameras', 'Trading watch',
    'Wallet watch-only', 'Approvals & safety']);
});

check('honest lane states', () => {
  assert.equal(stateOf(lanesSrc, 'browser-work'), 'SHADOW_ONLY');
  assert.equal(stateOf(lanesSrc, 'code-push'), 'PREPARED');
  assert.equal(stateOf(lanesSrc, 'apis-keys'), 'PREPARED');
  assert.equal(stateOf(lanesSrc, 'trading-watch'), 'PREPARED');
  assert.equal(stateOf(lanesSrc, 'wallet-watch'), 'NEEDS_DANIEL_YES');
  assert.equal(stateOf(lanesSrc, 'approvals-safety'), 'READY_IN_PAGE');
});

check('every state used is a declared StarPcState', () => {
  for (const s of [...laneStates, ...capStates]) {
    assert.ok(STATES.includes(s), `undeclared state ${s}`);
  }
  assert.equal(laneStates.length, 10);
  assert.equal(capStates.length, 12);
});

check('byState census over lanes + capabilities sums to 22', () => {
  const byState = Object.fromEntries(STATES.map((s) => [s, 0]));
  for (const s of [...laneStates, ...capStates]) byState[s] += 1;
  assert.equal(Object.values(byState).reduce((a, b) => a + b, 0), 22);
  assert.ok(byState.FORBIDDEN >= 2);
  assert.ok(byState.SHADOW_ONLY >= 1);
  /* starPcCounts itself must walk both collections into byState. */
  assert.ok(countsSrc.includes('for (const lane of STAR_PC_LANES)'));
  assert.ok(countsSrc.includes('for (const cap of STAR_PC_CAPABILITIES)'));
  assert.ok(countsSrc.includes('lanes: STAR_PC_LANES.length'));
  assert.ok(countsSrc.includes('capabilities: STAR_PC_CAPABILITIES.length'));
  assert.ok(countsSrc.includes('gates: STAR_PC_GATES.length'));
  for (const s of STATES) {
    assert.ok(countsSrc.includes(`${s}: 0`), `byState missing ${s}`);
  }
});

check('every lane fully written with a short text glyph icon', () => {
  for (const field of ['icon:', 'summary:', 'botDoes:', 'danielTap:', 'nextBuild:']) {
    assert.equal(all(lanesSrc, new RegExp(field, 'g')).length >= 10, true, field);
  }
  const icons = all(lanesSrc, /icon: '([^']+)'/g);
  assert.equal(icons.length, 10);
  for (const icon of icons) assert.match(icon, /^[A-Z@]{1,3}$/);
});

check('every capability row compares PC Muse vs STAR now vs next build', () => {
  for (const field of ['capability:', 'pcMuse:', 'starBotsNow:', 'buildUpNext:']) {
    assert.ok(all(capsSrc, new RegExp(field, 'g')).length >= 12, field);
  }
});

check('forbidden rows: money execution and seed/private keys', () => {
  assert.equal(stateOf(capsSrc, 'money-execution'), 'FORBIDDEN');
  assert.equal(stateOf(capsSrc, 'seed-private-keys'), 'FORBIDDEN');
  assert.equal(stateOf(capsSrc, 'browser-open-read'), 'SHADOW_ONLY');
  assert.equal(stateOf(capsSrc, 'background-runtime'), 'NEEDS_DANIEL_YES');
});

check('gates cover main/PR#1, money, seed/private, card/phone/ID, Netlify, runtime', () => {
  for (const id of ['main-pr1-production', 'money-trades', 'seed-private-never',
    'card-phone-id-skip', 'keys-netlify-by-name', 'runtime-live-fetch-ruling']) {
    assert.ok(gateIds.includes(id), `missing gate ${id}`);
  }
  assert.ok(all(gatesSrc, /label: '/g).length >= 7);
  assert.ok(all(gatesSrc, /rule:/g).length >= 7);
});

check('gate rules name the hard lines plainly', () => {
  assert.match(gatesSrc, /Daniel specific yes/);
  assert.match(gatesSrc, /PR #1/);
  assert.match(gatesSrc, /Seed phrases and private keys are never/);
  assert.match(gatesSrc, /card, phone number, or ID, skip/);
  assert.match(gatesSrc, /Netlify encrypted fields/);
  assert.match(gatesSrc, /never go in chat/);
  assert.match(gatesSrc, /Stage 0 shadow/);
  assert.match(gatesSrc, /DISABLED/);
});

check('truth block: in-page shell, STAR top then mascot, runtime off', () => {
  assert.match(truthSrc, /headline:/);
  assert.match(truthSrc, /lines: \[/);
  assert.match(truthSrc, /in the page/);
  assert.match(truthSrc, /STAR at the top/);
  assert.match(truthSrc, /mascot under STAR/);
  assert.match(truthSrc, /runtime is OFF \/ shadow/);
  assert.match(truthSrc, /Stage 0 shadow only/);
  assert.match(truthSrc, /DISABLED by design/);
  assert.ok(all(truthSrc, /^\s+'/gm).length >= 5);
});

check('wallet lane asks only for a public watch-only address', () => {
  const at = lanesSrc.indexOf("id: 'wallet-watch'");
  const lane = lanesSrc.slice(at, lanesSrc.indexOf("id: 'approvals-safety'"));
  assert.match(lane, /public watch-only address/);
  assert.match(lane, /Seed and private keys: never/);
});

check('trading lane is observe only with no profit promise', () => {
  const at = lanesSrc.indexOf("id: 'trading-watch'");
  const lane = lanesSrc.slice(at, lanesSrc.indexOf("id: 'wallet-watch'"));
  assert.match(lane, /Observe and prepare only/);
  assert.match(lane, /no profit promised/);
});

check('no inflated claim strings, no emoji, no excluded provider', () => {
  assert.doesNotMatch(src,
    /LIVE NOW|bots are running|execution enabled|fully autonomous|guaranteed profit/i);
  assert.doesNotMatch(src, /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
  assert.doesNotMatch(src, /deepseek/i);
});

console.log(`star-pc-console: ${pass} pass, 0 fail; lanes=${laneIds.length} capabilities=${capIds.length} gates=${gateIds.length}`);
