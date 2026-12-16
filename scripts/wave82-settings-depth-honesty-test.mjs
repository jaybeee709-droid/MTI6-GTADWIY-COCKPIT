// Wave82 Settings: owner partition+badge, screen 120 partition,
// ACTIVE only supported+held, never authenticates, fails closed.
import { readFileSync } from 'node:fs'; import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0; globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0,60)}`); };
const { check, report } = makeChecks('wave82-settings-depth-honesty');
const m = await loadBundled('src/wave82-settings-depth-honesty.ts', 'w82');
const c = m.crosscheckWave82(); console.log('wave82:', c.label);
check('violations empty', m.wave82Violations().length === 0, m.wave82Violations().join(','));
check('owner partition + badge exact, absent fails closed', c.ownerLock.consistent + c.ownerLock.contradictory === c.ownerLock.total && c.ownerLock.badgePartitionExact && c.ownerLock.absentInputFailsClosed === true);
check('screen 120 partition, ACTIVE only supported+held', c.screenLock.combos === 120 && c.screenLock.consistent + c.screenLock.contradictory === 120 && c.screenLock.activeClaims === c.screenLock.activeClaimsConsistent);
check('distinction always present, never authenticates', c.screenLock.distinctionAlwaysPresent && c.screenLock.ownerLinesInvariant && c.screenNeverAuthenticates === true && c.label.includes('never authenticates'));
check('contradictions measured flagged, not hidden', c.flags.some((f) => f.includes('CONTRADICTIONS_MEASURED')));
check('envelope DISABLED/NOT_ACTIVATED, zero fetch, deterministic', c.execution === 'DISABLED' && c.canExecute === false && c.runtimeActivation === 'NOT_ACTIVATED' && fetchCalls === 0 && JSON.stringify(m.crosscheckWave82()) === JSON.stringify(c));
check('doc records base + never authenticates + DISABLED', (() => { const d = readFileSync(path.join(WORKTREE, 'docs/WAVE82-SETTINGS-DEPTH-HONESTY-2026-12-16.md'), 'utf8'); return d.includes('55a8f4f') && d.includes('never authenticates') && d.includes('Execution **DISABLED**'); })());
finish(report());
