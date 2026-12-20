// Package 3 (2026-12-12): Earnings World map D4 law + recorded
// progress, bot embodiment data, AGI capability matrix honesty.
import { loadBundled, makeChecks, finish, installLocalStorageShim } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const earn = await loadBundled('src/earnings-world.ts', 'earnings-world');
const bots = await loadBundled('src/bot-embodiment.ts', 'bot-embodiment');
const { EARNINGS_CATEGORIES, TRIBE_PRINCIPALS } = await loadBundled('src/worlds-data.ts', 'worlds-data-pkg3');
const { check, report } = makeChecks('Package 3 Earnings + bots');

/* Earnings: canonical 20 + D4 counts */
check('20 canonical categories', EARNINGS_CATEGORIES.length === 20);
const zero = earn.computeEarningsSummary([], {});
check('zero state: 0 pins, 0 records, 0 XP, level 1',
  zero.totalPins === 0 && zero.totalRecords === 0 && zero.xp === 0 && zero.level === 1);
check('all 20 NO_DATA at zero', zero.categories.every((c) => c.state === 'NO_DATA'));
const counts = { PLACE_BOUND: 0, PIN_FROM_RECORD: 0, NEVER: 0 };
for (const c of zero.categories) counts[c.rule] += 1;
check('D4 counts 3 place-bound / 5 pin-from-record / 12 never',
  counts.PLACE_BOUND === 3 && counts.PIN_FROM_RECORD === 5 && counts.NEVER === 12);
check('place-bound lanes exact',
  JSON.stringify(zero.categories.filter((c) => c.rule === 'PLACE_BOUND').map((c) => c.category).sort()) ===
  JSON.stringify(['Gig Economy Opportunities', 'Local Money-Making Opportunities', 'Rental Opportunities']));
check('earnings honesty guard clean', earn.earningsHonestyViolations().length === 0,
  earn.earningsHonestyViolations().join(','));

/* Pins: only recorded location in allowed lane */
const gig = earn.validateOpportunityInput({
  category: 'Gig Economy Opportunities', title: 'Recorded gig', source: 'owner note',
  placeLabel: 'Bronx, NY', lat: 40.85, lon: -73.87,
});
check('place-bound record with real location pins', gig.ok && !!earn.pinForRecord(gig.record));
const gigNoLoc = earn.validateOpportunityInput({
  category: 'Gig Economy Opportunities', title: 'x', source: 'y',
});
check('place-bound without location does not pin', gigNoLoc.ok && !earn.pinForRecord(gigNoLoc.record));
const free = earn.validateOpportunityInput({
  category: 'Freelance Opportunities', title: 'x', source: 'y', lat: 51.5, lon: -0.12,
});
check('pin-from-record lane pins from its record', free.ok && !!earn.pinForRecord(free.record));
const never = earn.validateOpportunityInput({
  category: 'Cashback', title: 'x', source: 'y', placeLabel: 'Somewhere', lat: 40, lon: -73,
});
check('NEVER lane: location stripped, never pins',
  never.ok && never.record.lat === undefined && never.record.placeLabel === undefined &&
  !earn.pinForRecord(never.record) && /NEVER/.test(earn.pinRefusalReason(never.record)));
check('no title/source refused',
  !earn.validateOpportunityInput({ category: 'Rental Opportunities', title: '', source: '' }).ok);
check('bad coordinates refused',
  !earn.validateOpportunityInput({ category: 'Rental Opportunities', title: 'x', source: 'y', lat: 999, lon: 0 }).ok);
check('half coordinates refused',
  !earn.validateOpportunityInput({ category: 'Rental Opportunities', title: 'x', source: 'y', lat: 40 }).ok);
check('unknown category refused',
  !earn.validateOpportunityInput({ category: 'Crypto Staking', title: 'x', source: 'y' }).ok);
check('record carries no amount/earnings field',
  !('amount' in gig.record) && !('earnings' in gig.record) && gig.record.truthState === 'UNVERIFIED');

/* Recorded progress only */
const summary = earn.computeEarningsSummary(
  [gig.record, never.record],
  { 'Gig Economy Opportunities': { count: 2, firstAt: 'x', lastAt: 'y' } },
);
check('summary counts records/pins/discovery from records only',
  summary.totalRecords === 2 && summary.totalPins === 1 && summary.discovered === 1 &&
  summary.xp === 10 + 30);
