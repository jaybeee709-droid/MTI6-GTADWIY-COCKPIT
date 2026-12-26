// Pocket trading panel test — lane B (right-rail panel).
// Run: node scripts/pocket-trading-panel-test.mjs
// Static invariants only: reads src/components/PocketTradingPanel.tsx
// as text (no bundling, no network, no node_modules needed).
// Pins: Pocket-style expiry ladder + amount presets + big UP/DOWN
// prepare buttons, prepare-only onPrepare with canExecute false,
// payout and balance NO_DATA (never invented), EXECUTE disabled,
// prepared list from props, 56px+ tap targets, MTI6_CHART tokens,
// and no placing / signing / sending / fetching code path.
import { existsSync, readFileSync } from 'node:fs';
import { makeChecks } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('Pocket trading panel (lane B)');

const PANEL = 'src/components/PocketTradingPanel.tsx';
check('panel file exists', existsSync(PANEL));
const src = readFileSync(PANEL, 'utf8');
/* Code with comments stripped: comments may name what is forbidden
 * ("never $0.00"); the invariants below judge the code itself. */
const code = src
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/^\s*\/\/.*$/gm, '');

/* Imports: react + tokens + the canonical layout module only */
const imports = [...code.matchAll(/from\s+'([^']+)'/g)].map((m) => m[1]);
check('imports are exactly react, ../tokens, ../pocket-trading-layout',
  imports.join(',') === 'react,../tokens,../pocket-trading-layout',
  imports.join(','));
