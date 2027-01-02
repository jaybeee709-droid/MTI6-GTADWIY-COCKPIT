/* Owner Commands (2027-01-01): voice/text/sign-camera channels,
 * camera on only by Daniel, no watching otherwise, reserved-gate
 * confirm, vault existence only, sign-in tap, honest NO_DATA /
 * NOT_CONNECTED, canExecute false, execution DISABLED. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };

const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/owner-commands-20270101.ts`, 'utf8');
const session = readFileSync(`${root}src/personal-session.ts`, 'utf8');

const section = (start, end) => {
  const a = src.indexOf(start);
  assert.ok(a >= 0, `missing section ${start}`);
  const b = end ? src.indexOf(end, a) : src.length;
  assert.ok(b > a, `missing end ${end}`);
  return src.slice(a, b);
};
const channelsSrc = section('export const OWNER_COMMAND_CHANNELS', 'export interface OwnerCommandStep');
const flowSrc = section('export const OWNER_COMMAND_FLOW', 'export interface OwnerCommandIntent');
const intentsSrc = section('export const OWNER_COMMAND_INTENTS', 'export interface OwnerCommandGate');
const gatesSrc = section('export const OWNER_COMMAND_RESERVED_GATES', 'export interface OwnerCommandNoLeakRule');
const noLeakSrc = section('export const OWNER_COMMAND_NO_LEAK', 'export const OWNER_COMMAND_TRUTH');
const truthSrc = section('export const OWNER_COMMAND_TRUTH', 'export interface OwnerCommandCounts');

const all = (text, re) => [...text.matchAll(re)].map((x) => x[1]);
const channelIds = all(channelsSrc, /id: '([^']+)'/g);
const flowIds = all(flowSrc, /id: '([^']+)'/g);
const intentIds = all(intentsSrc, /id: '([^']+)'/g);
const gateIds = all(gatesSrc, /id: '([^']+)'/g);
const noLeakIds = all(noLeakSrc, /id: '([^']+)'/g);
const STATES = ['READY_IN_PAGE', 'PREPARED', 'NO_DATA', 'NOT_CONNECTED'];
const channelStates = all(channelsSrc, /state: '([A-Z_]+)'/g);
const intentStates = all(intentsSrc, /state: '([A-Z_]+)'/g);
const stateOf = (text, id) => {
  const at = text.indexOf(`id: '${id}'`);
  assert.ok(at >= 0, `missing id ${id}`);
  const m = text.slice(at).match(/state: '([A-Z_]+)'/);
  assert.ok(m, `missing state for ${id}`);
  return m[1];
};

check('extends sealed personal session, does not duplicate it', () => {
  assert.ok(src.includes("from './personal-session'"));
  assert.ok(src.includes('botProjection'));
  assert.ok(src.includes('signInAssistDecision'));
  assert.match(src, /does not duplicate/);
  assert.ok(session.includes('export function botProjection'));
  assert.ok(!src.includes('export const COMPARTMENTS'));
});

check('counts: 3 channels, 6 flow steps, 10 intents, 5 gates, 9 no-leak rules', () => {
  assert.deepEqual(channelIds, ['text', 'voice', 'sign-camera']);
  assert.equal(flowIds.length, 6);
  assert.equal(intentIds.length, 10);
  assert.deepEqual(gateIds, ['money-signing', 'production', 'passwords', 'destructive', 'credentials']);
  assert.equal(noLeakIds.length, 9);
  assert.equal(new Set([...channelIds, ...flowIds, ...intentIds, ...gateIds, ...noLeakIds]).size, 33);
});

check('camera on only by Daniel, no watching otherwise', () => {
  assert.match(channelsSrc, /camera opens only on his tap/);
  assert.match(channelsSrc, /Watching when off/);
  assert.match(noLeakSrc, /Camera turns on only by Daniel/);
  assert.match(noLeakSrc, /No watching, listening or recording when a channel is off/);
  assert.match(truthSrc, /cameraDefault: 'OFF'/);
  assert.match(truthSrc, /micDefault: 'OFF'/);
  assert.match(truthSrc, /watchingWhenOff: 'NEVER'/);
});

check('voice and sign honest states, quality NO_DATA never claimed', () => {
  assert.equal(stateOf(channelsSrc, 'text'), 'READY_IN_PAGE');
  assert.equal(stateOf(channelsSrc, 'voice'), 'PREPARED');
  assert.equal(stateOf(channelsSrc, 'sign-camera'), 'NOT_CONNECTED');
  assert.match(truthSrc, /signRecognitionQuality: 'NO_DATA'/);
  assert.match(truthSrc, /voiceRecognitionQuality: 'NO_DATA'/);
  assert.match(truthSrc, /connectedLive: 0/);
  for (const s of [...channelStates, ...intentStates]) assert.ok(STATES.includes(s), s);
});

check('vault existence only, bots never see password/personal values', () => {
  assert.match(noLeakSrc, /exists and its status only, never what is inside/);
  assert.match(noLeakSrc, /never see password or personal information values/);
  assert.match(truthSrc, /botVaultView: 'EXISTENCE_ONLY'/);
  assert.ok(src.includes('FORBIDDEN_FIELDS'));
  assert.ok(!/passwordValue|personalValue|secretValue/.test(src));
});

check('reserved gates confirm, sign-in tap prepare-only', () => {
  assert.match(flowSrc, /Exact screen, one field, one tap by Daniel/);
  assert.match(gatesSrc, /Daniel approves and signs himself/);
  assert.match(gatesSrc, /Daniel enters it himself/);
  assert.match(noLeakSrc, /prepare-only on sites Daniel allowlisted, and only after his tap/);
  const intentGates = all(intentsSrc, /gate: '([^']+)'/g);
  for (const g of intentGates) assert.ok(g === 'none-inside' || gateIds.includes(g), g);
});

check('no face recognition, frames discarded, stop halts all', () => {
  assert.match(noLeakSrc, /No facial recognition/);
  assert.match(noLeakSrc, /discarded; no video is stored/);
  assert.match(noLeakSrc, /Stop by voice, text or sign halts/);
  assert.ok(intentIds.includes('stop'));
  assert.ok(intentIds.includes('camera-off'));
});

check('canExecute false everywhere, execution DISABLED, no network/env/secrets', () => {
  const rows = channelIds.length + flowIds.length + intentIds.length + gateIds.length + noLeakIds.length;
  // 33 rows + 5 interface declarations of canExecute: false
  assert.equal(all(src, /canExecute: false/g).length, rows + 5);
  assert.ok(!src.includes('canExecute: true'));
  assert.match(src, /execution: 'DISABLED'/);
  assert.ok(!/fetch\(|process\.env|localStorage|getUserMedia|MediaRecorder/.test(src));
});

console.log(`owner-commands-20270101: ${pass} pass, 0 fail; channels=${channelIds.length} flow=${flowIds.length} intents=${intentIds.length} gates=${gateIds.length} noLeak=${noLeakIds.length}`);
