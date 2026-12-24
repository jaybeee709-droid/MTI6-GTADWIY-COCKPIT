// Inventory A-Z boxes A-M test — lane AZ-1.
// Run: node scripts/inventory-az-a-m-test.mjs
// Verifies: exactly 13 boxes, letters exact A-M in order, every
// field filled (topic/whatIsInBox/botJob/smartSteps/
// checksBeforeActing/neverDo/escalateToOwnerWhen/successEvidence),
// honest states never bare LIVE/VERIFIED, gates execution DISABLED /
// canExecute false / guaranteedProfit false on every box, lookup
// helper honesty, and validate() rejecting broken input.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, WORKTREE } from './workforce-test-helpers.mjs';

const m = await loadBundled('src/inventory-az-a-m.ts', 'inventory-az-a-m-lane-az1');
const { check, report } = makeChecks('Inventory A-Z A-M');

const boxes = m.INVENTORY_AZ_A_M;
const LETTERS = 'ABCDEFGHIJKLM'.split('');

/* Count + exact letters A-M */
check('count: exactly 13 boxes', boxes.length === 13, `got ${boxes.length}`);
check('letters: exact A-M in order',
  boxes.map((b) => b.letter).join('') === 'ABCDEFGHIJKLM',
  boxes.map((b) => b.letter).join(','));
check('letters: exported letter list is A-M',
  m.INVENTORY_AZ_A_M_LETTERS.join('') === 'ABCDEFGHIJKLM');
check('letters: no duplicates', new Set(boxes.map((b) => b.letter)).size === 13);
check('topics: 13 distinct topics', new Set(boxes.map((b) => b.topic)).size === 13);

/* No empty fields anywhere */
const ARRAY_FIELDS = [
  'whatIsInBox', 'smartSteps', 'checksBeforeActing', 'neverDo',
  'escalateToOwnerWhen', 'successEvidence',
];
for (const b of boxes) {
  check(`${b.letter}: topic filled`, typeof b.topic === 'string' && b.topic.trim().length > 0);
  check(`${b.letter}: botJob filled`, typeof b.botJob === 'string' && b.botJob.trim().length > 0);
  for (const f of ARRAY_FIELDS) {
    check(`${b.letter}: ${f} filled (>=3 concrete items)`,
      Array.isArray(b[f]) && b[f].length >= 3 &&
      b[f].every((s) => typeof s === 'string' && s.trim().length > 0),
      JSON.stringify(b[f]));
  }
  check(`${b.letter}: smartSteps are ordered (numbered)`,
    b.smartSteps.every((s, i) => s.startsWith(`${i + 1}.`)),
    b.smartSteps.join(' | '));
}

/* Gates on every box */
check('gates: execution DISABLED on all 13', boxes.every((b) => b.execution === 'DISABLED'));
check('gates: canExecute false on all 13', boxes.every((b) => b.canExecute === false));
check('gates: guaranteedProfit false on all 13',
  boxes.every((b) => b.guaranteedProfit === false));

/* Honest states: never bare LIVE / VERIFIED */
const HONEST = new Set([
  'NOT_CONNECTED', 'KEY_STORED_NOT_CONNECTED', 'UNVERIFIED', 'UNMEASURED',
  'NO_DATA', 'DESIGN_ONLY', 'SHADOW_ONLY', 'PARTIALLY_CONNECTED_UNVERIFIED',
  'PREPARED_ONLY',
]);
check('honestState: every box uses an honest state word',
  boxes.every((b) => HONEST.has(b.honestState)),
  boxes.map((b) => `${b.letter}:${b.honestState}`).join(' '));
check('honestState: no box claims bare LIVE or VERIFIED',
  boxes.every((b) => b.honestState !== 'LIVE' && b.honestState !== 'VERIFIED'));

/* Lookup helper */
check('lookup: A is APIs, M is Mobile/Screens',
  m.inventoryAzBoxAM('A')?.topic.includes('APIs') &&
  m.inventoryAzBoxAM('M')?.topic.includes('Mobile'));
check('lookup: case/space normalised', m.inventoryAzBoxAM(' c ')?.letter === 'C');
check('lookup: N-Z / unknown / non-string is null, never guessed',
  m.inventoryAzBoxAM('N') === null && m.inventoryAzBoxAM('Z') === null &&
  m.inventoryAzBoxAM('') === null && m.inventoryAzBoxAM(null) === null &&
  m.inventoryAzBoxAM(3) === null);

/* Validate: clean on real data, catches broken input */
check('validate: real boxes valid', m.validateInventoryAzAM().length === 0,
  m.validateInventoryAzAM().join(','));
check('validate: explicit real list valid',
  m.validateInventoryAzAM(boxes).length === 0);
const clone = () => boxes.map((b) => ({ ...b }));
check('validate: missing box fails', m.validateInventoryAzAM(clone().slice(0, 12)).length > 0);
check('validate: wrong letter order fails', (() => {
  const c = clone(); [c[0], c[1]] = [c[1], c[0]];
  return m.validateInventoryAzAM(c).some((e) => e.startsWith('letters:'));
})());
check('validate: empty field fails', (() => {
  const c = clone(); c[3] = { ...c[3], neverDo: [] };
  return m.validateInventoryAzAM(c).includes('empty-neverDo:D');
})());
check('validate: gate flip fails', (() => {
  const c = clone(); c[5] = { ...c[5], canExecute: true };
  return m.validateInventoryAzAM(c).includes('canExecute:F');
})());
check('validate: LIVE overclaim fails', (() => {
  const c = clone(); c[0] = { ...c[0], honestState: 'LIVE' };
  return m.validateInventoryAzAM(c).includes('honestState:A');
})());
check('validate: non-array fails', m.validateInventoryAzAM(null).length > 0);

/* Source discipline: no network / secrets / money paths in module */
const src = readFileSync(path.join(WORKTREE, 'src/inventory-az-a-m.ts'), 'utf8');
check('source: no fetch/network/storage calls',
  !/\bfetch\s*\(|XMLHttpRequest|WebSocket|localStorage|indexedDB/.test(src));
check('source: no secret values or env reads',
  !/process\.env|import\.meta\.env|\bsk-[A-Za-z0-9]{8,}|-----BEGIN/.test(src));
check('source: no profit guarantee language',
  !/guaranteed (profit|return|income)/i.test(src.replace(/guaranteedProfit/g, '')));

report();
