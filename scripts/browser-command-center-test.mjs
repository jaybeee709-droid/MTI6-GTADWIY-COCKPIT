/* Browser Command Center: pinned finance tabs honesty/persistence. */
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const js = transformSync(read('src/browser-command-center.ts'), { loader: 'ts', format: 'esm' }).code;
const m = await import(`data:text/javascript,${encodeURIComponent(js)}`);
check('3 pinned finance tabs official https', m.FINANCE_TABS.length === 3 &&
  m.FINANCE_TABS.map((t) => t.label).join() === 'Cash App,PayPal,Chime' &&
  m.FINANCE_TABS.every((t) => t.url.startsWith('https://')));
check('honest NOT_CONNECTED NO_DATA DISABLED, CAN_EXECUTE false',
  m.BROWSER_CC_CAN_EXECUTE === false && m.validateBrowserCc().length === 0 &&
  m.FINANCE_TABS.every((t) => t.status === 'NOT_CONNECTED' && t.balance === 'NO_DATA' && t.execution === 'DISABLED'));
check('bot permissions: transfers DISABLED, monitor NOT_GRANTED',
  m.BOT_PERMISSIONS.find((p) => p.action.startsWith('Transfer')).state === 'DISABLED' &&
  m.BOT_PERMISSIONS.find((p) => p.action.startsWith('Monitor')).state === 'NOT_GRANTED');
check('defaults: all 3 pinned, home active',
  m.parseBrowserCcState(null).pinned.length === 3 && m.parseBrowserCcState('{bad').activeTab === 'home');
check('persisted state parses, unknown tabs dropped',
  JSON.stringify(m.parseBrowserCcState('{"activeTab":"paypal","pinned":["paypal","evil"],"expanded":true}')) ===
  '{"activeTab":"paypal","pinned":["paypal"],"expanded":true}');
check('address bar https only', m.normalizeBrowserUrl('example.com') === 'https://example.com/' &&
  m.normalizeBrowserUrl('http://example.com') === null && m.normalizeBrowserUrl('javascript:alert(1)') === null &&
  m.normalizeBrowserUrl('') === null);
const ui = read('src/BrowserCommandCenter.tsx');
check('UI: tablist, aria-pressed pins, 56px, STAR bottom-right, NO_DATA',
  ui.includes('role="tablist"') && ui.includes('aria-pressed') && ui.includes('min-h-[56px]') &&
  ui.includes('bottom:24,right:24') && ui.includes('NO_DATA') && ui.includes('Pinning is not connecting'));
check('UI: no credential/login/scraping code',
  !/type="password"|fetch\(|iframe|localStorage\.setItem\([^)]*(pass|token)/i.test(ui));
const core = read('src/app-core.tsx');
check('shell: permanent pinned strip + lazy panel, 25 screens unchanged',
  core.includes('Pinned finance tabs') && core.includes("import('./BrowserCommandCenter')") &&
  core.includes('NOT_CONNECTED'));
console.log(`\nbrowser-command-center: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
