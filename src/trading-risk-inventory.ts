/* Trading risk inventory — the complete box of trading risks
 * bots and Daniel choose from (observe / prepare only).
 * 91 risks: 13 categories x 7 risks each, every category
 * filled A-Z (see riskCategorySummariesAZ / risksSortedAZ).
 *
 * Every risk a trade can carry, in plain words: what it is,
 * warning signs, what a bot checks, how to reduce it, which
 * timeframes it bites hardest, how bad it can get, the default
 * guard, and when to escalate to Daniel. Catalogue + classifier
 * only: this module fetches nothing, connects to no provider,
 * holds no key, and places no order.
 *
 * Choosing a risk profile NEVER enables trading. Execution is
 * DISABLED by owner gate: canExecute is false everywhere and
 * canExecuteTransaction() always returns false. No profile,
 * bot, or timeframe guarantees profit, and a 100% win rate is
 * impossible — noise, fees, spread, slippage, gaps, and regime
 * changes guarantee losing trades exist.
 *
 * Honest states: every risk's live state is UNMEASURED until a
 * governed source actually measures it — never a rating, never
 * a number invented from nothing. Unknown capital is NO_DATA
 * with amount null, never 0. Profile caps are PREPARE-only
 * planning limits; they authorize nothing.
 */

export const TRADING_RISK_TRUTH = {
  mode: 'OBSERVE_PREPARE_ONLY',
  execution: 'DISABLED',
  canExecute: false,
  guaranteedProfit: false,
  /** Explicit: no profile, bot, or strategy wins every trade. */
  winRate100Possible: false,
  winRateNote:
    'A 100% win rate is impossible under every risk profile: ' +
    'noise, fees, spread, slippage, gaps, and regime changes ' +
    'guarantee losing trades exist. Any claim otherwise is ' +
    'false by construction.',
  profileNote:
    'Choosing a risk profile only sets PREPARE-only planning ' +
    'limits. It never enables trading, never connects a ' +
    'wallet or exchange, and never moves money.',
  affectsCanonical: false,
} as const;

/** Owner gate: financial execution is disabled by design. */
export function canExecuteTransaction(): false {
  return false;
}

/* ------------------------------------------------------------------ */
/* Risks                                                               */
/* ------------------------------------------------------------------ */

export type RiskCategory =
  | 'MARKET' | 'COST' | 'LEVERAGE' | 'EVENT' | 'PORTFOLIO'
  | 'COUNTERPARTY' | 'CUSTODY_SECURITY' | 'PROTOCOL' | 'LEGAL'
  | 'DATA_LATENCY' | 'MODEL' | 'OPERATIONAL' | 'SURVIVAL';

export type RiskSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type TimeframeBand =
  | 'SECONDS' | 'MINUTES' | 'HOURS' | 'DAYS' | 'WEEKS_MONTHS' | 'ALL';

/** Live state of a risk right now. Nothing here is measured
 *  live, so every entry reads UNMEASURED — never estimated. */
export type RiskHonestState = 'UNMEASURED' | 'UNKNOWN' | 'NOT_CONNECTED';

export interface TradingRisk {
  id: string;
  /** Plain words Daniel can read at a glance. */
  plainName: string;
  category: RiskCategory;
  whatItIs: string;
  warningSigns: string[];
  /** What a bot must check before even preparing a plan. */
  botChecks: string[];
  mitigation: string[];
  /** Bands where this risk bites hardest; 'ALL' = every band. */
  timeframeRelevance: TimeframeBand[];
  timeframeNote: string;
  /** How bad it can get if unguarded — potential, not a live rating. */
  severity: RiskSeverity;
  /** Guard that is on unless Daniel deliberately changes it. */
  defaultGuard: string;
  /** When the bot stops preparing and asks Daniel. */
  escalateTrigger: string;
  honestState: RiskHonestState;
  canExecute: false;
  guaranteedProfit: false;
}

type RiskInput = Omit<
  TradingRisk, 'honestState' | 'canExecute' | 'guaranteedProfit'
>;

const R = (r: RiskInput): TradingRisk => ({
  ...r,
  honestState: 'UNMEASURED',
  canExecute: false,
  guaranteedProfit: false,
});

