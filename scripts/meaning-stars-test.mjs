// Intelligent Meaning Stars — contract + Crypto Globe integration:
// neutral default, provenance-gated colour/twinkle shifts, red only
// CONFIRMED + ACTIVE, no unsourced yield/earnings, canonical
// found-by, density modes, constellation example, recorded-state
// derivation, glass-card markers, counts preserved.
// Run from repo root: node scripts/meaning-stars-test.mjs
import { readFileSync } from 'node:fs';
import { makeChecks, loadBundled, finish } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('Meaning Stars');
const ms = await loadBundled('packages/knowledge-data/src/meaning-stars.ts', 'meaning-stars');
const ev = await loadBundled('src/meaning-star-events.ts', 'meaning-star-events');
const globe = readFileSync('src/worlds/CryptoGlobe58.tsx', 'utf8');
const pkg = JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'));
const shim = readFileSync('src/meaning-stars.ts', 'utf8');

check('contract integrity violations empty', ms.meaningStarsViolations().length === 0,
  ms.meaningStarsViolations().join(','));
check('found-by canonical STAR + 12 Tribe + UNASSIGNED, no Angels',
  ms.MEANING_STAR_FOUND_BY.join(',') ===
  'STAR,JUDAH,REUBEN,GAD,ASHER,NAPHTALI,MANASSEH,SIMEON,LEVI,ISSACHAR,ZEBULUN,JOSEPH,BENJAMIN,UNASSIGNED');
check('colour meanings complete in Daniel order',
  ms.MEANING_STAR_COLOURS.map((c) => c.meaning).join(',') ===
  'neutral,opportunity,earnings,infrastructure,intelligence,attention,alert,watching');
check('colour law fills: green #32D74B, violet #8B5CFF, neutral white, rim #00B7FF',
  ms.meaningStarColour('earnings').fill === '#32D74B' &&
  ms.meaningStarColour('intelligence').fill === '#8B5CFF' &&
  ms.meaningStarColour('neutral').fill === '#FFFFFF' &&
  ms.MEANING_STAR_COLOURS.every((c) => c.rim === '#00B7FF'));
check('twinkle behaviours: slow/double/pulsing-glow/rapid-pulse/beacon',
  ms.MEANING_STAR_TWINKLES.map((t) => t.twinkle).join(',') ===
  'slow,double,pulsing-glow,rapid-pulse,beacon' &&
  ms.MEANING_STAR_TWINKLES.every((t) => t.className.startsWith('mstar-twinkle-')));
check('density modes Minimal/Standard/Advanced/Intelligence Universe, none LIVE',
  ms.MEANING_STAR_DENSITIES.map((d) => d.label).join('/') ===
  'Minimal/Standard/Advanced/Intelligence Universe' &&
  ms.MEANING_STAR_DENSITIES.every((d) => d.state !== 'LIVE') &&
  ms.MEANING_STAR_DENSITIES.find((d) => d.id === 'standard').state === 'RECORDED');
check('priorities qualitative only, no numeric score field in contract',
  ms.MEANING_STAR_PRIORITIES.join(',') ===
  'WATCHING,NOTED,ACTION_SUGGESTED,ATTENTION,HIGH_PRIORITY');

const base = {
  id: 'e1', starId: 'swap', meaning: 'intelligence', twinkle: 'double',
  priority: 'NOTED', category: 'Trading', status: 'PRACTICED — recorded',
  source: 'mti6_dex_practice_v1', timestamp: '2026-12-13T10:00:00.000Z',
  foundBy: 'JUDAH',
};
check('valid recorded event passes', ms.isValidMeaningStarEvent(base));
check('event without provenance rejected',
  ms.meaningStarEventViolations({ ...base, source: '' }).includes('missing-provenance-source') &&
  ms.meaningStarEventViolations({ ...base, timestamp: '' })
    .includes('missing-or-invalid-provenance-timestamp'));
check('non-canonical found-by rejected (role name / Angel)',
  ms.meaningStarEventViolations({ ...base, foundBy: 'Research Bot' })
    .some((v) => v.startsWith('found-by-not-canonical')) &&
  ms.meaningStarEventViolations({ ...base, foundBy: 'MICHAEL' })
    .some((v) => v.startsWith('found-by-not-canonical')));
check('red without confirmed+active rejected; confirmed+active passes',
  ms.meaningStarEventViolations({ ...base, meaning: 'alert', twinkle: 'beacon', priority: 'HIGH_PRIORITY' })
    .includes('red-without-confirmed-active') &&
  ms.meaningStarEventViolations({ ...base, meaning: 'alert', confirmed: true, active: false })
    .includes('red-without-confirmed-active') &&
  ms.isValidMeaningStarEvent({ ...base, meaning: 'alert', twinkle: 'beacon', priority: 'HIGH_PRIORITY', confirmed: true, active: true }));
