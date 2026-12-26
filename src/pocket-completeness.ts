/* Pocket completeness — every Pocket-Option-style feature vs MTI6.
 *
 * Lane C audit registry. It expands the 14-row audit inside
 * src/pocket-trading-layout.ts (POCKET_FEATURE_AUDIT, taken partly
 * from a lane brief) to the full 22-feature Pocket-style list, and
 * re-checks each row against the files named in `evidence`:
 * src/pocket-trading-layout.ts, src/screens/CryptoMarketScreen.tsx,
 * src/components/PocketChartChrome.tsx,
 * src/components/PocketTradingPanel.tsx, and src/trading-*.ts
 * (plus the timeframe registry those screens import). This is a
 * code audit, not a live-preview measurement: a feature can be
 * PRESENT in code and still need Daniel's preview/Galaxy check.
 *
 * Status meanings (exactly one per feature):
 *   PRESENT       — works end-to-end in MTI6 observe/prepare form.
 *                   Named limits (e.g. a fixed coin list, a rung
 *                   labelled NOT_CONNECTED) stay in the reason.
 *   PARTIAL       — real logic and/or UI exists, but a key part
 *                   (overlay drawing, persistence wiring, a feed,
 *                   a panel) is still missing.
 *   MISSING       — no implementation in the audited files.
 *   GATED         — the prepare/observe half exists; the real
 *                   action is blocked by Daniel's execution gate.
 *   NOT_CONNECTED — the slot/seam exists, but the external feed,
 *                   account, or source behind it is not connected,
 *                   so the value is NO_DATA / UNKNOWN, never 0 and
 *                   never invented.
 *
 * Pure data + pure functions: fetches nothing, connects to no
 * venue/wallet/provider, holds no key, places nothing.
 * Execution is GATED/DISABLED always: canExecute is false on
 * every row and canExecuteTransaction() always returns false.
 * No payout, balance, profit, or win rate is fabricated here;
 * a 100% profit / 100% win rate is impossible (noise, spread,
 * fees, gaps, and a house payout under 100% by design).
 * Counts are derived from the registry, never typed.
 */

export const POCKET_COMPLETENESS_TRUTH = {
  mode: 'OBSERVE_PREPARE_ONLY',
  execution: 'DISABLED',
  canExecute: false,
  placed: false,
  guaranteedProfit: false,
  winRate100Possible: false,
  profit100Possible: false,
  auditKind: 'CODE_AUDIT_NOT_LIVE_PREVIEW',
  scopeNote:
    'Audited against src/pocket-trading-layout.ts, ' +
    'src/screens/CryptoMarketScreen.tsx, the Pocket chart/panel ' +
    'components, and src/trading-*.ts. Features elsewhere in the ' +
    'repo are out of scope and are not claimed either way.',
  statusNote:
    'PRESENT means usable in observe/prepare form, not live ' +
    'trading. GATED and NOT_CONNECTED are honest states, not ' +
    'failures to hide: nothing is zero-filled or invented.',
  affectsCanonical: false,
} as const;

/** Files this audit actually read; every row cites from these. */
export const POCKET_COMPLETENESS_AUDITED_FILES: readonly string[] = [
  'src/pocket-trading-layout.ts',
  'src/screens/CryptoMarketScreen.tsx',
  'src/components/PocketChartChrome.tsx',
  'src/components/PocketTradingPanel.tsx',
  'src/components/PocketDeskPanels.tsx',
  'src/trading-analysis.ts',
  'src/trading-screen-pro.ts',
  'src/trading-indicators.ts',
  'src/trading-orderbook.ts',
  'src/trading-alerts-journal.ts',
  'src/trading-risk-inventory.ts',
  'src/trading-risk-settings.ts',
  'src/timeframe-selector.ts',
];

/** Owner gate: financial execution is disabled by design. */
export function canExecuteTransaction(): false {
  return false;
}

export type PocketCompletenessStatus =
  | 'PRESENT' | 'PARTIAL' | 'MISSING' | 'GATED' | 'NOT_CONNECTED';