export const TRADING_RISKS: TradingRisk[] = [
  R({
    id: 'market-direction', plainName: 'Price goes the wrong way',
    category: 'MARKET',
    whatItIs: 'The asset moves against the position — the basic risk every trade carries, long or short.',
    warningSigns: ['Trend breaks against the position', 'Higher-timeframe trend opposes the trade', 'Price makes lower highs / higher lows against you'],
    botChecks: ['Higher-timeframe trend direction', 'Distance to invalidation level', 'Position size vs per-trade cap'],
    mitigation: ['Size by per-trade risk cap, not by conviction', 'Define invalidation before preparing', 'Skip trades fighting the higher-timeframe trend'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'Every band; faster bands reverse more often on noise alone.',
    severity: 'HIGH',
    defaultGuard: 'No prepared plan without an invalidation level and capped size.',
    escalateTrigger: 'Plan has no invalidation, or size would exceed the profile per-trade cap.',
  }),
  R({
    id: 'volatility', plainName: 'Wild price swings',
    category: 'MARKET',
    whatItIs: 'Price swings violently both ways, stopping out good ideas and whipsawing entries and exits.',
    warningSigns: ['Candle ranges suddenly much larger than recent average', 'Repeated stop-outs in both directions', 'Volatility index / ATR spiking'],
    botChecks: ['ATR vs its recent average', 'Stop distance vs current candle range', 'Size reduced as volatility rises'],
    mitigation: ['Cut size when volatility expands', 'Widen invalidation or stand aside', 'Avoid tight stops inside normal noise'],
    timeframeRelevance: ['SECONDS', 'MINUTES', 'HOURS'],
    timeframeNote: 'Worst intraday; daily bands feel it as gap-and-range days.',
    severity: 'HIGH',
    defaultGuard: 'Size scales down as measured volatility rises; no fixed size in a spike.',
    escalateTrigger: 'Volatility is multiples of its recent average and the plan still uses normal size.',
  }),
  R({
    id: 'liquidity', plainName: 'Cannot get out (thin market)',
    category: 'MARKET',
    whatItIs: 'Too few buyers/sellers — exiting moves the price hard or is impossible at any fair price.',
    warningSigns: ['Low 24h volume vs position size', 'Thin order book, few resting orders', 'Wide spread that does not tighten'],
    botChecks: ['Volume vs planned size', 'Order-book depth near price', 'Spread and depth on the actual venue'],
    mitigation: ['Cap size to a small fraction of daily volume', 'Prefer liquid venues/pairs', 'Plan the exit before the entry'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'Fast bands need instant exit liquidity; slow bands still trap large size.',
    severity: 'CRITICAL',
    defaultGuard: 'No prepared plan where size is a large share of visible depth/volume.',
    escalateTrigger: 'Exit would need to consume most of the visible book, or volume data is missing.',
  }),
  R({
    id: 'spread', plainName: 'Buy/sell price gap (spread)',
    category: 'COST',
    whatItIs: 'The gap between best buy and best sell price is an instant cost paid on entry and exit.',
    warningSigns: ['Spread wider than the expected move', 'Spread widening as volatility rises', 'Off-hours or weekend thin quoting'],
    botChecks: ['Live spread in bps vs profile cap', 'Spread vs expected edge after fees', 'Venue spread vs other venues'],
    mitigation: ['Skip when spread eats the edge', 'Use limit-style preparation, never chase', 'Trade liquid hours/pairs'],
    timeframeRelevance: ['SECONDS', 'MINUTES'],
    timeframeNote: 'Dominates seconds/minutes trades; minor for weeks-long holds.',
    severity: 'MEDIUM',
    defaultGuard: 'Prepared plan blocked when spread exceeds the profile max-spread cap.',
    escalateTrigger: 'Spread data is stale/missing, or spread exceeds cap but plan proceeds anyway.',
  }),
  R({
    id: 'slippage', plainName: 'Worse fill than expected (slippage)',
    category: 'COST',
    whatItIs: 'The executed price differs from the seen price because the market moved or the order ate the book.',
    warningSigns: ['Fast-moving tape', 'Size large vs book depth', 'Market-order style plans in thin books'],
    botChecks: ['Expected slippage vs profile cap', 'Book depth consumed by planned size', 'Recent realized slippage on the venue'],
    mitigation: ['Cap size vs depth', 'Set a max-slippage tolerance in the plan', 'Avoid preparing market orders into spikes'],
    timeframeRelevance: ['SECONDS', 'MINUTES', 'HOURS'],
    timeframeNote: 'A speed-and-size risk; slow small trades barely feel it.',
    severity: 'HIGH',
    defaultGuard: 'Plan carries an explicit max-slippage cap from the profile; beyond it, no prepare.',
    escalateTrigger: 'Expected slippage unknown (no book data) or above cap.',
  }),
  R({
    id: 'fees-and-carry', plainName: 'Fees, funding, gas, borrow costs',
    category: 'COST',
    whatItIs: 'Trading fees, perp funding, network gas, and borrow interest quietly tax every trade and every hour held.',
    warningSigns: ['Many small trades (fee drag compounds)', 'Funding rate strongly against the position', 'Gas spikes on-chain', 'Borrow rate rising on shorts/margin'],
    botChecks: ['Round-trip fee vs expected edge', 'Current funding/borrow rate and sign', 'Gas estimate for on-chain routes'],
    mitigation: ['Require edge comfortably above round-trip cost', 'Trade less often, larger timeframe', 'Avoid holding through adverse funding'],
    timeframeRelevance: ['SECONDS', 'MINUTES', 'HOURS', 'DAYS'],
    timeframeNote: 'Fast bands pay fees most often; funding/borrow punish slow leveraged holds.',
    severity: 'MEDIUM',
    defaultGuard: 'No prepared plan whose expected edge does not clear round-trip costs.',
    escalateTrigger: 'Fee/funding/gas inputs unknown — cost side reads NO_DATA, never assumed zero.',
  }),
  R({
    id: 'leverage-margin', plainName: 'Borrowed size (leverage / margin)',
    category: 'LEVERAGE',
    whatItIs: 'Borrowing magnifies gains and losses; a small adverse move can wipe the margin posted.',
    warningSigns: ['Leverage above profile cap', 'Margin ratio shrinking', 'Borrow rate or funding climbing'],
    botChecks: ['Effective leverage vs profile cap', 'Margin ratio and maintenance level', 'Loss at invalidation vs account cap'],
    mitigation: ['Default to no leverage; cap hard when allowed', 'Size from loss-at-invalidation, not margin posted', 'Keep spare margin unposted'],
    timeframeRelevance: ['MINUTES', 'HOURS', 'DAYS'],
    timeframeNote: 'Any band can be levered; intraday leverage meets intraday noise.',
    severity: 'CRITICAL',
    defaultGuard: 'Leverage off unless the profile explicitly allows it, and never above its cap.',
    escalateTrigger: 'Any plan requesting leverage above cap, or margin terms unread/unknown.',
  }),
  R({
    id: 'liquidation', plainName: 'Forced close (liquidation)',
    category: 'LEVERAGE',
    whatItIs: 'The venue force-closes a margined/levered position at the worst moment, often with extra penalty.',
    warningSigns: ['Price approaching liquidation level', 'Margin ratio near maintenance', 'Volatility spike while levered'],
    botChecks: ['Distance to liquidation price vs ATR', 'Whether invalidation sits before liquidation', 'Cross vs isolated margin exposure'],
    mitigation: ['Keep liquidation far beyond invalidation', 'Isolated margin so one trade cannot drain the account', 'De-lever into volatility spikes'],
    timeframeRelevance: ['SECONDS', 'MINUTES', 'HOURS', 'DAYS'],
    timeframeNote: 'Liquidations cascade in minutes during crashes, whatever the plan timeframe.',
    severity: 'CRITICAL',
    defaultGuard: 'No prepared levered plan whose liquidation level is inside normal noise.',
    escalateTrigger: 'Liquidation distance unknown, or closer than the invalidation level.',
  }),
  R({
    id: 'gap', plainName: 'Price jumps over your exit (gap)',
    category: 'EVENT',
    whatItIs: 'Price jumps from one level to another with no trading between — stops fill far worse, or not at the planned price.',
    warningSigns: ['Overnight/weekend holds', 'Earnings or major announcement pending', 'Illiquid asset with jumpy history'],
    botChecks: ['Scheduled events inside the hold window', 'Historical gap size vs stop distance', 'Overnight/weekend exposure in the plan'],
    mitigation: ['Size assuming the stop can be jumped', 'Reduce or close before known events', 'Avoid levered overnight holds'],
    timeframeRelevance: ['HOURS', 'DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'A holding-through-closed/quiet-hours risk; seconds trades rarely gap.',
    severity: 'HIGH',
    defaultGuard: 'Prepared plans state worst-case gap loss, not just stop loss.',
    escalateTrigger: 'Gap loss would breach the daily-loss cap while stop loss would not.',
  }),
  R({
    id: 'news-event', plainName: 'News / announcement shock',
    category: 'EVENT',
    whatItIs: 'CPI, rate decisions, earnings, hacks, listings, lawsuits — scheduled or sudden news reprices everything at once.',
    warningSigns: ['Major release inside the trade window', 'Rumours moving price before confirmation', 'Headline-driven volume spikes'],
    botChecks: ['Economic/event calendar vs hold window', 'Whether the move is headline or flow driven', 'Spread/liquidity behaviour around past releases'],
    mitigation: ['Stand aside or shrink size into known events', 'Never prepare on an unverified headline', 'Wait for post-news liquidity to return'],
    timeframeRelevance: ['MINUTES', 'HOURS', 'DAYS'],
    timeframeNote: 'Minutes around a release are chaos; days feel the repricing trend.',
    severity: 'HIGH',
    defaultGuard: 'Plans overlapping major scheduled events are flagged, size cut or skipped.',
    escalateTrigger: 'Unverified breaking headline is the stated reason for the trade.',
  }),
  R({
    id: 'correlation', plainName: 'Everything moves together',
    category: 'PORTFOLIO',
    whatItIs: 'Positions that look separate fall together in stress, so real exposure is far larger than each trade suggests.',
    warningSigns: ['Many positions in one sector/theme', 'Correlations rising in sell-offs', 'All positions same direction, same driver'],
    botChecks: ['Correlated-cluster exposure vs profile cap', 'Shared driver (BTC beta, rates, sector)', 'Stress case: cluster moves as one'],
    mitigation: ['Cap total cluster exposure, not just per-trade', 'Diversify by driver, not by ticker', 'Count correlated trades as one big trade'],
    timeframeRelevance: ['HOURS', 'DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Builds over hours/days as positions accumulate; bites in one bad day.',
    severity: 'HIGH',
    defaultGuard: 'Cluster exposure capped by profile; new correlated plan counts against the same cap.',
    escalateTrigger: 'Cluster cap would be breached, or correlation data missing (UNKNOWN, not zero).',
  }),
  R({
    id: 'concentration', plainName: 'Too much in one bet',
    category: 'PORTFOLIO',
    whatItIs: 'One asset, venue, or strategy holds so much capital that its failure alone ruins the account.',
    warningSigns: ['Single position a large share of capital', 'Most funds on one exchange', 'One strategy generating all exposure'],
    botChecks: ['Single-asset share vs profile cap', 'Venue share of total capital', 'Strategy share of open risk'],
    mitigation: ['Hard single-asset cap from profile', 'Spread venues/custody', 'Trim winners that outgrow the cap'],
    timeframeRelevance: ['DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'A slow-building risk; one event collects it all at once.',
    severity: 'CRITICAL',
    defaultGuard: 'Single-asset and single-venue caps enforced at prepare time.',
    escalateTrigger: 'Any cap breach, or capital total unknown so shares cannot be computed (NO_DATA).',
  }),
  R({
    id: 'counterparty-exchange', plainName: 'Exchange / broker fails or freezes',
    category: 'COUNTERPARTY',
    whatItIs: 'The venue goes bankrupt, halts withdrawals, or freezes accounts — funds inaccessible or lost regardless of trade quality.',
    warningSigns: ['Withdrawal delays or new limits', 'Proof-of-reserves gaps, auditor resignations', 'Sudden terms changes, executive departures'],
    botChecks: ['Venue health signals and withdrawal status', 'Share of capital per venue', 'Whether funds need to be on-venue at all'],
    mitigation: ['Keep only working balance on-venue', 'Diversify venues', 'Withdraw profits to self-custody regularly'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'Timeframe-independent: exposure lasts as long as funds sit there.',
    severity: 'CRITICAL',
    defaultGuard: 'Venue exposure capped; idle capital does not sit on an exchange.',
    escalateTrigger: 'Withdrawal delay/freeze reported, or venue share above cap.',
  }),
  R({
    id: 'custody-keys', plainName: 'Losing keys / seed / access',
    category: 'CUSTODY_SECURITY',
    whatItIs: 'Lost seed phrase, dead hardware wallet, locked account — on-chain loss is usually irreversible and total.',
    warningSigns: ['Seed stored in one place or photographed', 'No tested recovery path', 'Single device/person holds all access'],
    botChecks: ['Recovery path exists and was tested', 'Backup redundancy (without seeing secrets)', 'Access inventory: what unlocks what'],
    mitigation: ['Offline redundant backups, never in chat/cloud photos', 'Test recovery with a small wallet first', 'Hardware wallet for meaningful sums'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'Not a market timeframe risk — a permanent, any-day risk.',
    severity: 'CRITICAL',
    defaultGuard: 'Bots never hold, see, or transmit seed phrases or private keys. Ever.',
    escalateTrigger: 'Any request for a seed/private key, or recovery path untested.',
  }),
  R({
    id: 'smart-contract', plainName: 'Contract bug / exploit',
    category: 'PROTOCOL',
    whatItIs: 'DeFi contract code is exploited or buggy — pooled funds drained even though the market did nothing wrong.',
    warningSigns: ['Unaudited or freshly changed contracts', 'Admin keys that can drain/pause', 'TVL fleeing, exploit rumours'],
    botChecks: ['Audit status and contract age', 'Admin/upgrade key powers', 'Approval scope granted to the contract'],
    mitigation: ['Prefer battle-tested contracts', 'Limit approvals, revoke unused ones', 'Cap exposure per protocol'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'Exposure lasts while funds are in the contract, any band.',
    severity: 'CRITICAL',
    defaultGuard: 'Per-protocol exposure cap; unlimited approvals never prepared.',
    escalateTrigger: 'Unaudited contract, drain-capable admin key, or exploit in progress.',
  }),
  R({
    id: 'bridge', plainName: 'Bridge hack / wrapped asset dies',
    category: 'PROTOCOL',
    whatItIs: 'Cross-chain bridges get hacked or insolvent; wrapped assets on the far side become unbacked and worthless.',
    warningSigns: ['Bridge TVL dropping fast', 'Wrapped asset trading below native', 'Bridge pauses or delayed relaying'],
    botChecks: ['Wrapped vs native price parity', 'Bridge design (lock/mint vs liquidity)', 'Amount in transit or wrapped'],
    mitigation: ['Prefer native assets and canonical routes', 'Move small test amounts first', 'Do not hold wrapped assets long-term'],
    timeframeRelevance: ['HOURS', 'DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Risk sits in the wrapped holding, not the trade timeframe.',
    severity: 'CRITICAL',
    defaultGuard: 'Bridge exposure capped and time-boxed in any prepared plan.',
    escalateTrigger: 'Wrapped asset depegs from native, or bridge halts.',
  }),
  R({
    id: 'stablecoin-depeg', plainName: 'Stablecoin loses its peg',
    category: 'PROTOCOL',
    whatItIs: 'A dollar stablecoin trades below $1 because reserves/redemption are doubted — "cash" itself loses value.',
    warningSigns: ['Price persistently under $0.99', 'Redemption delays, reserve questions', 'Outflows and widening spreads'],
    botChecks: ['Peg deviation across venues', 'Issuer reserve/redemption status', 'Share of capital in each stablecoin'],
    mitigation: ['Diversify stablecoins and issuers', 'Keep true cash/bank balance separate', 'Exit a depegging coin early, not hopefully'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'Depegs happen in hours; holding "stable" capital is the exposure.',
    severity: 'CRITICAL',
    defaultGuard: 'Per-stablecoin cap; depeg beyond tolerance escalates immediately.',
    escalateTrigger: 'Peg deviation beyond tolerance or redemption halted.',
  }),
  R({
    id: 'regulatory', plainName: 'Rules change / venue restricted',
    category: 'LEGAL',
    whatItIs: 'New regulation, sanctions, or venue policy restricts access, delists assets, or forces exits at bad prices.',
    warningSigns: ['Enforcement actions in the sector', 'Venue geo-blocking or delisting notices', 'Banking partners cutting crypto clients'],
    botChecks: ['Venue terms/jurisdiction vs Daniel location', 'Delisting or restriction notices', 'Asset regulatory status changes'],
    mitigation: ['Keep exit routes to bank/self-custody open', 'Avoid assets facing delisting', 'Do not rely on one jurisdiction/venue'],
    timeframeRelevance: ['DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Slow-moving until it is sudden; long holds carry it most.',
    severity: 'HIGH',
    defaultGuard: 'Plans note jurisdiction/venue restriction status; unknown reads UNKNOWN.',
    escalateTrigger: 'Delisting, freeze, or restriction notice touches a held/planned asset.',
  }),
  R({
    id: 'tax', plainName: 'Tax surprise',
    category: 'LEGAL',
    whatItIs: 'Every trade can be a taxable event; untracked gains, wash rules, and short-term rates create bills bigger than expected.',
    warningSigns: ['No trade records exported', 'High-frequency trading without tracking', 'Gains spent before tax reserved'],
    botChecks: ['Trade history exportable and complete', 'Realized gain/loss running total', 'Holding-period mix (short vs long term)'],
    mitigation: ['Record every trade from day one', 'Reserve a tax share of gains', 'Use proper tax software/professional'],
    timeframeRelevance: ['DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Fast trading multiplies taxable events; the bill arrives yearly.',
    severity: 'MEDIUM',
    defaultGuard: 'Bots keep records and never present pre-tax gains as spendable profit.',
    escalateTrigger: 'Records incomplete, or a large realized gain with no reserve.',
  }),
  R({
    id: 'latency', plainName: 'Too slow (latency)',
    category: 'DATA_LATENCY',
    whatItIs: 'Feed, decision, or order delay means acting on a price that no longer exists — fatal at fast timeframes.',
    warningSigns: ['Feed timestamps lagging real time', 'Fills consistently worse than seen price', 'API rate-limit throttling'],
    botChecks: ['Feed age at decision time', 'Round-trip delay budget per band', 'Rate-limit headroom'],
    mitigation: ['Match strategy speed to real latency', 'Drop sub-minute plans without tick feed', 'Widen edge requirement as latency grows'],
    timeframeRelevance: ['SECONDS', 'MINUTES'],
    timeframeNote: 'Decisive at seconds, relevant at minutes, minor at days.',
    severity: 'HIGH',
    defaultGuard: 'No prepared plan faster than the measured feed/decision latency supports.',
    escalateTrigger: 'Latency unmeasured (UNMEASURED) while plan assumes instant fills.',
  }),
  R({
    id: 'data-stale-quality', plainName: 'Stale / wrong / missing data',
    category: 'DATA_LATENCY',
    whatItIs: 'Decisions from stale prices, wrong candles, survivorship-biased history, or silent feed gaps — fake precision.',
    warningSigns: ['Timestamps not advancing', 'Prices disagree across venues', 'Missing candles, duplicated bars'],
    botChecks: ['Data age and completeness per source', 'Cross-venue price agreement', 'Gap/duplicate detection in history'],
    mitigation: ['Refuse to prepare on stale data', 'Cross-check at least two sources', 'Label UNKNOWN instead of filling zeros'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'Fast bands need fresh ticks; slow bands need clean long history.',
    severity: 'HIGH',
    defaultGuard: 'Stale or missing inputs degrade the plan to UNKNOWN — never silently zero.',
    escalateTrigger: 'Sources disagree materially, or freshness cannot be proven.',
  }),
  R({
    id: 'model-overfit', plainName: 'Strategy fooled by past data (overfit)',
    category: 'MODEL',
    whatItIs: 'A strategy tuned to history that will not repeat — backtest brilliance, live losses. Bot confidence is not certainty.',
    warningSigns: ['Many tuned parameters, thin trade count', 'Great backtest, poor paper results', 'Performance only in one regime/asset'],
    botChecks: ['Out-of-sample / walk-forward results', 'Trade count behind the statistics', 'Paper-trading record before any trust'],
    mitigation: ['Prefer simple rules with few parameters', 'Paper-trade first, long enough to include losses', 'Discount backtest returns heavily'],
    timeframeRelevance: ['MINUTES', 'HOURS', 'DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Fast bands overfit noise easiest; all bands can overfit regimes.',
    severity: 'HIGH',
    defaultGuard: 'No strategy is trusted from backtest alone; paper record required.',
    escalateTrigger: 'Plan cites backtest win rate as if it were a live guarantee.',
  }),
  R({
    id: 'regime-change', plainName: 'Market character changes',
    category: 'MODEL',
    whatItIs: 'Trend becomes chop, calm becomes crisis — the conditions a strategy was built for stop existing.',
    warningSigns: ['Strategy losses clustering', 'Volatility/trend measures flipping character', 'Correlations spiking toward 1'],
    botChecks: ['Current regime vs strategy design regime', 'Recent paper/live drawdown vs history', 'Volatility and trend strength state'],
    mitigation: ['Regime filter: stand aside when conditions mismatch', 'Multiple uncorrelated strategy styles', 'Kill-switch after defined drawdown'],
    timeframeRelevance: ['HOURS', 'DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Regimes persist hours to months; the break is what hurts.',
    severity: 'HIGH',
    defaultGuard: 'Prepared plans name the regime they assume; mismatch blocks prepare.',
    escalateTrigger: 'Losses cluster beyond the strategy historical pattern.',
  }),
  R({
    id: 'operational', plainName: 'Process / config / bot bug',
    category: 'OPERATIONAL',
    whatItIs: 'Wrong symbol, wrong size, duplicated order, bad config, bot logic error — the system does something nobody intended.',
    warningSigns: ['Config changed without review', 'Duplicate or runaway orders in paper', 'Alerts firing constantly (alert fatigue)'],
    botChecks: ['Dry-run/paper behaviour after every change', 'Size/symbol sanity bounds', 'Idempotency: one intent, one order'],
    mitigation: ['Hard bounds bots cannot exceed', 'Paper-test every change', 'Kill-switch Daniel can hit anytime'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'Faster automation makes bigger messes faster.',
    severity: 'CRITICAL',
    defaultGuard: 'Bots prepare only; hard caps and kill-switch sit outside bot control.',
    escalateTrigger: 'Any unexpected order/plan shape, duplicate, or bound breach.',
  }),
  R({
    id: 'human-error-emotion', plainName: 'Human error / emotion',
    category: 'OPERATIONAL',
    whatItIs: 'Fat-finger size, panic selling, FOMO chasing, revenge trading after losses, influencer copying.',
    warningSigns: ['Trading right after a big loss or win', 'Size creeping up emotionally', 'Urge to override the plan mid-trade'],
    botChecks: ['Daily loss vs cap before new plans', 'Trade frequency vs normal pattern', 'Size vs profile cap, always'],
    mitigation: ['Pre-written plan and caps decided calmly', 'Daily loss cap ends the day', 'Cooling-off rule after big moves'],
    timeframeRelevance: ['MINUTES', 'HOURS', 'DAYS'],
    timeframeNote: 'Intraday emotion is strongest; caps protect every band.',
    severity: 'HIGH',
    defaultGuard: 'Profile caps bind Daniel and bots equally; overrides escalate, never silent.',
    escalateTrigger: 'Cap override requested, or revenge-trading pattern detected.',
  }),
  R({
    id: 'security-attack', plainName: 'Phishing / hack / account takeover',
    category: 'CUSTODY_SECURITY',
    whatItIs: 'Fake sites, malware, SIM swap, stolen API keys, or session theft drain accounts directly.',
    warningSigns: ['Unexpected login/2FA prompts', 'API keys with withdrawal permission', 'Links arriving by DM/email urging action'],
    botChecks: ['API key permissions (never withdrawal)', '2FA/passkey status per account', 'Login alerts enabled'],
    mitigation: ['Hardware/passkey 2FA, unique passwords in vault', 'API keys trade-only, IP-restricted, no withdrawal', 'Verify URLs by bookmark, never by message link'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'Any-day risk, independent of trading timeframe.',
    severity: 'CRITICAL',
    defaultGuard: 'No key with withdrawal rights is ever prepared or stored by bots.',
    escalateTrigger: 'Suspicious login, key leak, or phishing attempt reported.',
  }),
  R({
    id: 'drawdown', plainName: 'Losing streak (drawdown)',
    category: 'SURVIVAL',
    whatItIs: 'A run of losses shrinks capital; recovering needs larger percentage gains than were lost (50% down needs 100% up).',
    warningSigns: ['Equity below recent peak and falling', 'Losses larger than strategy history', 'Urge to size up to win it back'],
    botChecks: ['Current drawdown vs profile limit', 'Daily/weekly loss vs caps', 'Size shrinking, not growing, in drawdown'],
    mitigation: ['Daily and weekly loss caps stop the bleeding', 'Reduce size in drawdown', 'Review before resuming, not during'],
    timeframeRelevance: ['DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Measured over days/weeks even if trades are intraday.',
    severity: 'HIGH',
    defaultGuard: 'Hitting the daily-loss cap ends preparing for the day. No exceptions in code.',
    escalateTrigger: 'Drawdown beyond profile limit, or cap hit repeatedly.',
  }),
  R({
    id: 'ruin', plainName: 'Blowing up the account (ruin)',
    category: 'SURVIVAL',
    whatItIs: 'Risking so much per trade that a normal losing streak mathematically ends the account — even with a real edge.',
    warningSigns: ['Per-trade risk a large share of capital', 'Martingale / doubling-down sizing', 'All-in trades, borrowed money trading'],
    botChecks: ['Per-trade risk % vs profile cap', 'Losses-in-a-row the account can survive', 'No doubling-down logic anywhere'],
    mitigation: ['Small fixed-fraction risk per trade', 'Never trade money needed for life', 'Survival first: stay in the game'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'Ruin math applies at every band; fast bands reach it sooner.',
    severity: 'CRITICAL',
    defaultGuard: 'Per-trade cap is a hard ceiling; doubling-down plans are refused.',
    escalateTrigger: 'Any plan whose loss streak math can reach ruin inside normal variance.',
  }),
  R({
    id: 'oracle-manipulation', plainName: 'Price feed manipulated (oracle)',
    category: 'PROTOCOL',
    whatItIs: 'A manipulated or broken price oracle triggers false liquidations and mispriced trades in DeFi/derivatives.',
    warningSigns: ['Oracle price far from spot venues', 'Thin pool feeding the oracle', 'Flash-loan sized volume spikes'],
    botChecks: ['Oracle vs multi-venue spot deviation', 'Oracle source depth/TWAP window', 'Liquidation price source in the plan'],
    mitigation: ['Prefer TWAP/multi-source oracles', 'Extra margin buffer vs oracle wicks', 'Avoid thin-pool oracle markets'],
    timeframeRelevance: ['SECONDS', 'MINUTES', 'HOURS'],
    timeframeNote: 'Manipulation is a minutes-scale attack with permanent effects.',
    severity: 'CRITICAL',
    defaultGuard: 'Plans flag oracle source; single thin-pool oracle blocks prepare.',
    escalateTrigger: 'Oracle deviates materially from spot, or source unknown.',
  }),
  R({
    id: 'market-manipulation', plainName: 'Pump, spoofing, wash trading',
    category: 'MARKET',
    whatItIs: 'Fake volume, spoofed book walls, and coordinated pumps lure buyers in before the dump.',
    warningSigns: ['Volume exploding with no news', 'Huge book walls that vanish', 'Social-media hype coordinated in bursts'],
    botChecks: ['Volume vs organic baseline', 'Book wall persistence', 'Holder concentration in small tokens'],
    mitigation: ['Avoid hyped illiquid tokens', 'Wait for manipulation to pass', 'Trust depth and history over hype'],
    timeframeRelevance: ['MINUTES', 'HOURS', 'DAYS'],
    timeframeNote: 'Pumps run minutes to days; the dump is always faster.',
    severity: 'HIGH',
    defaultGuard: 'Hype-driven illiquid plans are refused at prepare.',
    escalateTrigger: 'Manipulation signs present and plan still wants in.',
  }),
  R({
    id: 'mev-frontrunning', plainName: 'Front-running / MEV (on-chain)',
    category: 'COST',
    whatItIs: 'Bots see a pending on-chain trade and jump ahead, worsening the fill (sandwich attacks).',
    warningSigns: ['Fills worse than quoted on DEX swaps', 'High slippage tolerance set', 'Large swaps in thin pools'],
    botChecks: ['Slippage tolerance in the plan', 'Pool depth vs swap size', 'Private/protected routing availability'],
    mitigation: ['Tight slippage tolerance', 'Split large swaps', 'Use MEV-protected routes where available'],
    timeframeRelevance: ['SECONDS', 'MINUTES'],
    timeframeNote: 'A per-transaction risk at block speed.',
    severity: 'MEDIUM',
    defaultGuard: 'DEX plans carry tight slippage caps from the profile.',
    escalateTrigger: 'Swap size large vs pool with loose tolerance.',
  }),
  R({
    id: 'halt-delisting', plainName: 'Trading halt / delisting / freeze',
    category: 'EVENT',
    whatItIs: 'Venue halts the pair, delists the asset, or freezes withdrawals — exit disappears while price keeps falling elsewhere.',
    warningSigns: ['Delisting notices, monitoring tags', 'Pair halts during volatility', 'Withdrawal suspensions'],
    botChecks: ['Delisting/halt notices for held assets', 'Alternative exit venue exists', 'Withdrawal status per venue'],
    mitigation: ['Exit on delisting notice, not deadline day', 'Keep second-venue routes ready', 'Avoid assets under review'],
    timeframeRelevance: ['HOURS', 'DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Announced over days, enforced in a moment.',
    severity: 'HIGH',
    defaultGuard: 'Delisting-tagged assets blocked from new prepared plans.',
    escalateTrigger: 'Halt/delisting touches a held or planned asset.',
  }),
  R({
    id: 'short-squeeze', plainName: 'Short squeeze / borrow recall',
    category: 'LEVERAGE',
    whatItIs: 'Crowded shorts rush to cover, price spikes violently; borrow can be recalled or repriced overnight.',
    warningSigns: ['High short interest / negative funding extremes', 'Borrow rate spiking', 'Price rising on covering volume'],
    botChecks: ['Funding/short-crowding measures', 'Borrow availability and rate', 'Upside invalidation distance for shorts'],
    mitigation: ['Cap short size, hard upside stop', 'Avoid crowded shorts into catalysts', 'Prefer defined-risk structures'],
    timeframeRelevance: ['HOURS', 'DAYS'],
    timeframeNote: 'Squeezes ignite in hours and can run for days.',
    severity: 'HIGH',
    defaultGuard: 'Short plans require upside invalidation and crowding check.',
    escalateTrigger: 'Borrow recalled/rate explodes, or squeeze underway.',
  }),
  R({
    id: 'currency-fx', plainName: 'Currency moves against you',
    category: 'MARKET',
    whatItIs: 'Trading in a foreign/stable pair adds FX risk — the settlement currency moves even if the asset does not.',
    warningSigns: ['Pair quoted in weakening currency', 'FX volatility around central-bank events', 'Stablecoin pair instead of true cash'],
    botChecks: ['Quote currency exposure in the plan', 'FX trend/volatility for the pair', 'True settlement value, not just pair price'],
    mitigation: ['Measure results in Daniel settlement currency', 'Prefer direct pairs', 'Hedge or shorten foreign-currency holds'],
    timeframeRelevance: ['DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'FX drift matters over days-plus holds.',
    severity: 'MEDIUM',
    defaultGuard: 'Prepared plans state settlement-currency value.',
    escalateTrigger: 'FX move alone breaches a loss cap.',
  }),
  R({
    id: 'lockup-vesting', plainName: 'Money locked / vesting unlocks',
    category: 'PORTFOLIO',
    whatItIs: 'Staked, vested, or locked positions cannot exit when needed; unlock schedules dump new supply on holders.',
    warningSigns: ['Unbonding periods longer than risk horizon', 'Large unlock cliff approaching', 'Rewards paid in falling token'],
    botChecks: ['Lock/unbond duration vs plan horizon', 'Upcoming unlock size vs float', 'Real yield after token price risk'],
    mitigation: ['Never lock money needed soon', 'Size unlock-event exposure down', 'Count yield in settlement currency'],
    timeframeRelevance: ['WEEKS_MONTHS'],
    timeframeNote: 'A weeks/months commitment risk.',
    severity: 'MEDIUM',
    defaultGuard: 'Lock duration stated in plan; illiquid share capped.',
    escalateTrigger: 'Unlock cliff or lock extension hits a held position.',
  }),
  R({
    id: 'infrastructure-outage', plainName: 'Venue / chain / API outage',
    category: 'OPERATIONAL',
    whatItIs: 'Exchange, chain, RPC, or API goes down mid-move — cannot exit, hedge, or even see true prices.',
    warningSigns: ['Venue status incidents', 'RPC errors, chain congestion', 'API 5xx / rate-limit storms'],
    botChecks: ['Venue/chain status before preparing', 'Backup data source ready', 'Exposure if exit is blocked for hours'],
    mitigation: ['Size assuming exit can be blocked', 'Backup venue/data routes', 'Avoid max leverage into known maintenance'],
    timeframeRelevance: ['MINUTES', 'HOURS', 'DAYS'],
    timeframeNote: 'Outages strike in minutes; damage scales with leverage.',
    severity: 'HIGH',
    defaultGuard: 'Outage-state venues blocked from new prepared plans.',
    escalateTrigger: 'Outage during open exposure, or status unknown.',
  }),
  R({
    id: 'tail-systemic', plainName: 'Crash / black swan (everything falls)',
    category: 'SURVIVAL',
    whatItIs: 'Rare systemic crash: correlations go to 1, liquidity vanishes, stops gap — diversification stops working.',
    warningSigns: ['Credit stress, bank failures', 'Volatility term structure inverting', 'Liquidity drying across venues'],
    botChecks: ['Total exposure if everything gaps down together', 'Cash reserve share', 'Leverage anywhere in the stack'],
    mitigation: ['Keep a real cash reserve', 'No leverage that a crash can liquidate', 'Pre-written crash playbook, decided calmly'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'Builds over months, happens in days, remembered for years.',
    severity: 'CRITICAL',
    defaultGuard: 'Stress case stated for total exposure; reserve never fully deployed.',
    escalateTrigger: 'Systemic stress signals with high total exposure.',
  }),
  R({
    id: 'opportunity-inflation', plainName: 'Idle cash loses buying power',
    category: 'PORTFOLIO',
    whatItIs: 'Cash sitting idle loses to inflation and missed opportunity — real, but never a reason to force a bad trade.',
    warningSigns: ['Large idle balance for months', 'Inflation above cash yield', 'FOMO pressure to deploy everything'],
    botChecks: ['Idle share and duration', 'Cash yield vs inflation', 'Whether deployment urge is plan or FOMO'],
    mitigation: ['Staged deployment plan, not all-at-once', 'Yield on idle cash where safe', 'Opportunity cost never overrides caps'],
    timeframeRelevance: ['WEEKS_MONTHS'],
    timeframeNote: 'A slow risk; the cure must not create fast ones.',
    severity: 'LOW',
    defaultGuard: 'Idle-cash notes never loosen risk caps.',
    escalateTrigger: 'Deployment pressure used to argue past a cap.',
  }),
  R({
    id: 'false-breakout', plainName: 'Fake breakout traps buyers',
    category: 'MARKET',
    whatItIs: 'Price pokes past a watched level, pulls in breakout buyers, then falls back through it.',
    warningSigns: ['Breakout on weak volume', 'Price back under the level within a few candles', 'Long wick past the level, close back inside'],
    botChecks: ['Volume on the breakout candle', 'Close position vs the level, not just the wick', 'Retest holding before any prepare'],
    mitigation: ['Wait for a retest that holds', 'Size smaller on first breakouts', 'Treat a failed breakout as an exit signal'],
    timeframeRelevance: ['MINUTES', 'HOURS'],
    timeframeNote: 'Intraday breakouts fail most; daily closes are harder to fake.',
    severity: 'HIGH',
    defaultGuard: 'No prepared breakout plan on a wick alone; a closing confirmation is required.',
    escalateTrigger: 'Breakout volume or close confirmation is missing and the plan still chases.',
  }),
  R({
    id: 'range-chop', plainName: 'Sideways chop bleeds trend trades',
    category: 'MARKET',
    whatItIs: 'Price goes nowhere in a range, so trend entries keep getting stopped at both edges.',
    warningSigns: ['Lower highs and higher lows squeezing together', 'Moving averages flat and tangled', 'Repeated small stop-outs both ways'],
    botChecks: ['Trend strength measure before preparing', 'Range edges and distance to each', 'Recent stop-out count in this asset'],
    mitigation: ['Stand aside in chop or trade the range edges only', 'Cut size until a real trend shows', 'Require a wider expected move than the range noise'],
    timeframeRelevance: ['MINUTES', 'HOURS', 'DAYS'],
    timeframeNote: 'Chop punishes minutes/hours trend plans; it can last days.',
    severity: 'MEDIUM',
    defaultGuard: 'Trend plans are blocked while trend strength reads as chop.',
    escalateTrigger: 'Stop-outs cluster in chop and size has not been cut.',
  }),
  R({
    id: 'conversion-fee', plainName: 'Hidden currency conversion cost',
    category: 'COST',
    whatItIs: 'Converting between currencies or stablecoins takes a quiet cut on top of the trading fee.',
    warningSigns: ['Converted amount less than the quoted rate implies', 'Rate worse than the public market rate', 'Extra conversion step in the route'],
    botChecks: ['Effective conversion rate vs market rate', 'Number of conversion steps in the route', 'Total round-trip cost including conversion'],
    mitigation: ['Use direct pairs with no conversion step', 'Count conversion in the round-trip cost', 'Convert once, in size, at a fair rate'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'Paid on every conversion, whatever the trade timeframe.',
    severity: 'MEDIUM',
    defaultGuard: 'Prepared plans count conversion cost in round-trip cost, never as zero.',
    escalateTrigger: 'Conversion rate unknown or far from the market rate.',
  }),
  R({
    id: 'minimum-order-fee', plainName: 'Small trades eaten by minimum fees',
    category: 'COST',
    whatItIs: 'Minimum order sizes and flat minimum fees make tiny trades cost a huge share of their size.',
    warningSigns: ['Fee is a large percent of a small order', 'Minimum size forces bigger risk than planned', 'Many tiny trades each paying the floor fee'],
    botChecks: ['Fee as a percent of planned size', 'Minimum order size vs profile size cap', 'Count of small trades planned per day'],
    mitigation: ['Trade less often at a sane size', 'Skip trades below the fee-efficient size', 'Never raise size just to meet a minimum'],
    timeframeRelevance: ['SECONDS', 'MINUTES', 'HOURS'],
    timeframeNote: 'Fast small trades pay the floor fee most often.',
    severity: 'MEDIUM',
    defaultGuard: 'Plans whose fee share eats the edge are refused at prepare.',
    escalateTrigger: 'Minimum size would push risk past the profile cap.',
  }),
  R({
    id: 'withdrawal-transfer-fees', plainName: 'Moving money in and out costs',
    category: 'COST',
    whatItIs: 'Deposits, withdrawals, and network transfers charge fees and can take hours, trapping timing.',
    warningSigns: ['Withdrawal fee large vs balance', 'Network fee spiking on-chain', 'Withdrawal minimums stranding small balances'],
    botChecks: ['Withdrawal fee and minimum per venue', 'Network fee estimate for the route', 'Time the transfer actually takes'],
    mitigation: ['Batch transfers instead of many small ones', 'Keep working balance where it is needed', 'Check fees before preparing any move'],
    timeframeRelevance: ['HOURS', 'DAYS'],
    timeframeNote: 'A transfer-timing cost, felt over hours and days.',
    severity: 'LOW',
    defaultGuard: 'Transfer fees are stated in any prepared move plan, never assumed free.',
    escalateTrigger: 'Fee or timing unknown while the plan depends on the transfer.',
  }),
  R({
    id: 'margin-call', plainName: 'Margin call: add money or be closed',
    category: 'LEVERAGE',
    whatItIs: 'Losses shrink margin until the venue demands more collateral or closes the position itself.',
    warningSigns: ['Margin ratio falling toward maintenance', 'Venue warning messages arriving', 'Volatility rising while margin is thin'],
    botChecks: ['Margin ratio and distance to the call level', 'Spare collateral actually available', 'Loss at invalidation vs margin posted'],
    mitigation: ['Post less leverage, keep spare margin aside', 'Close or shrink before the call level', 'Never meet a margin call with life money'],
    timeframeRelevance: ['MINUTES', 'HOURS', 'DAYS'],
    timeframeNote: 'Margin calls arrive in fast moves, whatever the plan band.',
    severity: 'CRITICAL',
    defaultGuard: 'No prepared levered plan without spare margin beyond the call level.',
    escalateTrigger: 'Margin ratio near maintenance, or spare collateral unknown.',
  }),
  R({
    id: 'cross-margin-contagion', plainName: 'One bad trade drains the whole account',
    category: 'LEVERAGE',
    whatItIs: 'Cross margin lets one losing position eat collateral backing every other position.',
    warningSigns: ['All positions sharing one margin pool', 'One position loss growing unchecked', 'No per-position loss limit set'],
    botChecks: ['Margin mode on every planned position', 'Worst case if one position gaps', 'Total account loss if the pool is drained'],
    mitigation: ['Use isolated margin per position', 'Cap each position loss separately', 'Keep most capital out of the margin pool'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'Contagion lasts while positions share the pool, any band.',
    severity: 'CRITICAL',
    defaultGuard: 'Cross-margin plans are flagged; isolated margin is the default guard.',
    escalateTrigger: 'A plan would put the whole account behind one position.',
  }),
  R({
    id: 'auto-deleveraging', plainName: 'Winning trade force-closed by the venue',
    category: 'LEVERAGE',
    whatItIs: 'When losers cannot pay, some venues close winning leveraged positions to cover the hole.',
    warningSigns: ['Venue insurance fund shrinking', 'Extreme one-way move underway', 'Venue notices about deleveraging queues'],
    botChecks: ['Venue deleveraging rules, read in advance', 'Insurance fund size trend', 'Leverage level that enters the queue first'],
    mitigation: ['Use lower leverage to sit later in the queue', 'Take profit into extreme moves', 'Prefer venues with deep insurance funds'],
    timeframeRelevance: ['MINUTES', 'HOURS'],
    timeframeNote: 'Happens in crash minutes on leveraged venues.',
    severity: 'HIGH',
    defaultGuard: 'Levered plans state the venue deleveraging rule; unknown reads UNKNOWN.',
    escalateTrigger: 'Insurance fund draining while a levered plan is open.',
  }),
  R({
    id: 'leveraged-token-decay', plainName: 'Leveraged tokens decay in chop',
    category: 'LEVERAGE',
    whatItIs: 'Daily-reset leveraged tokens lose value in sideways markets even if price ends where it started.',
    warningSigns: ['Token down while the asset is flat', 'Choppy two-way swings for days', 'Holding a daily-reset token for weeks'],
    botChecks: ['Reset period of the token', 'Asset path since entry, not just endpoints', 'Decay vs the same exposure held directly'],
    mitigation: ['Treat leveraged tokens as short holds only', 'Never hold them through chop', 'Prefer plain spot for slow views'],
    timeframeRelevance: ['DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Decay compounds over days and weeks of chop.',
    severity: 'HIGH',
    defaultGuard: 'Leveraged-token plans carry a short hold limit and a decay warning.',
    escalateTrigger: 'Hold would stretch past days, or decay is not understood.',
  }),
  R({
    id: 'macro-rate-shock', plainName: 'Rate / inflation shock reprices all',
    category: 'EVENT',
    whatItIs: 'Central-bank decisions and inflation prints can reprice crypto, stocks, and the dollar in minutes.',
    warningSigns: ['Major release on the calendar inside the hold', 'Markets positioned one way into the print', 'Volatility pricing spiking before the release'],
    botChecks: ['Event calendar vs hold window', 'Position size into the release', 'Liquidity behaviour at past releases'],
    mitigation: ['Shrink or stand aside into major prints', 'Wait for post-release liquidity', 'Never lever into a scheduled shock'],
    timeframeRelevance: ['MINUTES', 'HOURS', 'DAYS'],
    timeframeNote: 'Minutes of chaos, days of repricing after.',
    severity: 'HIGH',
    defaultGuard: 'Plans overlapping major macro releases are flagged and shrunk or skipped.',
    escalateTrigger: 'Levered plan held through a major release without a stated reason.',
  }),
  R({
    id: 'hack-announcement', plainName: 'Hack news crashes the asset',
    category: 'EVENT',
    whatItIs: 'A protocol or exchange hack announcement can halve an asset before facts are confirmed.',
    warningSigns: ['Exploit rumours with on-chain outflows', 'Team silent while price falls', 'Withdrawals paused without explanation'],
    botChecks: ['Whether the hack is confirmed by the team', 'Outflow size from the affected contract', 'Exposure held in the named protocol'],
    mitigation: ['Exit first, verify second, on held exposure', 'Cap per-protocol exposure in advance', 'Do not buy the dip of an unconfirmed hack'],
    timeframeRelevance: ['MINUTES', 'HOURS', 'DAYS'],
    timeframeNote: 'Price reacts in minutes; truth takes hours or days.',
    severity: 'CRITICAL',
    defaultGuard: 'Hack-flagged assets are blocked from new prepared plans until cleared.',
    escalateTrigger: 'Held asset named in a hack report, confirmed or not.',
  }),
  R({
    id: 'whale-transfer-event', plainName: 'Big holder moves / dumps',
    category: 'EVENT',
    whatItIs: 'A whale moving coins to an exchange often precedes selling pressure nobody else can match.',
    warningSigns: ['Large transfer into an exchange wallet', 'Holder concentration in the token', 'Order book bids thinning as price slips'],
    botChecks: ['Recent large transfers for the asset', 'Top-holder share of supply', 'Bid depth under current price'],
    mitigation: ['Size down in whale-dominated tokens', 'Watch exchange inflows before preparing', 'Exit plans assume a whale can sell first'],
    timeframeRelevance: ['HOURS', 'DAYS'],
    timeframeNote: 'Transfers warn hours ahead; the dump takes minutes.',
    severity: 'HIGH',
    defaultGuard: 'Whale-concentrated tokens carry a size cut in prepared plans.',
    escalateTrigger: 'Large exchange inflow seen while a plan wants to buy.',
  }),
  R({
    id: 'airdrop-snapshot-dump', plainName: 'Airdrop / unlock selling wave',
    category: 'EVENT',
    whatItIs: 'After a snapshot or token unlock, recipients sell free tokens at once and price drops hard.',
    warningSigns: ['Snapshot date announced and near', 'Unlock size large vs daily volume', 'Price run-up purely for the airdrop'],
    botChecks: ['Snapshot and unlock dates vs hold window', 'Unlock size vs float and volume', 'Share of supply held by recipients'],
    mitigation: ['Do not buy just before a snapshot', 'Plan exits before unlock waves', 'Count free-token selling in the thesis'],
    timeframeRelevance: ['DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Builds over days, dumps right after the date.',
    severity: 'MEDIUM',
    defaultGuard: 'Plans state snapshot/unlock dates inside the hold window.',
    escalateTrigger: 'Unlock or snapshot lands inside the hold with large size.',
  }),
  R({
    id: 'duplicate-exposure', plainName: 'Same bet held three ways',
    category: 'PORTFOLIO',
    whatItIs: 'Spot, a wrapped copy, and a fund or perp on the same asset is one bet counted three times.',
    warningSigns: ['Same asset in several wrappers', 'Total exposure never added up', 'Each position sized as if alone'],
    botChecks: ['True total exposure per underlying asset', 'Wrapper and perp exposure combined', 'Combined loss at invalidation'],
    mitigation: ['Add up exposure by underlying, not by ticker', 'Cap the combined total', 'Drop duplicate wrappers'],
    timeframeRelevance: ['DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Builds quietly over days as positions accumulate.',
    severity: 'HIGH',
    defaultGuard: 'Exposure caps apply to the combined underlying, never per wrapper.',
    escalateTrigger: 'Combined exposure unknown or above the single-asset cap.',
  }),
  R({
    id: 'hedge-basis-mismatch', plainName: 'Hedge does not match the position',
    category: 'PORTFOLIO',
    whatItIs: 'The hedge moves differently from the thing it protects, so both legs can lose at once.',
    warningSigns: ['Hedge asset drifting from the position', 'Basis widening in stress', 'Hedge sized by guess, not by ratio'],
    botChecks: ['Historical co-movement of the two legs', 'Basis size and its recent range', 'Net loss if both legs move adversely'],
    mitigation: ['Size hedges by measured ratio', 'Re-check the hedge as basis moves', 'Prefer a direct exit over a loose hedge'],
    timeframeRelevance: ['HOURS', 'DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Basis drift shows over hours to weeks.',
    severity: 'HIGH',
    defaultGuard: 'Hedged plans state the basis and the both-legs-lose case.',
    escalateTrigger: 'Basis unknown, or wider than the protection it buys.',
  }),
  R({
    id: 'position-sprawl', plainName: 'Too many small positions to watch',
    category: 'PORTFOLIO',
    whatItIs: 'Dozens of open positions exceed what Daniel or a bot can monitor, so exits get missed.',
    warningSigns: ['Open count above the profile cap', 'Positions nobody can explain', 'Alerts ignored because there are too many'],
    botChecks: ['Open position count vs profile cap', 'Each position thesis still valid', 'Monitoring load per position'],
    mitigation: ['Cap open positions by profile', 'Close stale small positions', 'One screen must show every open risk'],
    timeframeRelevance: ['DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Sprawl builds over days and bites on one bad day.',
    severity: 'MEDIUM',
    defaultGuard: 'Profile open-position cap is a hard prepare limit.',
    escalateTrigger: 'Open count at cap and a new plan still wants in.',
  }),
  R({
    id: 'custodian-insolvency', plainName: 'Custodian holding coins goes bust',
    category: 'COUNTERPARTY',
    whatItIs: 'A third-party custodian can fail or misuse client coins; recovery is slow and partial at best.',
    warningSigns: ['Audits delayed or qualified', 'Withdrawals slowing without explanation', 'Client assets lent out in the fine print'],
    botChecks: ['Whether assets are segregated or lent', 'Custodian audit and insurance status', 'Share of capital with one custodian'],
    mitigation: ['Split custody across providers', 'Self-custody the long-term share', 'Read whether yield means lending'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'Exposure lasts while coins sit with the custodian.',
    severity: 'CRITICAL',
    defaultGuard: 'Per-custodian exposure is capped; lending terms are stated plainly.',
    escalateTrigger: 'Segregation unknown, or one custodian holds above cap.',
  }),
  R({
    id: 'banking-partner-failure', plainName: 'Bank rails cut off',
    category: 'COUNTERPARTY',
    whatItIs: 'If the venue bank partner fails or exits crypto, dollar deposits and withdrawals stop.',
    warningSigns: ['Deposit methods disappearing', 'Bank partner named in failure news', 'Withdrawal times stretching'],
    botChecks: ['Working deposit/withdrawal routes', 'Second route to bank money ready', 'Cash held on-venue vs in bank'],
    mitigation: ['Keep a second banking route tested', 'Do not store life cash on a venue', 'Withdraw profits to bank regularly'],
    timeframeRelevance: ['DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Rails fail over days; trapped cash waits weeks.',
    severity: 'HIGH',
    defaultGuard: 'Plans note the cash exit route; a single untested route is flagged.',
    escalateTrigger: 'Deposit or withdrawal route down with cash trapped.',
  }),
  R({
    id: 'settlement-failure', plainName: 'Trade settles late or never',
    category: 'COUNTERPARTY',
    whatItIs: 'The other side fails to deliver coins or cash after the trade, leaving a claim instead of an asset.',
    warningSigns: ['Counterparty delaying delivery', 'Off-exchange deals with no escrow', 'Settlement terms vague or verbal'],
    botChecks: ['Settlement method and timing in writing', 'Escrow or delivery-versus-payment used', 'Counterparty track record'],
    mitigation: ['Use venues with guaranteed settlement', 'Escrow for any off-exchange deal', 'Small test settlement first'],
    timeframeRelevance: ['HOURS', 'DAYS'],
    timeframeNote: 'Settlement windows run hours to days.',
    severity: 'HIGH',
    defaultGuard: 'Off-venue settlement plans require escrow and written terms.',
    escalateTrigger: 'Counterparty misses a settlement deadline.',
  }),
  R({
    id: 'market-maker-withdrawal', plainName: 'Market makers leave, book empties',
    category: 'COUNTERPARTY',
    whatItIs: 'When market makers pull quotes, spread explodes and exit prices vanish without any news.',
    warningSigns: ['Spread widening with no volatility cause', 'Book depth collapsing on one venue', 'Maker rebate or program changes announced'],
    botChecks: ['Depth trend on the venue', 'Spread vs other venues', 'Backup venue with real depth'],
    mitigation: ['Keep a second venue ready', 'Size to depth that survives maker exit', 'Avoid pairs with one maker'],
    timeframeRelevance: ['MINUTES', 'HOURS'],
    timeframeNote: 'Books can empty in minutes.',
    severity: 'HIGH',
    defaultGuard: 'Depth checks assume makers can leave; thin books block prepare.',
    escalateTrigger: 'Depth collapses while exposure is open.',
  }),
  R({
    id: 'insurance-fund-shortfall', plainName: 'Venue safety fund too small',
    category: 'COUNTERPARTY',
    whatItIs: 'If losses exceed the venue insurance fund, winners get haircut or deleveraged to pay.',
    warningSigns: ['Insurance fund shrinking vs open interest', 'Socialized-loss clauses in terms', 'Extreme leverage offered to retail'],
    botChecks: ['Insurance fund size vs open interest', 'Loss-sharing rules in venue terms', 'Leverage levels the venue pushes'],
    mitigation: ['Prefer venues with deep, disclosed funds', 'Lower leverage on thin-fund venues', 'Read loss-sharing terms before preparing'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'A standing venue risk, collected in one crash.',
    severity: 'HIGH',
    defaultGuard: 'Venue loss-sharing terms are noted; unknown reads UNKNOWN.',
    escalateTrigger: 'Fund draining or terms unread for a levered plan.',
  }),
  R({
    id: 'lender-counterparty', plainName: 'Lender recalls or fails',
    category: 'COUNTERPARTY',
    whatItIs: 'Borrowed coins or margin can be recalled, repriced, or trapped if the lender itself fails.',
    warningSigns: ['Borrow rate spiking without market cause', 'Lender pausing withdrawals', 'Recall notices shortening'],
    botChecks: ['Borrow terms: recall notice and rate cap', 'Lender health and withdrawal status', 'Plan if borrow is recalled today'],
    mitigation: ['Borrow only with written recall terms', 'Keep an exit that needs no borrow', 'Cap borrowed share of exposure'],
    timeframeRelevance: ['DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Recalls land over days; failure is sudden.',
    severity: 'HIGH',
    defaultGuard: 'Borrow plans state recall terms; unknown terms block prepare.',
    escalateTrigger: 'Recall notice received or lender halts withdrawals.',
  }),
  R({
    id: 'approval-drainer', plainName: 'Malicious approval drains wallet',
    category: 'CUSTODY_SECURITY',
    whatItIs: 'Signing a fake approval or permit lets a drainer contract move tokens out of the wallet.',
    warningSigns: ['Site asking for unlimited approval', 'Approval request that does not match the action', 'Urgency pressure to sign now'],
    botChecks: ['Exact approval scope before any signature', 'Contract address vs the official one', 'Existing approvals still open'],
    mitigation: ['Approve exact amounts, never unlimited', 'Revoke unused approvals regularly', 'Verify contracts from official links only'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'One signature, any day, drains in minutes.',
    severity: 'CRITICAL',
    defaultGuard: 'Bots never prepare unlimited approvals; scope is stated in plain words.',
    escalateTrigger: 'Any approval request whose scope cannot be explained plainly.',
  }),
  R({
    id: 'fake-support-scam', plainName: 'Fake support / impersonator scam',
    category: 'CUSTODY_SECURITY',
    whatItIs: 'Impersonators posing as support, staff, or Daniel contacts trick people into sending funds or codes.',
    warningSigns: ['Support contacting first by DM', 'Asking for codes, seed, or a test send', 'Lookalike names and profile photos'],
    botChecks: ['Who initiated the contact', 'Whether any code or seed is requested', 'Official channel verification'],
    mitigation: ['Real support never asks for seed or codes', 'Verify through the official app only', 'Slow down: urgency means scam'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'An any-day social risk, not a market band.',
    severity: 'CRITICAL',
    defaultGuard: 'Any seed/code request is refused and escalated, always.',
    escalateTrigger: 'Impersonation attempt reported or a code was shared.',
  }),
  R({
    id: 'password-reuse', plainName: 'Reused password opens everything',
    category: 'CUSTODY_SECURITY',
    whatItIs: 'One leaked password reused across email and exchanges hands attackers the whole chain.',
    warningSigns: ['Same password on email and venue', 'No passkey or hardware 2FA', 'Breach notices for a used service'],
    botChecks: ['Unique password per account in the vault', '2FA type per account', 'Email account protection level'],
    mitigation: ['Unique vault passwords everywhere', 'Passkey or hardware 2FA on email first', 'Change passwords after any breach notice'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'Standing risk until every account is unique.',
    severity: 'HIGH',
    defaultGuard: 'Bots flag accounts without strong 2FA; passwords live only in the vault.',
    escalateTrigger: 'Breach notice touches an email or venue account.',
  }),
  R({
    id: 'backup-media-decay', plainName: 'Backup quietly rots or is lost',
    category: 'CUSTODY_SECURITY',
    whatItIs: 'Paper fades, drives die, and houses flood — a single backup copy is a countdown to loss.',
    warningSigns: ['One backup copy in one place', 'Backup never re-read since writing', 'Media older than its safe life'],
    botChecks: ['Number and spread of backup copies', 'Last time each copy was verified', 'Fire/flood/theft exposure per copy'],
    mitigation: ['Keep redundant copies in separate places', 'Verify backups on a schedule', 'Use durable media for seed backups'],
    timeframeRelevance: ['WEEKS_MONTHS'],
    timeframeNote: 'Decay works over months and years.',
    severity: 'HIGH',
    defaultGuard: 'Recovery backups are inventoried without bots seeing the secrets.',
    escalateTrigger: 'Only one copy exists, or a copy fails verification.',
  }),
  R({
    id: 'insider-access', plainName: 'Someone with access misuses it',
    category: 'CUSTODY_SECURITY',
    whatItIs: 'Anyone with account, device, or key access can move funds; shared access multiplies the risk.',
    warningSigns: ['Shared logins or devices', 'Former helper still has access', 'No record of who can move what'],
    botChecks: ['Access inventory: who can move what', 'Stale access not yet revoked', 'Approval needed for large moves'],
    mitigation: ['Least access for every person and bot', 'Revoke stale access immediately', 'Large moves need Daniel approval'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'Standing risk while access exists.',
    severity: 'HIGH',
    defaultGuard: 'Access inventory is kept current; bots hold no withdrawal rights.',
    escalateTrigger: 'Unknown access found, or a move nobody can explain.',
  }),
  R({
    id: 'impermanent-loss', plainName: 'Pool position loses vs just holding',
    category: 'PROTOCOL',
    whatItIs: 'Liquidity-pool shares can end worth less than holding the same coins, especially after big moves.',
    warningSigns: ['Pool asset price moved far from entry', 'Fees smaller than the divergence loss', 'Reward token falling while pooled'],
    botChecks: ['Pool value vs hold value, side by side', 'Fees earned vs divergence loss', 'Price range the pool position covers'],
    mitigation: ['Compare against simply holding, always', 'Use stable pairs for lower divergence', 'Exit when divergence beats fees'],
    timeframeRelevance: ['DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Divergence builds over days of price movement.',
    severity: 'MEDIUM',
    defaultGuard: 'Pool plans state hold-vs-pool value; unknown reads UNKNOWN.',
    escalateTrigger: 'Divergence loss exceeds fees earned.',
  }),
  R({
    id: 'governance-attack', plainName: 'Governance captured or abused',
    category: 'PROTOCOL',
    whatItIs: 'Token voting or admin keys can change rules, fees, or treasury access against holders.',
    warningSigns: ['Voting power concentrating fast', 'Flash-borrowed votes in a proposal', 'Admin key actions without timelock'],
    botChecks: ['Timelock and multisig on admin powers', 'Voting concentration trend', 'Proposal effects in plain words'],
    mitigation: ['Prefer timelocked, multisig protocols', 'Cap exposure to single-key protocols', 'Exit ahead of hostile proposals'],
    timeframeRelevance: ['DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Proposals run over days; damage can be instant.',
    severity: 'CRITICAL',
    defaultGuard: 'Single-key drain-capable protocols are blocked from prepare.',
    escalateTrigger: 'Hostile proposal or unexplained admin action.',
  }),
  R({
    id: 'validator-slashing', plainName: 'Staking penalties / downtime',
    category: 'PROTOCOL',
    whatItIs: 'Validators can be slashed or miss rewards for downtime and faults, cutting staked capital.',
    warningSigns: ['Validator uptime falling', 'Slashing events on the network', 'Rewards below the promised rate'],
    botChecks: ['Validator uptime and slash history', 'Unbonding period and exit queue', 'Real reward after penalties'],
    mitigation: ['Choose proven validators', 'Spread stake across validators', 'Count rewards net of penalties'],
    timeframeRelevance: ['DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Penalties accrue over the staking period.',
    severity: 'MEDIUM',
    defaultGuard: 'Staking plans state slash and unbonding terms plainly.',
    escalateTrigger: 'Slash event hits a used validator.',
  }),
  R({
    id: 'sanctions-exposure', plainName: 'Sanctioned counterparty taint',
    category: 'LEGAL',
    whatItIs: 'Funds touching sanctioned addresses or venues can be frozen and create legal exposure.',
    warningSigns: ['Counterparty on a sanctions list', 'Mixer-tainted coins received', 'Venue blocking a deposit for review'],
    botChecks: ['Counterparty and address screening status', 'Source of received funds', 'Venue compliance holds policy'],
    mitigation: ['Screen counterparties before dealing', 'Avoid mixers and tainted routes', 'Keep records of fund sources'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'Exposure attaches to the funds, any timeframe.',
    severity: 'CRITICAL',
    defaultGuard: 'Unscreened counterparties are flagged; bots never route around sanctions.',
    escalateTrigger: 'Deposit held for compliance review.',
  }),
  R({
    id: 'kyc-aml-freeze', plainName: 'Identity check freezes account',
    category: 'LEGAL',
    whatItIs: 'Failed or expired identity checks can freeze withdrawals until documents are approved.',
    warningSigns: ['Verification expiring or re-requested', 'Documents rejected without clear reason', 'Withdrawal blocked pending review'],
    botChecks: ['Verification status per venue', 'Document expiry dates', 'Cash trapped if frozen today'],
    mitigation: ['Keep verification current', 'Keep life cash off venues', 'Second venue verified and ready'],
    timeframeRelevance: ['DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Reviews take days to weeks.',
    severity: 'HIGH',
    defaultGuard: 'Venue verification status is noted; unknown reads UNKNOWN.',
    escalateTrigger: 'Freeze or re-verification blocks a withdrawal.',
  }),
  R({
    id: 'unlicensed-venue', plainName: 'Venue operating without a license',
    category: 'LEGAL',
    whatItIs: 'An unlicensed venue can be shut down, leaving users as unsecured creditors in a foreign court.',
    warningSigns: ['No license listed for Daniel jurisdiction', 'Regulator warnings naming the venue', 'Terms choosing a distant court'],
    botChecks: ['License status for the jurisdiction', 'Regulator warning lists', 'Where disputes would be heard'],
    mitigation: ['Prefer licensed venues', 'Keep only working balance on-venue', 'Treat unlicensed yield as a warning'],
    timeframeRelevance: ['WEEKS_MONTHS'],
    timeframeNote: 'Slow risk until a shutdown order lands.',
    severity: 'HIGH',
    defaultGuard: 'License status is stated in venue notes; unknown reads UNKNOWN.',
    escalateTrigger: 'Regulator action names a used venue.',
  }),
  R({
    id: 'estate-access', plainName: 'Family cannot reach assets',
    category: 'LEGAL',
    whatItIs: 'If Daniel is incapacitated, accounts and keys nobody else can reach are effectively lost.',
    warningSigns: ['No written access instructions', 'Only Daniel knows where things are', 'Estate documents silent on crypto'],
    botChecks: ['Whether a trusted person has instructions', 'Instructions stored without secrets in chat', 'Legal documents covering digital assets'],
    mitigation: ['Write sealed instructions for a trusted person', 'Cover digital assets in estate papers', 'Review the plan yearly'],
    timeframeRelevance: ['WEEKS_MONTHS'],
    timeframeNote: 'A life-event risk measured in months and years.',
    severity: 'HIGH',
    defaultGuard: 'Bots keep an access inventory; secrets stay out of chat and code.',
    escalateTrigger: 'No recovery or estate path exists for meaningful sums.',
  }),
  R({
    id: 'reporting-obligation', plainName: 'Reporting duties missed',
    category: 'LEGAL',
    whatItIs: 'Large transfers and foreign accounts can carry reporting duties; missing them brings penalties.',
    warningSigns: ['Transfers above reporting thresholds', 'Foreign venue accounts unreported', 'Records too thin to file from'],
    botChecks: ['Transfer sizes vs known thresholds', 'Accounts held per jurisdiction', 'Records complete enough to report'],
    mitigation: ['Keep complete records from day one', 'Ask a tax professional about duties', 'Never split transfers to dodge thresholds'],
    timeframeRelevance: ['WEEKS_MONTHS'],
    timeframeNote: 'Duties are assessed yearly, records are daily.',
    severity: 'MEDIUM',
    defaultGuard: 'Bots keep records and never help split transfers to evade rules.',
    escalateTrigger: 'A reportable transfer has incomplete records.',
  }),
  R({
    id: 'websocket-disconnect', plainName: 'Live feed silently drops',
    category: 'DATA_LATENCY',
    whatItIs: 'The streaming feed disconnects and the screen shows a frozen price that looks live.',
    warningSigns: ['Price unchanged while other venues move', 'Reconnect messages in logs', 'Heartbeat timestamps stopped'],
    botChecks: ['Feed heartbeat age at decision time', 'Cross-venue price agreement', 'Reconnect and gap handling'],
    mitigation: ['Refuse to prepare on a stale heartbeat', 'Show feed age on every price', 'Auto-flag gaps instead of hiding them'],
    timeframeRelevance: ['SECONDS', 'MINUTES'],
    timeframeNote: 'Fatal at seconds/minutes; invisible if unlabelled.',
    severity: 'HIGH',
    defaultGuard: 'Stale heartbeat degrades data to UNKNOWN, never shows as live.',
    escalateTrigger: 'Feed age unknown while a fast plan is prepared.',
  }),
  R({
    id: 'api-rate-limit', plainName: 'API limits throttle decisions',
    category: 'DATA_LATENCY',
    whatItIs: 'Rate limits delay or block data and orders exactly when markets move fastest.',
    warningSigns: ['429 responses rising', 'Data updates slowing in volatility', 'Many bots sharing one key'],
    botChecks: ['Rate-limit headroom per provider', 'Request budget per strategy', 'Behaviour when throttled'],
    mitigation: ['Budget requests with headroom', 'Cache slow data, stream fast data', 'Back off cleanly instead of hammering'],
    timeframeRelevance: ['SECONDS', 'MINUTES', 'HOURS'],
    timeframeNote: 'Throttling bites hardest in fast markets.',
    severity: 'MEDIUM',
    defaultGuard: 'Plans state data budget; throttled data reads UNKNOWN.',
    escalateTrigger: 'Rate limit hit during open exposure.',
  }),
  R({
    id: 'clock-skew', plainName: 'Clocks disagree, candles misalign',
    category: 'DATA_LATENCY',
    whatItIs: 'Wrong device or server time misaligns candles, events, and order timing across venues.',
    warningSigns: ['Candle boundaries offset vs venue', 'Event times off by minutes', 'Timestamps from the future'],
    botChecks: ['Device clock vs network time', 'Venue timestamp vs local receipt', 'Timezone handling in stored data'],
    mitigation: ['Sync clocks to network time', 'Store timestamps in UTC', 'Show event times in Daniel timezone'],
    timeframeRelevance: ['MINUTES', 'HOURS'],
    timeframeNote: 'Misalignment corrupts minutes/hours analysis.',
    severity: 'MEDIUM',
    defaultGuard: 'Timestamps carry timezone; skew beyond tolerance flags data.',
    escalateTrigger: 'Clock skew detected in data used for a plan.',
  }),
  R({
    id: 'index-price-divergence', plainName: 'Index price far from real market',
    category: 'DATA_LATENCY',
    whatItIs: 'Derivative index prices can diverge from spot, triggering liquidations at prices nobody traded.',
    warningSigns: ['Index vs spot gap widening', 'One venue dominating the index', 'Liquidations at off-market prices'],
    botChecks: ['Index composition and weights', 'Index vs multi-venue spot gap', 'Liquidation price source in the plan'],
    mitigation: ['Extra margin buffer vs index wicks', 'Prefer broad multi-venue indexes', 'Avoid thin index markets'],
    timeframeRelevance: ['SECONDS', 'MINUTES', 'HOURS'],
    timeframeNote: 'Divergence spikes in fast minutes.',
    severity: 'HIGH',
    defaultGuard: 'Plans flag index source; a thin index blocks levered prepare.',
    escalateTrigger: 'Index deviates materially from spot.',
  }),
  R({
    id: 'lookahead-data-leak', plainName: 'Backtest peeks at the future',
    category: 'DATA_LATENCY',
    whatItIs: 'Leaked future data in training or backtests makes a strategy look brilliant and fail live.',
    warningSigns: ['Results too good to be true', 'Features using same-bar close to trade the open', 'Data revised after the fact'],
    botChecks: ['Feature timestamps vs decision time', 'Point-in-time data used or not', 'Live paper results vs backtest'],
    mitigation: ['Audit every feature for leakage', 'Paper-trade before trusting results', 'Discount perfect backtests to zero'],
    timeframeRelevance: ['MINUTES', 'HOURS', 'DAYS'],
    timeframeNote: 'Leakage inflates every band backtest.',
    severity: 'HIGH',
    defaultGuard: 'No strategy is trusted from a backtest with unaudited features.',
    escalateTrigger: 'Leakage found, or paper results contradict the backtest.',
  }),
  R({
    id: 'indicator-lag', plainName: 'Indicators confirm too late',
    category: 'MODEL',
    whatItIs: 'Lagging indicators signal after the move, so entries chase and exits arrive after damage.',
    warningSigns: ['Signal fires near the move end', 'Entries consistently late', 'Indicator settings tuned to hide lag'],
    botChecks: ['Signal delay vs the move size', 'Entry price vs signal price gap', 'Performance net of the lag'],
    mitigation: ['Use indicators as context, not triggers', 'Require edge after realistic delay', 'Test with delayed fills'],
    timeframeRelevance: ['MINUTES', 'HOURS'],
    timeframeNote: 'Lag costs most on fast bands.',
    severity: 'MEDIUM',
    defaultGuard: 'Plans assume delayed fills, never signal-price fills.',
    escalateTrigger: 'Edge exists only with instant fills.',
  }),
  R({
    id: 'survivorship-bias', plainName: 'Only winners in the history',
    category: 'MODEL',
    whatItIs: 'Backtests on surviving coins ignore the dead ones, overstating returns and understating ruin.',
    warningSigns: ['Universe is only current top coins', 'Delisted assets missing from data', 'Returns far above market reality'],
    botChecks: ['Whether dead assets are in the data', 'Universe selection date', 'Results including delisted names'],
    mitigation: ['Use point-in-time universes', 'Include delisted assets', 'Discount survivorship-flattered results'],
    timeframeRelevance: ['DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Bias grows over long histories.',
    severity: 'HIGH',
    defaultGuard: 'Backtest notes state universe construction; unknown reads UNKNOWN.',
    escalateTrigger: 'Strategy evidence rests on survivors only.',
  }),
  R({
    id: 'sample-size-illusion', plainName: 'Too few trades to mean anything',
    category: 'MODEL',
    whatItIs: 'A handful of winning trades proves nothing; luck and edge look identical in small samples.',
    warningSigns: ['Win rate quoted from under 30 trades', 'One trade carrying all profit', 'No losing streak in the sample yet'],
    botChecks: ['Trade count behind every statistic', 'Profit share of the best trade', 'Worst streak the sample contains'],
    mitigation: ['Require a real trade count before trust', 'Paper-trade through losses too', 'Treat small samples as UNKNOWN edge'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'Small samples mislead at every band.',
    severity: 'HIGH',
    defaultGuard: 'Edge claims state trade count; thin samples read UNKNOWN.',
    escalateTrigger: 'Size raised on a thin-sample win rate.',
  }),
  R({
    id: 'parameter-fragility', plainName: 'Small setting change, big collapse',
    category: 'MODEL',
    whatItIs: 'A strategy that only works at one exact setting is fitted to noise, not to a real edge.',
    warningSigns: ['Neighbouring settings lose money', 'Settings re-tuned after every loss', 'No plain reason for the chosen values'],
    botChecks: ['Performance across neighbouring settings', 'Plain-language reason per parameter', 'Stability across assets and regimes'],
    mitigation: ['Prefer robust settings over best settings', 'Few parameters, each explained', 'Re-tune rarely, on schedule'],
    timeframeRelevance: ['HOURS', 'DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Fragility hides until conditions shift.',
    severity: 'HIGH',
    defaultGuard: 'Fragile parameter sets are flagged before any prepare.',
    escalateTrigger: 'Only one exact setting shows profit.',
  }),
  R({
    id: 'ai-hallucinated-signal', plainName: 'AI invents a confident signal',
    category: 'MODEL',
    whatItIs: 'An AI can state false prices, events, or patterns with total confidence; bots must verify, not obey.',
    warningSigns: ['Claim with no source attached', 'Price or date that does not check out', 'Confidence with no uncertainty stated'],
    botChecks: ['Source for every factual claim', 'Claim checked against measured data', 'Uncertainty stated in plain words'],
    mitigation: ['Verify AI claims against governed data', 'Label unverified claims UNVERIFIED', 'Never size up on an AI say-so'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'Any band, whenever AI output feeds a plan.',
    severity: 'HIGH',
    defaultGuard: 'AI claims enter plans only as UNVERIFIED until measured.',
    escalateTrigger: 'A plan rests on an unverified AI claim.',
  }),
  R({
    id: 'wrong-network-transfer', plainName: 'Sent on the wrong network',
    category: 'OPERATIONAL',
    whatItIs: 'Sending coins on the wrong chain or to a wrong address can lose them permanently.',
    warningSigns: ['Network choices with similar names', 'Address pasted, never re-checked', 'First transfer at full size'],
    botChecks: ['Network and address, read back twice', 'Small test transfer first', 'Memo/tag required or not'],
    mitigation: ['Test transfer before any large move', 'Allowlist saved addresses', 'Read the network name aloud in the plan'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'One mistake, any day, often irreversible.',
    severity: 'CRITICAL',
    defaultGuard: 'Transfer plans require a test amount and address read-back.',
    escalateTrigger: 'Network or address cannot be verified.',
  }),
  R({
    id: 'decimal-unit-error', plainName: 'Decimal point in the wrong place',
    category: 'OPERATIONAL',
    whatItIs: 'A misplaced decimal or unit mix-up makes size ten or a hundred times the intent.',
    warningSigns: ['Size far from the usual range', 'Units switching between coins and dollars', 'No sanity bound on the amount'],
    botChecks: ['Size vs profile cap in dollars', 'Unit stated next to every number', 'Change vs the previous plan'],
    mitigation: ['Hard dollar bounds bots cannot exceed', 'Show size in dollars and percent', 'Confirm unusual sizes with Daniel'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'Any band; automation repeats the error fast.',
    severity: 'CRITICAL',
    defaultGuard: 'Hard size bounds sit outside bot control and block outliers.',
    escalateTrigger: 'Planned size is an outlier vs caps or history.',
  }),
  R({
    id: 'alert-failure', plainName: 'Alert never arrives',
    category: 'OPERATIONAL',
    whatItIs: 'Price, margin, or outage alerts fail silently, so nobody acts while damage grows.',
    warningSigns: ['Alert channel untested', 'Notifications muted or filtered', 'Single alert path with no backup'],
    botChecks: ['Last successful alert test date', 'Backup channel ready', 'Alert coverage for margin and outage'],
    mitigation: ['Test alerts on a schedule', 'Two independent alert paths', 'Escalate unacknowledged critical alerts'],
    timeframeRelevance: ['MINUTES', 'HOURS', 'DAYS'],
    timeframeNote: 'Missed alerts cost most in fast moves.',
    severity: 'HIGH',
    defaultGuard: 'Critical alerts need a tested backup path.',
    escalateTrigger: 'Alert test fails or a critical alert goes unseen.',
  }),
  R({
    id: 'runaway-bot-loop', plainName: 'Bot loops and repeats actions',
    category: 'OPERATIONAL',
    whatItIs: 'A bug makes a bot repeat plans, alerts, or requests endlessly, flooding limits and attention.',
    warningSigns: ['Same plan generated repeatedly', 'Request counts exploding', 'Alerts repeating every minute'],
    botChecks: ['Idempotency: one intent, one action', 'Rate of bot actions vs normal', 'Kill-switch reachability'],
    mitigation: ['Idempotency keys on every action', 'Action rate caps outside bot control', 'Kill-switch Daniel can hit anytime'],
    timeframeRelevance: ['SECONDS', 'MINUTES', 'HOURS'],
    timeframeNote: 'Loops do damage at machine speed.',
    severity: 'CRITICAL',
    defaultGuard: 'Bots prepare only, with rate caps and a kill-switch outside bot control.',
    escalateTrigger: 'Repeated identical actions detected.',
  }),
  R({
    id: 'life-money-trading', plainName: 'Trading money needed for life',
    category: 'SURVIVAL',
    whatItIs: 'Rent, food, or bill money in the market turns a normal loss into a life emergency.',
    warningSigns: ['Bills due inside the hold window', 'Loss would force borrowing', 'Trading to cover a known expense'],
    botChecks: ['Whether capital is truly spare', 'Bills due before exit', 'Loss impact on daily life'],
    mitigation: ['Trade only money whose loss changes nothing', 'Keep life cash in the bank, separate', 'Stop when capital stops being spare'],
    timeframeRelevance: ['ALL'],
    timeframeNote: 'A survival rule at every band.',
    severity: 'CRITICAL',
    defaultGuard: 'Plans require spare-capital confirmation; life money is refused.',
    escalateTrigger: 'Capital is needed for bills or essentials.',
  }),
  R({
    id: 'death-by-small-losses', plainName: 'Death by a thousand small losses',
    category: 'SURVIVAL',
    whatItIs: 'Small frequent losses plus fees quietly drain capital without any single dramatic event.',
    warningSigns: ['Balance drifting down month after month', 'Fees a large share of losses', 'Many trades, no net progress'],
    botChecks: ['Monthly net after all fees', 'Fee share of total losses', 'Trade count vs net result'],
    mitigation: ['Review net results monthly, honestly', 'Trade less, with bigger required edge', 'Pause when the drift is negative'],
    timeframeRelevance: ['DAYS', 'WEEKS_MONTHS'],
    timeframeNote: 'Visible over weeks and months, caused daily.',
    severity: 'HIGH',
    defaultGuard: 'Monthly net-after-fees review is part of the guard.',
    escalateTrigger: 'Net drift negative for a review period.',
  }),
  R({
    id: 'recovery-time', plainName: 'Years to earn it back',
    category: 'SURVIVAL',
    whatItIs: 'A deep loss can take years of income to replace; time, not just percent, is the real cost.',
    warningSigns: ['Loss large vs monthly income', 'Recovery plan assumes high returns', 'Age or income limits rebuilding'],
    botChecks: ['Loss vs income replacement time', 'Realistic, not hoped, recovery rate', 'Capital that cannot be replaced'],
    mitigation: ['Size by replaceability, not just percent', 'Protect irreplaceable capital hardest', 'Count recovery years in every plan'],
    timeframeRelevance: ['WEEKS_MONTHS'],
    timeframeNote: 'Measured in months and years of life.',
    severity: 'HIGH',
    defaultGuard: 'Plans state recovery time at realistic rates, never hoped rates.',
    escalateTrigger: 'A single loss would take years to replace.',
  }),
  R({
    id: 'burnout-decision-fatigue', plainName: 'Burnout makes bad decisions',
    category: 'SURVIVAL',
    whatItIs: 'Exhaustion, stress, and screen fatigue degrade judgement until caps get overridden.',
    warningSigns: ['Trading while tired or upset', 'Checking prices all night', 'Rules bent after long sessions'],
    botChecks: ['Session length and sleep', 'Cap overrides requested lately', 'Emotional state before preparing'],
    mitigation: ['Session limits and real breaks', 'No decisions while exhausted', 'Caps bind hardest when tired'],
    timeframeRelevance: ['HOURS', 'DAYS'],
    timeframeNote: 'Fatigue builds over hours and days.',
    severity: 'MEDIUM',
    defaultGuard: 'Cooling-off and session limits are guards, not suggestions.',
    escalateTrigger: 'Overrides cluster with fatigue signs.',
  }),
];

export function tradingRiskById(id: string): TradingRisk | null {
  return TRADING_RISKS.find((r) => r.id === id) ?? null;
}

export function risksByCategory(category: RiskCategory): TradingRisk[] {
  return TRADING_RISKS.filter((r) => r.category === category);
}

export function risksBySeverity(severity: RiskSeverity): TradingRisk[] {
  return TRADING_RISKS.filter((r) => r.severity === severity);
}

/* ------------------------------------------------------------------ */
/* A-Z index — every category filled, listed alphabetically.          */
/* Counts are catalogue counts, not live measurements: each summary   */
/* still reads UNMEASURED and canExecute false.                       */
/* ------------------------------------------------------------------ */

export interface RiskCategoryInfo {
  id: RiskCategory;
  /** Plain words Daniel can read at a glance. */
  plainName: string;
  plainDescription: string;
}

/** All 13 categories, A-Z by id. Every one holds 7 risks. */
export const TRADING_RISK_CATEGORIES: RiskCategoryInfo[] = [
  { id: 'COST', plainName: 'Costs that eat the trade', plainDescription: 'Spread, slippage, fees, funding, gas, conversion, and transfer costs.' },
  { id: 'COUNTERPARTY', plainName: 'The other side fails', plainDescription: 'Exchanges, custodians, banks, lenders, and settlement partners failing or freezing funds.' },
  { id: 'CUSTODY_SECURITY', plainName: 'Keys, accounts, and scams', plainDescription: 'Lost keys, drainers, phishing, reused passwords, rotting backups, and insider access.' },
  { id: 'DATA_LATENCY', plainName: 'Slow, stale, or wrong data', plainDescription: 'Latency, stale feeds, rate limits, clock skew, and leaked future data.' },
  { id: 'EVENT', plainName: 'Shocks and sudden events', plainDescription: 'Gaps, news, macro prints, hacks, whale dumps, halts, and unlock waves.' },
  { id: 'LEGAL', plainName: 'Rules, tax, and the law', plainDescription: 'Regulation, tax, sanctions, identity freezes, licenses, and estate access.' },
  { id: 'LEVERAGE', plainName: 'Borrowed size', plainDescription: 'Margin, liquidation, margin calls, cross-margin contagion, and squeezes.' },
  { id: 'MARKET', plainName: 'The market itself', plainDescription: 'Direction, volatility, liquidity, manipulation, fake breakouts, and chop.' },
  { id: 'MODEL', plainName: 'The strategy is wrong', plainDescription: 'Overfit, regime change, lagging indicators, thin samples, and AI-invented signals.' },
  { id: 'OPERATIONAL', plainName: 'Mistakes and breakdowns', plainDescription: 'Bot bugs, wrong network, decimal errors, failed alerts, outages, and emotion.' },
  { id: 'PORTFOLIO', plainName: 'The whole basket', plainDescription: 'Correlation, concentration, duplicate exposure, hedges, lockups, and idle cash.' },
  { id: 'PROTOCOL', plainName: 'The code and the chain', plainDescription: 'Contract exploits, bridges, depegs, oracles, governance, and staking penalties.' },
  { id: 'SURVIVAL', plainName: 'Staying in the game', plainDescription: 'Drawdown, ruin, crashes, life money, slow bleed, recovery time, and burnout.' },
];

export interface RiskCategorySummary extends RiskCategoryInfo {
  /** Catalogue count in this category — not a live measurement. */
  riskCount: number;
  honestState: 'UNMEASURED';
  canExecute: false;
  guaranteedProfit: false;
}

/** Category summaries A-Z. A full box reads 7 risks in each of
 *  the 13 categories (91 total); counts never imply a live state. */
export function riskCategorySummariesAZ(): RiskCategorySummary[] {
  return TRADING_RISK_CATEGORIES.map((c) => ({
    ...c,
    riskCount: risksByCategory(c.id).length,
    honestState: 'UNMEASURED' as const,
    canExecute: false as const,
    guaranteedProfit: false as const,
  }));
}

/** Every risk sorted A-Z by plain name. Returns a copy; the
 *  catalogue order in TRADING_RISKS is never mutated. */
export function risksSortedAZ(): TradingRisk[] {
  return [...TRADING_RISKS].sort((a, b) =>
    a.plainName.localeCompare(b.plainName));
}

/* ------------------------------------------------------------------ */
/* Risk profiles — choices Daniel/bots pick from. Choosing one        */
/* NEVER enables trading; caps are PREPARE-only planning limits.      */
/* ------------------------------------------------------------------ */

export type RiskProfileId =
  | 'OFF_OBSERVE_ONLY' | 'CONSERVATIVE' | 'BALANCED'
  | 'AGGRESSIVE' | 'CUSTOM';

export interface RiskProfileCaps {
  /** Max planned loss per trade, % of capital. null = UNKNOWN
   *  (CUSTOM until Daniel sets it) — never read as 0. The OFF
   *  profile's 0 is a defined zero: nothing is prepared. */
  perTradeRiskPct: number | null;
  dailyLossPct: number | null;
  weeklyLossPct: number | null;
  maxOpenPositions: number | null;
  maxSingleAssetPct: number | null;
  maxCorrelatedClusterPct: number | null;
  /** 1 = no leverage. null = UNKNOWN until set. */
  maxLeverage: number | null;
  maxSpreadBps: number | null;
  maxSlippageBps: number | null;
  minCashReservePct: number | null;
  stopRequired: boolean;
  leverageAllowed: boolean;
  shortingAllowed: boolean;
  overnightHoldAllowed: boolean;
}

export interface RiskProfile {
  id: RiskProfileId;
  plainName: string;
  description: string;
  isDefault: boolean;
  caps: RiskProfileCaps;
  /** Choosing this profile never enables trading. */
  enablesTrading: false;
  execution: 'DISABLED';
  canExecute: false;
  guaranteedProfit: false;
  winRate100Possible: false;
}

const P = (p: Omit<
  RiskProfile,
  'enablesTrading' | 'execution' | 'canExecute'
  | 'guaranteedProfit' | 'winRate100Possible'
>): RiskProfile => ({
  ...p,
  enablesTrading: false,
  execution: 'DISABLED',
  canExecute: false,
  guaranteedProfit: false,
  winRate100Possible: false,
});

export const RISK_PROFILES: RiskProfile[] = [
  P({
    id: 'OFF_OBSERVE_ONLY', plainName: 'Off — watch only',
    description: 'Default. Bots observe, learn, and paper-trade. No real-money plan is prepared at any size.',
    isDefault: true,
    caps: {
      perTradeRiskPct: 0, dailyLossPct: 0, weeklyLossPct: 0,
      maxOpenPositions: 0, maxSingleAssetPct: 0,
      maxCorrelatedClusterPct: 0, maxLeverage: 1,
      maxSpreadBps: 0, maxSlippageBps: 0, minCashReservePct: 100,
      stopRequired: true, leverageAllowed: false,
      shortingAllowed: false, overnightHoldAllowed: false,
    },
  }),
  P({
    id: 'CONSERVATIVE', plainName: 'Conservative — protect first',
    description: 'Smallest prepared sizes, no leverage, no shorting, wide cash reserve. Survival over speed.',
    isDefault: false,
    caps: {
      perTradeRiskPct: 0.25, dailyLossPct: 1, weeklyLossPct: 2,
      maxOpenPositions: 3, maxSingleAssetPct: 10,
      maxCorrelatedClusterPct: 15, maxLeverage: 1,
      maxSpreadBps: 10, maxSlippageBps: 10, minCashReservePct: 50,
      stopRequired: true, leverageAllowed: false,
      shortingAllowed: false, overnightHoldAllowed: true,
    },
  }),
  P({
    id: 'BALANCED', plainName: 'Balanced — steady risk',
    description: 'Moderate prepared sizes, still no leverage by default, defined stops on every plan.',
    isDefault: false,
    caps: {
      perTradeRiskPct: 0.5, dailyLossPct: 2, weeklyLossPct: 4,
      maxOpenPositions: 5, maxSingleAssetPct: 20,
      maxCorrelatedClusterPct: 30, maxLeverage: 1,
      maxSpreadBps: 25, maxSlippageBps: 25, minCashReservePct: 30,
      stopRequired: true, leverageAllowed: false,
      shortingAllowed: true, overnightHoldAllowed: true,
    },
  }),
  P({
    id: 'AGGRESSIVE', plainName: 'Aggressive — bigger swings',
    description: 'Largest prepared sizes and limited leverage cap. Losses are bigger and faster; ruin math still binds.',
    isDefault: false,
    caps: {
      perTradeRiskPct: 1, dailyLossPct: 3, weeklyLossPct: 6,
      maxOpenPositions: 8, maxSingleAssetPct: 35,
      maxCorrelatedClusterPct: 50, maxLeverage: 3,
      maxSpreadBps: 50, maxSlippageBps: 50, minCashReservePct: 15,
      stopRequired: true, leverageAllowed: true,
      shortingAllowed: true, overnightHoldAllowed: true,
    },
  }),
  P({
    id: 'CUSTOM', plainName: 'Custom — Daniel sets every cap',
    description: 'Every cap starts UNKNOWN (null) until Daniel sets it. Unknown caps block preparing — they are never read as 0 or as unlimited.',
    isDefault: false,
    caps: {
      perTradeRiskPct: null, dailyLossPct: null, weeklyLossPct: null,
      maxOpenPositions: null, maxSingleAssetPct: null,
      maxCorrelatedClusterPct: null, maxLeverage: null,
      maxSpreadBps: null, maxSlippageBps: null, minCashReservePct: null,
      stopRequired: true, leverageAllowed: false,
      shortingAllowed: false, overnightHoldAllowed: false,
    },
  }),
];

export const DEFAULT_RISK_PROFILE_ID: RiskProfileId = 'OFF_OBSERVE_ONLY';

/** Unknown id returns null — never silently substitutes a profile. */
export function riskProfileById(id: string): RiskProfile | null {
  return RISK_PROFILES.find((p) => p.id === id) ?? null;
}

/* ------------------------------------------------------------------ */
/* Profile view of the risk box + prepare classifier                   */
/* ------------------------------------------------------------------ */

export type RiskStance =
  | 'OBSERVE_ONLY'           // OFF: watch/paper only
  | 'BLOCK_PREPARE'          // risk too severe for this profile to prepare around
  | 'WARN_PREPARE'           // prepare only with explicit warning attached
  | 'GUARD_PREPARE';         // prepare allowed (still observe-only) under default guard

export interface ProfileRiskView {
  risk: TradingRisk;
  profileId: RiskProfileId;
  stance: RiskStance;
  guard: string;
  canExecute: false;
  guaranteedProfit: false;
}

function stanceFor(profile: RiskProfile, risk: TradingRisk): RiskStance {
  if (profile.id === 'OFF_OBSERVE_ONLY') return 'OBSERVE_ONLY';
  if (profile.id === 'CUSTOM') return 'WARN_PREPARE'; // caps UNKNOWN until set
  if (risk.severity === 'CRITICAL') {
    return profile.id === 'AGGRESSIVE' ? 'WARN_PREPARE' : 'BLOCK_PREPARE';
  }
  if (risk.severity === 'HIGH') {
    return profile.id === 'CONSERVATIVE' ? 'WARN_PREPARE' : 'GUARD_PREPARE';
  }
  return 'GUARD_PREPARE';
}

/** Every risk, viewed through one profile. Risks never disappear
 *  because a profile is aggressive — only the stance changes.
 *  Unknown profile id returns an empty list, never a guess. */
export function risksForProfile(profileId: RiskProfileId): ProfileRiskView[] {
  const profile = riskProfileById(profileId);
  if (!profile) return [];
  return TRADING_RISKS.map((risk) => ({
    risk,
    profileId: profile.id,
    stance: stanceFor(profile, risk),
    guard: risk.defaultGuard,
    canExecute: false as const,
    guaranteedProfit: false as const,
  }));
}

export interface PreparePlanInput {
  /** Total capital in settlement currency; null/undefined = unknown. */
  capital?: number | null;
  perTradeRiskPct?: number | null;
  dailyLossPctSoFar?: number | null;
  openPositions?: number | null;
  leverage?: number | null;
  spreadBps?: number | null;
  slippageBps?: number | null;
  hasStop?: boolean;
}

export interface PrepareClassification {
  profileId: RiskProfileId;
  state: 'PREPARED_OBSERVE_ONLY' | 'BLOCKED_BY_PROFILE' | 'DEGRADED_UNKNOWN_INPUTS';
  reasons: string[];
  /** Unknown capital is NO_DATA — never 0, never assumed. */
  capitalState: 'KNOWN' | 'NO_DATA';
  capitalAmount: number | null;
  /** Dollar risk of the plan; null unless capital AND pct are known. */
  perTradeRiskAmount: number | null;
  execution: 'DISABLED';
  canExecute: false;
  guaranteedProfit: false;
  winRate100Possible: false;
}

const known = (v: number | null | undefined): v is number =>
  typeof v === 'number' && Number.isFinite(v);

/** Classify a would-be plan against a profile's PREPARE-only caps.
 *  Even a clean result is PREPARED_OBSERVE_ONLY — it authorizes
 *  no order, ever. Unknown inputs degrade honestly. */
export function classifyPreparePlan(
  profileId: RiskProfileId,
  input: PreparePlanInput,
): PrepareClassification {
  const profile = riskProfileById(profileId);
  const reasons: string[] = [];
  let blocked = false;
  let degraded = false;

  const capitalKnown = known(input.capital) && input.capital > 0;
  if (!capitalKnown) {
    degraded = true;
    reasons.push('Capital unknown: NO_DATA (never read as 0); dollar sizes cannot be computed.');
  }

  if (!profile) {
    blocked = true;
    reasons.push(`Unknown risk profile "${profileId}": no caps to prepare against.`);
  } else if (profile.id === 'OFF_OBSERVE_ONLY') {
    blocked = true;
    reasons.push('Profile OFF_OBSERVE_ONLY: watch and paper-trade only; nothing is prepared.');
  } else {
    const caps = profile.caps;
    const capCheck = (
      label: string, value: number | null | undefined, cap: number | null,
    ) => {
      if (cap === null) {
        degraded = true;
        reasons.push(`${label} cap is UNKNOWN (CUSTOM unset): cannot verify, never assumed unlimited.`);
      } else if (!known(value)) {
        degraded = true;
        reasons.push(`${label} input unknown: cannot verify against cap ${cap}.`);
      } else if (value > cap) {
        blocked = true;
        reasons.push(`${label} ${value} exceeds ${profile.id} cap ${cap}.`);
      }
    };
    capCheck('Per-trade risk %', input.perTradeRiskPct, caps.perTradeRiskPct);
    capCheck('Daily loss %', input.dailyLossPctSoFar, caps.dailyLossPct);
    capCheck('Open positions', input.openPositions, caps.maxOpenPositions);
    capCheck('Leverage', input.leverage, caps.maxLeverage);
    capCheck('Spread bps', input.spreadBps, caps.maxSpreadBps);
    capCheck('Slippage bps', input.slippageBps, caps.maxSlippageBps);
    if (known(input.leverage) && input.leverage > 1 && !caps.leverageAllowed) {
      blocked = true;
      reasons.push(`Leverage ${input.leverage}x requested but ${profile.id} does not allow leverage.`);
    }
    if (caps.stopRequired && input.hasStop !== true) {
      blocked = true;
      reasons.push('No stop/invalidation in plan; every profile requires one.');
    }
  }

  const perTradeRiskAmount =
    capitalKnown && known(input.perTradeRiskPct)
      ? (input.capital as number) * (input.perTradeRiskPct / 100)
      : null;

  return {
    profileId,
    state: blocked
      ? 'BLOCKED_BY_PROFILE'
      : degraded
        ? 'DEGRADED_UNKNOWN_INPUTS'
        : 'PREPARED_OBSERVE_ONLY',
    reasons,
    capitalState: capitalKnown ? 'KNOWN' : 'NO_DATA',
    capitalAmount: capitalKnown ? (input.capital as number) : null,
    perTradeRiskAmount,
    execution: 'DISABLED',
    canExecute: false,
    guaranteedProfit: false,
    winRate100Possible: false,
  };
}
