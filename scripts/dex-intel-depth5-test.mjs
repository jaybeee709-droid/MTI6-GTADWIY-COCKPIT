/* Wave4 DEX-INTEL5 — DEX quote evidence depth-5 + Intelligence
 * Fabric depth-5 + combined packet checker. Observation/quote
 * evidence only: execution DISABLED, canExecute false, parked
 * seats flagged only (zero flips), DEX58 53+2+3=58 re-derived,
 * no returns/APY/recommendation text. Run:
 * node scripts/dex-intel-depth5-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const depth = await loadBundled('src/live-data-dexdepth.ts', 'dexdepth-w4d5');
const packetMod = await loadBundled('src/dex-intel-depth5.ts', 'dex-intel-d5');
const A = await loadBundled('packages/knowledge-data/src/intel-fabric-audit.ts', 'intel-audit-w4d5');
const M = await loadBundled('packages/knowledge-data/src/intel-fabric.ts', 'intel-fabric-w4d5');
const wallet = await loadBundled('src/wallet-pipeline.ts', 'wallet-pipeline-w4d5');
const { check, report } = makeChecks('DEX+intel depth5 (Wave4 DEX-INTEL5)');

/* Fixture ladder: at $10 three lanes cluster, CoW diverges low,
 * OpenOcean NO_DATA; KyberSwap inverts 25->100; Velora flat-ish
 * 10->25 then NO_DATA; a $200 single-lane size is agreement-
 * UNMEASURABLE (never 0 deviation). */
const lane = (raw) => ({ priceRoute: { destAmount: String(raw) } });
const obs = depth.quoteLadderObservation([
  { sizeUsd: 10, payloads: [lane('4000000000000000'), lane('4000000000000000'), lane('3800000000000000'), lane('4000000000000000'), null] },
  { sizeUsd: 25, payloads: [lane('9900000000000000'), lane('9900000000000000'), lane('9600000000000000'), lane('10000000000000000'), null] },
  { sizeUsd: 100, payloads: [lane('39000000000000000'), lane('41000000000000000'), lane('39200000000000000'), null, null] },
  { sizeUsd: 200, payloads: [lane('77000000000000000'), null, null, null, null] },
]);
const d5 = depth.dexQuoteEvidenceDepth5(obs);
const size10 = d5.sizes.find((s) => s.sizeUsd === 10);
const size200 = d5.sizes.find((s) => s.sizeUsd === 200);
const byLane = Object.fromEntries(d5.lanes.map((l) => [l.lane, l]));

check('depth5 execution wall: DISABLED/false/observation/signing+broadcast DISABLED',
  d5.execution === 'DISABLED' && d5.canExecute === false
  && d5.observationOnly === true && d5.signing === 'DISABLED'
  && d5.broadcast === 'DISABLED');
check('median + signed deviation measured; divergent CoW flagged, cluster at ~0',
  size10.agreement === 'MEASURABLE' && size10.measuredLanes === 4
  && Math.abs(size10.medianOutPerUsd - 0.0004) < 1e-12
  && size10.lanes.find((l) => l.lane === 'Paraswap').deviationBpsVsMedian === 0
  && size10.lanes.find((l) => l.lane === 'CoW Swap').deviationBpsVsMedian < -100
  && JSON.stringify(size10.divergentLanes) === '["CoW Swap"]'
  && size10.maxAbsDeviationBps > 100);
check('NO_DATA deviation is null, never 0 bps fake agreement',
  size10.lanes.find((l) => l.lane === 'OpenOcean').state === 'NO_DATA'
  && size10.lanes.find((l) => l.lane === 'OpenOcean').deviationBpsVsMedian === null
  && d5.sizes.every((s) => s.lanes.every((l) =>
    l.state !== 'NO_DATA' || l.deviationBpsVsMedian === null)));
check('single-lane size agreement UNMEASURABLE, max deviation null not 0',
  size200.agreement === 'UNMEASURABLE_LT2_MEASURED'
  && size200.maxAbsDeviationBps === null
  && JSON.stringify(d5.unmeasurableSizes) === '[200]'
  && JSON.stringify(d5.measurableSizes) === '[10,25,100]');
