/* Wave14 DEX-INTEL DEPTH9 — quote tail/trimmed-mean contrast +
 * per-lane deviation spread/sign flips, liquidity mean/median
 * + Gini concentration, combined packet over depth-8.
 * Observation/quote evidence only: execution DISABLED,
 * canExecute false (enumerated proofs), parked seats flagged
 * only (zero flips), DEX58 53+2+3+0=58 re-derived, no numeric
 * returns/recommendation text.
 * Run: node scripts/dex-intel-depth9-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const depth = await loadBundled('src/live-data-dexdepth.ts', 'dexdepth-w14d9');
const packetMod = await loadBundled('src/dex-intel-depth9.ts', 'dex-intel-d9');
const { check, report } = makeChecks('DEX+intel depth9 (Wave14 DEX-INTEL DEPTH9)');
const approx = (a, b, eps = 1e-6) => a !== null && Math.abs(a - b) < eps;

const lane = (raw) => ({ priceRoute: { destAmount: String(raw) } });
const obs = depth.quoteLadderObservation([
  { sizeUsd: 10, payloads: [lane('4000000000000000'), lane('4000000000000000'), lane('3800000000000000'), lane('4000000000000000'), null] },
  { sizeUsd: 25, payloads: [lane('9900000000000000'), lane('9900000000000000'), lane('9600000000000000'), lane('10000000000000000'), null] },
  { sizeUsd: 100, payloads: [lane('39000000000000000'), lane('41000000000000000'), lane('39200000000000000'), null, null] },
  { sizeUsd: 200, payloads: [lane('77000000000000000'), null, null, null, null] },
]);
const d9 = depth.dexQuoteEvidenceDepth9(obs);
const s10 = d9.sizes.find((s) => s.sizeUsd === 10);
const s100 = d9.sizes.find((s) => s.sizeUsd === 100);
const s200 = d9.sizes.find((s) => s.sizeUsd === 200);
const byLane = Object.fromEntries(d9.lanes.map((l) => [l.lane, l]));

check('depth9 quote execution wall DISABLED/false/signing+broadcast DISABLED',
  d9.execution === 'DISABLED' && d9.canExecute === false
  && d9.observationOnly === true && d9.signing === 'DISABLED'
  && d9.broadcast === 'DISABLED');
check('tails exact at $10: p10 0.00038 p90 0.0004, spread=range 500bps, trimmed=median, mean -125bps',
  s10.tails.state === 'MEASURABLE'
  && approx(s10.tails.p10OutPerUsd, 0.00038)
  && approx(s10.tails.p90OutPerUsd, 0.0004)
  && approx(s10.tails.tailSpreadBpsOfMedian, 500)
  && approx(s10.tails.rangeBpsOfMedian, 500)
  && approx(s10.tails.trimmedMeanOutPerUsd, 0.0004)
  && approx(s10.tails.trimmedMeanVsMedianBps, 0)
  && approx(s10.tails.meanVsMedianBps, -125));
check('trimmed mean needs >=4: $100 (3 measured) null trimmed, tails still measurable',
  s100.measuredLanes === 3 && s100.tails.state === 'MEASURABLE'
  && s100.tails.trimmedMeanOutPerUsd === null
  && s100.tails.trimmedMeanVsMedianBps === null
  && approx(s100.tails.tailSpreadBpsOfMedian, 510.204, 0.01)
  && approx(s100.tails.meanVsMedianBps, 136.05, 0.01));
check('single-lane size UNMEASURABLE: tail nulls never 0, listed unmeasurable',
  s200.tails.state === 'UNMEASURABLE_LT2_MEASURED'
  && s200.tails.tailSpreadBpsOfMedian === null
  && s200.tails.rangeBpsOfMedian === null
  && s200.tails.p10OutPerUsd === null
  && JSON.stringify(d9.unmeasurableSizes) === '[200]'
  && JSON.stringify(d9.measurableSizes) === '[10,25,100]');
check('lane deviation exact: CoW mean -267.68bps measured3, OpenOcean all NO_DATA nulls',
  byLane['CoW Swap'].measuredSizes === 3
  && approx(byLane['CoW Swap'].meanDeviationBps, -267.677, 0.01)
  && approx(byLane['CoW Swap'].maxAbsDeviationBps, 500)
  && byLane['CoW Swap'].signFlips === 0
  && byLane.OpenOcean.measuredSizes === 0
  && byLane.OpenOcean.meanDeviationBps === null
  && byLane.OpenOcean.stdevDeviationBps === null
  && byLane.OpenOcean.maxAbsDeviationBps === null);
check('sign flip counted only on consecutive non-flat sign change',
  (() => {
    const flipObs = depth.quoteLadderObservation([
      { sizeUsd: 10, payloads: [lane('5000000000000000'), lane('4000000000000000'), lane('4000000000000000'), null, null] },
      { sizeUsd: 25, payloads: [lane('8750000000000000'), lane('10000000000000000'), lane('10000000000000000'), null, null] },
    ]);
    const f = depth.dexQuoteEvidenceDepth9(flipObs);
    const p = f.lanes.find((l) => l.lane === 'Paraswap');
    return p.signFlips === 1 && p.measuredSizes === 2
      && depth.dexQuoteEvidenceDepth9Violations(flipObs).length === 0;
  })());
check('depth9 quote violations empty honest; tamper caught',
  depth.dexQuoteEvidenceDepth9Violations(obs).length === 0
  && depth.dexQuoteEvidenceDepth9Violations(obs, { ...d9, canExecute: true })
    .includes('depth9-execution-surface')
  && depth.dexQuoteEvidenceDepth9Violations(obs,
      { ...d9, measurableSizes: [] }).includes('depth9-measurable-drift'));

/* ---- liquidity depth-9 ---- */
const liqInput = {
  pairs: [
    { liquidity: { usd: 1000 }, volume: { h24: 500 } },
    { liquidity: { usd: 3000 }, volume: { h24: 6000 } },
    { liquidity: { usd: 0 }, volume: { h24: 10 } },
    { liquidity: { usd: null }, volume: { h24: 10 } },
  ],
  pools: { data: [
    { attributes: { reserve_in_usd: '2000', volume_usd: { h24: 2000 } } },
    { attributes: { reserve_in_usd: null } },
  ] },
  curve: { data: { poolData: [{ usdTotal: 5000 }, { usdTotal: 'bad' }] } },
};
const liq9 = depth.dexLiquidityRiskEvidenceDepth9(liqInput);
const src = Object.fromEntries(liq9.sources.map((s) => [s.source, s]));
check('liquidity contrast exact: pairs median=mean 2000 ratio 1, bottom-half 0.25, gini 0.25',
  src.pairs.state === 'MEASURED' && src.pairs.medianUsd === 2000
  && src.pairs.meanUsd === 2000
  && approx(src.pairs.medianToMeanRatio, 1)
  && approx(src.pairs.bottomHalfShareOfMeasured, 0.25)
  && approx(src.pairs.giniCoefficient, 0.25)
  && src.pairs.recordsToHalfMeasured === 1
  && approx(src.pairs.largestToMedianMultiple, 1.5));
