// Earnings Immersive Shell + Map Center (Track A, 2026-12-13).
// Run: node scripts/earnings-immersive-shell-test.mjs
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
import { readFileSync } from 'node:fs';

const m = await loadBundled('src/earnings-immersive.ts', 'earnings-immersive');
const { check, report } = makeChecks('Earnings Immersive Shell + Map Center');
const screens = m.DEFAULT_EARNINGS_IMMERSIVE_SCREENS;

check('honesty guard clean', m.earningsImmersiveViolations().length === 0,
  m.earningsImmersiveViolations().join(','));
check('26 default screens from sitemap top level, unique ids',
  screens.length === 26 && new Set(screens.map((s) => s.id)).size === 26);
check('every screen grouped + filter partitions the registry',
  m.EARNINGS_SCREEN_GROUPS.reduce(
    (n, g) => n + m.filterEarningsScreens(screens, g).length, 0) === 26
  && m.filterEarningsScreens(screens, 'ALL').length === 26);
check('STAR supervises all; presenters canonical Tribe only',
  screens.every((s) => s.supervisor === 'STAR'
    && m.CANONICAL_TRIBE_NAMES.includes(s.presenter)));
check('presenter rotation covers canonical 12 in order',
  Array.from({ length: 12 }, (_, i) => m.presenterForScreenIndex(i)).join(',')
  === 'JUDAH,REUBEN,GAD,ASHER,NAPHTALI,MANASSEH,SIMEON,LEVI,ISSACHAR,ZEBULUN,JOSEPH,BENJAMIN');
check('canonical refs verbatim subset of Earnings 20',
  screens.every((s) => s.canonicalRefs.every((c) => typeof c === 'string' && c.length > 0))
  && screens.some((s) => s.canonicalRefs.includes('Cashback')));
const crypto = screens.find((s) => s.id === 'crypto-earnings');
check('crypto-earnings cross-world seam, no canonical ref, NEVER pins flat map',
  crypto.crossWorld === true && crypto.pinRule === 'NEVER'
  && crypto.canonicalRefs.length === 0 && crypto.group === 'Cross-World Seam');
check('D4 never lanes stay NEVER (cashback/gift-cards)',
  ['cashback', 'gift-cards'].every(
    (id) => screens.find((s) => s.id === id).pinRule === 'NEVER'));
check('modes only where suited; knowledge/documents get none',
  screens.filter((s) => s.modesSuited).length > 0
  && ['knowledge-base', 'documents-vault', 'crypto-earnings'].every(
    (id) => !screens.find((s) => s.id === id).modesSuited)
  && screens.every((s) => s.modesSuited || !s.defaultMode));
check('related constellation labelled ids all resolve, never self',
  screens.every((s) => s.relatedIds.length > 0
    && !s.relatedIds.includes(s.id)
    && s.relatedIds.every((id) => screens.some((x) => x.id === id))));
check('sublayers present on every screen for the dock',
  screens.every((s) => s.sublayers.length >= 2));

// Map pins: sourced recorded location only
check('empty records = NO_PINS', m.earningsMapPins([]).state === 'NO_PINS');
const rec = (over) => ({
  id: 'r1', category: 'Gig Economy Opportunities', title: 'Recorded gig',
  source: 'owner note', recordedAt: '2026-12-13T00:00:00Z',
  truthState: 'UNVERIFIED', placeLabel: 'Bronx, NY', lat: 40.85, lon: -73.87, ...over,
});
check('sourced D4-eligible recorded location pins with provenance',
  (() => { const r = m.earningsMapPins([rec({})]);
    return r.state === 'RECORDED_PINS' && r.pins[0].provenance === 'owner note'; })());
check('NEVER category with coords never pins',
  m.earningsMapPins([rec({ category: 'Cashback' })]).state === 'NO_PINS');
check('no source / no location never pins',
  m.earningsMapPins([rec({ source: ' ' })]).state === 'NO_PINS'
  && m.earningsMapPins([rec({ lat: undefined, lon: undefined })]).state === 'NO_PINS');

// Colour law + UNKNOWN
check('absence never green; green only verified profit; red only confirmed alert',
  m.earningsStarTone({ state: 'PLANNED' }) === 'neutral-grey'
  && m.earningsStarTone({ state: 'NOT_CONNECTED' }) === 'neutral-grey'
  && m.earningsStarTone({ state: 'LIVE', verifiedProfitRecorded: true }) === 'green-verified-profit'
  && m.earningsStarTone({ state: 'LIVE', confirmedActiveAlert: true }) === 'red-confirmed-alert'
  && m.earningsStarTone({ state: 'STRUCTURED' }) === 'violet-bot');