check('unsourced yield/APY/earnings/score fields rejected',
  ['yieldPct', 'apy', 'earnings', 'score'].every((f) =>
    ms.meaningStarEventViolations({ ...base, [f]: 12.5 })
      .includes(`unsourced-figure-field:${f}`)));
check('green without recorded amount/confirmed success rejected; sourced amount passes',
  ms.meaningStarEventViolations({ ...base, meaning: 'earnings' })
    .includes('green-without-recorded-amount-or-confirmed-success') &&
  ms.isValidMeaningStarEvent({ ...base, meaning: 'earnings', recordedAmount: {
    amount: 4.25, unit: 'USD', source: 'recorded wallet observation',
    recordedAt: '2026-12-13T10:00:00.000Z' } }) &&
  ms.meaningStarEventViolations({ ...base, meaning: 'earnings', recordedAmount: {
    amount: 4.25, unit: 'USD', source: '', recordedAt: '' } })
    .includes('recorded-amount-without-provenance'));
check('beacon requires HIGH_PRIORITY',
  ms.meaningStarEventViolations({ ...base, twinkle: 'beacon' })
    .includes('beacon-without-high-priority'));

const neutral = ms.resolveMeaningStar('swap', [], 'Trading');
check('no event = neutral white/electric-blue, slow, UNKNOWN fields, no amount',
  neutral.meaning === 'neutral' && neutral.fill === '#FFFFFF' &&
  neutral.rim === '#00B7FF' && neutral.twinkle === 'slow' &&
  neutral.foundBy === 'UNKNOWN' && neutral.source === 'UNKNOWN' &&
  neutral.recordedAmount === null && neutral.category === 'Trading');
check('invalid event never shifts a star',
  ms.resolveMeaningStar('swap', [{ ...base, meaning: 'alert' }]).meaning === 'neutral');
const resolved = ms.resolveMeaningStar('swap', [
  { ...base, id: 'low', meaning: 'watching', priority: 'WATCHING', timestamp: '2026-12-13T12:00:00.000Z' },
  { ...base, id: 'high', meaning: 'attention', twinkle: 'rapid-pulse', priority: 'ATTENTION', timestamp: '2026-12-13T09:00:00.000Z' },
]);
check('highest qualitative priority wins over newest',
  resolved.eventId === 'high' && resolved.fill === '#FF9500' &&
  resolved.twinkleClass === 'mstar-twinkle-rapid');

check('constellation example is structure-only, provenance-gated',
  ms.MEANING_STAR_CONSTELLATION_EXAMPLE.hubStarId === 'ethereum' &&
  ms.MEANING_STAR_CONSTELLATION_EXAMPLE.memberStarIds.join(',') === 'aave,uniswap,lido,curve' &&
  ms.MEANING_STAR_CONSTELLATION_EXAMPLE.state === 'EXAMPLE_STRUCTURE' &&
  ms.constellationViolations(ms.MEANING_STAR_CONSTELLATION_EXAMPLE).length === 0 &&
  ms.constellationViolations({ ...ms.MEANING_STAR_CONSTELLATION_EXAMPLE, state: 'RECORDED' })
    .includes('recorded-with-example-provenance'));

// Recorded-state derivation (src/meaning-star-events.ts)
check('no recorded state = no events (star stays neutral)',
  ev.meaningStarEventsForWorkspace({ workspaceId: 'swap', category: 'Trading', mastery: 'UNDISCOVERED' }).length === 0);
const visitEv = ev.meaningStarEventsForWorkspace({
  workspaceId: 'swap', category: 'Trading', mastery: 'DISCOVERED',
  visit: { count: 2, firstAt: '2026-12-12T10:00:00.000Z', lastAt: '2026-12-13T10:00:00.000Z' },
});
check('recorded visit -> white watching/double with provenance',
  visitEv.length === 1 && visitEv[0].meaning === 'watching' &&
  visitEv[0].twinkle === 'double' && ms.isValidMeaningStarEvent(visitEv[0]));
