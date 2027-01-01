/* A-N consumers audit test (Bot15/30, Dec 30, 2026): recomputes
 * real src/ importers per Lane A-N module by grep and pins the
 * audit map to reality. If a lane gets wired, this test fails on
 * purpose: update src/an-consumers-audit.ts, do not weaken it. */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { makeChecks, loadBundled, WORKTREE, ESBUILD } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('A-N consumers audit');

const m = existsSync(ESBUILD)
  ? await loadBundled('src/an-consumers-audit.ts', 'an-consumers-audit')
  : await import(pathToFileURL(path.join(WORKTREE, 'src/an-consumers-audit.ts')).href);
const { AN_MODULE_CONSUMERS, AN_UNIMPORTED_MODULES, anConsumersCensus, anConsumersViolations } = m;

function srcFiles(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = path.join(dir, e);
    if (statSync(p).isDirectory()) srcFiles(p, out);
    else if (/\.(ts|tsx)$/.test(e)) out.push(p);
  }
  return out;
}
const files = srcFiles(path.join(WORKTREE, 'src'));
const texts = new Map(files.map((f) => [path.relative(WORKTREE, f), readFileSync(f, 'utf8')]));

/** Real importers: static `from '.../mod'` or dynamic `import('.../mod')`. */
function liveImporters(mod) {
  const re = new RegExp(`(?:from\\s*|import\\s*\\(\\s*)['"][^'"]*/${mod}['"]`);
  const reSameDir = new RegExp(`(?:from\\s*|import\\s*\\(\\s*)['"]\\./${mod}['"]`);
  return [...texts.entries()]
    .filter(([rel, t]) => rel !== `src/${mod}.ts` && rel !== 'src/an-consumers-audit.ts' && (re.test(t) || reSameDir.test(t)))
    .map(([rel]) => rel)
    .sort();
}

check('14 modules, lanes A-N in order', AN_MODULE_CONSUMERS.length === 14 &&
  AN_MODULE_CONSUMERS.map((x) => x.lane).join('') === 'ABCDEFGHIJKLMN');
check('census 14 = 4 unimported + 2 panel-chain + 8 inventory-only', (() => {
  const c = anConsumersCensus();
  return c.total === 14 && c.unimported === 4 && c.panelChain === 2 && c.inventoryOnly === 8;
})());
check('unimported = A world-engine-modes, C world-geo-entity, E global-source-registry, H global-news-dexdb',
  AN_UNIMPORTED_MODULES.join('|') ===
  'world-engine-modes|world-geo-entity|global-source-registry|global-news-dexdb');
check('no internal violations', anConsumersViolations().length === 0);
check('every audited module file exists', AN_MODULE_CONSUMERS.every((x) =>
  existsSync(path.join(WORKTREE, 'src', `${x.module}.ts`))));

for (const x of AN_MODULE_CONSUMERS) {
  const live = liveImporters(x.module);
  check(`${x.lane} ${x.module}: importer map matches live grep [${live.join(', ') || 'none'}]`,
    JSON.stringify(live) === JSON.stringify([...x.importers].sort()));
}
check('panel-chain anchors really rendered (SettingsBoxes/LiveFeedsPanel lazy)',
  (texts.get('src/SettingsBoxes.tsx') || '').includes("import('./CamerasPicsLiveFeedsPanel')") &&
  (texts.get('src/LiveFeedsPanel.tsx') || '').includes("import('./VerticalWorldPanel')") &&
  (texts.get('src/VerticalWorldPanel.tsx') || '').includes("from './platform-inventory-completeness'"));
check('audit module itself imports nothing / execution disabled',
  !/^\s*import\s/m.test(readFileSync(path.join(WORKTREE, 'src/an-consumers-audit.ts'), 'utf8')) &&
  m.AN_CONSUMERS_CAN_EXECUTE === false);

report();
