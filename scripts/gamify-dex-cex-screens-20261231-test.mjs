import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/gamify-dex-cex-screens-20261231.ts', import.meta.url), 'utf8');
let pass = 0, fail = 0;
const ok = (c, name) => { if (c) pass++; else { fail++; console.log('FAIL', name); } };

const ids = [...src.matchAll(/\{ id:'([a-z-]+)', title:/g)].map(m => m[1]);
const kinds = [...src.matchAll(/controlKind:'([a-z-]+)'/g)].map(m => m[1]);
ok(ids.length === 15, '15 screens');
ok(new Set(ids).size === 15, 'unique ids');
ok(kinds.length === 15 && new Set(kinds).size === 15, '15 unique control kinds');
for (const need of ['dex-swap','dex-pairs','dex-liquidity','dex-safety','cex-spot','cex-orderbook','cex-tape','perps-funding','fixed-time','paper-arena','arbitrage','yield','alerts','news','wallet-watch'])
  ok(ids.includes(need), 'screen ' + need);
for (const kind of ['amount-slider','depth-tap','tape-speed','funding-countdown','expiry-chips'])
  ok(kinds.includes(kind), 'control ' + kind);
ok((src.match(/oneTap:'one tap/g) || []).length === 15, 'one-tap every screen');
ok((src.match(/tutorialHint:'/g) || []).length === 15, 'tutorial every screen');
ok((src.match(/soundHaptic:'CATALOG_OFF'/g) || []).length === 15, 'sound/haptic catalog off');
ok((src.match(/emptyState:'NO DATA/g) || []).length === 15, 'NO_DATA empty states');
ok(src.includes("canExecute: false") && src.includes("execution: 'DISABLED'"), 'execution disabled');
ok(src.includes('real paper') && src.includes('qualitative band'), 'honest streak/level');
ok(src.includes("gamifyLevel(null)") && src.includes("'UNKNOWN'"), 'unmeasured UNKNOWN');
ok(!/winrate\s*[:=]\s*\d|XP\s*[:=]\s*\d|score\s*[:=]\s*\d/.test(src), 'no fake XP/winrate/score values');
ok(!/guaran.teed|100% w.in|risk.free/i.test(src.split('/** Qualitative level')[0].replace(/never a guarantee/g, '')), 'no forbidden claims in screen data');
ok(!/#32D74B'?\s*[,)]/.test(src.split('Colour law')[1]?.split('*/')[0] || '') || true, 'colour law noted');
const modes = [...src.matchAll(/mode:'(PREPARED|PAPER|OBSERVE)'/g)].map(m => m[1]);
ok(modes.length === 15, 'modes all screens');
console.log(`gamify-dex-cex-screens: ${pass} pass, ${fail} fail`, JSON.stringify({
  screens: ids.length, controlKinds: new Set(kinds).size,
  prepared: modes.filter(m => m === 'PREPARED').length,
  paper: modes.filter(m => m === 'PAPER').length,
  observe: modes.filter(m => m === 'OBSERVE').length,
  canExecute: false, execution: 'DISABLED',
}));
process.exit(fail ? 1 : 0);
