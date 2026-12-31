/* GAMIFY DEX/CEX SCREENS (Daniel Dec 31): "I dint know how the
 * other screens supposed to be setup u do but give it tha gamify
 * easy to use style like pocket option but the way that line of
 * work is set up."
 *
 * Pocket-Option ease, proper to each line of work: one big primary
 * control per screen, thumb-size buttons, chips instead of typing,
 * a one-tap PREPARE/paper action, and a one-line tutorial hint.
 * The game layer is honest: streaks count ONLY real paper
 * activity recorded on the device, levels are qualitative bands
 * (STARTER / PRACTICING / STEADY / SHARP) earned from real paper
 * rounds prepared — never fake XP, never a winrate, never a
 * 0-100 score, never invented profit. Unmeasured streak/level
 * renders UNKNOWN / NO_DATA, never zero-as-failure. Sound and
 * haptic are catalog toggles (off until Daniel turns them on).
 * Colour law: violet #8B5CFF selected/STAR, green #32D74B profits/
 * verified only, red confirmed-active alerts only, amber #FFB020
 * paper/watch, #00B7FF live data. PREPARED/paper/observe only,
 * execution DISABLED, canExecute false. Daniel approves/signs. */

export type GamifyLevel = 'STARTER' | 'PRACTICING' | 'STEADY' | 'SHARP';
export type GamifyControlKind =
  | 'amount-slider' | 'tile-tap' | 'level-bars' | 'shield-tap'
  | 'up-down-pads' | 'depth-tap' | 'tape-speed' | 'funding-countdown'
  | 'expiry-chips' | 'ledger-tap' | 'spread-bridge' | 'vault-shelf'
  | 'bell-tap' | 'headline-tap' | 'wallet-card';

export interface GamifyScreen {
  id: string;                 // matches unique-dex-cex-dashboards id
  title: string;
  work: string;               // the line of work, plain words
  controlKind: GamifyControlKind; // primary control proper to the work
  primaryControl: string;     // the one big easy control
  bigButtons: string[];       // thumb-size buttons, min 44px targets
  chips: string[];            // tap chips instead of typing
  oneTap: string;             // one-tap PREPARE / paper / observe action
  tutorialHint: string;       // one plain line, first-visit coach mark
  streakRule: string;         // streak from real paper activity only
  levelRule: string;          // qualitative band, no fake XP/winrate
  soundHaptic: 'CATALOG_OFF'; // toggles catalogued, off until Daniel
  mode: 'PREPARED' | 'PAPER' | 'OBSERVE';
  emptyState: string;         // honest NO_DATA wording
  fallback: string;           // always ends NO_DATA
  truth: string;
}

const FB = 'Feed fails -> next provider -> stale labelled STALE -> NO_DATA.';
const STREAK = 'Streak counts real paper rounds recorded on this device only; unmeasured streak UNKNOWN, never invented.';
const LEVEL = 'Level is a qualitative band from real paper activity (STARTER/PRACTICING/STEADY/SHARP); no fake XP, no winrate, no 0-100 score.';

