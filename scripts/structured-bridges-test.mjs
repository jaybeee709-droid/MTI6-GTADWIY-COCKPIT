// Structured pipeline bridges (2026-12-14, Lane 2 DEX58;
// opportunities + risk mounted live same day, depth lane).
// Verifies: exactly the 2 structured screens carry a bridge,
// opened identity/gamefi/socialfi carry no bridge, every
// candidate names provenance + fallback + TTL + probe-first,
// no candidate claims LIVE or carries a secret shape, readiness
// is qualitative from recorded inputs only, counts stay
// 53/58+2 distinct, and web + mobile render the same contract.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, installLocalStorageShim, WORKTREE } from './workforce-test-helpers.mjs';
installLocalStorageShim();

const {
  STRUCTURED_BRIDGES, structuredBridgeFor, structuredBridgeReadiness,
  structuredBridgeViolations,
} = await loadBundled('src/structured-bridges.ts', 'structured-bridges');
const { workspacePanelCoverage } =
  await loadBundled('src/workspace-structured-panels.ts', 'workspace-structured-panels-bridges');
const { dex58Counts } =
  await loadBundled('src/dex58-immersive.ts', 'dex58-immersive-bridges');

const { check, report } = makeChecks('Structured bridges');
const cov = workspacePanelCoverage();
check('counts stay distinct 53 live-leg + 2 structured = 58',
  cov.live === 53 && cov.structured === 2 && cov.total === 58, JSON.stringify(cov));
const counts = dex58Counts();
check('dex58 counts 53/58+2 modes 31 bots 58/58 never collapsed',
  counts.live === 53 && counts.structured === 2 && counts.total === 58 &&
  counts.modes === 31 && counts.bots === 58, JSON.stringify(counts));
check('exactly the 2 structured ids carry bridges',
  JSON.stringify(Object.keys(STRUCTURED_BRIDGES).sort()) ===
  JSON.stringify(['encyclopedia', 'globe']));
check('live workspace has no bridge', structuredBridgeFor('lending') === null &&
  structuredBridgeFor('opportunities') === null && structuredBridgeFor('risk') === null &&
  ['identity', 'gamefi', 'socialfi'].every((id) => structuredBridgeFor(id) === null));
check('opened identity/gamefi/socialfi: no bridge, no sealed readiness',
  ['identity', 'gamefi', 'socialfi'].every((id) =>
    STRUCTURED_BRIDGES[id] === undefined &&
    structuredBridgeReadiness(id) === null));
check('recorded-only two stay RECORDED_ONLY, probed-not-mounted with probe records',
  ['globe', 'encyclopedia'].every((id) =>
    STRUCTURED_BRIDGES[id].state === 'RECORDED_ONLY' &&
    STRUCTURED_BRIDGES[id].bridgeState === 'REGISTRY_RECORDED_PROBED_NOT_MOUNTED' &&
    STRUCTURED_BRIDGES[id].candidates.some((c) => c.probeRecord)));
check('every candidate: provenance>=3, fallback, TTL, probe-first, honest down-state',
  Object.values(STRUCTURED_BRIDGES).every((b) => b.candidates.length >= 1 &&
    b.candidates.every((c) =>
      c.provenanceFields.length >= 3 && c.fallback.trim() && c.probeFirst.trim() &&
      c.cacheTtlSeconds > 0 &&
      ['NOT_CONNECTED', 'NO_DATA', 'OWNER_GATED'].includes(c.downState))));
check('no candidate claims LIVE or carries a secret shape',
  !/"LIVE"/.test(JSON.stringify(STRUCTURED_BRIDGES)) &&
  Object.values(STRUCTURED_BRIDGES).every((b) => b.candidates.every((c) =>
    !/api[_-]?key|secret|password|seed phrase/i.test(c.endpointShape))));
check('readiness: encyclopedia probe grows; globe evidence grows (BTC Map reachable) but stays structured, 0 verified locations',
  structuredBridgeReadiness('encyclopedia', { encyclopediaEntries: 2784, encyclopediaVerified: 0 })
    .band === 'RECORDED_EVIDENCE_GROWING' &&
  structuredBridgeReadiness('globe', { registryTotal: 58, verifiedLocations: 0 })
    .band === 'RECORDED_EVIDENCE_GROWING' &&
  STRUCTURED_BRIDGES.globe.state === 'RECORDED_ONLY' &&
  structuredBridgeReadiness('globe', { registryTotal: 58, verifiedLocations: 0 })
    .lines.some((l) => /verified crypto locations: 0 recorded/.test(l)) &&
  structuredBridgeReadiness('globe', { registryTotal: 58, verifiedLocations: 0 })
    .lines.filter((l) => l.startsWith('Probe evidence recorded')).length === 2);
check('globe candidates: Overpass ban + BTC Map reachable, both probed-not-mounted, no pins claimed',
  STRUCTURED_BRIDGES.globe.candidates.filter((c) => c.probeRecord).length === 2 &&
  STRUCTURED_BRIDGES.globe.candidates.some((c) =>
    c.probeRecord?.registryIds.includes('btcmap-api') &&
    /owner-unverified/.test(c.probeRecord.notLiveBecause)) &&
  STRUCTURED_BRIDGES.globe.candidates.every((c) => c.downState === 'NO_DATA'));
check('readiness grows only from recorded evidence inputs',
  structuredBridgeReadiness('encyclopedia', { encyclopediaEntries: 2784, encyclopediaVerified: 1 })
    .band === 'RECORDED_EVIDENCE_GROWING' &&
  structuredBridgeReadiness('globe', { registryTotal: 58, verifiedLocations: 1 })
    .band === 'RECORDED_EVIDENCE_GROWING');
check('honesty guard clean', structuredBridgeViolations().length === 0,
  structuredBridgeViolations().join(','));

const panel = readFileSync(path.join(WORKTREE, 'src/screens/WorkspaceStructuredPanel.tsx'), 'utf8');
check('web panel renders pipeline bridge + readiness + not-coverage honesty',
  /PIPELINE BRIDGE/.test(panel) && /structuredBridgeReadiness/.test(panel) &&
  /A NAMED CANDIDATE IS A PIPELINE, NOT COVERAGE/.test(panel) &&
  /min-h-\[44px\]/.test(panel));
const mobile = readFileSync(
  path.join(WORKTREE, 'mobile/src/components/Dex58ImmersivePanel.tsx'), 'utf8');
check('mobile parity card reads the same shared bridge contract',
  /packages\/knowledge-data\/src\/structured-bridges/.test(mobile) &&
  /Structured pipeline bridges/.test(mobile) &&
  /minHeight: 44/.test(mobile) && /UNKNOWN is never/.test(mobile));
report();
