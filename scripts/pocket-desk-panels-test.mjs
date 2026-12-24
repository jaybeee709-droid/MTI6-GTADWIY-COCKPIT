// Pocket desk panels test — lane B (order book / alerts / journal / risk).
// Run: node scripts/pocket-desk-panels-test.mjs
// Static invariants only: reads src/components/PocketDeskPanels.tsx
// as text (no bundling, no network, no node_modules needed), plus
// the catalogue sources it draws from, so counts stay honest.
// Pins: venue NOT_CONNECTED with NO_DATA levels and no fake levels,
// the 6 alert kinds with a measured-only note, journal
// PLAN/OBSERVE/PREPARE from props with UNKNOWN outcomes and
// NO_DATA stats when none are closed measured, 91 risks in
// 13 groups with a profile prop and guards, 56px+ tap targets,
// aria labels, big plain words, and no placing / signing /
// sending / fetching code path.
import { existsSync, readFileSync } from 'node:fs';
import { makeChecks } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('Pocket desk panels (lane B)');

const PANEL = 'src/components/PocketDeskPanels.tsx';
check('panel file exists', existsSync(PANEL));
const src = readFileSync(PANEL, 'utf8');
/* Code with comments stripped: comments may name what is forbidden
 * ("none are made up"); the invariants below judge the code itself. */
const code = src
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/^\s*\/\/.*$/gm, '');

/* Imports: react + the four trading catalogues, nothing else */
const imports = [...code.matchAll(/from\s+'([^']+)'/g)].map((m) => m[1]);
check('imports are react and the trading catalogues only',
  imports.join(',') === [
    'react',
    '../trading-alerts-journal', '../trading-alerts-journal',
    '../trading-orderbook', '../trading-orderbook',
    '../trading-risk-inventory', '../trading-risk-inventory',
    '../trading-risk-settings', '../trading-risk-settings',
  ].join(','), imports.join(','));
check('execution is a fixed DISABLED / canExecute false fact',
  code.includes("POCKET_DESK_EXECUTION_STATE = 'DISABLED'")
  && code.includes('POCKET_DESK_CAN_EXECUTE = false')
  && !code.includes('canExecute: true')
  && !code.includes('canExecute = true'));
check('every panel carries the watch-and-prepare-only line',
  code.includes('Watch and prepare only. Nothing is placed, signed, or sent.'));

/* Order book: NOT_CONNECTED, NO_DATA, no levels rendered at all */
const orderbook = readFileSync('src/trading-orderbook.ts', 'utf8');
check('venue seam source is NOT_CONNECTED with NO_DATA and no fake levels',
  orderbook.includes('status: NOT_CONNECTED')
  && orderbook.includes('fakeLevels: false')
  && orderbook.includes('dataState: NO_DATA'));
check('order book panel is props-driven (asset, venue, book result)',
  code.includes('export interface OrderBookPanelProps')
  && code.includes('assetLabel?: string')
  && code.includes('venueLabel?: string')
  && code.includes('book?: VenueOrderBookResult | null'));
check('order book status falls back to the NOT_CONNECTED venue seam',
  code.includes('book?.status ?? ORDER_BOOK_VENUE_FEED.status')
  && code.includes("book?.dataState ?? 'NO_DATA'"));
check('bids, asks, and spread all read NO DATA in plain words',
  code.includes('Buy orders waiting')
  && code.includes('Sell orders waiting')
  && code.includes('Gap between buy and sell')
  && (code.match(/>NO DATA</g) ?? []).length === 3);
check('order book says plainly no levels are shown or made up',
  code.includes('No price levels are shown, because')
  && code.includes('none were measured. None are made up.')
  && code.includes('No trading place is connected here.'));
check('order book never renders bid/ask levels from anywhere',
  !/\.bids|\.asks|bids\.map|asks\.map|OrderBookLevel/.test(code));

/* Alerts: exactly the 6 catalogue kinds, measured-only note */
const alertsJournal = readFileSync('src/trading-alerts-journal.ts', 'utf8');
const catalogKinds = [...alertsJournal.matchAll(/kind: '([A-Z_]+)',/g)]
  .map((m) => m[1]);
