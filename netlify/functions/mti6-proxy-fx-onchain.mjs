// MTI6 proxy — FX (Frankfurter, keyless ECB daily reference) +
// on-chain native balance (Alchemy primary, Etherscan fallback,
// then keyless public RPC — mainnet.base.org / PublicNode —
// outage-proofing 2026-12-12; source label is the actual server,
// failures log a status category only, never a URL or key).
// Read-only only: fx.rates reads public reference rates;
// onchain.nativeBalance reads a PUBLIC address balance via
// eth_getBalance / account balance. No signing, broadcasting,
// transaction, or private-key method exists in this module.
// Keys arrive as parameters from the entry file (Netlify env),
// travel only server-to-server, and are never logged or echoed;
// upstream bodies are normalized, never returned raw.
import { envelope, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

function fail(source, code, message, status, extra) {
  const error = { code, message };
  if (extra) for (const k of Object.keys(extra)) error[k] = extra[k];
  return envelope(false, source, null, error, status);
}

/* Frankfurter v1 serves ECB reference currencies only (~30).
 * Anything outside this set is honestly NO_DATA — never
 * approximated from another currency. */
export const FX_SUPPORTED = [
  "AUD", "BGN", "BRL", "CAD", "CHF", "CNY", "CZK", "DKK", "EUR",
  "GBP", "HKD", "HUF", "IDR", "ILS", "INR", "ISK", "JPY", "KRW",
  "MXN", "MYR", "NOK", "NZD", "PHP", "PLN", "RON", "SEK", "SGD",
  "THB", "TRY", "USD", "ZAR",
];
const FX_SET = new Set(FX_SUPPORTED);
const CODE_RE = /^[A-Z]{3}$/;

const fxCache = new Map(); // key -> { at, data }
const FX_CACHE_MS = 60 * 60 * 1000;

function validateFx(payload) {
  if (!isPlainObject(payload)) {
    return { error: fail("frankfurter", "INVALID_REQUEST", "fx.rates payload must be an object.", 400) };
  }
  const bad = unknownKey(payload, new Set(["base", "symbols"]));
  if (bad) {
    return { error: fail("frankfurter", "INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for fx.rates.", 400) };
  }
  const base = payload.base === undefined ? "USD" : payload.base;
  if (typeof base !== "string" || !CODE_RE.test(base)) {
    return { error: fail("frankfurter", "INVALID_REQUEST", "base must be a 3-letter currency code.", 400) };
  }
  let symbols = payload.symbols;
  if (symbols !== undefined) {
    if (!Array.isArray(symbols) || symbols.length < 1 || symbols.length > 42 ||
        symbols.some((s) => typeof s !== "string" || !CODE_RE.test(s))) {
      return { error: fail("frankfurter", "INVALID_REQUEST", "symbols must be an array of 1 to 42 currency codes.", 400) };
    }
    symbols = [...new Set(symbols)];
  }
  return { base, symbols };
}

export async function handleFxRates(payload, deps = {}) {
  const v = validateFx(payload);
  if (v.error) return v.error;
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  const now = deps.now ?? Date.now();

  if (!FX_SET.has(v.base)) {
    return envelope(true, "frankfurter", {
      state: "NO_DATA", base: v.base, rates: {}, date: null,
      unsupported: [v.base], source: "frankfurter", reference: "ECB daily reference",
      keyed: false, cached: false,
      note: "Base currency is outside the ECB reference set; no rate is approximated.",
    }, null, 200);
  }

  const requested = v.symbols ?? FX_SUPPORTED.filter((c) => c !== v.base);
  const supported = requested.filter((c) => FX_SET.has(c) && c !== v.base);
  const unsupported = requested.filter((c) => !FX_SET.has(c));

  if (supported.length === 0) {
    return envelope(true, "frankfurter", {
      state: "NO_DATA", base: v.base, rates: {}, date: null,
      unsupported, source: "frankfurter", reference: "ECB daily reference",
      keyed: false, cached: false,
      note: "Requested currencies are outside the ECB reference set; no rate is approximated.",
    }, null, 200);
  }

  const cacheKey = v.base + ":" + supported.join(",");
  const hit = fxCache.get(cacheKey);
  if (hit && now - hit.at < FX_CACHE_MS) {
    return envelope(true, "frankfurter", { ...hit.data, unsupported, cached: true }, null, 200);
  }

  const url = new URL("https://api.frankfurter.dev/v1/latest");
  url.searchParams.set("base", v.base);
  url.searchParams.set("symbols", supported.join(","));
  let res;
  try {
    res = await fetchImpl(url.toString(), {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch {
    return fail("frankfurter", "UPSTREAM_ERROR", "Frankfurter could not be reached.", 502);
  }
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  if (res.status === 429) {
    return fail("frankfurter", "RATE_LIMITED", "Frankfurter rate limit reached; serve the cached reference rate.", 429);
  }
  if (!res.ok || !data || typeof data !== "object" || !isPlainObject(data.rates)) {
    return fail("frankfurter", "UPSTREAM_ERROR", "Frankfurter returned an unexpected error.", 502);
  }
  const rates = {};
  for (const code of supported) {
    const r = data.rates[code];
    if (typeof r === "number" && Number.isFinite(r) && r > 0) rates[code] = r;
  }
  if (Object.keys(rates).length === 0) {
    return fail("frankfurter", "UPSTREAM_ERROR", "Frankfurter returned no usable rates.", 502);
  }
  const out = {
    state: "REFERENCE",
    base: v.base,
    rates,
    date: typeof data.date === "string" ? data.date : null,
    unsupported,
    source: "frankfurter",
    reference: "ECB daily reference",
    keyed: false,
    cached: false,
    note: "Daily ECB reference rate, not a tradable quote; no bid/ask.",
  };
  fxCache.set(cacheKey, { at: now, data: out });
  return envelope(true, "frankfurter", out, null, 200);
}

/* ---------------- On-chain native balance (read-only) ---------------- */

const ADDRESS_RE = /^0x[0-9a-fA-F]{40}$/;
const NETWORKS = {
  ethereum: { chainId: 1, alchemyHost: "eth-mainnet.g.alchemy.com", native: "ETH",
    publicRpc: [["ethereum-rpc.publicnode.com", "https://ethereum-rpc.publicnode.com"]] },
  base: { chainId: 8453, alchemyHost: "base-mainnet.g.alchemy.com", native: "ETH",
    publicRpc: [["mainnet.base.org", "https://mainnet.base.org"],
                ["base-rpc.publicnode.com", "https://base-rpc.publicnode.com"]] },
};

/* Failure category for logs: status class only — never the
 * upstream body, URL (Alchemy's carries the key), or key. */
function categoryOf(err, res) {
  if (res && typeof res.status === "number") return "http-" + Math.floor(res.status / 100) + "xx";
  if (err && err.category) return err.category;
  return "network";
}
function unusable(res) {
  const e = new Error("unusable");
  e.category = res ? categoryOf(null, res) : "unusable-body";
  // Carry the status class so a 429 can HARD STOP the fallback
  // chain instead of rotating sources (Lane A 2026-12-26).
  e.status = res && typeof res.status === "number" ? res.status : null;
  try { e.retryAfter = res && res.headers && res.headers.get ? res.headers.get("retry-after") : null; }
  catch { e.retryAfter = null; }
  return e;
}
const balanceCache = new Map();
const BALANCE_CACHE_MS = 60 * 1000;

function weiToEther(wei) {
  const s = wei.toString().padStart(19, "0");
  const whole = s.slice(0, -18);
  const frac = s.slice(-18).replace(/0+$/, "");
  return frac ? whole + "." + frac : whole;
}

async function alchemyBalance(network, address, apiKey, fetchImpl) {
  const url = "https://" + NETWORKS[network].alchemyHost + "/v2/" + apiKey;
  const res = await fetchImpl(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_getBalance", params: [address, "latest"] }),
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  if (!res.ok || !data || typeof data.result !== "string" || !/^0x[0-9a-fA-F]+$/.test(data.result)) {
    throw unusable(res);
  }
  return BigInt(data.result);
}

/* Keyless public JSON-RPC eth_getBalance — same read-only
 * method, no account, no key, no signing path. */
async function publicRpcBalance(url, address, fetchImpl) {
  const res = await fetchImpl(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_getBalance", params: [address, "latest"] }),
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  if (!res.ok || !data || typeof data.result !== "string" || !/^0x[0-9a-fA-F]+$/.test(data.result)) {
    throw unusable(res);
  }
  return BigInt(data.result);
}

async function etherscanBalance(network, address, apiKey, fetchImpl) {
  const url = new URL("https://api.etherscan.io/v2/api");
  url.searchParams.set("chainid", String(NETWORKS[network].chainId));
  url.searchParams.set("module", "account");
  url.searchParams.set("action", "balance");
  url.searchParams.set("address", address);
  url.searchParams.set("tag", "latest");
  url.searchParams.set("apikey", apiKey);
  const res = await fetchImpl(url.toString(), {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  if (!res.ok || !data || data.status !== "1" || typeof data.result !== "string" || !/^[0-9]+$/.test(data.result)) {
    // Etherscan also reports rate limits in-body on HTTP 200.
    const bodyText = data && (typeof data.message === "string" ? data.message
      : typeof data.result === "string" ? data.result : "");
    if (res.ok && /rate limit/i.test(bodyText)) {
      const e = unusable(res); e.status = 429; e.category = "http-429"; throw e;
    }
    throw unusable(res);
  }
  return BigInt(data.result);
}

export async function handleNativeBalance(payload, keys, deps = {}) {
  if (!isPlainObject(payload)) {
    return fail("onchain", "INVALID_REQUEST", "onchain.nativeBalance payload must be an object.", 400);
  }
  const bad = unknownKey(payload, new Set(["address", "network"]));
  if (bad) {
    return fail("onchain", "INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for onchain.nativeBalance.", 400);
  }
  const address = payload.address;
  const network = payload.network === undefined ? "base" : payload.network;
  if (typeof address !== "string" || !ADDRESS_RE.test(address)) {
    return fail("onchain", "INVALID_REQUEST", "address must be a public 0x address (40 hex characters). Never send a private key or seed phrase.", 400);
  }
  if (!Object.prototype.hasOwnProperty.call(NETWORKS, network)) {
    return fail("onchain", "INVALID_REQUEST", "network must be \"ethereum\" or \"base\".", 400);
  }
  const alchemyKey = keys && keys.alchemy ? keys.alchemy : null;
  const etherscanKey = keys && keys.etherscan ? keys.etherscan : null;
  /* No key is no longer fatal: the keyless public RPC legs
   * below still serve the same read-only balance, labelled
   * by their actual host with keyed:false. */
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  const now = deps.now ?? Date.now();
  const cacheKey = network + ":" + address.toLowerCase();
  const hit = balanceCache.get(cacheKey);
  if (hit && now - hit.at < BALANCE_CACHE_MS) {
    return envelope(true, "onchain", { ...hit.data, cached: true }, null, 200);
  }

  const attempts = [];
  if (alchemyKey) attempts.push(["alchemy", true, () => alchemyBalance(network, address, alchemyKey, fetchImpl)]);
  if (etherscanKey) attempts.push(["etherscan", true, () => etherscanBalance(network, address, etherscanKey, fetchImpl)]);
  for (const [host, url] of NETWORKS[network].publicRpc) {
    attempts.push([host, false, () => publicRpcBalance(url, address, fetchImpl)]);
  }
  const log = deps.logger ?? ((line) => console.log(line));

  for (const [source, keyed, run] of attempts) {
    try {
      const wei = await run();
      const out = {
        state: "KNOWN",
        network,
        chainId: NETWORKS[network].chainId,
        address,
        native: NETWORKS[network].native,
        wei: wei.toString(),
        ether: weiToEther(wei),
        source,
        keyed,
        readOnly: true,
        cached: false,
      };
      balanceCache.set(cacheKey, { at: now, data: out });
      return envelope(true, "onchain", out, null, 200);
    } catch (err) {
      try { log("onchain.nativeBalance source=" + source + " status=" + categoryOf(err)); } catch { /* logging yields */ }
      /* 429 HARD STOP (Lane A 2026-12-26): never rotate to the
       * next source after a rate limit. Other failures fall
       * through. Log status category only — never URL/body/key. */
      if (err && err.status === 429) {
        return fail("onchain", "RATE_LIMITED",
          source + " rate limit reached (429) — hard stop, no fallback rotation in this request. UNKNOWN, never zero.",
          429, err.retryAfter ? { retryAfter: err.retryAfter, hardStop: true } : { hardStop: true });
      }
    }
  }
  return fail("onchain", "UPSTREAM_ERROR", "On-chain balance could not be read from Alchemy, Etherscan, or the public RPC fallback.", 502);
}
