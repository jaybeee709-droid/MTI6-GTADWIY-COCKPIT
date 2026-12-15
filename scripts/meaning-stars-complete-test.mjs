// Intelligent Meaning Stars Tracks 2–4: World Globe layer + STAR
// filtering + density + constellations, Daily Victory + Anti-Fake-Win
// + celebrations + badges + evolution, doctrine + Expo panel +
// settings contract. Run from repo root:
//   node scripts/meaning-stars-complete-test.mjs
import { readFileSync } from 'node:fs';
import { makeChecks, loadBundled, finish } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('Meaning Stars complete (Tracks 2-4)');
const ms = await loadBundled('packages/knowledge-data/src/meaning-stars.ts', 'meaning-stars');
const vic = await loadBundled('packages/knowledge-data/src/meaning-stars-victory.ts', 'meaning-stars-victory');
const layer = readFileSync('src/worlds/MeaningStarsLayer.tsx', 'utf8');
const core = readFileSync('src/worlds/WorldGlobe-core.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/MeaningStarsPanel.tsx', 'utf8');
const globeScreen = readFileSync('mobile/src/screens/GlobeScreen.tsx', 'utf8');
const doc = readFileSync('docs/MEANING-STARS.md', 'utf8');
const pkg = JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'));

// --- STAR filtering (Track 2) ---
check('STAR understands "show only green stars" -> earnings',
  ms.parseMeaningStarFilterCommand('show only green stars').filter === 'earnings' &&
  ms.parseMeaningStarFilterCommand('STAR show only the green stars please').understood);
check('STAR understands "show only red stars" -> alert',
  ms.parseMeaningStarFilterCommand('show only red stars').filter === 'alert');
check('STAR gold/purple/orange/all commands parse',
  ms.parseMeaningStarFilterCommand('only gold').filter === 'opportunity' &&
  ms.parseMeaningStarFilterCommand('purple research stars').filter === 'intelligence' &&
  ms.parseMeaningStarFilterCommand('show all stars').filter === 'all');
const gib = ms.parseMeaningStarFilterCommand('make it sparkle sideways');
check('ununderstood command leaves filter unchanged and says so',
  !gib.understood && gib.filter === 'all' && gib.reply.includes('Filter unchanged'));
const states = [
  ms.resolveMeaningStar('a', []),
  ms.resolveMeaningStar('b', [{
    id: 'e', starId: 'b', meaning: 'alert', twinkle: 'beacon', priority: 'HIGH_PRIORITY',
    category: 'security', status: 'CONFIRMED + ACTIVE', source: 'alert store',
    timestamp: '2026-12-13T10:00:00.000Z', foundBy: 'UNASSIGNED', confirmed: true, active: true,
  }]),
];
check('filter applies by meaning; green filter matches no invented green',
  ms.applyMeaningStarFilter(states, 'alert').length === 1 &&
  ms.applyMeaningStarFilter(states, 'earnings').length === 0 &&
  ms.applyMeaningStarFilter(states, 'all').length === 2);

// --- Density + constellations ---
check('density Minimal hides neutral/low, Standard keeps all',
  ms.applyMeaningStarDensity(states, 'minimal').visible.length === 1 &&
  ms.applyMeaningStarDensity(states, 'standard').visible.length === 2 &&
  !ms.applyMeaningStarDensity(states, 'standard').showConstellations);
const adv = ms.applyMeaningStarDensity(states, 'advanced');
const uni = ms.applyMeaningStarDensity(states, 'intelligence-universe');
check('Advanced/Intelligence Universe show constellations, add no stars',
  adv.showConstellations && uni.showConstellations &&
  uni.visible.length === 2 && uni.state === 'PLANNED' &&
  uni.note.includes('no extra stars invented'));
check('constellation example EXAMPLE_ONLY, recorded draws, invalid rejected',
  ms.constellationDrawState(ms.MEANING_STAR_CONSTELLATION_EXAMPLE) === 'EXAMPLE_ONLY' &&
  ms.constellationDrawState({ ...ms.MEANING_STAR_CONSTELLATION_EXAMPLE, state: 'RECORDED', provenance: 'recorded edge registry 2026-12-13' }) === 'DRAW_RECORDED' &&
  ms.constellationDrawState({ ...ms.MEANING_STAR_CONSTELLATION_EXAMPLE, provenance: '' }) === 'REJECTED');
check('density states honest: minimal/standard/advanced RECORDED, universe PLANNED',
  ms.MEANING_STAR_DENSITIES.map((d) => d.state).join(',') === 'RECORDED,RECORDED,RECORDED,PLANNED');

