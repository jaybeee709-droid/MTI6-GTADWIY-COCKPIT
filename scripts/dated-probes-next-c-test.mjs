/* Dated next-lane-C probes 2026-12-27 ~09:25 EST: 7
 * CONNECTION_TESTED + Semantic Scholar RATE_LIMITED 429 hard
 * stop. Dated only, never LIVE/STAR, execution DISABLED. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, installLocalStorageShim }
  from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('dated-probes-next-c');
const m = await loadBundled(
  'src/dated-probes-next-c-2026-12-27.ts', 'dated-probes-next-c');
const c = m.DATED_PROBES_NEXT_C_COUNTS;
const rows = m.DATED_PROBES_NEXT_C_2026_12_27;
check('8 rows = 7 connection-tested + 1 rate-limited, sums',
  c.total === 8 && c.connectionTested === 7 && c.rateLimited === 1
  && c.connectionTested + c.rateLimited === c.total
  && Object.values(c.byState).reduce((a, b) => a + b, 0) === c.total);
check('exact 8 actions pinned, all dated 2026-12-27, 0 live/STAR',
  rows.map((r) => r.action).sort().join(',') ===
  ['archive.search','europepmc.search','gbif.occurrences',
   'inaturalist.observations','nasa.eonet','openlibrary.search',
   'pubmed.search','semanticscholar.search'].sort().join(',')
  && rows.every((r) => r.measuredAt === '2026-12-27')
  && c.liveClaims === 0 && c.starRoutingAuthorized === 0);
check('semantic scholar RATE_LIMITED 429, not retried, not tested',
  (() => { const s = rows.find((r) => r.action === 'semanticscholar.search');
    return s.state === 'RATE_LIMITED' && /429/.test(s.evidence)
      && /not retried/.test(s.evidence)
      && /not connection-tested/.test(s.next); })());
check('validator clean, execution disabled, cannot execute',
  m.datedProbesNextCProblems().length === 0
  && c.execution === 'DISABLED'
  && m.datedProbesNextCCanExecute() === false);
const reg = await loadBundled('src/api-next-c-keyless.ts', 'api-next-c');
check('registry agrees: 7 tested + 1 rate-limited = 8',
  reg.API_NEXT_C_COUNTS.connectionTested === c.connectionTested
  && reg.API_NEXT_C_COUNTS.rateLimited === c.rateLimited
  && reg.API_NEXT_C_LEGS.every((l) =>
    rows.find((r) => r.action === l.action)?.state === l.state));
const src = readFileSync(path.join(
  WORKTREE, 'src/dated-probes-next-c-2026-12-27.ts'), 'utf8');
check('no network/secrets/deepseek in record module',
  !/\bfetch\s*\(|XMLHttpRequest|WebSocket/.test(src)
  && !/deepseek/i.test(rows.map((r) => r.id + r.provider).join(' ')));
const doc = readFileSync(path.join(
  WORKTREE, 'docs/DATED-PROBES-NEXT-C-2026-12-27.md'), 'utf8');
check('doc carries 7 + 1 counts, never LIVE, 429 hard stop',
  doc.includes('7 CONNECTION_TESTED') && doc.includes('RATE_LIMITED')
  && doc.includes('never') && doc.includes('429'));
report();
