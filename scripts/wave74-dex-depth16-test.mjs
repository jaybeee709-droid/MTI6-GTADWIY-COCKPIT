// Wave74 — DEX depth-16 observation packet, flips 0.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave74-dex-depth16');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave74-dex-depth16.ts', 'w74');
const d = await loadBundled('src/dex-intel-depth16.ts', 'w74d');
const v = m.wave74Verdict();
const p = d.dexIntelDepth16Packet();
console.log('dex16 flagged:', v.flagged, 'rulingOwed:', v.rulingOwed.join(','));
check('depth16 DISABLED, both depth15 agree, flipsApplied 0, no violations',
  v.execution === 'DISABLED' && v.canExecute === false && v.flipsApplied === 0
  && v.agreeOnFlips === true && v.violations.length === 0 && v.canExecuteProofs > 0,
  v.violations.join(','));
check('absent input NO_LADDER/NO_INPUT never zero, signing/broadcast DISABLED, workers 0',
  p.depth15.depth14.quoteEvidenceState === 'NO_LADDER_SUPPLIED'
  && p.depth15.depth14.liquidityRiskState === 'NO_INPUT_SUPPLIED'
  && p.depth15.depth14.quote14 === null && p.signing === 'DISABLED'
  && p.broadcast === 'DISABLED' && p.workers === 0 && p.observationOnly === true);
check('wallet CAN_EXECUTE false, pure, no fetch, doc honest',
  read('src/wallet-pipeline.ts').includes('export const CAN_EXECUTE = false as const')
  && !/from 'node:|fetch\(|process\.env/.test(read('src/dex-intel-depth16.ts'))
  && fetchCalls === 0
  && read('docs/WAVE74-DEX-DEPTH16-2026-12-16.md').includes('flipsApplied: 0'));
finish(report());
