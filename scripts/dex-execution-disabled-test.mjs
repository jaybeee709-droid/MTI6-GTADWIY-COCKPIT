// Wave2 Lane D2 — DEX quote/observation depth + execution
// DISABLED proofs. Quote ladder is structured arithmetic over
// simultaneous quote observations only (measured vs NO_DATA
// lanes, range, degradation vs smallest size); missing is
// null/NO_DATA, never zero. Execution wall pinned across every
// DEX/wallet surface: canExecute false, signing/broadcast
// DISABLED, forbidden provider methods named only to forbid
// them, no sign/send/order call surface in DEX sources.
// CoW `signingScheme: 'eip712'` in a quote REQUEST payload is
// not signing (no signature is produced); Jupiter
// `swap/v1/quote` and OpenOcean `v4/.../quote` are quote
// endpoints, never swap/order endpoints — pinned below.
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, installLocalStorageShim, WORKTREE } from './workforce-test-helpers.mjs';
installLocalStorageShim();

const depth = await loadBundled('src/live-data-dexdepth.ts', 'dexdepth-d2');
const wallet = await loadBundled('src/wallet-pipeline.ts', 'wallet-pipeline-d2');
const flip = await loadBundled('src/dex58-flip-evidence.ts', 'dex58-flip-d2');
const parked = await loadBundled('src/dex58-parked-flips.ts', 'dex58-parked-d2');
const intel = await loadBundled('packages/knowledge-data/src/intel-fabric.ts', 'intel-fabric-d2');
const { check, report } = makeChecks('DEX quote depth + execution DISABLED (Wave2 D2)');

/* ---- quote ladder fixtures (payload shapes per lane) ---- */
const lane = (raw) => ({ priceRoute: { destAmount: String(raw) } });
const obs = depth.quoteLadderObservation([
  { sizeUsd: 100, payloads: [lane('39000000000000000'), null, null, null, null] },
  { sizeUsd: 10, payloads: [
    lane('4000000000000000'),
    { data: { routeSummary: { amountOut: '3980000000000000' } } },
    { quote: { buyAmount: '3960000000000000' } },
    lane('not-a-number'),
    null,
  ] },
  { sizeUsd: 25, payloads: [lane('9900000000000000'), null, null, null, null] },
]);
const [s10, s25, s100] = obs.sizes;

check('ladder sorted by size, recorded sizes only in fixture order 10/25/100',
  JSON.stringify(obs.sizes.map((s) => s.sizeUsd)) === '[10,25,100]');
check('execution wall on ladder observation',
  obs.execution === 'DISABLED' && obs.canExecute === false &&
  obs.observationOnly === true && obs.signing === 'DISABLED' &&
  obs.broadcast === 'DISABLED' &&
  depth.DEXDEPTH_EXECUTION.canExecute === false);
check('measured vs NO_DATA lanes counted per size (never zero-filled)',
  s10.measuredLanes === 3 && s10.noDataLanes === 2 &&
  s25.measuredLanes === 1 && s100.measuredLanes === 1 &&
  s10.lanes[3].state === 'NO_DATA' && s10.lanes[3].outWeth === null &&
  s10.lanes[4].state === 'NO_DATA' && s10.lanes[4].outPerUsd === null);
check('range arithmetic only with >=2 measured; single lane -> null',
  Math.abs(s10.rangeBps - 100) < 1e-9 && s25.rangeBps === null &&
  s10.highestObservedOutWeth === 0.004 && s10.lowestObservedOutWeth === 0.00396);
check('degradation vs smallest is arithmetic, baseline/unmeasured null',
  s10.lanes[0].degradationBpsVsSmallest === null &&
  Math.abs(s25.lanes[0].degradationBpsVsSmallest - 100) < 1e-9 &&
  Math.abs(s100.lanes[0].degradationBpsVsSmallest - 250) < 1e-9 &&
  s25.lanes[1].degradationBpsVsSmallest === null);
check('all-NO_DATA size: extremes/range null, never 0',
  (() => {
    const o = depth.quoteLadderObservation([{ sizeUsd: 10, payloads: [null, null, null, null, null] }]);
    const s = o.sizes[0];
    return s.measuredLanes === 0 && s.rangeBps === null &&
      s.highestObservedOutWeth === null && s.lowestObservedOutWeth === null &&
      depth.dexQuoteLadderViolations(o).length === 0;
  })());