// --- Anti-Fake-Win (Track 3) ---
const win = {
  id: 'w1', starId: 'swap', kind: 'realized', verified: true,
  netAmount: { amount: 12.5, unit: 'USD', source: 'recorded settlement', recordedAt: '2026-12-13T15:00:00.000Z' },
  source: 'recorded outcome registry', timestamp: '2026-12-13T15:00:00.000Z', foundBy: 'JUDAH',
};
check('verified recorded net-positive realized outcome is green-eligible',
  vic.evaluateRecordedOutcome(win).greenEligible);
for (const kind of ['unrealized', 'projected', 'simulated', 'practice', 'success']) {
  check(`${kind} outcome never celebrated (Anti-Fake-Win)`,
    !vic.evaluateRecordedOutcome({ ...win, kind }).greenEligible);
}
check('unverified / net-negative / no-amount / Angel found-by rejected',
  !vic.evaluateRecordedOutcome({ ...win, verified: false }).greenEligible &&
  !vic.evaluateRecordedOutcome({ ...win, netAmount: { ...win.netAmount, amount: -1 } }).greenEligible &&
  !vic.evaluateRecordedOutcome({ ...win, netAmount: { ...win.netAmount, amount: 0 } }).greenEligible &&
  !vic.evaluateRecordedOutcome({ ...win, netAmount: undefined }).greenEligible &&
  !vic.evaluateRecordedOutcome({ ...win, foundBy: 'MICHAEL' }).greenEligible);
check('red only CONFIRMED + ACTIVE; partial is orange attention',
  vic.evaluateRecordedOutcome({ ...win, confirmed: true, active: true }).riskMeaning === 'alert' &&
  vic.evaluateRecordedOutcome({ ...win, confirmed: true }).riskMeaning === 'attention' &&
  vic.evaluateRecordedOutcome({ ...win, active: true }).riskMeaning === 'attention' &&
  vic.evaluateRecordedOutcome(win).riskMeaning === null);

// --- Daily Victory ---
const settings = vic.MEANING_STARS_SETTINGS_DEFAULT;
check('default Daily Victory 21:00 (9 PM), Standard density/celebration',
  settings.dailyVictory.hour === 21 && settings.dailyVictory.minute === 0 &&
  settings.density === 'standard' && settings.celebration === 'standard');
const baseline = { amount: 0, unit: 'USD', source: 'recorded start-of-day baseline', recordedAt: '2026-12-13T00:00:00.000Z' };
const noBase = vic.computeDailyVictory({ date: '2026-12-13', outcomes: [win], baseline: null, settings });
check('no baseline = NO_BASELINE, no celebration, UNKNOWN never zero',
  noBase.state === 'NO_BASELINE' && noBase.celebration.effects.length === 0 &&
  noBase.message.includes('UNKNOWN is never zero'));
const victory = vic.computeDailyVictory({ date: '2026-12-13', outcomes: [win], baseline, settings });
check('verified win above recorded baseline = VICTORY with celebration',
  victory.state === 'VICTORY' && victory.netByUnit.USD === 12.5 &&
  victory.celebration.effects.length > 0);
check('simulated-only day = NO_VERIFIED_WIN, rejected with reason',
  (() => {
    const r = vic.computeDailyVictory({ date: '2026-12-13', outcomes: [{ ...win, kind: 'simulated' }], baseline, settings });
    return r.state === 'NO_VERIFIED_WIN' && r.rejected[0].reasons.includes('simulated-never-celebrated');
  })());
check('other-day outcomes do not count; units never mixed',
  vic.computeDailyVictory({ date: '2026-12-14', outcomes: [win], baseline, settings }).state === 'NO_VERIFIED_WIN' &&
  vic.computeDailyVictory({
    date: '2026-12-13', baseline, settings,
    outcomes: [{ ...win, netAmount: { ...win.netAmount, unit: 'ETH' } }],
  }).state === 'NO_VERIFIED_WIN');
check('configurable time: not-yet-due before set time, disabled state',
  vic.computeDailyVictory({ date: '2026-12-13', outcomes: [win], baseline, settings, nowLocalTime: '20:59' }).state === 'NOT_YET_DUE' &&
  vic.computeDailyVictory({
    date: '2026-12-13', outcomes: [win], baseline,
    settings: { ...settings, dailyVictory: { enabled: false, hour: 21, minute: 0 } },
  }).state === 'DISABLED');
