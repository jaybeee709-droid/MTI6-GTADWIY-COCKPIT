import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, installLocalStorageShim }
  from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('dated-probes-preview');
const m = await loadBundled(
  'src/dated-probes-preview-2026-12-27.ts', 'dated-probes-preview');
const c = m.DATED_PROBES_PREVIEW_COUNTS;
const rows = m.DATED_PROBES_PREVIEW_2026_12_27;
check('15 rows = 8 database + 7 cameras (6 stills + 1 location-only)',
  c.total === 15 && c.database === 8 && c.cameras === 7
  && c.stills === 6 && c.locationOnly === 1
  && c.database + c.cameras === c.total
  && c.stills + c.locationOnly === c.cameras);
check('all CONNECTION_TESTED dated 2026-12-27, 0 live/STAR claims',
  c.connectionTested === 15 && c.liveClaims === 0
  && c.starRoutingAuthorized === 0
  && rows.every((r) => r.state === 'CONNECTION_TESTED'
    && r.measuredAt === '2026-12-27'));
check('exact 15 actions pinned',
  rows.map((r) => r.action).sort().join(',') ===
  ['arxiv.search','cameras.ashcam','cameras.drivebc','cameras.finland',
   'cameras.hongkong','cameras.kingcounty','cameras.seattle',
   'cameras.spain','crossref.work','digitraffic.marine',
   'edgar.submissions','fred.csv','nyc.socrata','openalex.work',
   'usaspending.awards'].sort().join(','));
check('Seattle LOCATION_ONLY, other cameras stills never live video',
  rows.find((r) => r.action === 'cameras.seattle').scope === 'LOCATION_ONLY'
  && rows.filter((r) => r.scope === 'STILLS')
    .every((r) => /never live video/.test(r.next)));
check('validator clean, execution disabled, cannot execute',
  m.datedProbesPreviewProblems().length === 0
  && c.execution === 'DISABLED'
  && m.datedProbesPreviewCanExecute() === false);
const src = readFileSync(path.join(
  WORKTREE, 'src/dated-probes-preview-2026-12-27.ts'), 'utf8');
check('no network/secrets/deepseek in record module',
  !/\bfetch\s*\(|XMLHttpRequest|WebSocket/.test(src)
  && !/deepseek/i.test(rows.map((r) => r.id + r.provider).join(' ')));
const doc = readFileSync(path.join(
  WORKTREE, 'docs/DATED-PROBES-PREVIEW-2026-12-27.md'), 'utf8');
check('doc carries counts + never-LIVE + Seattle location-only',
  doc.includes('15 CONNECTION_TESTED') && doc.includes('never')
  && doc.includes('LOCATION_ONLY'));
report();
