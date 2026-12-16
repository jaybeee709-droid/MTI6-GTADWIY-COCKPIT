#!/usr/bin/env node
/**
 * Mobile parity matrix — derived from code, never hand-counted.
 * Sources: web WORLDS (src/app-types.tsx), mobile sections
 * (mobile/src/data/sections.ts), navigator registrations
 * (mobile/src/navigation/{types,RootNavigator}.tsx), screen/component
 * files, and packages/knowledge-data files vs exports vs web/mobile
 * imports. No deps, no network.
 *
 *   node scripts/mobile-parity-matrix.mjs          # print markdown
 *   node scripts/mobile-parity-matrix.mjs --check  # assertions, exit 1 on drift
 *
 * Truth law: a GAP/EMBEDDED row is a parity fact, not a live claim.
 * NOT_CONNECTED / SESSION_ONLY_NOT_PERSISTED / NO_DATA stay exact.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const walk = (dir, exts) =>
  readdirSync(join(root, dir), { recursive: true })
    .map(String)
    .filter((f) => exts.some((e) => f.endsWith(e)))
    .map((f) => join(dir, f));

// --- web worlds -------------------------------------------------------------
const appTypes = read('src/app-types.tsx');
const worldsBlock = appTypes.split('export const WORLDS')[1].split('export const MENU_WORLD_IDS')[0];
const worlds = [...worldsBlock.matchAll(/\{ id: '([a-z-]+)', label: '([^']+)'/g)].map(
  ([, id, label]) => ({ id, label }),
);

// --- mobile sections ---------------------------------------------------------
const sectionsSrc = read('mobile/src/data/sections.ts');
const sections = [
  ...sectionsSrc.matchAll(
    /id: '([a-z-]+)',\s*\n\s*title: '([^']+)',[\s\S]*?target: \{ kind: '(tab|stack)', (?:tab|screen): '([A-Za-z]+)' \},\s*\n\s*state: '([A-Z_]+)'/g,
  ),
].map(([, id, title, kind, target, state]) => ({ id, title, kind, target, state }));

const navTypes = read('mobile/src/navigation/types.ts');
const tabRoutes = [...navTypes.split('RootStackParamList')[0].matchAll(/^\s{2}([A-Za-z]+): undefined;/gm)].map((m) => m[1]);
const stackRoutes = [...navTypes.split('RootStackParamList')[1].matchAll(/^\s{2}([A-Za-z]+): undefined;/gm)].map((m) => m[1]);
const screenFiles = readdirSync(join(root, 'mobile/src/screens')).filter((f) => f.endsWith('.tsx')).sort();
const componentFiles = readdirSync(join(root, 'mobile/src/components')).filter((f) => f.endsWith('.tsx')).sort();

// Web world id -> mobile section id where names differ (only aliases;
// everything else must match by id or it is reported, not assumed).
const ALIAS = {
  crypto: 'crypto-world',
  bots: 'bot-ops',
  wallet: 'urban-wallet',
  'accounts-finance': 'accounts',
};
const mobileSrc = walk('mobile/src', ['.ts', '.tsx']).map(read).join('\n');
const rows = worlds.map((w) => {
  const sec = sections.find((s) => s.id === (ALIAS[w.id] ?? w.id));
  if (sec) return { ...w, parity: 'DEDICATED', mobile: `${sec.title} (${sec.kind}:${sec.target}, ${sec.state})` };
  const embedded = mobileSrc.includes(w.label) || mobileSrc.includes(`'${w.id}'`);
  return { ...w, parity: embedded ? 'EMBEDDED_ONLY' : 'GAP', mobile: embedded ? 'label/id present, no dedicated section' : '—' };
});

// --- shared knowledge-data ----------------------------------------------------
const kdFiles = readdirSync(join(root, 'packages/knowledge-data/src')).filter((f) => f.endsWith('.ts')).map((f) => f.slice(0, -3)).sort();
const kdExports = Object.keys(JSON.parse(read('packages/knowledge-data/package.json')).exports).map((k) => k.slice(2)).sort();
const usedBy = (dir) => {
  const used = new Set();
  for (const f of walk(dir, ['.ts', '.tsx']))
    for (const m of read(f).matchAll(/knowledge-data\/(?:src\/)?([a-z0-9-]+)/g)) used.add(m[1]);
  return used;
};
const webUsed = usedBy('src');
const mobileUsed = usedBy('mobile/src');
const both = kdFiles.filter((f) => webUsed.has(f) && mobileUsed.has(f));
const webOnly = kdFiles.filter((f) => webUsed.has(f) && !mobileUsed.has(f));
const mobileOnly = kdFiles.filter((f) => !webUsed.has(f) && mobileUsed.has(f));
const neither = kdFiles.filter((f) => !webUsed.has(f) && !mobileUsed.has(f));
const unexported = kdFiles.filter((f) => !kdExports.includes(f));

// --- truth-label census (mobile) ----------------------------------------------
const LABELS = ['NOT_CONNECTED', 'SESSION_ONLY_NOT_PERSISTED', 'NO_DATA', 'UNMEASURED', 'UNVERIFIED', 'UNKNOWN', 'UNAVAILABLE', 'DISABLED', 'DEMO', 'LIVE', 'CACHED'];
const census = LABELS.map((l) => [l, (mobileSrc.match(new RegExp(`\\b${l}\\b`, 'g')) ?? []).length]);

if (process.argv.includes('--check')) {
  // Wave6: derive, don't hardcode stale counts. A sibling lane
  // moving parity (23/25 -> 25/25) must not break this guard or
  // need a pin hunt; structural invariants are checked and the
  // derived census is printed for the docs refresh.
  const fails = [];
  const ok = (cond, msg) => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}`); if (!cond) fails.push(msg); };
  const dedicatedRows = rows.filter((r) => r.parity === 'DEDICATED');
  const gapRows = rows.filter((r) => r.parity !== 'DEDICATED');
  console.log(`derived: sections=${sections.length} (tab=${sections.filter((s) => s.kind === 'tab').length} stack=${sections.filter((s) => s.kind === 'stack').length}) parity=${dedicatedRows.length}/${worlds.length} gaps=${gapRows.map((r) => r.id).join(',') || 'none'} screens=${screenFiles.length} components=${componentFiles.length} modules=${kdFiles.length}`);
  ok(sections.length > 0 && sections.length <= worlds.length, `mobile sections ${sections.length} within web worlds ${worlds.length}`);
  ok(sections.filter((s) => s.kind === 'tab').length + sections.filter((s) => s.kind === 'stack').length === sections.length, 'tabs + stack = sections');
  ok(screenFiles.length === sections.length + 1, `screen files = sections + Sections deck (${screenFiles.length} = ${sections.length} + 1)`);
  ok(sections.every((s) => (s.kind === 'tab' ? tabRoutes : stackRoutes).includes(s.target)), 'every section target registered in navigation types');
  ok(new Set(sections.map((s) => s.id)).size === sections.length, 'section ids unique');
  ok(dedicatedRows.length + gapRows.length === worlds.length, `dedicated + embedded/gap = worlds (${dedicatedRows.length} + ${gapRows.length} = ${worlds.length})`);
  const worldSectionIds = new Set(worlds.map((w) => ALIAS[w.id] ?? w.id));
  ok(sections.every((s) => worldSectionIds.has(s.id)), `no orphan sections (every section maps to a web world; orphans: ${sections.filter((s) => !worldSectionIds.has(s.id)).map((s) => s.id).join(',') || 'none'})`);
  // Wave6 integrated truth (mobile lane landed): derived census
  // above must also equal the completed 25/25 state.
  ok(sections.length === 25, `mobile sections = 25 (got ${sections.length})`);
  ok(sections.filter((s) => s.kind === 'tab').length === 4, '4 content tabs');
  ok(sections.filter((s) => s.kind === 'stack').length === 21, '21 stack sections');
  ok(screenFiles.length === 26, `26 screen files = 25 sections + Sections deck (got ${screenFiles.length})`);
  ok(dedicatedRows.length === 25, `dedicated parity 25/${worlds.length} (got ${dedicatedRows.length})`);
  ok(['money-radar', 'opportunity-dashboard', 'crypto-market'].every((id) => rows.find((r) => r.id === id)?.parity === 'DEDICATED'), 'wave5 trio dedicated (money-radar/opportunity-dashboard/crypto-market)');
  ok(['web-bot-work', 'data-analytics'].every((id) => rows.find((r) => r.id === id)?.parity === 'DEDICATED'), 'wave6 pair dedicated (web-bot-work/data-analytics, last gaps)');
  ok(gapRows.length === 0, `remaining gaps none, parity 25/25 (got ${gapRows.map((r) => r.id).join(',') || 'none'})`);
  ok(unexported.length === 0, `knowledge-data exports cover all ${kdFiles.length} modules (unexported: ${unexported.join(', ') || 'none'})`);
  ok(kdExports.every((e) => kdFiles.includes(e)), 'no export points at a missing module');
  ok(!/Build 1/.test(read('mobile/README.md')), 'mobile README carries no stale Build 1 claim');
  ok(!/Build 1|stores no platform data/.test(read('mobile/src/screens/SettingsScreen.tsx')), 'Settings carries no stale Build 1 / no-data claim');
  ok(/SESSION_ONLY_NOT_PERSISTED|layerStatus/.test(read('mobile/src/screens/SettingsScreen.tsx')), 'Settings surfaces measured storage state');
  console.log(fails.length ? `\n${fails.length} FAIL` : '\nmobile parity matrix: all checks passed');
  process.exit(fails.length ? 1 : 0);
}

const dedicated = rows.filter((r) => r.parity === 'DEDICATED').length;
console.log(`# Mobile parity matrix (derived from code)

Regenerate: \`node scripts/mobile-parity-matrix.mjs > docs/MOBILE-PARITY-MATRIX-2026-12-15.md\`
Guard: \`node scripts/mobile-parity-matrix.mjs --check\`

Base facts at generation time. Galaxy on-device proof (install, restart
persistence, native modules) is Daniel's and is NOT claimed here; a
DEDICATED row means a mobile section exists, not that its data is live —
section states below are the shell states from \`mobile/src/data/sections.ts\`.

## Census

- Web worlds (\`src/app-types.tsx\` WORLDS): **${worlds.length}**
- Mobile sections: **${sections.length}** (${sections.filter((s) => s.kind === 'tab').length} content tabs + ${sections.filter((s) => s.kind === 'stack').length} stack; plus the Sections/Deck container, not a section)
- Mobile screen files: **${screenFiles.length}** · component files: **${componentFiles.length}**
- Dedicated parity: **${dedicated}/${worlds.length}** web worlds · embedded-only: **${rows.filter((r) => r.parity === 'EMBEDDED_ONLY').length}** · gap: **${rows.filter((r) => r.parity === 'GAP').length}**

## Web world → mobile

| Web world | Parity | Mobile |
|---|---|---|
${rows.map((r) => `| ${r.label} (\`${r.id}\`) | ${r.parity} | ${r.mobile} |`).join('\n')}

## Shared packages/knowledge-data

- Modules: **${kdFiles.length}** · package exports: **${kdExports.length}** · unexported: **${unexported.length ? unexported.join(', ') : 'none'}**
- Imported by both web and mobile: **${both.length}**
- Web-only imports (${webOnly.length}): ${webOnly.map((f) => `\`${f}\``).join(', ') || 'none'}
- Mobile-only imports (${mobileOnly.length}): ${mobileOnly.map((f) => `\`${f}\``).join(', ') || 'none'}
- Imported by neither directly (${neither.length}, may be re-exported internally): ${neither.map((f) => `\`${f}\``).join(', ') || 'none'}

Web-only here means mobile does not import that module yet — a parity
backlog signal, not proof the surface is missing (it may be covered by
another shared module).

## Mobile truth-label census (occurrences in mobile/src)

${census.map(([l, n]) => `- ${l}: ${n}`).join('\n')}

## Parked / Daniel steps

- Galaxy install + restart persistence proof (kv/records/secrets measured
  states are only PERSISTED_NATIVE after a native probe on device).
- No GAP/EMBEDDED_ONLY worlds remain (25/25 dedicated, Wave 6); a
  DEDICATED row is structure, not live data or on-device proof.
- No native rebuild, EAS build, push, production, or account step is
  claimed or performed by this sweep.
`);
