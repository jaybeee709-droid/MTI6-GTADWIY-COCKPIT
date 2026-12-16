/* Wave5 DEX-INTEL6 — DEX quote/liquidity/risk depth-6 +
 * Intelligence Fabric depth-6 + combined packet checker.
 * Observation/quote evidence only: execution DISABLED,
 * canExecute false (enumerated proofs), parked seats flagged
 * only (zero flips), DEX58 53+2+3+0=58 re-derived, no
 * returns/recommendation text. Run:
 * node scripts/dex-intel-depth6-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const depth = await loadBundled('src/live-data-dexdepth.ts', 'dexdepth-w5d6');
const packetMod = await loadBundled('src/dex-intel-depth6.ts', 'dex-intel-d6');
const A = await loadBundled('packages/knowledge-data/src/intel-fabric-audit.ts', 'intel-audit-w5d6');
const M = await loadBundled('packages/knowledge-data/src/intel-fabric.ts', 'intel-fabric-w5d6');
const wallet = await loadBundled('src/wallet-pipeline.ts', 'wallet-pipeline-w5d6');
const { check, report } = makeChecks('DEX+intel depth6 (Wave5 DEX-INTEL6)');

const lane = (raw) => ({ priceRoute: { destAmount: String(raw) } });
const obs = depth.quoteLadderObservation([
  { sizeUsd: 10, payloads: [lane('4000000000000000'), lane('4000000000000000'), lane('3800000000000000'), lane('4000000000000000'), null] },
  { sizeUsd: 25, payloads: [lane('9900000000000000'), lane('9900000000000000'), lane('9600000000000000'), lane('10000000000000000'), null] },
  { sizeUsd: 100, payloads: [lane('39000000000000000'), lane('41000000000000000'), lane('39200000000000000'), null, null] },
  { sizeUsd: 200, payloads: [lane('77000000000000000'), null, null, null, null] },
]);
const d6 = depth.dexQuoteEvidenceDepth6(obs);
const size10 = d6.sizes.find((s) => s.sizeUsd === 10);
const size200 = d6.sizes.find((s) => s.sizeUsd === 200);
const byLane = Object.fromEntries(d6.lanes.map((l) => [l.lane, l]));

check('depth6 quote execution wall DISABLED/false/signing+broadcast DISABLED',
  d6.execution === 'DISABLED' && d6.canExecute === false
  && d6.observationOnly === true && d6.signing === 'DISABLED'
  && d6.broadcast === 'DISABLED');
check('MAD + sign shape exact at $10 (devs 0,0,-500,0 bps)',
  size10.madBps === 0 && size10.aboveMedian === 0
  && size10.belowMedian === 1 && size10.atMedian === 3
  && size10.aboveMedian + size10.belowMedian + size10.atMedian
    === size10.measuredLanes);
check('leave-one-out measurable >=3, stable cluster shift 0, not fragile',
  size10.leaveOneOut.state === 'MEASURABLE'
  && size10.leaveOneOut.maxMedianShiftBps === 0
  && !d6.fragileMedianSizes.includes(10));
check('single-lane size: MAD null and LOO UNMEASURABLE null, never 0',
  size200.madBps === null
  && size200.leaveOneOut.state === 'UNMEASURABLE_LT3_MEASURED'
  && size200.leaveOneOut.maxMedianShiftBps === null
  && size200.leaveOneOut.mostSensitiveLane === null);
check('fragile few-lane median flagged with most-sensitive lane named',
  (() => {
    const fragile = depth.quoteLadderObservation([
      { sizeUsd: 10, payloads: [lane('1000000000000000'), lane('2000000000000000'), lane('100000000000000000'), null, null] },
    ]);
    const f = depth.dexQuoteEvidenceDepth6(fragile);
    return f.sizes[0].leaveOneOut.maxMedianShiftBps > 100
      && f.sizes[0].leaveOneOut.mostSensitiveLane === 'Paraswap'
      && JSON.stringify(f.fragileMedianSizes) === '[10]'
      && depth.dexQuoteEvidenceDepth6Violations(fragile).length === 0;
  })());
check('divergent persistence: CoW some, OpenOcean unmeasured, none every-measured',
  byLane['CoW Swap'].persistence === 'DIVERGENT_SOME_MEASURED'
  && JSON.stringify(byLane['CoW Swap'].divergentSizes) === '[10,25]'
  && byLane.OpenOcean.persistence === 'UNMEASURED_NO_SIZES'
  && byLane.OpenOcean.measuredSizes.length === 0
  && d6.persistentDivergentLanes.length === 0);
check('median cross-size steps all DEGRADED with measured changeBps',
  d6.medianSteps.length === 3
  && d6.medianSteps.every((s) => s.kind === 'DEGRADED' && s.changeBps < 0));
check('depth6 quote violations empty honest; tamper caught',
  depth.dexQuoteEvidenceDepth6Violations(obs).length === 0
  && depth.dexQuoteEvidenceDepth6Violations(obs, { ...d6, canExecute: true })
    .includes('depth6-execution-surface')
  && depth.dexQuoteEvidenceDepth6Violations(obs, { ...d6, fragileMedianSizes: [10] })
    .includes('depth6-flags-drift'));

/* ---- liquidity / risk census ---- */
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
    { symbol: 'WETH', answered: true, payload: { honeypotResult: { isHoneypot: false }, simulationResult: { buyTax: 0, sellTax: 2 } } },
    { symbol: 'X', answered: true, payload: { honeypotResult: { isHoneypot: true }, simulationResult: { buyTax: 5 } } },
    { symbol: 'Y', answered: true, payload: {} },
    { symbol: 'Z', answered: false, payload: null },
  ],
};
const liq = depth.dexLiquidityRiskEvidenceDepth6(liqInput);
const src = Object.fromEntries(liq.sources.map((s) => [s.source, s]));
check('liquidity census counts dropped records: positive/zero/missing split exact',
  src.pairs.recordsSeen === 6 && src.pairs.positiveMeasured === 2
  && src.pairs.reportedZero === 1 && src.pairs.missingOrInvalid === 3
  && src.pairs.medianUsd === 2000 && src.pairs.minUsd === 1000
  && src.pairs.maxUsd === 3000 && src.pairs.topShareOfMeasured === 0.75);