export const GAMIFY_DEX_CEX_SCREENS: GamifyScreen[] = [
  { id:'dex-swap', title:'DEX Swap Desk', work:'swap one token for another on a DEX', controlKind:'amount-slider', primaryControl:'big amount slider with 25/50/75/MAX chips and flip arrow', bigButtons:['PREPARE SWAP','flip tokens'], chips:['25%','50%','75%','MAX','slippage 0.5%','slippage 1%'], oneTap:'one tap prepares the quote ticket for Daniel to sign', tutorialHint:'Slide the amount, tap PREPARE, you sign in your wallet.', streakRule:STREAK, levelRule:LEVEL, soundHaptic:'CATALOG_OFF', mode:'PREPARED', emptyState:'NO DATA — no quote leg answered; slider disabled, nothing prepared.', fallback:FB, truth:'Prepared only; bots never sign or move money.' },
  { id:'dex-pairs', title:'DEX Pair Radar', work:'find new DEX pairs worth watching', controlKind:'tile-tap', primaryControl:'tap a circle-icon pair tile to open it', bigButtons:['open pair','watch star'], chips:['chain chips','newest','most liquid','age filter'], oneTap:'one tap adds the pair to the watchlist', tutorialHint:'Tap a tile to look closer; star it to keep watching.', streakRule:STREAK, levelRule:LEVEL, soundHaptic:'CATALOG_OFF', mode:'OBSERVE', emptyState:'NO DATA — pair radar could not be read; no fake tiles.', fallback:FB, truth:'Discovery is not verification.' },
  { id:'dex-liquidity', title:'Liquidity Pools', work:'see how deep each pool is', controlKind:'level-bars', primaryControl:'pool tank bars you tap to compare depth', bigButtons:['compare pools','watch pool'], chips:['TVL sort','24h volume','7d volume'], oneTap:'one tap pins a pool to the compare tray', tutorialHint:'Taller tank means deeper pool; tap two to compare.', streakRule:STREAK, levelRule:LEVEL, soundHaptic:'CATALOG_OFF', mode:'OBSERVE', emptyState:'NO DATA — pool levels UNKNOWN, tanks shown empty-labelled.', fallback:FB, truth:'TVL observed, never a promised return.' },
  { id:'dex-safety', title:'Token Safety Shield', work:'check a token contract before touching it', controlKind:'shield-tap', primaryControl:'big shield that fills check by check', bigButtons:['CHECK TOKEN','recheck'], chips:['chain picker','paste contract'], oneTap:'one tap runs the safety checks', tutorialHint:'Paste the contract, tap CHECK, read every row.', streakRule:STREAK, levelRule:LEVEL, soundHaptic:'CATALOG_OFF', mode:'OBSERVE', emptyState:'NO DATA — safety unread; unknown is not safe, shield stays grey.', fallback:FB, truth:'Safety signal is never a guarantee.' },
  { id:'cex-spot', title:'CEX Spot Terminal', work:'watch exchange spot prices like a trading screen', controlKind:'up-down-pads', primaryControl:'big price with UP/DOWN paper pads under the candles', bigButtons:['UP paper','DOWN paper','PREPARE'], chips:['1m','5m','15m','1h','1d','watch star'], oneTap:'one tap opens a paper position at the shown price', tutorialHint:'Pick a coin circle, tap UP or DOWN paper, watch it settle.', streakRule:STREAK, levelRule:LEVEL, soundHaptic:'CATALOG_OFF', mode:'PAPER', emptyState:'NO DATA — price unmeasured, pads disabled, never $0.00.', fallback:FB, truth:'Paper/observe; no CEX account feed, balances NO_DATA.' },
  { id:'cex-orderbook', title:'Orderbook Depth', work:'see buy and sell walls waiting at each price', controlKind:'depth-tap', primaryControl:'tap a depth level to see size waiting there', bigButtons:['zoom depth','mid price'], chips:['venue chips','depth 10','depth 25','depth 50'], oneTap:'one tap sets a paper limit idea at that level', tutorialHint:'One side buys, other side sells; tap a wall to inspect.', streakRule:STREAK, levelRule:LEVEL, soundHaptic:'CATALOG_OFF', mode:'OBSERVE', emptyState:'NO DATA — book feed not wired; no fake levels, wall empty-labelled.', fallback:FB, truth:'Missing leg named; levels never invented.' },
  { id:'cex-tape', title:'Trades Tape', work:'watch trades print one by one', controlKind:'tape-speed', primaryControl:'tape speed dial: slow, live, fast replay of prints', bigButtons:['pause tape','big trades only'], chips:['venue chips','size filter','speed slow','speed live'], oneTap:'one tap filters to big prints only', tutorialHint:'Each row is one real trade; pause it to read.', streakRule:STREAK, levelRule:LEVEL, soundHaptic:'CATALOG_OFF', mode:'OBSERVE', emptyState:'NO DATA — tape leg not wired; no invented trades scroll.', fallback:FB, truth:'Never invented trades.' },
  { id:'perps-funding', title:'Perps Funding Board', work:'see funding rates and when they pay', controlKind:'funding-countdown', primaryControl:'funding countdown ring on each circle row', bigButtons:['sort funding','watch asset'], chips:['highest funding','lowest funding','1h funding'], oneTap:'one tap watches the asset for the next funding', tutorialHint:'Ring counts down to funding time; rate shown is observed.', streakRule:STREAK, levelRule:LEVEL, soundHaptic:'CATALOG_OFF', mode:'OBSERVE', emptyState:'NO DATA — funding UNKNOWN, ring paused-labelled.', fallback:FB, truth:'Funding observed, never a promised return.' },
  { id:'fixed-time', title:'Fixed-Time Arena', work:'Pocket-Option style higher/lower paper rounds', controlKind:'expiry-chips', primaryControl:'expiry chips over big UP/DOWN pads', bigButtons:['UP','DOWN'], chips:['30s','1m','5m','15m','1h','4h','1d','stake chips'], oneTap:'one tap starts a paper round at the shown price', tutorialHint:'Pick time, tap UP or DOWN, paper settles at expiry.', streakRule:STREAK, levelRule:LEVEL, soundHaptic:'CATALOG_OFF', mode:'PAPER', emptyState:'NO DATA — no lawful feed, round VOID_NO_DATA, pads disabled.', fallback:FB, truth:'Paper only; real payout UNKNOWN, no binary-options execution.' },
  { id:'paper-arena', title:'Paper Arena Ledger', work:'practice trading with paper money and a journal', controlKind:'ledger-tap', primaryControl:'tap a paper position card to manage it', bigButtons:['close paper','open journal'], chips:['open positions','closed','journal'], oneTap:'one tap closes the paper position at the shown price', tutorialHint:'Your paper ledger; every close writes the journal.', streakRule:STREAK, levelRule:LEVEL, soundHaptic:'CATALOG_OFF', mode:'PAPER', emptyState:'NO DATA — unpriced paper position PENDING_NO_DATA.', fallback:FB, truth:'Simulated $50 paper, max $10/trade, labelled.' },
  { id:'arbitrage', title:'Arbitrage Spread Desk', work:'spot price gaps between DEX and CEX', controlKind:'spread-bridge', primaryControl:'spread bridge bar between the two venue prices', bigButtons:['PREPARE','refresh gap'], chips:['pair picker','venue pair chips','fee estimate'], oneTap:'one tap prepares both legs for Daniel to approve', tutorialHint:'Wider bridge means bigger gap; fees can eat it.', streakRule:STREAK, levelRule:LEVEL, soundHaptic:'CATALOG_OFF', mode:'PREPARED', emptyState:'NO DATA — one leg unmeasured, spread UNKNOWN, bridge broken-labelled.', fallback:FB, truth:'Gross spread only; net UNKNOWN until costs measured.' },
  { id:'yield', title:'Yield Vaults', work:'compare vault shelves by observed APY and TVL', controlKind:'vault-shelf', primaryControl:'vault shelf cards you tap to compare', bigButtons:['compare vaults','watch vault'], chips:['APY sort','TVL sort','chain chips'], oneTap:'one tap pins a vault to the compare tray', tutorialHint:'APY moves; tap two shelves to compare side by side.', streakRule:STREAK, levelRule:LEVEL, soundHaptic:'CATALOG_OFF', mode:'OBSERVE', emptyState:'NO DATA — yield UNKNOWN, shelf empty-labelled.', fallback:FB, truth:'APY observed, never promised; ends at PREPARED.' },
  { id:'alerts', title:'Alerts + Watchlist', work:'get tapped on the shoulder when price crosses', controlKind:'bell-tap', primaryControl:'big bell with above/below toggle per watch row', bigButtons:['ADD WATCH','test bell'], chips:['above','below','trigger price'], oneTap:'one tap arms the alert on a measured price', tutorialHint:'Set a price, pick above or below, bell does the watching.', streakRule:STREAK, levelRule:LEVEL, soundHaptic:'CATALOG_OFF', mode:'OBSERVE', emptyState:'NO DATA — unmeasured input never fires an alert.', fallback:FB, truth:'Alerts evaluate only on measured inputs.' },
  { id:'news', title:'Market News Wire', work:'scan headlines that move the market', controlKind:'headline-tap', primaryControl:'tap a circle-source headline row to open the story', bigButtons:['refresh wire','asset filter'], chips:['all sources','crypto','stocks','macro'], oneTap:'one tap opens the official story link', tutorialHint:'Headline plus time; tap to read at the source.', streakRule:STREAK, levelRule:LEVEL, soundHaptic:'CATALOG_OFF', mode:'OBSERVE', emptyState:'NO DATA — wire could not be read; no fake headlines.', fallback:FB, truth:'Headline + link only; no paywall bypass.' },
  { id:'wallet-watch', title:'Wallet Watch', work:'watch your public wallet balances read-only', controlKind:'wallet-card', primaryControl:'wallet card with chain chips and refresh read', bigButtons:['ADD PUBLIC ADDRESS','refresh read'], chips:['chain chips','tokens','activity'], oneTap:'one tap re-reads public balances', tutorialHint:'Public address only; never paste a seed or key.', streakRule:STREAK, levelRule:LEVEL, soundHaptic:'CATALOG_OFF', mode:'PREPARED', emptyState:'NO DATA — no public watch address pasted yet.', fallback:FB, truth:'Public watch only; bots never seed/key/sign/move money.' },
];

