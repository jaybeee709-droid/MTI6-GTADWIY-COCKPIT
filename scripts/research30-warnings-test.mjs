/* Lane D research30 warnings test — node-only, no deps, no TS compile.
 * Reads src/research30-warnings.ts (+ doc) as text and asserts the
 * honesty contract: EVERY entry leads "Not us — only if you hold it",
 * catalog/NOT_CONNECTED only, faded/inert, derived counts sum, AVOID
 * domains never linked, no fetch/signup/wallet/claim code. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, '..', 'src', 'research30-warnings.ts'), 'utf8');
const doc = readFileSync(join(here, '..', 'docs', 'RESEARCH30-WARNINGS-2026-12-30.md'), 'utf8');

let pass = 0;
let fail = 0;
function check(name, ok, detail = '') {
  if (ok) { pass += 1; console.log(`ok - ${name}`); }
  else { fail += 1; console.log(`FAIL - ${name} ${detail}`); }
}

const LEAD = 'Not us — only if you hold it';
check('lead constant exported', src.includes(`RESEARCH30_NOT_US_LEAD = '${LEAD}'`));

// Parse entries: each entry block starts with ...base, then id: '...'.
const entryBlocks = [...src.matchAll(/\{\s*\.\.\.base,\s*\n\s*id: '([^']+)',([\s\S]*?)\n  \},/g)]
  .map((m) => ({ id: m[1], body: m[2] }));
check('entries parsed', entryBlocks.length > 0, String(entryBlocks.length));

const field = (body, name) => (body.match(new RegExp(`${name}: '([^']*)'`)) || [])[1];
const byCategory = {};
for (const e of entryBlocks) {
  e.category = field(e.body, 'category');
  e.lead = field(e.body, 'lead');
  e.sourceUrl = field(e.body, 'sourceUrl');
  e.deadline = field(e.body, 'deadline') ?? null;
  byCategory[e.category] = (byCategory[e.category] || 0) + 1;
}

const expected = { WARNING: 14, AVOID: 18 };
for (const [cat, n] of Object.entries(expected)) {
  check(`count ${cat} = ${n}`, byCategory[cat] === n, String(byCategory[cat]));
}
const parts = Object.values(byCategory).reduce((a, b) => a + b, 0);
check('parts sum to total', parts === entryBlocks.length, `${parts} vs ${entryBlocks.length}`);
check('total = 32', entryBlocks.length === 32, String(entryBlocks.length));
check('no unexpected categories',
  Object.keys(byCategory).every((c) => c in expected), Object.keys(byCategory).join(','));

const ids = entryBlocks.map((e) => e.id);
check('ids unique', new Set(ids).size === ids.length);
for (const id of ['bittensor-tao-halt', 'cexio-paused', 'us-single-stock-perps-stay',
  'initia-sunset-no-claim-link', 'save-shutdown-deadlines', 'brasil-bitcoin-drain',
  'pulse-wallet-mpc-drained', 'coinbase-own-money-loss', '21shares-teth-tsol-tdog-closing',
  'ais-coverage-shrink-2027', 'cisa-kev-2026-12-29', 'glibc-cve-2026-136270',
  'gemini-code-copied-fake-reset', 'artemis-api-discontinued',
  'avoid-thetastytraders', 'avoid-tradesignalfex', 'avoid-crypt2safepro',
  'avoid-boost-eurax-200', 'avoid-binamiex', 'avoid-naz-okx',
  'avoid-digger-fake-download', 'avoid-idleshare-ai', 'avoid-coinnft',
  'avoid-aethercompute', 'avoid-gain-bitcoin', 'avoid-speedcams-us',
  'avoid-fake-sec-finra', 'avoid-recovery-claim-impersonators']) {
  check(`has ${id}`, ids.includes(id));
}

// EVERY entry leads not-us / only-if-you-hold-it, catalog NOT_CONNECTED.
for (const e of entryBlocks) {
  check(`${e.id} lead starts not-us`, typeof e.lead === 'string' && e.lead.startsWith(LEAD), e.lead);
  check(`${e.id} DISCOVERED_NOT_VERIFIED flag`, e.body.includes("'DISCOVERED_NOT_VERIFIED'"));
  check(`${e.id} has truth + nextStep`, /truth:/.test(e.body) && /nextStep:/.test(e.body));
  check(`${e.id} sourceUrl https or UNKNOWN`,
    e.sourceUrl === 'UNKNOWN' || e.sourceUrl.startsWith('https://'), e.sourceUrl);
  if (e.category === 'AVOID') {
    check(`${e.id} AVOID flag`, e.body.includes("'AVOID'"));
    check(`${e.id} AVOID sourceUrl UNKNOWN (never linked)`, e.sourceUrl === 'UNKNOWN', e.sourceUrl);
  }
  if (e.deadline !== null) {
    check(`${e.id} deadline YYYY-MM-DD`, /^\d{4}-\d{2}-\d{2}$/.test(e.deadline), e.deadline);
  }
}
check('base NOT_CONNECTED faded+inert+canExecute false',
  /const base = \{ state: 'NOT_CONNECTED', faded: true, inert: true, canExecute: false \}/.test(src));
check('no LIVE/connected claim state type',
  src.includes("export type Research30State = 'NOT_CONNECTED';"));
check('CAN_EXECUTE false exported', src.includes('RESEARCH30_WARNINGS_CAN_EXECUTE = false'));
check('WIRED false exported', src.includes('RESEARCH30_WARNINGS_WIRED = false'));
check('validator enforces lead', src.includes('lead must start with'));
check('no fetch/signup/wallet/claim code',
  !/\bfetch\(|XMLHttpRequest|sendTransaction|signTransaction|privateKey|mnemonic/.test(src));

// Key facts must travel with their records.
const mustContain = {
  'bittensor-tao-halt': ['incident confirmed', '~230k TAO', 'resumed after an ~11h halt', 'Dec 30, 2026 pasted reporting', 'verified individually', 'authenticated independently', 'no automatic transactions', 'NOT_CONNECTED', 'do not send TAO', 'RECOVERY_AVOID', 'not a canonical verified record'],
  'cexio-paused': ['cause UNKNOWN', 'no confirmed theft', 'Deposit nothing'],
  'us-single-stock-perps-stay': ['SDNY', 'Bitnomial', 'NinjaTrader', 'pending appeal', 'Secondary reporting'],
  'initia-sunset-no-claim-link': ['no claim link', 'any claim link', 'fake', 'late Jan 2027'],
  'save-shutdown-deadlines': ['Jan 12 2027', 'Mar 1 2027', 'official site'],
  'brasil-bitcoin-drain': ['$6.6-6.7M', 'saved Brasil Bitcoin address'],
  'pulse-wallet-mpc-drained': ['1,818', 'MPC'],
  'coinbase-own-money-loss': ['$87.5M', 'own money', 'per Coinbase'],
  '21shares-teth-tsol-tdog-closing': ['TETH', 'TSOL', 'TDOG', 'Jan 28 2027', 'Feb 4 2027'],
  'ais-coverage-shrink-2027': ['AISHub', 'aisstream.io ends Dec 31', 'Jan 1 2027'],
  'cisa-kev-2026-12-29': ['v2026.12.29', 'CVE-2026-161211', 'Jan 1 2027'],
  'glibc-cve-2026-136270': ['CVE-2026-136270', 'Linux only'],
  'gemini-code-copied-fake-reset': ['code copied', 'fake', 'per Google'],
  'artemis-api-discontinued': ['discontinued Dec 28', 'Token Terminal'],
  'avoid-recovery-claim-impersonators': ['Bittensor', 'CEX.IO', 'Initia', 'Save', 'Brasil Bitcoin', 'Pulse', 'Gemini'],
};
for (const [id, needles] of Object.entries(mustContain)) {
  const e = entryBlocks.find((x) => x.id === id);
  for (const needle of needles) {
    check(`${id} mentions "${needle}"`, Boolean(e) && e.body.includes(needle));
  }
}
// Dec 30 update: TAO must not carry an unconditional chain-halted claim.
const tao = entryBlocks.find((x) => x.id === 'bittensor-tao-halt');
check('TAO no HALTED flag', Boolean(tao) && !tao.body.includes("'HALTED'"));
check('TAO no halted-now claim', Boolean(tao) && !/TAO was halted|Halted Dec 30/.test(tao.body));
check('TAO resumed flag', Boolean(tao) && tao.body.includes('NETWORK_RESUMED_AFTER_APPROX_11H_HALT'));
// Five alerts stay verification-pending, never canonical verified.
for (const id of ['cexio-paused', 'initia-sunset-no-claim-link', 'save-shutdown-deadlines',
  'brasil-bitcoin-drain', 'ais-coverage-shrink-2027']) {
  const e = entryBlocks.find((x) => x.id === id);
  check(`${id} verification-pending flag`, Boolean(e) && e.body.includes('VERIFICATION_PENDING_NOT_CANONICAL_VERIFIED'));
  check(`${id} says not canonical verified`, Boolean(e) && e.body.includes('Verification-pending: not a canonical verified record'));
}
const deadlines = Object.fromEntries(entryBlocks.map((e) => [e.id, e.deadline]));
check('Save deadline 2027-01-12', deadlines['save-shutdown-deadlines'] === '2027-01-12');
check('21shares deadline 2027-01-28', deadlines['21shares-teth-tsol-tdog-closing'] === '2027-01-28');
check('AIS deadline 2027-01-01', deadlines['ais-coverage-shrink-2027'] === '2027-01-01');
check('CISA deadline 2027-01-01', deadlines['cisa-kev-2026-12-29'] === '2027-01-01');

// AVOID domains are named as text only, never as links, in src or doc.
for (const domain of ['thetastytraders.com', 'tradesignalfex.pro', 'crypt2safepro.com',
  'boost-eurax-200.net', 'binamiex.com', 'naz-okx.com.cn', 'coinnft.ai', 'SpeedCams.us']) {
  check(`${domain} named`, src.includes(domain));
  check(`${domain} never https-linked`,
    !src.includes(`https://${domain}`) && !src.includes(`https://www.${domain}`)
    && !doc.includes(`https://${domain}`) && !doc.includes(`https://www.${domain}`));
}

// Doc: every catalog bullet also leads not-us (one per entry).
const docLeads = doc.split('\n').filter((l) => l.startsWith(`- ${LEAD}`)).length;
check('doc has one not-us lead bullet per entry', docLeads === entryBlocks.length,
  `${docLeads} vs ${entryBlocks.length}`);
check('doc states NOT_CONNECTED catalog', doc.includes('NOT_CONNECTED'));
check('doc states counts 14+18=32', doc.includes('14 + 18 = 32'));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
