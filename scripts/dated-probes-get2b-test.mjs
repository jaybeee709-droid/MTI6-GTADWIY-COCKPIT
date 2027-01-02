/* Dated get2-lane-B probes 2026-12-27 ~17:22 EST: all 8 legs
 * CONNECTION_TESTED (dated only, never LIVE/STAR), gateway
 * status ok, execution DISABLED. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, installLocalStorageShim }
  from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('dated-probes-get2b');
const m = await loadBundled(
  'src/dated-probes-get2b-2026-12-27.ts', 'dated-probes-get2b');
const c = m.DATED_PROBES_GET2B_COUNTS;
const rows = m.DATED_PROBES_GET2B_2026_12_27;
check('8 rows = 8 connection-tested, sums, gateway ok',
  c.total === 8 && c.connectionTested === 8
  && Object.values(c.byState).reduce((a, b) => a + b, 0) === c.total
  && c.gatewayStatus === 'ok');
check('exact 8 actions pinned, all dated 2026-12-27 ~17:22, 0 live/STAR',
  rows.map((r) => r.action).sort().join(',') ===
  ['bls.series','census.geocode','dbpedia.lookup','fcc.block',
   'musicbrainz.artists','openfoodfacts.product','tvmaze.shows',
   'wikidata.search'].sort().join(',')
  && rows.every((r) => r.measuredAt === '2026-12-27'
    && r.state === 'CONNECTION_TESTED' && /17:22 EST/.test(r.evidence))
  && c.liveClaims === 0 && c.starRoutingAuthorized === 0);
check('evidence counts pinned (3/3/product/3/block/1/3/3)',
  /count 3/.test(rows.find((r) => r.action === 'dbpedia.lookup').evidence)
  && /count 3/.test(rows.find((r) => r.action === 'musicbrainz.artists').evidence)
  && /product returned/.test(rows.find((r) => r.action === 'openfoodfacts.product').evidence)
  && /count 3/.test(rows.find((r) => r.action === 'bls.series').evidence)
  && /block returned/.test(rows.find((r) => r.action === 'fcc.block').evidence)
  && /count 1/.test(rows.find((r) => r.action === 'census.geocode').evidence)
  && /count 3/.test(rows.find((r) => r.action === 'wikidata.search').evidence)
  && /count 3/.test(rows.find((r) => r.action === 'tvmaze.shows').evidence));
check('validator clean, execution disabled, cannot execute',
  m.datedProbesGet2BProblems().length === 0
  && c.execution === 'DISABLED'
  && m.datedProbesGet2BCanExecute() === false);
const reg = await loadBundled('src/api-get2-b-keyless.ts', 'api-get2-b');
check('registry agrees: 8 tested = 8, states match per leg',
  reg.API_GET2_B_COUNTS.connectionTested === c.connectionTested
  && reg.API_GET2_B_COUNTS.total === c.total
  && reg.API_GET2_B_LEGS.every((l) =>
    rows.find((r) => r.action === l.action)?.state === l.state));
const matrix = await loadBundled(
  'src/api-full-hookup-matrix.ts', 'api-full-hookup-matrix');
const counts = matrix.apiHookupCounts();
const byId = new Map(matrix.API_FULL_HOOKUP_MATRIX.map((r) => [r.id, r]));
check('matrix 199 = 19+30+2+2+25+14+59+10+38 (recount 2027-01-02) integrated; census stays KEY_STORED',
  counts.total === 199 && counts.byStatus.RECORDED_LIVE === 19
  && counts.byStatus.CONNECTION_TESTED === 30
  && counts.byStatus.RATE_LIMITED === 2
  && counts.byStatus.UPSTREAM_ERROR === 2
  && counts.byStatus.KEY_STORED === 25
  && counts.byStatus.CONFIGURED_UNTESTED === 14
  && counts.byStatus.WIRED_KEYLESS_UNTESTED === 59
  && counts.byStatus.LOCAL_ONLY === 10
  && counts.byStatus.NOT_CONNECTED === 38
  && byId.get('gateway.census').status === 'KEY_STORED'
  && /census\.geocode CONNECTION_TESTED 2026-12-27 ~17:22 EST/
    .test(byId.get('gateway.census').statusBasis));
const src = readFileSync(path.join(
  WORKTREE, 'src/dated-probes-get2b-2026-12-27.ts'), 'utf8');
check('no network/secrets/deepseek in record module',
  !/\bfetch\s*\(|XMLHttpRequest|WebSocket/.test(src)
  && !/deepseek/i.test(rows.map((r) => r.id + r.provider).join(' ')));
const doc = readFileSync(path.join(
  WORKTREE, 'docs/DATED-PROBES-GET2B-2026-12-27.md'), 'utf8');
check('doc carries 8 tested, counts sum, never LIVE',
  doc.includes('8 CONNECTION_TESTED') && doc.includes('= 141')
  && doc.includes('never'));
report();
