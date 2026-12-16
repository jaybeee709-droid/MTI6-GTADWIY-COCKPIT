/* Wave6 DEX-INTEL DEPTH7 — DEX quote/liquidity/risk depth-7 +
 * Intelligence Fabric depth-7 + combined packet checker.
 * Observation/quote evidence only: execution DISABLED,
 * canExecute false (enumerated proofs), parked seats flagged
 * only (zero flips), DEX58 53+2+3+0=58 re-derived, no
 * numeric returns/recommendation text. Run:
 * node scripts/dex-intel-depth7-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const depth = await loadBundled('src/live-data-dexdepth.ts', 'dexdepth-w6d7');
const packetMod = await loadBundled('src/dex-intel-depth7.ts', 'dex-intel-d7');
const A = await loadBundled('packages/knowledge-data/src/intel-fabric-audit.ts', 'intel-audit-w6d7');
const M = await loadBundled('packages/knowledge-data/src/intel-fabric.ts', 'intel-fabric-w6d7');
const wallet = await loadBundled('src/wallet-pipeline.ts', 'wallet-pipeline-w6d7');
const { check, report } = makeChecks('DEX+intel depth7 (Wave6 DEX-INTEL DEPTH7)');
const approx = (a, b) => a !== null && Math.abs(a - b) < 1e-6;

const lane = (raw) => ({ priceRoute: { destAmount: String(raw) } });
const obs = depth.quoteLadderObservation([
  { sizeUsd: 10, payloads: [lane('4000000000000000'), lane('4000000000000000'), lane('3800000000000000'), lane('4000000000000000'), null] },
  { sizeUsd: 25, payloads: [lane('9900000000000000'), lane('9900000000000000'), lane('9600000000000000'), lane('10000000000000000'), null] },
  { sizeUsd: 100, payloads: [lane('39000000000000000'), lane('41000000000000000'), lane('39200000000000000'), null, null] },
  { sizeUsd: 200, payloads: [lane('77000000000000000'), null, null, null, null] },
]);
const d7 = depth.dexQuoteEvidenceDepth7(obs);
const s10 = d7.sizes.find((s) => s.sizeUsd === 10);
const s100 = d7.sizes.find((s) => s.sizeUsd === 100);
const s200 = d7.sizes.find((s) => s.sizeUsd === 200);
const byLane = Object.fromEntries(d7.lanes.map((l) => [l.lane, l]));

check('depth7 quote execution wall DISABLED/false/signing+broadcast DISABLED',
  d7.execution === 'DISABLED' && d7.canExecute === false
  && d7.observationOnly === true && d7.signing === 'DISABLED'
  && d7.broadcast === 'DISABLED');
check('pairwise census exact at $10: 6 measured/4 unmeasured, 3 within/3 beyond',
  s10.pairwise.totalPairs === 10 && s10.pairwise.measuredPairs === 6
  && s10.pairwise.unmeasuredPairs === 4
  && s10.pairwise.withinThresholdPairs === 3
  && s10.pairwise.beyondThresholdPairs === 3
  && approx(s10.pairwise.maxPairwiseGapBps, (0.00002 / 0.00039) * 10000));
check('deviation bands + mean-median gap exact at $10, band sum = measured',
  s10.bands.withinFlat === 3 && s10.bands.withinThreshold === 0
  && s10.bands.beyondThreshold === 1
  && s10.bands.withinFlat + s10.bands.withinThreshold
    + s10.bands.beyondThreshold === s10.measuredLanes
  && approx(s10.meanMedianGapBps, -125));
check('trimmed median measurable >=4 (shift 0), UNMEASURABLE nulls at 3 measured',
  s10.trimmedMedian.state === 'MEASURABLE'
  && approx(s10.trimmedMedian.trimmedMedianOutPerUsd, 0.0004)
  && approx(s10.trimmedMedian.shiftBpsVsMedian, 0)
  && s100.trimmedMedian.state === 'UNMEASURABLE_LT4_MEASURED'
  && s100.trimmedMedian.trimmedMedianOutPerUsd === null
  && s100.trimmedMedian.shiftBpsVsMedian === null);
check('single-lane size: gaps null never 0, all 10 pairs unmeasured',
  s200.meanMedianGapBps === null
  && s200.pairwise.maxPairwiseGapBps === null
  && s200.pairwise.measuredPairs === 0
  && s200.pairwise.unmeasuredPairs === 10
  && s200.bands.withinFlat === 1);
check('coverage transitions: 3 dropouts, 0 returns, OpenOcean stayed NO_DATA',
  d7.dropoutTransitions === 3 && d7.returnTransitions === 0
  && byLane.Velora.droppedToNoData === 1
  && byLane.Velora.stayedNoData === 1
  && byLane.OpenOcean.stayedNoData === 3
  && byLane.OpenOcean.maxAbsRankChange === null
  && byLane.Paraswap.stayedMeasured === 3);
check('observed rank transitions exact for Paraswap (1->2->3->1, order only)',
  JSON.stringify(byLane.Paraswap.transitions.map((t) => t.rankFrom)) === '[1,2,3]'
  && JSON.stringify(byLane.Paraswap.transitions.map((t) => t.rankTo)) === '[2,3,1]'
  && byLane.Paraswap.rankChanged === 3 && byLane.Paraswap.rankUnchanged === 0
  && byLane.Paraswap.maxAbsRankChange === 2);
check('return-from-NO_DATA counted separately from dropout',
  (() => {
    const back = depth.quoteLadderObservation([
      { sizeUsd: 10, payloads: [lane('4000000000000000'), null, null, null, null] },
      { sizeUsd: 25, payloads: [lane('9900000000000000'), lane('9900000000000000'), null, null, null] },
    ]);
    const b = depth.dexQuoteEvidenceDepth7(back);
    const kyber = b.lanes.find((l) => l.lane === 'KyberSwap');
    return b.returnTransitions === 1 && b.dropoutTransitions === 0
      && kyber.returnedFromNoData === 1
      && kyber.transitions[0].rankFrom === null
      && kyber.transitions[0].rankChange === null
      && depth.dexQuoteEvidenceDepth7Violations(back).length === 0;
  })());
check('depth7 quote violations empty honest; tamper caught',
  depth.dexQuoteEvidenceDepth7Violations(obs).length === 0
  && depth.dexQuoteEvidenceDepth7Violations(obs, { ...d7, canExecute: true })
    .includes('depth7-execution-surface')
  && depth.dexQuoteEvidenceDepth7Violations(obs,
      { ...d7, dropoutTransitions: 0 }).includes('depth7-totals-drift'));

/* ---- liquidity / risk depth-7 ---- */
const liqInput = {
  pairs: [
    { liquidity: { usd: 1000 }, volume: { h24: 500 } },
    { liquidity: { usd: 3000 }, volume: { h24: 6000 } },
    { liquidity: { usd: 0 }, volume: { h24: 10 } },
    { liquidity: { usd: null }, volume: { h24: 10 } },
    { liquidity: { usd: -5 } },
    {},
  ],
  pools: { data: [
    { attributes: { reserve_in_usd: '2000', volume_usd: { h24: 2000 } } },
    { attributes: { reserve_in_usd: null } },
  ] },
  curve: { data: { poolData: [{ usdTotal: 5000 }, { usdTotal: 'bad' }] } },
  safety: [
    { symbol: 'WETH', answered: true, payload: { honeypotResult: { isHoneypot: false }, summary: { risk: 'low' }, simulationResult: { buyTax: 0, sellTax: 2 } } },
    { symbol: 'X', answered: true, payload: { honeypotResult: { isHoneypot: true }, summary: { risk: 'high' }, simulationResult: { buyTax: 5 } } },
    { symbol: 'Y', answered: true, payload: {} },
    { symbol: 'Z', answered: false, payload: null },
  ],
};
const liq7 = depth.dexLiquidityRiskEvidenceDepth7(liqInput);
const src = Object.fromEntries(liq7.sources.map((s) => [s.source, s]));
check('concentration exact: top-two 1, sum-squares 0.625, half in 1 record',
  src.pairs.concentration.topTwoShareOfMeasured === 1
  && approx(src.pairs.concentration.sumSquaresShare, 0.625)
  && src.pairs.concentration.recordsToHalfMeasured === 1
  && src.pairs.concentration.aboveMedian === 1
  && src.pairs.concentration.atOrBelowMedian === 1
  && src.pools.concentration.sumSquaresShare === 1);
