// Globe Infrastructure layer (Track B, 2026-12-13): RPC
// federation + acquisition surfaced on the Globe edge panel.
// Pure model checks + wiring asserts. No network: measured
// rows are hand-built fixtures, unmeasured stays UNMEASURED.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { makeChecks, installLocalStorageShim, finish, ESBUILD, WORKTREE } from './workforce-test-helpers.mjs';
import path from 'node:path';
const { check, report } = makeChecks('Globe infrastructure');
installLocalStorageShim();
const bundle = (entry) => import(`data:text/javascript;base64,${Buffer.from(
  execFileSync(ESBUILD, [path.join(WORKTREE, entry), '--bundle', '--format=esm', '--platform=node'], { encoding: 'utf8' }),
).toString('base64')}`);
const infra = await bundle('src/globe-infrastructure.ts');
const depth = await bundle('src/globe-living-depth.ts');
const { infraMeasuredCounts, infraTierRows, infraHeadline, infraAcquisitionLine, infraModelViolations } = infra;
const { edgeBadges, countAlerts } = depth;

const row = (id, tier, state) => ({ id, chain: id, tier, state, latencyMs: null, blockHeight: null, chainIdSeen: null, detail: '' });
const rows = [
  row('a', 'TIER_1_CORE', 'LIVE'), row('b', 'TIER_1_CORE', 'UNREACHABLE'),
  row('c', 'TIER_2_MAJOR_EVM', 'CHAIN_MISMATCH'), row('d', 'TIER_3_EXPANSION', 'UNMEASURED'),
  row('e', 'KEYED_PRIVATE', 'NOT_CONNECTED'), row('f', 'SELF_HOSTED_PLANNED', 'NOT_CONNECTED'),
];

// Measured counts: only LIVE/UNREACHABLE/MISMATCH were probed.
check('counts: measured excludes UNMEASURED/NOT_CONNECTED',
  (() => { const c = infraMeasuredCounts(rows);
    return c.live === 1 && c.unreachable === 1 && c.mismatch === 1
      && c.unmeasured === 1 && c.notConnected === 2 && c.measured === 3 && c.total === 6; })());
check('counts: empty read is a measured empty, headline still UNMEASURED',
  infraMeasuredCounts([]).measured === 0 && infraHeadline([]).includes('UNMEASURED'));

// No read = UNMEASURED everywhere, no LIVE claim borrowed.
check('headline: no read -> UNMEASURED, no LIVE count, recorded federation stated',
  (() => { const h = infraHeadline(null);
    return h.includes('UNMEASURED') && !/\b\d+ LIVE\b/.test(h)
      && h.includes('endpoints') && h.includes('6 tiers'); })());
check('headline: measured read states LIVE/UNREACHABLE/UNMEASURED separately',
  (() => { const h = infraHeadline(rows);
    return h.includes('1 LIVE') && h.includes('1 UNREACHABLE') && h.includes('1 UNMEASURED')
      && h.includes('never zero'); })());
check('tiers: six rooms, unmeasured without a read',
  (() => { const t = infraTierRows(null);
    return t.length === 6 && t.every((x) => x.measured === null && x.stateLabel === 'UNMEASURED')
      && t.reduce((n, x) => n + x.endpoints, 0) >= 50; })());
check('tiers: keyed/planned measured read reads NOT_CONNECTED, never LIVE',
  (() => { const t = infraTierRows(rows);
    const keyed = t.find((x) => x.tier === 'KEYED_PRIVATE');
    const planned = t.find((x) => x.tier === 'SELF_HOSTED_PLANNED');
    const core = t.find((x) => x.tier === 'TIER_1_CORE');
    return keyed.stateLabel === 'NOT_CONNECTED' && planned.stateLabel === 'NOT_CONNECTED'
      && core.stateLabel === 'MEASURED' && core.measured.live === 1; })());
check('model violations: none', infraModelViolations().length === 0);

// Acquisition: NO_DATA without a read, counts only with one.
check('acquisition: null read is NO_DATA, loading is READING',
  infraAcquisitionLine(null, false).includes('NO_DATA')
  && infraAcquisitionLine(null, true).includes('READING'));
check('acquisition: read renders vault + P1 queue, names only',
  (() => { const line = infraAcquisitionLine({
      domains: 48, p1: [{ categoryId: 'x', title: 'Example API', owner: 'JUDAH', nextAction: '' }],
      vault: { configured: 2, rejected: 1, planned: 3, unknown: 4 } }, false);
    return line.includes('48 domains') && line.includes('2 CONFIGURED')
      && line.includes('Example API (JUDAH)') && line.includes('NAMES only'); })());

// Edge badge: absent until measured, amber on unreachable, never red.
const base = { activeLayerCount: 1, activityCount: 0, provenanceCount: null, focusRecorded: false, alertCounts: countAlerts([]) };
check('badge: UNMEASURED = no badge (no fake 0 LIVE)',
  edgeBadges(base).infrastructure === null
  && edgeBadges({ ...base, infraMeasured: null }).infrastructure === null);
check('badge: measured all-live cyan, unreachable amber, zero-probed UNMEASURED',
  edgeBadges({ ...base, infraMeasured: { live: 3, unreachable: 0, mismatch: 0, measured: 3 } }).infrastructure.text === '3/3 LIVE'
  && edgeBadges({ ...base, infraMeasured: { live: 2, unreachable: 1, mismatch: 0, measured: 3 } }).infrastructure.tone === 'amber'
  && edgeBadges({ ...base, infraMeasured: { live: 0, unreachable: 0, mismatch: 0, measured: 0 } }).infrastructure.text === 'UNMEASURED');

// Wiring: layer + edge tab + panel over existing reads only.
const core = readFileSync('src/worlds/WorldGlobe-core.tsx', 'utf8');
const data = readFileSync('src/worlds/WorldGlobe-data.ts', 'utf8');
const panel = readFileSync('src/worlds/GlobeInfrastructurePanel.tsx', 'utf8');
check('wired: infrastructure layer is panel-only, no pins',
  data.includes("'infrastructure'") && data.includes('PANEL-ONLY') && data.includes('no map pins'));
check('wired: right edge tab + panel + badge lift in globe core',
  core.includes("id:'infrastructure'") && core.includes('GlobeInfrastructurePanel')
  && core.includes('onMeasured={setInfraMeasured}') && core.includes('infraMeasured,'));
check('panel: existing governed reads only, mounted on open',
  panel.includes('fetchRpcFederation') && panel.includes('fetchAcquisition')
  && panel.includes('ProvenanceChip') && !panel.includes('/api/mti6'));
check('panel: honest states, red reserved, no fake nodes/activity',
  panel.includes('UNMEASURED') && panel.includes('NO_DATA') && panel.includes('NOT_CONNECTED')
  && !panel.includes('#FF3B30') && !/eth_sendRawTransaction|sendTransaction/.test(panel));
check('panel: lawful acquisition line, no scraping/bypass capability',
  panel.includes('compliantCrawlerStarLine') && !/captcha.*bypass|solveCaptcha/i.test(panel.replace(/no paywall\/CAPTCHA bypass/g, '')));
finish(report());
