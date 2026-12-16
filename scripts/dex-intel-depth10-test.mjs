/* Wave18 DEX-INTEL DEPTH10 — cell coverage, sign flips,
 * dispersion trend, liquidity concentration flags over the
 * depth-8 packet. Observation only: execution DISABLED,
 * canExecute false (enumerated proofs), parked seats flagged
 * only (zero flips), DEX58 53+2+3+0=58 re-derived, depth-9
 * recorded not-in-base. Run: node scripts/dex-intel-depth10-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const depth = await loadBundled('src/live-data-dexdepth.ts', 'dexdepth-w18d10');
const M = await loadBundled('src/dex-intel-depth10.ts', 'dex-intel-d10');
const { check, report } = makeChecks('DEX+intel depth10 (Wave18)');

const lane = (raw) => ({ priceRoute: { destAmount: String(raw) } });
const ladder = depth.quoteLadderObservation([
  { sizeUsd: 10, payloads: [lane('4000000000000000'), lane('4000000000000000'), lane('3800000000000000'), lane('4000000000000000'), null] },
  { sizeUsd: 25, payloads: [lane('9900000000000000'), lane('9900000000000000'), lane('9600000000000000'), lane('10000000000000000'), null] },
  { sizeUsd: 100, payloads: [lane('39000000000000000'), lane('41000000000000000'), lane('39200000000000000'), null, null] },
  { sizeUsd: 200, payloads: [lane('77000000000000000'), null, null, null, null] },
]);
const liquidityRisk = {
  pairs: [
    { liquidity: { usd: 900000 } }, { liquidity: { usd: 50000 } },
    { liquidity: { usd: 50000 } },
  ],
  pools: { data: [] },
};
const p = M.dexIntelDepth10Packet({ ladder, liquidityRisk });

check('execution wall DISABLED/false/signing+broadcast DISABLED, workers 0',
  p.execution === 'DISABLED' && p.canExecute === false
  && p.observationOnly === true && p.signing === 'DISABLED'
  && p.broadcast === 'DISABLED' && p.workers === 0);
check('depth9 honestly recorded not in base a237276, recheck at integration',
  p.depth9State === 'NOT_IN_BASE_A237276_RECHECK_AT_INTEGRATION'
  && p.note.includes('depth-9 recorded as not in base a237276'));
check('DEX58 derivation preserved 53+2+3+0, parked flips flagged only, 0 applied',
  p.depth8.depth7.dex58.derivationPreserved === true
  && p.parkedFlipsFlagged.flipsApplied === 0
  && p.parkedFlipsFlagged.flagged === p.depth8.depth7.parkedFlips.rows.length
  && p.parkedFlipsFlagged.rulingOwed.length === p.parkedFlipsFlagged.flagged);
check('cell coverage partition: measured + NO_DATA = total, never-measured lanes named',
  p.quote10.cellsMeasured + p.quote10.cellsNoData === p.quote10.cellsTotal
  && p.quote10.cellsTotal === 20
  && p.quote10.lanesNeverMeasured.length >= 1);
check('sign flips bounded by measured signs, total is the lane sum',
  p.quote10.signFlipsByLane.every((l) => l.flips <= Math.max(0, l.measuredSigns - 1))
  && p.quote10.totalSignFlips
    === p.quote10.signFlipsByLane.reduce((n, l) => n + l.flips, 0));
check('dispersion trend measured over >=2 measurable sizes, delta arithmetic exact',
  p.quote10.dispersionTrend.state === 'MEASURED'
  && p.quote10.dispersionTrend.measurableSizes.length >= 2
  && Math.abs(p.quote10.dispersionTrend.deltaIqrBps
    - (p.quote10.dispersionTrend.lastIqrBps - p.quote10.dispersionTrend.firstIqrBps)) < 1e-9);
check('liquidity flags: concentrated pairs flagged, empty pools supplied-unmeasured, curve not supplied',
  p.liquidity10.concentratedSources.includes('pairs')
  && p.liquidity10.suppliedUnmeasuredSources.includes('pools')
  && p.liquidity10.notSuppliedSources.includes('curve')
  && p.liquidity10.sourcesMeasured <= p.liquidity10.sourcesSupplied);
check('absent inputs read NO_LADDER/NO_INPUT, never zero-filled evidence',
  (() => { const empty = M.dexIntelDepth10Packet();
    return empty.quote10 === null && empty.liquidity10 === null
      && empty.quoteEvidenceState === 'NO_LADDER_SUPPLIED'
      && empty.liquidityRiskState === 'NO_INPUT_SUPPLIED'
      && empty.violations.length === 0; })());
check('single-size ladder trend UNMEASURABLE with nulls, never 0 delta',
  (() => { const one = depth.quoteLadderObservation([
      { sizeUsd: 10, payloads: [lane('4000000000000000'), lane('3800000000000000'), null, null, null] }]);
    const q = M.dexIntelDepth10Packet({ ladder: one }).quote10;
    return q.dispersionTrend.state === 'UNMEASURABLE_LT2_MEASURABLE_SIZES'
      && q.dispersionTrend.deltaIqrBps === null
      && q.dispersionTrend.firstIqrBps === null; })());
check('violations empty honest; tampered packet caught',
  M.dexIntelDepth10Violations({ ladder, liquidityRisk }).length === 0
  && M.dexIntelDepth10Violations({ ladder, liquidityRisk },
    { ...p, canExecute: true }).includes('depth10-execution-surface')
  && M.dexIntelDepth10Violations({ ladder, liquidityRisk },
    { ...p, parkedFlipsFlagged: { ...p.parkedFlipsFlagged, flipsApplied: 1 } })
    .includes('depth10-flips-applied'));
check('canExecute proofs enumerated, every surface DISABLED/false',
  p.canExecuteProofs.length > p.depth8.canExecuteProofs.length
  && p.canExecuteProofs.every((x) => x.execution === 'DISABLED' && x.canExecute === false));
check('no claim text in depth10 surface; source fetches/connects/spawns nothing',
  !/guaranteed|expected return|best pool|best lane/i.test(
    JSON.stringify({ q: p.quote10, l: p.liquidity10, note: p.note }))
  && !/fetch\(|WebSocket|new Worker/.test(
    readFileSync('src/dex-intel-depth10.ts', 'utf8')));
report();
