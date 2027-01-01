// Bot20/30 transit verify, rest of world: 25 named faded rows
// (Asia 11, Oceania 4, South America 5, Africa 5) + 4 gap scopes,
// derived from world-reality-transit, none verified/painting.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish }
  from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('transit-verify-row');
const m = await loadBundled('src/transit-verify-row.ts',
  'transit-verify-row');
const reg = await loadBundled('src/world-reality-transit.ts',
  'world-reality-transit');
const src = readFileSync(
  path.join(WORKTREE, 'src/transit-verify-row.ts'), 'utf8');
const rows = m.TRANSIT_VERIFY_ROWS;
const named = rows.filter(r => r.authorityId);
const gaps = rows.filter(r => !r.authorityId);
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);

check('29 rows = 25 named + 4 gap, unique, CAN_EXECUTE=false',
  rows.length === 29 && named.length === 25 && gaps.length === 4
  && new Set(rows.map(r => r.id)).size === 29
  && m.TRANSIT_VERIFY_ROW_CAN_EXECUTE === false
  && m.TRANSIT_VERIFY_ROW_BOT === 'Bot20/30');

check('regions 11/4/5/5 named; NA/Europe/Global excluded',
  ['ASIA', 'OCEANIA', 'SOUTH_AMERICA', 'AFRICA'].every((r, i) =>
    named.filter(x => x.region === r).length === [11, 4, 5, 5][i])
  && rows.every(r => !['NORTH_AMERICA', 'EUROPE', 'GLOBAL']
    .includes(r.region))
  && m.TRANSIT_VERIFY_REST_REGIONS.join()
    === 'ASIA,OCEANIA,SOUTH_AMERICA,AFRICA');

check('all 25 rest authorities present, slash pairs split',
  ['tokyo-metro', 'toei', 'seoul-metro', 'hk-mtr', 'singapore-lta',
    'taipei-metro', 'delhi-metro', 'bmtc', 'best', 'transjakarta',
    'bangkok-bma', 'transport-for-nsw', 'ptv-melbourne',
    'translink-brisbane', 'at-auckland', 'sptrans', 'transmilenio',
    'metro-santiago', 'subte-buenos-aires', 'metropolitano-lima',
    'myciti', 'gautrain', 'lamata', 'nairobi-nms', 'cairo-metro']
    .every(id => m.transitVerifyRow(id)?.id === `verify:${id}`)
  && m.transitVerifyRow('mta-nyc') === null
  && m.transitVerifyRow('tfl') === null
  && m.transitVerifyRow('nope') === null);

check('repo-first derived: ids/auth/truth match registry exactly',
  src.includes("from './world-reality-transit'")
  && src.includes('not duplicated')
  && named.every(r => {
    const a = reg.transitAuthority(r.authorityId);
    return a && a.status === 'faded' && r.auth === a.auth
      && r.licence === a.licence && r.endpoint === a.endpoint
      && r.positionTruth === a.positionTruth
      && r.country === a.country && r.city === a.city;
  }));

check('every named row UNVERIFIED_FADED, UNKNOWN, NO_DATA, inert',
  named.every(r => r.verdict === 'UNVERIFIED_FADED'
    && r.state === 'FADED_INERT' && r.auth === 'UNKNOWN'
    && r.licence.startsWith('UNKNOWN') && r.endpoint === 'NO_DATA'
    && r.positionTruth === 'NO_DATA' && !r.canPaintObserved
    && r.verifiedFeedKinds.length === 0
    && r.candidateFeedKinds.join() === 'GTFS,GTFS-RT,API'
    && r.signupByClaude === false && r.canExecute === false));

check('4 rest gap scopes, GAP_NO_AUTHORITY, nothing invented',
  gaps.map(r => r.id).sort().join() === [
    'verify:gap:africa-other', 'verify:gap:asia-other',
    'verify:gap:middle-east-central-asia',
    'verify:gap:oceania-south-america-other'].sort().join()
  && gaps.every(r => r.verdict === 'GAP_NO_AUTHORITY'
    && r.state === 'GAP' && r.endpoint === 'NO_DATA'
    && r.candidateFeedKinds.length === 0
    && r.openQuestion.includes('NO_DATA')
    && r.whatTurnsItOn.includes('never fabricated')));

check('5-step checklist: index, terms, owner tap, probe, truth class',
  rows.every(r => r.verifySteps.length === 5
    && r.verifySteps[0].includes('Mobility Database')
    && r.verifySteps[1].includes('licence')
    && r.verifySteps[2].includes('secure box')
    && r.verifySteps[3].includes('Dated probe')
    && r.verifySteps[4].includes('PREDICTED_ARRIVAL')
    && r.whatTurnsItOn.length > 0));

check('open questions only where registry flags publisher doubt',
  m.transitVerifyRow('bangkok-bma').openQuestion
    .includes('part of verification')
  && m.transitVerifyRow('nairobi-nms').openQuestion
    .includes('nothing assumed')
  && named.filter(r => r.openQuestion !== 'NO_DATA').length === 2);

check('counts sum: 29 total, 0 verified, 0 paintable',
  (() => { const c = m.transitVerifyCounts();
    return c.total === 29 && c.named === 25 && c.gap === 4
      && sum(c.byVerdict) === 29 && sum(c.byRegion) === 29
      && c.byRegion.ASIA === 12 && c.byRegion.AFRICA === 6
      && c.byRegion.MIDDLE_EAST_CENTRAL_ASIA === 1
      && c.verified === 0 && c.canPaintObserved === 0; })());

check('problems empty; no fetch/scrape/signup/url/execution surface',
  m.transitVerifyProblems().length === 0
  && src.includes('expected 11+4+5+5 named + 4 gap = 29')
  && !/fetch\(|WebSocket|https?:\/\//.test(src)
  && !/CAN_EXECUTE\s*=\s*true|signupByClaude:\s*true/.test(src)
  && src.includes('signs up for nothing')
  && src.includes('UNKNOWN never zero'));
finish(report);