check('celebration levels Off/Minimal/Standard/Premium/Cinematic; Off = no effects on victory',
  vic.CELEBRATION_LEVELS.map((c) => c.label).join('/') === 'Off/Minimal/Standard/Premium/Cinematic' &&
  vic.computeDailyVictory({ date: '2026-12-13', outcomes: [win], baseline, settings: { ...settings, celebration: 'off' } }).celebration.effects.length === 0 &&
  vic.computeDailyVictory({ date: '2026-12-13', outcomes: [win], baseline, settings: { ...settings, celebration: 'cinematic', reducedMotion: true } })
    .celebration.effects.every((e) => e !== 'globe cinematic sweep'));

// --- Badges + evolution ---
const badges = vic.botGreenVictoryBadges([win, { ...win, id: 'w2', kind: 'simulated' }]);
check('badge only from eligible win, canonical holders, STAR first, no Angels/UNASSIGNED',
  badges[0].foundBy === 'STAR' && badges.length === 13 &&
  badges.find((b) => b.foundBy === 'JUDAH').badge === 'GREEN_VICTORY' &&
  badges.find((b) => b.foundBy === 'JUDAH').eligibleWins === 1 &&
  badges.every((b) => b.foundBy !== 'UNASSIGNED' && b.foundBy !== 'MICHAEL'));
check('evolution 1-5 from recorded counts; unknown stays UNKNOWN',
  vic.starEvolution({ recordedEventCount: 0, verifiedWinCount: 0 }).level === 1 &&
  vic.starEvolution({ recordedEventCount: 2, verifiedWinCount: 0 }).level === 2 &&
  vic.starEvolution({ recordedEventCount: 2, verifiedWinCount: 1 }).level === 3 &&
  vic.starEvolution({ recordedEventCount: 9, verifiedWinCount: 3 }).level === 4 &&
  vic.starEvolution({ recordedEventCount: 30, verifiedWinCount: 10 }).level === 5 &&
  vic.starEvolution({ recordedEventCount: null, verifiedWinCount: null }).level === null &&
  vic.STAR_EVOLUTION_LEVELS.length === 5);

// --- Settings contract ---
const norm = vic.normalizeMeaningStarsSettings({
  density: 'advanced', filter: 'earnings', celebration: 'premium',
  dailyVictory: { enabled: true, hour: 9, minute: 30 }, reducedMotion: false,
});
check('valid settings normalize through unchanged',
  norm.violations.length === 0 && norm.settings.dailyVictory.hour === 9 &&
  norm.settings.filter === 'earnings');
const bad = vic.normalizeMeaningStarsSettings({
  density: 'everything', filter: 'sparkly', celebration: 'loud',
  dailyVictory: { hour: 25, minute: 99 },
});
check('invalid settings fall back to defaults with named violations',
  bad.settings.density === 'standard' && bad.settings.dailyVictory.hour === 21 &&
  bad.violations.length >= 5);

// --- Surface markers ---
check('package export for victory contract + doctrine present',
  pkg.exports['./meaning-stars-victory'] === './src/meaning-stars-victory.ts' &&
  doc.includes('Anti-Fake-Win') && doc.includes('NO_BASELINE') &&
  doc.includes('EXAMPLE_STRUCTURE') && doc.includes('53/58') &&
  doc.includes('IndexedDB stays v3'));
check('World Globe layer wired, recorded sources only, D6 noted',
  core.includes('<MeaningStarsLayer />') &&
  layer.includes('loadAngelStore') && layer.includes('isVerifiedActiveAlert') &&
  layer.includes('loadAssignments') && layer.includes('sphere-only (D6)') &&
  layer.includes('show only green stars') && layer.includes('EXAMPLE_STRUCTURE'));
check('World Globe Daily Victory honest NO_BASELINE wiring (no outcome registry)',
  layer.includes('outcomes: [], baseline: null') &&
  layer.includes('botGreenVictoryBadges([])') &&
  layer.includes('CELEBRATION_LEVELS') && layer.includes('type="time"'));
check('Expo panel wired into GlobeScreen stars sheet, shared contract, tablet parity',
  globeScreen.includes('<MeaningStarsPanel />') &&
  globeScreen.includes("'stars'") &&
  mobile.includes("packages/knowledge-data/src/meaning-stars") &&
  mobile.includes('tablet parity') && mobile.includes('NOT_CONNECTED') &&
  mobile.includes('victory.state') && mobile.includes('computeDailyVictory'));
check('no APY/win-rate/score fabrication in new surfaces',
  !/winRate|win-rate\s*[:=]|\d+(\.\d+)?%\s*(yield|APY)/i.test(layer + mobile) &&
  vic.ANTI_FAKE_WIN_LAW.includes('no score/win-rate/APY'));

finish(report());
