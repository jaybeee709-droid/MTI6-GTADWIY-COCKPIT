/* World Engine modes (Lane A, owner Dec 30, 2026): 13 named
 * globe modes, 3 render options over one geo dataset, 3 engines
 * over one globe, 10 assignments (not identities), 6 currency
 * classes — honest WIRED/CATALOG/FADED, never fake LIVE.
 * Follows existing style (makeChecks + loadBundled); when the
 * worktree has no node_modules/esbuild, falls back to plain
 * Node type-stripping import of the pure-data module. */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { makeChecks, loadBundled, WORKTREE, ESBUILD } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('World engine modes');

const m = existsSync(ESBUILD)
  ? await loadBundled('src/world-engine-modes.ts', 'world-engine-modes')
  : await import(pathToFileURL(path.join(WORKTREE, 'src/world-engine-modes.ts')).href);
const {
  WORLD_ENGINE_MODES, WORLD_RENDER_OPTIONS, WORLD_BOUNDARY_RULE,
  WORLD_ENGINES, WORLD_ENGINE_ASSIGNMENTS, CURRENCY_CLASSES,
  WORLD_ENGINE_CAN_EXECUTE, worldEngineModeById, worldEngineCensus,
  worldEngineModesViolations,
} = m;

check('13 modes in owner order', WORLD_ENGINE_MODES.map((x) => x.label).join('|') ===
  'Realistic|Cities|Cameras|Transport|Aviation|Maritime|Weather|Earth Activity|Space|Economy|DEX and CEX World|Bot Ops|GTADWIY');
check('DEX and CEX World name kept (not renamed)', worldEngineModeById('dex-cex-world').label === 'DEX and CEX World');
check('census derived 13 = 9 wired + 3 catalog + 1 faded', (() => {
  const c = worldEngineCensus();
  return c.modes === 13 && c.wired === 9 && c.catalog === 3 && c.faded === 1 &&
    c.renderOptions === 3 && c.engines === 3 && c.assignments === 10 && c.currencyClasses === 6;
})());
check('statuses only WIRED/CATALOG/FADED, never LIVE',
  WORLD_ENGINE_MODES.every((x) => ['WIRED', 'CATALOG', 'FADED'].includes(x.status)) &&
  WORLD_RENDER_OPTIONS.every((x) => x.status !== 'LIVE'));
check('maritime faded + inert, gaps named',
  (() => { const x = worldEngineModeById('maritime'); return x.status === 'FADED' && x.inert && x.gaps.join(' ').includes('NOT_CONNECTED'); })());
check('GTADWIY fictional separate, all other modes real',
  worldEngineModeById('gtadwiy').reality === 'FICTIONAL' &&
  WORLD_ENGINE_MODES.filter((x) => x.id !== 'gtadwiy').every((x) => x.reality === 'REAL'));
check('every mode cites repo evidence file:line and names gaps',
  WORLD_ENGINE_MODES.every((x) => x.evidence.length > 0 && x.gaps.length > 0 &&
    x.evidence.every((e) => /^[\w./-]+:\d+$/.test(e) && existsSync(path.join(WORKTREE, e.split(':')[0])))));
check('3 render options photoreal/3D/electric-blue, same geo data',
  WORLD_RENDER_OPTIONS.map((r) => r.id).join(',') === 'photoreal,3d,electric-blue' &&
  WORLD_RENDER_OPTIONS.every((r) => r.geoData === 'ONE_MASTER_EARTH'));
check('photoreal catalog/gated, 3D + electric-blue wired',
  WORLD_RENDER_OPTIONS.find((r) => r.id === 'photoreal').status === 'CATALOG' &&
  WORLD_RENDER_OPTIONS.filter((r) => r.id !== 'photoreal').every((r) => r.status === 'WIRED'));
check('blue boundaries, red only genuine verified active alert',
  WORLD_BOUNDARY_RULE.boundaryColour === 'electric-blue' &&
  WORLD_BOUNDARY_RULE.redRule.includes('verified active'));
check('3 engines World/DEX-CEX/STAR Command, same globe, none execute',
  WORLD_ENGINES.map((e) => e.id).join(',') === 'world,dex-cex,star-command' &&
  WORLD_ENGINES.every((e) => e.globe === 'ONE_MASTER_EARTH' && e.canExecute === false && e.reality === 'REAL'));
check('10 assignments, assignments not identities, prepare-only',
  WORLD_ENGINE_ASSIGNMENTS.length === 10 &&
  WORLD_ENGINE_ASSIGNMENTS.every((a) => a.identityPreserved && a.prepareOnly &&
    a.assignableTo === 'STAR_OR_TRIBE_OR_WORKER'));
check('assignment mode refs all resolve',
  WORLD_ENGINE_ASSIGNMENTS.every((a) => a.modeIds.every((id) => worldEngineModeById(id))));
check('6 currency classes in separation order',
  CURRENCY_CLASSES.map((c) => c.id).join(',') ===
  'reference,live-market,historical,central-bank,crypto,gtadwiy-fictional');
check('no currency class executable; reference is not a quote',
  CURRENCY_CLASSES.every((c) => c.executable === false) &&
  CURRENCY_CLASSES[0].blurb.includes('not a tradable quote'));
check('only GTADWIY currency fictional', (() => {
  const f = CURRENCY_CLASSES.filter((c) => c.reality === 'FICTIONAL');
  return f.length === 1 && f[0].id === 'gtadwiy-fictional';
})());
check('CAN_EXECUTE false', WORLD_ENGINE_CAN_EXECUTE === false);
check('violations empty', worldEngineModesViolations().length === 0,
  worldEngineModesViolations().join(','));
check('module adds no CSS classes / React / fetch / storage', (() => {
  const src = readFileSync(path.join(WORKTREE, 'src/world-engine-modes.ts'), 'utf8');
  return !/className|from 'react'|fetch\(|localStorage/.test(src);
})());

report();
