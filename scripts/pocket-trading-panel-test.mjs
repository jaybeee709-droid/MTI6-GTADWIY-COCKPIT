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

/* Imports: only react + tokens, both present at base */
const imports = [...code.matchAll(/from\s+'([^']+)'/g)].map((m) => m[1]);
check('imports are exactly react and ../tokens',
  imports.join(',') === 'react,../tokens', imports.join(','));
const tokens = readFileSync('src/tokens.ts', 'utf8');
check('src/tokens.ts exports MTI6_CHART with up/down',
  /export const MTI6_CHART = \{/.test(tokens)
  && /\bup:/.test(tokens) && /\bdown:/.test(tokens));
check('panel uses MTI6_CHART.up and MTI6_CHART.down (no hard-coded trend colours)',
  code.includes('MTI6_CHART.up') && code.includes('MTI6_CHART.down')
  && !code.includes('#32D74B') && !code.includes('#FF3B30'));

/* Expiry ladder: exact Pocket set, exact order */
check('expiries are exactly 5s 15s 30s 1m 2m 5m 15m 1h in order',
  /POCKET_EXPIRIES[^=]*=\s*\[\s*'5s',\s*'15s',\s*'30s',\s*'1m',\s*'2m',\s*'5m',\s*'15m',\s*'1h',?\s*\]/.test(code));
check('every expiry has plain words',
  ['5 seconds', '15 seconds', '30 seconds', '1 minute', '2 minutes',
    '5 minutes', '15 minutes', '1 hour'].every((w) => code.includes(`'${w}'`)));
check('expiry buttons render from POCKET_EXPIRIES with aria-pressed',
  code.includes('POCKET_EXPIRIES.map') && code.includes('aria-pressed={picked}'));

/* Amount presets + input */
check('amount presets are 1 5 10 25 50 100',
  /POCKET_AMOUNT_PRESETS[^=]*=\s*\[\s*1,\s*5,\s*10,\s*25,\s*50,\s*100,?\s*\]/.test(code));
check('amount presets render as buttons and a typed input exists',
  code.includes('POCKET_AMOUNT_PRESETS.map')
  && code.includes('inputMode="decimal"')
  && code.includes('Or type an amount'));
check('amount must be finite and bigger than 0, else prepare is off',
  code.includes('Number.isFinite(value) && value > 0')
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

report();
