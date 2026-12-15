// Globe X + Meaning Stars depth (2026-12-13): recorded-event
// history/freshness, measured universe + density counts, recorded
// constellations, STAR compound filtering, Globe X layer readiness
// / verb coverage / mode-layer availability. Honest states only:
// UNKNOWN never zero, no score, red CONFIRMED+ACTIVE only, green
// sourced recorded only, canonical Tribe, STAR he/him.
// Run from repo root: node scripts/globe-meaning-stars-depth-test.mjs
import { readFileSync } from 'node:fs';
import { makeChecks, loadBundled, finish } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('Globe X + Meaning Stars depth');
const d = await loadBundled(
  'packages/knowledge-data/src/meaning-stars-depth.ts', 'meaning-stars-depth');
const ms = await loadBundled(
  'packages/knowledge-data/src/meaning-stars.ts', 'meaning-stars-depth-base');
const layer = readFileSync('src/worlds/MeaningStarsLayer.tsx', 'utf8');
const panel = readFileSync('src/worlds/GlobeXPanel.tsx', 'utf8');
const pkg = JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'));

const ev = (patch) => ({
  id: 'e1', starId: 's1', meaning: 'intelligence', twinkle: 'double',
  priority: 'NOTED', category: 'research', status: 'recorded',
  source: 'recorded store', timestamp: '2026-12-13T10:00:00Z',
  foundBy: 'JUDAH', ...patch,
});
const red = ev({ id: 'e2', meaning: 'alert', twinkle: 'beacon',
  priority: 'HIGH_PRIORITY', confirmed: true, active: true,
  timestamp: '2026-12-13T11:00:00Z', foundBy: 'UNASSIGNED' });
const fakeRed = ev({ id: 'e3', meaning: 'alert', priority: 'HIGH_PRIORITY' });
const greenNoAmount = ev({ id: 'e4', meaning: 'earnings' });

// --- event history depth ---
const hist = d.starEventHistory('s1', [ev({}), red, fakeRed, greenNoAmount]);
check('history keeps valid events newest-first',
  hist.events.map((e) => e.id).join(',') === 'e2,e1');
check('history reports rejected events with violation codes, never hides them',
  hist.rejected.length === 2
  && hist.rejected.some((r) => r.violations.includes('red-without-confirmed-active'))
  && hist.rejected.some((r) => r.violations
    .includes('green-without-recorded-amount-or-confirmed-success')));
check('no events handed in = UNKNOWN count (null), never claimed zero',
  d.starEventHistory('nope', []).recordedEventCount === null);
const merged = d.mergeStarEvents([ev({}), red], [ev({}), fakeRed]);
check('merge dedupes by id and reports invalid',
  merged.events.length === 2 && merged.rejected.length === 1);

// --- freshness (qualitative, no score) ---
const now = new Date('2026-12-13T12:00:00Z');
check('freshness today/recent/stale/unknown',
  d.starFreshness('2026-12-13T10:00:00Z', now).freshness === 'RECORDED_TODAY'
  && d.starFreshness('2026-12-10T10:00:00Z', now).freshness === 'RECORDED_RECENT'
  && d.starFreshness('2026-11-01T10:00:00Z', now).freshness === 'RECORDED_STALE'
  && d.starFreshness('UNKNOWN', now).freshness === 'UNKNOWN'
  && d.starFreshness('2027-01-01T00:00:00Z', now).freshness === 'UNKNOWN');

// --- measured universe + density counts ---
const states = [
  ms.resolveMeaningStar('s1', [red]),
  ms.resolveMeaningStar('s2', [ev({ id: 'e5', starId: 's2' })]),
  ms.resolveMeaningStar('s3', []),
];
const sum = d.summarizeStarUniverse(states);
check('universe summary measured from handed-in states only',
  sum.totalRecordedStars === 3 && sum.byMeaning.alert === 1
  && sum.byMeaning.intelligence === 1 && sum.byMeaning.neutral === 1
  && sum.byMeaning.earnings === 0 && sum.withRecordedAmount === 0
  && sum.byPriority.UNKNOWN === 1 && sum.byFoundBy.JUDAH === 1);
check('empty universe invents no colour',
  d.summarizeStarUniverse([]).totalRecordedStars === 0);
const dc = d.densityCounts(states);
check('density counts measured per density',
  dc.length === 4
  && dc.find((x) => x.density === 'standard').visible === 3
  && dc.find((x) => x.density === 'minimal').visible === 1
  && dc.find((x) => x.density === 'intelligence-universe').state === 'PLANNED');