check('turnover shape exact; curve turnover NOT_IN_SOURCE_SHAPE null not 0',
  src.pairs.turnoverMeasured === 2 && src.pairs.turnoverAboveOne === 1
  && src.pairs.medianTurnover === 1.25
  && src.pools.turnoverMeasured === 1 && src.pools.medianTurnover === 1
  && src.curve.turnoverState === 'NOT_IN_SOURCE_SHAPE'
  && src.curve.medianTurnover === null && src.curve.turnoverMeasured === null);
check('safety census exact, simulation never a verdict',
  liq.safety.entries === 4 && liq.safety.answered === 3
  && liq.safety.noData === 1 && liq.safety.flagged === 1
  && liq.safety.noFlag === 1 && liq.safety.unknownVerdict === 1
  && liq.safety.buyTaxMeasured === 2 && liq.safety.sellTaxMeasured === 1
  && liq.safety.bothTaxMeasured === 1
  && liq.safety.maxBuyTaxSourceUnits === 5
  && liq.safety.maxAbsTaxDifferenceSourceUnits === 2
  && !JSON.stringify(liq).includes('"SAFE"'));
check('absent input NOT_SUPPLIED null records; supplied-null is no-measured',
  (() => {
    const none = depth.dexLiquidityRiskEvidenceDepth6();
    const nul = depth.dexLiquidityRiskEvidenceDepth6({ pairs: null });
    return none.sources.every((s) => s.state === 'NOT_SUPPLIED'
        && s.recordsSeen === null)
      && none.safety.state === 'NOT_SUPPLIED' && none.safety.entries === null
      && none.sourcesSupplied === 0 && none.sourcesMeasured === 0
      && nul.sources[0].state === 'NO_MEASURED_RECORDS'
      && nul.sources[0].recordsSeen === null && nul.sourcesSupplied === 1
      && depth.dexLiquidityRiskEvidenceDepth6Violations().length === 0;
  })());
check('liquidity/risk violations empty honest; tamper caught',
  depth.dexLiquidityRiskEvidenceDepth6Violations(liqInput).length === 0
  && depth.dexLiquidityRiskEvidenceDepth6Violations(liqInput,
      { ...liq, canExecute: true }).includes('liquidity-risk-execution-surface')
  && depth.dexLiquidityRiskEvidenceDepth6Violations(liqInput,
      { ...liq, sourcesMeasured: 0 }).includes('liquidity-source-count-drift'));

/* ---- combined packet ---- */
const packet = packetMod.dexIntelDepth6Packet({ ladder: obs, liquidityRisk: liqInput });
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
check('canExecute proofs enumerated: 12 surfaces all DISABLED/false',
  packet.canExecuteProofs.length === 12
  && packet.canExecuteProofs.every((pr) => pr.execution === 'DISABLED'
    && pr.canExecute === false)
  && packet.canExecuteProofs.some((pr) => pr.surface === 'quote-evidence-depth6')
  && packet.canExecuteProofs.some((pr) => pr.surface === 'liquidity-risk-depth6')
  && wallet.CAN_EXECUTE === false && wallet.EXECUTE_STATE === 'DISABLED'
  && M.INTEL_CAN_EXECUTE === false);
check('bare packet: inputs NOT supplied states, 9 proofs, still 58 + clean',
  (() => {
    const bare = packetMod.dexIntelDepth6Packet();
    return bare.quoteEvidence6 === null
      && bare.quoteEvidenceState === 'NO_LADDER_SUPPLIED'
      && bare.liquidityRisk === null
      && bare.liquidityRiskState === 'NO_INPUT_SUPPLIED'
      && bare.canExecuteProofs.length === 9
      && bare.dex58.derivationPreserved === true
      && bare.violations.length === 0;
  })());

