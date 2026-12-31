/* Lane C research30 catalog test — node-only, no deps, no TS compile.
 * Reads src/research30-catalog.ts as text and asserts the honesty
 * contract: derived counts sum to total, no LIVE claim states, faded/
 * inert + required flags/facts, SPUR/SPDI integration update present. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, '..', 'src', 'research30-catalog.ts'), 'utf8');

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
  e.sourceUrl = field(e.body, 'sourceUrl');
  byCategory[e.category] = (byCategory[e.category] || 0) + 1;
}

const expected = {
  ETF_CATALOG: 6,
  EXCHANGE_VENUE_CATALOG: 4,
  PERP_DERIVATIVE_CATALOG: 5,
  DEVNET_NFT_CATALOG: 2,
  DIRECTORY_CATALOG_LOW: 1,
};
for (const [cat, n] of Object.entries(expected)) {
  check(`count ${cat} = ${n}`, byCategory[cat] === n, String(byCategory[cat]));
}
const parts = Object.values(byCategory).reduce((a, b) => a + b, 0);
check('parts sum to total', parts === entryBlocks.length, `${parts} vs ${entryBlocks.length}`);
check('total = 18', entryBlocks.length === 18, String(entryBlocks.length));
check('no unexpected categories',
  Object.keys(byCategory).every((c) => c in expected), Object.keys(byCategory).join(','));

const ids = entryBlocks.map((e) => e.id);
check('ids unique', new Set(ids).size === ids.length);
for (const id of ['strh11-etf', 'dxarid-etf', 'nten-etf', 'tbfb-etf', 'utps-etf',
  'cgca-etf-filing', 'gate-japan', 'bybit-stocks-1425', 'binance-bstocks-etf',
  'scex-btc-start-2027', 'tradexyz-plus6-private-perps', 'kucoin-stock-index-perps',
  'cryptocom-urnmusd-perp', 'okx-ngusd-xperp', 'cme-china-sulfur-ammonium-futures',
  'pharos-pq-devnet', 'bayc-bad-friends-cards', 'korea-public-events']) {
  check(`has ${id}`, ids.includes(id));
}

// No LIVE / connected / verified claim states; all faded-inert catalog.
for (const e of entryBlocks) {
  check(`${e.id} state faded-inert only`, e.state === 'FADED_INERT_CATALOG_ONLY', e.state);
  check(`${e.id} officialUrl https or UNKNOWN`,
    e.officialUrl === 'UNKNOWN' || e.officialUrl.startsWith('https://'), e.officialUrl);
  check(`${e.id} sourceUrl https or UNKNOWN`,
    e.sourceUrl === 'UNKNOWN' || e.sourceUrl.startsWith('https://'), e.sourceUrl);
  check(`${e.id} DISCOVERED_NOT_VERIFIED flag`, e.body.includes("'DISCOVERED_NOT_VERIFIED'"));
  check(`${e.id} has truth + nextStep`, /truth:/.test(e.body) && /nextStep:/.test(e.body));
}
check('base faded+inert+canExecute false',
  /const base = \{ faded: true, inert: true, canExecute: false \}/.test(src));
check('CAN_EXECUTE false exported',
  src.includes('RESEARCH30_CATALOG_CAN_EXECUTE = false'));
check('WIRED false exported', src.includes('RESEARCH30_CATALOG_WIRED = false'));
check('no fetch/signup/wallet code',
  !/\bfetch\(|XMLHttpRequest|sendTransaction|signTransaction|privateKey|mnemonic/.test(src));

// Category contracts.
for (const e of entryBlocks.filter((x) => x.category === 'PERP_DERIVATIVE_CATALOG'
  && x.id !== 'cme-china-sulfur-ammonium-futures')) {
  check(`${e.id} NEVER_PAPER flag`, e.body.includes("'NEVER_PAPER'"));
}
for (const e of entryBlocks.filter((x) => x.category === 'DIRECTORY_CATALOG_LOW')) {
  check(`${e.id} NOT_WIRED flag`, e.body.includes("'NOT_WIRED'"));
}

// Spot-check researched facts travel with the records.
const bodyOf = (id) => entryBlocks.find((e) => e.id === id).body;
check('strh11 85% STRC pref TER UNKNOWN',
  bodyOf('strh11-etf').includes('85%') && bodyOf('strh11-etf').includes('TER_UNKNOWN'));
check('dxarid 1.04% synthetic 7% target not return',
  bodyOf('dxarid-etf').includes('1.04%') && bodyOf('dxarid-etf').includes('TARGET_7_PERCENT_NOT_A_RETURN'));
check('nten 0.99% illiquid/private',
  bodyOf('nten-etf').includes('0.99%') && bodyOf('nten-etf').includes('ILLIQUID_PRIVATE'));
check('tbfb total 0.47%', bodyOf('tbfb-etf').includes('TOTAL_EXPENSES_0_47_PERCENT'));
check('utps 0.12% TIPS UCITS', bodyOf('utps-etf').includes('0.12%') && bodyOf('utps-etf').includes('TIPS_UCITS'));
check('cgca filing not trading ~Mar 19 2027 expenses UNKNOWN',
  bodyOf('cgca-etf-filing').includes('FILING_NOT_TRADING')
  && bodyOf('cgca-etf-filing').includes('Mar 19 2027')
  && bodyOf('cgca-etf-filing').includes('EXPENSES_UNKNOWN'));
check('gate japan launch pending single-source FSA',
  bodyOf('gate-japan').includes('LAUNCH_PENDING') && bodyOf('gate-japan').includes('SINGLE_SOURCE_FSA_REPORTED'));
check('pharos devnet press-release never LIVE',
  bodyOf('pharos-pq-devnet').includes('DEVNET_ONLY') && bodyOf('pharos-pq-devnet').includes('NEVER_LIVE'));
check('tradexyz +6 US/CA/UK barred',
  bodyOf('tradexyz-plus6-private-perps').includes('PLUS_6_PRIVATE_PERPS_13_TOTAL')
  && bodyOf('tradexyz-plus6-private-perps').includes('US_CA_UK_BARRED'));
for (const id of ['kucoin-stock-index-perps', 'cryptocom-urnmusd-perp', 'okx-ngusd-xperp']) {
  check(`${id} jurisdiction UNKNOWN US unverified`,
    bodyOf(id).includes('JURISDICTION_UNKNOWN') && bodyOf(id).includes('US_UNVERIFIED'));
}
check('bybit +1425 custody/US UNKNOWN never imply ownership',
  bodyOf('bybit-stocks-1425').includes('1,425')
  && bodyOf('bybit-stocks-1425').includes('CUSTODY_UNKNOWN')
  && bodyOf('bybit-stocks-1425').includes('NEVER_IMPLY_OWNERSHIP'));
check('binance bstocks 14 transfers paused Dec 30-31',
  bodyOf('binance-bstocks-etf').includes('TOKENIZED_14_ETFS')
  && bodyOf('binance-bstocks-etf').includes('TRANSFERS_PAUSED_2026_12_30_TO_31'));
check('scex BTC planned Jan 5 2027 not trading',
  bodyOf('scex-btc-start-2027').includes('NOT_TRADING')
  && bodyOf('scex-btc-start-2027').includes('Jan 5 2027'));
check('bayc speculative impersonators no mint',
  bodyOf('bayc-bad-friends-cards').includes('IMPERSONATOR_MINTS_EXPECTED')
  && bodyOf('bayc-bad-friends-cards').includes('NO_MINT_NO_CONNECT'));
check('cme expected Jan 11 2027 pending',
  bodyOf('cme-china-sulfur-ammonium-futures').includes('EXPECTED_2027_01_11_PENDING_REVIEW'));
check('korea public events low catalog NOT_WIRED',
  bodyOf('korea-public-events').includes('DIRECTORY_CATALOG_LOW_PRIORITY')
  && bodyOf('korea-public-events').includes('NOT_WIRED'));

// SPUR/SPDI integration update carried, not applied to research2928 here.
check('SPUR/SPDI integration need present',
  src.includes('RESEARCH30_INTEGRATION_NEEDS')
  && src.includes('SPUR/SPDI UPDATE in src/research2928-catalog.ts')
  && src.includes('Dec 28 2026 NYSE Arca')
  && src.includes('SPDI total expenses 0.62%')
  && src.includes('SPUR 0.49%')
  && src.includes('screening basis UNKNOWN')
  && src.includes('do not label verified Sharia-compliant'));
check('no SPUR/SPDI duplicate catalog entries',
  !ids.includes('spur-etf') && !ids.includes('spdi-etf'));

// Derived-count + validator code present (not hand-typed totals in code).
check('derived counts function', src.includes('research30CountsByCategory'));
check('problems validator', src.includes('research30CatalogProblems'));
check('summary wired 0', /wired: 0/.test(src));

console.log(`\nresearch30-catalog: ${pass} passed, ${fail} failed, total entries ${entryBlocks.length}`);
console.log('byCategory', JSON.stringify(byCategory));
if (fail > 0) process.exit(1);
