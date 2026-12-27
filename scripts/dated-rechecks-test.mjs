import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, installLocalStorageShim }
  from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('dated-rechecks');
const m = await loadBundled(
  'src/dated-rechecks-2026-12-27.ts', 'dated-rechecks');
const c = m.DATED_RECHECK_COUNTS;
const rows = m.DATED_RECHECKS_2026_12_27;
const byId = Object.fromEntries(rows.map((r) => [r.id, r]));
check('7 rows = 4 direct + 3 gateway, counts sum',
  c.total === 7 && c.direct === 4 && c.gateway === 3
  && Object.values(c.byState).reduce((a, b) => a + b, 0) === 7);
check('3 connection-tested, 0 live/STAR claims, execution disabled',
  c.connectionTested === 3 && c.liveClaims === 0
  && c.starRoutingAuthorized === 0 && c.execution === 'DISABLED'
  && m.datedRecheckCanExecute() === false);
check('usgs + ndbc-44025 + fred-gateway tested; failures not promoted',
  byId['usgs-water-iv-recheck'].state === 'CONNECTION_TESTED'
  && byId['noaa-ndbc-44025-recheck'].state === 'CONNECTION_TESTED'
  && byId['fred-csv-gateway-recheck'].state === 'CONNECTION_TESTED'
  && byId['noaa-ndbc-41001-recheck'].state === 'HTTP_404_NO_DATA'
  && byId['fred-csv-direct-recheck'].state === 'TIMEOUT_UNMEASURED'
  && byId['simli-faces-recheck'].state === 'MEASURED_NO_DATA'
  && byId['opensky-states-recheck'].state === 'UPSTREAM_ERROR');
check('all dated 2026-12-27, validator clean',
  rows.every((r) => r.measuredAt === '2026-12-27')
  && m.datedRecheckProblems().length === 0);
const cons = readFileSync(path.join(
  WORKTREE, 'src/lanes1-4-keyless-consumers.ts'), 'utf8');
check('ndbc default station is reporting 44025, not met=n 41001',
  /station = '44025'/.test(cons) && !/station = '41001'/.test(cons));
const src = readFileSync(path.join(
  WORKTREE, 'src/dated-rechecks-2026-12-27.ts'), 'utf8');
check('no network/secrets/deepseek in record module',
  !/\bfetch\s*\(|XMLHttpRequest|WebSocket/.test(src)
  && !/deepseek/i.test(rows.map((r) => r.id + r.provider).join(' '))
  && !/(sk-[A-Za-z0-9]{8,}|api[_-]?key\s*[:=]\s*['"][A-Za-z0-9]{12,})/i
    .test(src));
const doc = readFileSync(path.join(
  WORKTREE, 'docs/DATED-RECHECKS-2026-12-27.md'), 'utf8');
check('doc carries counts + never-LIVE rule',
  doc.includes('3 CONNECTION_TESTED') && doc.includes('never LIVE'));
report();
