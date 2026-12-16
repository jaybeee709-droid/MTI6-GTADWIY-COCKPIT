/* Wave10 DEX-INTEL DEPTH8 — quote IQR/MAD dispersion +
 * sign persistence, liquidity median/top-share concentration,
 * combined packet over depth-7. Observation/quote evidence
 * only: execution DISABLED, canExecute false (enumerated
 * proofs), parked seats flagged only (zero flips), DEX58
 * 53+2+3+0=58 re-derived, no numeric returns/recommendation
 * text. Run: node scripts/dex-intel-depth8-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const depth = await loadBundled('src/live-data-dexdepth.ts', 'dexdepth-w10d8');
const packetMod = await loadBundled('src/dex-intel-depth8.ts', 'dex-intel-d8');
const { check, report } = makeChecks('DEX+intel depth8 (Wave10 DEX-INTEL DEPTH8)');
const approx = (a, b) => a !== null && Math.abs(a - b) < 1e-6;

const lane = (raw) => ({ priceRoute: { destAmount: String(raw) } });
const obs = depth.quoteLadderObservation([
  { sizeUsd: 10, payloads: [lane('4000000000000000'), lane('4000000000000000'), lane('3800000000000000'), lane('4000000000000000'), null] },
  { sizeUsd: 25, payloads: [lane('9900000000000000'), lane('9900000000000000'), lane('9600000000000000'), lane('10000000000000000'), null] },
  { sizeUsd: 100, payloads: [lane('39000000000000000'), lane('41000000000000000'), lane('39200000000000000'), null, null] },
  { sizeUsd: 200, payloads: [lane('77000000000000000'), null, null, null, null] },
]);
const d8 = depth.dexQuoteEvidenceDepth8(obs);
const s10 = d8.sizes.find((s) => s.sizeUsd === 10);
const s200 = d8.sizes.find((s) => s.sizeUsd === 200);
const byLane = Object.fromEntries(d8.lanes.map((l) => [l.lane, l]));

check('depth8 quote execution wall DISABLED/false/signing+broadcast DISABLED',
  d8.execution === 'DISABLED' && d8.canExecute === false
  && d8.observationOnly === true && d8.signing === 'DISABLED'
  && d8.broadcast === 'DISABLED');
check('IQR/MAD exact at $10: q1 0.00039 q3 0.0004, IQR 250bps, MAD 0bps, split 3/1',
  s10.dispersion.state === 'MEASURABLE'
  && approx(s10.dispersion.q1OutPerUsd, 0.00039)
  && approx(s10.dispersion.q3OutPerUsd, 0.0004)
  && approx(s10.dispersion.iqrBpsOfMedian, 250)
  && approx(s10.dispersion.madBpsOfMedian, 0)
  && s10.dispersion.insideIqr === 3 && s10.dispersion.outsideIqr === 1
  && s10.dispersion.insideIqr + s10.dispersion.outsideIqr === s10.measuredLanes);
check('single-lane size UNMEASURABLE: dispersion nulls never 0, listed unmeasurable',
  s200.dispersion.state === 'UNMEASURABLE_LT2_MEASURED'
  && s200.dispersion.iqrBpsOfMedian === null
  && s200.dispersion.madBpsOfMedian === null
  && s200.dispersion.q1OutPerUsd === null
  && JSON.stringify(d8.unmeasurableSizes) === '[200]'
  && JSON.stringify(d8.measurableSizes) === '[10,25,100]');
check('sign persistence exact: CoW below/below/at/NO_DATA run 2, Paraswap at/at/below/at',
  byLane['CoW Swap'].below === 2 && byLane['CoW Swap'].atMedian === 1
  && byLane['CoW Swap'].noData === 1 && byLane['CoW Swap'].above === 0
  && byLane['CoW Swap'].longestSameSignRun === 2
  && byLane.Paraswap.atMedian === 3 && byLane.Paraswap.below === 1
  && byLane.Paraswap.longestSameSignRun === 1
  && byLane.OpenOcean.noData === 4 && byLane.OpenOcean.longestSameSignRun === 0);
check('sign sums = sizes for every lane, run never exceeds measured signs',
  d8.lanes.every((l) => l.above + l.below + l.atMedian + l.noData === l.signs.length
    && l.longestSameSignRun <= l.above + l.below));
check('depth8 quote violations empty honest; tamper caught',
  depth.dexQuoteEvidenceDepth8Violations(obs).length === 0
  && depth.dexQuoteEvidenceDepth8Violations(obs, { ...d8, canExecute: true })
    .includes('depth8-execution-surface')
  && depth.dexQuoteEvidenceDepth8Violations(obs,
      { ...d8, measurableSizes: [] }).includes('depth8-measurable-drift'));

/* ---- liquidity depth-8 ---- */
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
const liq8 = depth.dexLiquidityRiskEvidenceDepth8(liqInput);
const src = Object.fromEntries(liq8.sources.map((s) => [s.source, s]));
check('liquidity concentration exact: pairs median 2000, top1 0.75, top3 1, 3/4 in 1',
  src.pairs.state === 'MEASURED' && src.pairs.medianUsd === 2000
  && approx(src.pairs.topOneShareOfMeasured, 0.75)
  && approx(src.pairs.topThreeShareOfMeasured, 1)
  && src.pairs.recordsToThreeQuartersMeasured === 1
  && src.pairs.atLeastTenTimesMedian === 0);