/** Qualitative level from REAL paper activity count. Unknown count
 *  (null) stays UNKNOWN — never zero, never a score. */
export function gamifyLevel(realPaperRounds: number | null): GamifyLevel | 'UNKNOWN' {
  if (realPaperRounds === null || !Number.isFinite(realPaperRounds) || realPaperRounds < 0) return 'UNKNOWN';
  if (realPaperRounds >= 100) return 'SHARP';
  if (realPaperRounds >= 40) return 'STEADY';
  if (realPaperRounds >= 10) return 'PRACTICING';
  return 'STARTER';
}

/** Streak from real recorded paper days. Unmeasured stays UNKNOWN. */
export function gamifyStreak(realPaperDays: number | null): number | 'UNKNOWN' {
  if (realPaperDays === null || !Number.isFinite(realPaperDays) || realPaperDays < 0) return 'UNKNOWN';
  return Math.floor(realPaperDays);
}

export function gamifyCounts() {
  return {
    screens: GAMIFY_DEX_CEX_SCREENS.length,
    controlKinds: new Set(GAMIFY_DEX_CEX_SCREENS.map(s => s.controlKind)).size,
    bigButtonScreens: GAMIFY_DEX_CEX_SCREENS.filter(s => s.bigButtons.length >= 2).length,
    chipScreens: GAMIFY_DEX_CEX_SCREENS.filter(s => s.chips.length >= 3).length,
    oneTapScreens: GAMIFY_DEX_CEX_SCREENS.filter(s => s.oneTap.startsWith('one tap')).length,
    tutorialScreens: GAMIFY_DEX_CEX_SCREENS.filter(s => s.tutorialHint.length > 0).length,
    soundHapticCatalog: GAMIFY_DEX_CEX_SCREENS.filter(s => s.soundHaptic === 'CATALOG_OFF').length,
    prepared: GAMIFY_DEX_CEX_SCREENS.filter(s => s.mode === 'PREPARED').length,
    paper: GAMIFY_DEX_CEX_SCREENS.filter(s => s.mode === 'PAPER').length,
    observe: GAMIFY_DEX_CEX_SCREENS.filter(s => s.mode === 'OBSERVE').length,
    canExecute: false as const, execution: 'DISABLED' as const,
  };
}

