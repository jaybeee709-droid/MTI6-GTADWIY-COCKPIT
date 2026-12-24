/* Inventory A-Z N-Z: 13 filled boxes, exact letters, no empty
   fields, execution disabled in every box. */
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';

let pass = 0, fail = 0;
const check = (n, ok, d = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`);
  ok ? pass++ : fail++;
};
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const src = read('src/inventory-az-n-z.ts');
const js = transformSync(src, { loader: 'ts', format: 'esm' }).code;
const m = await import(`data:text/javascript,${encodeURIComponent(js)}`);

const boxes = m.INVENTORY_AZ_N_Z;
const EXPECTED = 'NOPQRSTUVWXYZ'.split('');

check('exports INVENTORY_AZ_N_Z + validate + letters',
  Array.isArray(boxes) &&
  typeof m.validateInventoryAzNZ === 'function' &&
  Array.isArray(m.INVENTORY_AZ_N_Z_LETTERS));
check('exactly 13 boxes', boxes.length === 13, `got ${boxes.length}`);
check('letters exact N-Z in order, no dupes, none missing',
  boxes.map((b) => b.letter).join('') === EXPECTED.join('') &&
  m.INVENTORY_AZ_N_Z_LETTERS.join('') === EXPECTED.join('') &&
  new Set(boxes.map((b) => b.letter)).size === 13);
check('validate() clean on shipped boxes',
  m.validateInventoryAzNZ().length === 0,
  m.validateInventoryAzNZ().join(','));

const LIST_FIELDS = [
  'whatIsInBox', 'smartSteps', 'checksBeforeActing',
  'neverDo', 'escalateToOwnerWhen', 'successEvidence',
];
const TEXT_FIELDS = ['topic', 'botJob', 'honestState'];

for (const b of boxes) {
  check(`${b.letter}: topic/botJob/honestState filled`,
    TEXT_FIELDS.every((f) => typeof b[f] === 'string' && b[f].trim().length >= 10),
    TEXT_FIELDS.map((f) => `${f}=${(b[f] || '').length}`).join(' '));
  check(`${b.letter}: every list filled (>=3, non-empty, unique)`,
    LIST_FIELDS.every((f) =>
      Array.isArray(b[f]) && b[f].length >= 3 &&
      b[f].every((item) => typeof item === 'string' && item.trim().length >= 10) &&
      new Set(b[f]).size === b[f].length));
  check(`${b.letter}: smartSteps ordered 1..n`,
    b.smartSteps.every((s, i) => s.startsWith(`${i + 1}. `)));
  check(`${b.letter}: gates closed (DISABLED/false/false)`,
    b.execution === 'DISABLED' && b.canExecute === false &&
    b.guaranteedProfit === false);
}

check('topics unique and on-domain',
  new Set(boxes.map((b) => b.topic)).size === 13 &&
  /Networks/.test(boxes[0].topic) &&
  /Opportunities/.test(boxes[1].topic) &&
  /Providers/.test(boxes[2].topic) &&
  /Quality/.test(boxes[3].topic) &&
  /Registry/.test(boxes[4].topic) &&
  /Security/.test(boxes[5].topic) &&
  /Tools/.test(boxes[6].topic) &&
  /owner gates/i.test(boxes[7].topic) &&
  /Verification/.test(boxes[8].topic) &&
  /Wallet watch-only/.test(boxes[9].topic) &&
  /Execution gate/.test(boxes[10].topic) &&
  /Yield/.test(boxes[11].topic) &&
  /Zero-truth/.test(boxes[12].topic));

// Honesty pins: the load-bearing rules must be written in the boxes.
const all = JSON.stringify(boxes);
check('honesty rules pinned in box text',
  all.includes('KEY STORED is not connected') &&
  all.includes('UNKNOWN is not zero') &&
  all.includes('ends at PREPARED') &&
  all.includes('no APY promise') &&
  all.includes('seed phrase') &&
  all.includes('silence') &&
  all.includes('UNMEASURED') &&
  all.includes('NO_DATA'));

// validate() must catch broken boxes, not just bless good ones.
const clone = () => JSON.parse(JSON.stringify(boxes));
const missing = clone(); missing.pop();
check('validate catches a missing letter',
  m.validateInventoryAzNZ(missing).length > 0);
const emptied = clone(); emptied[0].neverDo = [];
check('validate catches an empty neverDo list',
  m.validateInventoryAzNZ(emptied).some((e) => e.includes('neverDo')));
const blanked = clone(); blanked[5].botJob = '  ';
check('validate catches a blank botJob',
  m.validateInventoryAzNZ(blanked).some((e) => e.includes('botJob')));
const flipped = clone(); flipped[10].canExecute = true;
check('validate catches canExecute flipped true',
  m.validateInventoryAzNZ(flipped).some((e) => e.includes('canExecute')));
const promised = clone(); promised[11].guaranteedProfit = true;
check('validate catches guaranteedProfit flipped true',
  m.validateInventoryAzNZ(promised).some((e) => e.includes('guaranteedProfit')));
const unordered = clone();
[unordered[0].smartSteps[0], unordered[0].smartSteps[1]] =
  [unordered[0].smartSteps[1], unordered[0].smartSteps[0]];
check('validate catches unordered smartSteps',
  m.validateInventoryAzNZ(unordered).some((e) => e.includes('smartSteps')));

// Source discipline: no network, no env/secret reads, no execution API.
check('source: no fetch/http/env/websocket/signing calls',
  !/fetch\(|https?:\/\/|process\.env|WebSocket|XMLHttpRequest|signTransaction|sendTransaction/.test(src));

console.log(`\ninventory-az-n-z: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
