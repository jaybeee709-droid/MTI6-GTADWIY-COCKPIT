// MTI6 gateway guard — WIRED IN OBSERVE MODE (2026-12-18, Daniel tap).
// Pure decision module: no env reads, no network, no secrets. The
// dispatcher clamps mode to off|observe until a separate Daniel tap
// authorizes ratecap/enforce, so this wiring denies nothing.
//
// Owner-safe invariants (tested):
//  1. mode "off"/"observe" never denies.
//  2. mode "enforce" with no owner verifier configured NEVER denies
//     all traffic (that would lock Daniel out — today's
//     requireControlPlaneAuth denies every token as
//     DENY_NOT_PROVISIONED). It degrades to "ratecap" and reports
//     ENFORCE_UNAVAILABLE_RATECAP so status stays truthful.
//  3. gateway.ping / appLock.status / appLock.verify are never
//     budget-blocked (appLock keeps its own failure throttle), so
//     Daniel can always reach the lock and diagnose.
//  4. A verified owner bypasses per-IP rate caps and may spend the
//     provider reserve, but never the provider hard budget.
//  5. Upstream 429 opens a per-provider circuit: no retries, callers
//     serve STALE/NO_DATA. Respect Retry-After when supplied.
// Honest limit: the default store is per-warm-instance memory, so
// global caps are best-effort until a durable store (Netlify Blobs,
// already used by server bots) is injected. Never label this a hard
// cap in UI/status until then.

export const GUARD_MODES = ["off", "observe", "ratecap", "enforce"];

// Tier per action. Unknown actions: dispatcher allowlist rejects them
// before the guard matters; guard treats unknown as keyed-read.
export const ACTION_TIERS = {
  "gateway.ping": "always", "appLock.status": "always", "appLock.verify": "always",
  "gateway.status": "status",
  "browser.fetch": "owner", "bots.tick": "owner", "acquisition.refresh": "owner",
  "groq.chat": "inference", "star.chat": "inference", "assemblyai.transcribe": "inference",
  "lifi.quote": "quote", "relay.quote": "quote", "solana.jupiterQuote": "quote",
  "alphavantage.quote": "keyed", "finnhub.quote": "keyed", "openweather.current": "keyed",
  "cmc.keyInfo": "keyed", "cmc.quotesLatest": "keyed", "cmc.listingsLatest": "keyed",
  "cmc.globalMetrics": "keyed", "crypto.simplePrice": "keyed", "crypto.coinMarkets": "keyed",
  "crypto.coin": "keyed", "crypto.marketChart": "keyed", "crypto.search": "keyed",
  "market.prices": "keyed", "geo.geocode": "keyed", "dexpaprika.token": "keyed",
  "openaq.locations": "keyed", "coinbase.viewOnly": "keyed", "serpapi.search": "keyed", "nasa.firmsArea": "keyed",
  "transit.stopsNear": "keyed", "transit.departures": "keyed",
  "streams.twitch": "keyed", "cameras.windy": "keyed", "osm.geocode": "keyed",
  "osm.reverse": "keyed", "github.repoIntel": "keyed",
  "onchain.nativeBalance": "keyed", "solana.balance": "keyed",
  "solana.tokenAccounts": "keyed", "solana.networkStatus": "keyed",
  "rpc.federation": "keyed", "sovereign.prices": "keyed", "sovereign.route": "keyed",
  "sovereign.health": "keyless", "sovereign.permissions": "keyless",
  "sovereign.cache": "keyless", "acquisition.priority": "keyless",
  "acquisition.vault": "keyless", "acquisition.harvesters": "keyless",
  "acquisition.archive": "keyless", "acquisition.policy": "keyless",
  "acquisition.cache": "keyless", "bots.serverStatus": "keyless",
  "bots.serverRuns": "keyless", "star.providers": "keyless",
  "arrowspace.search": "keyless", "fx.rates": "keyless",
  "flights.nearby": "keyless", "disasters.gdacs": "keyless",
  "cameras.nyc": "keyless", "cameras.california": "keyless",
  "cameras.maryland": "keyless", "cameras.louisiana": "keyless",
  "cameras.utah": "keyless", "dns.lookup": "keyless",
};
// Everything else allowlisted (flights/cameras/fx/dns/disasters) = keyless.

