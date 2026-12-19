/* MTI6 Free Signup Queue — Daniel 2026-12-16 20:17 EST:
 * "Build every up then add apis wallets rpcs, data, wallets
 * etc for me creat new accounts under jaybeee709@gmail.com
 * ... Get all the wireless connection we need all free ones
 * for now" (password he supplied is NOT recorded here or
 * anywhere in code/docs; signups use Secure Vault / secure
 * card flow, keys go dashboard -> Netlify secret only).
 *
 * Evaluated 2026-12-16 against provider free terms. This is
 * a QUEUE for the browser lane, not a claim any account was
 * created. All NOT_CONNECTED until key stored + tested.
 * Free != commercial rights: licence notes are binding.
 * Execution DISABLED; quote/data observation only. */

export type SignupAction =
  | 'SIGNUP_FREE'          // create free account, no card
  | 'VERIFY_EXISTING'      // account exists, finish verification
  | 'KEYLESS_FREE'         // works without account/key
  | 'REQUEST_ACCESS'       // free but approval/affiliate gated
  | 'SKIP_NOT_FREE';       // no usable free API; do not signup

export interface SignupItem {
  id: string;
  provider: string;
  category: 'ai' | 'data' | 'crypto-routing' | 'markets' | 'wireless';
  accountEmail: 'jaybeee709@gmail.com';
  action: SignupAction;
  freeTerms: string;
  licence: string;
  envName: string | null; // Netlify secret name, value never in code
  state: 'NOT_CONNECTED';
  execution: 'DISABLED';
}

const I = (id: string, provider: string, category: SignupItem['category'],
  action: SignupAction, freeTerms: string, licence: string,
  envName: string | null): SignupItem =>
  ({ id, provider, category, accountEmail: 'jaybeee709@gmail.com',
     action, freeTerms, licence, envName,
     state: 'NOT_CONNECTED', execution: 'DISABLED' });

export const FREE_SIGNUP_QUEUE: SignupItem[] = [
  I('groq', 'Groq', 'ai', 'SIGNUP_FREE',
    'Free plan no card; main models 30 req/min, 1000/day, 200k tokens/day; Whisper included',
    'Stay inside free limits; Developer plan is paid, never auto-upgrade',
    'MTI6_GROQ_API_KEY'),
  I('openweather', 'OpenWeather', 'data', 'SIGNUP_FREE',
    'Free plan 60 calls/min, 1M/month current+forecast+air+geocoding; do NOT enable One Call (needs card, pay-per-call past 1000/day)',
    'ODbL; attribution',
    'MTI6_OPENWEATHER_KEY'),
  I('dexpaprika', 'DexPaprika', 'data', 'SIGNUP_FREE',
    'Keyless 10k credits/30d 15/min; free key 100k/30d 30/min, no card, data up to 60s old',
    'Free tiers non-commercial per terms; observation/personal only',
    'MTI6_DEXPAPRIKA_API_KEY'),
  I('alphavantage', 'Alpha Vantage', 'markets', 'SIGNUP_FREE',
    'Free key 25 requests/day most datasets, no card',
    'Personal non-commercial by default',
    'MTI6_ALPHAVANTAGE_KEY'),
  I('finnhub', 'Finnhub', 'markets', 'SIGNUP_FREE',
    'Free 60 calls/min, US quotes/news/fundamentals subset, websocket 50 symbols',
    'Personal use only on listed plans',
    'MTI6_FINNHUB_KEY'),
  I('serpapi', 'SerpApi', 'data', 'SIGNUP_FREE',
    'Free 250 searches/month, 50/hour, successful searches only',
    'No Legal Shield on free; quota hard stop, never auto-upgrade',
    'MTI6_SERPAPI_KEY'),
  I('lifi', 'LI.FI', 'crypto-routing', 'VERIFY_EXISTING',
    'Keyless quote 75/2h; free Partner Portal key default 100/min; verification pending since Dec 13',
    'Quote observation only; never execute routes',
    'MTI6_LIFI_API_KEY'),
  I('openaq', 'OpenAQ', 'data', 'VERIFY_EXISTING',
    'Free key 60/min, 2000/hour; verification pending since Dec 13',
    'Attribution + upstream source licences',
    'MTI6_OPENAQ_API_KEY'),
  I('relay', 'Relay Protocol', 'crypto-routing', 'KEYLESS_FREE',
    'Public API keyless for quotes; optional key for higher limits/requests API',
    'Quote observation only; fees apply only if executed, which is disabled',
    'MTI6_RELAY_API_KEY'),
  I('socket', 'Socket (Bungee)', 'crypto-routing', 'REQUEST_ACCESS',
    'Public backend for testing without credentials; production needs x-api-key + affiliate approval',
    'Quote observation only; key server-side only',
    'MTI6_SOCKET_API_KEY'),
  I('newsapi', 'NewsAPI.org', 'data', 'SKIP_NOT_FREE',
    'Developer free 100/day but 24h delay, development/testing only, no staging/production/internal use',
    'Use GDELT/RSS instead for live; do not ship on free key',
    null),
  I('dune', 'Dune', 'data', 'SKIP_NOT_FREE',
    'Free is view-only, no credits/query execution/API; trial needs card then charges',
    'Do not start trial; paid only with Daniel specific yes',
    null),
  I('tailscale', 'Tailscale', 'wireless', 'SIGNUP_FREE',
    'Personal free plan; private mesh for Daniel devices, join needs his approval tap',
    'Owner devices only; never silent join',
    null),
  I('wireless-free', 'Free wireless seams', 'wireless', 'KEYLESS_FREE',
    'Wi-Fi/GPS/Bluetooth/hotspot/Wi-Fi Direct/NFC/mDNS are device capabilities, no account; enable per-permission on Galaxy',
    'Sensitive activation OWNER_ONLY_EXPLICIT, never silent',
    null),
];

export const SIGNUP_COUNTS = {
  total: FREE_SIGNUP_QUEUE.length,
  signupFree: FREE_SIGNUP_QUEUE.filter((i) => i.action === 'SIGNUP_FREE').length,
  verify: FREE_SIGNUP_QUEUE.filter((i) => i.action === 'VERIFY_EXISTING').length,
  keyless: FREE_SIGNUP_QUEUE.filter((i) => i.action === 'KEYLESS_FREE').length,
  request: FREE_SIGNUP_QUEUE.filter((i) => i.action === 'REQUEST_ACCESS').length,
  skip: FREE_SIGNUP_QUEUE.filter((i) => i.action === 'SKIP_NOT_FREE').length,
};

export function freeSignupProblems(): string[] {
  const p: string[] = [];
  const ids = new Set<string>(); const envs = new Set<string>();
  for (const i of FREE_SIGNUP_QUEUE) {
    if (ids.has(i.id)) p.push(`dup id ${i.id}`); ids.add(i.id);
    if (i.envName) {
      if (envs.has(i.envName)) p.push(`dup env ${i.envName}`);
      envs.add(i.envName);
      if (!/^MTI6_[A-Z0-9_]+$/.test(i.envName)) p.push(`env shape ${i.id}`);
    }
    if (i.state !== 'NOT_CONNECTED') p.push(`state ${i.id}`);
    if (i.execution !== 'DISABLED') p.push(`execution ${i.id}`);
    if (/deepseek/i.test(i.provider)) p.push('deepseek excluded');
    if (i.action === 'SKIP_NOT_FREE' && i.envName) p.push(`skip has env ${i.id}`);
  }
  return p;
}
