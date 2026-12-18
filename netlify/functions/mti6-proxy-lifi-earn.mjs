// MTI6 LI.FI Earn vaults READ-ONLY seam (2026-12-18, lane 6/12).
// Mounts the lane05 defi-yield draft's Earn leg only (Morpho/DefiLlama
// stay staged, not mounted here). Data call needs NO wallet:
// GET https://earn.li.fi/v1/vaults?sortBy=tvl&limit=N with server-side
// x-lifi-api-key (MTI6_LIFI_API_KEY, name/presence only, value never
// logged/echoed). Docs: 50 req/min/key, APY/TVL refresh ~15m.
// Composer/deposit/swap/approval paths are PARKED and never called;
// wallet/recipient/fee/execution inputs are refused, execution fields
// in upstream rows are never copied out. Execution DISABLED,
// canExecuteTransaction=false, wallets watch-only.
// Truth: state LIVE only when >=1 vault row validates (finite TVL and
// finite total APY as reported); empty -> NO_DATA, malformed ->
// UPSTREAM_ERROR, no key -> NOT_CONFIGURED (NOT_CONNECTED), 401/403 ->
// AUTH_REJECTED, 429 -> RATE_LIMITED hard stop, no retry in-request.
// APY/APR = source-reported variable observation, never earnings.

