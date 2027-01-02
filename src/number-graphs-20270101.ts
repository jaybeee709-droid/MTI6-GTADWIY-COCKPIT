/* MTI6 number graphs (2027-01-01).
 *
 * Daniel Jan 1: DEX screens get nice with different
 * designed graphs, analysis graphs, and every number
 * gets a graph next to it in all sections — CEX, DEX,
 * Earnings World, and everywhere else numbers show.
 * Maps and globe stay the same, with our toggles,
 * icons, settings, and all: graphs sit beside numbers
 * in panels and cards, they never replace the globe,
 * the map, or its controls.
 *
 * This EXTENDS analytics-graphs (colour law, truth
 * states, gap-honest paths, bars, donut, histogram)
 * and the whole app sections. It duplicates neither:
 * colours and section truth are carried through.
 *
 * Honest empty rule: a number with no measured series
 * still gets its graph frame beside it, same size,
 * reading NO_DATA, NOT_CONNECTED, or UNKNOWN. Never a
 * fake line, never zero-filled, never interpolated or
 * smoothed, never green for absence. A single measured
 * point is a dot, gaps break the line, derived
 * analysis is labelled derived, and no graph predicts
 * profit. LIVE only on dated proven evidence; here
 * live is 0. Execution DISABLED, canExecute false
 * every row. STAR male he/him, Angels separate,
 * no wings.
 */
import { ANALYTICS_COLOURS, type TruthState } from './analytics-graphs';
import { WHOLE_APP_SECTIONS, wholeAppCounts } from './whole-app-20270101';

export type NumberGraphState = 'PREPARED' | 'NO_DATA' | 'NOT_CONNECTED';

export interface GraphType {
  id: string;
  title: string;
  design: string;
  bestFor: string;
  emptyRule: string;
  canExecute: false;
}

export const GRAPH_TYPES: GraphType[] = [
  { id: 'sparkline', title: 'Sparkline', design: 'Tiny line beside the number, tap to expand full screen.', bestFor: 'Price, balance, count trend at a glance.', emptyRule: 'Empty frame reads NO_DATA, never a flat fake line.', canExecute: false },
  { id: 'line', title: 'Line', design: 'Full analysis line with axis, min and max labels, gap breaks.', bestFor: 'Price and rate history over time.', emptyRule: 'All gaps draw nothing, frame reads NO_DATA.', canExecute: false },
  { id: 'area', title: 'Area', design: 'Line with soft deep-space fill under real points only.', bestFor: 'Liquidity, volume, treasury value over time.', emptyRule: 'Fill splits at gaps, never bridges missing data.', canExecute: false },
  { id: 'candlestick', title: 'Candlestick', design: 'Open high low close candles, green only verified profit side, red only confirmed loss or alert.', bestFor: 'DEX and CEX price action per pair.', emptyRule: 'No candles without measured open high low close.', canExecute: false },
  { id: 'depth', title: 'Depth', design: 'Orderbook depth steps, bids and asks mirrored around mid price.', bestFor: 'DEX pools and CEX orderbooks.', emptyRule: 'Missing orderbook leg reads NOT_CONNECTED, never invented depth.', canExecute: false },
  { id: 'volume-bars', title: 'Volume Bars', design: 'Bars under price, gap slot stays empty so bars never shift.', bestFor: 'Trade volume, earnings activity, camera counts.', emptyRule: 'Null point makes no bar, slot preserved.', canExecute: false },
  { id: 'histogram', title: 'Histogram', design: 'Distribution bins over real points only, excluded gaps stated.', bestFor: 'Trade sizes, payout sizes, response times.', emptyRule: 'No real points means no bins, reads NO_DATA.', canExecute: false },
  { id: 'donut', title: 'Donut', design: 'Share ring with centre total, excluded inputs counted aloud.', bestFor: 'Portfolio share, earnings by category, hookups by state.', emptyRule: 'No included value means total UNKNOWN, no zero slice.', canExecute: false },
  { id: 'heatmap', title: 'Heatmap', design: 'Calendar or grid heat, muted cell means no data that day.', bestFor: 'Activity by day, towns by country, bot tasks by hour.', emptyRule: 'Missing cell is muted and labelled, never zero heat.', canExecute: false },
  { id: 'waterfall', title: 'Waterfall', design: 'Step bars from start through gains and costs to end, each step labelled.', bestFor: 'Profit after costs, balance change explained.', emptyRule: 'Unknown cost makes net UNKNOWN, waterfall stops honestly.', canExecute: false },
  { id: 'funnel', title: 'Funnel', design: 'Stage widths from discovered to prepared to owner approved.', bestFor: 'Opportunity pipeline, earning missions, provider hookups.', emptyRule: 'Unmeasured stage reads UNKNOWN, never narrowed by guess.', canExecute: false },
  { id: 'scatter', title: 'Scatter', design: 'Dots for two measured numbers, tap a dot for its record.', bestFor: 'Risk against return band, liquidity against volume.', emptyRule: 'A record missing either number is listed, not plotted.', canExecute: false },
  { id: 'treemap', title: 'Treemap', design: 'Nested tiles sized by measured share, label on every tile.', bestFor: 'Earnings categories, providers by section, towns by region.', emptyRule: 'Unknown share gets no tile, listed under UNKNOWN.', canExecute: false },
  { id: 'lollipop', title: 'Lollipop', design: 'Stem and dot ranking, thumb easy, value at the dot.', bestFor: 'Top pairs, top earning ways, busiest towns.', emptyRule: 'Unranked rows stay unranked, never scored to fill space.', canExecute: false },
  { id: 'slope', title: 'Slope', design: 'Two-point slope from previous period to now, change labelled.', bestFor: 'Before and after, this week against last week.', emptyRule: 'Missing either end reads NO_DATA, no slope drawn.', canExecute: false },
  { id: 'bullet', title: 'Bullet', design: 'Bar against a target marker, qualitative band only, no single score.', bestFor: 'Rate limit left, runtime budget, goal progress.', emptyRule: 'Unmeasured progress reads UNKNOWN, bar stays empty.', canExecute: false },
];