// --- recorded constellations ---
const good = d.recordedConstellationsFromGroups([{
  id: 'c1', label: 'Recorded security alerts', relation: 'shared-domain',
  provenance: 'recorded alert store on this device',
  starIds: ['s1', 's2', 's3'],
}]);
check('provenance-carrying recorded group becomes RECORDED constellation',
  good.constellations.length === 1
  && ms.constellationDrawState(good.constellations[0]) === 'DRAW_RECORDED');
const bad = d.recordedConstellationsFromGroups([
  { id: 'c2', label: 'x', relation: 'r', provenance: '', starIds: ['a', 'b', 'c'] },
  { id: 'c3', label: 'x', relation: 'r', provenance: 'recorded', starIds: ['a', 'b'] },
  { id: 'c4', label: 'x', relation: 'r', provenance: 'EXAMPLE_STRUCTURE shape', starIds: ['a', 'b', 'c'] },
]);
check('unprovenanced / undersized / example groups rejected, never padded',
  bad.constellations.length === 0 && bad.rejected.length === 3);
const resolved = d.constellationMembersResolved(good.constellations[0], states);
check('constellation members resolve; missing would read UNKNOWN',
  resolved.hub.starId === 's1' && resolved.members.length === 2
  && resolved.unknownStarIds.length === 0
  && d.constellationMembersResolved(
    { ...good.constellations[0], memberStarIds: ['ghost', 's2'] }, states)
    .unknownStarIds.join() === 'ghost');

// --- STAR compound filtering ---
const q1 = d.parseStarQuery('show only red high priority stars');
check('compound: red + high priority',
  q1.understood && q1.filter === 'alert' && q1.minPriority === 'HIGH_PRIORITY'
  && d.applyStarQuery(states, q1).map((s) => s.starId).join() === 's1');
const q2 = d.parseStarQuery('purple stars found by JUDAH');
check('compound: purple + found by canonical JUDAH',
  q2.filter === 'intelligence' && q2.foundBy === 'JUDAH'
  && d.applyStarQuery(states, q2).map((s) => s.starId).join() === 's2');
check('"STAR show only green stars" stays a colour filter (STAR = assistant)',
  d.parseStarQuery('STAR show only green stars').foundBy === null
  && d.parseStarQuery('STAR show only green stars').filter === 'earnings');
check("found by STAR parses when explicit",
  d.parseStarQuery('stars found by STAR').foundBy === 'STAR');
const gib = d.parseStarQuery('make it sparkle sideways');
check('ununderstood compound query changes nothing',
  !gib.understood && d.applyStarQuery(states, gib).length === 3);

// --- Globe X depth polish ---
const readiness = d.globeXLayerReadiness({ bot: 13, delivery: 5, crypto: null });
check('readiness: measured bot rows, UNKNOWN unmeasured, NOT_CONNECTED stays',
  readiness.length === 12
  && readiness.find((r) => r.id === 'bot').readiness === 'RECORDED_ROWS'
  && readiness.find((r) => r.id === 'delivery').readiness === 'NOT_CONNECTED'
  && readiness.find((r) => r.id === 'crypto').readiness === 'UNKNOWN'
  && readiness.find((r) => r.id === 'crypto').flatMapPins === 'never'
  && readiness.every((r) => r.state !== 'LIVE'));
check('measured zero is RECORDED_EMPTY, distinct from UNKNOWN',
  d.globeXLayerReadiness({ bot: 0 }).find((r) => r.id === 'bot')
    .readiness === 'RECORDED_EMPTY');
const verbs = d.globeXVerbCoverage();
check('verb coverage: 8 verbs, execute under command, none self-LIVE',
  verbs.length === 8 && verbs.every((v) => v.state !== 'LIVE')
  && verbs.find((v) => v.verb === 'command').actionIds.includes('cmd-execute'));
check('mode+layer availability keeps NOT_CONNECTED and SIMULATION honest',
  d.globeXModeLayerAvailability('mode-live', 'delivery').state === 'NOT_CONNECTED'
  && d.globeXModeLayerAvailability('mode-free-roam', 'crypto').state === 'SIMULATION'
  && d.globeXModeLayerAvailability('nope', 'bot').state === 'UNKNOWN');

// --- integrity + wiring ---
check('depth contract violations empty', d.meaningStarsDepthViolations().length === 0);
check('package export wired', pkg.exports['./meaning-stars-depth']
  === './src/meaning-stars-depth.ts');
