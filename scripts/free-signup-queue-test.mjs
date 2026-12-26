/* Free signup queue evaluated 2026-12-16, Daniel order. */
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const M = await loadBundled('src/free-signup-queue.ts', 'free-signup-queue');
const { check, report } = makeChecks('Free signup queue');
check('validator clean', M.freeSignupProblems().length === 0);
check('counts 14 = 7 signup + 2 verify + 2 keyless + 1 request + 2 skip',
  M.SIGNUP_COUNTS.total === 14 && M.SIGNUP_COUNTS.signupFree === 7
  && M.SIGNUP_COUNTS.verify === 2 && M.SIGNUP_COUNTS.keyless === 2
  && M.SIGNUP_COUNTS.request === 1 && M.SIGNUP_COUNTS.skip === 2);
const byId = (id) => M.FREE_SIGNUP_QUEUE.find((i) => i.id === id);
check('free signups: groq/openweather/dexpaprika/alpha/finnhub/serpapi/tailscale',
  ['groq','openweather','dexpaprika','alphavantage','finnhub','serpapi','tailscale']
    .every((id) => byId(id).action === 'SIGNUP_FREE'));
check('verify existing lifi+openaq, keyless relay+wireless, socket request',
  byId('lifi').action === 'VERIFY_EXISTING' && byId('openaq').action === 'VERIFY_EXISTING'
  && byId('relay').action === 'KEYLESS_FREE' && byId('socket').action === 'REQUEST_ACCESS');
check('skip newsapi dev-only + dune no free api, no env names',
  byId('newsapi').action === 'SKIP_NOT_FREE' && byId('dune').action === 'SKIP_NOT_FREE'
  && !byId('newsapi').envName && !byId('dune').envName);
check('all jaybeee709, honest Dec 26 states, execution DISABLED, licence noted',
  M.FREE_SIGNUP_QUEUE.every((i) => i.accountEmail === 'jaybeee709@gmail.com'
    && ['NOT_CONNECTED','KEY_STORED_NOT_CONNECTED','RECORDED_LIVE_NOT_REMEASURED','BLOCKED_OWNER_STEP'].includes(i.state)
    && i.execution === 'DISABLED' && i.licence.length > 10)
  && M.FREE_SIGNUP_QUEUE.filter((i) => i.state === 'RECORDED_LIVE_NOT_REMEASURED').length === 4
  && M.FREE_SIGNUP_QUEUE.filter((i) => i.state === 'KEY_STORED_NOT_CONNECTED').length === 3
  && M.FREE_SIGNUP_QUEUE.filter((i) => i.state === 'BLOCKED_OWNER_STEP').length === 3);
check('no password/key values, DeepSeek absent',
  !JSON.stringify(M.FREE_SIGNUP_QUEUE).match(/deepseek|sk-[a-z0-9]/i));
finish(report);