export interface SectionGraphs {
  id: string;
  title: string;
  wholeAppSection: string;
  graphTypeIds: string[];
  numbersPaired: string;
  state: NumberGraphState;
  canExecute: false;
}

export const SECTION_GRAPHS: SectionGraphs[] = [
  { id: 'dex', title: 'DEX', wholeAppSection: 'crypto-world', graphTypeIds: ['candlestick', 'depth', 'volume-bars', 'sparkline'], numbersPaired: 'Price, liquidity, volume, pool count each with graph beside it.', state: 'PREPARED', canExecute: false },
  { id: 'cex', title: 'CEX', wholeAppSection: 'crypto-world', graphTypeIds: ['candlestick', 'depth', 'line', 'histogram'], numbersPaired: 'Price, orderbook, funding and open interest when measured, else NOT_CONNECTED frame.', state: 'PREPARED', canExecute: false },
  { id: 'earnings', title: 'Earnings World', wholeAppSection: 'earnings', graphTypeIds: ['donut', 'treemap', 'funnel', 'lollipop'], numbersPaired: 'Catalog count, category share, payout UNKNOWN with empty frame, missions prepared.', state: 'PREPARED', canExecute: false },
  { id: 'crypto-world', title: 'Crypto World', wholeAppSection: 'crypto-world', graphTypeIds: ['area', 'scatter', 'heatmap', 'slope'], numbersPaired: 'Asset counts, money ways, screen counts each paired, globe counts kept distinct.', state: 'PREPARED', canExecute: false },
  { id: 'world-globe', title: 'World Globe and Maps', wholeAppSection: 'world-globe', graphTypeIds: ['heatmap', 'treemap', 'volume-bars', 'bullet'], numbersPaired: 'Town, camera, and place counts in panels beside the globe; globe, map, toggles, icons, and settings stay the same.', state: 'PREPARED', canExecute: false },
  { id: 'bot-operations', title: 'Bot Operations', wholeAppSection: 'bot-operations', graphTypeIds: ['heatmap', 'bullet', 'funnel', 'sparkline'], numbersPaired: 'Tick count, tasks, hookups, rate limit left; stuck or unmeasured reads NO_DATA, never green.', state: 'NO_DATA', canExecute: false },
  { id: 'creator-studio', title: 'Creator Studio', wholeAppSection: 'creator-studio', graphTypeIds: ['volume-bars', 'slope', 'histogram', 'bullet'], numbersPaired: 'Builds, tests measured only, projects, screens; picture numbers never carried.', state: 'PREPARED', canExecute: false },
  { id: 'game-world', title: 'GTADWIY Game World', wholeAppSection: 'game-world', graphTypeIds: ['lollipop', 'heatmap', 'donut', 'sparkline'], numbersPaired: 'Levels and streaks from real activity only, no fake XP or winrate graph.', state: 'NO_DATA', canExecute: false },
  { id: 'security-settings', title: 'Security and Settings', wholeAppSection: 'security-settings', graphTypeIds: ['bullet', 'donut', 'heatmap', 'slope'], numbersPaired: 'Hookups by state, runtime and limit UNKNOWN beside each provider, alerts confirmed only.', state: 'PREPARED', canExecute: false },
  { id: 'wallet-money', title: 'Wallet and Money', wholeAppSection: 'crypto-world', graphTypeIds: ['waterfall', 'area', 'donut', 'sparkline'], numbersPaired: 'REAL and PAPER balances separate, each paired; profit graph only from verified profits.', state: 'PREPARED', canExecute: false },
];