check('step classification: degraded/flat/inverted/unmeasured counted exactly',
  byLane.Paraswap.degraded === 3 && byLane.Paraswap.inverted === 0
  && byLane.KyberSwap.inverted === 1
  && byLane.KyberSwap.steps.find((s) => s.fromSizeUsd === 25).kind === 'INVERTED_ANOMALY'
  && byLane.Velora.flat === 1 && byLane.Velora.unmeasured === 2
  && byLane.OpenOcean.unmeasured === 3
  && byLane.OpenOcean.steps.every((s) => s.changeBps === null)
  && d5.stepTotals.degraded + d5.stepTotals.flat
    + d5.stepTotals.inverted + d5.stepTotals.unmeasured === 15);
check('all-NO_DATA ladder: no median invented, every size unmeasurable',
  (() => {
    const empty = depth.quoteLadderObservation([
      { sizeUsd: 10, payloads: [null, null, null, null, null] },
    ]);
    const e = depth.dexQuoteEvidenceDepth5(empty);
    return e.sizes[0].medianOutPerUsd === null
      && e.sizes[0].agreement === 'UNMEASURABLE_LT2_MEASURED'
      && e.divergentObservations === 0
      && depth.dexQuoteEvidenceDepth5Violations(empty).length === 0;
  })());
check('depth5 violations empty honest; tamper/threshold/claim drift caught',
  depth.dexQuoteEvidenceDepth5Violations(obs).length === 0
  && depth.dexQuoteEvidenceDepth5Violations(obs, { ...d5, canExecute: true })
    .includes('depth5-execution-surface')
  && depth.dexQuoteEvidenceDepth5Violations(obs, { ...d5, divergentObservations: 0 })
    .includes('depth5-totals-drift')
  && depth.dexQuoteEvidenceDepth5Violations(obs, { ...d5, divergenceThresholdBps: 1 })
    .includes('depth5-threshold-drift'));

/* ---- combined packet: derivation, parked flags, intel ---- */
const packet = packetMod.dexIntelDepth5Packet(obs);
check('packet execution wall + workers 0 + no violations',
  packet.execution === 'DISABLED' && packet.canExecute === false
  && packet.signing === 'DISABLED' && packet.broadcast === 'DISABLED'
  && packet.workers === 0 && packet.violations.length === 0);
check('DEX58 re-derived 53+2+3=58 preserved (gated 2 + noFeed 1 = 3)',
  packet.dex58.derivationPreserved === true
  && packet.dex58.derived.liveLeg === 53
  && packet.dex58.derived.structured === 2
  && packet.dex58.derived.gatedOrNoFeed === 3
  && packet.dex58.derived.gated + packet.dex58.derived.noFeed === 3
  && packet.dex58.derived.noLiveLeg === 0
  && packet.dex58.derived.total === 58
  && packet.dex58.derived.liveLeg + packet.dex58.derived.structured
    + packet.dex58.derived.gatedOrNoFeed + packet.dex58.derived.noLiveLeg === 58);
check('parked seats flagged only: ai-compute/modular/cex, flipsApplied 0, rulings owed',
  packet.parkedFlips.flipsApplied === 0
  && JSON.stringify(packet.parkedFlips.rows.map((r) => r.workspaceId))
    === '["ai-compute","modular","cex-intelligence"]'
  && packet.parkedFlips.rows.every((r) => r.flipState === 'PARKED_NO_FLIP'
    && r.canExecute === false && r.seatClass !== 'LIVE_LEG'
    && /Daniel ruling owed/.test(r.rulingOwed)));
check('quote evidence from supplied ladder; absent ladder is NO_LADDER_SUPPLIED not zero',
  packet.quoteEvidenceState === 'MEASURED_FROM_SUPPLIED_LADDER'
  && packet.quoteEvidence.divergentObservations === d5.divergentObservations
  && (() => {
    const bare = packetMod.dexIntelDepth5Packet();
    return bare.quoteEvidence === null
      && bare.quoteEvidenceState === 'NO_LADDER_SUPPLIED'
      && bare.violations.length === 0
      && bare.dex58.derivationPreserved === true;
  })());
check('surface census in packet: 8 kinds/5 lanes, execution DISABLED',
  packet.surface.kinds.length === 8 && packet.surface.quoteLanes.length === 5
  && packet.surface.execution === 'DISABLED'
  && packet.surface.canExecute === false);
check('wallet + intel execution walls still DISABLED/false',
  wallet.CAN_EXECUTE === false && wallet.EXECUTE_STATE === 'DISABLED'
  && M.INTEL_CAN_EXECUTE === false && packet.intel.canExecute === false
  && packet.intel.workers === 0);