check('alert catalogue holds exactly the 6 kinds, in order',
  catalogKinds.join(',') ===
    'PRICE_CROSS,PERCENT_MOVE,VOLUME_SPIKE,INDICATOR_CROSS,RISK_DRAWDOWN,STALE_DATA',
  catalogKinds.join(','));
check('alerts panel renders kinds from ALERT_KIND_CATALOG, not a copy',
  code.includes('ALERT_KIND_CATALOG.map')
  && code.includes('ALERT_KIND_CATALOG.length')
  && code.includes('info.plainName')
  && code.includes('picked.whatItWatches')
  && code.includes('picked.requiredMeasuredInputs.join'));
check('alert kind taps are aria-pressed and report through onSelectKind',
  code.includes('aria-pressed={isPicked}')
  && code.includes('onSelectKind?.(next)')
  && code.includes('export interface AlertsPanelProps')
  && code.includes('rules?: readonly AlertRule[]'));
check('measured-only note is shown in plain words',
  code.includes('Alerts only use real measured numbers. If a number was not')
  && code.includes('measured, the alert does not fire.')
  && code.includes('it never places a trade.'));
check('alert rules list comes from props with honest empty state',
  code.includes('rules = []')
  && code.includes('rules.map')
  && code.includes('No alerts set up yet.')
  && code.includes("rule.enabled ? 'ON' : 'OFF'"));

/* Journal: PLAN/OBSERVE/PREPARE from props, UNKNOWN, NO_DATA stats */
check('journal stages in source are exactly PLAN OBSERVE PREPARE',
  alertsJournal.includes(
    "export const JOURNAL_STAGES: readonly JournalStage[] = ['PLAN', 'OBSERVE', 'PREPARE'];"));
check('journal panel is props-driven (entries list, optional stats)',
  code.includes('export interface JournalPanelProps')
  && code.includes('entries?: readonly JournalEntry[]')
  && code.includes('entries = []')
  && code.includes('stats?: JournalStats')
  && code.includes('stats ?? journalStats(entries)'));
check('stage filter renders ALL plus JOURNAL_STAGES with aria-pressed',
  code.includes("(['ALL', ...JOURNAL_STAGES] as const).map")
  && code.includes('entries.filter((entry) => entry.stage === filter)')
  && code.includes("PLAN: 'Plan'")
  && code.includes("OBSERVE: 'Watching'")
  && code.includes("PREPARE: 'Prepared'"));
check('outcome reads UNKNOWN until a measured close exists',
  code.includes("entry.outcome.state === 'MEASURED_CLOSED'")
  && code.includes('Outcome: UNKNOWN — not closed with measured numbers'));
check('stats are NO DATA when no closed measured entries exist',
  code.includes('summary.closedMeasuredCount === 0')
  && code.includes('Stats: NO DATA. No closed measured entries yet')
  && code.includes('Unknown outcomes are not counted as zero.'));
check('missing planned prices read NO DATA, never zero',
  code.includes('`${label}: NO DATA`')
  && code.includes("plannedLine('Planned entry', entry.plannedEntry)")
  && code.includes("plannedLine('Planned stop', entry.plannedStop)")
  && code.includes("plannedLine('Planned target', entry.plannedTarget)"));
check('journal empty states are honest, per filter and overall',
  code.includes('No journal entries yet.')
  && code.includes('No entries of this kind yet.'));