export interface NumberPairing {
  id: string;
  numberKind: string;
  graphTypeId: string;
  sectionId: string;
  rule: string;
  canExecute: false;
}

export const NUMBER_PAIRINGS: NumberPairing[] = [
  { id: 'price', numberKind: 'Price', graphTypeId: 'candlestick', sectionId: 'dex', rule: 'Big price left, candle graph right, tap expands analysis.', canExecute: false },
  { id: 'liquidity', numberKind: 'Liquidity', graphTypeId: 'depth', sectionId: 'dex', rule: 'Liquidity number beside depth steps, pool named.', canExecute: false },
  { id: 'volume', numberKind: 'Volume', graphTypeId: 'volume-bars', sectionId: 'cex', rule: 'Volume number above its bars, timeframe labelled.', canExecute: false },
  { id: 'percent-change', numberKind: 'Percent change', graphTypeId: 'slope', sectionId: 'crypto-world', rule: 'Change beside slope, derived label, missing end NO_DATA.', canExecute: false },
  { id: 'balance', numberKind: 'Balance', graphTypeId: 'area', sectionId: 'wallet-money', rule: 'REAL and PAPER separate numbers, separate graphs, PAPER amber.', canExecute: false },
  { id: 'profit', numberKind: 'Profit', graphTypeId: 'waterfall', sectionId: 'wallet-money', rule: 'Profit only verified after costs, unknown cost net UNKNOWN.', canExecute: false },
  { id: 'payout', numberKind: 'Payout', graphTypeId: 'histogram', sectionId: 'earnings', rule: 'Payout UNKNOWN keeps empty histogram frame, never zero.', canExecute: false },
  { id: 'catalog-count', numberKind: 'Catalog count', graphTypeId: 'treemap', sectionId: 'earnings', rule: 'Count beside category treemap, traps still readable.', canExecute: false },
  { id: 'town-count', numberKind: 'Town count', graphTypeId: 'heatmap', sectionId: 'world-globe', rule: 'Town count in panel beside heatmap, globe unchanged.', canExecute: false },
  { id: 'camera-count', numberKind: 'Camera count', graphTypeId: 'volume-bars', sectionId: 'world-globe', rule: 'Country region town counts paired, gap countries honest.', canExecute: false },
  { id: 'tick-count', numberKind: 'Tick count', graphTypeId: 'sparkline', sectionId: 'bot-operations', rule: 'Frozen count shows flat measured truth and NO_DATA note, never fake movement.', canExecute: false },
  { id: 'rate-limit-left', numberKind: 'Rate limit left', graphTypeId: 'bullet', sectionId: 'security-settings', rule: 'Limit left beside bullet, unmeasured UNKNOWN empty bar.', canExecute: false },
  { id: 'hookup-count', numberKind: 'Hookup count', graphTypeId: 'donut', sectionId: 'security-settings', rule: 'With-provider share donut, refused methods named, not hidden.', canExecute: false },
  { id: 'test-count', numberKind: 'Test count', graphTypeId: 'volume-bars', sectionId: 'creator-studio', rule: 'Measured pass and fail bars only, no picture test numbers.', canExecute: false },
  { id: 'project-count', numberKind: 'Project count', graphTypeId: 'slope', sectionId: 'creator-studio', rule: 'Project count beside slope, illustrative counts excluded.', canExecute: false },
  { id: 'opportunity-count', numberKind: 'Opportunity count', graphTypeId: 'funnel', sectionId: 'earnings', rule: 'Discovered to prepared funnel ends PREPARED, never EXECUTED.', canExecute: false },
  { id: 'risk-band', numberKind: 'Risk band', graphTypeId: 'scatter', sectionId: 'dex', rule: 'Qualitative band beside scatter, no single score graph.', canExecute: false },
  { id: 'ranking', numberKind: 'Ranking', graphTypeId: 'lollipop', sectionId: 'game-world', rule: 'Ranking lollipop from measured activity only.', canExecute: false },
];