const tokens = readFileSync('src/tokens.ts', 'utf8');
check('src/tokens.ts exports MTI6_CHART with up/down',
  /export const MTI6_CHART = \{/.test(tokens)
  && /\bup:/.test(tokens) && /\bdown:/.test(tokens));
check('panel uses MTI6_CHART.up and MTI6_CHART.down (no hard-coded trend colours)',
  code.includes('MTI6_CHART.up') && code.includes('MTI6_CHART.down')
  && !code.includes('#32D74B') && !code.includes('#FF3B30'));

/* Expiry ladder: ONE canonical list in pocket-trading-layout.
 * The panel derives from EXPIRY_OPTIONS and keeps no list of its
 * own, so panel and prepare logic cannot drift (2026-12-26). */
const layout = readFileSync('src/pocket-trading-layout.ts', 'utf8');
check('panel expiries derive from canonical EXPIRY_OPTIONS, no own list',
  code.includes('EXPIRY_OPTIONS.map((option) => option.id)')
  && code.includes('export type PocketExpiry = ExpiryId')
  && !/POCKET_EXPIRIES[^=]*=\s*\[/.test(code));
check('canonical ladder is exactly 14 rungs 5s..4h in order',
  [...layout.matchAll(/\{ id: '([0-9]+[smh])', label:/g)]
    .map((m) => m[1]).join() ===
    '5s,15s,30s,1m,2m,3m,5m,10m,15m,30m,1h,2h,3h,4h');
check('every expiry has plain words in the canonical ladder',
  ['5 seconds', '15 seconds', '30 seconds', '1 minute', '2 minutes',
    '3 minutes', '5 minutes', '10 minutes', '15 minutes',
    '30 minutes', '1 hour', '2 hours', '3 hours', '4 hours']
    .every((w) => layout.includes(`plainLabel: '${w}'`))
  && code.includes('option.plainLabel'));
check('expiry buttons render from POCKET_EXPIRIES with aria-pressed',
  code.includes('POCKET_EXPIRIES.map') && code.includes('aria-pressed={picked}'));

/* Amount presets + input */
check('amount presets are the canonical AMOUNT_PRESETS (1..500), re-exported',
  code.includes('POCKET_AMOUNT_PRESETS: readonly number[] = AMOUNT_PRESETS')
  && /AMOUNT_PRESETS: readonly number\[\] =\s*\[1, 5, 10, 25, 50, 100, 250, 500\]/.test(layout)
  && !/POCKET_AMOUNT_PRESETS[^=]*=\s*\[/.test(code));
check('amount presets render as buttons and a typed input exists',
  code.includes('POCKET_AMOUNT_PRESETS.map')
  && code.includes('inputMode="decimal"')
  && code.includes('Or type an amount'));
check('amount must be valid and bigger than 0, else prepare is off',
  code.includes('validateAmount(Number(text)).amount')
  && code.includes("text.trim() === ''")
  && (code.match(/disabled=\{!amountReady\}/g) ?? []).length === 2
  && code.includes('Type an amount bigger than 0 to prepare.'));

/* UP / DOWN: big, coloured by token, prepare only */
check('UP button is 72px, green token, plain prepare words',
  /min-h-\[72px\][\s\S]{0,400}MTI6_CHART\.up[\s\S]{0,400}▲ UP/.test(code)
  && code.includes('Prepare only — price goes up'));
check('DOWN button is 72px, red token, plain prepare words',
  /min-h-\[72px\][\s\S]{0,400}MTI6_CHART\.down[\s\S]{0,400}▼ DOWN/.test(code)
  && code.includes('Prepare only — price goes down'));
check('UP/DOWN taps call prepare(direction), which calls onPrepare once',
  code.includes("onClick={() => prepare('UP')}")
  && code.includes("onClick={() => prepare('DOWN')}")
  && (code.match(/onPrepare\?\.\(/g) ?? []).length === 1);
check('prepared draft is PREPARED ceiling: execution DISABLED, canExecute false',
  code.includes("state: 'PREPARED'")
  && code.includes('execution: POCKET_EXECUTION_STATE')
  && code.includes("POCKET_EXECUTION_STATE = 'DISABLED'")
  && code.includes('canExecute: false')
  && !code.includes('canExecute: true'));
check('panel says plainly it does not place a trade',
  code.includes('Prepare only. This does not place a trade.'));

/* Payout + balance: NO_DATA, never invented */
check('payout and balance states are fixed NO_DATA constants',
  code.includes("POCKET_PAYOUT_STATE = 'NO_DATA'")
  && code.includes("POCKET_BALANCE_STATE = 'NO_DATA'")
  && code.includes('payout: POCKET_PAYOUT_STATE')
  && code.includes('balance: POCKET_BALANCE_STATE'));
check('balance line shows NO DATA with plain reason',
  /Balance[\s\S]{0,200}NO DATA/.test(code)
  && code.includes('No account is connected, so no balance is shown.'));
check('payout line shows NO DATA with plain reason',
  /Payout[\s\S]{0,200}NO DATA/.test(code)
  && code.includes('No payout number is shown, because none is connected.'));
check('no invented money figure: no $0.00, no percent, no APY/profit promise in code',
  !code.includes('$0.00') && !/\d\s*%/.test(code)
  && !/APY|guaranteed|profit/i.test(code));

/* EXECUTE: gated off, always disabled */
check('EXECUTE button exists and is disabled with plain gated words',
  /<button[^>]*\bdisabled\b[^>]*>[\s\S]{0,300}EXECUTE — DISABLED/.test(code)
  && code.includes('Execution is gated off. Nothing is placed, signed, or sent.'));

/* Prepared list: from props, display only */
check('prepared list comes from props with honest empty state',
  code.includes('prepared = []')
  && code.includes('prepared.map')
  && code.includes('Prepared — not placed')
  && code.includes('Nothing prepared yet.'));
check('asset label is a prop shown big at the top',
  code.includes('assetLabel: string')
  && /text-2xl font-extrabold[^>]*>\{assetLabel\}/.test(code));

/* Tap targets: 56px floor everywhere, 72px for UP/DOWN */
check('shared tap target is at least 56px tall and wide',
  code.includes('min-h-[56px] min-w-[56px]'));
check('no tap target smaller than 56px is declared',
  ![...code.matchAll(/min-h-\[(\d+)px\]/g)].some((m) => Number(m[1]) < 56)
  && ![...code.matchAll(/min-w-\[(\d+)px\]/g)].some((m) => Number(m[1]) < 56));
check('expiry, preset, input and EXECUTE all use the 56px tap class',
  (code.match(/\$\{TAP\}/g) ?? []).length >= 4);

/* No execution / network / storage / secret code path at all */
check('no fetch, socket, storage, or order/sign/send code',
  !/fetch\(|XMLHttpRequest|WebSocket|localStorage|sessionStorage/.test(code)
  && !/placeOrder|submitOrder|signTransaction|sendTransaction|broadcast/.test(code)
  && !/privateKey|seedPhrase|apiKey|canExecuteTransaction/.test(code));
check('exports: named panel, default panel, props + draft types',
  code.includes('export const PocketTradingPanel')
  && code.includes('export default PocketTradingPanel')
  && code.includes('export interface PocketTradingPanelProps')
  && code.includes('export interface PocketPrepareDraft'));

check('time, amount and UP/DOWN together: order + plain Picked line',
  code.indexOf('Pick a time') < code.indexOf('Pick an amount')
  && code.indexOf('Pick an amount') < code.lastIndexOf('Picked:')
  && code.lastIndexOf('Picked:') < code.indexOf('▲ UP')
  && code.includes('· Prepare only'));

report();
