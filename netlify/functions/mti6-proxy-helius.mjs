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

/* One JSON-RPC read. Throws { code } on any failure; the
 * upstream body and the key-bearing URL never surface. */
async function rpc(apiKey, method, params, fetchImpl) {
  const url = "https://mainnet.helius-rpc.com/?api-key=" + encodeURIComponent(apiKey);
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
  return fail("UPSTREAM_ERROR", what + " could not be read from Helius; no value is invented.", 502);
}

function notConfigured() {
  return fail("NOT_CONFIGURED", "No Helius key is configured on the server (Netlify MTI6_HELIUS_API_KEY).", 401);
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
  if (!apiKey) return notConfigured();
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  const now = deps.now ?? Date.now();
  const cacheKey = "balance:" + v.address;
  const hit = cache.get(cacheKey);
  if (hit && now - hit.at < BALANCE_CACHE_MS) {
    return envelope(true, "helius", { ...hit.data, cached: true }, null, 200);
  }
  let result;
  try {
    result = await rpc(apiKey, "getBalance", [v.address, { commitment: "finalized" }], fetchImpl);
  } catch (err) {
    return rpcFail(err, "Solana balance");
  }
  const value = result && typeof result === "object" ? result.value : null;
  if (!Number.isInteger(value) || value < 0) {
    return fail("UPSTREAM_ERROR", "Helius returned an unusable balance; no value is invented.", 502);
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
    source: "helius",
    readOnly: true,
    execution: "DISABLED",
    keyed: true,
    cached: false,
    note: "Public-address SOL balance read via Helius RPC (finalized). Observation only — no signing or broadcasting exists.",
  };
  cache.set(cacheKey, { at: now, data: out });
  return envelope(true, "helius", out, null, 200);
}

export async function handleSolanaTokenAccounts(payload, apiKey, deps = {}) {
  const v = validateAddressPayload(payload, "solana.tokenAccounts");
  if (v.error) return v.error;
  if (!apiKey) return notConfigured();
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  const now = deps.now ?? Date.now();
  const cacheKey = "tokens:" + v.address;
  const hit = cache.get(cacheKey);
  if (hit && now - hit.at < BALANCE_CACHE_MS) {
    return envelope(true, "helius", { ...hit.data, cached: true }, null, 200);
  }
  let result;
  try {
    result = await rpc(apiKey, "getTokenAccountsByOwner", [
      v.address,
      { programId: TOKEN_PROGRAM_ID },
      { encoding: "jsonParsed", commitment: "finalized" },
    ], fetchImpl);
  } catch (err) {
    return rpcFail(err, "Solana token accounts");
  }
  const list = result && typeof result === "object" && Array.isArray(result.value) ? result.value : null;
  if (!list) {
    return fail("UPSTREAM_ERROR", "Helius returned unusable token accounts; no holdings are invented.", 502);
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
    source: "helius",
    readOnly: true,
    execution: "DISABLED",
    keyed: true,
    cached: false,
    note: "SPL token accounts (classic Token program) for a public address via Helius RPC. Mint identity is the raw mint address only — no name, price, or value is claimed.",
  };
  cache.set(cacheKey, { at: now, data: out });
  return envelope(true, "helius", out, null, 200);
}

export async function handleSolanaNetworkStatus(payload, apiKey, deps = {}) {
  const v = validateEmptyPayload(payload, "solana.networkStatus");
  if (v.error) return v.error;
  if (!apiKey) return notConfigured();
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  const now = deps.now ?? Date.now();
  const hit = cache.get("network");
  if (hit && now - hit.at < NETWORK_CACHE_MS) {
    return envelope(true, "helius", { ...hit.data, cached: true }, null, 200);
  }
  /* Slot is the load-bearing read; health/epoch are reported
   * only when actually measured — unmeasured reads null,
   * never a guessed "ok". */
  const [slotR, healthR, epochR] = await Promise.allSettled([
    rpc(apiKey, "getSlot", [{ commitment: "finalized" }], fetchImpl),
    rpc(apiKey, "getHealth", [], fetchImpl),
    rpc(apiKey, "getEpochInfo", [{ commitment: "finalized" }], fetchImpl),
  ]);
  if (slotR.status !== "fulfilled" || !Number.isInteger(slotR.value) || slotR.value < 0) {
    return rpcFail(slotR.status === "rejected" ? slotR.reason : null, "Solana network status");
  }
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
    source: "helius",
    readOnly: true,
    execution: "DISABLED",
    keyed: true,
    cached: false,
    note: "Solana mainnet slot/health/epoch read via Helius RPC. A null field was not measured on this read — it is never guessed.",
  };
  cache.set("network", { at: now, data: out });
  return envelope(true, "helius", out, null, 200);
}
