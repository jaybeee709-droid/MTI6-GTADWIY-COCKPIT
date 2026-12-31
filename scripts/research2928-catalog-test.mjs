/* Lane D research2928 catalog test — node-only, no deps, no TS compile.
 * Reads src/research2928-catalog.ts as text and asserts the honesty
 * contract: derived counts sum to total, no LIVE claim states, faded/
 * inert + owner-tap NOT_CONNECTED + required flags present. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, '..', 'src', 'research2928-catalog.ts'), 'utf8');

let pass = 0;
let fail = 0;
function check(name, ok, detail = '') {
  if (ok) { pass += 1; console.log(`ok - ${name}`); }
  else { fail += 1; console.log(`FAIL - ${name} ${detail}`); }
}

// Parse entries: each entry block starts with id: '...' inside the array.
const entryBlocks = [...src.matchAll(/\{\s*\.\.\.base,\s*\n\s*id: '([^']+)',([\s\S]*?)\n  \},/g)]
  .map((m) => ({ id: m[1], body: m[2] }));
check('entries parsed', entryBlocks.length > 0, String(entryBlocks.length));

const field = (body, name) => (body.match(new RegExp(`${name}: '([^']*)'`)) || [])[1];
const byCategory = {};
for (const e of entryBlocks) {
  e.category = field(e.body, 'category');
  e.state = field(e.body, 'state');
  e.officialUrl = field(e.body, 'officialUrl');
  byCategory[e.category] = (byCategory[e.category] || 0) + 1;
}

const expected = {
  OWNER_TAP_QUEUE: 2,
  VERIFY_FIRST: 1,
  RULING_PENDING_EARNING: 3,
  FADED_INERT_CATALOG: 13,
  DIRECTORY_TERMS_UNVERIFIED: 5,
};
for (const [cat, n] of Object.entries(expected)) {
  check(`count ${cat} = ${n}`, byCategory[cat] === n, String(byCategory[cat]));
}
const parts = Object.values(byCategory).reduce((a, b) => a + b, 0);
check('parts sum to total', parts === entryBlocks.length, `${parts} vs ${entryBlocks.length}`);
check('total = 24', entryBlocks.length === 24, String(entryBlocks.length));
check('no unexpected categories',
  Object.keys(byCategory).every((c) => c in expected), Object.keys(byCategory).join(','));

const ids = entryBlocks.map((e) => e.id);
check('ids unique', new Set(ids).size === ids.length);
for (const id of ['geocodio', 'counterapi', 'alltick', 'trees-app', 'proxybase-peer',
  'proxies-sx-peer', 'fomo-kalshi-perp', 'fomo-poly-perp', 'bnb-cas20',
  'injective-frontier', 'blink-testnet', 'nse-ivzit-etf', 'nse-capitalmkt-etf',
  'nse-sbimscietf', 'scex-vietnam', 'santander-ucits-etfs', 'cbif-etf',
  'spur-etf', 'spdi-etf', 'agent-parts', 'aihubinstead', 'framehush-pricing',
  'gpyou-inventory', 'safecli-health']) {
  check(`has ${id}`, ids.includes(id));
}

// No LIVE / connected / verified claim states anywhere.
for (const e of entryBlocks) {
  const scrubbed = e.state.replaceAll('NOT_CONNECTED', '');
  check(`${e.id} state has no LIVE/claim`, !/LIVE|^VERIFIED|^SUPPORTED|CONNECTED/.test(scrubbed), e.state);
  check(`${e.id} officialUrl https or UNKNOWN`,
    e.officialUrl === 'UNKNOWN' || e.officialUrl.startsWith('https://'), e.officialUrl);
  check(`${e.id} DISCOVERED_NOT_VERIFIED flag`, e.body.includes("'DISCOVERED_NOT_VERIFIED'"));
  check(`${e.id} has truth + nextStep`, /truth:/.test(e.body) && /nextStep:/.test(e.body));
}
check('base faded+inert+canExecute false',
  /const base = \{ faded: true, inert: true, canExecute: false \}/.test(src));
check('CAN_EXECUTE false exported',
  src.includes('RESEARCH2928_CATALOG_CAN_EXECUTE = false'));
check('WIRED false exported', src.includes('RESEARCH2928_CATALOG_WIRED = false'));
check('no fetch/signup/wallet code',
  !/\bfetch\(|XMLHttpRequest|sendTransaction|signTransaction|privateKey|mnemonic/.test(src));

// Category contracts.
for (const e of entryBlocks.filter((x) => x.category === 'OWNER_TAP_QUEUE')) {
  check(`${e.id} owner-tap NOT_CONNECTED`, e.state === 'NOT_CONNECTED', e.state);
  check(`${e.id} OWNER_TAP_ONLY flag`, e.body.includes("'OWNER_TAP_ONLY'"));
}
for (const e of entryBlocks.filter((x) => x.category === 'FADED_INERT_CATALOG')) {
  check(`${e.id} faded inert state`, e.state === 'FADED_INERT_CATALOG_ONLY', e.state);
}
for (const e of entryBlocks.filter((x) => x.category === 'DIRECTORY_TERMS_UNVERIFIED')) {
  check(`${e.id} NOT_WIRED flag`, e.body.includes("'NOT_WIRED'"));
  check(`${e.id} terms-unverified state`, e.state === 'TERMS_UNVERIFIED_NOT_WIRED', e.state);
}
for (const e of entryBlocks.filter((x) => x.category === 'RULING_PENDING_EARNING')) {
  check(`${e.id} no-walkthrough flag`, e.body.includes("'NO_WALKTHROUGH_NO_SIGNUP'"));
}

// Spot-check researched facts travel with the records.
const bodyOf = (id) => entryBlocks.find((e) => e.id === id).body;
check('geocodio 2500/day 403 no charge',
  bodyOf('geocodio').includes('2,500') && bodyOf('geocodio').includes('403'));
check('counterapi 1000/day V1 deprecated Aug 2026',
  bodyOf('counterapi').includes('1,000') && bodyOf('counterapi').includes('Aug 2026'));
check('alltick AVOID display/redistribution Dec29 verified',
  bodyOf('alltick').includes('AVOID_DISPLAY_REDISTRIBUTION') && bodyOf('alltick').includes('REDISTRIBUTION_NOT_PERMITTED'));
check('trees $0.10/GB $5 ID/tax + third-party traffic',
  bodyOf('trees-app').includes('$0.10/GB') && bodyOf('trees-app').includes('ID_TAX_AT_PAYOUT_POSSIBLE')
  && bodyOf('trees-app').includes('IP_CARRIES_THIRD_PARTY_TRAFFIC'));
check('proxybase crypto blocker', bodyOf('proxybase-peer').includes('CRYPTO_PAYOUT_BLOCKER'));
check('proxies.sx legal-name/wallet/ID blockers',
  bodyOf('proxies-sx-peer').includes('LEGAL_NAME_AGREEMENT_BLOCKER')
  && bodyOf('proxies-sx-peer').includes('ID_VERIFICATION_BLOCKER'));
check('fomo US-excluded synthetic never paper',
  bodyOf('fomo-kalshi-perp').includes('US_EXCLUDED') && bodyOf('fomo-poly-perp').includes('NEVER_PAPER'));
check('cas20 permissioned/freezable', bodyOf('bnb-cas20').includes('PERMISSIONED_FREEZABLE'));
check('injective approved not launched', bodyOf('injective-frontier').includes('APPROVED_NOT_LAUNCHED'));
check('blink testnet only', bodyOf('blink-testnet').includes('TESTNET_ONLY'));
check('scex not trading', bodyOf('scex-vietnam').includes('NOT_TRADING'));
check('cbif 9.55% expenses', bodyOf('cbif-etf').includes('9.55%'));
check('spur/spdi now trading elsewhere Dec30, total expenses, screening UNKNOWN, no MTI6 feed',
  bodyOf('spur-etf').includes('TRADING_ELSEWHERE_NO_MTI6_FEED') && bodyOf('spur-etf').includes('0.49%')
  && bodyOf('spdi-etf').includes('TRADING_ELSEWHERE_NO_MTI6_FEED') && bodyOf('spdi-etf').includes('0.62%')
  && bodyOf('spur-etf').includes('SCREENING_BASIS_UNKNOWN'));

// Derived-count + validator code present (not hand-typed totals in code).
check('derived counts function', src.includes('research2928CountsByCategory'));
check('problems validator', src.includes('research2928CatalogProblems'));
check('summary wired 0', /wired: 0/.test(src));

console.log(`\nresearch2928-catalog: ${pass} passed, ${fail} failed, total entries ${entryBlocks.length}`);
console.log('byCategory', JSON.stringify(byCategory));
if (fail > 0) process.exit(1);
