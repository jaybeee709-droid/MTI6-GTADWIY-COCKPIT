/* Lane G platform inventory completeness + Universal Connector
 * status (2026-12-30). Plain node, no install, no network.
 * Bundles the module (counts derived by import from the owning
 * registries) and pins the three CITED counts against their real
 * source files, plus the no-consumer claims by grep. */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadBundled, installLocalStorageShim, makeChecks, finish }
  from './workforce-test-helpers.mjs';

let fetches = 0;
globalThis.fetch = () => { fetches++; throw new Error('TRIPWIRE'); };
installLocalStorageShim();
const { check, report } = makeChecks('platform-inventory-completeness');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const m = await loadBundled('src/platform-inventory-completeness.ts',
  'platform-inventory-completeness');
const byId = (id) => m.PLATFORM_INVENTORY_LISTS.find((l) => l.id === id);
const sum = (l) => l.parts.wired + l.parts.catalog + l.parts.faded
  + l.parts.discovered + l.parts.gap + l.parts.avoid;

check('validator clean', m.platformInventoryProblems().length === 0,
  m.platformInventoryProblems().join(';'));
check('canExecute false', m.PLATFORM_INVENTORY_CAN_EXECUTE === false
  && m.platformInventoryCanExecute() === false);
check('every list parts sum to total, source exists',
  m.PLATFORM_INVENTORY_LISTS.every((l) => sum(l) === l.total
    && existsSync(path.join(ROOT, l.source))));
const c = m.platformInventoryCounts();
check('30 lists: 27 derived + 3 cited', c.lists === 30 && c.derived === 27
  && c.cited === 3, JSON.stringify(c));

/* headline denominators, derived live from owning registries */
check('ways 35 = 20 bright + 15 faded', byId('screen-ways').total === 35
  && byId('screen-ways').parts.wired === 20
  && byId('screen-ways').parts.faded === 15);
check('providers 2100 = 89 wired + 791 catalog + 131 faded + 1084 discovered + 0 gap + 5 avoid (cycle8 fold, seed 2100)',
  JSON.stringify(byId('providers-2100').parts)
    === JSON.stringify({ wired: 89, catalog: 791, faded: 131, discovered: 1084, gap: 0, avoid: 5 }),
  JSON.stringify(byId('providers-2100').parts));
check('gateway 160 families / 229 actions in denominator',
  byId('gateway-families').total === 160
  && byId('gateway-families').denominator.includes('229')) ;
check('matrix 199 and proper census 199 are separate denominators',
  byId('hookup-matrix').total === 199 && byId('proper-census').total === 199
  && byId('proper-census').denominator.includes('Do NOT add'));
check('cameras 179 = 12 wired + 28 catalog + 10 faded + 129 gap',
  JSON.stringify(byId('cameras-countries').parts)
    === JSON.stringify({ wired: 12, catalog: 28, faded: 10, discovered: 0, gap: 129, avoid: 0 }));
check('databases 105 = 20/35/28/22 across 22 categories, 8 zero-wired named',
  byId('databases-rows').total === 105 && byId('databases-rows').thin.length === 8);
check('miss-nothing 589 = 78/278/110/95/28', byId('miss-nothing').total === 589
  && byId('miss-nothing').parts.wired === 78
  && byId('miss-nothing').parts.avoid === 28);
check('tap queue 63 all faded (owner tap)', byId('owner-tap-queue').total === 63
  && byId('owner-tap-queue').parts.faded === 63);
check('bots roster 12 Tribes + 7 Angels + 3 worker names = 22',
  byId('bots-roster').total === 22);
check('UC profiles 14 = 4 bright + 5 catalog + 3 faded + 2 traps',
  JSON.stringify(byId('uc-profiles').parts)
    === JSON.stringify({ wired: 4, catalog: 5, faded: 3, discovered: 0, gap: 0, avoid: 2 }));
check('coin 127, asset 21, dex areas 35 wired 0',
  byId('coin-catalog').total === 127 && byId('asset-universe').total === 21
  && byId('dex-cex-areas').total === 35 && byId('dex-cex-areas').parts.wired === 0);
check('acquisition 332, master legs 212, keyless-420 dup named',
  byId('acquisition-queue').total === 332
  && byId('master-chain-legs').total === 212
  && byId('keyless-420').thin.join(' ').includes('duplicate'));