check('liquidity bands sum to positive measured, exact placement',
  src.pairs.bands.under1k === 0 && src.pairs.bands.from1kTo10k === 2
  && src.curve.bands.from1kTo10k === 1
  && liq7.sources.every((s) => s.bands.under1k + s.bands.from1kTo10k
    + s.bands.from10kTo100k + s.bands.from100kTo1m + s.bands.atLeast1m
    === s.positiveMeasured));
check('volume census counted on its own; curve volume NOT_IN_SOURCE_SHAPE nulls',
  src.pairs.volume.state === 'MEASURED_FIELD'
  && src.pairs.volume.positiveMeasured === 4
  && src.pairs.volume.reportedZero === 0
  && src.pairs.volume.missingOrInvalid === 2
  && src.pairs.volume.medianUsd === 255
  && approx(src.pairs.volume.topShareOfMeasured, 6000 / 6520)
  && src.curve.volume.state === 'NOT_IN_SOURCE_SHAPE'
  && src.curve.volume.positiveMeasured === null
  && src.curve.volume.medianUsd === null);
check('safety depth7: risk texts + missing, tax asymmetry, zero taxes',
  liq7.safety.entries === 4 && liq7.safety.answered === 3
  && JSON.stringify(liq7.safety.riskTexts)
    === '[{"risk":"high","records":1},{"risk":"low","records":1}]'
  && liq7.safety.riskMissing === 1
  && liq7.safety.taxAsymmetry.bothMeasured === 1
  && liq7.safety.taxAsymmetry.sellAboveBuy === 1
  && liq7.safety.taxAsymmetry.buyAboveSell === 0
  && liq7.safety.taxAsymmetry.equal === 0
  && liq7.safety.buyTaxZero === 1 && liq7.safety.sellTaxZero === 0
  && !JSON.stringify(liq7).includes('"SAFE"'));
