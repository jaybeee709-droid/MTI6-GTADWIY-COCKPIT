/* Trading risk inventory — the complete box of trading risks
 * bots and Daniel choose from (observe / prepare only).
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
