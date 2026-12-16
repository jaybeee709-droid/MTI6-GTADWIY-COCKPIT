// Count/truth derivation — derives headline counts from code and
// checks the LIVING docs carry the derived values. Wave6: no
// hardcoded mobile/sweep pins. Mobile parity is derived from
// WORLDS x sections (alias map mirrors
// scripts/mobile-parity-matrix.mjs); sweep is runner-discovered
// suites. Wave6 mobile landed parity 25/25 (23/25 at Wave5
// integration e2056f6, 20/25 at 9693a2b); if a sibling lane moves
// a count again, this script FLAGs the stale docs with the
// derived values to write — the integrator updates docs only,
// never hunts a pin in code. DEX58 numeric derivation lives in
// dex58Counts() (pinned by preview-browser-depth-test + honesty
// suites); this script does not re-derive it.
import { readFileSync, readdirSync } from 'node:fs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
let fail = 0;
const check = (name, value) => console.log(`     ${name}: derived=${JSON.stringify(value)}`);
const docHas = (docName, text, needle, label) => {
  const ok = text.includes(needle);
  console.log(`${ok ? 'OK  ' : 'FLAG'} ${docName} carries ${label}: ${JSON.stringify(needle)}`);
  if (!ok) fail++;
};
// API: every TIERn_PROVIDERS array present in shared metadata is
// a wired keyless tier; candidates (Tier15+) live outside it.
const meta = read('packages/knowledge-data/src/api-tier-metadata.ts');
let tierTotal = 0, tiers = 0;
for (let n = 1; ; n++) {
  const m = meta.match(new RegExp(`TIER${n}_PROVIDERS[^=]*= \\[([\\s\\S]*?)\\n\\];`));
  if (!m) break;
  tiers++; tierTotal += (m[1].match(/id: '/g) || []).length;
}
check('api keyless tiers/total', [tiers, tierTotal]);
const seams = [...new Set(meta.match(/MTI6_[A-Z_]+_KEY/g) || [])];
check('api keyed seams', seams.length);
// Assigned-principal registry (different universe from panel).
let regEntries = 0, regWired = 0;
for (let n = 1; n <= 3; n++) {
  const cat = read(`packages/knowledge-data/src/api-registry-catalog-${n}.ts`);
  regEntries += (cat.match(/id: '/g) || []).length;
  regWired += (cat.match(/wired: true/g) || []).length;
}
check('registry entries/wired', [regEntries, regWired]);
const app = read('src/app-types.tsx');
const worldsBlock = app.split('export const WORLDS')[1].split('export const MENU_WORLD_IDS')[0];
const worldIds = [...worldsBlock.matchAll(/\{ id: '([a-z-]+)', label:/g)].map(m => m[1]);
check('web screens (WORLDS ids)', worldIds.length);
const menu = app.match(/MENU_WORLD_IDS: WorldId\[\] = \[([\s\S]*?)\];/)[1];
check('menu world ids', (menu.match(/'[a-z-]+'/g) || []).length);
// Mobile parity: sections x worlds via the matrix alias map.
const ALIAS = { crypto: 'crypto-world', bots: 'bot-ops', wallet: 'urban-wallet', 'accounts-finance': 'accounts' };
const sectionsSrc = read('mobile/src/data/sections.ts');
const sections = [...sectionsSrc.matchAll(/id: '([a-z-]+)',\s*\n\s*title: '[^']+',[\s\S]*?target: \{ kind: '(tab|stack)',/g)]
  .map(m => ({ id: m[1], kind: m[2] }));
const tabs = sections.filter(s => s.kind === 'tab').length;
const dedicated = worldIds.filter(id => sections.some(s => s.id === (ALIAS[id] ?? id)));
const gaps = worldIds.filter(id => !dedicated.includes(id));
check('mobile sections (total,tab,stack)', [sections.length, tabs, sections.length - tabs]);
check('mobile dedicated parity', `${dedicated.length}/${worldIds.length}`);
check('mobile gaps', gaps);
// Sweep (I2 definition, 2026-12-15): the historical claim
// 'sweep 190' is RETIRED — it had no definition on record and must
// not be cited as measured. From now on "sweep N" means exactly:
// N = suites discovered by scripts/run-all-tests.mjs at a named
// commit, i.e. files in scripts/ matching /-tests?\.mjs$/ excluding
// run-all-tests.mjs itself (the runner is not a suite). A sweep
// RESULT is reported as passed/failed/skipped-unmeasured over that
// N; SKIPPED-UNMEASURED never counts as passed, and check counts
// inside a suite (e.g. route-smoke's) are a different denominator.
const suites = readdirSync(new URL('../scripts/', import.meta.url))
  .filter(f => /-tests?\.mjs$/.test(f) && f !== 'run-all-tests.mjs');
check('sweep runner-discovered suites', suites.length);
console.log(`     sweep definition: runner-discovered suites now: ${suites.length} (claim 'sweep 190' RETIRED, undefined; cite 'sweep ${suites.length} discovered at <commit>' plus passed/failed/skipped-unmeasured)`);
// Living docs must carry the derived set; dated historical
// bodies under superseded banners are record, not checked.
const counts = read('docs/COUNTS-REFRESH-2026-12-15.md');
const banner = read('docs/START-HERE-2026-12-14.md').split('\n').find(l => l.includes('Counts current as of')) ?? '';
const copilot = read('.github/copilot-instructions.md');
for (const [doc, text] of [['COUNTS', counts], ['START-HERE banner', banner]]) {
  docHas(doc, text, `${tierTotal} keyless + ${seams.length} keyed`, 'API panel');
  docHas(doc, text, `${dedicated.length}/${worldIds.length}`, 'mobile parity');
  docHas(doc, text, `sweep **${suites.length}`, 'sweep');
  docHas(doc, text, `screens **${worldIds.length}**`, 'screens');
}
docHas('COUNTS', counts, `${regEntries} entries`, 'registry entries');
docHas('COUNTS', counts, `${regWired} wired`, 'registry wired');
docHas('copilot-instructions', copilot, `mobile ${sections.length} sections`, 'mobile sections');
docHas('copilot-instructions', copilot, `parity ${dedicated.length}/${worldIds.length}`, 'mobile parity');
if (gaps.length) docHas('COUNTS', counts, gaps.join(', '), 'mobile gap ids');
console.log('     DEX58: numeric derivation in dex58Counts() — see preview-browser-depth-test counts section');
console.log(fail ? `${fail} FLAG(S) — update living docs to the derived values above` : 'all living docs carry the derived counts — all derived counts match claims');
process.exit(fail ? 1 : 0);