check('MeaningStarsLayer wires summary/freshness/recorded constellations/compound query',
  layer.includes('summarizeStarUniverse') && layer.includes('starFreshness')
  && layer.includes('recordedConstellationsFromGroups')
  && layer.includes('parseStarQuery'));
check('GlobeXPanel wires readiness + verb coverage',
  panel.includes('globeXLayerReadiness') && panel.includes('globeXVerbCoverage'));
check('no score field in depth module',
  !/score\s*[:=]/.test(readFileSync(
    'packages/knowledge-data/src/meaning-stars-depth.ts', 'utf8')));

// --- botsfix depth/fixes ---
const slices2 = await loadBundled(
  'packages/knowledge-data/src/world-globe-x-slices.ts', 'globex-slices-fix');
check('chain root UNKNOWN without provenance, RECORDED only with it',
  slices2.relationshipChain('Ethereum')[0].state === 'UNKNOWN'
  && slices2.relationshipChain(null)[0].state === 'UNKNOWN'
  && slices2.relationshipChain('Ethereum', {}, 'entity-data seed')[0].state === 'RECORDED');
check('panel chain follows focus, not hardcoded Ethereum',
  panel.includes('relationshipChain(focusLabel)')
  && !panel.includes("relationshipChain('Ethereum')"));
check('travel verb (SIMULATION) and transport mode (NOT_CONNECTED) coexist',
  (() => { const s = slices2.validateGlobeXSession(
      { travelVerbId: 'travel-sail', travelModeId: 'sel-boat-ferry' });
    const legacy = slices2.validateGlobeXSession({ travelModeId: 'travel-fly' });
    return s.travelVerbId === 'travel-sail' && s.travelModeId === 'sel-boat-ferry'
      && legacy.travelVerbId === 'travel-fly' && legacy.travelModeId === null
      && slices2.gtadwiyModeLines(s).join(' ').includes('routing NOT_CONNECTED'); })());
check('every operating verb has a wired action incl. monitor + build',
  d.globeXVerbCoverage().every((c) => c.actionIds.length > 0)
  && d.globeXVerbCoverage().find((c) => c.verb === 'monitor').actionIds.includes('cmd-monitor')
  && d.globeXVerbCoverage().find((c) => c.verb === 'build').actionIds.includes('cmd-build-status'));
check('sortRecordedStars priority then recency, UNKNOWN last, no score field',
  (() => { const mk = (starId, priority, timestamp) => ms.resolveMeaningStar(starId,
      [{ ...ev({}), id: starId, starId, priority, timestamp }], 'research');
    const sorted = d.sortRecordedStars([
      mk('a', 'WATCHING', '2026-12-13T12:00:00Z'),
      mk('b', 'HIGH_PRIORITY', '2026-12-01T00:00:00Z'),
      mk('c', 'NOTED', 'not-a-date')]);
    return sorted.map((s) => s.starId).join(',') === 'b,a,c'
      && !('score' in sorted[0]); })());
check('resolveStarView: cleared query cannot override colour filter',
  (() => { const states = [ms.resolveMeaningStar('s1', [ev({})], 'research')];
    const q = d.parseStarQuery('show only red stars');
    const withQ = d.resolveStarView({ states, density: 'standard', filter: 'all', query: q });
    const cleared = d.resolveStarView({ states, density: 'standard', filter: 'intelligence', query: null });
    return withQ.visible.length === 0 && cleared.visible.length === 1
      && layer.includes('CLEAR STAR QUERY') && layer.includes('resolveStarView'); })());
check('positional hub honesty label: contract constant + layer renders it',
  typeof d.POSITIONAL_HUB_LABEL === 'string'
  && /positional only/i.test(d.POSITIONAL_HUB_LABEL)
  && /first recorded member/i.test(d.POSITIONAL_HUB_LABEL)
  && /not a leader/i.test(d.POSITIONAL_HUB_LABEL)
  && layer.includes('POSITIONAL_HUB_LABEL')
  && layer.includes('positional hub + 2 recorded members'));
check('hub is positional: first recorded member becomes hub, order decides',
  good.constellations[0].hubStarId === 's1'
  && d.recordedConstellationsFromGroups([{
    id: 'c9', label: 'x', relation: 'r', provenance: 'recorded store',
    starIds: ['s3', 's1', 's2'],
  }]).constellations[0].hubStarId === 's3');
check('crypto globe duplicate-text keys fixed',
  !readFileSync('src/worlds/CryptoGlobe58.tsx', 'utf8').includes('key={e}'));

finish(report);
