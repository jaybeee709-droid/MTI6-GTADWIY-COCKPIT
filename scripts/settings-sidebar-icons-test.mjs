/* Settings + sidebar icons test — standalone text checks on the
 * staged lane files only (integrator reruns in repo). */
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'}: ${m}`); };
const ts = readFileSync(new URL('../src/settings-sidebar-icons.ts', import.meta.url), 'utf8');
const tsx = readFileSync(new URL('../src/components/SettingsIconRows.tsx', import.meta.url), 'utf8');

ok(ts.includes("SETTINGS_BASE = '#050505'"), 'black base #050505');
ok(ts.includes("SETTINGS_SELECTED = '#8B5CFF'"), 'violet selected');
ok(!/color: '#32D74B'|background: '#32D74B'|color: '#FF3B30'/.test(tsx), 'no profit green / alert red used in design rows');
ok(ts.includes('NAV_ICON_PATHS') && ts.includes('navIconSlug'), 'icon map + resolver');
for (const n of ['globe','crypto','earnings','bots','star','wallet','cameras','news','settings','security','privacy','notifications','themes','documents','support','devices','passkeys','limits','shopping','promos','linked','keys'])
  ok(new RegExp(`\\b${n}:`).test(ts), `icon for ${n}`);
ok(ts.includes("return 'fallback'"), 'unknown name honest fallback glyph, never blank');
const groups = [...ts.matchAll(/\{ id: '[^']+', title: '([^']+)'/g)].map(m => m[1]);
ok(groups.length === 3, `3 grouped sections (${groups.join(', ')})`);
const rows = [...ts.matchAll(/\{ id: '[^']+', name: '[^']+'/g)];
ok(rows.length === 15, `15 settings rows (${rows.length})`);
ok(!/Linked banks|Family|health/i.test(ts.split('SETTINGS_GROUPS')[1] ?? ''),
  'no personal/banking/family/health rows populated');
ok(!/balance|account number/i.test(tsx), 'no fake balances/accounts in rows');
ok(tsx.includes('SidebarIconRow') && tsx.includes('NavGlyph'),
  'sidebar icon-by-name row exported');
ok(tsx.includes('SettingsIconRow') && tsx.includes('›'),
  'settings row icon + name + chevron');
ok(tsx.includes('SettingsFeatureRow') && tsx.includes('borderRadius: 999'),
  'feature row pill button');
ok(tsx.includes('borderRadius: 24') && tsx.includes("borderRadius: '50%'"),
  'rounded cards + circle icon');
ok(tsx.includes('aria-pressed') && tsx.includes('minHeight: 72'),
  'selected state + big tap target');
ok(!/cash ?app/i.test(tsx.replace(/Cash App screenshots|No copied\n \* Cash App assets\/logos/g, '')),
  'no copied Cash App assets/logos');
ok(ts.includes("execution: 'DISABLED'") && ts.includes('settingsSidebarCanExecute'),
  'execution DISABLED');
const panel = readFileSync(new URL('../src/components/settings/SettingsFirstPanel.tsx', import.meta.url), 'utf8');
const topbar = readFileSync(new URL('../src/app-topbar.tsx', import.meta.url), 'utf8');
ok(panel.includes('SettingsIconGroup') && panel.includes('SETTINGS_GROUPS'),
  'mounted: grouped icon rows in existing Settings panel');
ok(panel.includes('SettingsFeatureRow'), 'mounted: feature pill row in Settings');
ok(topbar.includes('SidebarIconRow') && topbar.includes('name={w.label}'),
  'mounted: sidebar icon by every world name in drawer');
ok(topbar.includes('subtitle={MENU_DESC[w.id]}'), 'sidebar subtitle preserved');
console.log(`settings-sidebar-icons: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