// Provider budget: internal cap BELOW provider allowance; reserve is
// owner-only headroom. providerCap null = UNMEASURED, internal cap is
// a chosen guardrail, never presented as the provider's limit.
export const PROVIDER_BUDGETS = {
  alphavantage: { perDay: 20, reservePerDay: 5, perIpPerDay: 5, perMinute: 2, providerCap: "25/day" },
  groq:         { perDay: 100, reservePerDay: 20, perIpPerDay: 20, perMinute: 5, providerCap: null },
  star:         { perDay: 100, reservePerDay: 20, perIpPerDay: 20, perMinute: 5, providerCap: null },
  coinmarketcap:{ perDay: 300, reservePerDay: 50, perIpPerDay: 30, perMinute: 10, providerCap: "15000 credits/mo" },
  coingecko:    { perDay: 200, reservePerDay: 40, perIpPerDay: 40, perMinute: 20, providerCap: "10000 credits/mo, ruled internal 8000/mo" },
  finnhub:      { perDay: 200, reservePerDay: 40, perIpPerDay: 40, perMinute: 10, providerCap: null },
  openweather:  { perDay: 200, reservePerDay: 40, perIpPerDay: 40, perMinute: 10, providerCap: null },
  dexpaprika:   { perDay: 500, reservePerDay: 50, perIpPerDay: 60, perMinute: 20, providerCap: "100k/30d, 30/min" },
  openaq:       { perDay: 500, reservePerDay: 50, perIpPerDay: 60, perMinute: 30, providerCap: "60/min, 2000/hr" },
  serpapi:      { perDay: 0, reservePerDay: 0, perIpPerDay: 0, perMinute: 0, providerCap: "250/mo — PARKED, budget 0 until Daniel ruling" },
  lifi:         { perDay: 100, reservePerDay: 20, perIpPerDay: 20, perMinute: 10, providerCap: null },
  relay:        { perDay: 100, reservePerDay: 20, perIpPerDay: 20, perMinute: 10, providerCap: null },
  jupiter:      { perDay: 300, reservePerDay: 50, perIpPerDay: 40, perMinute: 20, providerCap: "keyless 0.5 RPS" },
  geo:          { perDay: 300, reservePerDay: 50, perIpPerDay: 40, perMinute: 10, providerCap: null },
  osm:          { perDay: 1000, reservePerDay: 100, perIpPerDay: 60, perMinute: 30, providerCap: "1 req/s app-wide policy" },
  transitland:  { perDay: 500, reservePerDay: 50, perIpPerDay: 60, perMinute: 20, providerCap: null },
  nasaFirms:    { perDay: 200, reservePerDay: 40, perIpPerDay: 40, perMinute: 10, providerCap: null },
  twitch:       { perDay: 300, reservePerDay: 50, perIpPerDay: 40, perMinute: 10, providerCap: null },
  windy:        { perDay: 300, reservePerDay: 50, perIpPerDay: 40, perMinute: 10, providerCap: null },
  github:       { perDay: 300, reservePerDay: 50, perIpPerDay: 40, perMinute: 10, providerCap: null },
  onchain:      { perDay: 500, reservePerDay: 50, perIpPerDay: 60, perMinute: 20, providerCap: null },
  coinbase:     { perDay: 50, reservePerDay: 10, perIpPerDay: 10, perMinute: 5, providerCap: null },
  assemblyai:   { perDay: 16, reservePerDay: 4, perIpPerDay: 5, perMinute: 2, providerCap: "$50 free credit, no card; 5 parallel jobs" },
  solana:       { perDay: 500, reservePerDay: 50, perIpPerDay: 60, perMinute: 20, providerCap: null },
};

export const ACTION_PROVIDER = {
  "alphavantage.quote": "alphavantage", "groq.chat": "groq", "star.chat": "star",
  "cmc.keyInfo": "coinmarketcap", "cmc.quotesLatest": "coinmarketcap",
  "cmc.listingsLatest": "coinmarketcap", "cmc.globalMetrics": "coinmarketcap",
  "crypto.simplePrice": "coingecko", "crypto.coinMarkets": "coingecko",
  "crypto.coin": "coingecko", "crypto.marketChart": "coingecko",
  "crypto.search": "coingecko", "market.prices": "coingecko",
  "finnhub.quote": "finnhub", "openweather.current": "openweather",
  "dexpaprika.token": "dexpaprika", "openaq.locations": "openaq", "coinbase.viewOnly": "coinbase",
  "assemblyai.transcribe": "assemblyai",
  "serpapi.search": "serpapi", "lifi.quote": "lifi", "relay.quote": "relay",
  "solana.jupiterQuote": "jupiter", "geo.geocode": "geo",
  "osm.geocode": "osm", "osm.reverse": "osm",
  "transit.stopsNear": "transitland", "transit.departures": "transitland",
  "nasa.firmsArea": "nasaFirms", "streams.twitch": "twitch",
  "cameras.windy": "windy", "github.repoIntel": "github",
  "onchain.nativeBalance": "onchain", "solana.balance": "solana",
  "solana.tokenAccounts": "solana", "solana.networkStatus": "solana",
};

const TIER_PER_IP_PER_MINUTE = { status: 10, keyless: 60, keyed: 20, quote: 10, inference: 5, owner: 30 };
export const ALERT_THRESHOLDS = [0.5, 0.75, 0.9, 1.0];

export function createMemoryStore() {
  const counts = new Map(); const circuits = new Map(); const alerted = new Set();
  return {
    incr(key) { const v = (counts.get(key) || 0) + 1; counts.set(key, v); return v; },
    get(key) { return counts.get(key) || 0; },
    openCircuit(provider, untilMs) { circuits.set(provider, untilMs); },
    circuitUntil(provider) { return circuits.get(provider) || 0; },
    markAlerted(key) { if (alerted.has(key)) return false; alerted.add(key); return true; },
  };
}