/* Risk: 91 risks / 13 groups counted, profile prop, guards */
const riskInventory = readFileSync('src/trading-risk-inventory.ts', 'utf8');
const riskSettings = readFileSync('src/trading-risk-settings.ts', 'utf8');
check('risk catalogue source holds 91 risks',
  (riskInventory.match(/^ {2}R\(\{/gm) ?? []).length === 91,
  String((riskInventory.match(/^ {2}R\(\{/gm) ?? []).length));
check('risk catalogue source holds 13 categories',
  /export const TRADING_RISK_CATEGORIES[^=]*=\s*\[([\s\S]*?)\n\];/
    .exec(riskInventory)?.[1]
    .match(/\{ id: '[A-Z_]+'/g)?.length === 13);
check('risk panel counts totals from the catalogue, not a typed number',
  code.includes('categories ?? riskCategorySummariesAZ()')
  && code.includes('groups.reduce((sum, group) => sum + group.riskCount, 0)')
  && code.includes('{totalRisks} risks in {groups.length} groups')
  && !/\b91 risks\b/.test(code)
  && !/\b13 groups\b/.test(code));
check('risk groups render from props/catalogue with aria-pressed taps',
  code.includes('groups.map')
  && code.includes('group.plainName')
  && code.includes('pickedGroup.plainDescription')
  && code.includes('onSelectCategory?.(group.id)')
  && code.includes('Live risk right now: UNMEASURED — not guessed.'));
check('profile is a prop, defaulting to off/watch-only, caps UNKNOWN when unset',
  code.includes('export interface RiskSummaryPanelProps')
  && code.includes('profile?: RiskProfile | null')
  && code.includes('profile ?? riskProfileById(DEFAULT_RISK_PROFILE_ID)')
  && code.includes('pickedProfile.plainName')
  && code.includes('pickedProfile.caps.perTradeRiskPct')
  && code.includes('`${label}: UNKNOWN`')
  && code.includes('Risk profile: NO DATA. Watching only until Daniel picks one.'));
check('profile note: planning limits only, never wins every trade',
  code.includes('A profile only sets planning limits for prepared ideas. It')
  && code.includes('never turns trading on. No profile wins every trade'));
check('guards list comes from RISK_GUARDS/props with honest on/off/unknown',
  riskSettings.includes('export const RISK_GUARDS')
  && code.includes('guards = RISK_GUARDS')
  && code.includes('guards?: readonly RiskGuard[]')
  && code.includes('enabledGuardIds?: readonly RiskGuardId[]')
  && code.includes("'ALWAYS ON'")
  && code.includes("'UNKNOWN'")
  && code.includes('guard.label')
  && code.includes('guard.plain'));

/* Tap targets, aria, big plain text */
check('shared tap target is at least 56px tall and wide',
  code.includes('min-h-[56px] min-w-[56px]'));
check('no tap target smaller than 56px is declared',
  ![...code.matchAll(/min-h-\[(\d+)px\]/g)].some((m) => Number(m[1]) < 56)
  && ![...code.matchAll(/min-w-\[(\d+)px\]/g)].some((m) => Number(m[1]) < 56));
check('hide/show, kind, stage, and group taps all use the 56px tap class',
  (code.match(/\$\{TAP\}/g) ?? []).length >= 4
  && code.includes('aria-expanded={open}'));
check('every panel section and tap group carries an aria-label',
  (code.match(/aria-label=/g) ?? []).length >= 8
  && code.includes('ariaLabel="Order book.')
  && code.includes('ariaLabel="Alerts.')
  && code.includes('ariaLabel="Journal.')
  && code.includes('ariaLabel={`Risk.'));
check('big text: 2xl panel titles, xl headings, lg body',
  code.includes('text-2xl font-extrabold leading-tight')
  && (code.match(/text-xl font-extrabold/g) ?? []).length >= 4
  && (code.match(/text-lg/g) ?? []).length >= 10);

/* No execution / network / storage / secret code path at all */
check('no invented money figure and no win promise in code',
  !code.includes('$0.00')
  && !/guaranteed|100%|win every trade is possible/i.test(code));
check('no fetch, socket, storage, or order/sign/send code',
  !/fetch\(|XMLHttpRequest|WebSocket|localStorage|sessionStorage/.test(code)
  && !/placeOrder|submitOrder|signTransaction|sendTransaction|broadcast/.test(code)
  && !/privateKey|seedPhrase|apiKey|canExecuteTransaction/.test(code));
check('exports: four panels, four props types, bundle object',
  code.includes('export const OrderBookPanel')
  && code.includes('export const AlertsPanel')
  && code.includes('export const JournalPanel')
  && code.includes('export const RiskSummaryPanel')
  && code.includes('export interface OrderBookPanelProps')
  && code.includes('export interface AlertsPanelProps')
  && code.includes('export interface JournalPanelProps')
  && code.includes('export interface RiskSummaryPanelProps')
  && code.includes('export const PocketDeskPanels'));

report();
