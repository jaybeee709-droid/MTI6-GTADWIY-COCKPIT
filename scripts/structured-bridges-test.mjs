// Structured pipeline bridges (2026-12-14, Lane 2 DEX58;
// opportunities + risk mounted live same day, depth lane).
// Verifies: exactly the 5 structured screens carry a bridge,
// gated seats stay OWNER_GATED with sealed readiness, every
// candidate names provenance + fallback + TTL + probe-first,
// no candidate claims LIVE or carries a secret shape, readiness
// is qualitative from recorded inputs only, counts stay
// 53/58+5 distinct, and web + mobile render the same contract.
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
check('counts stay distinct 53 live + 5 structured = 58',
  cov.live === 53 && cov.structured === 5 && cov.total === 58, JSON.stringify(cov));
const counts = dex58Counts();
check('dex58 counts 53/58+5 modes 31 bots 58/58 never collapsed',
  counts.live === 53 && counts.structured === 5 && counts.total === 58 &&
  counts.modes === 31 && counts.bots === 58, JSON.stringify(counts));
check('exactly the 5 structured ids carry bridges',
  JSON.stringify(Object.keys(STRUCTURED_BRIDGES).sort()) ===
  JSON.stringify(['encyclopedia', 'gamefi', 'globe', 'identity', 'socialfi']));
check('live workspace has no bridge', structuredBridgeFor('lending') === null &&
  structuredBridgeFor('opportunities') === null && structuredBridgeFor('risk') === null);
check('kept-A gated seats OWNER_GATED draft + sealed readiness',
  ['identity', 'gamefi', 'socialfi'].every((id) =>
    STRUCTURED_BRIDGES[id].state === 'OWNER_GATED' &&
    STRUCTURED_BRIDGES[id].bridgeState === 'OWNER_GATED_PIPELINE_DRAFT' &&
    structuredBridgeReadiness(id).band === 'GATED_SEALED' &&
    structuredBridgeReadiness(id).execution === 'DISABLED'));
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
check('readiness: encyclopedia probe grows, globe ban probe stays base-only',
  structuredBridgeReadiness('encyclopedia', { encyclopediaEntries: 2784, encyclopediaVerified: 0 })
    .band === 'RECORDED_EVIDENCE_GROWING' &&
  structuredBridgeReadiness('globe', { registryTotal: 58, verifiedLocations: 0 })
    .band === 'RECORDED_BASE_ONLY');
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
