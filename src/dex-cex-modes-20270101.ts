/* MTI6 DEX/CEX modes (2027-01-01).
 *
 * Daniel Jan 1: every CEX and DEX screen has its unique
 * screen like trading, with Manual, Manual + Assistant,
 * and Automatic buttons where it can be, and a Start and
 * Stop button. Everything we can do in the DEX and CEX
 * world goes in there, each in its own section, chosen
 * by the globe, full screen, no scroll down.
 *
 * This EXTENDS the unique DEX/CEX dashboards: the 15
 * unique screens, their layouts, charts, feeds and
 * honest empty states are carried through, never
 * duplicated or recounted as new. This module adds the
 * mode layer on top of each unique screen.
 *
 * Mode law, hard:
 * - MANUAL: Daniel does it himself on the screen.
 * - MANUAL + ASSISTANT: bots research, rank, explain
 *   and PREPARE beside Daniel; Daniel decides.
 * - AUTOMATIC: bots scan, watch, alert and prepare on
 *   their own inside the screen. Automatic NEVER
 *   trades, NEVER signs, NEVER moves money, never
 *   approves a token, never connects a wallet. The
 *   pipeline ends at PREPARED; Daniel approves and
 *   signs in his own wallet/account, every time.
 * - START starts the mode's watching/preparing work.
 *   STOP stops it right away, any mode, any screen.
 *   Stop means stop completely; nothing keeps running
 *   behind it, no order is left hanging because no
 *   order was ever placed by a bot.
 *
 * Honest states only: PREPARED, PAPER, OBSERVE,
 * NO_DATA, NOT_CONNECTED. LIVE only on dated proven
 * evidence, live count 0 here. Absence never green,
 * unmeasured UNKNOWN never zero, every number keeps
 * its graph next to it, no fake balances, trades,
 * win rates or scores. Execution DISABLED,
 * canExecute false every row. The 5 reserved gates
 * (money-signing, production, passwords, destructive,
 * credentials) pause for Daniel's one tap in every
 * mode, Automatic included.
 *
 * STAR male he/him above 12 Tribe JUDAH, REUBEN, GAD,
 * ASHER, NAPHTALI, MANASSEH, SIMEON, LEVI, ISSACHAR,
 * ZEBULUN, JOSEPH, BENJAMIN. Angels MICHAEL, GABRIEL,
 * RAPHAEL, URIEL separate, no wings.
 */
import {
  UNIQUE_DEX_CEX_DASHBOARDS,
  uniqueDashboardCounts,
} from './unique-dex-cex-dashboards-20261231';
import { CLEAN_SECTIONS } from './clean-sections-20270101';

export type DexCexModeId = 'manual' | 'manual-assistant' | 'automatic';
export type DexCexModeState = 'PREPARED' | 'PAPER' | 'OBSERVE' | 'NO_DATA' | 'NOT_CONNECTED';

export interface DexCexMode {
  id: DexCexModeId;
  title: string;
  plain: string;
  whoActs: string;
  startDoes: string;
  stopDoes: string;
  neverDoes: string;
  state: DexCexModeState;
  canExecute: false;
}

export const DEX_CEX_MODES: DexCexMode[] = [
  { id: 'manual', title: 'Manual', plain: 'Daniel drives the screen himself, tap by tap.', whoActs: 'Daniel only; bots stay quiet unless asked.', startDoes: 'START opens the screen ready for Daniel: feeds, graphs and controls live in page where wired, honest NO_DATA where not.', stopDoes: 'STOP closes the work on that screen; nothing runs, nothing is prepared.', neverDoes: 'Never trades, signs or moves money for Daniel; even Manual ends at PREPARED until Daniel signs in his own wallet/account.', state: 'PREPARED', canExecute: false },
  { id: 'manual-assistant', title: 'Manual + Assistant', plain: 'Daniel drives, STAR and Tribe assist beside him.', whoActs: 'Bots research, rank, explain and prepare; Daniel decides every step.', startDoes: 'START wakes the assistant on that screen: scanning, ranking, explaining in plain words, preparing the ticket for Daniel to review.', stopDoes: 'STOP stands the assistant down right away; prepared work stays labelled PREPARED, never sent.', neverDoes: 'Never trades, signs, approves or moves money; the assistant prepares, Daniel approves and signs.', state: 'PREPARED', canExecute: false },
  { id: 'automatic', title: 'Automatic', plain: 'Bots watch and prepare on their own inside the screen.', whoActs: 'Bots scan, watch, alert and prepare within the limits Daniel set; Daniel reviews what they prepared.', startDoes: 'START begins automatic watching/preparing on that screen: pair radar, safety checks, funding watch, alerts, paper rounds where paper.', stopDoes: 'STOP halts automatic work immediately on that screen; no new scans, no new prepared tickets, alerts pause.', neverDoes: 'Automatic NEVER trades, NEVER signs, NEVER moves money, never approves tokens, never connects a wallet, never clears a gate.', state: 'PREPARED', canExecute: false },
];