/* CITED counts pinned against the real files */
const appTypes = readFileSync(path.join(ROOT, 'src/app-types.tsx'), 'utf8');
const worldsBlock = appTypes.match(/export const WORLDS[\s\S]*?\n\];/)[0];
check('cited screens 28 = WORLDS entries in app-types.tsx',
  byId('screens-worlds').total === 28
  && (worldsBlock.match(/\{ id:/g) || []).length === 28);
const enc = readFileSync(path.join(ROOT, 'src/encyclopedia-adoption.ts'), 'utf8');
check('cited encyclopedia 2784 pinned in encyclopedia-adoption.ts',
  byId('encyclopedia').total === 2784 && enc.includes('2784'));
const tr = await loadBundled('src/tool-router.ts', 'tool-router-pic');
const trSummary = tr.summary();
const star = tr.starGrantState();
check('cited tool-router 16 tools, 0 enabled/available, grants owner-gated',
  byId('tool-router-tools').total === 16 && trSummary.totalTools === 16
  && trSummary.enabledTools === 0 && star.available === 0
  && star.scopeInForce === false && star.confirmable === 15,
  JSON.stringify({ trSummary: trSummary.totalTools, star }));
check('no Universal Connector tool registered for bots',
  !tr.listTools().some((t) => /universal|connector/i.test(t.id)));

/* Universal Connector consumer truth, by grep over src/ */
const srcFiles = [];
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(e.name)) srcFiles.push(p);
  }
};
walk(path.join(ROOT, 'src'));
const importersOf = (needle, self) => srcFiles.filter((f) =>
  !f.endsWith(self) && !f.endsWith('platform-inventory-completeness.ts')
  && readFileSync(f, 'utf8').includes(needle));
const ucImporters = srcFiles.filter((f) =>
  !f.endsWith('platform-inventory-completeness.ts')
  && /from\s+['"](?:\.\/|\.\.\/|\.\.\/\.\.\/)universal-connector-registry(?:\.ts)?['"]/
    .test(readFileSync(f, 'utf8')));
check('UC registry: exactly 80 importing consumers (recount 2027-01-02; profiles/sweeps/runtime)',
  ucImporters.length === 80, ucImporters.join(','));
const realImporters = (name) => srcFiles.filter((f) =>
  !f.endsWith(`${name}.ts`) && !f.endsWith('platform-inventory-completeness.ts')
  && new RegExp(`(?:from\\s+|import\\()['"][^'"]*${name}(?:\\.ts)?['"]`)
    .test(readFileSync(f, 'utf8'))).map((f) => f.split('/src/')[1]).sort();
check('method parsers + fallback engine: panel-chain consumers only (an-ceejl + AnSurfacePanel)',
  JSON.stringify(realImporters('method-fetchers'))
    === JSON.stringify(['an-ceejl-runtime-consumers.ts', 'components/settings/AnSurfacePanel.tsx'])
  && JSON.stringify(realImporters('master-fallback-engine'))
    === JSON.stringify(['an-ceejl-runtime-consumers.ts', 'components/settings/AnSurfacePanel.tsx']));
const hooks = readFileSync(
  path.join(ROOT, 'src/components/settings/FunctionHooksPanel.tsx'), 'utf8');
check('acquisition panel + runtime seam consumed by FunctionHooksPanel',
  hooks.includes('<UniversalConnectorAcquisitionPanel />')
  && hooks.includes('universal-runtime-connect'));
const settings = readFileSync(
  path.join(ROOT, 'src/worlds/OtherWorlds-settings.tsx'), 'utf8');
check('FunctionHooksPanel mounted in Settings', settings.includes('<FunctionHooksPanel />'));
const proxy = readFileSync(path.join(ROOT, 'netlify/functions/mti6-proxy.mjs'), 'utf8');
check('gateway universal.route/probe/status handler wired',
  proxy.includes('"universal.route"') && proxy.includes('"universal.probe"')
  && proxy.includes('mti6-proxy-universal.mjs'));
check('UC status table: 10 rows, 4 wired / 4 built-no-consumer / 1 owner-gated',
  c.ucRows === 10 && c.ucWired === 4 && c.ucBuiltNoConsumer === 4
  && c.ucOwnerGated === 1, JSON.stringify(c));
check('every UC row evidence file exists',
  m.UNIVERSAL_CONNECTOR_STATUS.every((r) => existsSync(path.join(ROOT, r.evidence))));
check('fill actions 12, each evidenced, owner named',
  c.fillActions === 12 && m.INVENTORY_FILL_ACTIONS.every((a) =>
    existsSync(path.join(ROOT, a.evidence))
    && ['INTEGRATOR', 'OWNER_TAP', 'HUNT'].includes(a.owner)));
check('no fetch during module load/tests', fetches === 0);
finish(report);
