// Wave75 — mobile completion census: structure vs device.
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave75-mobile-completion-census');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave75-mobile-completion-census.ts', 'w75');
const c = m.wave75MobileCompletion();
console.log('wave75:', c.structure, c.device.proof);
check('structure 25/25 complete measured from code, MEASURED_LIVE 0',
  c.structure.parity === '25/25' && c.structure.sectionsTotal === 25
  && c.structure.state === 'STRUCTURE_COMPLETE_MEASURED_FROM_CODE'
  && c.structure.measuredLive === 0);
check('device UNMEASURED, restart blocked, owner session owed named, prep violations 0',
  c.device.proof === 'UNMEASURED' && c.device.restartClaim.includes('BLOCKED_UNMEASURED')
  && c.device.ownerSessionOwed.length === 3 && c.device.galaxyPrepViolations === 0);
check('crypto 58 DISABLED, worldmap globe none-live null rows, no grand total',
  c.crypto.total === 58 && c.crypto.executionDisabled === 58
  && c.worldMap.routeId === 'globe' && c.worldMap.noneLive === true
  && c.worldMap.rowsTotal === null && !('grandTotal' in c));
const webPanels = readdirSync(path.join(WORKTREE, 'src/worlds'))
  .filter((f) => f.endsWith('WalkthroughPanel.tsx')).sort();
const mobPanels = readdirSync(path.join(WORKTREE, 'mobile/src/components'))
  .filter((f) => f.endsWith('WalkthroughPanel.tsx')).sort();
check('walkthrough panel parity web==mobile (same subjects both surfaces)',
  webPanels.join() === mobPanels.join() && webPanels.length >= 16,
  `${webPanels.length} vs ${mobPanels.length}`);
check('violations empty, DISABLED, pure, no fetch, doc honest',
  m.wave75Violations().length === 0 && c.execution === 'DISABLED' && c.canExecute === false
  && !/from 'node:|fetch\(|process\.env/.test(read('src/wave75-mobile-completion-census.ts'))
  && fetchCalls === 0
  && read('docs/WAVE75-MOBILE-COMPLETION-CENSUS-2026-12-16.md').includes('UNMEASURED'),
  m.wave75Violations().join(','));
finish(report());
