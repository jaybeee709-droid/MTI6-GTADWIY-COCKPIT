/* MTI6 signups handoff (2027-01-02): all signups together,
 * lawful only, queue refs mirror, save legs honest, no
 * credential values, canExecute false. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };
const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/signups-handoff-20270102.ts`, 'utf8');
const queue = readFileSync(`${root}src/api-keys-wallets-together-queue.ts`, 'utf8');
const queueIds = [...queue.matchAll(/I\(\d+, '([^']+)'/g)].map((x) => x[1]);

check('extends together queue, duplicates none', () => {
  assert.ok(src.includes("from './api-keys-wallets-together-queue'"));
  assert.ok(!src.includes('export const KEYS_WALLETS_TOGETHER_QUEUE'));
  assert.ok(!src.includes('MTI6_NVIDIA_API_KEY'));
});
check('12 rows mirror queue order exactly', () => {
  const block = src.split('SIGNUP_HANDOFF_ROWS')[1].split('export interface SaveLeg')[0];
  const ids = [...block.matchAll(/queueId: '([^']+)'/g)].map((x) => x[1]);
  assert.equal(queueIds.length, 12);
  assert.deepEqual(ids, queueIds);
  assert.equal([...block.matchAll(/canExecute: false/g)].length, 12);
  assert.equal([...block.matchAll(/fallback: NO_DATA/g)].length, 12);
});
check('owners: tap 6, check-first 3, decision 1, together 2', () => {
  const block = src.split('SIGNUP_HANDOFF_ROWS')[1].split('export interface SaveLeg')[0];
  const owners = [...block.matchAll(/owner: '([^']+)'/g)].map((x) => x[1]);
  const n = (o) => owners.filter((x) => x === o).length;
  assert.equal(n('DANIEL_TAP'), 6);
  assert.equal(n('CHECK_FIRST'), 3);
  assert.equal(n('DECISION'), 1);
  assert.equal(n('TOGETHER'), 2);
});
check('save legs honest, Drive and email owed at 97', () => {
  const block = src.split('SIGNUP_SAVE_LEGS')[1].split('SIGNUP_PICKUP_STEPS')[0];
  const ids = [...block.matchAll(/\{ id: '([^']+)'/g)].map((x) => x[1]);
  assert.deepEqual(ids, ['github-development', 'drive-folder', 'gmail-handoff', 'local-memory']);
  assert.equal([...block.matchAll(/state: 'IN_REPO'/g)].length, 2);
  assert.equal([...block.matchAll(/state: 'OWED_AT_97'/g)].length, 2);
  assert.ok(src.includes('markdown handoff plus manifest only, never bundle or zip'));
  assert.ok(src.includes('main untouched'));
});
check('pickup steps for the next one', () => {
  for (const s of ['Fetch development first', 'resume at the first unfinished row',
    'no duplicates', 'one tap at a time', 'dated probe before calling anything connected',
    'tests, build and smoke'])
    assert.ok(src.includes(s), s);
});
check('lawful only, universal connector, gates stay', () => {
  for (const s of ['Lawful only', 'never fetched', 'Universal Connector',
    'Never called connected before a key or a dated probe',
    'already has an account', 'Free first',
    'Daniel himself does password, card, phone, KYC',
    'never sign and never move money', 'never merge PR 1'])
    assert.ok(src.includes(s), s);
});
check('wallets public watch only, no signing', () => {
  assert.equal([...src.matchAll(/public watch address only/g)].length, 2);
  assert.equal([...src.matchAll(/zero signing in MTI6/g)].length, 2);
  assert.ok(src.includes('recovery phrase offline himself'));
});
check('honest counts, no credential values or network', () => {
  assert.ok(src.includes("count: 'UNKNOWN'"));
  assert.ok(src.includes('connected: 0'));
  assert.ok(src.includes('live: 0'));
  assert.ok(src.includes("execution: 'DISABLED'"));
  assert.ok(src.includes('SIGNUPS_HANDOFF_CAN_EXECUTE = false'));
  assert.ok(!/canExecute: true/.test(src));
  assert.ok(!/process\.env|fetch\(|https?:\/\//.test(src));
  assert.ok(!/(api[_-]?key|token|password)\s*[:=]\s*['"][A-Za-z0-9]/.test(src));
});
console.log(`signups-handoff-20270102: ${pass} pass, 0 fail; rows=12 tap=6 checkFirst=3 decision=1 together=2 saveLegs=4 owedAt97=2 live=0`);