const dayKey = (now) => new Date(now).toISOString().slice(0, 10);
const minuteKey = (now) => Math.floor(now / 60000);

// decide({action, ipHash, ownerVerified, mode, ownerVerifierConfigured,
//         now, store, budgets}) -> {allowed, code?, http?, decision,
//         provider?, alerts:[{provider,threshold,used,cap}], retryAfterSec?}
// ipHash: caller hashes the client IP (sha256, truncated); never log raw IP.
export function decide(input) {
  const { action, ipHash = "unknown", ownerVerified = false,
    ownerVerifierConfigured = false, now = Date.now(),
    store, budgets = PROVIDER_BUDGETS } = input;
  let mode = GUARD_MODES.includes(input.mode) ? input.mode : "observe";
  const tier = ACTION_TIERS[action] || "keyed";
  const provider = ACTION_PROVIDER[action] || null;
  const alerts = [];

  if (tier === "always") return { allowed: true, decision: "ALLOW_ALWAYS", tier, provider, alerts };
  if (mode === "off") return { allowed: true, decision: "ALLOW_GUARD_OFF", tier, provider, alerts };

  let degraded = false;
  if (mode === "enforce" && !ownerVerifierConfigured) { mode = "ratecap"; degraded = true; }

  const deny = (code, http, decision, retryAfterSec) =>
    mode === "observe"
      ? { allowed: true, decision: "OBSERVE_WOULD_DENY:" + decision, tier, provider, alerts }
      : { allowed: false, code, http, decision, tier, provider, alerts, retryAfterSec };

  if (mode === "enforce" && tier === "owner" && !ownerVerified)
    return deny("AUTH_REQUIRED", 401, "DENY_OWNER_ONLY");
  if (mode === "enforce" && (tier === "inference" || tier === "keyed" || tier === "quote") && !ownerVerified)
    return deny("AUTH_REQUIRED", 401, "DENY_UNAUTHENTICATED_BURN_TIER");

  // Upstream-429 circuit (all modes except off; observe only reports).
  if (provider && store.circuitUntil(provider) > now)
    return deny("RATE_LIMITED", 429, "DENY_PROVIDER_CIRCUIT_OPEN",
      Math.ceil((store.circuitUntil(provider) - now) / 1000));

  // Peek-then-commit: denied requests never consume budget, so
  // public spam cannot eat the owner reserve. Observe mode commits
  // (it is measurement) but never denies.
  const commits = [];
  const peek = (key) => store.get(key) + 1;
  const commit = () => { for (const k of commits) store.incr(k); };

  if (!ownerVerified) {
    const cap = TIER_PER_IP_PER_MINUTE[tier] ?? 20;
    const key = `ip:${ipHash}:${tier}:${minuteKey(now)}`;
    if (peek(key) > cap) return deny("RATE_LIMITED", 429, "DENY_IP_RATE", 60);
    commits.push(key);
  }

  if (provider && budgets[provider]) {
    const b = budgets[provider];
    const hardCap = b.perDay + b.reservePerDay;
    const dayK = `prov:${provider}:${dayKey(now)}`;
    const usedDay = peek(dayK);
    for (const t of ALERT_THRESHOLDS) {
      if (b.perDay > 0 && usedDay >= Math.ceil(b.perDay * t) &&
          store.markAlerted(`alert:${provider}:${dayKey(now)}:${t}`))
        alerts.push({ provider, threshold: t, used: usedDay, cap: b.perDay });
    }
    const limit = ownerVerified ? hardCap : b.perDay;
    if (usedDay > limit)
      return { ...deny("QUOTA_EXHAUSTED", 429, "DENY_PROVIDER_BUDGET"), alerts };
    commits.push(dayK);
    if (!ownerVerified) {
      const ipK = `provip:${provider}:${ipHash}:${dayKey(now)}`;
      if (peek(ipK) > b.perIpPerDay)
        return { ...deny("QUOTA_EXHAUSTED", 429, "DENY_PROVIDER_IP_BUDGET"), alerts };
      commits.push(ipK);
      const minK = `provmin:${provider}:${minuteKey(now)}`;
      if (peek(minK) > b.perMinute)
        return { ...deny("RATE_LIMITED", 429, "DENY_PROVIDER_RATE", 60), alerts };
      commits.push(minK);
    }
  }
  commit();

  return { allowed: true, tier, provider, alerts,
    decision: degraded ? "ENFORCE_UNAVAILABLE_RATECAP" : "ALLOW" };
}

// Call on upstream 429: open circuit, never retry in-loop.
export function noteUpstream429(store, provider, retryAfterSec, now = Date.now()) {
  const wait = Number.isFinite(retryAfterSec) && retryAfterSec > 0
    ? Math.min(retryAfterSec, 86400) : 900;
  store.openCircuit(provider, now + wait * 1000);
  return { provider, circuitOpenSec: wait, label: "STALE" };
}