export interface DexCexButton {
  id: string;
  title: string;
  where: string;
  does: string;
  colour: string;
  canExecute: false;
}

/* The button row on every DEX/CEX unique screen:
 * three mode buttons, then START and STOP. Violet is
 * the selected mode (STAR/bots), never a status.
 * START is never profit green, STOP is never alert
 * red; red stays confirmed-active alerts only. */
export const DEX_CEX_BUTTONS: DexCexButton[] = [
  { id: 'btn-manual', title: 'Manual', where: 'Mode row, left, every DEX/CEX screen', does: 'Switches the screen to Manual; Daniel drives.', colour: 'violet #8B5CFF when selected, deep-space panel otherwise', canExecute: false },
  { id: 'btn-manual-assistant', title: 'Manual + Assistant', where: 'Mode row, middle, every DEX/CEX screen', does: 'Switches the screen to Manual + Assistant; bots prepare beside Daniel.', colour: 'violet #8B5CFF when selected, deep-space panel otherwise', canExecute: false },
  { id: 'btn-automatic', title: 'Automatic', where: 'Mode row, right, where the screen can run it', does: 'Switches the screen to Automatic watching/preparing; never trading or signing.', colour: 'violet #8B5CFF when selected, amber #FFB020 paper/watch note where paper', canExecute: false },
  { id: 'btn-start', title: 'START', where: 'Under the mode row, big tap target, every DEX/CEX screen', does: 'Starts the chosen mode on that screen: watching, scanning, preparing or paper.', colour: 'violet #8B5CFF filled, white label; never profit green', canExecute: false },
  { id: 'btn-stop', title: 'STOP', where: 'Beside START, big tap target, every DEX/CEX screen', does: 'Stops the mode on that screen completely, right away, any mode.', colour: 'deep-space panel with amber #FFB020 border; never alert red', canExecute: false },
];

export interface DexCexScreenMode {
  screenId: string;        // unique dashboard id, carried through
  section: 'dex' | 'cex';  // own section, never mixed
  modes: DexCexModeId[];   // buttons shown where it can be
  defaultMode: DexCexModeId;
  automaticDoes: string;   // what Automatic may do here, prepare/watch only
  startStop: string;       // what START/STOP mean on this screen
  state: DexCexModeState;
  canExecute: false;
}

const ALL: DexCexModeId[] = ['manual', 'manual-assistant', 'automatic'];

/* One row per unique screen (15 carried through).
 * Automatic is offered where watching/preparing makes
 * sense; wallet watch stays Manual + Assistant because
 * a public address is Daniel's to paste. */
