// Wave51 Crypto/World/Knowledge cross-check depth-3. Pins:
// Wave37 + Crypto29 agree on 58/DISABLED/gap partition,
// totals per surface never summed, worldmap null UNMEASURED,
// encyclopedia UNVERIFIED, forged ALLOWED/closed-F2 surface,
// execution DISABLED, no fetch.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave51-crypto-world-knowledge');
const m = await loadBundled('src/wave51-crypto-world-knowledge-crosscheck.ts', 'wave51-crosscheck');
const D = await loadBundled('packages/knowledge-data/src/encyclopedia-data.ts', 'w51-enc-data');
const X = await loadBundled('packages/knowledge-data/src/encyclopedia-explorer.ts', 'w51-enc-x');
const C = await loadBundled('packages/knowledge-data/src/knowledge-gate-census.ts', 'w51-kg-census');
const cells = C.gateMatrix();
const input = {
  encyclopediaRows: D.ENCYCLOPEDIA_INDEX,
  encyclopediaLevels: X.ENCYCLOPEDIA_LEVELS,
  gateCells: cells,
  gateActors: [...new Set(cells.map((x) => x.actor))],
  gateDomains: [...new Set(cells.map((x) => x.domain))],
  gateFlags: C.gateMatrixCensus(),
};
const c = m.crosscheckWave51(input);
console.log('wave51:', c.label);
check('violations empty on real surfaces', m.wave51Violations(input).length === 0, m.wave51Violations(input).join(','));
check('crypto agreement: Wave37 58 = Wave29 58, DISABLED 58/58, gap partition exact',
  c.cryptoAgreement.agrees === true && c.cryptoAgreement.wave37CryptoTotal === 58
  && c.cryptoAgreement.wave29Total === 58 && c.cryptoAgreement.executionDisabled29 === 58
  && c.cryptoAgreement.gapPartitionExact === true && c.defects.length === 0);
check('totals per surface, no grand total, worldmap null UNMEASURED',
  c.totalsBySurface.crypto === 58 && c.totalsBySurface.worldmap === null
  && c.totalsBySurface.encyclopedia === 2784 && c.totalsBySurface.knowledge === 112
  && !('grandTotal' in c) && /never summed/.test(c.label));
check('encyclopedia UNVERIFIED, gaps flagged NOT_RECORDED not hidden',
  c.wave37.surfaces.find((s) => s.surface === 'encyclopedia').state === 'UNVERIFIED'
  && c.flags.some((f) => f.includes('CRYPTO_GAPS_NOT_RECORDED')));
check('forged financial ALLOWED surfaces as defect',
  m.crosscheckWave51({ ...input, gateCells: cells.map((x) =>
    x.domain === 'financialExecution' && x.actor === 'star' ? { ...x, verdict: 'ALLOWED' } : x) })
    .defects.some((d) => /KNOWLEDGE_FINANCIAL_ALLOWED/.test(d)));
check('forged closed F2-OPEN-1 flagged, never closed here',
  m.crosscheckWave51({ ...input, gateFlags: { ...input.gateFlags,
      f2Open1: { id: 'F2-OPEN-1', status: 'CLOSED' } } })
    .defects.some((d) => /F2-OPEN-1-NOT-OPEN/.test(d)));
check('execution DISABLED, canExecute false, zero fetch',
  c.execution === 'DISABLED' && c.canExecute === false && fetchCalls === 0);
check('doc records per-surface totals + flags only',
  (() => { const doc = readFileSync(path.join(WORKTREE, 'docs/WAVE51-CRYPTO-WORLD-KNOWLEDGE-CROSSCHECK-2026-12-16.md'), 'utf8');
    return doc.includes('never summed') && doc.includes('UNVERIFIED') && doc.includes('DISABLED'); })());
report();