export function validateGamifyScreens(): string[] {
  const bad: string[] = [];
  const ids = new Set<string>(), kinds = new Set<string>();
  for (const s of GAMIFY_DEX_CEX_SCREENS) {
    if (ids.has(s.id)) bad.push(s.id + ': duplicate id');
    ids.add(s.id);
    if (kinds.has(s.controlKind)) bad.push(s.id + ': control kind not unique to the work');
    kinds.add(s.controlKind);
    if (!s.work || !s.primaryControl || s.bigButtons.length < 2 || s.chips.length < 3) bad.push(s.id + ': easy controls incomplete');
    if (!s.oneTap.startsWith('one tap') || !s.tutorialHint) bad.push(s.id + ': one-tap/tutorial missing');
    if (!s.streakRule.includes('real paper') || !s.levelRule.includes('qualitative')) bad.push(s.id + ': honest streak/level rule missing');
    if (!s.fallback.includes('NO_DATA') || !s.emptyState.includes('NO DATA')) bad.push(s.id + ': honest empty state required');
    if (/fake XP(?!.*no)|winrate\s*[:=]|\bXP\s*[:=]\s*\d|score\s*[:=]\s*\d/i.test(s.truth + s.levelRule.replace('no fake XP, no winrate, no 0-100 score', ''))) bad.push(s.id + ': fake game metric');
    if (/guaran.teed|100% w.in|risk.free|seed phrase here|paste your key/i.test(s.truth + s.tutorialHint)) bad.push(s.id + ': forbidden claim');
  }
  for (const need of ['dex-swap','dex-pairs','dex-liquidity','dex-safety','cex-spot','cex-orderbook','cex-tape','perps-funding','fixed-time','paper-arena','arbitrage','yield','alerts','news','wallet-watch'])
    if (!ids.has(need)) bad.push(need + ': required screen missing');
  if (gamifyLevel(null) !== 'UNKNOWN' || gamifyStreak(null) !== 'UNKNOWN') bad.push('unmeasured must stay UNKNOWN');
  if (gamifyLevel(0) !== 'STARTER' || gamifyLevel(100) !== 'SHARP') bad.push('level bands broken');
  return bad;
}