export const DEX_CEX_SCREEN_MODES: DexCexScreenMode[] = [
  { screenId: 'dex-swap', section: 'dex', modes: ALL, defaultMode: 'manual-assistant', automaticDoes: 'Automatic watches routes and prepares swap quotes only; Daniel signs in his own wallet.', startStop: 'START begins route watching/preparing; STOP halts it, prepared quotes stay PREPARED.', state: 'PREPARED', canExecute: false },
  { screenId: 'dex-pairs', section: 'dex', modes: ALL, defaultMode: 'automatic', automaticDoes: 'Automatic scans new pairs and ranks by liquidity; discovery is not verification.', startStop: 'START begins pair scanning; STOP halts scanning, last radar labelled with its time.', state: 'OBSERVE', canExecute: false },
  { screenId: 'dex-liquidity', section: 'dex', modes: ALL, defaultMode: 'automatic', automaticDoes: 'Automatic watches pool levels and flags big moves; TVL observed, never a promised return.', startStop: 'START begins pool watching; STOP halts it, levels UNKNOWN until read again.', state: 'OBSERVE', canExecute: false },
  { screenId: 'dex-safety', section: 'dex', modes: ALL, defaultMode: 'manual-assistant', automaticDoes: 'Automatic safety-checks tokens Daniel or the radar surfaces; unknown is not safe.', startStop: 'START begins safety checking; STOP halts it, unchecked stays NO_DATA.', state: 'OBSERVE', canExecute: false },
  { screenId: 'cex-spot', section: 'cex', modes: ALL, defaultMode: 'manual-assistant', automaticDoes: 'Automatic watches spot prices and prepares spot tickets only; no CEX account feed, Daniel signs on a licensed venue himself.', startStop: 'START begins price watching/preparing; STOP halts it, nothing placed.', state: 'OBSERVE', canExecute: false },
  { screenId: 'cex-orderbook', section: 'cex', modes: ALL, defaultMode: 'manual', automaticDoes: 'Automatic depth watching once the book leg wires; until then honest NO_DATA, no fake levels.', startStop: 'START begins depth watching when wired; STOP halts it.', state: 'NO_DATA', canExecute: false },
  { screenId: 'cex-tape', section: 'cex', modes: ALL, defaultMode: 'manual', automaticDoes: 'Automatic tape watching once the trades leg wires; never invented trades.', startStop: 'START begins tape watching when wired; STOP halts it.', state: 'NO_DATA', canExecute: false },
  { screenId: 'perps-funding', section: 'cex', modes: ALL, defaultMode: 'automatic', automaticDoes: 'Automatic watches funding and countdowns; funding observed, never a promised return, no perp position opened.', startStop: 'START begins funding watching; STOP halts it.', state: 'OBSERVE', canExecute: false },
  { screenId: 'fixed-time', section: 'dex', modes: ALL, defaultMode: 'manual', automaticDoes: 'Automatic runs paper fixed-time rounds only, labelled PAPER; no real binary-options execution.', startStop: 'START begins paper rounds; STOP ends them, open paper round settles labelled or VOID_NO_DATA.', state: 'PAPER', canExecute: false },
  { screenId: 'paper-arena', section: 'dex', modes: ALL, defaultMode: 'manual-assistant', automaticDoes: 'Automatic paper-trades the simulated $50, max $10 a trade, labelled; measures the bots, risks no real money.', startStop: 'START begins paper arena; STOP halts new paper trades, ledger stays.', state: 'PAPER', canExecute: false },
  { screenId: 'arbitrage', section: 'dex', modes: ALL, defaultMode: 'automatic', automaticDoes: 'Automatic scans DEX vs CEX spreads and prepares only; net UNKNOWN until costs measured.', startStop: 'START begins spread scanning; STOP halts it, prepared spreads stay PREPARED.', state: 'PREPARED', canExecute: false },
  { screenId: 'yield', section: 'dex', modes: ALL, defaultMode: 'automatic', automaticDoes: 'Automatic watches vault APY/TVL and prepares only; APY observed, never promised, no deposit made.', startStop: 'START begins yield watching; STOP halts it.', state: 'OBSERVE', canExecute: false },
  { screenId: 'alerts', section: 'cex', modes: ALL, defaultMode: 'automatic', automaticDoes: 'Automatic evaluates alerts on measured inputs only; unmeasured input never fires an alert.', startStop: 'START begins alert evaluating when the evaluator wires; STOP pauses alerts.', state: 'NO_DATA', canExecute: false },
  { screenId: 'news', section: 'cex', modes: ALL, defaultMode: 'automatic', automaticDoes: 'Automatic watches the headline wire, headline + link only; no paywall bypass.', startStop: 'START begins wire watching; STOP halts it.', state: 'OBSERVE', canExecute: false },
  { screenId: 'wallet-watch', section: 'dex', modes: ['manual', 'manual-assistant'], defaultMode: 'manual', automaticDoes: 'No Automatic here: a public watch address is Daniel to paste; bots read public balances only, never seed/key/sign/move money.', startStop: 'START begins public watch reading; STOP halts reading, balances UNKNOWN until read.', state: 'PREPARED', canExecute: false },
];

