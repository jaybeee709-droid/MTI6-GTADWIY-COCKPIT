/* Wave3 W3-3 — DEX observation depth + Intelligence Fabric
 * depth-4 audit checker. Execution DISABLED proofs, parked
 * flips untouched (no flip), NO_DATA pairs UNMEASURED never
 * consistent, inversions named as anomalies not profit,
 * co-UNKNOWN/evidence-text censuses measured vs the recorded
 * fabric, rank determinism measured. Run:
 * node scripts/dex-intel-depth4-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const depth = await loadBundled('src/live-data-dexdepth.ts', 'dexdepth-w33');
const parked = await loadBundled('src/dex58-parked-flips.ts', 'dex58-parked-w33');
const wallet = await loadBundled('src/wallet-pipeline.ts', 'wallet-pipeline-w33');
const A = await loadBundled('packages/knowledge-data/src/intel-fabric-audit.ts', 'intel-audit-w33');
const M = await loadBundled('packages/knowledge-data/src/intel-fabric.ts', 'intel-fabric-w33');
const { check, report } = makeChecks('DEX+intel depth4 (Wave3 W3-3)');

/* ---- DEX ladder audit fixtures ---- */
const lane = (raw) => ({ priceRoute: { destAmount: String(raw) } });
// Paraswap degrades normally; KyberSwap inverts at 100 (more
// out-per-USD at larger size = anomaly); CoW NO_DATA at 25;
// Velora/Ocean never answer.
const obs = depth.quoteLadderObservation([
  { sizeUsd: 10, payloads: [lane('4000000000000000'), lane('4000000000000000'), lane('3960000000000000'), null, null] },
  { sizeUsd: 25, payloads: [lane('9900000000000000'), lane('9900000000000000'), null, null, null] },
  { sizeUsd: 100, payloads: [lane('39000000000000000'), lane('41000000000000000'), lane('39200000000000000'), null, null] },
]);
const audit = depth.dexQuoteLadderAudit(obs);
const byLane = Object.fromEntries(audit.lanes.map((l) => [l.lane, l]));

check('DEX audit execution wall: DISABLED/false/observation/signing+broadcast DISABLED',
  audit.execution === 'DISABLED' && audit.canExecute === false
  && audit.observationOnly === true && audit.signing === 'DISABLED'
  && audit.broadcast === 'DISABLED');
check('lane coverage FULL/PARTIAL/NONE measured, sizes named',
  byLane.Paraswap.coverage === 'FULL'
  && JSON.stringify(byLane.Paraswap.measuredSizes) === '[10,25,100]'
  && byLane['CoW Swap'].coverage === 'PARTIAL'
  && JSON.stringify(byLane['CoW Swap'].noDataSizes) === '[25]'
  && byLane.Velora.coverage === 'NONE' && byLane.OpenOcean.coverage === 'NONE');
check('cells counted as records: 8 measured / 15 total, no percentage field',
  audit.measuredCells === 8 && audit.totalCells === 15
  && !('coveragePercent' in audit) && !('score' in audit));
check('range-measurable sizes need >=2 measured lanes',
  JSON.stringify(audit.rangeMeasurableSizes) === '[10,25,100]'
  && audit.rangeUnmeasurableSizes.length === 0
  && (() => {
    const thin = depth.dexQuoteLadderAudit(depth.quoteLadderObservation([
      { sizeUsd: 10, payloads: [lane('4000000000000000'), null, null, null, null] },
    ]));
    return JSON.stringify(thin.rangeUnmeasurableSizes) === '[10]'
      && thin.rangeMeasurableSizes.length === 0;
  })());
check('NO_DATA pairs UNMEASURED, never consistent: CoW 0 checked / 2 unmeasured',
  byLane['CoW Swap'].pairsChecked === 0
  && byLane['CoW Swap'].pairsUnmeasured === 2
  && byLane.Velora.pairsChecked === 0 && byLane.Velora.pairsUnmeasured === 2
  && audit.pairsChecked === 4 && audit.pairsUnmeasured === 6);
