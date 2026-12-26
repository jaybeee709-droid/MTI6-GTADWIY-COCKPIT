// MTI6 proxy — Helius (Solana) READ-ONLY observation.
//
// Helius mainnet RPC (mainnet.helius-rpc.com, api-key query
// param; helius.dev/docs checked 2026-12-12). Free plan:
// 1M credits/month, 10 req/s RPC; standard RPC call = 1
// credit. The key (MTI6_HELIUS_API_KEY, Netlify secret in
// Production / Deploy Previews / Branch deploys / Preview
// Server contexts, Local empty) arrives as a parameter from
// the entry file, travels only server-to-server in the
// upstream URL, and is never logged, echoed, or returned.
// Outage-proofing (2026-12-12): when Helius is unconfigured or
// fails, the SAME allowlisted read methods fall back to the
// Solana public RPC (api.mainnet-beta.solana.com, keyless,
// rate-limited). The serving source is labelled honestly
// (helius | solana-public-rpc) with keyed true/false; banned
// secret/execution keys are refused before either upstream.
//
// Read-only by construction: the only upstream JSON-RPC
// methods this module can name are getBalance,
// getTokenAccountsByOwner, getHealth, getSlot and
// getEpochInfo. There is no sendTransaction,
// simulateTransaction, signing, broadcasting, or
// private-key/seed path — secret-shaped payload keys are
// refused at intake. Upstream bodies are normalized
// field-by-field, never returned raw. A balance is an
// observation of a PUBLIC address, never custody.
import { envelope, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

function fail(code, message, status) {
  return envelope(false, "helius", null, { code, message }, status);
}

/* Solana public key = base58, 32-44 chars. */
const ADDRESS_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const TOKEN_PROGRAM_ID = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
const MAX_TOKEN_ACCOUNTS = 50;

const cache = new Map(); // key -> { at, data }
const BALANCE_CACHE_MS = 60 * 1000;
const NETWORK_CACHE_MS = 15 * 1000;

/* Secret/execution-shaped keys are refused by name so the
 * refusal teaches: MTI6 reads public Solana state only. */
const BANNED_KEYS = [
  "privateKey", "seedPhrase", "mnemonic", "secretKey",
  "signedTransaction", "transaction", "signature",
];

function validateAddressPayload(payload, action) {
  if (!isPlainObject(payload)) {
    return { error: fail("INVALID_REQUEST", action + " payload must be an object.", 400) };
  }
  for (const banned of BANNED_KEYS) {
    if (Object.prototype.hasOwnProperty.call(payload, banned)) {
      return { error: fail("READ_ONLY", action + " is read-only: \"" + banned + "\" is refused. MTI6 never accepts a private key or seed phrase, never signs, and never broadcasts.", 400) };
    }
  }
  const bad = unknownKey(payload, new Set(["address"]));
  if (bad) {
    return { error: fail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for " + action + ".", 400) };
  }
  const address = payload.address;
  if (typeof address !== "string" || !ADDRESS_RE.test(address)) {
    return { error: fail("INVALID_REQUEST", "address must be a public Solana address (base58, 32-44 characters). Never send a private key or seed phrase.", 400) };
  }
  return { address };
}

function validateEmptyPayload(payload, action) {
  if (!isPlainObject(payload)) {
    return { error: fail("INVALID_REQUEST", action + " payload must be an object.", 400) };
  }
  const bad = unknownKey(payload, new Set([]));
  if (bad) {
    return { error: fail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for " + action + ".", 400) };
  }
  return {};
}

const PUBLIC_RPC_URL = "https://api.mainnet-beta.solana.com";

/* One JSON-RPC read against one endpoint. Throws { code } on
 * any failure; the upstream body and the key-bearing URL
 * never surface. Only the five read methods below are named. */
async function rpc(url, method, params, fetchImpl) {
  let res;
  try {
    res = await fetchImpl(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch {
    throw { code: "UPSTREAM_ERROR" };
  }
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  if (res.status === 429) throw { code: "RATE_LIMITED" };
  if (res.status === 401) throw { code: "AUTH_REJECTED" };
  if (res.status === 403) throw { code: "ACCESS_DENIED" };
  if (!res.ok || !data || typeof data !== "object" || data.error || !("result" in data)) {
    throw { code: "UPSTREAM_ERROR" };
  }
  return data.result;
}

/* Helius first (when a key is configured), then the keyless
 * Solana public RPC with the identical method/params. If both
 * fail, the PRIMARY (Helius) error category is reported so an
 * auth/rate problem is never masked by the fallback. EXCEPTION
 * (Lane A 2026-12-26): a Helius 429 HARD STOPS — the public RPC
 * is never called as rotation after a rate limit. */
async function rpcChain(apiKey, method, params, fetchImpl) {
  if (!apiKey) {
    return { result: await rpc(PUBLIC_RPC_URL, method, params, fetchImpl), source: "solana-public-rpc", keyed: false };
  }
  try {
    const url = "https://mainnet.helius-rpc.com/?api-key=" + encodeURIComponent(apiKey);
    return { result: await rpc(url, method, params, fetchImpl), source: "helius", keyed: true };
  } catch (primaryErr) {
    if (primaryErr && primaryErr.code === "RATE_LIMITED") throw primaryErr;
    try {
      return { result: await rpc(PUBLIC_RPC_URL, method, params, fetchImpl), source: "solana-public-rpc", keyed: false };
    } catch {
      throw primaryErr;
    }
  }
}

function rpcFail(err, what) {
  if (err && err.code === "AUTH_REJECTED") {
    return fail("AUTH_REJECTED", "Helius rejected the configured server key (401). Re-copy the MTI6 key into Netlify MTI6_HELIUS_API_KEY; no value is invented.", 502);
  }
  if (err && err.code === "ACCESS_DENIED") {
    return fail("ACCESS_DENIED", "Helius refused access (403) — check the key access-control rules in the Helius dashboard; no value is invented.", 502);
  }
  if (err && err.code === "RATE_LIMITED") {
    return fail("RATE_LIMITED", "Helius free-plan rate limit reached (10 req/s); retry shortly. No value is invented.", 429);
  }
  return fail("UPSTREAM_ERROR", what + " could not be read from Helius or the Solana public RPC fallback; no value is invented.", 502);
}

function lamportsToSol(lamports) {
  const s = lamports.toString().padStart(10, "0");
  const whole = s.slice(0, -9);
  const frac = s.slice(-9).replace(/0+$/, "");
  return frac ? whole + "." + frac : whole;
}

export async function handleSolanaBalance(payload, apiKey, deps = {}) {
  const v = validateAddressPayload(payload, "solana.balance");
  if (v.error) return v.error;
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  const now = deps.now ?? Date.now();
  const cacheKey = "balance:" + v.address;
  const hit = cache.get(cacheKey);
  if (hit && now - hit.at < BALANCE_CACHE_MS) {
    return envelope(true, hit.data.source, { ...hit.data, cached: true }, null, 200);
  }
  let result, via;
  try {
    via = await rpcChain(apiKey, "getBalance", [v.address, { commitment: "finalized" }], fetchImpl);
    result = via.result;
  } catch (err) {
    return rpcFail(err, "Solana balance");
  }
  const value = result && typeof result === "object" ? result.value : null;
  if (!Number.isInteger(value) || value < 0) {
    return fail("UPSTREAM_ERROR", "Solana RPC returned an unusable balance; no value is invented.", 502);
  }
  const lamports = BigInt(value);
  const slot = result.context && Number.isInteger(result.context.slot) ? result.context.slot : null;
  const out = {
    state: "KNOWN",
    network: "solana-mainnet",
    address: v.address,
    native: "SOL",
    lamports: lamports.toString(),
    sol: lamportsToSol(lamports),
    slot,
    source: via.source,
    readOnly: true,
    execution: "DISABLED",
    keyed: via.keyed,
    cached: false,
    note: "Public-address SOL balance read via " + (via.keyed ? "Helius RPC" : "Solana public RPC fallback (keyless)") + " (finalized). Observation only — no signing or broadcasting exists.",
  };
  cache.set(cacheKey, { at: now, data: out });
  return envelope(true, via.source, out, null, 200);
}

export async function handleSolanaTokenAccounts(payload, apiKey, deps = {}) {
  const v = validateAddressPayload(payload, "solana.tokenAccounts");
  if (v.error) return v.error;
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  const now = deps.now ?? Date.now();
  const cacheKey = "tokens:" + v.address;
  const hit = cache.get(cacheKey);
  if (hit && now - hit.at < BALANCE_CACHE_MS) {
    return envelope(true, hit.data.source, { ...hit.data, cached: true }, null, 200);
  }
  let result, via;
  try {
    via = await rpcChain(apiKey, "getTokenAccountsByOwner", [
      v.address,
      { programId: TOKEN_PROGRAM_ID },
      { encoding: "jsonParsed", commitment: "finalized" },
    ], fetchImpl);
    result = via.result;
  } catch (err) {
    return rpcFail(err, "Solana token accounts");
  }
  const list = result && typeof result === "object" && Array.isArray(result.value) ? result.value : null;
  if (!list) {
    return fail("UPSTREAM_ERROR", "Solana RPC returned unusable token accounts; no holdings are invented.", 502);
  }
  const accounts = [];
  for (const entry of list) {
    const info = entry && entry.account && entry.account.data && entry.account.data.parsed
      ? entry.account.data.parsed.info : null;
    const tokenAmount = info ? info.tokenAmount : null;
    if (!info || typeof info.mint !== "string" || !ADDRESS_RE.test(info.mint) ||
        !tokenAmount || typeof tokenAmount.amount !== "string" ||
        !/^[0-9]+$/.test(tokenAmount.amount) ||
        !Number.isInteger(tokenAmount.decimals) || tokenAmount.decimals < 0 || tokenAmount.decimals > 18) {
      continue; /* unusable rows are dropped, never repaired by guessing */
    }
    if (BigInt(tokenAmount.amount) === 0n) continue;
    accounts.push({
      mint: info.mint,
      amount: tokenAmount.amount,
      decimals: tokenAmount.decimals,
      uiAmount: typeof tokenAmount.uiAmountString === "string" ? tokenAmount.uiAmountString : null,
    });
  }
  const slot = result.context && Number.isInteger(result.context.slot) ? result.context.slot : null;
  const out = {
    state: "KNOWN",
    network: "solana-mainnet",
    address: v.address,
    totalTokenAccounts: list.length,
    nonzeroAccounts: accounts.length,
    accounts: accounts.slice(0, MAX_TOKEN_ACCOUNTS),
    truncated: accounts.length > MAX_TOKEN_ACCOUNTS,
    slot,
    source: via.source,
    readOnly: true,
    execution: "DISABLED",
    keyed: via.keyed,
    cached: false,
    note: "SPL token accounts (classic Token program) for a public address via " + (via.keyed ? "Helius RPC" : "Solana public RPC fallback (keyless)") + ". Mint identity is the raw mint address only — no name, price, or value is claimed.",
  };
  cache.set(cacheKey, { at: now, data: out });
  return envelope(true, via.source, out, null, 200);
}

export async function handleSolanaNetworkStatus(payload, apiKey, deps = {}) {
  const v = validateEmptyPayload(payload, "solana.networkStatus");
  if (v.error) return v.error;
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  const now = deps.now ?? Date.now();
  const hit = cache.get("network");
  if (hit && now - hit.at < NETWORK_CACHE_MS) {
    return envelope(true, hit.data.source, { ...hit.data, cached: true }, null, 200);
  }
  /* Slot is the load-bearing read; health/epoch are reported
   * only when actually measured — unmeasured reads null,
   * never a guessed "ok". The trio stays on ONE endpoint so
   * provenance is never mixed: Helius first, then the keyless
   * Solana public RPC with the same three read methods. */
  const trio = (url) => Promise.allSettled([
    rpc(url, "getSlot", [{ commitment: "finalized" }], fetchImpl),
    rpc(url, "getHealth", [], fetchImpl),
    rpc(url, "getEpochInfo", [{ commitment: "finalized" }], fetchImpl),
  ]);
  const slotOk = (t) => t[0].status === "fulfilled" && Number.isInteger(t[0].value) && t[0].value >= 0;
  let via = { source: "solana-public-rpc", keyed: false };
  let settled = null;
  let primaryErr = null;
  if (apiKey) {
    settled = await trio("https://mainnet.helius-rpc.com/?api-key=" + encodeURIComponent(apiKey));
    if (slotOk(settled)) via = { source: "helius", keyed: true };
    else primaryErr = settled[0].status === "rejected" ? settled[0].reason : null;
    // 429 anywhere in the Helius trio: HARD STOP, no public-RPC
    // rotation trio after a rate limit (Lane A 2026-12-26).
    const limited = settled.find((t) => t.status === "rejected" && t.reason && t.reason.code === "RATE_LIMITED");
    if (limited && !slotOk(settled)) return rpcFail(limited.reason, "Solana network status");
  }
  if (!slotOk(settled ?? [])) {
    const pub = await trio(PUBLIC_RPC_URL);
    if (slotOk(pub)) settled = pub;
    else return rpcFail(primaryErr ?? (pub[0].status === "rejected" ? pub[0].reason : null), "Solana network status");
  }
  const [slotR, healthR, epochR] = settled;
  const epochInfo = epochR.status === "fulfilled" && epochR.value && typeof epochR.value === "object"
    ? epochR.value : null;
  const intOrNull = (x) => (Number.isInteger(x) && x >= 0 ? x : null);
  const out = {
    state: "KNOWN",
    network: "solana-mainnet",
    slot: slotR.value,
    health: healthR.status === "fulfilled" && typeof healthR.value === "string" ? healthR.value : null,
    epoch: epochInfo ? intOrNull(epochInfo.epoch) : null,
    slotIndex: epochInfo ? intOrNull(epochInfo.slotIndex) : null,
    slotsInEpoch: epochInfo ? intOrNull(epochInfo.slotsInEpoch) : null,
    blockHeight: epochInfo ? intOrNull(epochInfo.blockHeight) : null,
    source: via.source,
    readOnly: true,
    execution: "DISABLED",
    keyed: via.keyed,
    cached: false,
    note: "Solana mainnet slot/health/epoch read via " + (via.keyed ? "Helius RPC" : "Solana public RPC fallback (keyless)") + ". A null field was not measured on this read — it is never guessed.",
  };
  cache.set("network", { at: now, data: out });
  return envelope(true, via.source, out, null, 200);
}