/* Everything we can do in the DEX and CEX world,
 * grouped by own section. Each capability names the
 * unique screen that owns it; nothing lives in the
 * wrong section, CEX never in DEX screens and DEX
 * never in CEX screens. */
export interface DexCexCapability {
  id: string;
  title: string;
  section: 'dex' | 'cex';
  screenId: string;
  truth: string;
  canExecute: false;
}

export const DEX_CEX_CAPABILITIES: DexCexCapability[] = [
  { id: 'cap-dex-swap', title: 'Swap quotes and route preparing', section: 'dex', screenId: 'dex-swap', truth: 'Quote prepared only; Daniel signs in his own wallet.', canExecute: false },
  { id: 'cap-dex-pairs', title: 'Pair discovery radar', section: 'dex', screenId: 'dex-pairs', truth: 'Discovery is not verification.', canExecute: false },
  { id: 'cap-dex-liquidity', title: 'Liquidity pool watching', section: 'dex', screenId: 'dex-liquidity', truth: 'TVL observed, never a promised return.', canExecute: false },
  { id: 'cap-dex-safety', title: 'Token safety checks', section: 'dex', screenId: 'dex-safety', truth: 'Safety signal is never a guarantee.', canExecute: false },
  { id: 'cap-dex-fixed-time', title: 'Fixed-time paper arena', section: 'dex', screenId: 'fixed-time', truth: 'Paper only; payout UNKNOWN, no real execution.', canExecute: false },
  { id: 'cap-dex-paper', title: 'Paper trading ledger', section: 'dex', screenId: 'paper-arena', truth: 'Simulated $50 paper, max $10/trade, labelled.', canExecute: false },
  { id: 'cap-dex-arbitrage', title: 'Arbitrage spread preparing', section: 'dex', screenId: 'arbitrage', truth: 'Gross spread only; net UNKNOWN until costs measured.', canExecute: false },
  { id: 'cap-dex-yield', title: 'Yield vault watching', section: 'dex', screenId: 'yield', truth: 'APY observed, never promised; ends at PREPARED.', canExecute: false },
  { id: 'cap-dex-wallet', title: 'Public wallet watch', section: 'dex', screenId: 'wallet-watch', truth: 'Public watch only; bots never seed/key/sign/move money.', canExecute: false },
  { id: 'cap-cex-spot', title: 'Spot price terminal and ticket preparing', section: 'cex', screenId: 'cex-spot', truth: 'No CEX account feed; balance/positions NO_DATA.', canExecute: false },
  { id: 'cap-cex-orderbook', title: 'Orderbook depth watching', section: 'cex', screenId: 'cex-orderbook', truth: 'Missing leg named; levels never invented.', canExecute: false },
  { id: 'cap-cex-tape', title: 'Trades tape watching', section: 'cex', screenId: 'cex-tape', truth: 'Never invented trades.', canExecute: false },
  { id: 'cap-cex-funding', title: 'Perps funding board', section: 'cex', screenId: 'perps-funding', truth: 'Funding observed, never a promised return.', canExecute: false },
  { id: 'cap-cex-alerts', title: 'Alerts and watchlist', section: 'cex', screenId: 'alerts', truth: 'Alerts evaluate only on measured inputs.', canExecute: false },
  { id: 'cap-cex-news', title: 'Market news wire', section: 'cex', screenId: 'news', truth: 'Headline + link only; no paywall bypass.', canExecute: false },
];

export const DEX_CEX_MODE_RULES: string[] = [
  'Every DEX and CEX screen is unique like trading: its own layout, chart, controls and graph next to every number, chosen by tapping its circle icon around the Crypto Globe.',
  'DEX things live in the DEX section, CEX things in the CEX section, never mixed; each screen full screen, no scroll down, more toggles instead.',
  'Mode buttons where it can be: Manual, Manual + Assistant, Automatic; wallet watch is Manual and Manual + Assistant only.',
  'START and STOP on every screen, big tap targets; STOP stops completely right away in any mode.',
  'Automatic scans, watches, alerts and prepares only; Automatic NEVER trades, signs, approves or moves money.',
  'Manual + Assistant prepares beside Daniel; Manual is Daniel himself; every mode ends at PREPARED, Daniel approves and signs.',
  'The 5 reserved gates pause for Daniel one tap in every mode; a mode button never clears a gate.',
  'Switching mode never loses the screen, place, toggles or prepared work; prepared work stays labelled PREPARED.',
  'Paper stays labelled PAPER amber, REAL and PAPER money never mixed; profits only, Daniel loses money only by spending it.',
  'Honest empty states: NO_DATA frame same size, never a fake line, price, trade or balance; LIVE only on dated proven evidence.',
];