check('single-record sources: gini/bottom-half null (no concentration), ratio 1',
  src.pools.medianUsd === 2000 && src.pools.giniCoefficient === null
  && src.pools.bottomHalfShareOfMeasured === null
  && approx(src.pools.medianToMeanRatio, 1)
  && src.curve.medianUsd === 5000
  && liq9.sourcesSupplied === 3 && liq9.sourcesMeasured === 3
  && liq9.execution === 'DISABLED' && liq9.canExecute === false);
check('absent input NOT_SUPPLIED with nulls, never zero; empty supplied distinct',
  (() => {
    const none = depth.dexLiquidityRiskEvidenceDepth9({});
    const empty = depth.dexLiquidityRiskEvidenceDepth9({ pairs: [] });
    return none.sources.every((s) => s.state === 'NOT_SUPPLIED'
        && s.recordsSeen === null && s.medianUsd === null
        && s.meanUsd === null && s.giniCoefficient === null)
      && none.sourcesSupplied === 0 && none.sourcesMeasured === 0
      && empty.sources[0].state === 'NO_MEASURED_RECORDS'
      && empty.sources[0].recordsSeen === 0
      && empty.sources[0].medianUsd === null;
  })());
check('skew shape exact: [100,100,100,5000] gini 0.6934, bottom-half 0.0377, largest 50x median',
  (() => {
    const skewedInput = {
      pairs: [100, 100, 100, 5000].map((usd) => ({ liquidity: { usd } })),
    };
    const p = depth.dexLiquidityRiskEvidenceDepth9(skewedInput).sources[0];
    return p.medianUsd === 100 && p.meanUsd === 1325
      && approx(p.giniCoefficient, 0.6934, 0.0001)
      && approx(p.bottomHalfShareOfMeasured, 200 / 5300)
      && approx(p.largestToMedianMultiple, 50)
      && depth.dexLiquidityRiskEvidenceDepth9Violations(skewedInput).length === 0;
  })());