export const POCKET_COMPLETENESS_STATUSES:
  readonly PocketCompletenessStatus[] = [
    'PRESENT', 'PARTIAL', 'MISSING', 'GATED', 'NOT_CONNECTED',
  ];

export type PocketCompletenessCategory =
  | 'LAYOUT_CHART' | 'TRADE_TICKET' | 'ACCOUNT'
  | 'TOOLS' | 'RECORDS' | 'SOCIAL';

export interface PocketCompletenessRow {
  id: string;
  /** The Pocket-style feature, in plain words. */
  feature: string;
  category: PocketCompletenessCategory;
  status: PocketCompletenessStatus;
  /** What the Pocket-style screen offers for this feature. */
  pocketExpectation: string;
  /** Honest MTI6 state in the audited files, with the limit. */
  reason: string;
  /** The next concrete step, or the gate/ruling that comes first. */
  nextStep: string;
  /** Audited files (with symbols) this row's status rests on. */
  evidence: string[];
  prepareOnly: true;
  canExecute: false;
  guaranteedProfit: false;
}

type RowInput = Omit<PocketCompletenessRow,
  'prepareOnly' | 'canExecute' | 'guaranteedProfit'>;
const F = (r: RowInput): PocketCompletenessRow => ({
  ...r, prepareOnly: true, canExecute: false, guaranteedProfit: false,
});