check('inversion named as anomaly with bps, normal degradation not flagged',
  audit.inversionCount === 1
  && byLane.KyberSwap.inversions.length === 1
  && byLane.KyberSwap.inversions[0].fromSizeUsd === 25
  && byLane.KyberSwap.inversions[0].toSizeUsd === 100
  && byLane.KyberSwap.inversions[0].inversionBps > 0
  && byLane.Paraswap.inversions.length === 0
  && /anomaly to re-check, not profit/.test(audit.note));
check('all-NO_DATA ladder: 0 measured cells, 0 checked pairs, no inversion invented',
  (() => {
    const empty = depth.quoteLadderObservation([
      { sizeUsd: 10, payloads: [null, null, null, null, null] },
      { sizeUsd: 25, payloads: [null, null, null, null, null] },
    ]);
    const a = depth.dexQuoteLadderAudit(empty);
    return a.measuredCells === 0 && a.pairsChecked === 0
      && a.pairsUnmeasured === 5 && a.inversionCount === 0
      && depth.dexQuoteLadderAuditViolations(empty).length === 0;
  })());
check('audit violations empty on honest audit; tamper/drift caught',
  depth.dexQuoteLadderAuditViolations(obs).length === 0
  && depth.dexQuoteLadderAuditViolations(obs, { ...audit, canExecute: true })
    .includes('audit-execution-surface')
  && depth.dexQuoteLadderAuditViolations(obs, { ...audit, inversionCount: 0 })
    .includes('audit-pair-count-drift')
  && depth.dexQuoteLadderAuditViolations(obs, { ...audit, measuredCells: 15 })
    .includes('audit-cell-count-drift')
  && depth.dexQuoteLadderAuditViolations({ ...obs, canExecute: true })
    .includes('execution-surface'));

/* ---- DEX observation surface census ---- */
const census = depth.dexObservationSurfaceCensus();
check('surface census derived from recorded constants (8 kinds/5 lanes/10-25-100)',
  census.kinds.length === 8 && census.quoteLanes.length === 5
  && JSON.stringify(census.quoteSizesUsd) === '[10,25,100]'
  && JSON.stringify(census.pairSourceChains) === '["Base","Ethereum"]'
  && JSON.stringify(census.poolSourceChains) === '["Base","Ethereum"]'
  && census.gasEndpointLabels.length === 6
  && census.keyRequired === 'NONE_RECORDED_KEYLESS'
  && /does not claim any leg answered/.test(census.note));
check('surface census execution DISABLED; drift caught',
  census.execution === 'DISABLED' && census.canExecute === false
  && depth.dexObservationSurfaceViolations().length === 0
  && depth.dexObservationSurfaceViolations({ ...census, canExecute: true })
    .includes('surface-execution-surface')
  && depth.dexObservationSurfaceViolations({ ...census, quoteSizesUsd: [10, 10, 100] })
    .includes('surface-sizes-drift'));

/* ---- parked flips + execution wall unchanged (no flips) ---- */
const packet = parked.dex58ParkedFlipPacket();
check('parked flips still parked: flipsApplied 0, partition 53+2+3=58, rulings owed',
  packet.flipsApplied === 0 && packet.execution === 'DISABLED'
  && packet.canExecute === false
  && packet.derivedPartition.total === 58
  && packet.derivedPartition.liveLeg === 53
  && packet.derivedPartition.structured === 2
  && packet.derivedPartition.gatedOrNoFeed === 3
  && packet.rows.every((r) => r.flipState === 'PARKED_NO_FLIP'
    && r.canExecute === false && /Daniel ruling owed/.test(r.rulingOwed))
  && parked.dex58ParkedFlipViolations().length === 0);
check('wallet + intel execution walls still DISABLED/false',
  wallet.CAN_EXECUTE === false && wallet.EXECUTE_STATE === 'DISABLED'
  && M.INTEL_CAN_EXECUTE === false
  && depth.DEXDEPTH_EXECUTION.canExecute === false);

