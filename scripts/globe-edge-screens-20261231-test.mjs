// Globe edge screens test — plain-text assertions, no repo imports.
import { readFileSync } from 'node:fs';
const data = readFileSync(new URL('../src/globe-edge-screens-20261231.ts', import.meta.url), 'utf8');
const comp = readFileSync(new URL('../src/components/GlobeEdgeScreens.tsx', import.meta.url), 'utf8');
const host = readFileSync(new URL('../src/worlds/CryptoGlobe58.tsx', import.meta.url), 'utf8');
let pass = 0, fail = 0;
const ok = (c, name) => { if (c) pass++; else { fail++; console.log('FAIL', name); } };

const rows = [...data.matchAll(/\{ id:'([^']+)', label:'([^']+)', title:'([^']+)', icon:'([^']+)', accent:'(#[0-9A-Fa-f]{6})', group:'([A-Z]+)', mode:'([A-Z]+)', readiness:'([A-Z_]+)'/g)];
ok(rows.length === 16, '16 globe-edge screens');
const ids = rows.map(r => r[1]);
ok(new Set(ids).size === 16, 'unique ids');
for (const need of ['dex-swap','dex-pairs','dex-liquidity','dex-safety','cex-spot','cex-orderbook','cex-tape','perps-funding','fixed-time','paper-arena','arbitrage','yield','alerts','news','wallet-watch','earnings-world'])
  ok(ids.includes(need), 'has ' + need);
ok(rows.filter(r => r[1] !== 'earnings-world').length === 15, '15 DEX/CEX dashboards');
ok(rows.every(r => r[2] && r[4]), 'label + circle icon every screen');
ok(rows.every(r => !/^#(32D74B|FF3B30|FF0000|E53935)$/i.test(r[5])), 'colour law accents');
ok(rows.every(r => ['PREPARED','PAPER','OBSERVE'].includes(r[7])), 'PREPARED/paper/observe only');
ok((data.match(/emptyState:'NO DATA/g) || []).length === 16, 'honest NO_DATA every screen');
ok(data.includes("canExecute: false") && data.includes("execution: 'DISABLED'"), 'execution disabled');
ok(data.includes('globeEdgePosition') && data.includes('44 * Math.cos'), 'ring position at globe edge');
ok(comp.includes('ge-twinkle') && comp.includes('prefers-reduced-motion'), 'twinkling stars, reduced motion');
ok(comp.includes('aria-pressed') && comp.includes('onClick={() => tap(s)}'), 'tappable screens');
ok(comp.includes('rounded-full') && comp.includes('s.label'), 'circle icon + label');
ok(comp.includes('onOpenEarnings') && comp.includes('NO SCREEN OPEN'), 'earnings route + honest empty');
ok(!/guaranteed|risk-free|100% win/i.test(data + comp), 'no forbidden claims');
ok(host.includes("import { GlobeEdgeScreens }") && host.includes('<GlobeEdgeScreens'), 'mounted in CryptoGlobe58');
ok(host.includes("onOpenWorld?.('earnings')"), 'earnings tap routes to Earnings World');

console.log(`globe-edge-screens: ${pass} pass, ${fail} fail {screens:16, dexCex:15, earnings:1, canExecute:false, execution:'DISABLED'}`);
process.exit(fail ? 1 : 0);
