/* DEX/CEX screen functions deep census (owner Dec 26). */
import { readFileSync } from 'node:fs';
import { makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('dex-cex-screen-functions');
const reg = readFileSync('src/dex-cex-screen-functions.ts', 'utf8');
const core = readFileSync('src/live-data-core.ts', 'utf8');
const prices = readFileSync('src/live-data-prices.ts', 'utf8');
const panel = readFileSync('src/components/settings/FunctionHooksPanel.tsx', 'utf8');
for (const id of ['dex.pair-price','dex.quote-observe','dex.venues58','cex.ticker','cex.candles','cex.orderbook','cex.trades-tape','cex.stock-quote','cex.payout-balance-positions','both.execution','both.streaming'])
  check('row ' + id, reg.includes(`id:'${id}'`));
check('execution gated, canExecute false', reg.includes("canExecute: false") && reg.includes('canExecuteTransaction() always false'));
check('no-data never zero', reg.includes('NO_DATA, never $0.00'));
check('governor fallback runs keyless chain', core.includes('fallbackFetcher') && prices.includes('runChain(true)') && prices.includes('runHistory(true)'));
check('ledger counts only CoinGecko source', core.includes("obs.source === 'CoinGecko'"));
check('429 cooldown honours Retry-After', core.includes('hostCooldownUntil') && core.includes('retry-after'));
check('OHLCV retained', prices.includes('retain OHLCV') && prices.includes('o?: number'));
check('panel wired', panel.includes('DexCexScreenFunctions') && panel.includes('DEX + CEX screens'));
finish(report); /* sweep triage 2026-12-29: bare finish() exited 1 despite all PASS */
