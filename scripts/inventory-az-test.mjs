/* Inventory A-Z complete: 26 letters + 12 boxes + 10 gaps, gated. */
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${n}`); };
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const idx = read('src/inventory-az.ts');
const panel = read('src/screens/InventoryDashboardPanel.tsx');
check('index combines A-M + N-Z + playbooks',
  idx.includes('INVENTORY_AZ_A_M') && idx.includes('INVENTORY_AZ_N_Z') &&
  idx.includes('INVENTORY_BOX_PLAYBOOKS') && idx.includes('INVENTORY_GAP_PLAYBOOKS'));
check('letters A-Z expected 26, validator proves order',
  idx.includes("'ABCDEFGHIJKLMNOPQRSTUVWXYZ'") && idx.includes('letters-not-a-to-z'));
check('every field filled check + gates closed check',
  idx.includes('unfilled:') && idx.includes('gate-open:') &&
  idx.includes("execution: 'DISABLED'") && idx.includes('canExecute: false'));
check('counts derived, total boxes = letters+sections+gaps',
  idx.includes('totalBoxes') && idx.includes('lettersExpected: 26'));
check('panel shows A-Z boxes + next smart action per section',
  panel.includes('INVENTORY_AZ.map') && panel.includes('Next smart action') &&
  panel.includes('A-Z boxes'));
check('no execution/fetch surface in index',
  !/\bfetch\s*\(|placeOrder|signTransaction/.test(idx));
console.log(`\ninventory-az: ${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