check('ladder violations empty; drift regressions caught',
  depth.dexQuoteLadderViolations(obs).length === 0 &&
  depth.dexQuoteLadderViolations({ ...obs, canExecute: true }).includes('execution-surface') &&
  depth.dexQuoteLadderViolations({
    ...obs, sizes: [...obs.sizes, obs.sizes[0]],
  }).some((v) => v.startsWith('size-duplicate')));
check('parseQuoteLaneOutputs aligns lanes, unreadable/zero -> null',
  JSON.stringify(depth.parseQuoteLaneOutputs([
    lane('1000000000000000'), lane('0'), lane('-5'), {}, null,
  ])) === '[0.001,null,null,null,null]');
check('recorded ladder sizes unchanged 10/25/100, lanes unchanged',
  JSON.stringify([...depth.DEXDEPTH_QUOTE_SIZES_USD]) === '[10,25,100]' &&
  JSON.stringify([...depth.DEXDEPTH_QUOTE_LANES]) ===
    JSON.stringify(['Paraswap', 'KyberSwap', 'CoW Swap', 'Velora', 'OpenOcean']));

/* ---- execution DISABLED across surfaces ---- */
check('wallet-pipeline CAN_EXECUTE false, EXECUTE_STATE DISABLED',
  wallet.CAN_EXECUTE === false && wallet.EXECUTE_STATE === 'DISABLED');
check('forbidden provider methods named only to forbid them',
  ['eth_sendTransaction', 'eth_signTransaction', 'eth_sign', 'personal_sign']
    .every((m) => wallet.FORBIDDEN_PROVIDER_METHODS.includes(m)));
check('flip packet + parked packet canExecute false, every row',
  flip.dex58FlipEvidencePacket().canExecute === false &&
  flip.dex58FlipEvidencePacket().rows.every((r) => r.canExecute === false) &&
  parked.dex58ParkedFlipPacket().canExecute === false &&
  parked.dex58ParkedFlipPacket().rows.every((r) => r.canExecute === false));
check('intel fabric INTEL_CAN_EXECUTE false', intel.INTEL_CAN_EXECUTE === false);

/* Source scan: DEX surfaces carry no sign/send/order CALL.
 * Forbidden-method string literals (wallet-pipeline/reown) are
 * the wall itself; DEX files must not even name them as calls. */
const dexFiles = [
  'src/live-data-dex.ts', 'src/live-data-dexdepth.ts',
  'packages/knowledge-data/src/live-data-dexdepth.ts',
  'src/live-data-gated.ts', 'src/dex58-flip-evidence.ts',
  'src/dex58-parked-flips.ts', 'src/dex58-seat-shells.ts',
  'src/dex58-immersive.ts',
];
const dexSrc = dexFiles.map((f) => readFileSync(path.join(WORKTREE, f), 'utf8')).join('\n');
check('DEX sources: no sign/send/broadcast/order call surface',
  !/signTransaction\s*\(|sendTransaction\s*\(|eth_sendRawTransaction|placeOrder\s*\(|privateKey|seedPhrase/i.test(dexSrc));
check('DEX sources: quote endpoints only (no swap/order endpoints)',
  !/openocean[^\s'"]*\/swap|cow\.fi[^\s'"]*\/orders|jup\.ag[^\s'"]*\/swap(?!\/v1\/quote)/i.test(dexSrc) &&
  /open-api\.openocean\.finance\/v4\//.test(dexSrc));

/* Whole-tree: no canExecute:true / CAN_EXECUTE=true anywhere. */
const walk = (dir) => readdirSync(path.join(WORKTREE, dir), { withFileTypes: true })
  .flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name))
    : /\.(ts|tsx)$/.test(e.name) ? [path.join(dir, e.name)] : []);
const offenders = [...walk('src'), ...walk('packages')]
  .filter((f) => /canExecute:\s*true|CAN_EXECUTE\s*=\s*true|canExecuteFinancial:\s*true/
    .test(readFileSync(path.join(WORKTREE, f), 'utf8')));
check('no canExecute:true anywhere in src/ + packages/', offenders.length === 0,
  offenders.join(','));

report();