/* ---- Intelligence Fabric depth-6 ---- */
const opps = M.intelOpportunities();
const ia = A.intelEvidenceAudit();
const KEYS = ['profitability', 'reliability', 'risk', 'effort', 'hardware'];
check('intel audit INTACT with depth-6, live NOT_CONNECTED everywhere',
  ia.integrity === 'INTACT' && ia.violations.length === 0
  && ia.canExecute === false && ia.workers === 0
  && ia.seams.liveNotConnected === ia.total
  && ia.seams.liveClaimedConnected === 0
  && packet.intel.liveNotConnected === ia.total);
check('quad/all-five UNKNOWN exact vs fabric, bounded by triples',
  ia.quadUnknown.length === 5
  && ia.quadUnknown.every(({ quad, allUnknown }) => {
    const keys = quad.split('+');
    return keys.length === 4
      && allUnknown === opps.filter((o) => keys.every(
        (k) => o.components[k].state === 'UNKNOWN')).length
      && allUnknown >= ia.allFiveUnknown;
  })
  && ia.allFiveUnknown === ia.gapProfile.allUnknown);
check('state tuples by lane exact and sum to total',
  ['EARNING', 'DEX'].every((laneName) => {
    const rows = opps.filter((o) => o.lane === laneName);
    const tuples = rows.map((o) => KEYS.map((k) => o.components[k].state).join('|'));
    const counts = new Map();
    for (const t of tuples) counts.set(t, (counts.get(t) ?? 0) + 1);
    const c = ia.stateTuplesByLane[laneName];
    return c.records === rows.length && c.distinct === counts.size
      && c.largestGroup === (counts.size ? Math.max(...counts.values()) : 0)
      && c.sharedRecords === tuples.filter((t) => counts.get(t) > 1).length;
  })
  && ia.stateTuplesByLane.EARNING.records
    + ia.stateTuplesByLane.DEX.records === ia.total);
check('rank runs exact vs ranked order; runs = differing adjacencies + 1',
  (() => {
    const ranked = M.rankIntel(opps);
    const runs = [];
    let prev = null;
    for (const o of ranked) {
      const t = KEYS.map((k) => o.components[k].state).join('|');
      if (t === prev) runs[runs.length - 1] += 1;
      else { runs.push(1); prev = t; }
    }
    return ia.rankRuns.runs === runs.length
      && ia.rankRuns.longestRun === Math.max(...runs)
      && ia.rankRuns.singletonRuns === runs.filter((x) => x === 1).length
      && ia.rankRuns.totalRecords === ia.total
      && ia.rankRuns.runs === ia.rankAdjacency.adjacentPairs
        - ia.rankAdjacency.identicalTuplePairs + 1;
  })());
check('denied-action census exact; every required lock on every record',
  ia.deniedActions.length === 5
  && ia.deniedActions.every(({ action, records }) =>
    records === opps.filter((o) =>
      o.assignmentProposal.denied.includes(action)).length
    && records === ia.total));
check('evidence reuse across components exact vs fabric',
  (() => {
    const byText = new Map();
    let cells = 0;
    for (const o of opps) for (const k of KEYS) {
      const t = o.components[k].evidence.trim();
      if (!t) continue;
      cells += 1;
      if (!byText.has(t)) byText.set(t, new Set());
      byText.get(t).add(k);
    }
    const cross = new Set([...byText.entries()]
      .filter(([, s]) => s.size > 1).map(([t]) => t));
    const r = ia.evidenceReuseAcrossComponents;
    return r.evidenceCells === cells
      && r.distinctTexts === byText.size
      && r.textsInMultipleComponents === cross.size
      && r.cellsUsingCrossComponentText === opps.reduce((acc, o) => acc
        + KEYS.filter((k) => cross.has(o.components[k].evidence.trim())).length, 0);
  })());
check('truth x profitability cross-tab exact, sums to total',
  ia.truthProfitability.reduce((acc, r) => acc + r.records, 0) === ia.total
  && ia.truthProfitability.every(({ truth, profitability, records }) =>
    records === opps.filter((o) => o.truth === truth
      && o.components.profitability.state === profitability).length));
check('depth-6 tamper still detected (live seam claim, score field)',
  A.intelEvidenceAudit(opps.map((o, i) => (i === 0
    ? { ...o, seams: { recorded: 'RECORDED', live: 'CONNECTED' } } : o)))
    .violations.some((v) => v.startsWith('seam-live-claimed'))
  && A.intelEvidenceAudit(opps.map((o, i) => (i === 0 ? { ...o, score: 1 } : o)))
    .violations.some((v) => v.startsWith('single-score-field')));

const srcs = [
  'packages/knowledge-data/src/live-data-dexdepth.ts',
  'packages/knowledge-data/src/intel-fabric-audit.ts',
  'src/dex-intel-depth6.ts',
].map((f) => readFileSync(f, 'utf8')).join('\n');
check('source scan: no eth_send/sign call, no canExecute:true, no return field',
  !/eth_sendTransaction\s*\(|eth_sign\w*\s*\(|personal_sign\s*\(|sendTransaction\s*\(/.test(srcs)
  && !/canExecute:\s*true/.test(srcs)
  && !/\bapy\s*[:=]/i.test(srcs)
  && !/expectedReturn|annualYield|profitBps/.test(srcs));

report();
