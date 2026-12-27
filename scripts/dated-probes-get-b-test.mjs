/* Dated get-lane-B probes 2026-12-27 ~10:01 EST: 6
 * CONNECTION_TESTED + commons/loc UPSTREAM_ERROR 502 not
 * retried. Dated only, never LIVE/STAR, execution DISABLED. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, installLocalStorageShim }
  from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('dated-probes-get-b');
const m = await loadBundled(
  'src/dated-probes-get-b-2026-12-27.ts', 'dated-probes-get-b');
const c = m.DATED_PROBES_GET_B_COUNTS;
const rows = m.DATED_PROBES_GET_B_2026_12_27;
check('8 rows = 6 connection-tested + 2 upstream-error, sums',
  c.total === 8 && c.connectionTested === 6 && c.upstreamError === 2
  && c.connectionTested + c.upstreamError === c.total
  && Object.values(c.byState).reduce((a, b) => a + b, 0) === c.total);
check('exact 8 actions pinned, all dated 2026-12-27, 0 live/STAR',
  rows.map((r) => r.action).sort().join(',') ===
  ['commons.search','grants.search','loc.search','openfda.enforcement',
   'openverse.images','sunrise.times','swpc.kp','usgs.volcanoes']
    .sort().join(',')
  && rows.every((r) => r.measuredAt === '2026-12-27')
  && c.liveClaims === 0 && c.starRoutingAuthorized === 0);
check('commons + loc UPSTREAM_ERROR 502, not retried, not tested',
  ['commons.search', 'loc.search'].every((a) => {
    const s = rows.find((r) => r.action === a);
    return s.state === 'UPSTREAM_ERROR' && /502/.test(s.evidence)
      && /not retried/.test(s.evidence)
      && /not connection-tested/.test(s.next); }));
check('validator clean, execution disabled, cannot execute',
  m.datedProbesGetBProblems().length === 0
  && c.execution === 'DISABLED'
  && m.datedProbesGetBCanExecute() === false);
const reg = await loadBundled('src/api-get-b-keyless.ts', 'api-get-b');
check('registry agrees: 6 tested + 2 upstream-error = 8',
  reg.API_GET_B_COUNTS.connectionTested === c.connectionTested
  && reg.API_GET_B_COUNTS.upstreamError === c.upstreamError
  && reg.API_GET_B_LEGS.every((l) =>
    rows.find((r) => r.action === l.action)?.state === l.state));
const src = readFileSync(path.join(
  WORKTREE, 'src/dated-probes-get-b-2026-12-27.ts'), 'utf8');
check('no network/secrets/deepseek in record module',
  !/\bfetch\s*\(|XMLHttpRequest|WebSocket/.test(src)
  && !/deepseek/i.test(rows.map((r) => r.id + r.provider).join(' ')));
const doc = readFileSync(path.join(
  WORKTREE, 'docs/DATED-PROBES-GET-B-2026-12-27.md'), 'utf8');
check('doc carries 6 + 2 counts, never LIVE, 502 not retried',
  doc.includes('6 CONNECTION_TESTED') && doc.includes('UPSTREAM_ERROR')
  && doc.includes('never') && doc.includes('502'));
report();