const practiceEv = ev.meaningStarEventsForWorkspace({
  workspaceId: 'swap', category: 'Trading', mastery: 'SEASONED',
  outcomes: [{ id: 'o1', at: '2026-12-13T10:00:00.000Z', workspaceId: 'swap',
    kind: 'quote-check', principal: 'GAD', state: 'OBSERVED', source: 'dex practice store' }],
});
check('recorded OBSERVED practice -> purple intelligence/pulsing-glow, found-by GAD',
  practiceEv[0].meaning === 'intelligence' && practiceEv[0].twinkle === 'pulsing-glow' &&
  practiceEv[0].foundBy === 'GAD' && ms.isValidMeaningStarEvent(practiceEv[0]));
const gapEv = ev.meaningStarEventsForWorkspace({
  workspaceId: 'swap', category: 'Trading', mastery: 'PRACTICED',
  outcomes: [{ id: 'o2', at: '2026-12-13T10:00:00.000Z', workspaceId: 'swap',
    kind: 'quote-check', principal: 'GAD', state: 'NO_DATA', source: 'dex practice store' }],
});
check('recorded NO_DATA practice -> orange attention/rapid-pulse, never red/green',
  gapEv[0].meaning === 'attention' && gapEv[0].twinkle === 'rapid-pulse');
const gatedEv = ev.meaningStarEventsForWorkspace({
  workspaceId: 'gamefi', category: 'Specialized Economies', mastery: 'UNDISCOVERED',
  structured: { state: 'OWNER_GATED', tribe: 'SIMEON', gap: 'Owner-gated seat.' },
});
check('structured OWNER_GATED -> orange attention, registry provenance, found-by SIMEON',
  gatedEv[0].meaning === 'attention' && gatedEv[0].foundBy === 'SIMEON' &&
  gatedEv[0].timestamp === '2026-12-12' && ms.isValidMeaningStarEvent(gatedEv[0]));
check('derivation never emits gold/green/blue/red today (PLANNED wiring)',
  ![...visitEv, ...practiceEv, ...gapEv, ...gatedEv]
    .some((e) => ['opportunity', 'earnings', 'infrastructure', 'alert'].includes(e.meaning)));

// Component markers
check('package export + web shim single home',
  pkg.exports['./meaning-stars'] === './src/meaning-stars.ts' &&
  shim.includes("export * from '../packages/knowledge-data/src/meaning-stars'"));
check('CryptoGlobe58 resolves stars from recorded events only',
  globe.includes('resolveMeaningStar') &&
  globe.includes('meaningStarEventsForWorkspace') &&
  globe.includes('loadProgress().visits') &&
  globe.includes('loadPracticeState().outcomes') &&
  globe.includes('structuredPanelFor(w.id)'));
check('star fill/twinkle from resolved state, neutral comment, electric-blue line kept',
  globe.includes('fill={star.fill}') && globe.includes('className={star.twinkleClass}') &&
  globe.includes('neutral white/electric-blue until') &&
  globe.includes('stroke="#00CFFF"'));
check('five twinkle classes + prefers-reduced-motion disables all',
  ['mstar-twinkle-slow', 'mstar-twinkle-double', 'mstar-twinkle-glow',
   'mstar-twinkle-rapid', 'mstar-twinkle-beacon']
    .every((c) => globe.includes(`.${c} { animation:`)) &&
  globe.includes('@media (prefers-reduced-motion: reduce)'));
check('glass card: name/category/status/found-by/source/UNKNOWN yield, backdrop blur',
  globe.includes('backdrop-blur-md') && globe.includes('RECORDED STATUS:') &&
  globe.includes('FOUND BY:') && globe.includes('SOURCE:') &&
  globe.includes('UNKNOWN — no sourced recorded amount') &&
  globe.includes('onMouseEnter={() => setStarFocus(id)}') &&
  globe.includes('onFocus={() => setStarFocus(id)}'));
check('legend + Standard density label present',
  globe.includes('MEANING_STAR_COLOURS.map') &&
  globe.includes('Density: STANDARD (all 58 named)'));
check('logo centre, 58 pins, dropdown, phone grouped list preserved',
  globe.includes('Mti6GlobeMark') && globe.includes('ALL 58') &&
  globe.includes('Select one of the 58 crypto screens') &&
  globe.includes('ALL 58 SHOWN') && globe.includes('md:hidden'));
check('no yield %/APY figure rendered in component',
  !/APY|yieldPct|\d+(\.\d+)?%\s*(yield|APY)/i.test(globe.replace(/\/\*[\s\S]*?\*\//g, '')));
check('law string: UNKNOWN never zero, execution DISABLED, PREPARED cap',
  ms.MEANING_STARS_LAW.includes('UNKNOWN never zero') &&
  ms.MEANING_STARS_LAW.includes('execution DISABLED') &&
  ms.MEANING_STARS_LAW.includes('PREPARED'));

finish(report());