check('depth9 liquidity violations empty honest; tamper caught',
  depth.dexLiquidityRiskEvidenceDepth9Violations(liqInput).length === 0
  && depth.dexLiquidityRiskEvidenceDepth9Violations(liqInput,
      { ...liq9, canExecute: true })
    .includes('liquidity-risk-depth9-execution-surface'));

/* ---- combined packet ---- */
const packet = packetMod.dexIntelDepth9Packet({ ladder: obs, liquidityRisk: liqInput });
check('packet: DEX58 53+2+3+0 re-derived preserved, parked flips flagged only (0 applied)',
  packet.depth8.depth7.dex58.derivationPreserved === true
  && packet.depth8.depth7.dex58.derived.liveLeg === 53
  && packet.depth8.depth7.dex58.derived.structured === 2
  && packet.depth8.depth7.dex58.derived.gatedOrNoFeed === 3
  && packet.depth8.depth7.dex58.derived.noLiveLeg === 0
  && packet.depth8.depth7.dex58.derived.total === 58
  && packet.depth8.depth7.parkedFlips.flipsApplied === 0
  && packet.depth8.depth7.parkedFlips.rows.length === 3
  && packet.depth8.depth7.parkedFlips.rows.every((r) =>
    r.flipState === 'PARKED_NO_FLIP' && r.canExecute === false && r.rulingOwed));
check('packet: depth9 evidence measured from supplied inputs, violations empty',
  packet.quoteEvidenceState === 'MEASURED_FROM_SUPPLIED_LADDER'
  && packet.liquidityRiskState === 'MEASURED_FROM_SUPPLIED_INPUT'
  && packet.quoteEvidence9 !== null && packet.liquidityRisk9 !== null
  && packet.violations.length === 0);
check('packet: absent inputs read NO_LADDER/NO_INPUT, never zero evidence',
  (() => {
    const bare = packetMod.dexIntelDepth9Packet();
    return bare.quoteEvidence9 === null && bare.liquidityRisk9 === null
      && bare.quoteEvidenceState === 'NO_LADDER_SUPPLIED'
      && bare.liquidityRiskState === 'NO_INPUT_SUPPLIED'
      && bare.violations.length === 0;
  })());
check('packet: every canExecute proof DISABLED/false, depth9 surfaces enumerated',
  packet.canExecuteProofs.length > packet.depth8.canExecuteProofs.length
  && packet.canExecuteProofs.every((p) =>
    p.execution === 'DISABLED' && p.canExecute === false)
  && packet.canExecuteProofs.some((p) => p.surface === 'quote-evidence-depth9')
  && packet.canExecuteProofs.some((p) => p.surface === 'liquidity-risk-depth9')
  && packet.execution === 'DISABLED' && packet.canExecute === false
  && packet.signing === 'DISABLED' && packet.broadcast === 'DISABLED'
  && packet.workers === 0);
check('no returns/recommendation claim text in packet or depth9 modules',
  !/guaranteed|win ?rate|expected return|recommended lane|best lane|best pool|apy/i
    .test(JSON.stringify(packet))
  && !/canExecute:\s*true|execution:\s*'ENABLED'/.test(
    readFileSync('src/dex-intel-depth9.ts', 'utf8')));
check('doc states flag-only flips, 53+2+3+0, execution DISABLED',
  readFileSync('docs/WAVE14-DEX-INTEL-DEPTH9-2026-12-16.md', 'utf8')
    .includes('flips are flagged only')
  && readFileSync('docs/WAVE14-DEX-INTEL-DEPTH9-2026-12-16.md', 'utf8')
    .includes('53+2+3+0')
  && readFileSync('docs/WAVE14-DEX-INTEL-DEPTH9-2026-12-16.md', 'utf8')
    .includes('DISABLED'));

report();
