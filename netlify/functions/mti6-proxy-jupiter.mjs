// MTI6 proxy — Jupiter (Solana) keyless QUOTE ONLY.
//
// Jupiter Swap V2 GET /swap/v2/order without `taker` returns a
// quote with transaction=null (developers.jup.ag, checked
// 2026-12-12). MTI6 hardens that by construction:
//   - `taker`, `receiver`, `payer` and every other unknown
//     parameter are REFUSED at intake — no wallet address is
//     ever sent upstream, so no transaction can be assembled.
//   - The upstream response is normalized field-by-field;
//     `transaction`, `requestId` and `quoteId` are never
//     returned (requestId/quoteId exist to call /execute).
//   - /execute and /build are never called. There is no
//     signing, broadcasting, or execution path in this module.
// Keyless tier is 0.5 RPS (api.jup.ag, no sign-up): identical
// quotes cache 10s and upstream calls space >=2s apart.
// An optional free key (MTI6_JUPITER_API_KEY, 1 RPS) is a later
// owner step; this module reads no key and sends no auth header.
import { envelope, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

function fail(code, message, status) {
  return envelope(false, "jupiter", null, { code, message }, status);
}

/* Solana mint = base58 public key, 32-44 chars. */
const MINT_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const AMOUNT_RE = /^[0-9]{1,20}$/;
const DIGITS_RE = /^[0-9]+$/;

const quoteCache = new Map(); // key -> { at, data }
const QUOTE_CACHE_MS = 10 * 1000;
const MIN_UPSTREAM_GAP_MS = 2000; // keyless 0.5 RPS
let lastUpstreamAt = 0;

function validateQuote(payload) {
  if (!isPlainObject(payload)) {
    return { error: fail("INVALID_REQUEST", "solana.jupiterQuote payload must be an object.", 400) };
  }
  /* Quote-only wall, named explicitly so the refusal teaches:
   * a taker/receiver/payer would let Jupiter assemble a
   * transaction. MTI6 quotes never carry a wallet. */
  for (const banned of ["taker", "receiver", "payer"]) {
    if (Object.prototype.hasOwnProperty.call(payload, banned)) {
      return { error: fail("QUOTE_ONLY", "solana.jupiterQuote is quote-only: \"" + banned + "\" is refused. MTI6 never sends a wallet to Jupiter, never receives a transaction, and never executes.", 400) };
    }
  }
  const bad = unknownKey(payload, new Set(["inputMint", "outputMint", "amount", "slippageBps"]));
  if (bad) {
    return { error: fail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for solana.jupiterQuote.", 400) };
  }
  const { inputMint, outputMint, amount } = payload;
  if (typeof inputMint !== "string" || !MINT_RE.test(inputMint)) {
    return { error: fail("INVALID_REQUEST", "inputMint must be a Solana mint address (base58, 32-44 characters).", 400) };
  }
  if (typeof outputMint !== "string" || !MINT_RE.test(outputMint)) {
    return { error: fail("INVALID_REQUEST", "outputMint must be a Solana mint address (base58, 32-44 characters).", 400) };
  }
  if (inputMint === outputMint) {
    return { error: fail("INVALID_REQUEST", "inputMint and outputMint must differ.", 400) };
  }
  if (typeof amount !== "string" || !AMOUNT_RE.test(amount) || BigInt(amount) <= 0n) {
    return { error: fail("INVALID_REQUEST", "amount must be a positive integer string in the input token's smallest unit.", 400) };
  }
  let slippageBps = 50;
  if (payload.slippageBps !== undefined) {
    if (!Number.isInteger(payload.slippageBps) || payload.slippageBps < 0 || payload.slippageBps > 10000) {
      return { error: fail("INVALID_REQUEST", "slippageBps must be an integer 0-10000.", 400) };
    }
    slippageBps = payload.slippageBps;
  }
  return { inputMint, outputMint, amount, slippageBps };
}

function numOrNull(v) {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}
function strOrNull(v) {
  return typeof v === "string" && v.length > 0 && v.length <= 64 ? v : null;
}

export async function handleJupiterQuote(payload, deps = {}) {
  const v = validateQuote(payload);
  if (v.error) return v.error;
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  const now = deps.now ?? Date.now();
  const sleep = deps.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));

  const cacheKey = [v.inputMint, v.outputMint, v.amount, v.slippageBps].join(":");
  const hit = quoteCache.get(cacheKey);
  if (hit && now - hit.at < QUOTE_CACHE_MS) {
    return envelope(true, "jupiter", { ...hit.data, cached: true }, null, 200);
  }

  /* Respect the keyless 0.5 RPS ceiling by spacing, not by
   * failing: wait out the gap (bounded by the gap itself). */
  const wait = lastUpstreamAt + MIN_UPSTREAM_GAP_MS - now;
  if (wait > 0) await sleep(Math.min(wait, MIN_UPSTREAM_GAP_MS));
  lastUpstreamAt = deps.now ?? Date.now();

  const url = new URL("https://api.jup.ag/swap/v2/order");
  url.searchParams.set("inputMint", v.inputMint);
  url.searchParams.set("outputMint", v.outputMint);
  url.searchParams.set("amount", v.amount);
  url.searchParams.set("slippageBps", String(v.slippageBps));
  /* Deliberately NO taker/receiver/payer — quote only. */

  let res;
  try {
    res = await fetchImpl(url.toString(), {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch {
    return fail("UPSTREAM_ERROR", "Jupiter could not be reached.", 502);
  }
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  if (res.status === 429) {
    return fail("RATE_LIMITED", "Jupiter keyless rate limit reached (0.5 RPS); retry shortly or add the optional free key later.", 429);
  }
  if (!res.ok || !data || typeof data !== "object") {
    return fail("UPSTREAM_ERROR", "Jupiter returned an unexpected error; no quote is invented.", 502);
  }
  const outAmount = typeof data.outAmount === "string" && DIGITS_RE.test(data.outAmount) ? data.outAmount : null;
  if (!outAmount || BigInt(outAmount) <= 0n) {
    return envelope(true, "jupiter", {
      state: "NO_DATA",
      quoteOnly: true,
      execution: "DISABLED",
      inputMint: v.inputMint,
      outputMint: v.outputMint,
      inAmount: v.amount,
      outAmount: null,
      source: "jupiter",
      keyed: false,
      cached: false,
      note: "Jupiter returned no usable route for this pair/amount; no quote is invented.",
    }, null, 200);
  }
  const threshold = typeof data.otherAmountThreshold === "string" && DIGITS_RE.test(data.otherAmountThreshold)
    ? data.otherAmountThreshold : null;
  const out = {
    state: "QUOTE",
    quoteOnly: true,
    execution: "DISABLED",
    inputMint: v.inputMint,
    outputMint: v.outputMint,
    inAmount: typeof data.inAmount === "string" && DIGITS_RE.test(data.inAmount) ? data.inAmount : v.amount,
    outAmount,
    otherAmountThreshold: threshold,
    slippageBps: numOrNull(data.slippageBps) ?? v.slippageBps,
    priceImpact: numOrNull(data.priceImpact),
    inUsdValue: numOrNull(data.inUsdValue),
    outUsdValue: numOrNull(data.outUsdValue),
    feeBps: numOrNull(data.feeBps),
    router: strOrNull(data.router),
    mode: strOrNull(data.mode),
    routeHops: Array.isArray(data.routePlan) ? data.routePlan.length : null,
    source: "jupiter",
    keyed: false,
    cached: false,
    note: "Keyless Jupiter quote only — no taker was sent, no transaction exists, nothing can execute from this. A quote is an observation, never a trade.",
  };
  /* transaction / requestId / quoteId are intentionally absent:
   * they exist only to sign and /execute, which MTI6 never does. */
  quoteCache.set(cacheKey, { at: deps.now ?? Date.now(), data: out });
  return envelope(true, "jupiter", out, null, 200);
}
