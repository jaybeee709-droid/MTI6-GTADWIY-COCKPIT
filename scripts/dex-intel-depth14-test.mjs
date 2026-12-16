/* Wave49 DEX depth14 over depth12; depth13 assumed Wave42.
 * Observation only: execution DISABLED, flips flag-only. */
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const depth = await loadBundled('src/live-data-dexdepth.ts', 'dexdepth-w49d14');
const M = await loadBundled('src/dex-intel-depth14.ts', 'dex-intel-d14');
const { check, report } = makeChecks('DEX depth14 (Wave49)');
const lane = (raw) => ({ priceRoute: { destAmount: String(raw) } });
const ladder = depth.quoteLadderObservation([
  { sizeUsd: 10, payloads: [lane('4000000000000000'), lane('4000000000000000'), lane('3800000000000000'), lane('4000000000000000'), null] },
  { sizeUsd: 25, payloads: [lane('9900000000000000'), lane('9900000000000000'), lane('9600000000000000'), lane('10000000000000000'), null] },
  { sizeUsd: 100, payloads: [lane('39000000000000000'), lane('41000000000000000'), lane('39200000000000000'), null, null] },
  { sizeUsd: 200, payloads: [lane('77000000000000000'), null, null, null, null] },
]);
const liquidityRisk = { pairs: [{ liquidity: { usd: 900000 } }, { liquidity: { usd: 50000 } }, { liquidity: { usd: 50000 } }], pools: { data: [] } };
const p = M.dexIntelDepth14Packet({ ladder, liquidityRisk });
check('execution wall DISABLED/false/signing+broadcast DISABLED, workers 0',
  p.execution === 'DISABLED' && p.canExecute === false && p.observationOnly === true
  && p.signing === 'DISABLED' && p.broadcast === 'DISABLED' && p.workers === 0);
check('depth13 honestly recorded assumed Wave42 parallel, recheck at integration',
  p.depth13State === 'NOT_IN_BASE_3F35E5F_ASSUMED_WAVE42_PARALLEL_RECHECK_AT_INTEGRATION'
  && p.note.includes('assumed Wave42 parallel pick'));
check('depth12 carried whole, parked flips flagged only, 0 applied',
  p.depth12.execution === 'DISABLED' && p.parkedFlipsFlagged.flipsApplied === 0
  && p.parkedFlipsFlagged.flagged === p.depth12.parkedFlipsFlagged.flagged);
check('quote14 partition agrees with depth12 universe, direction carried',
  p.quote14.partitionAgrees === true
  && p.quote14.lanesTotal === p.quote14.lanesEvery + p.quote14.lanesNone + p.quote14.lanesPartial
  && p.quote14.dispersionDirection === p.depth12.quote12.dispersionDirection);
check('coverage band consistent with depth12 ratio, never a score',
  (() => { const r = p.depth12.quote12.cellCoverageRatio;
    const band = r === null ? 'UNMEASURABLE' : r === 1 ? 'FULL' : r >= 0.75 ? 'HIGH' : r >= 0.4 ? 'PARTIAL' : r > 0 ? 'SPARSE' : 'NONE_MEASURED';
    return p.quote14.coverageBand === band; })());
check('liquidity14 share derived or null, partition exact carried',
  p.liquidity14.partitionExact === p.depth12.liquidity12.partitionExact
  && (p.liquidity14.measuredSources === 0
    ? p.liquidity14.concentratedShareOfMeasured === null
    : Math.abs(p.liquidity14.concentratedShareOfMeasured
        - p.liquidity14.concentratedSources.length / p.liquidity14.measuredSources) < 1e-12));
check('absent inputs honest NO_LADDER/NO_INPUT, violations clean', (() => {
  const e = M.dexIntelDepth14Packet({});
  return e.quoteEvidenceState === 'NO_LADDER_SUPPLIED' && e.liquidityRiskState === 'NO_INPUT_SUPPLIED'
    && M.dexIntelDepth14Violations({ ladder, liquidityRisk }).length === 0
    && M.dexIntelDepth14Violations({}).length === 0;
})());
check('canExecute proofs all false incl depth12 surface',
  p.canExecuteProofs.length > p.depth12.canExecuteProofs.length
  && p.canExecuteProofs.every((x) => x.canExecute === false));
report();
