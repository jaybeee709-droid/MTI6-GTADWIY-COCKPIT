// Parity surface contract (Track 6, 2026-12-13): shared
// phone/tablet/web layout + STAR launcher + Crypto 58 pop/pin +
// Earnings D4 pin + Universal Search gate rules. Pure logic,
// loaded directly via Node type-stripping (erasable types only).
// No device claim: this proves the contract, not a render.
import { readFileSync } from 'node:fs';
import { finish, makeChecks } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('Parity surface');
const m = await import('../packages/knowledge-data/src/parity-surface.ts');

check('bands phone/compact/tablet/large',
  m.bandForWidth(390) === 'phone' && m.bandForWidth(700) === 'compact'
  && m.bandForWidth(900) === 'tablet' && m.bandForWidth(1366) === 'large');
const phone = m.layoutFor(390, 844);
const tablet = m.layoutFor(1024, 1366);
const large = m.layoutFor(1366, 1024);
check('phone bottom tabs, single crypto pane, globe deck below',
  phone.tabPosition === 'bottom' && phone.cryptoPanes === 'single'
  && phone.globeDeck === 'below' && phone.starSheet === 'bottom');
check('tablet left rail, two-pane crypto, overlay deck, right STAR sheet',
  tablet.tabPosition === 'left' && tablet.cryptoPanes === 'two-pane'
  && tablet.globeDeck === 'overlay' && tablet.starSheet === 'right'
  && tablet.starSheetWidth <= 480);
check('globeSize preserves landed 34f65e6 sizing caps',
  m.layoutFor(390, 844).globeSize === Math.round(Math.min(300, 390 * 0.78, 844 * 0.58))
  && tablet.globeSize === Math.round(Math.min(500, 1024 * 0.78, 1366 * 0.58))
  && large.globeSize === Math.round(Math.min(560, 1366 * 0.78, 1024 * 0.58)));
check('globe fits one viewport in phone landscape',
  m.layoutFor(844, 390).globeSize <= 390 * 0.58 + 1);

check('STAR launcher idle/active/urgent, red confirmed-only',
  m.starLauncherState({ panelOpen: false, confirmedActiveAlert: false }) === 'idle'
  && m.starLauncherState({ panelOpen: true, confirmedActiveAlert: false }) === 'active'
  && m.starLauncherState({ panelOpen: false, confirmedActiveAlert: true }) === 'urgent');
const ws = { scroll: 42, tab: 'layers' };
check('focus open/close restores identical workspace',
  m.closeFocus(m.openFocus(ws)) === ws);

const ids58 = Array.from({ length: 58 }, (_, i) => `ws-${i}`);
check('crypto 58 registry clean, violations flagged',
  m.cryptoPopViolations(ids58, { selectedId: 'ws-1', pinnedIds: ['ws-2'] }).length === 0
  && m.cryptoPopViolations(ids58.slice(0, 57), { selectedId: null, pinnedIds: [] }).length > 0
  && m.cryptoPopViolations([...ids58.slice(0, 57), 'ws-0'], { selectedId: null, pinnedIds: [] }).length > 0
  && m.cryptoPopViolations(ids58, { selectedId: 'nope', pinnedIds: ['gone'] }).length === 2);
check('togglePin round-trips',
  m.togglePin(m.togglePin({ selectedId: null, pinnedIds: [] }, 'ws-3'), 'ws-3').pinnedIds.length === 0);

check('earnings D4 canonical names 3 place-bound / 5 recorded-only',
  m.EARNINGS_PLACE_BOUND.length === 3 && m.EARNINGS_RECORDED_LOCATION_ONLY.length === 5
  && m.earningsPinRule('Gig Economy Opportunities') === 'place-bound'
  && m.earningsPinRule('Freelance Opportunities') === 'recorded-only'
  && m.earningsPinRule('Content Creation Earnings') === 'recorded-only'
  && m.earningsPinRule('Cashback') === 'never'
  && m.earningsPinRule('Unknown Category') === 'never');
check('no pin without recorded location, never-lane never pins',
  m.earningsPinAllowed('Gig Economy Opportunities', null) === false
  && m.earningsPinAllowed('Gig Economy Opportunities', 'Bronx, NY') === true
  && m.earningsPinAllowed('Cashback', 'Bronx, NY') === false);

check('search gate manual/bot-research/onion',
  m.searchGate('bitcoin', 'manual').allowed === true
  && m.searchGate('bot: bitcoin', 'manual').allowed === false
  && m.searchGate('bot: bitcoin', 'bot-research').allowed === true
  && m.searchGate('bitcoin', 'bot-research').allowed === false
  && m.searchGate('x.onion', 'bot-research').allowed === false);

check('a11y floors shared: 44 touch / 10 text / 60 tab bar',
  m.TOUCH_TARGET_MIN === 44 && m.TEXT_SIZE_FLOOR === 10 && m.TAB_BAR_HEIGHT === 60);
check('launcher clearance preserves landed offsets at zero inset',
  m.launcherClearance(phone).bottom === 92 && m.launcherClearance(phone).right === 16
  && m.launcherClearance(tablet).bottom === 24 && m.launcherClearance(tablet).right === 24
  && m.launcherClearance(large).bottom === 24);
check('launcher + tab bar clear safe-area insets, never negative',
  m.launcherClearance(phone, 34, 0).bottom === 126
  && m.launcherClearance(tablet, 20, 12).bottom === 44
  && m.launcherClearance(tablet, 20, 12).right === 36
  && m.launcherClearance(phone, -5, -5).bottom === 92
  && m.tabBarHeightWithInset(34) === 94 && m.tabBarHeightWithInset() === 60
  && m.tabBarHeightWithInset(-1) === 60);

const webShim = readFileSync('src/parity-surface.ts', 'utf8');
const mobileShim = readFileSync('mobile/src/theme/responsive.ts', 'utf8');
check('web + mobile shims re-export the single home',
  webShim.includes("packages/knowledge-data/src/parity-surface")
  && mobileShim.includes("packages/knowledge-data/src/parity-surface"));

finish(report);
