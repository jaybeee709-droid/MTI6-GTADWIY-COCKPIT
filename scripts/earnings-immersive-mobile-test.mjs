/* Earnings Immersive mobile/tablet panel test (Track D, Dec 13 2026).
 * Run: node scripts/earnings-immersive-mobile-test.mjs */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const D = await loadBundled('mobile/src/data/earningsImmersive.ts', 'earnings-immersive-mobile');
const W = await loadBundled('packages/knowledge-data/src/worlds-data.ts', 'worlds-data-ei');
const { check, report } = makeChecks('Earnings Immersive mobile/tablet');
const panel = readFileSync('mobile/src/components/EarningsImmersivePanel.tsx', 'utf8');
const screen = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
const doc = readFileSync('docs/PREVIEW-AND-HANDOFF-2026-12-13-EARNINGS-IMMERSIVE.md', 'utf8');

check('5 stars: rentals/platforms/rewards/ventures/metals',
  D.EARNINGS_STARS.map((s) => s.label).join() ===
  'Rentals & Local,Platforms & Services,Rewards & Commerce,Ventures & Money,Metals & Hard Assets');
check('all 20 canonical categories grouped exactly once, none invented',
  D.earningsImmersiveViolations(W.EARNINGS_CATEGORIES).length === 0
  && W.EARNINGS_CATEGORIES.length === 20);
check('metals star is branch, not a 21st category',
  D.EARNINGS_STARS[4].categories.length === 0);
check('canonical Tribe 12 exact order',
  D.CANONICAL_TRIBE.join() === 'JUDAH,REUBEN,GAD,ASHER,NAPHTALI,MANASSEH,SIMEON,LEVI,ISSACHAR,ZEBULUN,JOSEPH,BENJAMIN');
check('mission summary NO_DATA on empty', D.missionTodoSummary([]).state === 'NO_DATA');
check('mission summary counts recorded only',
  (() => { const s = D.missionTodoSummary([
    { id: 'a', label: 'A', done: true, progress: '1/1' },
    { id: 'b', label: 'B', done: false, progress: '0/1' }]);
    return s.done === 1 && s.open === 1 && s.next.id === 'b'; })());
check('zero pins is NO_PINS, never a place', D.pinStateLabel(0).startsWith('NO_PINS'));
check('panel mounted in EarningsScreen with visit wiring',
  screen.includes('<EarningsImmersivePanel') && screen.includes('onVisit={visitCategory}'));
check('smaller map centre + honest states in panel',
  panel.includes('World Engine Map') && panel.includes('NOT_CONNECTED')
  && panel.includes('UNKNOWN (—)') && panel.includes('NO_DATA'));
check('44px targets via touch.min', (panel.match(/touch\.min/g) || []).length >= 3);
check('reduced motion measured, no Animated import',
  panel.includes('isReduceMotionEnabled') && !panel.includes('Animated'));
check('colour law: no red/green absence, STAR violet',
  !panel.includes('redAlarm') && !panel.includes('greenVerified')
  && panel.includes('colors.purpleAi') && panel.includes('colors.borderActive'));
check('STAR he/him, assignment UNKNOWN, no fake bot work',
  panel.includes('STAR (he/him)') && panel.includes('assignment is UNKNOWN'));
check('no fake money figures in panel/data',
  !/\$\d/.test(panel) && !/\$\d/.test(readFileSync('mobile/src/data/earningsImmersive.ts', 'utf8')));
check('preview doc: exact taps phone/tablet/desktop + save-everywhere',
  doc.includes('Phone (Expo,') && doc.includes('Tablet') && doc.includes('Desktop')
  && doc.includes('never trash') && doc.includes('Mail Delivery Subsystem')
  && doc.includes('20af7ad') && doc.includes('63c4c16'));
report();