check('absent input NOT_SUPPLIED nulls; supplied-null no-measured, no concentration',
  (() => {
    const none = depth.dexLiquidityRiskEvidenceDepth7();
    const nul = depth.dexLiquidityRiskEvidenceDepth7({ pairs: null });
    return none.sources.every((s) => s.state === 'NOT_SUPPLIED'
        && s.recordsSeen === null && s.volume.state === 'NOT_SUPPLIED')
      && none.safety.state === 'NOT_SUPPLIED' && none.safety.entries === null
      && nul.sources[0].state === 'NO_MEASURED_RECORDS'
      && nul.sources[0].concentration.topTwoShareOfMeasured === null
      && nul.sources[0].concentration.recordsToHalfMeasured === null
      && depth.dexLiquidityRiskEvidenceDepth7Violations().length === 0;
  })());
check('liquidity depth7 violations empty honest; tamper caught',
  depth.dexLiquidityRiskEvidenceDepth7Violations(liqInput).length === 0
  && depth.dexLiquidityRiskEvidenceDepth7Violations(liqInput,
      { ...liq7, canExecute: true })
    .includes('liquidity-risk-depth7-execution-surface')
  && depth.dexLiquidityRiskEvidenceDepth7Violations(liqInput,
      { ...liq7, sourcesMeasured: 0 })
    .includes('liquidity-depth7-source-count-drift'));

/* ---- combined packet ---- */
const packet = packetMod.dexIntelDepth7Packet({ ladder: obs, liquidityRisk: liqInput });
check('packet execution wall + workers 0 + no violations',
  packet.execution === 'DISABLED' && packet.canExecute === false
  && packet.signing === 'DISABLED' && packet.broadcast === 'DISABLED'
  && packet.workers === 0 && packet.violations.length === 0);
