// Structured honest panels (package 2 rest, 2026-12-12).
// Verifies: 35 live + 23 structured = 58 covered exactly once,
// canonical Tribe names only, gated seats OWNER_GATED, CEX
// NOT_CONNECTED, honesty guard clean.
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const {
  WORKSPACE_STRUCTURED_PANELS, STRUCTURED_PANEL_IDS, structuredPanelFor,
  workspacePanelCoverage, structuredPanelViolations, LIVE_ELSEWHERE_IDS,
} = await loadBundled('src/workspace-structured-panels.ts', 'workspace-structured-panels');
const { CRYPTO_WORKSPACES } = await loadBundled('src/crypto-workspaces-data.ts', 'crypto-workspaces-data-2');
const { TRIBE_PRINCIPALS } = await loadBundled('src/worlds-data.ts', 'worlds-data-2');

const { check, report } = makeChecks('Workspace structured panels');
const cov = workspacePanelCoverage();
check('coverage 35 live + 23 structured = 58', cov.live === 35 && cov.structured === 23 && cov.total === 58, JSON.stringify(cov));
check('no uncovered workspace', cov.uncovered.length === 0, cov.uncovered.join(','));
check('every structured id in registry', STRUCTURED_PANEL_IDS.every((id) => CRYPTO_WORKSPACES.some((w) => w.id === id)));
check('no structured/live overlap', STRUCTURED_PANEL_IDS.every((id) => !LIVE_ELSEWHERE_IDS.includes(id)));
const canonical = TRIBE_PRINCIPALS.map((t) => t.displayName);
check('canonical 12 Tribe names', JSON.stringify(canonical) === JSON.stringify(
  ['JUDAH','REUBEN','GAD','ASHER','NAPHTALI','MANASSEH','SIMEON','LEVI','ISSACHAR','ZEBULUN','JOSEPH','BENJAMIN']), canonical.join(','));
check('every assignment is a canonical principal',
  Object.values(WORKSPACE_STRUCTURED_PANELS).every((p) => canonical.includes(p.tribe)));
check('gated seats OWNER_GATED',
  CRYPTO_WORKSPACES.filter((w) => w.gated).every((w) => structuredPanelFor(w.id)?.state === 'OWNER_GATED'));
check('cex NOT_CONNECTED, flash-loans NOT_CONNECTED',
  structuredPanelFor('cex-intelligence')?.state === 'NOT_CONNECTED' &&
  structuredPanelFor('flash-loans')?.state === 'NOT_CONNECTED');
check('positions/portfolio NO_DATA (no wallet on record)',
  structuredPanelFor('positions')?.state === 'NO_DATA' &&
  structuredPanelFor('portfolio')?.state === 'NO_DATA');
check('every panel has mission + evidence needed',
  Object.values(WORKSPACE_STRUCTURED_PANELS).every((p) => p.mission.trim() && p.evidenceNeeded.length > 0 && p.gap.trim()));
check('unknown workspace returns null', structuredPanelFor('nope') === null);
check('honesty guard clean', structuredPanelViolations().length === 0, structuredPanelViolations().join(','));
report();
