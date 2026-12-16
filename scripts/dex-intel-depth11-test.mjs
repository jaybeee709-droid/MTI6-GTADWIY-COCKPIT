/* Wave28 DEX-INTEL DEPTH11 — lane-measurement partition,
 * dispersion monotonicity flag, liquidity bucket disjointness
 * over depth-10 + depth-9 packets carried whole and
 * cross-checked. Observation only: execution DISABLED,
 * canExecute false (enumerated proofs), parked seats flagged
 * only (zero flips), DEX58 53+2+3+0=58 re-derived.
 * Run: node scripts/dex-intel-depth11-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const depth = await loadBundled('src/live-data-dexdepth.ts', 'dexdepth-w28d11');
const M = await loadBundled('src/dex-intel-depth11.ts', 'dex-intel-d11');
const { check, report } = makeChecks('DEX+intel depth11 (Wave28)');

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
const p = M.dexIntelDepth11Packet({ ladder, liquidityRisk });

check('execution wall DISABLED/false/signing+broadcast DISABLED, workers 0',
  p.execution === 'DISABLED' && p.canExecute === false
  && p.observationOnly === true && p.signing === 'DISABLED'
  && p.broadcast === 'DISABLED' && p.workers === 0);
check('depth9 present in base 5373c23, carried whole, agrees with depth10 shared evidence',
  p.depth9State === 'PRESENT_IN_BASE_5373C23_CARRIED_WHOLE'
  && p.depth9Depth10Agree === true
  && p.depth9.execution === 'DISABLED' && p.depth10.execution === 'DISABLED');
check('DEX58 derivation preserved 53+2+3+0, parked flips flagged only, 0 applied',
  p.depth10.depth8.depth7.dex58.derivationPreserved === true
  && p.parkedFlipsFlagged.flipsApplied === 0
  && p.parkedFlipsFlagged.flagged > 0
  && p.parkedFlipsFlagged.rulingOwed.length === p.parkedFlipsFlagged.flagged);
check('lane partition: fully + partially + never = total, never-measured named',
  p.quote11.lanesFullyMeasured.length + p.quote11.lanesPartiallyMeasured.length
    + p.quote11.lanesNeverMeasured.length === p.quote11.lanesTotal
  && p.quote11.lanesNeverMeasured.length >= 1
  && p.quote11.sizesTotal === 4);
check('dispersion monotonicity measured flag or honest null, never invented',
  (p.quote11.dispersionState === 'MEASURED'
    && typeof p.quote11.dispersionMonotonic === 'boolean')
  || (p.quote11.dispersionState !== 'MEASURED'
    && p.quote11.dispersionMonotonic === null));
check('liquidity buckets disjoint, named sources sorted unique',
  p.liquidity11.bucketsDisjoint === true
  && new Set(p.liquidity11.namedSources).size === p.liquidity11.namedSources.length
  && p.liquidity11.sourcesMeasured <= p.liquidity11.sourcesSupplied);
check('absent inputs read NO_LADDER/NO_INPUT, never zero-filled evidence',
  (() => { const empty = M.dexIntelDepth11Packet();
    return empty.quote11 === null && empty.liquidity11 === null
      && empty.quoteEvidenceState === 'NO_LADDER_SUPPLIED'
      && empty.liquidityRiskState === 'NO_INPUT_SUPPLIED'
      && empty.violations.length === 0
      && empty.depth9Depth10Agree === true; })());
check('single-size ladder monotonicity UNMEASURABLE null, never false-as-measured',
  (() => { const one = depth.quoteLadderObservation([
      { sizeUsd: 10, payloads: [lane('4000000000000000'), lane('3800000000000000'), null, null, null] }]);
    const q = M.dexIntelDepth11Packet({ ladder: one }).quote11;
    return q.dispersionState === 'UNMEASURABLE_LT2_MEASURABLE_SIZES'
      && q.dispersionMonotonic === null; })());
check('violations empty honest; tampered packet caught',
  M.dexIntelDepth11Violations({ ladder, liquidityRisk }).length === 0
  && M.dexIntelDepth11Violations({ ladder, liquidityRisk },
    { ...p, canExecute: true }).includes('depth11-execution-surface')
  && M.dexIntelDepth11Violations({ ladder, liquidityRisk },
    { ...p, parkedFlipsFlagged: { ...p.parkedFlipsFlagged, flipsApplied: 1 } })
    .includes('depth11-flips-applied'));
check('canExecute proofs enumerated, every surface DISABLED/false',
  p.canExecuteProofs.length > p.depth10.canExecuteProofs.length
  && p.canExecuteProofs.every((x) => x.execution === 'DISABLED' && x.canExecute === false));
check('no claim text in depth11 surface; source fetches/connects/spawns nothing',
  !/guaranteed|expected return|best pool|best lane/i.test(
    JSON.stringify({ q: p.quote11, l: p.liquidity11, note: p.note }))
  && !/fetch\(|WebSocket|new Worker/.test(
    readFileSync('src/dex-intel-depth11.ts', 'utf8')));
report();