export const PAIRING_RULES = [
  'Every number gets a graph next to it, right side on wide screens, below on phone, same card.',
  'Tap the graph to expand full analysis; tap again to return, number stays visible.',
  'No measured series still gets the frame, same size, reading NO_DATA, NOT_CONNECTED, or UNKNOWN.',
  'Unmeasured is UNKNOWN, never zero; absence never green, red only confirmed active alert.',
  'Gaps break lines and leave bar slots empty; never interpolate, smooth, or carry forward.',
  'Single measured point is a dot with its date, never stretched into a trend.',
  'Provenance, freshness, timeframe, and unit sit under every graph in plain words.',
  'Derived analysis is labelled derived with its inputs; no graph predicts profit or winrate.',
  'Colour law holds: violet STAR and bots, blue live proven, green profits and verified, amber paper and warning.',
  'Settings toggle can shrink graphs to sparklines, but numbers never lose their graph or honest frame.',
] as const;

export const ANALYSIS_OVERLAYS = [
  'min and max markers on real points only',
  'median line labelled derived',
  'percent change series, gap after a gap',
  'previous period comparison, both periods dated',
  'event annotations with provenance, never rumour as fact',
  'distribution histogram beside the headline number',
  'plain-words summary under the graph for voice and sign reading',
] as const;

export const EMPTY_GRAPH_STATES: { state: TruthState; label: string; canExecute: false }[] = [
  { state: 'NO_DATA', label: 'Frame shown, reads No data, number reads UNKNOWN.', canExecute: false },
  { state: 'NOT_CONNECTED', label: 'Frame shown, reads Not connected, hookup named.', canExecute: false },
  { state: 'UNKNOWN', label: 'Frame shown, reads Unknown, never zero.', canExecute: false },
  { state: 'STALE', label: 'Last measured graph dimmed amber with its date, never called live.', canExecute: false },
];

export const NUMBER_GRAPH_COLOURS = [
  `live ${ANALYTICS_COLOURS.cyan} only proven live`,
  `violet ${ANALYTICS_COLOURS.starViolet} STAR and bots only`,
  `green ${ANALYTICS_COLOURS.verifiedGreen} profits and verified only`,
  `amber ${ANALYTICS_COLOURS.cautionAmber} paper, warning, stale`,
  `red ${ANALYTICS_COLOURS.criticalRed} confirmed active critical only`,
  `gold ${ANALYTICS_COLOURS.gold} value and treasury only`,
  `muted ${ANALYTICS_COLOURS.muted} NO_DATA, NOT_CONNECTED, UNKNOWN, axes`,
  'base #050505 deep-space panels, twinkling stars stay',
] as const;

export interface NumberGraphCounts {
  graphTypes: number;
  sections: number;
  sectionAssignments: number;
  pairings: number;
  pairingRules: number;
  analysisOverlays: number;
  emptyStates: number;
  colours: number;
  wholeAppSections: number;
  live: number;
  canExecute: false;
}

export function numberGraphCounts(): NumberGraphCounts {
  wholeAppCounts();
  return {
    graphTypes: GRAPH_TYPES.length,
    sections: SECTION_GRAPHS.length,
    sectionAssignments: SECTION_GRAPHS.reduce((sum, s) => sum + s.graphTypeIds.length, 0),
    pairings: NUMBER_PAIRINGS.length,
    pairingRules: PAIRING_RULES.length,
    analysisOverlays: ANALYSIS_OVERLAYS.length,
    emptyStates: EMPTY_GRAPH_STATES.length,
    colours: NUMBER_GRAPH_COLOURS.length,
    wholeAppSections: WHOLE_APP_SECTIONS.length,
    live: 0,
    canExecute: false,
  };
}
