/* Toolbox: catalog honesty, categories, permissions, UI wiring. */
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const js = transformSync(read('src/toolbox.ts'), { loader: 'ts', format: 'esm' }).code;
const m = await import(`data:text/javascript,${encodeURIComponent(js)}`);
check('10 categories all non-empty', m.TOOLBOX_CATEGORIES.length === 10 &&
  m.TOOLBOX_CATEGORIES.every((c) => m.toolboxByCategory(c).length > 0),
  m.TOOLBOX_CATEGORIES.join());
check('32 tools unique ids, validator clean', m.TOOLBOX_TOOLS.length === 32 &&
  new Set(m.TOOLBOX_TOOLS.map((x) => x.id)).size === 32 && m.validateToolbox().length === 0,
  m.validateToolbox().join(';'));
check('CAN_EXECUTE false, permissions NOT_GRANTED/PREPARE_ONLY only',
  m.TOOLBOX_CAN_EXECUTE === false &&
  m.TOOLBOX_TOOLS.every((x) => ['NOT_GRANTED','PREPARE_ONLY'].includes(x.permission)));
check('finance-prepare all PREPARE_ONLY incl CashApp/PayPal/Chime NOT_CONNECTED',
  m.toolboxByCategory('finance-prepare').every((x) => x.permission === 'PREPARE_ONLY') &&
  ['cashapp','paypal','chime'].every((id) =>
    m.TOOLBOX_TOOLS.find((x) => x.id === id)?.status === 'NOT_CONNECTED'));
check('every tool: router class + bot assignment + risk + prepare',
  m.TOOLBOX_TOOLS.every((x) => x.routerClass && x.assignedBot && x.risk && x.prepare));
check('statuses honest set, NOT_CONNECTED present, no LIVE claim',
  m.TOOLBOX_TOOLS.every((x) => ['WIRED','STRUCTURED','NOT_CONNECTED'].includes(x.status)) &&
  m.TOOLBOX_TOOLS.some((x) => x.status === 'NOT_CONNECTED'));
const ui = read('src/ToolboxPanel.tsx');
check('UI: dialog, tablist, aria-pressed, 56px, search, CAN_EXECUTE=false',
  ui.includes('role="dialog"') && ui.includes('role="tablist"') && ui.includes('aria-pressed') &&
  ui.includes('min-h-[56px]') && ui.includes('Search tools') && ui.includes('CAN_EXECUTE=false'));
check('UI: no credential/login/scraping/execution code',
  !/type="password"|fetch\(|iframe|localStorage/.test(ui));
const core = read('src/app-core.tsx');
check('shell: Toolbox button in pinned strip + lazy panel, screens unchanged',
  core.includes('🧰 Toolbox') && core.includes("import('./ToolboxPanel')"));
console.log(`\ntoolbox: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
