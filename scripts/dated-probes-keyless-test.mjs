import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, installLocalStorageShim }
  from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('dated-probes-keyless');
const m = await loadBundled(
  'src/dated-probes-keyless-2026-12-27.ts', 'dated-probes-keyless');
const c = m.DATED_PROBES_KEYLESS_COUNTS;
const rows = m.DATED_PROBES_KEYLESS_2026_12_27;
check('13 rows = 8 direct + 5 gateway, counts sum',
  c.total === 13 && c.direct === 8 && c.gateway === 5
  && Object.values(c.byState).reduce((a, b) => a + b, 0) === 13);
check('10 connection-tested, 3 named failures, 0 live/STAR claims',
  c.connectionTested === 10 && c.liveClaims === 0
  && c.starRoutingAuthorized === 0
  && c.byState.HTTP_404_NO_DATA === 1
  && c.byState.FETCH_FAILED_UNMEASURED === 1
  && c.byState.TIMEOUT_UNMEASURED === 1);
check('failures are exactly usgs-water, ndbc, fred-csv (not promoted)',
  rows.filter((r) => r.state !== 'CONNECTION_TESTED')
    .map((r) => r.id).sort().join(',')
    === 'fred-csv,noaa-ndbc-buoy,usgs-water-iv');
check('all dated 2026-12-27, validator clean, execution disabled',
  rows.every((r) => r.measuredAt === '2026-12-27')
  && m.datedProbesKeylessProblems().length === 0
  && c.execution === 'DISABLED'
  && m.datedProbesKeylessCanExecute() === false);
const src = readFileSync(path.join(
  WORKTREE, 'src/dated-probes-keyless-2026-12-27.ts'), 'utf8');
check('no network/secrets/deepseek in record module',
  !/\bfetch\s*\(|XMLHttpRequest|WebSocket/.test(src)
  && !/deepseek/i.test(rows.map((r) => r.id + r.provider).join(' '))
  && !/(sk-[A-Za-z0-9]{8,}|api[_-]?key\s*[:=]\s*['"][A-Za-z0-9]{12,})/i
    .test(src));
const doc = readFileSync(path.join(
  WORKTREE, 'docs/DATED-PROBES-KEYLESS-2026-12-27.md'), 'utf8');
check('doc carries counts + never-LIVE rule',
  doc.includes('10 CONNECTION_TESTED') && doc.includes('never LIVE'));
report();