check('missions not done at zero', zero.missions.every((m) => !m.done));

/* Store round-trip */
const rec = earn.recordOpportunity({ category: 'Rental Opportunities', title: 'Room', source: 'owner', lat: 40.7, lon: -74 });
check('recordOpportunity persists', rec.ok && earn.loadOpportunities().length === 1);
earn.recordCategoryVisit('Rental Opportunities');
check('category visit recorded', earn.loadEarningsVisits()['Rental Opportunities'].count === 1);

/* Bot looks */
check('STAR male, Daniel portrait, crown/ruby/watch spec',
  bots.STAR_LOOK.pronouns === 'he/him' && /Daniel/.test(bots.STAR_LOOK.face) &&
  /gem crown/.test(bots.STAR_LOOK.crown) && /ruby/.test(bots.STAR_LOOK.jewelry));
check('12 tribe looks canonical order', bots.TRIBE_LOOKS.length === 12 &&
  bots.TRIBE_LOOKS.every((l, i) => l.name === TRIBE_PRINCIPALS[i].displayName));
check('tribe jewelry distinct, hair braids/twists/plaits/afro/long',
  new Set(bots.TRIBE_LOOKS.map((l) => l.jewelryKind)).size === 12 &&
  bots.TRIBE_LOOKS.every((l) => ['braids', 'twists', 'plaits', 'afro', 'long'].includes(l.hair)));
check('7 angels, Raphael teal',
  bots.ANGEL_LOOKS.length === 7 && bots.ANGEL_LOOKS[2].name === 'RAPHAEL' &&
  bots.ANGEL_LOOKS[2].glow === '#2dd4bf');

/* Capability matrix honesty */
const cold = bots.buildCapabilityMatrix({ assignments: {}, serverStatus: null });
check('13 rows STAR + 12 tribe', cold.length === 13 && cold[0].name === 'STAR');
check('execution NOT_CONNECTED for every bot',
  cold.every((r) => r.cells.Execution.state === 'NOT_CONNECTED'));
check('unmeasured server: no SERVER_TICK, no LIVE',
  cold.every((r) => Object.values(r.cells).every((c) => c.state !== 'SERVER_TICK' && c.state !== 'LIVE')));
check('unassigned tribe reads UNASSIGNED', cold.slice(1).every((r) => r.assignment === 'UNASSIGNED'));
check('every cell has evidence note',
  cold.every((r) => bots.CAPABILITY_DOMAINS.every((d) => r.cells[d].note.length > 10)));
const measured = bots.buildCapabilityMatrix({
  assignments: { 'tribe-judah': { currentRole: 'Risk', currentTask: null } },
  serverStatus: { state: 'RUNNING_ON_SCHEDULE', tickCount: 7, lastRunAt: '2026-12-12T09:00:00Z', latest: null, runtime: 'NETLIFY_FUNCTION', scheduleCron: '*/15 * * * *', execution: 'DISABLED' },
  runningPrincipalIds: ['tribe-gad'],
});
check('measured ticks upgrade research/practice to SERVER_TICK',
  measured.every((r) => r.cells.Research.state === 'SERVER_TICK' && r.cells['DEX Practice'].state === 'SERVER_TICK'));
check('measured ticks never upgrade execution',
  measured.every((r) => r.cells.Execution.state === 'NOT_CONNECTED'));
check('running bot monitoring LIVE (measured only)',
  measured.find((r) => r.botId === 'tribe-gad').cells.Monitoring.state === 'LIVE');
check('assigned role shown', measured.find((r) => r.botId === 'tribe-judah').assignment.includes('Risk'));
const notYet = bots.buildCapabilityMatrix({
  assignments: {},
  serverStatus: { state: 'NOT_YET_RUN', tickCount: 0, lastRunAt: null, latest: null, runtime: 'NETLIFY_FUNCTION', scheduleCron: '*/15 * * * *', execution: 'DISABLED' },
});
check('NOT_YET_RUN server claims no SERVER_TICK',
  notYet.every((r) => Object.values(r.cells).every((c) => c.state !== 'SERVER_TICK')));
check('capability honesty guard clean', bots.capabilityHonestyViolations(cold).length === 0,
  bots.capabilityHonestyViolations(cold).join(','));

finish(report());
