/* Wave35 DEX-INTEL DEPTH12 — lane persistence, coverage,
 * dispersion direction, liquidity partition over depth10.
 * Depth11 assumed Wave28 parallel, not in base 5373c23.
 * Observation only: execution DISABLED, flips flag-only.
 * Run: node scripts/dex-intel-depth12-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const depth = await loadBundled('src/live-data-dexdepth.ts', 'dexdepth-w35d12');
const M = await loadBundled('src/dex-intel-depth12.ts', 'dex-intel-d12');
const { check, report } = makeChecks('DEX+intel depth12 (Wave35)');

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
const p = M.dexIntelDepth12Packet({ ladder, liquidityRisk });

check('execution wall DISABLED/false/signing+broadcast DISABLED, workers 0',
  p.execution === 'DISABLED' && p.canExecute === false
  && p.observationOnly === true && p.signing === 'DISABLED'
  && p.broadcast === 'DISABLED' && p.workers === 0);
check('depth11 honestly recorded assumed Wave28 parallel, recheck at integration',
  p.depth11State === 'NOT_IN_BASE_5373C23_ASSUMED_WAVE28_PARALLEL_RECHECK_AT_INTEGRATION'
  && p.note.includes('assumed Wave28 parallel pick'));
check('DEX58 derivation preserved via depth10, parked flips flagged only, 0 applied',
  p.depth10.depth8.depth7.dex58.derivationPreserved === true
  && p.parkedFlipsFlagged.flipsApplied === 0
  && p.parkedFlipsFlagged.flagged === p.depth10.parkedFlipsFlagged.flagged);
check('lane persistence partition: every + none + partial = all lanes, sizes counted',
  p.quote12.sizesTotal === 4
  && p.quote12.lanesMeasuredAtEverySize.length
    + p.quote12.lanesMeasuredAtNoSize.length
    + p.quote12.lanesPartiallyMeasured.length
    === p.depth10.quote10.signFlipsByLane.length
  && p.quote12.lanesMeasuredAtNoSize.length >= 1);
check('cell coverage ratio derived from depth10 cells, within [0,1]',
  Math.abs(p.quote12.cellCoverageRatio
    - p.depth10.quote10.cellsMeasured / p.depth10.quote10.cellsTotal) < 1e-12
  && p.quote12.cellCoverageRatio > 0 && p.quote12.cellCoverageRatio < 1);
check('dispersion direction matches depth10 trend delta sign, never invented',
  (p.depth10.quote10.dispersionTrend.deltaIqrBps === null
    ? p.quote12.dispersionDirection === 'UNMEASURABLE'
    : p.quote12.dispersionDirection
      === (p.depth10.quote10.dispersionTrend.deltaIqrBps > 0 ? 'WIDENING'
        : p.depth10.quote10.dispersionTrend.deltaIqrBps < 0 ? 'NARROWING' : 'FLAT')));
check('liquidity partition exact: measured + supplied-unmeasured + not-supplied = sources',
  p.liquidity12.partitionExact === true
  && p.liquidity12.measuredSources
    + p.liquidity12.suppliedUnmeasuredSources.length
    + p.liquidity12.notSuppliedSources.length === p.liquidity12.sourcesTotal
  && p.liquidity12.concentratedSources.includes('pairs'));
check('absent inputs read NO_LADDER/NO_INPUT, never zero-filled evidence',
  (() => { const empty = M.dexIntelDepth12Packet();
    return empty.quote12 === null && empty.liquidity12 === null
      && empty.quoteEvidenceState === 'NO_LADDER_SUPPLIED'
      && empty.liquidityRiskState === 'NO_INPUT_SUPPLIED'
      && empty.violations.length === 0; })());
check('violations empty honest; tampered packet caught',
  M.dexIntelDepth12Violations({ ladder, liquidityRisk }).length === 0
  && M.dexIntelDepth12Violations({ ladder, liquidityRisk },
    { ...p, canExecute: true }).includes('depth12-execution-surface')
  && M.dexIntelDepth12Violations({ ladder, liquidityRisk },
    { ...p, parkedFlipsFlagged: { ...p.parkedFlipsFlagged, flipsApplied: 1 } })
    .includes('depth12-flips-applied'));
check('canExecute proofs enumerated, every surface DISABLED/false',
  p.canExecuteProofs.length > p.depth10.canExecuteProofs.length
  && p.canExecuteProofs.every((x) => x.execution === 'DISABLED' && x.canExecute === false));
check('no claim text in depth12 surface; source fetches/connects/spawns nothing',
  !/guaranteed|expected return|best pool|best lane/i.test(
    JSON.stringify({ q: p.quote12, l: p.liquidity12, note: p.note }))
  && !/fetch\(|WebSocket|new Worker/.test(
    readFileSync('src/dex-intel-depth12.ts', 'utf8')));
report();
