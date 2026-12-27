import { loadBundled, makeChecks, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('dated-probes');
const m = await loadBundled('src/dated-probes-2026-12-27.ts', 'dated-probes');
const c = m.DATED_PROBE_COUNTS;
check('23 rows, counts sum, 17 connection-tested, 0 live claims',
  c.total === 23 && c.connectionTested === 17 && c.liveClaims === 0
  && Object.values(c.byState).reduce((a,b)=>a+b,0) === 23
  && c.byState.MEASURED_NO_DATA === 1 && c.byState.AUTH_REJECTED === 1
  && c.byState.NOT_CONFIGURED === 1 && c.byState.UPSTREAM_ERROR === 1
  && c.byState.NOT_MEASURED_NO_ACTION === 2);
check('validator clean, execution disabled', m.datedProbeProblems().length === 0 && c.execution === 'DISABLED');
report();
