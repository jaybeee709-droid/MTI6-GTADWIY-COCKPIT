// Mining + gift discovery link integrity (Lane B, 2026-12-14):
// every officialUrl/sourceUrl is https on an explicitly
// allowlisted host, no referral/affiliate query params, the
// CLOSED entry carries no join link, and officialUrls are
// unique (official/source URL repeats only for the documented
// same-host pairs below). Adding an entry means deliberately
// adding its hosts here — a new host never slips in silently.
// Run: node scripts/mining-gift-links-test.mjs
import { buildSync } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bundle = (entry) => {
  const out = buildSync({
    entryPoints: [path.join(ROOT, entry)], bundle: true,
    format: 'esm', platform: 'node', write: false,
  });
  return import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString('base64')}`);
};
const m = await bundle('packages/knowledge-data/src/mining-gift-discovery.ts');

let pass = 0; const fails = [];
const check = (name, cond, detail = '') => {
  if (cond) pass += 1; else fails.push(`${name} ${detail}`);
};

// Official hosts, derived from the registry entries (2026-12-14).
// Exact hostname match only: no subdomains, no lookalikes.
const OFFICIAL_HOSTS = new Set([
  'www.nicehash.com',     // nicehash
  'www.kryptex.com',      // kryptex
  'unmineable.com',       // unmineable
  'salad.com',            // salad
  'www.honeygain.com',    // honeygain
  'minepi.com',           // pi-network
  'brave.com',            // brave-rewards
  'rollercoin.com',       // rollercoin
  'cointiply.com',        // cointiply
  'faucetpay.io',         // faucetpay
  'freecash.com',         // freecash
  'www.swagbucks.com',    // swagbucks
  'www.mistplay.com',     // mistplay
  'kashkick.com',         // kashkick
  'fetch.com',            // fetch
]);

// Source hosts, derived from the registry entries (2026-12-14).
// Evidence may be the official page itself (same host as the
// officialUrl) or dated third-party reporting — each host is
// listed explicitly either way.
const SOURCE_HOSTS = new Set([
  'www.bitcoin.com',        // nicehash (third-party review)
  'www.kryptex.com',        // kryptex (official)
  'www.bestcloudmining.net',// unmineable (third-party review)
  'salad.com',              // salad (official)
  'www.honeygain.com',      // honeygain (official)
  'coinbureau.com',         // pi-network (third-party reporting)
  'brave.com',              // brave-rewards (official)
  'rollercoin.com',         // rollercoin (official)
  'freecryptolist.com',     // cointiply (third-party review)
  'multi-faucet.com',       // faucetpay (third-party reporting)
  'play.google.com',        // freecash (official store listing)
  'www.swagbucks.com',      // swagbucks (official)
  'www.mistplay.com',       // mistplay (official)
  'kashkick.com',           // kashkick (official)
  'fetch.com',              // fetch (official)
  'ripplecoinnews.com',     // freebitcoin-closed (third-party reporting)
]);

// Documented same-host pairs: entries whose evidence source is
// on the same host as the official link. Any other entry whose
// official/source hosts coincide — or any repeated URL across
// the two fields outside this list — fails.
const SAME_HOST_PAIRS = new Set([
  'kryptex', 'salad', 'honeygain', 'brave-rewards', 'rollercoin',
  'swagbucks', 'mistplay', 'kashkick', 'fetch',
]);

const entries = m.MINING_GIFT_ENTRIES;
const parse = (raw) => { try { return new URL(raw); } catch { return null; } };

// No referral/affiliate tracking: ref=, utm_*, invite, code=
// (plus the obvious kin) in any query param key, and no
// credentials embedded in the URL.
const BANNED_PARAM = (key) => {
  const k = key.toLowerCase();
  return k === 'ref' || k === 'referral' || k === 'referrer'
    || k.startsWith('utm_') || k.includes('invite') || k === 'code'
    || k === 'affiliate' || k === 'aff' || k === 'partner';
};
const cleanUrl = (u) => u !== null && u.protocol === 'https:'
  && !u.username && !u.password
  && [...u.searchParams.keys()].every((k) => !BANNED_PARAM(k))
  && !/(?:^|[?&])(?:ref|code)=|utm_|invite/i.test(u.search);

for (const x of entries) {
  const src = parse(x.sourceUrl);
  check(`${x.id} sourceUrl https + allowlisted host + no referral params`,
    cleanUrl(src) && SOURCE_HOSTS.has(src.hostname), x.sourceUrl);
  if (x.type === 'CLOSED_DO_NOT_JOIN') {
    check(`${x.id} closed entry officialUrl null`, x.officialUrl === null,
      String(x.officialUrl));
  } else {
    const off = parse(x.officialUrl);
    check(`${x.id} officialUrl https + allowlisted host + no referral params`,
      cleanUrl(off) && OFFICIAL_HOSTS.has(off.hostname), String(x.officialUrl));
  }
}

// Allowlists exactly cover the registry: no missing host, no
// stale host left behind after an entry is removed.
const officialHostsUsed = new Set(entries
  .filter((x) => x.officialUrl !== null).map((x) => parse(x.officialUrl)?.hostname));
const sourceHostsUsed = new Set(entries.map((x) => parse(x.sourceUrl)?.hostname));
check('official-host allowlist exactly matches registry',
  officialHostsUsed.size === OFFICIAL_HOSTS.size
    && [...OFFICIAL_HOSTS].every((h) => officialHostsUsed.has(h)),
  [...officialHostsUsed].join(','));
check('source-host allowlist exactly matches registry',
  sourceHostsUsed.size === SOURCE_HOSTS.size
    && [...SOURCE_HOSTS].every((h) => sourceHostsUsed.has(h)),
  [...sourceHostsUsed].join(','));

// No duplicate officialUrls (exact or trailing-slash-normalized).
const officialUrls = entries.filter((x) => x.officialUrl !== null)
  .map((x) => x.officialUrl);
const normalized = officialUrls.map((u) => u.replace(/\/$/, ''));
check('no duplicate officialUrls',
  new Set(officialUrls).size === officialUrls.length
    && new Set(normalized).size === normalized.length,
  officialUrls.join(' '));

// A URL repeated across officialUrl/sourceUrl, and any
// same-host official/source pairing, only for documented pairs.
const sameHostActual = entries.filter((x) => x.officialUrl !== null
  && parse(x.officialUrl)?.hostname === parse(x.sourceUrl)?.hostname)
  .map((x) => x.id);
check('same-host official/source pairs are exactly the documented set',
  sameHostActual.length === SAME_HOST_PAIRS.size
    && sameHostActual.every((id) => SAME_HOST_PAIRS.has(id)),
  sameHostActual.join(','));
check('repeated official/source URL only in documented same-host pairs',
  entries.every((x) => x.officialUrl !== x.sourceUrl || SAME_HOST_PAIRS.has(x.id)));

console.log(`Mining gift links: ${pass}/${pass + fails.length} passed`);
if (fails.length) { console.log('FAILURES:\n' + fails.join('\n')); process.exit(1); }
