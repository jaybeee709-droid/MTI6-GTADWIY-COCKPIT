// Lane 08 count/truth derivation — derives headline counts from code, compares to claims.
// Claims (2026-12-15 save email): DEX58 53+2+3+0, API 84+7, screens 25, mobile 14, sweep 190.
import { readFileSync, readdirSync } from 'node:fs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
let fail = 0;
const check = (name, derived, claimed) => {
  const ok = JSON.stringify(derived) === JSON.stringify(claimed);
  console.log(`${ok ? 'OK  ' : 'FLAG'} ${name}: derived=${JSON.stringify(derived)} claimed=${JSON.stringify(claimed)}`);
  if (!ok) fail++;
};
// API tiers: count provider ids per tier array in shared metadata
const meta = read('packages/knowledge-data/src/api-tier-metadata.ts');
let tierTotal = 0, tiers = 0;
for (let n = 1; n <= 14; n++) {
  const m = meta.match(new RegExp(`TIER${n}_PROVIDERS[^=]*= \\[([\\s\\S]*?)\\n\\];`));
  if (m) { tiers++; tierTotal += (m[1].match(/id: '/g) || []).length; }
}
check('api keyless tiers', [tiers, tierTotal], [14, 84]);
const seams = (meta.match(/MTI6_[A-Z_]+_KEY/g) || []).filter((v, i, a) => a.indexOf(v) === i);
console.log(`     keyed seam env names in metadata: ${seams.length} ${seams.join(',')}`);
// Screens: WORLDS ids + MENU_WORLD_IDS
const app = read('src/app-types.tsx');
const worlds = app.match(/export const WORLDS[\s\S]*?\n\];/)[0];
check('web screens (WORLDS ids)', (worlds.match(/id: '/g) || []).length, 25);
const menu = app.match(/MENU_WORLD_IDS: WorldId\[\] = \[([\s\S]*?)\];/)[1];
check('menu world ids', (menu.match(/'[a-z-]+'/g) || []).length, 11);
// Mobile sections
const sections = read('mobile/src/data/sections.ts');
const secIds = [...sections.matchAll(/id: '([a-z-]+)'/g)].map(m => m[1]);
console.log(`     mobile section ids found: ${secIds.length} (matrix lane derives 4 tab + 10 stack = 14; see docs/MOBILE-PARITY-MATRIX-2026-12-15.md)`);
// Sweep: candidate definitions
const suites = readdirSync(new URL('../scripts/', import.meta.url)).filter(f => /-tests?\.mjs$/.test(f));
console.log(`     scripts/*-test(s).mjs suites now: ${suites.length} (claim 'sweep 190' UNMEASURED: no definition on record; lane 09 measured 191 baseline suites + new lanes added more; route smoke is 89 checks, a different denominator)`);
console.log('     DEX58 53+2+3+0: derived by scripts/dex58-flip-evidence-test.mjs + honesty-counts-test.mjs (run those; not re-derived here)');
console.log(fail ? `${fail} FLAG(S)` : 'all derived counts match claims');
process.exit(fail ? 1 : 0);