check('DEX58 re-derived 53+2+3+0=58 preserved (gated+noFeed=3)',
  packet.dex58.derivationPreserved === true
  && packet.dex58.derived.liveLeg === 53
  && packet.dex58.derived.structured === 2
  && packet.dex58.derived.gatedOrNoFeed === 3
  && packet.dex58.derived.gated + packet.dex58.derived.noFeed === 3
  && packet.dex58.derived.noLiveLeg === 0
  && packet.dex58.derived.total === 58
  && packet.dex58.derived.liveLeg + packet.dex58.derived.structured
    + packet.dex58.derived.gatedOrNoFeed + packet.dex58.derived.noLiveLeg === 58);
check('parked seats flagged only: flipsApplied 0, rulings owed, no flip',
  packet.parkedFlips.flipsApplied === 0
  && JSON.stringify(packet.parkedFlips.rows.map((r) => r.workspaceId))
    === '["ai-compute","modular","cex-intelligence"]'
  && packet.parkedFlips.rows.every((r) => r.flipState === 'PARKED_NO_FLIP'
    && r.canExecute === false && /Daniel ruling owed/.test(r.rulingOwed)));
check('canExecute proofs enumerated: 14 surfaces all DISABLED/false',
  packet.canExecuteProofs.length === 14
  && packet.canExecuteProofs.every((pr) => pr.execution === 'DISABLED'
    && pr.canExecute === false)
  && packet.canExecuteProofs.some((pr) => pr.surface === 'quote-evidence-depth7')
  && packet.canExecuteProofs.some((pr) => pr.surface === 'liquidity-risk-depth7')
  && packet.canExecuteProofs.filter(
    (pr) => pr.surface.startsWith('parked-seat:')).length === 3
  && wallet.CAN_EXECUTE === false && wallet.EXECUTE_STATE === 'DISABLED'
  && M.INTEL_CAN_EXECUTE === false);
check('bare packet: inputs NOT supplied states, 9 proofs, still 58 + clean',
  (() => {
    const bare = packetMod.dexIntelDepth7Packet();
    return bare.quoteEvidence7 === null
      && bare.quoteEvidenceState === 'NO_LADDER_SUPPLIED'
      && bare.liquidityRisk7 === null
      && bare.liquidityRiskState === 'NO_INPUT_SUPPLIED'
      && bare.canExecuteProofs.length === 9
      && bare.dex58.derivationPreserved === true
      && bare.violations.length === 0;
  })());

/* ---- Intelligence Fabric depth-7 ---- */
const opps = M.intelOpportunities();
const ia = A.intelEvidenceAudit();
const KEYS = ['profitability', 'reliability', 'risk', 'effort', 'hardware'];
check('intel audit INTACT with depth-7, live NOT_CONNECTED everywhere',
  ia.integrity === 'INTACT' && ia.violations.length === 0
  && ia.canExecute === false && ia.workers === 0
  && ia.total === opps.length
  && ia.seams.liveNotConnected === ia.total
  && ia.seams.liveClaimedConnected === 0
  && packet.intel.total === ia.total
  && packet.intel.liveNotConnected === ia.total);
check('blocked + non-measured histograms exact vs fabric',
  (() => {
    const bh = [0, 0, 0, 0, 0, 0];
    const nh = [0, 0, 0, 0, 0, 0];
    for (const o of opps) {
      bh[KEYS.filter((k) => o.components[k].state === 'BLOCKED').length] += 1;
      nh[KEYS.filter((k) => ['UNKNOWN', 'BLOCKED']
        .includes(o.components[k].state)).length] += 1;
    }
    return JSON.stringify(ia.blockedHistogram) === JSON.stringify(bh)
      && JSON.stringify(ia.nonMeasuredHistogram) === JSON.stringify(nh)
      && bh.reduce((a, c) => a + c, 0) === ia.total
      && nh[0] === ia.gapProfile.fullyMeasured
      && bh[0] === ia.total - ia.gapProfile.anyBlocked;
  })());
check('co-BLOCKED pairs exact (10), bounded by marginals',
  ia.coBlocked.length === 10
  && ia.coBlocked.every(({ pair, bothBlocked }) => {
    const [a, b] = pair.split('+');
    return bothBlocked === opps.filter((o) =>
      o.components[a].state === 'BLOCKED'
      && o.components[b].state === 'BLOCKED').length
      && bothBlocked <= Math.min(
        ia.components[a].blocked, ia.components[b].blocked);
  }));