export const POCKET_COMPLETENESS: PocketCompletenessRow[] = [
  F({ id: 'asset-strip', feature: 'Asset strip (top tabs)',
    category: 'LAYOUT_CHART', status: 'PARTIAL',
    pocketExpectation: 'Tabs across currencies, crypto, stocks and ' +
      'commodities, each tab showing its payout %, with search.',
    reason: 'PocketChartChrome renders selectable asset tabs and ' +
      'CryptoMarketScreen feeds it 7 crypto pairs (BTC..ADA /USD), ' +
      'but payout per tab is NO_DATA, there is no asset search, and ' +
      'no forex/stock/commodity tabs — stocks read NOT_CONNECTED ' +
      'on the screen. The strip works; the catalogue behind it ' +
      'is crypto-only and payout-less.',
    nextStep: 'Add asset search and more asset classes only as ' +
      'governed price sources land; per-asset payout stays ' +
      'UNKNOWN until a measured payout source exists.',
    evidence: ['src/components/PocketChartChrome.tsx (asset tablist, ' +
      'PAYOUT_NO_DATA_LABEL)',
      'src/screens/CryptoMarketScreen.tsx (PRICE_COINS, Stocks panel)',
      'src/pocket-trading-layout.ts (ASSET_STRIP_TOP, NOT_CONNECTED)'] }),

  F({ id: 'chart-types', feature: 'Chart types (candles / line / area / bars)',
    category: 'LAYOUT_CHART', status: 'PARTIAL',
    pocketExpectation: 'Switch the big chart between candles, ' +
      'line, area and bars, all drawing the same live feed.',
    reason: 'Only Line is live: PocketChartChrome lists all four ' +
      'types but Candles, Area and Bars are disabled and labelled ' +
      'NOT_CONNECTED, and CryptoMarketScreen draws a line/area-fill ' +
      'polyline from fetchHistory points (honest empty frame on ' +
      'NO_DATA). No candle/bar rendering exists in the audited files.',
    nextStep: 'Build candle/bar rendering from real OHLC history ' +
      'with provenance, then enable those types; never draw them ' +
      'from line points dressed up as candles.',
    evidence: ['src/components/PocketChartChrome.tsx (CHART_TYPES, ' +
      'only line live)',
      'src/screens/CryptoMarketScreen.tsx (polyline chart, crosshair)'] }),

  F({ id: 'timeframes', feature: 'Timeframes',
    category: 'LAYOUT_CHART', status: 'PRESENT',
    pocketExpectation: 'Pick the chart timeframe from seconds ' +
      'through hours/days and the chart redraws at that scale.',
    reason: 'The timeframe registry holds 36 entries (1s..max) ' +
      'with a selector and Settings control wired into ' +
      'CryptoMarketScreen, and fetchHistory accepts every id. ' +
      'Honest limits stay labelled per rung: 1s-30s are ' +
      'NOT_CONNECTED_TICK_FEED (no tick feed; honest NO_DATA, ' +
      'never made-up points) and windows past 1y are derived ' +
      'aggregation, labelled derived.',
    nextStep: 'A governed sub-minute tick feed is the only step ' +
      'that can light up 1s-30s; it needs its own ruling and ' +
      'freshness labels before any second-scale chart is drawn.',
    evidence: ['src/timeframe-selector.ts (TIMEFRAMES, 36 entries)',
      'src/screens/CryptoMarketScreen.tsx (TimeframeSelector, range)',
      'src/trading-screen-pro.ts (baseline: 36 timeframes)'] }),

  F({ id: 'expiry', feature: 'Expiry picker',
    category: 'TRADE_TICKET', status: 'PRESENT',
    pocketExpectation: 'Pick how long the trade runs (seconds to ' +
      'hours) before tapping UP or DOWN.',
    reason: 'One canonical ladder since 2026-12-26: ' +
      'pocket-trading-layout EXPIRY_OPTIONS (14 rungs, 5s..4h, ' +
      'plain-words label and risk note per rung) is the only ' +
      'list, and PocketTradingPanel derives its time buttons ' +
      'from it and carries the pick into the prepared draft. ' +
      'Limit stays: this is prepare-only time — no venue expiry ' +
      'exists while execution is gated.',
    nextStep: 'Keep the panel deriving from EXPIRY_OPTIONS (never ' +
      'a second list); venue expiry stays gated with execution.',
    evidence: ['src/components/PocketTradingPanel.tsx ' +
      '(POCKET_EXPIRIES derived from EXPIRY_OPTIONS)',
      'src/pocket-trading-layout.ts (EXPIRY_OPTIONS, expiryById)'] }),

  F({ id: 'amount', feature: 'Amount box with presets',
    category: 'TRADE_TICKET', status: 'PRESENT',
    pocketExpectation: 'Type an amount or tap a preset; +/- steps ' +
      'adjust it against the account balance.',
    reason: 'One canonical preset list since 2026-12-26: the ' +
      'layout module AMOUNT_PRESETS (8 presets, $1..$500) is ' +
      're-exported by PocketTradingPanel, whose typed amount box ' +
      'validates through the same validateAmount (above 0 to ' +
      'prepare, blank is UNKNOWN never 0). Limits: there are no ' +
      '+/- steppers, the risk-profile cap check is not wired ' +
      'into the panel, and venue minimum/maximum are UNKNOWN ' +
      'because no venue is connected.',
    nextStep: 'Wire checkRiskCap into the panel with Daniel\'s cap ' +
      'values and add steppers; venue limits stay UNKNOWN until ' +
      'a venue ruling exists.',
    evidence: ['src/components/PocketTradingPanel.tsx ' +
      '(POCKET_AMOUNT_PRESETS = AMOUNT_PRESETS, amount input)',
      'src/pocket-trading-layout.ts (AMOUNT_PRESETS, validateAmount, ' +
      'checkRiskCap)'] }),

  F({ id: 'up-down', feature: 'UP / DOWN buttons',
    category: 'TRADE_TICKET', status: 'GATED',
    pocketExpectation: 'Big green UP and red DOWN buttons that ' +
      'place the fixed-time trade immediately.',
    reason: 'The buttons exist and work as PREPARE only: ' +
      'PocketTradingPanel hands a PREPARED draft to the parent, ' +
      'prepareDirection classifies the ticket with checks, and ' +
      'EXECUTE renders disabled. Placing is GATED/DISABLED by ' +
      'owner gate — placed:false and canExecute:false on every ' +
      'outcome, including a fully-checked ticket.',
    nextStep: 'None without Daniel\'s specific execution ruling. ' +
      'Until then UP/DOWN prepare and practice only, and the ' +
      'gate wording stays on the buttons themselves.',
    evidence: ['src/components/PocketTradingPanel.tsx (UP/DOWN ' +
      'prepare, EXECUTE disabled)',
      'src/pocket-trading-layout.ts (prepareDirection, ' +
      'canExecuteTransaction)',
      'src/screens/CryptoMarketScreen.tsx (execution boundary)'] }),

  F({ id: 'payout', feature: 'Payout % display',
    category: 'ACCOUNT', status: 'NOT_CONNECTED',
    pocketExpectation: 'Each asset and the trade ticket show the ' +
      'payout % (expected return) before you commit.',
    reason: 'The display slots exist (chart chrome badge, panel ' +
      'line, layout right rail) and all read NO_DATA / UNKNOWN: ' +
      'no measured payout source is connected and payout is ' +
      'never guessed, averaged or defaulted. prepareDirection ' +
      'only does payout maths when a measured % is passed in, ' +
      'and rejects a claimed 100%+ payout as impossible.',
    nextStep: 'Connect a governed, measured payout source with ' +
      'source + freshness labels; until then every slot honestly ' +
      'reads payout UNKNOWN / NO_DATA.',
    evidence: ['src/components/PocketTradingPanel.tsx ' +
      '(POCKET_PAYOUT_STATE = NO_DATA)',
      'src/components/PocketChartChrome.tsx (PAYOUT_NO_DATA_LABEL)',
      'src/pocket-trading-layout.ts (payout UNKNOWN unless measured)'] }),

  F({ id: 'balance', feature: 'Account balance',
    category: 'ACCOUNT', status: 'NOT_CONNECTED',
    pocketExpectation: 'Real (and demo) balance shown at the top, ' +
      'updating as trades open and close.',
    reason: 'The panel balance line reads NO DATA because no ' +
      'account or wallet is connected in the audited files; ' +
      'balanceState keeps an unmeasured balance NO_DATA with ' +
      'value null, never $0.00, while an explicit typed 0 stays ' +
      'a known 0. Portfolio-heat/exposure panels likewise read ' +
      'UNKNOWN, not zero.',
    nextStep: 'Owner ruling plus a governed read-only balance ' +
      'source (watch-only first); a typed balance may be shown ' +
      'meanwhile only when labelled typed.',
    evidence: ['src/components/PocketTradingPanel.tsx ' +
      '(POCKET_BALANCE_STATE = NO_DATA)',
      'src/pocket-trading-layout.ts (balanceState)',
      'src/trading-screen-pro.ts (portfolio-heat, exposure: ' +
      'NOT_CONNECTED)'] }),

  F({ id: 'indicators', feature: 'Indicators / overlays',
    category: 'TOOLS', status: 'PARTIAL',
    pocketExpectation: 'Add indicators (moving averages, RSI, ' +
      'Bollinger, Alligator...) and see them drawn on the chart.',
    reason: 'The catalogue and maths are present — 59 indicators ' +
      'with pure calculations in trading-indicators, the same 59 ' +
      'as toggle choices in trading-risk-settings, and chips on ' +
      'the chart chrome that persist Daniel\'s on/off picks. ' +
      'Missing: nothing draws an indicator overlay on the ' +
      'CryptoMarketScreen chart yet, and breadth / relative-' +
      'strength entries still need a basket / benchmark series ' +
      'that one symbol\'s chart cannot fake.',
    nextStep: 'Draw toggled indicators from real candle history ' +
      'on the chart (null = NO_DATA gaps, never interpolated), ' +
      'starting with the default-on set.',
    evidence: ['src/trading-indicators.ts (INDICATOR_CATALOG, 59 ' +
      'calculations)',
      'src/trading-risk-settings.ts (INDICATOR_CATALOG toggles)',
      'src/screens/CryptoMarketScreen.tsx (indicator chips, ' +
      'line-only chart)'] }),

  F({ id: 'analysis', feature: 'Analysis tools',
    category: 'TOOLS', status: 'PARTIAL',
    pocketExpectation: 'A technical-analysis surface: drawing ' +
      'tools, trend/support lines, and a plain read of what the ' +
      'chart is doing.',
    reason: 'Analysis pieces exist as logic and panel specs — ' +
      'indicator maths, trading-analysis plain readings with an ' +
      'observe-only UP/DOWN/NEUTRAL lean, analyzeOrderBook, the ' +
      '36 pro panels, position sizing, R:R and a pre-trade ' +
      'checklist — but none of it is rendered on ' +
      'CryptoMarketScreen yet, and there are no drawing tools ' +
      '(trendlines, rays, retracement placement) on the chart. ' +
      'A lean is not a buy/sell signal and promises no profit.',
    nextStep: 'Wire trading-analysis into an observe-only panel ' +
      'for the selected asset/timeframe (real bars only, NO_DATA ' +
      'honest); drawing tools after candle rendering.',
    evidence: ['src/trading-analysis.ts (analyzeTrading, observe lean)',
      'src/trading-screen-pro.ts (36 panels, checklist, ' +
      'positionSize, riskReward)',
      'src/trading-indicators.ts (TRADING_INDICATOR_GUARD)',
      'src/trading-orderbook.ts (analyzeOrderBook)'] }),

  F({ id: 'order-book', feature: 'Order book / depth',
    category: 'TOOLS', status: 'NOT_CONNECTED',
    pocketExpectation: 'Live bid/ask depth beside the chart, ' +
      'updating with the market.',
    reason: 'The depth maths is complete (normalize, spread/mid, ' +
      'cumulative depth, imbalance, walls, slippage, freshness ' +
      'refusal of stale snapshots), but the venue feed seam is ' +
      'NOT_CONNECTED by construction — getVenueOrderBook returns ' +
      'no snapshot and no fake levels — and the screen order-book ' +
      'panel reads NO DATA, and the PocketDeskPanels order-book ' +
      'panel is likewise NO DATA. Logic present, feed absent.',
    nextStep: 'A governed venue depth feed ruling, then wire the ' +
      'seam with provenance + freshness; stale books must keep ' +
      'reading STALE, never current.',
    evidence: ['src/trading-orderbook.ts (ORDER_BOOK_VENUE_FEED, ' +
      'getVenueOrderBook)',
      'src/screens/CryptoMarketScreen.tsx (Order book: ' +
      'NOT_CONNECTED, NO_DATA)'] }),

  F({ id: 'alerts', feature: 'Price / indicator alerts',
    category: 'TOOLS', status: 'PARTIAL',
    pocketExpectation: 'Set an alert on a price or indicator and ' +
      'get notified when it triggers.',
    reason: 'Alert logic is present: 6 rule kinds (price cross, ' +
      'percent move, volume spike, indicator cross, risk/' +
      'drawdown, stale data) evaluated only on measured inputs ' +
      '(unmeasured never fires), with cooldown/dedupe and a ' +
      'localStorage sanitizer. Missing: no live measured feed ' +
      'drives evaluation on the trading screen and no ' +
      'notification delivery is wired in the audited files; the ' +
      'PocketDeskPanels alerts panel exists but is not yet ' +
      'mounted on CryptoMarketScreen.',
    nextStep: 'Wire evaluation to the same governed price ' +
      'observations the chart uses, then add on-device ' +
      'notification delivery labelled with source + time.',
    evidence: ['src/components/PocketDeskPanels.tsx (AlertsPanel, unmounted)',
      'src/trading-alerts-journal.ts (ALERT_KIND_CATALOG, ' +
      'evaluateAlerts)',
      'src/trading-screen-pro.ts (baseline: alerts)'] }),

  F({ id: 'journal', feature: 'Trade journal',
    category: 'RECORDS', status: 'PARTIAL',
    pocketExpectation: 'A record of each trade with result, ' +
      'notes and lessons, reviewable over time.',
    reason: 'Journal logic is present: plan/observe/prepare ' +
      'entries, lesson tags, outcomes UNKNOWN until a measured ' +
      'close is recorded, stats derived only from closed ' +
      'measured entries (empty journal = NO_DATA, never 0% or ' +
      '100%), plus persistence. Missing: CryptoMarketScreen ' +
      'prepared tickets live in session state only and are not ' +
      'written into the journal store, and the PocketDeskPanels ' +
      'journal panel is not yet mounted on the trading screen.',
    nextStep: 'Persist prepared tickets as journal entries and ' +
      'render the journal in the bottom history strip with ' +
      'outcomes UNKNOWN until recorded.',
    evidence: ['src/trading-alerts-journal.ts (createJournalEntry, ' +
      'journalStats, storage)',
      'src/screens/CryptoMarketScreen.tsx (session-only prepared ' +
      'proposals)'] }),

  F({ id: 'risk', feature: 'Risk controls / inventory',
    category: 'TOOLS', status: 'PARTIAL',
    pocketExpectation: 'Limits that stop one bad trade (or one ' +
      'bad day) from doing outsized damage.',
    reason: 'The inventory is deep: 91 risks in 13 categories, ' +
      'risk profiles with prepare-only caps, 10 safety guards ' +
      'with Settings toggles, and the layout cap check. Missing: ' +
      'every risk\'s live state is UNMEASURED (nothing measures ' +
      'it yet), and the cap/guard checks are not enforced inside ' +
      'PocketTradingPanel\'s prepare path, so a prepared ticket ' +
      'can ignore Daniel\'s own limits; the PocketDeskPanels risk ' +
      'panel summarises the inventory but enforces nothing.',
    nextStep: 'Run checkRiskCap + enabled guards inside the ' +
      'panel prepare path and show the verdict on the ticket; ' +
      'live risk measurement only from governed sources.',
    evidence: ['src/trading-risk-inventory.ts (TRADING_RISKS, 91; ' +
      'RISK_PROFILES)',
      'src/trading-risk-settings.ts (RISK_GUARDS, profiles)',
      'src/pocket-trading-layout.ts (checkRiskCap)'] }),

  F({ id: 'history', feature: 'Trade history',
    category: 'RECORDS', status: 'PARTIAL',
    pocketExpectation: 'Closed trades listed with win/loss and ' +
      'profit per trade, filterable by asset and date.',
    reason: 'Only prepared-ticket history exists: the panel ' +
      'prepared list and the screen proposals list, both ' +
      'session-only, plus journal logic underneath. Venue trade ' +
      'history is NOT_CONNECTED, there are no win/loss or profit ' +
      'rows (none are invented), and prepared history does not ' +
      'survive a reload in the audited screen code.',
    nextStep: 'Persist prepared/journal history on-device and ' +
      'render it in the bottom strip; venue history stays ' +
      'NOT_CONNECTED until an account ruling exists.',
    evidence: ['src/pocket-trading-layout.ts (HISTORY_BOTTOM, ' +
      'history PARTIAL)',
      'src/screens/CryptoMarketScreen.tsx (prepared proposals, ' +
      'session only)',
      'src/trading-alerts-journal.ts (journal entries + stats)'] }),

  F({ id: 'demo-paper', feature: 'Demo / paper practice',
    category: 'RECORDS', status: 'PARTIAL',
    pocketExpectation: 'A demo account with pretend money that ' +
      'fills, counts down and settles like the real thing.',
    reason: 'Paper practice is specified (pro paper-trading ' +
      'panel: pretend money, labelled SIMULATED, feeding the ' +
      'journal) and prepared UP/DOWN tickets are the practice ' +
      'unit, but there is no demo account: no simulated balance ' +
      'Daniel sets, no countdown settlement of a prepared ' +
      'ticket against later prices, and no paper win/loss ' +
      'record. Nothing simulated is dressed as live.',
    nextStep: 'Settle prepared tickets on paper against measured ' +
      'later prices (labelled SIMULATED, outcome UNKNOWN when ' +
      'the price is NO_DATA) into the journal.',
    evidence: ['src/trading-screen-pro.ts (paper-trading-panel, ' +
      'LOCAL/SIMULATED)',
      'src/pocket-trading-layout.ts (demo-account PARTIAL)',
      'src/components/PocketTradingPanel.tsx (prepared list)'] }),

  F({ id: 'signals', feature: 'Trading signals',
    category: 'TOOLS', status: 'MISSING',
    pocketExpectation: 'Ready-made directional signals (asset, ' +
      'direction, expiry) to follow or one-tap trade.',
    reason: 'No signal source or signal list exists in the ' +
      'audited files, by design so far: indicators state they ' +
      'are not buy/sell instructions and emit no execution ' +
      'signal, and alerts are Daniel\'s own conditions, not ' +
      'someone else\'s directional calls. No signal is shown ' +
      'as a profit promise because none is shown at all.',
    nextStep: 'Owner ruling first; any signal source would need ' +
      'a named source, a measured track record including ' +
      'losses, and observe-only display before anything else.',
    evidence: ['src/trading-indicators.ts (emitsBuySellExecution' +
      'Signal: false)',
      'src/pocket-trading-layout.ts (signals: alerts only, no ' +
      'directional source)'] }),

  F({ id: 'social-copy', feature: 'Social feed / copy trading',
    category: 'SOCIAL', status: 'MISSING',
    pocketExpectation: 'See other traders, follow them, and copy ' +
      'their trades automatically.',
    reason: 'No social feed, trader profiles, follow or copy ' +
      'mechanism exists in the audited files. Copying would ' +
      'also be execution, which is GATED, so even an observe-' +
      'only profile list would need its own ruling before any ' +
      'copy action could be discussed.',
    nextStep: 'Owner ruling first; if ever built, observe-only ' +
      'profiles with measured records before any copy step.',
    evidence: ['src/pocket-trading-layout.ts (social-copy MISSING)',
      'src/screens/CryptoMarketScreen.tsx (no social/copy surface)'] }),

  F({ id: 'tournaments', feature: 'Tournaments / competitions',
    category: 'SOCIAL', status: 'MISSING',
    pocketExpectation: 'Timed competitions with leaderboards and ' +
      'prize pools ranked by trading result.',
    reason: 'No tournaments, leaderboards, standings or prize ' +
      'pools exist in the audited files, and no standings are ' +
      'fabricated. A prize pool would also be money movement, ' +
      'which needs Daniel\'s specific ruling.',
    nextStep: 'Owner ruling first; a local paper-practice ' +
      'leaderboard over journal results is the only honest ' +
      'first step, with no prizes.',
    evidence: ['src/pocket-trading-layout.ts (tournaments MISSING)',
      'src/trading-screen-pro.ts (no tournament panel among the 36)'] }),

  F({ id: 'open-trades', feature: 'Open trades with countdown',
    category: 'TRADE_TICKET', status: 'GATED',
    pocketExpectation: 'Open trades listed with live countdowns ' +
      'to expiry and current win/loss state.',
    reason: 'Nothing can be opened while execution is gated, so ' +
      'open trades are NO_DATA (unmeasured), never a measured 0: ' +
      'the screen Positions panel reads NOT_CONNECTED / NO_DATA ' +
      'and the panel shows prepared tickets instead, with no ' +
      'countdown. Real open trades are GATED with execution.',
    nextStep: 'Show prepared tickets with their expiry labels ' +
      '(paper countdown only, labelled SIMULATED); real open ' +
      'trades stay gated until an execution ruling.',
    evidence: ['src/screens/CryptoMarketScreen.tsx (Positions: ' +
      'NOT_CONNECTED, NO_DATA)',
      'src/pocket-trading-layout.ts (open-trades GATED)'] }),

  F({ id: 'news-calendar', feature: 'News / economic calendar',
    category: 'TOOLS', status: 'NOT_CONNECTED',
    pocketExpectation: 'Market news and scheduled economic ' +
      'events beside the chart, flagging volatile windows.',
    reason: 'The panel slot is specified (economic-calendar-news ' +
      'among the pro panels, plus a local session/market-hours ' +
      'clock and a news-event-pause guard), but the calendar/' +
      'news provider is NOT_CONNECTED: no headlines, events or ' +
      'impact ratings are shown, and "no news" is never claimed. ' +
      'Holiday calendars are UNKNOWN and labelled so.',
    nextStep: 'Connect a governed news/calendar source with ' +
      'provenance + freshness, then light the panel and the ' +
      'news-event-pause guard from measured event times.',
    evidence: ['src/trading-screen-pro.ts (economic-calendar-news ' +
      'NOT_CONNECTED; session clock LOCAL)',
      'src/trading-risk-settings.ts (news-event-pause guard)'] }),

  F({ id: 'watchlist', feature: 'Watchlist',
    category: 'LAYOUT_CHART', status: 'PRESENT',
    pocketExpectation: 'A favourites list of assets with live ' +
      'prices, tap to load the chart.',
    reason: 'CryptoMarketScreen watchlist shows 7 coins with ' +
      'live price, 24h change (NO_DATA when unmeasured, never ' +
      '0) and a provenance chip per figure, and tapping a row ' +
      'loads that coin. Limits: the list is fixed in code (no ' +
      'add/remove/search or favourites), stock tickers carry no ' +
      'prices (NOT_CONNECTED), and rows show no payout %.',
    nextStep: 'Make the list Daniel-editable on-device ' +
      '(add/remove/reorder, persisted), keeping provenance on ' +
      'every figure and NO_DATA honest.',
    evidence: ['src/screens/CryptoMarketScreen.tsx (Watchlist, ' +
      'CoinRow, ProvenanceChip)',
      'src/trading-screen-pro.ts (watchlist panel, LOCAL list)'] }),
];