import { envelope, fail, isPlainObject, unknownKey, isIntInRange, isFiniteNumber, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

export const LIFI_EARN_EARNINGS_NOTE =
  "APY/APR is a source-reported, variable observation at a moment in time. " +
  "It is not a promise, guarantee, or prediction of earnings. Connectivity " +
  "does not generate income. Contract, liquidity, depeg, oracle, bridge and " +
  "liquidation risks apply; principal can be lost.";

const BANNED = ["toAddress", "recipient", "receiver", "taker", "payer", "user",
  "fromAddress", "wallet", "address", "privateKey", "seed", "mnemonic",
  "signature", "transactionRequest", "steps", "approve", "deposit",
  "withdraw", "borrow", "repay", "swap", "execute", "fee", "referrer",
  "referralAccount", "integrator"];
const ALLOWED = new Set(["chainId", "asset", "minTvlUsd", "limit"]);

function num(v) {
  return isFiniteNumber(v) ? v : null;
}
function str(v) {
  return typeof v === "string" && v.trim() ? v.trim().slice(0, 120) : null;
}

export function lifiEarnRiskLabels(row) {
  const r = ["CONTRACT_RISK", "VARIABLE_RATE", "NOT_GUARANTEED"];
  if (row.tvlUsd !== null && row.tvlUsd < 1_000_000) r.push("LOW_LIQUIDITY");
  if (/usd|dai|stable/i.test(String(row.symbol || ""))) r.push("DEPEG_RISK");
  if (row.apyReward !== null && row.apyReward > 0) r.push("REWARD_TOKEN_RISK");
  return r;
}

/** Map one upstream vault row to the read-only observation shape.
 *  Only named scalar fields are copied; isTransactional and any
 *  execution/transaction fields are dropped by construction. */
export function mapLifiEarnVault(v) {
  if (!isPlainObject(v)) return null;
  const analytics = isPlainObject(v.analytics) ? v.analytics : {};
  const apy = isPlainObject(analytics.apy) ? analytics.apy : {};
  const tvl = isPlainObject(analytics.tvl) ? analytics.tvl : {};
  const row = {
    chainId: isIntInRange(v.chainId, 1, 999999999) ? v.chainId : null,
    // Vault contract address is public protocol identity, not a wallet.
    vaultAddress: typeof v.address === "string" && /^0x[0-9a-fA-F]{40}$/.test(v.address) ? v.address : null,
    protocol: str(v.protocol),
    symbol: str(v.symbol) || str(v.name),
    apyTotal: num(apy.total),
    apyBase: num(apy.base),
    apyReward: num(apy.reward),
    apy7d: num(analytics.apy7d),
    tvlUsd: num(tvl.usd),
  };
  row.risk = lifiEarnRiskLabels(row);
  return row;
}

/** lifi.earnVaults — one bounded vault-discovery read, no wallet. */
export async function handleLifiEarnVaults(payload, apiKey, fetchImpl) {
  if (!isPlainObject(payload))
    return fail("INVALID_REQUEST", "lifi.earnVaults payload must be an object.", 400, "lifi-earn");
  for (const b of BANNED)
    if (Object.prototype.hasOwnProperty.call(payload, b))
      return fail("READ_ONLY", "lifi.earnVaults is read-only vault data: \"" + b + "\" is refused. No wallet, recipient, fee or execution input is accepted; execution is DISABLED.", 400, "lifi-earn");
  const bad = unknownKey(payload, ALLOWED);
  if (bad)
    return fail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for lifi.earnVaults.", 400, "lifi-earn");
  const limit = payload.limit === undefined ? 5 : payload.limit;
  if (!isIntInRange(limit, 1, 20))
    return fail("INVALID_REQUEST", "limit must be an integer 1-20.", 400, "lifi-earn");
  if (payload.chainId !== undefined && !isIntInRange(payload.chainId, 1, 999999999))
    return fail("INVALID_REQUEST", "chainId must be a positive integer.", 400, "lifi-earn");
  if (payload.asset !== undefined && (typeof payload.asset !== "string" || !/^[A-Za-z0-9]{2,12}$/.test(payload.asset)))
    return fail("INVALID_REQUEST", "asset must be a short symbol.", 400, "lifi-earn");
  if (payload.minTvlUsd !== undefined && (!isFiniteNumber(payload.minTvlUsd) || payload.minTvlUsd < 0))
    return fail("INVALID_REQUEST", "minTvlUsd must be a finite number >= 0.", 400, "lifi-earn");
  if (!apiKey)
    return fail("NOT_CONFIGURED", "MTI6_LIFI_API_KEY is not set server-side. Truth: NOT_CONNECTED; no vault data invented.", 503, "lifi-earn");

  const q = new URLSearchParams({ sortBy: "tvl", limit: String(limit) });
  if (payload.chainId !== undefined) q.set("chainId", String(payload.chainId));
  if (payload.asset !== undefined) q.set("asset", payload.asset.toUpperCase());
  if (payload.minTvlUsd !== undefined) q.set("minTvlUsd", String(payload.minTvlUsd));

  const doFetch = typeof fetchImpl === "function" ? fetchImpl : fetch;
  const started = Date.now();
  let res;
  try {
    res = await doFetch("https://earn.li.fi/v1/vaults?" + q.toString(), {
      method: "GET",
      headers: { Accept: "application/json", "x-lifi-api-key": apiKey },
      signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) : undefined,
    });
  } catch {
    return fail("UPSTREAM_ERROR", "LI.FI Earn unreachable; no data invented. Truth: UNMEASURED.", 502, "lifi-earn");
  }
  const latencyMs = Date.now() - started;
  if (res.status === 429)
    return fail("RATE_LIMITED", "LI.FI Earn 429 — hard stop, no retry in this request.", 429, "lifi-earn");
  if (res.status === 401 || res.status === 403)
    return fail("AUTH_REJECTED", "LI.FI Earn refused the server key/scope (HTTP " + res.status + "); key validity for Earn read is NOT proven. No data invented.", 502, "lifi-earn");
  if (!res.ok)
    return fail("UPSTREAM_ERROR", "LI.FI Earn HTTP " + res.status + "; no data invented. Truth: UNMEASURED.", 502, "lifi-earn");
  let body;
  try { body = await res.json(); }
  catch { return fail("UPSTREAM_ERROR", "LI.FI Earn returned non-JSON; no data invented.", 502, "lifi-earn"); }

  const rows = Array.isArray(body && body.data) ? body.data
    : Array.isArray(body && body.vaults) ? body.vaults : null;
  if (rows === null)
    return fail("UPSTREAM_ERROR", "LI.FI Earn response had no vault list; shape unvalidated, not LIVE.", 502, "lifi-earn");
  const vaults = rows.slice(0, limit).map(mapLifiEarnVault).filter(Boolean);
  const validated = vaults.filter((v) => v.tvlUsd !== null && v.apyTotal !== null);
  const observedAt = new Date().toISOString();
  if (validated.length === 0)
    return envelope(true, "lifi-earn", {
      state: "NO_DATA", readOnly: true, execution: "DISABLED", canExecuteTransaction: false,
      vaults, validatedCount: 0, observedAt, latencyMs,
      providerCadence: "15m (docs)", earningsNote: LIFI_EARN_EARNINGS_NOTE,
      note: "LI.FI Earn answered but no vault row validated (finite TVL + total APY); not labelled LIVE, no yield invented.",
    }, null, 200);
  return envelope(true, "lifi-earn", {
    state: "LIVE", readOnly: true, execution: "DISABLED", canExecuteTransaction: false,
    vaults, validatedCount: validated.length, observedAt, latencyMs,
    providerCadence: "15m (docs)", freshness: "FRESH_AT_READ",
    sortBy: "tvl", earningsNote: LIFI_EARN_EARNINGS_NOTE,
    note: "LI.FI Earn vault APY/TVL as reported at observedAt (variable, ~15m provider refresh). Read-only discovery, no wallet used, nothing can be deposited/signed/sent from this. LI.FI quote remains separately unproven.",
  }, null, 200);
}
