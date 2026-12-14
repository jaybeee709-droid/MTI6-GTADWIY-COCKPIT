// Structured honest panels (package 2 rest, 2026-12-12).
// Verifies: 35 live + 23 structured = 58 covered exactly once,
// canonical Tribe names only, gated seats OWNER_GATED, CEX
// NOT_CONNECTED, honesty guard clean.
import { loadBundled, makeChecks, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();

const {
  WORKSPACE_STRUCTURED_PANELS, STRUCTURED_PANEL_IDS, structuredPanelFor,
  workspacePanelCoverage, structuredPanelViolations, LIVE_ELSEWHERE_IDS,
} = await loadBundled('src/workspace-structured-panels.ts', 'workspace-structured-panels');
const { CRYPTO_WORKSPACES } = await loadBundled('src/crypto-workspaces-data.ts', 'crypto-workspaces-data-2');
const { TRIBE_PRINCIPALS } = await loadBundled('src/worlds-data.ts', 'worlds-data-2');

const { check, report } = makeChecks('Workspace structured panels');
const cov = workspacePanelCoverage();
check('coverage 53 live + 5 structured = 58', cov.live === 53 && cov.structured === 5 && cov.total === 58, JSON.stringify(cov));
check('no uncovered workspace', cov.uncovered.length === 0, cov.uncovered.join(','));
check('every structured id in registry', STRUCTURED_PANEL_IDS.every((id) => CRYPTO_WORKSPACES.some((w) => w.id === id)));
check('no structured/live overlap', STRUCTURED_PANEL_IDS.every((id) => !LIVE_ELSEWHERE_IDS.includes(id)));
const canonical = TRIBE_PRINCIPALS.map((t) => t.displayName);
check('canonical 12 Tribe names', JSON.stringify(canonical) === JSON.stringify(
  ['JUDAH','REUBEN','GAD','ASHER','NAPHTALI','MANASSEH','SIMEON','LEVI','ISSACHAR','ZEBULUN','JOSEPH','BENJAMIN']), canonical.join(','));
check('every assignment is a canonical principal',
  Object.values(WORKSPACE_STRUCTURED_PANELS).every((p) => canonical.includes(p.tribe)));
check('kept-A gated seats OWNER_GATED',
  ['identity','gamefi','socialfi'].every((id) => structuredPanelFor(id)?.state === 'OWNER_GATED'));
check('ungated workspaces left structured file',
  ['cex-intelligence','flash-loans','positions','portfolio','prediction','oracle','opportunities','risk'].every((id) => structuredPanelFor(id) === null));
check('every panel has mission + evidence needed',
  Object.values(WORKSPACE_STRUCTURED_PANELS).every((p) => p.mission.trim() && p.evidenceNeeded.length > 0 && p.gap.trim()));
check('unknown workspace returns null', structuredPanelFor('nope') === null);
check('honesty guard clean', structuredPanelViolations().length === 0, structuredPanelViolations().join(','));
// --- package 3: structured-7 depth, no ungating ---
const {
  OPPORTUNITY_PIPELINE, opportunitySummaryRows, riskEvidenceMatrix,
  encyclopediaSearch, globeRegistryCounts, GATED_SEAT_DEPTH,
  structuredDepthViolations,
} = await loadBundled('src/structured-depth.ts', 'structured-depth');
check('pipeline ends PREPARED, never EXECUTED',
  OPPORTUNITY_PIPELINE.at(-1) === 'PREPARED' && !OPPORTUNITY_PIPELINE.includes('EXECUTED'));
const rows = opportunitySummaryRows([{ id:'x', kind:'SIGNAL', title:'T', lane:'Trading',
  boardState:'NEW', evidenceCount:2, sourceCount:1, supportStatus:'OBSERVED',
  freshness:'FRESH', observedAt:0, detail:'' }]);
check('scanner summary row capped PREPARED, no return fields',
  rows[0].pipelineCap === 'PREPARED' &&
  !/return|apy|yield|profit/i.test(Object.keys(rows[0]).join(',')));
const matrix = riskEvidenceMatrix();
check('risk matrix = 19 dims, all UNKNOWN, no score field',
  matrix.length === 19 && matrix.every((r) => r.state === 'UNKNOWN') &&
  matrix.every((r) => !('score' in r) && !('grade' in r)));
check('encyclopedia canonical 60, all UNVERIFIED',
  encyclopediaSearch('', 'ALL').rows.length === 60 &&
  encyclopediaSearch('', 'ALL').rows.every((r) => r.truthState === 'UNVERIFIED'));
check('encyclopedia VERIFIED filter = honest empty',
  encyclopediaSearch('', 'VERIFIED').rows.length === 0 &&
  /NO_DATA/.test(encyclopediaSearch('', 'VERIFIED').note));
check('encyclopedia search narrows, never pads',
  encyclopediaSearch('staking', 'ALL').rows.length > 0 &&
  encyclopediaSearch('staking', 'ALL').rows.length < 60 &&
  encyclopediaSearch('zzzz-no-match', 'ALL').rows.length === 0);
const globe = globeRegistryCounts();
check('globe registry counts sum to 58, D6 sphere-only, no locations claimed',
  globe.total === 58 && globe.livePanels + globe.structuredPanels === 58 &&
  globe.byGroup.reduce((n, g) => n + g.count, 0) === 58 &&
  globe.verifiedCryptoLocations === 'NONE_RECORDED' && /sphere-only/.test(globe.d6));
check('gated seats stay OWNER_GATED + unmounted',
  ['identity','gamefi','socialfi'].every((id) =>
    GATED_SEAT_DEPTH[id].state === 'OWNER_GATED' && GATED_SEAT_DEPTH[id].mounted === false &&
    GATED_SEAT_DEPTH[id].checklist.length >= 4));
check('ENS recorded not mounted on identity seat',
  GATED_SEAT_DEPTH.identity.checklist.some((c) =>
    /ENS/.test(c.item) && c.state === 'RECORDED_NOT_MOUNTED'));
check('structured depth honesty guard clean',
  structuredDepthViolations().length === 0, structuredDepthViolations().join(','));
report();
