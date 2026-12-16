// Wave 32 workforce-Angels-Tribes census reconciliation + truth
// flags. Pins: approved Angels cannot exceed registry; duplicate
// seats and DAN+MANASSEH both seated are double-counts; STAR is
// never a worker; heartbeat count needs fresh attestation or it
// is not a current count (and never zero by default); empty
// census UNMEASURED; Manasseh/Runtime/Recall FLAG ONLY.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave32-workforce-truth-flags');
const m = await loadBundled('src/wave32-mission-memory-search-gates.ts', 'w32-gates');

const seats12 = ['REUBEN', 'SIMEON', 'LEVI', 'JUDAH', 'ISSACHAR', 'ZEBULUN',
  'JOSEPH', 'BENJAMIN', 'MANASSEH', 'EPHRAIM', 'GAD', 'ASHER'];
const ok = m.reconcileWorkforceCensus32({
  angelsApproved: 7, angelsRegistrySize: 7, tribeSeatIds: seats12,
  heartbeatWorkersActive: 0, heartbeatAttestedAtMs: 9000,
  heartbeatWindowMs: 5000, nowMs: 10000,
});
check('consistent census; measured zero only from fresh heartbeat',
  ok.integrity === 'CONSISTENT' && ok.workersMeasured === 0
  && ok.workersFreshness === 'FRESH_MEASURED' && ok.dispatch === 'HOLD_WF_1A_3'
  && ok.canExecute === false, ok.violations.join(';'));

const bad = m.reconcileWorkforceCensus32({
  angelsApproved: 9, angelsRegistrySize: 7,
  tribeSeatIds: [...seats12, 'DAN', 'JUDAH'],
  heartbeatWorkersActive: 42, heartbeatAttestedAtMs: 1000,
  heartbeatWindowMs: 5000, nowMs: 10000, starCountedAsWorker: true,
});
check('violations named (angels>registry/dup seat/DAN+MANASSEH/stale heartbeat/STAR)',
  bad.integrity === 'VIOLATIONS_FOUND' && bad.violations.length >= 5
  && bad.workersMeasured === null, bad.violations.join(';'));
check('heartbeat without attestation window -> not a current count, not zero',
  (() => {
    const v = m.reconcileWorkforceCensus32({ heartbeatWorkersActive: 3 });
    return v.workersMeasured === null && v.workersFreshness === 'UNKNOWN'
      && v.integrity === 'VIOLATIONS_FOUND';
  })());
check('garbage counts malformed; empty census UNMEASURED',
  m.reconcileWorkforceCensus32({ angelsApproved: 2.5, angelsRegistrySize: 7 }).integrity === 'VIOLATIONS_FOUND'
  && m.reconcileWorkforceCensus32({}).integrity === 'UNMEASURED'
  && m.reconcileWorkforceCensus32({}).workersMeasured === null);
check('Manasseh/Runtime/Recall FLAG ONLY, ruling needed, NOT_ACTIVATED',
  ok.flags.length === 3
  && ok.flags.every((f) => f.state === 'FLAG_ONLY' && f.rulingNeeded === true)
  && ok.runtimeActivation === 'NOT_ACTIVATED');
check('execution DISABLED constant', m.WAVE32_EXECUTION === 'DISABLED');
check('no fetch during suite', fetchCalls === 0);
finish(report());