check('truth x lane exact; DEX lane sums to the DEX58 total',
  ia.truthByLane.reduce((acc, r) => acc + r.records, 0) === ia.total
  && ia.truthByLane.every(({ lane: l, truth, records }) =>
    records === opps.filter((o) => o.lane === l && o.truth === truth).length)
  && ia.truthByLane.filter((r) => r.lane === 'DEX')
    .reduce((acc, r) => acc + r.records, 0) === 58);
check('tribe x lane census: 24 measured rows, sums to total, assigns nobody',
  ia.tribeByLane.length === 24
  && ia.tribeByLane.reduce((acc, r) => acc + r.proposals, 0) === ia.total
  && ia.tribeByLane.every(({ tribe, lane: l, proposals }) =>
    proposals === opps.filter((o) => o.lane === l
      && o.assignmentProposal.tribe === tribe).length)
  && ia.proposals.proposedNotAssigned === ia.total);
check('tuple group-size shape exact vs fabric tuples',
  (() => {
    const counts = new Map();
    for (const o of opps) {
      const t = KEYS.map((k) => o.components[k].state).join('|');
      counts.set(t, (counts.get(t) ?? 0) + 1);
    }
    const gh = new Map();
    for (const v of counts.values()) gh.set(v, (gh.get(v) ?? 0) + 1);
    return ia.tupleGroupSizes.length === gh.size
      && ia.tupleGroupSizes.every(({ groupSize, distinctTuples, records }) =>
        gh.get(groupSize) === distinctTuples
        && records === groupSize * distinctTuples)
      && ia.tupleGroupSizes.reduce((acc, r) => acc + r.records, 0) === ia.total
      && ia.tupleGroupSizes.reduce((acc, r) => acc + r.distinctTuples, 0)
        === ia.stateTuples.distinct;
  })());
check('evidence-length median/total exact; denied extras measured (none extra)',
  KEYS.every((k) => {
    const lens = opps.map((o) => o.components[k].evidence.trim().length)
      .sort((a, b) => a - b);
    const mid = Math.floor(lens.length / 2);
    const median = lens.length % 2 ? lens[mid] : (lens[mid - 1] + lens[mid]) / 2;
    const shape = ia.evidenceLengthShape[k];
    return shape.records === ia.total && shape.medianChars === median
      && shape.totalChars === lens.reduce((a, c) => a + c, 0);
  })
  && Array.isArray(ia.deniedExtraActions)
  && ia.deniedExtraActions.every(({ action, records }) =>
    records === opps.filter((o) =>
      o.assignmentProposal.denied.includes(action)).length
    && !['execute', 'sign', 'sign-up', 'wallet-connect',
      'credential-handling'].includes(action)));
check('depth-7 tamper still detected (live seam claim, score field)',
  A.intelEvidenceAudit(opps.map((o, i) => (i === 0
    ? { ...o, seams: { recorded: 'RECORDED', live: 'CONNECTED' } } : o)))
    .violations.some((v) => v.startsWith('seam-live-claimed'))
  && A.intelEvidenceAudit(opps.map((o, i) => (i === 0 ? { ...o, score: 1 } : o)))
    .violations.some((v) => v.startsWith('single-score-field')));

const srcs = [
  'packages/knowledge-data/src/live-data-dexdepth.ts',
  'packages/knowledge-data/src/intel-fabric-audit.ts',
  'src/dex-intel-depth7.ts',
].map((f) => readFileSync(f, 'utf8')).join('\n');
check('source scan: no eth_send/sign call, no canExecute:true, no return field',
  !/eth_sendTransaction\s*\(|eth_sign\w*\s*\(|personal_sign\s*\(|sendTransaction\s*\(/.test(srcs)
  && !/canExecute:\s*true/.test(srcs)
  && !/\bapy\s*[:=]/i.test(srcs)
  && !/expectedReturn|annualYield|profitBps|returnBps|yieldBps/.test(srcs));

report();
