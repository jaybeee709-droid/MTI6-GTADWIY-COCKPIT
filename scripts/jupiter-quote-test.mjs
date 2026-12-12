// Jupiter keyless quote guard: quote-only by construction —
// taker/receiver/payer refused, no transaction/requestId ever
// returned, keyless spacing/cache, honest NO_DATA/failures.
import { readFileSync } from 'node:fs';
import { handleJupiterQuote } from '../netlify/functions/mti6-proxy-jupiter.mjs';

let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); };
const json = async (res) => ({ status: res.status, body: await res.json() });
const mockRes = (body, status = 200) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

const SOL = 'So11111111111111111111111111111111111111112';
const USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const noSleep = async () => {};

// Happy path: upstream even returns transaction/requestId — stripped
let jupUrl = null, jupOpts = null;
const jupFetch = async (url, opts) => {
  jupUrl = url; jupOpts = opts;
  return mockRes({
    mode: 'ultra', inputMint: SOL, outputMint: USDC,
    inAmount: '1000000000', outAmount: '123456789',
    otherAmountThreshold: '122839505', slippageBps: 50,
    priceImpact: -0.01, inUsdValue: 123.4, outUsdValue: 123.45,
    feeBps: 0, router: 'iris', routePlan: [{}, {}],
    transaction: 'BASE64TXSHOULDNEVERLEAK', requestId: 'req-123', quoteId: 'q-456',
  });
};
let r = await json(await handleJupiterQuote(
  { inputMint: SOL, outputMint: USDC, amount: '1000000000' },
  { fetchImpl: jupFetch, now: 100000, sleep: noSleep },
));
check('quote normalized', r.body.ok && r.body.data.state === 'QUOTE' && r.body.data.outAmount === '123456789' && r.body.data.otherAmountThreshold === '122839505');
check('quote-only + execution disabled labelled', r.body.data.quoteOnly === true && r.body.data.execution === 'DISABLED' && r.body.data.keyed === false);
check('transaction/requestId/quoteId never returned', !('transaction' in r.body.data) && !('requestId' in r.body.data) && !('quoteId' in r.body.data) && !JSON.stringify(r.body).includes('BASE64TX'));
check('upstream keyless swap v2 order, no taker', jupUrl.startsWith('https://api.jup.ag/swap/v2/order?') && !jupUrl.includes('taker') && !/key/i.test(jupUrl));
check('no auth header sent', !JSON.stringify(jupOpts.headers).toLowerCase().includes('api-key'));
check('route hops counted, router kept', r.body.data.routeHops === 2 && r.body.data.router === 'iris');

// Cache: identical quote within 10s does not refetch
let calls = 0;
const counting = async () => { calls++; return mockRes({ inAmount: '5', outAmount: '6', slippageBps: 50 }); };
await handleJupiterQuote({ inputMint: SOL, outputMint: USDC, amount: '5' }, { fetchImpl: counting, now: 200000, sleep: noSleep });
r = await json(await handleJupiterQuote({ inputMint: SOL, outputMint: USDC, amount: '5' }, { fetchImpl: counting, now: 205000, sleep: noSleep }));
check('cache 10s identical quote', calls === 1 && r.body.data.cached === true);

// Spacing: distinct quote inside 2s gap waits (0.5 RPS keyless)
let slept = 0;
await handleJupiterQuote({ inputMint: SOL, outputMint: USDC, amount: '7' }, { fetchImpl: counting, now: 200500, sleep: async (ms) => { slept = ms; } });
check('upstream spacing >=2s enforced by wait', slept > 0 && slept <= 2000);

// Quote-only wall: taker/receiver/payer refused, no upstream call
let called = false;
const spy = async () => { called = true; return mockRes({}); };
for (const banned of ['taker', 'receiver', 'payer']) {
  r = await json(await handleJupiterQuote(
    { inputMint: SOL, outputMint: USDC, amount: '1000', [banned]: SOL },
    { fetchImpl: spy, now: 300000, sleep: noSleep },
  ));
  check(`${banned} refused QUOTE_ONLY`, r.status === 400 && r.body.error.code === 'QUOTE_ONLY');
}
check('banned params never reach upstream', called === false);

// Validation
r = await json(await handleJupiterQuote({ inputMint: 'not-a-mint!', outputMint: USDC, amount: '1' }, { fetchImpl: spy }));
check('rejects bad mint', r.status === 400);
r = await json(await handleJupiterQuote({ inputMint: SOL, outputMint: SOL, amount: '1' }, { fetchImpl: spy }));
check('rejects same mint pair', r.status === 400);
r = await json(await handleJupiterQuote({ inputMint: SOL, outputMint: USDC, amount: '0' }, { fetchImpl: spy }));
check('rejects zero amount', r.status === 400);
r = await json(await handleJupiterQuote({ inputMint: SOL, outputMint: USDC, amount: '1.5' }, { fetchImpl: spy }));
check('rejects fractional amount', r.status === 400);
r = await json(await handleJupiterQuote({ inputMint: SOL, outputMint: USDC, amount: '1', slippageBps: 10001 }, { fetchImpl: spy }));
check('rejects slippage out of range', r.status === 400);
r = await json(await handleJupiterQuote({ inputMint: SOL, outputMint: USDC, amount: '1', execute: true }, { fetchImpl: spy }));
check('rejects unknown param', r.status === 400);

// No route: honest NO_DATA, nothing invented
r = await json(await handleJupiterQuote(
  { inputMint: SOL, outputMint: USDC, amount: '9' },
  { fetchImpl: async () => mockRes({ errorCode: 'NO_ROUTE' }), now: 400000, sleep: noSleep },
));
check('no route reads NO_DATA', r.body.ok && r.body.data.state === 'NO_DATA' && r.body.data.outAmount === null);

// Failures honest
r = await json(await handleJupiterQuote(
  { inputMint: SOL, outputMint: USDC, amount: '11' },
  { fetchImpl: async () => mockRes({}, 429), now: 500000, sleep: noSleep },
));
check('429 reads RATE_LIMITED', r.status === 429 && r.body.error.code === 'RATE_LIMITED');
r = await json(await handleJupiterQuote(
  { inputMint: SOL, outputMint: USDC, amount: '13' },
  { fetchImpl: async () => { throw new Error('down'); }, now: 600000, sleep: noSleep },
));
check('upstream failure honest 502', r.status === 502 && r.body.error.code === 'UPSTREAM_ERROR');

// Source guard: module never references execute/build endpoints or signing
const src = readFileSync(new URL('../netlify/functions/mti6-proxy-jupiter.mjs', import.meta.url), 'utf8');
check('no /execute or /build call in module', !src.includes('/swap/v2/execute') && !src.includes('/swap/v2/build'));
check('no taker param constructed upstream', !src.includes('set("taker"') && !src.includes("set('taker'"));

console.log(`\njupiter-quote: ${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);