check('single-record sources: median = record, top shares 1, supplied/measured counts',
  src.pools.medianUsd === 2000 && approx(src.pools.topOneShareOfMeasured, 1)
  && src.curve.medianUsd === 5000
  && liq8.sourcesSupplied === 3 && liq8.sourcesMeasured === 3
  && liq8.execution === 'DISABLED' && liq8.canExecute === false);
check('absent input NOT_SUPPLIED with nulls, never zero; empty supplied distinct',
  (() => {
    const none = depth.dexLiquidityRiskEvidenceDepth8({});
    const empty = depth.dexLiquidityRiskEvidenceDepth8({ pairs: [] });
    return none.sources.every((s) => s.state === 'NOT_SUPPLIED'
        && s.recordsSeen === null && s.medianUsd === null
        && s.topOneShareOfMeasured === null)
      && none.sourcesSupplied === 0 && none.sourcesMeasured === 0
      && empty.sources[0].state === 'NO_MEASURED_RECORDS'
      && empty.sources[0].recordsSeen === 0
      && empty.sources[0].medianUsd === null;
  })());
check('ten-times-median shape counted, not a verdict',
  (() => {
    const skewed = depth.dexLiquidityRiskEvidenceDepth8({
      pairs: [100, 100, 100, 5000].map((usd) => ({ liquidity: { usd } })),
    });
    const p = skewed.sources[0];
    return p.medianUsd === 100 && p.atLeastTenTimesMedian === 1
      && depth.dexLiquidityRiskEvidenceDepth8Violations({
        pairs: [100, 100, 100, 5000].map((usd) => ({ liquidity: { usd } })),
      }).length === 0;
  })());
check('depth8 liquidity violations empty honest; tamper caught',
  depth.dexLiquidityRiskEvidenceDepth8Violations(liqInput).length === 0
  && depth.dexLiquidityRiskEvidenceDepth8Violations(liqInput,
      { ...liq8, canExecute: true })
    .includes('liquidity-risk-depth8-execution-surface'));

/* ---- combined packet ---- */
const packet = packetMod.dexIntelDepth8Packet({ ladder: obs, liquidityRisk: liqInput });
check('packet: DEX58 53+2+3+0 preserved, parked flips flagged only (0 applied)',
  packet.depth7.dex58.derivationPreserved === true
  && packet.depth7.dex58.derived.liveLeg === 53
  && packet.depth7.dex58.derived.structured === 2
  && packet.depth7.dex58.derived.gatedOrNoFeed === 3
  && packet.depth7.dex58.derived.noLiveLeg === 0
  && packet.depth7.dex58.derived.total === 58
  && packet.depth7.parkedFlips.flipsApplied === 0
  && packet.depth7.parkedFlips.rows.length === 3
  && packet.depth7.parkedFlips.rows.every((r) =>
    r.flipState === 'PARKED_NO_FLIP' && r.canExecute === false && r.rulingOwed));
check('packet: depth8 evidence measured from supplied inputs, violations empty',
  packet.quoteEvidenceState === 'MEASURED_FROM_SUPPLIED_LADDER'
  && packet.liquidityRiskState === 'MEASURED_FROM_SUPPLIED_INPUT'
  && packet.quoteEvidence8 !== null && packet.liquidityRisk8 !== null
  && packet.violations.length === 0);
check('packet: absent inputs read NO_LADDER/NO_INPUT, never zero evidence',
  (() => {
    const bare = packetMod.dexIntelDepth8Packet();
    return bare.quoteEvidence8 === null && bare.liquidityRisk8 === null
      && bare.quoteEvidenceState === 'NO_LADDER_SUPPLIED'
      && bare.liquidityRiskState === 'NO_INPUT_SUPPLIED'
      && bare.violations.length === 0;
  })());
check('packet: every canExecute proof DISABLED/false, depth8 surfaces enumerated',
  packet.canExecuteProofs.length > packet.depth7.canExecuteProofs.length
  && packet.canExecuteProofs.every((p) =>
    p.execution === 'DISABLED' && p.canExecute === false)
  && packet.canExecuteProofs.some((p) => p.surface === 'quote-evidence-depth8')
  && packet.canExecuteProofs.some((p) => p.surface === 'liquidity-risk-depth8')
  && packet.execution === 'DISABLED' && packet.canExecute === false
  && packet.signing === 'DISABLED' && packet.broadcast === 'DISABLED'
  && packet.workers === 0);
check('no returns/recommendation claim text in packet or depth8 modules',
  !/guaranteed|win ?rate|expected return|recommended lane|best lane|best pool|apy/i
    .test(JSON.stringify(packet))
  && !/canExecute:\s*true|execution:\s*'ENABLED'/.test(
    readFileSync('src/dex-intel-depth8.ts', 'utf8')));
check('doc states flag-only flips, 53+2+3+0, execution DISABLED',
  readFileSync('docs/WAVE10-DEX-INTEL-DEPTH8-2026-12-15.md', 'utf8')
    .includes('flips are flagged only')
  && readFileSync('docs/WAVE10-DEX-INTEL-DEPTH8-2026-12-15.md', 'utf8')
    .includes('53+2+3+0')
  && readFileSync('docs/WAVE10-DEX-INTEL-DEPTH8-2026-12-15.md', 'utf8')
    .includes('DISABLED'));

report();