export function dexCexModeCounts() {
  const screens = DEX_CEX_SCREEN_MODES;
  return {
    modes: DEX_CEX_MODES.length,
    buttons: DEX_CEX_BUTTONS.length,
    screens: screens.length,
    uniqueScreensCarried: uniqueDashboardCounts().screens,
    sectionsCarried: CLEAN_SECTIONS.filter((s) => s.id === 'dex' || s.id === 'cex').length,
    dexScreens: screens.filter((s) => s.section === 'dex').length,
    cexScreens: screens.filter((s) => s.section === 'cex').length,
    automaticScreens: screens.filter((s) => s.modes.includes('automatic')).length,
    manualAssistantScreens: screens.filter((s) => s.modes.includes('manual-assistant')).length,
    capabilities: DEX_CEX_CAPABILITIES.length,
    dexCapabilities: DEX_CEX_CAPABILITIES.filter((c) => c.section === 'dex').length,
    cexCapabilities: DEX_CEX_CAPABILITIES.filter((c) => c.section === 'cex').length,
    rules: DEX_CEX_MODE_RULES.length,
    live: 0,
    canExecute: false as const,
    execution: 'DISABLED' as const,
  };
}

export function validateDexCexModes(): string[] {
  const bad: string[] = [];
  const modeIds = new Set(DEX_CEX_MODES.map((m) => m.id));
  for (const need of ['manual', 'manual-assistant', 'automatic'] as DexCexModeId[])
    if (!modeIds.has(need)) bad.push(need + ': mode missing');
  const btnIds = new Set(DEX_CEX_BUTTONS.map((b) => b.id));
  for (const need of ['btn-manual', 'btn-manual-assistant', 'btn-automatic', 'btn-start', 'btn-stop'])
    if (!btnIds.has(need)) bad.push(need + ': button missing');
  const uniqueIds = new Set(UNIQUE_DEX_CEX_DASHBOARDS.map((d) => d.id));
  const seen = new Set<string>();
  for (const s of DEX_CEX_SCREEN_MODES) {
    if (!uniqueIds.has(s.screenId)) bad.push(s.screenId + ': not a unique dashboard');
    if (seen.has(s.screenId)) bad.push(s.screenId + ': duplicate screen row');
    seen.add(s.screenId);
    if (!s.modes.includes('manual')) bad.push(s.screenId + ': manual button required');
    if (!s.modes.includes(s.defaultMode)) bad.push(s.screenId + ': default mode not offered');
    if (!s.automaticDoes || !s.startStop) bad.push(s.screenId + ': incomplete');
    if (/automatic (trades|signs|moves money|executes)/i.test(s.automaticDoes) &&
        !/never|only|no /i.test(s.automaticDoes))
      bad.push(s.screenId + ': automatic must never trade/sign');
    if (s.canExecute !== false) bad.push(s.screenId + ': canExecute must be false');
  }
  for (const id of uniqueIds)
    if (!seen.has(id)) bad.push(id + ': unique screen has no mode row');
  for (const c of DEX_CEX_CAPABILITIES) {
    if (!uniqueIds.has(c.screenId)) bad.push(c.id + ': screen ref broken');
    const row = DEX_CEX_SCREEN_MODES.find((s) => s.screenId === c.screenId);
    if (row && row.section !== c.section) bad.push(c.id + ': capability in wrong section');
    if (c.canExecute !== false) bad.push(c.id + ': canExecute must be false');
  }
  for (const m of DEX_CEX_MODES) {
    if (!/never/i.test(m.neverDoes)) bad.push(m.id + ': neverDoes must name the never');
    if (m.canExecute !== false) bad.push(m.id + ': canExecute must be false');
  }
  const auto = DEX_CEX_MODES.find((m) => m.id === 'automatic');
  if (!auto || !/NEVER trades/.test(auto.neverDoes) || !/NEVER signs/.test(auto.neverDoes))
    bad.push('automatic: never trades/signs law missing');
  return bad;
}