export function pocketCompletenessById(
  id: string,
): PocketCompletenessRow | null {
  return POCKET_COMPLETENESS.find((r) => r.id === id) ?? null;
}

export function pocketCompletenessByStatus(
  status: PocketCompletenessStatus,
): PocketCompletenessRow[] {
  return POCKET_COMPLETENESS.filter((r) => r.status === status);
}

export interface PocketCompletenessAudit {
  featureCount: number;
  byStatus: Record<PocketCompletenessStatus, number>;
  idsByStatus: Record<PocketCompletenessStatus, string[]>;
  /** PRESENT ids: usable today in observe/prepare form. */
  presentIds: string[];
  /** Everything not PRESENT, in registry order — the work list. */
  notPresentIds: string[];
  auditedFileCount: number;
  auditKind: 'CODE_AUDIT_NOT_LIVE_PREVIEW';
  execution: 'DISABLED';
  canExecute: false;
  placed: false;
  guaranteedProfit: false;
}

/** Counts and id lists are derived from the registry, never typed. */
export function pocketCompletenessAudit(): PocketCompletenessAudit {
  const byStatus = {} as Record<PocketCompletenessStatus, number>;
  const idsByStatus = {} as Record<PocketCompletenessStatus, string[]>;
  for (const s of POCKET_COMPLETENESS_STATUSES) {
    byStatus[s] = 0;
    idsByStatus[s] = [];
  }
  for (const r of POCKET_COMPLETENESS) {
    byStatus[r.status]++;
    idsByStatus[r.status].push(r.id);
  }
  return {
    featureCount: POCKET_COMPLETENESS.length,
    byStatus,
    idsByStatus,
    presentIds: [...idsByStatus.PRESENT],
    notPresentIds: POCKET_COMPLETENESS
      .filter((r) => r.status !== 'PRESENT').map((r) => r.id),
    auditedFileCount: POCKET_COMPLETENESS_AUDITED_FILES.length,
    auditKind: 'CODE_AUDIT_NOT_LIVE_PREVIEW',
    execution: 'DISABLED',
    canExecute: false,
    placed: false,
    guaranteedProfit: false,
  };
}