/* ---- Intelligence Fabric depth-5 ---- */
const opps = M.intelOpportunities();
const ia = A.intelEvidenceAudit();
const KEYS = ['profitability', 'reliability', 'risk', 'effort', 'hardware'];
check('intel audit INTACT with depth-5, live NOT_CONNECTED for every record',
  ia.integrity === 'INTACT' && ia.violations.length === 0
  && ia.canExecute === false && ia.workers === 0
  && ia.seams.liveNotConnected === ia.total
  && ia.seams.liveClaimedConnected === 0
  && packet.intel.liveNotConnected === ia.total);
check('triple-UNKNOWN: 10 triples exact vs recorded fabric, bounded by pairs',
  ia.tripleUnknown.length === 10
  && ia.tripleUnknown.every(({ triple, allUnknown }) => {
    const keys = triple.split('+');
    return allUnknown === opps.filter((o) => keys.every(
      (k) => o.components[k].state === 'UNKNOWN')).length
      && allUnknown <= Math.min(...keys.map((k) => ia.components[k].unknown));
  }));
check('state-tuple census exact vs recorded fabric',
  (() => {
    const tuples = opps.map((o) => KEYS.map((k) => o.components[k].state).join('|'));
    const counts = new Map();
    for (const t of tuples) counts.set(t, (counts.get(t) ?? 0) + 1);
    return ia.stateTuples.records === ia.total
      && ia.stateTuples.distinct === counts.size
      && ia.stateTuples.largestGroup === Math.max(...counts.values())
      && ia.stateTuples.sharedRecords
        === tuples.filter((t) => counts.get(t) > 1).length;
  })());
check('rank adjacency sums to total-1 and matches ranked order exactly',
  (() => {
    const ranked = M.rankIntel(opps);
    let identical = 0;
    const first = Object.fromEntries(KEYS.map((k) => [k, 0]));
    for (let i = 1; i < ranked.length; i += 1) {
      const k = KEYS.find((key) =>
        ranked[i - 1].components[key].state !== ranked[i].components[key].state);
      if (!k) identical += 1; else first[k] += 1;
    }
    return ia.rankAdjacency.adjacentPairs === ia.total - 1
      && ia.rankAdjacency.identicalTuplePairs === identical
      && KEYS.every((k) => ia.rankAdjacency.firstDiffering[k] === first[k]);
  })());
check('evidence-length census exact; empty equals evidenceMissing (0 hidden)',
  KEYS.every((k) => {
    const lens = opps.map((o) => o.components[k].evidence.trim().length);
    const e = ia.evidenceLengths[k];
    return e.records === ia.total && e.empty === ia.components[k].evidenceMissing
      && e.minChars === Math.min(...lens) && e.maxChars === Math.max(...lens);
  }));
check('denied-set census exact; full required set on every record',
  ia.deniedSets.records === ia.total
  && ia.deniedSets.fullRequired === ia.total
  && ia.deniedSets.distinct === new Set(opps.map((o) =>
    [...o.assignmentProposal.denied].sort().join('|'))).size
  && ia.proposals.proposedNotAssigned === ia.total);
check('depth-5 tamper still detected (live seam claim, score field)',
  A.intelEvidenceAudit(opps.map((o, i) => (i === 0
    ? { ...o, seams: { recorded: 'RECORDED', live: 'CONNECTED' } } : o)))
    .violations.some((v) => v.startsWith('seam-live-claimed'))
  && A.intelEvidenceAudit(opps.map((o, i) => (i === 0 ? { ...o, score: 1 } : o)))
    .violations.some((v) => v.startsWith('single-score-field')));

/* Source scan: no sign/send/order surface, no return claims. */
const srcs = [
  'packages/knowledge-data/src/live-data-dexdepth.ts',
  'packages/knowledge-data/src/intel-fabric-audit.ts',
  'src/dex-intel-depth5.ts',
].map((f) => readFileSync(f, 'utf8')).join('\n');
check('source scan: no eth_send/sign call, no canExecute:true, no APY claim field',
  !/eth_sendTransaction\s*\(|eth_sign\w*\s*\(|personal_sign\s*\(|sendTransaction\s*\(/.test(srcs)
  && !/canExecute:\s*true/.test(srcs)
  && !/\bapy\s*[:=]/i.test(srcs)
  && !/expectedReturn|annualYield|profitBps/.test(srcs));

report();
