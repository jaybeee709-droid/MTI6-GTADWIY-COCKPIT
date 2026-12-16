// Wave64 mobile/Galaxy prep UNMEASURED + Crypto/World
// crosscheck. Pins: Wave50+Wave51 whole, deviceProof
// UNMEASURED over parity/prep, crypto 58 DISABLED agreement,
// worldmap null, totals never summed, forged promotions are
// defects, execution DISABLED, no fetch.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave64-mobile-galaxy-crypto-world');
const m = await loadBundled('src/wave64-mobile-galaxy-crypto-world-depth.ts', 'wave64-depth');
const laneBMod = await loadBundled('mobile/src/data/laneBHonesty.ts', 'lane-b-honesty-w64');
const adapter = await loadBundled('mobile/src/storage/adapter.ts', 'lane-b-adapter-w64');
const depthMod = await loadBundled('mobile/src/data/depthWave25.ts', 'depth-wave25-w64');
const D = await loadBundled('packages/knowledge-data/src/encyclopedia-data.ts', 'w64-enc-data');
const X = await loadBundled('packages/knowledge-data/src/encyclopedia-explorer.ts', 'w64-enc-x');
const C = await loadBundled('packages/knowledge-data/src/knowledge-gate-census.ts', 'w64-kg-census');
const now = 10_000_000;
const windowMs = 7 * 24 * 60 * 60 * 1000;
const realLaneB = laneBMod.auditLaneBHonesty(
  adapter.LANE_B_LAYERS.map((l) => ({ namespace: l.namespace, measuredState: l.state })),
  adapter.REACTIVE_LAYER.state);
const realMobile = depthMod.mobileDepthWave25(undefined, [], { nowMs: now, freshnessWindowMs: windowMs });
const cells = C.gateMatrix();
const input = {
  session: { buildUnderTest: 'e95dee7', deviceClass: 'GALAXY_A14_5G', evidence: [] },
  laneB: realLaneB, mobileDepth: realMobile, nowMs: now, freshnessWindowMs: windowMs,
  crosscheck: {
    encyclopediaRows: D.ENCYCLOPEDIA_INDEX,
    encyclopediaLevels: X.ENCYCLOPEDIA_LEVELS,
    gateCells: cells,
    gateActors: [...new Set(cells.map((x) => x.actor))],
    gateDomains: [...new Set(cells.map((x) => x.domain))],
    gateFlags: C.gateMatrixCensus(),
  },
};
const c = m.crosscheckWave64(input);
console.log('wave64:', c.label);
check('violations empty on real surfaces', m.wave64Violations(input).length === 0, m.wave64Violations(input).join(','));
check('Galaxy prep UNMEASURED 0/5, ready for owner, deviceProof UNMEASURED, runbook complete',
  c.galaxyState === 'UNMEASURED' && c.wave50.packet36.proven === 0
  && c.wave50.packet36.total === 5 && c.wave50.readyForOwnerSession === true
  && c.deviceProof === 'UNMEASURED' && c.wave50.runbook.length === 5
  && c.flags.some((f) => f.includes('GALAXY_PREP_UNMEASURED')));
check('Lane B blockers named, restart not ready over session-only',
  c.wave50.laneBPrep.restartClaimReady === false
  && c.wave50.laneBPrep.blockers.length >= 1
  && c.wave50.laneBPrep.galaxyRestartProof === 'UNMEASURED');
check('crypto agreement 58/58 DISABLED, worldmap null UNMEASURED, encyclopedia UNVERIFIED',
  c.wave51.cryptoAgreement.agrees === true
  && c.totalsBySurface.crypto === 58 && c.totalsBySurface.worldmap === null
  && c.totalsBySurface.encyclopedia === 2784
  && c.wave51.wave37.surfaces.find((s) => s.surface === 'encyclopedia').state === 'UNVERIFIED');
check('totals per surface, no grand total, parity structure-only',
  !('grandTotal' in c) && !('grandTotal' in c.totalsBySurface)
  && c.totalsBySurface.mobileParity === 'STRUCTURE_ONLY_NOT_DEVICE_PROOF'
  && /never summed/.test(c.label));
check('parity promoted to deviceProof is a defect',
  m.crosscheckWave64({ ...input, mobileDepth: { ...realMobile, deviceProof: 'PROVEN' } })
    .defects.some((d) => /PARITY_AS_DEVICE_PROOF|DEVICE_PROOF_OVERCLAIM/.test(d)));
check('restart overclaim over Lane B blockers is a defect',
  m.crosscheckWave64({ ...input, laneB: { ...realLaneB, galaxyRestartProof: 'PROVEN' } })
    .defects.some((d) => /RESTART_OVERCLAIM/.test(d)));
check('forged financial ALLOWED surfaces via Wave51 leg',
  m.crosscheckWave64({ ...input, crosscheck: { ...input.crosscheck,
      gateCells: cells.map((x) => x.domain === 'financialExecution' && x.actor === 'star'
        ? { ...x, verdict: 'ALLOWED' } : x) } })
    .defects.some((d) => /KNOWLEDGE_FINANCIAL_ALLOWED/.test(d)));
check('execution DISABLED, canExecute false, zero fetch, deterministic',
  c.execution === 'DISABLED' && c.canExecute === false && m.WAVE64_EXECUTION === 'DISABLED'
  && fetchCalls === 0 && JSON.stringify(m.crosscheckWave64(input)) === JSON.stringify(c));
check('doc records UNMEASURED + Galaxy A14 5G + never summed + DISABLED',
  (() => { const doc = readFileSync(path.join(WORKTREE, 'docs/WAVE64-MOBILE-GALAXY-CRYPTO-WORLD-2026-12-16.md'), 'utf8');
    return doc.includes('e95dee7') && doc.includes('UNMEASURED')
      && doc.includes('Galaxy A14 5G') && doc.includes('never summed')
      && doc.includes('Execution **DISABLED**'); })());
finish(report());