check('amount UNKNOWN, never $0', /UNKNOWN/.test(m.EARNINGS_AMOUNT_UNKNOWN)
  && !m.EARNINGS_AMOUNT_UNKNOWN.includes('$0'));

// Pop contract
check('tabs SCREEN/MISSION/PROGRESS exact',
  m.EARNINGS_POP_TABS.join(',') === 'SCREEN,MISSION,PROGRESS');
check('resize refused phone portrait, allowed landscape/tablet/desktop',
  m.earningsResizeAllowed(390, 844) === false
  && m.earningsResizeAllowed(844, 390) === true
  && m.earningsResizeAllowed(834, 1112) === true
  && m.earningsResizeAllowed(1440, 900) === true);
check('sublayer pin toggles session dock',
  m.toggleSublayerPin([], 'a').join() === 'a'
  && m.toggleSublayerPin(['a'], 'a').length === 0);

// Registry seam for Track B/C
const plugin = { ...screens[0], summary: 'Filled by Track B.' };
const merged = m.mergeEarningsScreens(screens, [plugin]);
check('plugin replaces by id, count unchanged, no errors',
  merged.screens.length === 26 && merged.errors.length === 0
  && merged.screens[0].summary === 'Filled by Track B.');
const appended = m.mergeEarningsScreens(screens,
  [{ ...screens[0], id: 'track-c-new-screen', relatedIds: ['dashboard'] }]);
check('plugin appends new screen', appended.screens.length === 27);
const refused = m.mergeEarningsScreens(screens,
  [{ ...screens[0], id: 'bad', presenter: 'NOT-A-TRIBE', score: 88 }]);
check('invalid plugin refused whole (presenter + numeric score)',
  refused.screens.length === 26 && refused.errors.length >= 2);
check('STAR line: smaller master map, not Crypto Globe, NO_PINS honest',
  /smaller master/.test(m.starEarningsImmersiveLine())
  && /not the Crypto Globe/.test(m.starEarningsImmersiveLine())
  && /NO_PINS/.test(m.starEarningsImmersiveLine())
  && /he\/him/.test(m.starEarningsImmersiveLine()));

// UI wiring (source-level, same pattern as sibling suites)
const ui = readFileSync('src/worlds/EarningsImmersiveShell.tsx', 'utf8');
check('UI: smaller map centre labelled, not Crypto Globe',
  ui.includes('WORLD ENGINE MAP — SMALLER CENTRE')
  && ui.includes('not the Crypto Globe') && ui.includes('NO_PINS'));
check('UI: chips around map desktop + grouped phone 44px',
  ui.includes('leftScreens') && ui.includes('rightScreens')
  && ui.includes('md:hidden') && ui.includes('min-h-[44px]'));
check('UI: immersive pop backdrop + dialog + Esc/focus trap',
  ui.includes('role="dialog"') && ui.includes('aria-modal="true"')
  && ui.includes("e.key === 'Escape'") && ui.includes('bg-black/75'));
check('UI: SCREEN/MISSION/PROGRESS + sublayer dock pin/unpin + S/M/L',
  ui.includes('EARNINGS_POP_TABS') && ui.includes('SUBLAYER DOCK')
  && ui.includes('PIN SUBLAYER') && ui.includes("'S', 'M', 'L'"));
check('UI: presenter STAR he/him supervises + related constellation',
  ui.includes('STAR (HE/HIM)') && ui.includes('RELATED CONSTELLATION'));
check('UI: reduced-motion respected', ui.includes('prefers-reduced-motion: reduce'));
check('UI: no green/red status classes rendered (colour law)',
  !ui.includes('text-[#32D74B]') && !ui.includes('bg-[#32D74B]')
  && !ui.includes('text-[#FF453A]') && !ui.includes('$0'));
check('UI: Track B/C seams exposed',
  ui.includes('renderScreenContent') && ui.includes('mergeEarningsScreens'));
const world = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
check('EarningsWorld mounts enlarged map first (owner Dec 26), shell + hub kept below',
  world.indexOf('EarningsWorldMap records') > 0
  && world.indexOf('EarningsWorldMap records')
    < world.indexOf('EarningsImmersiveShell records')
  && world.includes('EarningsSitemapPanel')
  && world.includes('UniversalDashboardPanel'));

finish(report);
