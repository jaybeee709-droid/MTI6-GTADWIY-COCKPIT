import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok) => { console.log(ok ? 'ok' : 'FAIL', n); ok ? pass++ : fail++; };
const panel = readFileSync('src/components/settings/AnSurfacePanel.tsx', 'utf8');
const hooks = readFileSync('src/components/settings/FunctionHooksPanel.tsx', 'utf8');
const lanes = [...panel.matchAll(/^\s+([A-N]): \(\) => import\(/gm)].map((m) => m[1]);
check('loader map A-N exactly once', lanes.join('') === 'ABCDEFGHIJKLMN');
check('no static A-N import in panel', !/^import .*from '\.\.\/\.\.\/(world-|global-|dex-|universal-|master-|keyless-|method-|miss-)/m.test(panel));
check('lazy after TwentyLanesPanel', hooks.indexOf('<TwentyLanesPanel />') < hooks.indexOf('<AnSurfacePanel />')
  && /lazy\(\(\) => import\('\.\/AnSurfacePanel'\)\)/.test(hooks));
check('C/E/J/L inventory-only labelled', ['C', 'E', 'J', 'L'].every((l) => panel.includes(`${l}: 'INVENTORY_ONLY'`)));
check('counts sum 14', panel.includes('7 wired + 3 panel-chain + 4 inventory-only + 0 unwired = 14'));
console.log(`an-surface-panel: ${pass} pass, ${fail} fail`);
if (fail) process.exit(1);