/* ---- Intelligence Fabric depth-4 ---- */
const opps = M.intelOpportunities();
const ia = A.intelEvidenceAudit();
const KEYS = ['profitability', 'reliability', 'risk', 'effort', 'hardware'];
check('intel audit INTACT with depth-4, workers 0, canExecute false, live NOT_CONNECTED',
  ia.integrity === 'INTACT' && ia.violations.length === 0
  && ia.workers === 0 && ia.canExecute === false
  && ia.seams.liveNotConnected === ia.total
  && ia.seams.liveClaimedConnected === 0
  && ia.proposals.proposedNotAssigned === ia.total);
check('co-UNKNOWN: 10 pairs exact vs recorded fabric, bounded by marginals',
  ia.coUnknown.length === 10
  && ia.coUnknown.every(({ pair, bothUnknown }) => {
    const [a, b] = pair.split('+');
    return bothUnknown === opps.filter((o) =>
      o.components[a].state === 'UNKNOWN'
      && o.components[b].state === 'UNKNOWN').length
      && bothUnknown <= Math.min(ia.components[a].unknown, ia.components[b].unknown);
  }));
check('evidence-text census exact: distinct/shared counted, shared != corroboration',
  KEYS.every((k) => {
    const texts = opps.map((o) => o.components[k].evidence);
    const counts = new Map();
    for (const t of texts) counts.set(t, (counts.get(t) ?? 0) + 1);
    const e = ia.evidenceTexts[k];
    return e.records === ia.total && e.distinct === counts.size
      && e.sharedRecords === texts.filter((t) => counts.get(t) > 1).length
      && e.distinct <= e.records;
  })
  && /never independent corroboration/.test(ia.note));
check('per-component BLOCKED census exact; profitability BLOCKED = do-not-join census',
  KEYS.every((k) => ia.blockedByComponent[k]
    === opps.filter((o) => o.components[k].state === 'BLOCKED').length)
  && ia.blockedByComponent.profitability === ia.ownerSteps.doNotJoin);
check('owner-step text census sums to total, sorted, do-not-join named',
  ia.ownerStepTexts.reduce((acc, r) => acc + r.records, 0) === ia.total
  && ia.ownerStepTexts.every((r, i) => i === 0
    || ia.ownerStepTexts[i - 1].records >= r.records)
  && ia.ownerStepTexts.find((r) => r.step === 'Do not join.')?.records
    === ia.ownerSteps.doNotJoin);
check('truth totals sum to total and match lane censuses combined',
  Object.values(ia.truthTotals).reduce((acc, c) => acc + c, 0) === ia.total
  && Object.entries(ia.truthTotals).every(([truth, count]) =>
    count === ia.lanes.reduce((acc, l) => acc + (l.truth[truth] ?? 0), 0)));
check('rank determinism measured: repeat + reversed input identical',
  ia.rankDeterminism.repeatIdentical === true
  && ia.rankDeterminism.reversedIdentical === true
  && JSON.stringify(M.rankIntel([...opps].reverse()).map((o) => o.id))
    === JSON.stringify(M.rankIntel(opps).map((o) => o.id)));
check('depth-4 tamper still detected via violations (live seam claim, score field)',
  A.intelEvidenceAudit(opps.map((o, i) => (i === 0
    ? { ...o, seams: { recorded: 'RECORDED', live: 'CONNECTED' } } : o)))
    .violations.some((v) => v.startsWith('seam-live-claimed'))
  && A.intelEvidenceAudit(opps.map((o, i) => (i === 0 ? { ...o, score: 1 } : o)))
    .violations.some((v) => v.startsWith('single-score-field')));

/* Source scan: depth-4 modules carry no sign/send/order call. */
const dexSrc = readFileSync('packages/knowledge-data/src/live-data-dexdepth.ts', 'utf8');
const intelSrc = readFileSync('packages/knowledge-data/src/intel-fabric-audit.ts', 'utf8');
check('source scan: no eth_send/sign call surface in depth-4 modules',
  !/eth_sendTransaction\s*\(|eth_sign\w*\s*\(|personal_sign\s*\(|sendTransaction\s*\(/.test(dexSrc + intelSrc)
  && !/canExecute:\s*true/.test(dexSrc + intelSrc));

report();
