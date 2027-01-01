// MTI6 server bot runtime — core tick engine (2026-12-12,
// Daniel: "Server bots now").
//
// WHAT THIS IS: the first server-side bot runtime. A tick runs
// STAR-supervised ALL Tribe tasks on the server (Netlify Function),
// not in the page: DEX practice (Jupiter quote-only observation),
// DEX pair research (DexScreener keyless), and market research
// (CoinGecko keyed when configured). Each tick writes one honest
// run record to durable storage (Netlify Blobs, via the store
// adapter) so the app can show what the bots did while the page
// was closed.
//
// WHAT THIS IS NOT: execution. There is no signing, sending,
// swapping, or fund movement anywhere in this module — the
// ladder still ends at PREPARED. A quote is an observation, a
// practice signal is WOULD_WATCH / WOULD_SKIP, never a trade.
// No earnings, balances, or fills are claimed; unmeasured reads
// UNKNOWN / NO_DATA, never zero.
//
// TRIGGERS (honest): Netlify scheduled functions fire only on
// the published production deploy — Deploy Preview #1 does NOT
// auto-run the schedule. Until a production/VPS ruling, preview
// ticks are driven by the governed gateway action bots.tick
// (Muse scheduled worker / manual app button), rate-limited
// here to one tick per MIN_TICK_INTERVAL_MS. The scheduled
// function ships in the same package so production/VPS cutover
// needs no code change.
import { envelope, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";
import { handleJupiterQuote } from "./mti6-proxy-jupiter.mjs";

export const MIN_TICK_INTERVAL_MS = 5 * 60 * 1000;
export const HISTORY_CAP = 48;
export const SCHEDULE_CRON = "*/15 * * * *";

/* Tick lock + cooldown + upstream budget accounting.
 * - LOCK: one tick at a time, across instances. The durable
 *   lock record ("tick-lock") is claimed atomically when the
 *   store offers conditional writes (Netlify Blobs onlyIfNew /
 *   onlyIfMatch via mti6-bot-runtime-store.mjs); plain
 *   getJSON/setJSON stores fall back to claim-then-verify. An
 *   in-process flag additionally serializes ticks inside one
 *   warm instance before any await. Without this, two
 *   concurrent bots.tick calls both read the same prevState,
 *   both run all 12 tasks, collide on tickIndex, and double
 *   the upstream burn.
 * - COOLDOWN: MIN_TICK_INTERVAL_MS from the last tick START or
 *   last failed ATTEMPT, checked before acquiring the lock and
 *   again under it (a tick may have completed between the first
 *   read and the claim). A failed tick persists a small failure
 *   marker (lastAttemptAt + sanitized error) and RELEASES its
 *   lock: the marker, not a silent lock tombstone, enforces the
 *   cooldown, so a crash cannot be retried into an immediate
 *   second upstream burn and the failure stays visible. Lock
 *   TTL (90s) is shorter than the cooldown, so a holder that
 *   dies mid-tick cannot block a full interval.
 * - BUDGET LABEL: every attempted upstream fetch inside a tick
 *   (research runners, Jupiter quote, keyless discovery probes;
 *   cache hits and queued free-key candidates attempt nothing
 *   and count 0) is counted against the gateway budget label
 *   "botsTick" — the same label ACTION_PROVIDER maps bots.tick
 *   to — with a hard per-tick cap and a durable cumulative
 *   total in the runtime state. The gateway guard meters the
 *   bots.tick call itself once; this is the measured internal
 *   count it cannot see. */
export const TICK_LOCK_KEY = "tick-lock";
export const TICK_LOCK_TTL_MS = 90 * 1000;
export const TICK_FAILURE_KEY = "tick-failure";
/* Deadline + attempt marker (2026-12-31, tick frozen at 1648):
 * the lock winner was being killed outright (prime suspect:
 * sync function timeout — 12 principals x 2 fetches with 10s
 * upstream timeouts) before persisting or writing the failure
 * marker, so every later caller saw only LOCKED and the count
 * never moved. The tick now races its tasks against an 8s
 * deadline and persists a partial run (unfinished tasks honest
 * NO_DATA) well inside the function limit, and writes an
 * attempt marker at claim time so even a killed winner leaves
 * evidence + a cooldown anchor instead of silence. */
export const TICK_DEADLINE_MS = 5 * 1000;
/* Dec 31 hunt 2: after the deadline fix the preview still showed
 * LOCKED, tickCount frozen, lastAttempt/lastFailure null, lock
 * acquired ~1s before each response (incl. off-schedule). The
 * lock (conditional write) lands; the separate attempt marker
 * (plain setJSON, best-effort, after 3 re-reads) never appeared.
 * So: attempt evidence now rides INSIDE the lock record (the
 * proven write), the marker is written immediately after claim
 * with a timeout race, losers re-read attempt/failure fresh
 * after a failed claim, an expired lock's embedded attempt
 * anchors cooldown, and the runtime persist is timeout-raced so
 * a hanging plain write surfaces as TICK_FAILED + failure
 * marker instead of a silent function kill. Deadline 8s -> 5s
 * leaves headroom for import/guard/reads/persist inside the
 * sync function limit. */
export const TICK_MARKER_TIMEOUT_MS = 1500;
export const TICK_PERSIST_TIMEOUT_MS = 3000;
/* Tick hunt 3 (2026-12-31, still frozen at 1648): the winner
 * kept dying before persist. Audit: 9+ sequential store ops
 * with NO timeout around a 5s task deadline = no end-to-end
 * bound inside a sync function; a kill/hang before the runtime
 * persist leaves lock + RUNNING attempt, no run, no failure
 * (failure marker only writes in catch, which a kill bypasses),
 * count frozen, and the duplicate caller wins again next
 * interval. Fix: 8s end-to-end budget, EVERY tick-path store
 * op timeout-raced against remaining budget, parallel pre-claim
 * reads, redundant attempt-marker writes dropped (lock-embedded
 * attempt + persisted state are the evidence), a checkpoint
 * persist BEFORE tasks so the count moves even if the winner
 * is then killed, dynamic task deadline (remaining minus
 * persist reserve), stale RUNNING recovery, sanitized phase
 * diagnostics. Execution stays DISABLED. */
export const TICK_TOTAL_BUDGET_MS = 8000;
export const TICK_CHECKPOINT_TIMEOUT_MS = 2000;
export const TICK_RELEASE_TIMEOUT_MS = 750;
export const TICK_PERSIST_RESERVE_MS = 2500;
export const TICK_ATTEMPT_KEY = "tick-attempt";
export const TICK_BUDGET_LABEL = "botsTick";
// Structural maximum is 12 research runners + 12 discovery
// probes; the cap makes that a hard bound, not an assumption.
export const TICK_UPSTREAM_CALL_CAP = 24;

const SOL_MINT = "So11111111111111111111111111111111111111112";
const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

/* Canonical Tribe principals (owner ruling 2026-11-14).
 * Identity permanent; the assignments below are task roles only,
 * rotating per tick so every principal works the practice book. */
export const TRIBE_PRINCIPALS = [
  "JUDAH", "REUBEN", "GAD", "ASHER", "NAPHTALI", "MANASSEH",
  "SIMEON", "LEVI", "ISSACHAR", "ZEBULUN", "JOSEPH", "BENJAMIN",
];

/* Daniel 2026-12-13: "Enable them all." Every tick now runs
 * STAR (supervisor) + ALL 12 canonical Tribe principals, each
 * spawning one recorded server worker for its practice/research
 * task. Kinds rotate across principals tick to tick. */
export const ENABLED_BOTS = {
  supervisor: "STAR",
  principals: TRIBE_PRINCIPALS,
  workersPerPrincipal: 1,
  totalEnabled: 1 + TRIBE_PRINCIPALS.length * 2,
  execution: "DISABLED",
};

/* Track D (2026-12-13): bot harvester rotation. STAR supervises;
 * only the 12 canonical Tribe principals harvest. Collector roles
 * are rotating ASSIGNMENTS, never identities. Each tick all 12
 * lanes are covered exactly once; over 12 ticks each principal
 * works every lane. Assignment = recorded task only — the outcome
 * is what the tick observed (probe/queued/NO_DATA), never claimed
 * activity or earnings. TS mirror: packages/knowledge-data/src/
 * bot-harvester-rotation.ts (parity-tested). Change both together. */
export const LAWFUL_COLLECTION_POLICY = {
  id: "LAWFUL_PUBLIC_ONLY_V1",
  sourceOrder: ["OFFICIAL_API","OFFICIAL_FEED","PUBLIC_DATASET","RSS_FEED","BLOCKCHAIN_NODE","OWNER_IMPORTED","PERMITTED_PUBLIC_PAGE"],
  rule: "Official API/feed/dataset/RSS/node/owner-import first; permitted public page last (terms+robots allow, human-scale, attributed, cached).",
  banned: ["scraping people or personal profiles","people-search / data-broker sources","bulk scraping against terms of use","auth, CAPTCHA, or rate-limit bypass","listing-site scraping (Zillow/Airbnb/Realtor/Redfin)","inferring identity from public records","paywall circumvention","bot-protection circumvention","CAPTCHA bypass or solving services","terms-of-service evasion","private-information harvesting","scraping with Daniel private credentials / private accounts","rotating identity/IP to evade rate limits or bans"],
  onBlocked: "Record NO_DATA / QUEUED with reason \u2014 never bypass, evade, or improvise a source.",
  execution: "DISABLED",
};
export const HARVEST_LANES = [
  { id:"lane-crypto-prices", categoryId:"crypto-prices", domain:"CRYPTO", collectorRole:"Crypto Collector", sourceType:"OFFICIAL_API", refreshTier:"ULTRA_LIVE", collects:"asset prices from wired/keyless price APIs" },
  { id:"lane-dex-pools", categoryId:"dex-pairs-pools", domain:"CRYPTO", collectorRole:"Crypto Collector", sourceType:"OFFICIAL_API", refreshTier:"LIVE", collects:"DEX pairs/pools liquidity and volume observations" },
  { id:"lane-rpc-federation", categoryId:"rpc-federation", domain:"INFRA", collectorRole:"Crypto Collector", sourceType:"BLOCKCHAIN_NODE", refreshTier:"ULTRA_LIVE", collects:"public RPC head/health reads (observation only, no broadcast)" },
  { id:"lane-earnings", categoryId:"earnings", domain:"EARNINGS", collectorRole:"Opportunity Collector", sourceType:"OFFICIAL_API", refreshTier:"STANDARD", collects:"earnings opportunity feeds; records stay UNVERIFIED, no amount claimed" },
  { id:"lane-jobs", categoryId:"jobs-feeds", domain:"EARNINGS", collectorRole:"Opportunity Collector", sourceType:"OFFICIAL_FEED", refreshTier:"STANDARD", collects:"public jobs/grants feeds within terms" },
  { id:"lane-cashback", categoryId:"cashback-retail", domain:"EARNINGS", collectorRole:"Commerce Collector", sourceType:"OFFICIAL_API", refreshTier:"ACTIVE", collects:"cashback/deals/rewards listings within terms" },
  { id:"lane-geocoding", categoryId:"geocoding", domain:"WORLD", collectorRole:"Globe Collector", sourceType:"OFFICIAL_API", refreshTier:"SLOW", collects:"places/boundaries via governed geocoding lanes" },
  { id:"lane-weather", categoryId:"weather", domain:"WORLD", collectorRole:"Globe Collector", sourceType:"OFFICIAL_API", refreshTier:"LIVE", collects:"weather observations from official/keyless lanes" },
  { id:"lane-transit", categoryId:"transit", domain:"WORLD", collectorRole:"Globe Collector", sourceType:"OFFICIAL_FEED", refreshTier:"LIVE", collects:"transit feeds published for reuse" },
  { id:"lane-threat-intel", categoryId:"threat-intel", domain:"INFRA", collectorRole:"Security Collector", sourceType:"OFFICIAL_FEED", refreshTier:"ACTIVE", collects:"threat advisories/vulnerability feeds" },
  { id:"lane-real-estate", categoryId:"real-estate-public", domain:"WORLD", collectorRole:"Property Collector", sourceType:"PUBLIC_DATASET", refreshTier:"STANDARD", collects:"county/assessor + HUD/Census aggregates (no listing-site scraping)" },
  { id:"lane-news", categoryId:"news-knowledge", domain:"WORLD", collectorRole:"Globe Collector", sourceType:"RSS_FEED", refreshTier:"ACTIVE", collects:"news/knowledge RSS published for reuse, attributed" },
];
export function harvesterAssignmentFor(principal, tickIndex) {
  const i = TRIBE_PRINCIPALS.indexOf(principal);
  if (i < 0) return null;
  const tick = Number.isInteger(tickIndex) && tickIndex > 0 ? tickIndex : 1;
  const lane = HARVEST_LANES[(i + tick) % HARVEST_LANES.length];
  return { principal, supervisor:"STAR", tickIndex:tick, laneId:lane.id, categoryId:lane.categoryId,
    domain:lane.domain, collectorRole:lane.collectorRole, sourceType:lane.sourceType,
    refreshTier:lane.refreshTier, collects:lane.collects,
    policyId:LAWFUL_COLLECTION_POLICY.id, state:"RECORDED", execution:"DISABLED" };
}
export function harvesterRotation(tickIndex) {
  return TRIBE_PRINCIPALS.map((p) => harvesterAssignmentFor(p, tickIndex));
}

const TASK_KINDS = [
  { kind: "DEX_PRACTICE_QUOTE", label: "DEX practice — Jupiter quote observation (1 SOL → USDC, quote-only)" },
  { kind: "DEX_PAIR_RESEARCH", label: "DEX research — DexScreener SOL pair liquidity/volume observation" },
  { kind: "MARKET_RESEARCH", label: "Market research — CoinGecko BTC/ETH/SOL price observation" },
  { kind: "BASE_PAIR_RESEARCH", label: "DEX research — DexScreener Base WETH pair observation" },
  { kind: "BASE_POOL_RESEARCH", label: "Pool research — GeckoTerminal Base pool observation" },
  { kind: "CHAIN_TVL_RESEARCH", label: "Chain research — DefiLlama chain TVL observation (protocol-reported)" },
  { kind: "SOLANA_NETWORK_RESEARCH", label: "Network research — Solana public RPC health/slot observation" },
  { kind: "ETHEREUM_RPC_RESEARCH", label: "RPC research — Ethereum public RPC head/gas observation" },
  { kind: "BASE_RPC_RESEARCH", label: "RPC research — Base public RPC head/gas observation" },
  { kind: "BITCOIN_TIP_RESEARCH", label: "Network research — Bitcoin tip height observation (mempool.space)" },
  { kind: "CURVE_POOL_RESEARCH", label: "Pool research — Curve main pool observation" },
  { kind: "PERP_MARKET_RESEARCH", label: "Perp research — dYdX market observation (no position)" },
];


/* Daniel 2026-12-13: bots grab free APIs for Crypto World,
 * Earnings World and World Map. STAR supervises; every Tribe
 * principal also runs ONE recorded API discovery/acquisition
 * task per tick. Keyless candidates are live-probed read-only.
 * Free-key candidates are NEVER auto-signed-up server-side and
 * auth/CAPTCHA is never bypassed: they queue for existing-
 * account check (incl. second email) -> Secure Vault signup ->
 * key straight into Netlify env (server-only) -> live verify.
 * No personal information, card, KYC or paid tier is used. */
export const API_DISCOVERY_CATALOG = [
  { id:"deribit-public", domain:"CRYPTO", provider:"Deribit public", costClass:"FREE_WITH_LIMITS", probeUrl:"https://www.deribit.com/api/v2/public/get_index_price?index_name=btc_usd" },
  { id:"rugcheck", domain:"CRYPTO", provider:"RugCheck", costClass:"FREE_KEYLESS", probeUrl:"https://api.rugcheck.xyz/v1/tokens/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v/report/summary" },
  { id:"beefy", domain:"CRYPTO", provider:"Beefy", costClass:"FREE_KEYLESS", probeUrl:"https://api.beefy.finance/vaults" },
  { id:"blockchair", domain:"CRYPTO", provider:"Blockchair", costClass:"FREE_WITH_LIMITS", probeUrl:"https://api.blockchair.com/bitcoin/stats" },
  { id:"birdeye", domain:"CRYPTO", provider:"Birdeye", costClass:"FREE_KEY_REQUIRED", envName:"MTI6_BIRDEYE_API_KEY" },
  { id:"lifi-key", domain:"CRYPTO", provider:"LI.FI Partner key", costClass:"FREE_KEY_REQUIRED", envName:"MTI6_LIFI_API_KEY" },
  { id:"the-graph", domain:"CRYPTO", provider:"The Graph", costClass:"FREEMIUM", envName:"MTI6_THEGRAPH_API_KEY" },
  { id:"cryptocompare", domain:"CRYPTO", provider:"CryptoCompare", costClass:"FREEMIUM", envName:"MTI6_CRYPTOCOMPARE_API_KEY" },
  { id:"relay-key", domain:"CRYPTO", provider:"Relay dashboard key", costClass:"FREE_KEY_REQUIRED", envName:"MTI6_RELAY_API_KEY" },
  { id:"coinmarketcap-basic", domain:"CRYPTO", provider:"CoinMarketCap Basic", costClass:"FREEMIUM", envName:"MTI6_CMC_API_KEY", note:"Free Basic account created 2026-12-13; gateway cmc.* wired and key LIVE-VERIFIED via cmc.keyInfo (15,000 credits/month)." },
  { id:"ankr", domain:"CRYPTO", provider:"Ankr Freemium", costClass:"FREEMIUM", envName:"MTI6_ANKR_API_KEY", note:"No-card sign-in per docs; governor under free credits." },
  { id:"0x", domain:"CRYPTO", provider:"0x", costClass:"FREE_KEY_REQUIRED", envName:"MTI6_0X_API_KEY", note:"Verify no-card free dashboard key before signup." },
  { id:"remotive", domain:"EARNINGS", provider:"Remotive", costClass:"FREE_KEYLESS", probeUrl:"https://remotive.com/api/remote-jobs?limit=1" },
  { id:"arbeitnow", domain:"EARNINGS", provider:"Arbeitnow", costClass:"FREE_KEYLESS", probeUrl:"https://www.arbeitnow.com/api/job-board-api" },
  { id:"jobicy", domain:"EARNINGS", provider:"Jobicy", costClass:"FREE_KEYLESS", probeUrl:"https://jobicy.com/api/v2/remote-jobs?count=1" },
  { id:"himalayas", domain:"EARNINGS", provider:"Himalayas", costClass:"FREE_KEYLESS", probeUrl:"https://himalayas.app/jobs/api?limit=1" },
  { id:"etsy", domain:"EARNINGS", provider:"Etsy Open API", costClass:"FREE_KEY_REQUIRED", envName:"MTI6_ETSY_API_KEY" },
  { id:"usajobs", domain:"EARNINGS", provider:"USAJobs", costClass:"FREE_KEY_REQUIRED", envName:"MTI6_USAJOBS_API_KEY" },
  { id:"jooble", domain:"EARNINGS", provider:"Jooble", costClass:"FREE_KEY_REQUIRED", envName:"MTI6_JOOBLE_API_KEY" },
  { id:"census-acs", domain:"EARNINGS", provider:"Census ACS", costClass:"FREE_KEY_REQUIRED", envName:"MTI6_CENSUS_API_KEY" },
  { id:"themuse", domain:"EARNINGS", provider:"The Muse", costClass:"FREE_KEY_REQUIRED", envName:"MTI6_THEMUSE_API_KEY" },
  { id:"reed", domain:"EARNINGS", provider:"Reed Jobs", costClass:"FREE_KEY_REQUIRED", envName:"MTI6_REED_API_KEY" },
  { id:"hud-fmr", domain:"EARNINGS", provider:"HUD Fair Market Rent", costClass:"FREE_KEY_REQUIRED", envName:"MTI6_HUD_API_TOKEN" },
  { id:"youtube-data", domain:"EARNINGS", provider:"YouTube Data API", costClass:"FREE_KEY_REQUIRED", envName:"MTI6_YOUTUBE_API_KEY", note:"Existing Google account check first; content/creator discovery." },
  { id:"rainviewer", domain:"WORLD", provider:"RainViewer", costClass:"FREE_WITH_LIMITS", probeUrl:"https://api.rainviewer.com/public/weather-maps.json", note:"Non-commercial free terms; attribution required." },
  { id:"citybikes", domain:"WORLD", provider:"CityBikes", costClass:"FREE_KEYLESS", probeUrl:"https://api.citybik.es/v2/networks?fields=id,name" },
  { id:"noaa-coops", domain:"WORLD", provider:"NOAA CO-OPS tides", costClass:"FREE_KEYLESS", probeUrl:"https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?date=latest&station=8518750&product=water_level&datum=MLLW&time_zone=gmt&units=english&format=json&application=MTI6" },
  { id:"nasa-eonet", domain:"WORLD", provider:"NASA EONET", costClass:"FREE_KEYLESS", probeUrl:"https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=1" },
  { id:"nasa-firms", domain:"WORLD", provider:"NASA FIRMS", costClass:"FREE_KEY_REQUIRED", envName:"MTI6_NASA_FIRMS_MAP_KEY" },
  { id:"openaq", domain:"WORLD", provider:"OpenAQ", costClass:"FREE_KEY_REQUIRED", envName:"MTI6_OPENAQ_API_KEY" },
  { id:"guardian", domain:"WORLD", provider:"The Guardian Open Platform", costClass:"FREE_KEY_REQUIRED", envName:"MTI6_GUARDIAN_API_KEY", note:"Non-commercial developer tier." },
  { id:"ticketmaster", domain:"WORLD", provider:"Ticketmaster Discovery", costClass:"FREE_KEY_REQUIRED", envName:"MTI6_TICKETMASTER_API_KEY" },
  { id:"opensky-account", domain:"WORLD", provider:"OpenSky account", costClass:"FREE_OAUTH", envName:"MTI6_OPENSKY_CLIENT_ID", envName2:"MTI6_OPENSKY_CLIENT_SECRET" },
  { id:"reliefweb", domain:"WORLD", provider:"ReliefWeb", costClass:"FREE_KEY_REQUIRED", envName:"MTI6_RELIEFWEB_APPNAME", note:"Pre-approved appname required." },
  { id:"tfl-key", domain:"WORLD", provider:"TfL Unified API key", costClass:"FREE_KEY_REQUIRED", envName:"MTI6_TFL_API_KEY" },
  { id:"511ny", domain:"WORLD", provider:"511NY", costClass:"FREE_KEY_REQUIRED", envName:"MTI6_511NY_API_KEY", note:"Manual weekly review; attribution required." },
];
async function apiDiscoveryTask(deps, candidate) {
  const base = { candidateId: candidate.id, domain: candidate.domain, provider: candidate.provider, costClass: candidate.costClass, supervisor: "STAR", policyId: LAWFUL_COLLECTION_POLICY.id, execution: "DISABLED" };
  if (!candidate.probeUrl) {
    return { ...base, state: "QUEUED", acquisitionState: "EXISTING_ACCOUNT_CHECK", envName: candidate.envName ?? null, envName2: candidate.envName2 ?? null,
      evidence: `${candidate.provider} queued: check existing accounts (incl. second email) first, then Secure Vault free signup only if no card/KYC/paid step, key straight to Netlify env ${candidate.envName ?? "TBD"} (server-only), live-verify before claiming. No auth bypass.${candidate.note ? " " + candidate.note : ""}` };
  }
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  try {
    const res = await fetchImpl(candidate.probeUrl, { headers: { Accept: "application/json", "User-Agent": "MTI6-Bot-Discovery/1.0" }, signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
    if (!res.ok) return { ...base, state: "NO_DATA", acquisitionState: "KEYLESS_PROBE_FAILED", evidence: `${candidate.provider} keyless probe HTTP ${res.status}; not claimed live, retry next rotation.${candidate.note ? " " + candidate.note : ""}` };
    return { ...base, state: "OBSERVED", acquisitionState: "KEYLESS_PROBE_OK", evidence: `${candidate.provider} keyless endpoint answered HTTP ${res.status} read-only; ready to wire/govern, no account or key needed.${candidate.note ? " " + candidate.note : ""}` };
  } catch {
    return { ...base, state: "NO_DATA", acquisitionState: "KEYLESS_PROBE_FAILED", evidence: `${candidate.provider} keyless probe unreachable this tick; nothing invented.` };
  }
}

function fail(code, message, status) {
  return envelope(false, "bots", null, { code, message }, status);
}

/* Single-record persistence: state+latest+history in ONE Blobs
 * key ("runtime") so a tick can never half-persist across keys
 * under eventual consistency (the preview mismatch: tick ran but
 * status read NOT_YET_RUN because state/latest landed apart).
 * Legacy three-key records are read once and migrated forward. */
async function readRuntimeRecord(store, timeoutMs = null) {
  const get = (key) => timeoutMs === null
    ? store.getJSON(key)
    : raceStoreOp(store.getJSON(key), timeoutMs, `store read ${key}`);
  const rec = await get("runtime");
  if (rec && rec.state && Array.isArray(rec.history)) return rec;
  const [state, latest, history] = await Promise.all([
    get("state"), get("latest"), get("history"),
  ]);
  if (!state && !latest && !(Array.isArray(history) && history.length)) return null;
  return {
    state: state ?? (latest ? { tickCount: latest.tickIndex ?? 0, lastRunAt: Date.parse(latest.startedAt) || 0, lastTrigger: latest.trigger ?? "UNKNOWN", lastQuoteUsdc: null } : null),
    latest: latest ?? (Array.isArray(history) ? history[0] ?? null : null),
    history: Array.isArray(history) ? history : (latest ? [latest] : []),
    migratedFromLegacyKeys: true,
  };
}

function numOrNull(v) {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

async function dexPracticeQuote(deps) {
  const res = await handleJupiterQuote(
    { inputMint: SOL_MINT, outputMint: USDC_MINT, amount: "1000000000", slippageBps: 50 },
    deps,
  );
  let body = null;
  try { body = await res.json(); } catch { body = null; }
  const d = body && body.ok ? body.data : null;
  if (!d || d.state !== "QUOTE") {
    return { state: "NO_DATA", evidence: "Jupiter returned no usable quote this tick; nothing invented.", quoteUsdc: null };
  }
  const quoteUsdc = Number(d.outAmount) / 1e6;
  return {
    state: "OBSERVED",
    quoteUsdc,
    evidence: `1 SOL ≈ ${quoteUsdc.toFixed(6)} USDC (Jupiter quote-only${d.cached ? ', cached ≤10s' : ''}, router ${d.router ?? "UNKNOWN"}, hops ${d.routeHops ?? "UNKNOWN"}). Observation only — no taker sent, no transaction exists.`,
  };
}

async function dexPairResearch(deps) {
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  let res;
  try {
    res = await fetchImpl(`https://api.dexscreener.com/latest/dex/tokens/${SOL_MINT}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch {
    return { state: "NO_DATA", evidence: "DexScreener unreachable this tick; nothing invented." };
  }
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  const pairs = data && Array.isArray(data.pairs) ? data.pairs : [];
  const solana = pairs.filter((p) => p && p.chainId === "solana");
  if (!res.ok || solana.length === 0) {
    return { state: "NO_DATA", evidence: "DexScreener returned no Solana pairs this tick; nothing invented." };
  }
  const top = [...solana].sort(
    (a, b) => (numOrNull(b.liquidity?.usd) ?? 0) - (numOrNull(a.liquidity?.usd) ?? 0),
  )[0];
  const liq = numOrNull(top.liquidity?.usd);
  const vol = numOrNull(top.volume?.h24);
  const dex = typeof top.dexId === "string" ? top.dexId : "UNKNOWN";
  return {
    state: "OBSERVED",
    evidence: `${solana.length} Solana pairs observed; deepest on ${dex}, liquidity ${liq === null ? "UNKNOWN" : "$" + Math.round(liq).toLocaleString("en-US")}, 24h volume ${vol === null ? "UNKNOWN" : "$" + Math.round(vol).toLocaleString("en-US")} (DexScreener). Research only.`,
  };
}

async function marketResearch(deps) {
  if (!deps.coingeckoKey) {
    return { state: "NOT_CONFIGURED", evidence: "CoinGecko key not configured server-side; market leg reads NOT_CONFIGURED, never invented." };
  }
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  let res;
  try {
    res = await fetchImpl(
      "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd",
      {
        headers: { Accept: "application/json", "x-cg-demo-api-key": deps.coingeckoKey },
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      },
    );
  } catch {
    return { state: "NO_DATA", evidence: "CoinGecko unreachable this tick; nothing invented." };
  }
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  const btc = numOrNull(data?.bitcoin?.usd);
  const eth = numOrNull(data?.ethereum?.usd);
  const sol = numOrNull(data?.solana?.usd);
  if (!res.ok || btc === null || eth === null || sol === null) {
    return { state: "NO_DATA", evidence: "CoinGecko returned no usable prices this tick; nothing invented." };
  }
  return {
    state: "OBSERVED",
    evidence: `BTC $${btc.toLocaleString("en-US")} · ETH $${eth.toLocaleString("en-US")} · SOL $${sol.toLocaleString("en-US")} (CoinGecko). Research only.`,
  };
}

async function fetchJson(deps, url, init = {}) {
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  const res = await fetchImpl(url, { ...init, headers: { Accept: "application/json", ...(init.headers ?? {}) }, signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
  if (!res.ok) return null;
  return res.json();
}
const noData = (what) => ({ state: "NO_DATA", evidence: `${what} returned no usable data this tick; nothing invented.` });
async function basePairResearch(deps) {
  const d = await fetchJson(deps, "https://api.dexscreener.com/latest/dex/tokens/0x4200000000000000000000000000000000000006").catch(() => null);
  const pairs = (d?.pairs ?? []).filter((x) => x?.chainId === "base");
  if (!pairs.length) return noData("DexScreener Base");
  const top = [...pairs].sort((a,b)=>(numOrNull(b.liquidity?.usd)??0)-(numOrNull(a.liquidity?.usd)??0))[0];
  return { state:"OBSERVED", evidence:`${pairs.length} Base WETH pairs observed; deepest on ${top.dexId ?? "UNKNOWN"}, liquidity ${numOrNull(top.liquidity?.usd)===null?"UNKNOWN":"$"+Math.round(top.liquidity.usd).toLocaleString("en-US")} (DexScreener). Research only.` };
}
async function basePoolResearch(deps) {
  const d = await fetchJson(deps, "https://api.geckoterminal.com/api/v2/networks/base/pools?sort=h24_volume_usd_desc&page=1").catch(() => null);
  const pools = Array.isArray(d?.data) ? d.data : [];
  if (!pools.length) return noData("GeckoTerminal Base");
  const a = pools[0]?.attributes ?? {};
  return { state:"OBSERVED", evidence:`${pools.length} Base pools observed; top ${a.name ?? "UNKNOWN"}, reserve ${a.reserve_in_usd ?? "UNKNOWN"} USD (GeckoTerminal). Research only.` };
}
async function chainTvlResearch(deps) {
  const d = await fetchJson(deps, "https://api.llama.fi/v2/chains").catch(() => null);
  if (!Array.isArray(d) || !d.length) return noData("DefiLlama chains");
  const top = [...d].sort((a,b)=>(numOrNull(b.tvl)??0)-(numOrNull(a.tvl)??0))[0];
  return { state:"OBSERVED", evidence:`${d.length} chains observed; largest protocol-reported TVL ${top.name ?? "UNKNOWN"} ${numOrNull(top.tvl)===null?"UNKNOWN":"$"+Math.round(top.tvl).toLocaleString("en-US")} (DefiLlama). Research only.` };
}
async function rpcResearch(deps, url, method, params, what) {
  const d = await fetchJson(deps, url, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({jsonrpc:"2.0",id:1,method,params}) }).catch(() => null);
  if (!d || d.result === undefined) return noData(what);
  return { state:"OBSERVED", evidence:`${what} ${method} = ${typeof d.result === "object" ? JSON.stringify(d.result).slice(0,120) : d.result}. Read-only observation.` };
}
async function bitcoinTipResearch(deps) {
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  try {
    const res = await fetchImpl("https://mempool.space/api/blocks/tip/height", { signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
    const txt = res.ok ? (await res.text()).trim() : "";
    if (!/^\d+$/.test(txt)) return noData("mempool.space");
    return { state:"OBSERVED", evidence:`Bitcoin tip height ${txt} (mempool.space). Observation only — no broadcast capability.` };
  } catch { return noData("mempool.space"); }
}
async function curvePoolResearch(deps) {
  const d = await fetchJson(deps, "https://api.curve.finance/api/getPools/ethereum/main").catch(() => null);
  const pools = d?.data?.poolData ?? [];
  if (!pools.length) return noData("Curve");
  const top = [...pools].sort((a,b)=>(numOrNull(b.usdTotal)??0)-(numOrNull(a.usdTotal)??0))[0];
  return { state:"OBSERVED", evidence:`${pools.length} Curve main pools observed; largest ${top.name ?? "UNKNOWN"}, USD total ${numOrNull(top.usdTotal)===null?"UNKNOWN":"$"+Math.round(top.usdTotal).toLocaleString("en-US")} (Curve). Research only.` };
}
async function perpMarketResearch(deps) {
  const d = await fetchJson(deps, "https://indexer.dydx.trade/v4/perpetualMarkets").catch(() => null);
  const markets = d?.markets ? Object.values(d.markets) : [];
  if (!markets.length) return noData("dYdX indexer");
  const btc = markets.find((m) => m?.ticker === "BTC-USD");
  return { state:"OBSERVED", evidence:`${markets.length} dYdX perp markets observed${btc ? `; BTC-USD oracle ${btc.oraclePrice ?? "UNKNOWN"}` : ""} (dYdX indexer). Observation only — no position.` };
}
const RUNNERS = {
  DEX_PRACTICE_QUOTE: dexPracticeQuote,
  DEX_PAIR_RESEARCH: dexPairResearch,
  MARKET_RESEARCH: marketResearch,
  BASE_PAIR_RESEARCH: basePairResearch,
  BASE_POOL_RESEARCH: basePoolResearch,
  CHAIN_TVL_RESEARCH: chainTvlResearch,
  SOLANA_NETWORK_RESEARCH: (deps) => rpcResearch(deps, "https://api.mainnet-beta.solana.com", "getSlot", [], "Solana public RPC"),
  ETHEREUM_RPC_RESEARCH: (deps) => rpcResearch(deps, "https://ethereum-rpc.publicnode.com", "eth_blockNumber", [], "Ethereum public RPC"),
  BASE_RPC_RESEARCH: (deps) => rpcResearch(deps, "https://base-rpc.publicnode.com", "eth_blockNumber", [], "Base public RPC"),
  BITCOIN_TIP_RESEARCH: bitcoinTipResearch,
  CURVE_POOL_RESEARCH: curvePoolResearch,
  PERP_MARKET_RESEARCH: perpMarketResearch,
};

/* Practice evidence depth (2026-12-13): measured counts from the
 * tick's own task records only. NO score, winrate, ranking or
 * P&L is derived — OBSERVED vs NO_DATA is evidence about sources,
 * WOULD_WATCH/WOULD_SKIP are practice signals, and an unmeasured
 * quote delta is null (UNKNOWN), never 0. NO_DATA/NOT_CONFIGURED
 * tasks become lesson CANDIDATES recorded in the tick record;
 * they are not claimed as lessons learned until the owner/bot
 * lesson store records them. */
export function practiceEvidenceSummary(tasks, prevQuoteUsdc = null) {
  const byState = {};
  const byKind = {};
  for (const t of tasks) {
    byState[t.state] = (byState[t.state] ?? 0) + 1;
    byKind[t.kind] = (byKind[t.kind] ?? 0) + 1;
  }
  const quoteTask = tasks.find((t) => t.kind === "DEX_PRACTICE_QUOTE");
  const quoteUsdc = typeof quoteTask?.quoteUsdc === "number" && Number.isFinite(quoteTask.quoteUsdc)
    ? quoteTask.quoteUsdc : null;
  const quoteDeltaPct = quoteUsdc !== null && typeof prevQuoteUsdc === "number" && prevQuoteUsdc > 0
    ? ((quoteUsdc - prevQuoteUsdc) / prevQuoteUsdc) * 100 : null;
  const seen = new Set();
  const lessonCandidates = [];
  for (const t of tasks) {
    if (t.state !== "NO_DATA" && t.state !== "NOT_CONFIGURED") continue;
    const key = `${t.kind}:${t.state}`;
    if (seen.has(key)) continue;
    seen.add(key);
    lessonCandidates.push({
      principal: t.principal, kind: t.kind, state: t.state,
      lesson: `${t.kind} recorded ${t.state} this tick — consult before repeating; wire/verify a governed source before claiming data.`,
      execution: "DISABLED",
    });
  }
  return {
    supervisor: "STAR",
    tasksRecorded: tasks.length,
    byState, byKind,
    wouldWatch: tasks.filter((t) => t.practiceSignal === "WOULD_WATCH").length,
    wouldSkip: tasks.filter((t) => t.practiceSignal === "WOULD_SKIP").length,
    quoteUsdc, quoteDeltaPct,
    lessonCandidates,
    note: "Counts of recorded tick tasks only — no score, winrate, ranking, fill or P&L; quote delta UNKNOWN (null) until two quotes are measured.",
    execution: "DISABLED",
  };
}

/** Cross-tick evidence from recorded history (newest first).
 * Counts are of records that exist; lastQuoteUsdc is null
 * (UNKNOWN) when no quote was ever measured — never 0.
 * Per-principal rows stay in canonical Tribe order and are
 * never ranked: OBSERVED vs NO_DATA is evidence about sources,
 * not bot skill. Lesson candidates are aggregated by
 * kind+state with the principals who recorded them and the
 * latest tick; runs recorded before practiceEvidenceSummary
 * existed derive candidates from their own NO_DATA /
 * NOT_CONFIGURED tasks (deduped per run, same rule as the
 * per-tick summary) so legacy history is not silently dropped.
 * Candidates remain candidates — not lessons learned. */
export function summarizePracticeHistory(history) {
  const runs = Array.isArray(history) ? history.filter((r) => r && Array.isArray(r.tasks)) : [];
  const byState = {};
  const byKind = {};
  let tasksRecorded = 0, wouldWatch = 0, wouldSkip = 0, quoteObservations = 0;
  let lastQuoteUsdc = null;
  const lessonKinds = {};
  const principalRows = new Map(TRIBE_PRINCIPALS.map((p) => [p, {
    principal: p, tasks: 0, byState: {}, kinds: new Set(),
    wouldWatch: 0, wouldSkip: 0, lessonCandidates: 0, lastTickIndex: null,
  }]));
  const candidateRows = new Map();
  const noteCandidate = (c, tickIndex) => {
    lessonKinds[c.kind] = (lessonKinds[c.kind] ?? 0) + 1;
    const key = `${c.kind}:${c.state}`;
    const row = candidateRows.get(key) ?? {
      kind: c.kind, state: c.state, count: 0, principals: new Set(), lastTickIndex: null,
    };
    row.count += 1;
    if (c.principal) row.principals.add(c.principal);
    if (typeof tickIndex === "number" && (row.lastTickIndex === null || tickIndex > row.lastTickIndex))
      row.lastTickIndex = tickIndex;
    candidateRows.set(key, row);
    const pr = principalRows.get(c.principal);
    if (pr) pr.lessonCandidates += 1;
  };
  for (const run of runs) {
    const tickIndex = typeof run.tickIndex === "number" ? run.tickIndex : null;
    for (const t of run.tasks) {
      tasksRecorded += 1;
      byState[t.state] = (byState[t.state] ?? 0) + 1;
      byKind[t.kind] = (byKind[t.kind] ?? 0) + 1;
      if (t.practiceSignal === "WOULD_WATCH") wouldWatch += 1;
      if (t.practiceSignal === "WOULD_SKIP") wouldSkip += 1;
      if (t.kind === "DEX_PRACTICE_QUOTE" && typeof t.quoteUsdc === "number" && Number.isFinite(t.quoteUsdc)) {
        quoteObservations += 1;
        if (lastQuoteUsdc === null) lastQuoteUsdc = t.quoteUsdc;
      }
      const pr = principalRows.get(t.principal);
      if (pr) {
        pr.tasks += 1;
        pr.byState[t.state] = (pr.byState[t.state] ?? 0) + 1;
        pr.kinds.add(t.kind);
        if (t.practiceSignal === "WOULD_WATCH") pr.wouldWatch += 1;
        if (t.practiceSignal === "WOULD_SKIP") pr.wouldSkip += 1;
        if (tickIndex !== null && (pr.lastTickIndex === null || tickIndex > pr.lastTickIndex))
          pr.lastTickIndex = tickIndex;
      }
    }
    const recorded = run.practiceEvidenceSummary?.lessonCandidates;
    if (Array.isArray(recorded)) {
      for (const c of recorded) noteCandidate(c, tickIndex);
    } else {
      const seen = new Set();
      for (const t of run.tasks) {
        if (t.state !== "NO_DATA" && t.state !== "NOT_CONFIGURED") continue;
        const key = `${t.kind}:${t.state}`;
        if (seen.has(key)) continue;
        seen.add(key);
        noteCandidate({ principal: t.principal, kind: t.kind, state: t.state }, tickIndex);
      }
    }
  }
  const recordedKinds = TASK_KINDS.map((k) => k.kind).filter((k) => byKind[k] > 0);
  return {
    supervisor: "STAR",
    ticksRecorded: runs.length,
    tasksRecorded, byState, byKind, wouldWatch, wouldSkip,
    quoteObservations, lastQuoteUsdc, lessonKinds,
    byPrincipal: [...principalRows.values()].map((pr) => ({
      principal: pr.principal, tasks: pr.tasks, byState: pr.byState,
      kinds: [...pr.kinds], wouldWatch: pr.wouldWatch, wouldSkip: pr.wouldSkip,
      lessonCandidates: pr.lessonCandidates, lastTickIndex: pr.lastTickIndex,
      execution: "DISABLED",
    })),
    lessonCandidateSummary: [...candidateRows.values()]
      .map((r) => ({
        kind: r.kind, state: r.state, count: r.count,
        principals: TRIBE_PRINCIPALS.filter((p) => r.principals.has(p)),
        lastTickIndex: r.lastTickIndex, execution: "DISABLED",
      }))
      .sort((a, b) => b.count - a.count || a.kind.localeCompare(b.kind) || a.state.localeCompare(b.state)),
    kindCoverage: {
      recorded: recordedKinds,
      notYetRecorded: TASK_KINDS.map((k) => k.kind).filter((k) => !(byKind[k] > 0)),
      totalKinds: TASK_KINDS.length,
    },
    note: "Recorded server practice/research history only — no score, winrate, ranking, fill, earnings or P&L is derived from it; lesson candidates are not lessons learned.",
    execution: "DISABLED",
  };
}

let tickInFlight = false; // in-process lock, set before any await

function lockOwnerId(deps) {
  if (typeof deps.lockOwnerId === "string" && deps.lockOwnerId.length > 0) return deps.lockOwnerId;
  try { return globalThis.crypto.randomUUID(); }
  catch { return `tick-${Date.now()}-${Math.random().toString(36).slice(2)}`; }
}
function lockUnexpired(lock, now) {
  return Boolean(lock && typeof lock.expiresAt === "number" && lock.expiresAt > now);
}

/* Claim the durable tick lock. Returns { acquired, lock } where
 * lock is the current holder's record when not acquired. */
async function acquireTickLock(store, { ownerId, trigger, now, tickIndex = null, timeoutMs = null }) {
  const op = (promise, label) => timeoutMs === null ? promise : raceStoreOp(promise, timeoutMs, label);
  const mine = {
    ownerId, trigger,
    acquiredAt: now, expiresAt: now + TICK_LOCK_TTL_MS,
    budgetLabel: TICK_BUDGET_LABEL,
    // Attempt evidence in the claim write itself: if this holder
    // is killed before/without the separate marker landing, the
    // lock record still proves who attempted, when, which tick.
    attempt: { lastAttemptAt: now, trigger, ownerId, tickIndex, state: "RUNNING", execution: "DISABLED" },
  };
  if (typeof store.setJSONIfAbsent === "function") {
    if (await op(store.setJSONIfAbsent(TICK_LOCK_KEY, mine), "store lock claim")) return { acquired: true, lock: mine };
    // Key exists: take over only an EXPIRED lock, atomically by
    // etag compare-and-swap. Without CAS an expired lock stays
    // held rather than risking deleting a fresh holder's lock.
    if (typeof store.getJSONWithEtag === "function" && typeof store.setJSONIfMatch === "function") {
      const entry = await op(store.getJSONWithEtag(TICK_LOCK_KEY), "store lock read");
      if (entry && entry.etag && !lockUnexpired(entry.value, now)) {
        if (await op(store.setJSONIfMatch(TICK_LOCK_KEY, mine, entry.etag), "store lock takeover")) {
          return { acquired: true, lock: mine };
        }
      }
      return { acquired: false, lock: entry?.value ?? null };
    }
    return { acquired: false, lock: await op(store.getJSON(TICK_LOCK_KEY), "store lock read") };
  }
  // Plain-store fallback (tests / legacy adapters): refuse an
  // unexpired holder, else claim-then-verify ownership.
  const existing = await op(store.getJSON(TICK_LOCK_KEY), "store lock read");
  if (lockUnexpired(existing, now) && existing.ownerId !== ownerId) {
    return { acquired: false, lock: existing };
  }
  await op(store.setJSON(TICK_LOCK_KEY, mine), "store lock claim");
  const verify = await op(store.getJSON(TICK_LOCK_KEY), "store lock verify");
  if (verify && verify.ownerId === ownerId) return { acquired: true, lock: mine };
  return { acquired: false, lock: verify ?? null };
}

async function releaseTickLock(store, ownerId, timeoutMs = TICK_RELEASE_TIMEOUT_MS) {
  try {
    const inner = (async () => {
      const current = await store.getJSON(TICK_LOCK_KEY);
      if (!current || current.ownerId !== ownerId) return; // not ours anymore
      if (typeof store.delete === "function") await store.delete(TICK_LOCK_KEY);
      else await store.setJSON(TICK_LOCK_KEY, { ownerId, releasedAt: Date.now(), expiresAt: 0 });
    })();
    await raceStoreOp(inner, timeoutMs, "store lock release");
  } catch { /* lock expires on its own; release is best-effort */ }
}

/* Sanitized tick error for responses/markers: name + short
 * message only, long token-like strings redacted. Never a
 * stack, never a secret value. */
export function sanitizeTickError(err) {
  const name = typeof err?.name === "string" && err.name ? err.name.slice(0, 60) : "Error";
  let message = typeof err?.message === "string" && err.message ? err.message : String(err ?? "unknown error");
  message = message.replace(/[A-Za-z0-9_\-]{32,}/g, "[redacted]").slice(0, 200);
  return { name, message };
}
/* Timeout race for any tick-path store op: a hanging Blobs
 * read/write must surface inside the budget, never eat the
 * function limit and die silently. Timer NOT unref'd: it is
 * the only thing that can settle the race when the op hangs. */
async function raceStoreOp(promise, timeoutMs, label) {
  let timer = null;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`${label} timed out after ${timeoutMs}ms`)),
          Math.max(1, timeoutMs));
      }),
    ]);
  } finally { if (timer) clearTimeout(timer); }
}
async function readTickFailure(store, timeoutMs = null) {
  try {
    const f = timeoutMs === null
      ? await store.getJSON(TICK_FAILURE_KEY)
      : await raceStoreOp(store.getJSON(TICK_FAILURE_KEY), timeoutMs, "store read tick-failure");
    return f && typeof f.lastAttemptAt === "number" ? f : null;
  } catch { return null; }
}
async function readTickAttempt(store, timeoutMs = null) {
  try {
    const a = timeoutMs === null
      ? await store.getJSON(TICK_ATTEMPT_KEY)
      : await raceStoreOp(store.getJSON(TICK_ATTEMPT_KEY), timeoutMs, "store read tick-attempt");
    return a && typeof a.lastAttemptAt === "number" ? a : null;
  } catch { return null; }
}
function lockAttempt(lock) {
  const a = lock?.attempt;
  return a && typeof a.lastAttemptAt === "number" ? a : null;
}
async function readTickLock(store, timeoutMs = null) {
  try {
    return timeoutMs === null
      ? await store.getJSON(TICK_LOCK_KEY)
      : await raceStoreOp(store.getJSON(TICK_LOCK_KEY), timeoutMs, "store read tick-lock");
  } catch { return null; }
}
/* Stale RUNNING attempt: a prior winner claimed, never
 * completed, its lock expired and the attempt is older than
 * the lock TTL. Count not yet past the attempt index (or a
 * RUNNING_CHECKPOINT for it is latest: count moved, run never
 * finalized). Sanitized numbers only. */
function staleAttemptView(attempt, lock, record, now) {
  if (!attempt || attempt.state !== "RUNNING") return null;
  if (lockUnexpired(lock, now)) return null;
  const ageMs = now - attempt.lastAttemptAt;
  if (!(ageMs > TICK_LOCK_TTL_MS)) return null;
  const tickIndex = typeof attempt.tickIndex === "number" ? attempt.tickIndex : null;
  if (tickIndex === null) return null;
  const tickCount = record?.state?.tickCount ?? 0;
  const checkpointLatest = record?.latest?.state === "RUNNING_CHECKPOINT"
    && record.latest.tickIndex === tickIndex;
  if (!(tickCount < tickIndex || checkpointLatest)) return null;
  return { tickIndex, ageMs, trigger: attempt.trigger ?? null, state: "RUNNING" };
}
/* Timeout-raced store write: a hanging plain setJSON must not
 * eat the function budget and die silently. Resolves
 * { ok, error } — never throws. */
async function writeWithTimeout(store, key, value, timeoutMs) {
  let timer = null;
  try {
    await Promise.race([
      store.setJSON(key, value),
      new Promise((_, reject) => {
        // Not unref'd: this timer is the only thing that can
        // settle the race when the write hangs.
        timer = setTimeout(() => reject(new Error(`store write ${key} timed out after ${timeoutMs}ms`)), timeoutMs);
      }),
    ]);
    return { ok: true, error: null };
  } catch (err) {
    return { ok: false, error: sanitizeTickError(err) };
  } finally { if (timer) clearTimeout(timer); }
}
function attemptView(attempt) {
  return attempt ? {
    at: new Date(attempt.lastAttemptAt).toISOString(),
    trigger: attempt.trigger ?? null,
    state: attempt.state ?? "UNKNOWN",
    tickIndex: typeof attempt.tickIndex === "number" ? attempt.tickIndex : null,
  } : null;
}
function failureView(failure) {
  return failure
    ? { at: new Date(failure.lastAttemptAt).toISOString(), trigger: failure.trigger ?? null, error: failure.error ?? null }
    : null;
}

/* Counting fetch: every ATTEMPTED upstream call is charged to
 * the tick budget label before it is made (a failed attempt
 * still burned provider budget), labelled by host. Past the
 * per-tick cap the call is refused locally and the task records
 * NO_DATA — nothing is silently fetched off-budget. */
function countingFetch(deps, budget) {
  const inner = deps.fetchImpl ?? globalThis.fetch;
  return async (url, init) => {
    if (budget.closed) {
      // Deadline passed and the (partial) run is being persisted:
      // a still-running background task must not start new
      // upstream calls that the persisted record cannot count.
      budget.capRefusals += 1;
      throw new Error(`tick deadline passed; no new upstream calls for budget label ${TICK_BUDGET_LABEL}`);
    }
    if (budget.upstreamCalls >= TICK_UPSTREAM_CALL_CAP) {
      budget.capRefusals += 1;
      throw new Error(`tick upstream call cap (${TICK_UPSTREAM_CALL_CAP}) reached for budget label ${TICK_BUDGET_LABEL}`);
    }
    budget.upstreamCalls += 1;
    let host = "UNKNOWN";
    try { host = new URL(String(url)).hostname; } catch { /* keep UNKNOWN */ }
    budget.byHost[host] = (budget.byHost[host] ?? 0) + 1;
    return inner(url, init);
  };
}

/* One server tick. store: { getJSON(key), setJSON(key, value) }
 * plus optional conditional-write primitives for the atomic
 * lock claim (see mti6-bot-runtime-store.mjs).
 * deps: { fetchImpl, coingeckoKey, now, sleep } for tests. */
export async function runServerBotTick(args) {
  // In-process lock first, synchronously: a second tick in the
  // same warm instance is refused before any store read or
  // upstream call. Cross-instance exclusion is the durable lock.
  if (tickInFlight) {
    return {
      ran: false, reason: "LOCKED",
      lockHolderTrigger: null, lockOwnerId: null, lockAcquiredAt: null, lockExpiresAt: null,
      lastFailure: null, lastAttempt: null,
      budgetLabel: TICK_BUDGET_LABEL, upstreamCalls: 0,
      note: "A server bot tick is already running in this instance; no upstream calls were made.",
    };
  }
  tickInFlight = true;
  try {
    return await runTickUnderLock(args);
  } finally {
    tickInFlight = false;
  }
}

function cooldownAnchor(state, failure, attempt = null) {
  const run = typeof state?.lastRunAt === "number" ? state.lastRunAt : 0;
  const attempted = Math.max(
    typeof state?.lastAttemptAt === "number" ? state.lastAttemptAt : 0,
    typeof failure?.lastAttemptAt === "number" ? failure.lastAttemptAt : 0,
    // A killed winner's claim-time marker anchors the cooldown
    // too, so its death cannot be retried into an immediate
    // second upstream burn.
    typeof attempt?.lastAttemptAt === "number" ? attempt.lastAttemptAt : 0);
  return Math.max(run, attempted);
}
function tooSoon(prevState, failure = null, attempt = null, extra = {}) {
  const anchor = cooldownAnchor(prevState, failure, attempt);
  const lastAttemptAt = Math.max(
    typeof failure?.lastAttemptAt === "number" ? failure.lastAttemptAt : 0,
    typeof attempt?.lastAttemptAt === "number" ? attempt.lastAttemptAt : 0,
    typeof prevState?.lastAttemptAt === "number" ? prevState.lastAttemptAt : 0);
  return {
    ran: false,
    reason: "TOO_SOON",
    lastRunAt: typeof prevState?.lastRunAt === "number" ? new Date(prevState.lastRunAt).toISOString() : null,
    lastAttemptAt: lastAttemptAt > 0 ? new Date(lastAttemptAt).toISOString() : null,
    lastFailure: failureView(failure),
    lastAttempt: attemptView(attempt),
    nextAllowedAt: new Date(anchor + MIN_TICK_INTERVAL_MS).toISOString(),
    tickCount: prevState?.tickCount ?? 0,
    staleAttempt: extra.staleAttempt ?? null,
    lockAgeMs: typeof extra.lockAgeMs === "number" ? extra.lockAgeMs : null,
    phaseMs: extra.phaseMs ?? null,
    budgetMs: typeof extra.budgetMs === "number" ? extra.budgetMs : null,
    deadlineMs: null,
    budgetLabel: TICK_BUDGET_LABEL, upstreamCalls: 0,
  };
}
function inCooldown(state, now, failure = null, attempt = null) {
  const anchor = cooldownAnchor(state, failure, attempt);
  return anchor > 0 && now - anchor < MIN_TICK_INTERVAL_MS;
}

async function runTickUnderLock({ store, trigger, deployContext, deps = {} }) {
  const now = deps.now ?? Date.now();
  const budgetMs = typeof deps.tickBudgetMs === "number" && deps.tickBudgetMs > 0
    ? deps.tickBudgetMs : TICK_TOTAL_BUDGET_MS;
  const entryReal = Date.now();
  const elapsedMs = () => Date.now() - entryReal;
  const remainingMs = () => Math.max(0, budgetMs - elapsedMs());
  const phaseMs = { reads: null, claim: null, checkpoint: null, tasks: null, persist: null };
  let phaseStart = Date.now();
  const markPhase = (name) => { phaseMs[name] = Date.now() - phaseStart; phaseStart = Date.now(); };

  // Parallel pre-claim reads, every one timeout-raced against
  // the remaining budget. A runtime-read timeout THROWS (no
  // lock taken, sanitized TICK_FAILED upstream) instead of
  // hanging into a silent function kill.
  let [prevRecord, prevFailure, prevAttempt, priorLock] = await Promise.all([
    readRuntimeRecord(store, remainingMs()),
    readTickFailure(store, remainingMs()),
    readTickAttempt(store, remainingMs()),
    readTickLock(store, remainingMs()),
  ]);
  markPhase("reads");
  let prevState = prevRecord?.state ?? null;
  const priorAttempt = lockAttempt(priorLock);
  // Stale RUNNING recovery candidate (killed winner): marker or
  // lock-embedded attempt, lock expired, aged past TTL.
  const staleAttempt = staleAttemptView(prevAttempt, priorLock, prevRecord, now)
    ?? staleAttemptView(priorAttempt, priorLock, prevRecord, now);
  const lockAgeMs = priorLock && typeof priorLock.acquiredAt === "number"
    ? Math.max(0, now - priorLock.acquiredAt) : null;
  const diag = () => ({ staleAttempt, lockAgeMs, phaseMs: { ...phaseMs }, budgetMs });
  if (inCooldown(prevState, now, prevFailure, prevAttempt)) {
    return tooSoon(prevState, prevFailure, prevAttempt, diag());
  }
  // Killed winner whose marker never landed: its expired lock
  // still carries the attempt. Anchor cooldown on it instead of
  // immediately re-burning upstream on takeover. Within
  // cooldown a stale attempt is reported, not recovered yet.
  if (priorAttempt && !lockUnexpired(priorLock, now)
      && inCooldown(prevState, now, prevFailure, priorAttempt)) {
    return tooSoon(prevState, prevFailure, priorAttempt, diag());
  }
  const ownerId = lockOwnerId(deps);
  const claim = await acquireTickLock(store, {
    ownerId, trigger, now, tickIndex: (prevState?.tickCount ?? 0) + 1,
    timeoutMs: remainingMs(),
  });
  markPhase("claim");
  if (!claim.acquired) {
    // Fresh re-read AFTER the failed claim (parallel,
    // timeout-raced): pre-claim reads are stale by exactly the
    // winner's claim window. Lock-embedded attempt is the
    // fallback when no separate marker exists (marker writes
    // are dropped; the lock record is the attempt evidence).
    const [freshFailure, freshAttempt] = await Promise.all([
      readTickFailure(store, remainingMs()),
      readTickAttempt(store, remainingMs()),
    ]);
    const shownAttempt = freshAttempt ?? lockAttempt(claim.lock);
    return {
      ran: false, reason: "LOCKED",
      lockHolderTrigger: typeof claim.lock?.trigger === "string" ? claim.lock.trigger : null,
      // Non-secret holder instance id + sanitized last failure /
      // attempt, so the cron-scoped caller (which cannot call
      // bots.serverStatus) can see who holds the lock and how
      // the last attempt ended instead of silence.
      lockOwnerId: typeof claim.lock?.ownerId === "string" ? claim.lock.ownerId : null,
      lockAcquiredAt: claim.lock && typeof claim.lock.acquiredAt === "number"
        ? new Date(claim.lock.acquiredAt).toISOString() : null,
      lockExpiresAt: claim.lock && typeof claim.lock.expiresAt === "number"
        ? new Date(claim.lock.expiresAt).toISOString() : null,
      lockAgeMs: claim.lock && typeof claim.lock.acquiredAt === "number"
        ? Math.max(0, now - claim.lock.acquiredAt) : null,
      staleAttempt: staleAttemptView(shownAttempt, claim.lock, prevRecord, now),
      phaseMs: { ...phaseMs },
      budgetMs,
      deadlineMs: null,
      lastFailure: failureView(freshFailure ?? prevFailure),
      lastAttempt: attemptView(shownAttempt),
      tickCount: prevState?.tickCount ?? 0,
      budgetLabel: TICK_BUDGET_LABEL, upstreamCalls: 0,
      note: "Another server bot tick holds the tick lock; no upstream calls were made.",
    };
  }
  // Release on every exit we control: clean persist, cooldown
  // found under the lock, or failure (after persisting the
  // failure marker that carries the cooldown). Only a holder
  // killed outright leaves the lock, and its 90s TTL bounds it.
  let releaseOnExit = false;
  try {
  // One runtime re-read under the lock (timeout-raced): a tick
  // may have completed between the first read and the claim.
  // Failure/attempt re-reads dropped: pre-claim values plus the
  // runtime state anchor cooldown, and our own attempt rides
  // in the lock record, never as a separate marker write.
  prevRecord = await readRuntimeRecord(store, remainingMs());
  prevState = prevRecord?.state ?? null;
  if (inCooldown(prevState, now, prevFailure, prevAttempt)) {
    releaseOnExit = true;
    return tooSoon(prevState, prevFailure, prevAttempt, diag());
  }
  const budget = { label: TICK_BUDGET_LABEL, upstreamCalls: 0, cap: TICK_UPSTREAM_CALL_CAP, capRefusals: 0, byHost: {}, closed: false };
  const tickDeps = { ...deps, fetchImpl: countingFetch(deps, budget) };
  const tickIndex = (prevState?.tickCount ?? 0) + 1;
  const startedAt = new Date(now).toISOString();
  // Recovered stale attempt (past cooldown): recorded on the
  // run; a RUNNING_CHECKPOINT left by the killed winner is
  // finalized in history as PARTIAL_STALE (tasks stay NO_DATA,
  // never claimed complete) before this tick's own run.
  const recoveredStaleAttempt = staleAttempt
    ? { tickIndex: staleAttempt.tickIndex, ageMs: staleAttempt.ageMs } : null;
  const finalizeStale = (history) => (history ?? []).map((r) => (
    recoveredStaleAttempt && r && r.tickIndex === recoveredStaleAttempt.tickIndex
      && r.state === "RUNNING_CHECKPOINT"
      ? { ...r, state: "PARTIAL_STALE", partial: true,
          note: "PARTIAL_STALE: winner was killed after checkpoint; finalized by the next tick. Tasks recorded NO_DATA, never claimed done. Nothing signed, sent, swapped, or earned." }
      : r));
  // Checkpoint persist BEFORE tasks: slim partial run with
  // state.tickCount = tickIndex, timeout-raced <=2s. If this
  // winner is then killed, the count has moved and the
  // checkpoint is honest partial evidence. Final persist
  // overwrites it with the real run (same tickIndex, history
  // deduped by id). A failed checkpoint is recorded, not
  // fatal: tasks + final persist still get their chance.
  const checkpointTasks = TRIBE_PRINCIPALS.map((principal, i) => {
    const { kind, label } = TASK_KINDS[(i + tickIndex) % TASK_KINDS.length];
    return {
      principal, workerId: `${principal}-W${tickIndex}`, kind, label,
      state: "NO_DATA",
      evidence: "Checkpoint before tasks ran; unfinished work recorded NO_DATA, never claimed done.",
      execution: "DISABLED",
    };
  });
  const checkpointRun = {
    id: `server-tick-${tickIndex}`,
    tickIndex, trigger,
    deployContext: deployContext ?? "UNKNOWN",
    supervisor: "STAR",
    state: "RUNNING_CHECKPOINT",
    partial: true,
    startedAt, finishedAt: null,
    tasks: checkpointTasks,
    workers: checkpointTasks.map((t) => ({ workerId: t.workerId, principal: t.principal, kind: t.kind, state: t.state, execution: "DISABLED" })),
    recoveredStaleAttempt,
    budgetMs,
    execution: "DISABLED",
    note: "RUNNING_CHECKPOINT: count moved before tasks; if the winner dies here this partial record is the honest evidence, never a completed tick. Nothing signed, sent, swapped, or earned.",
  };
  const checkpointTimeoutMs = Math.max(1, Math.min(
    TICK_CHECKPOINT_TIMEOUT_MS,
    typeof deps.persistTimeoutMs === "number" ? deps.persistTimeoutMs : TICK_CHECKPOINT_TIMEOUT_MS,
    remainingMs()));
  const checkpoint = await writeWithTimeout(store, "runtime", {
    state: {
      tickCount: tickIndex,
      lastRunAt: now,
      lastAttemptAt: now,
      lastTrigger: trigger,
      lastQuoteUsdc: prevState?.lastQuoteUsdc ?? null,
      budget: {
        label: TICK_BUDGET_LABEL,
        lastTickUpstreamCalls: typeof prevState?.budget?.lastTickUpstreamCalls === "number"
          ? prevState.budget.lastTickUpstreamCalls : null,
        upstreamCallsTotal: typeof prevState?.budget?.upstreamCallsTotal === "number"
          ? prevState.budget.upstreamCallsTotal : null,
        upstreamCallsTotalSince: prevState?.budget?.upstreamCallsTotalSince ?? null,
      },
    },
    latest: checkpointRun,
    history: [checkpointRun, ...finalizeStale(prevRecord?.history)]
      .filter((r, idx, arr) => arr.findIndex((x) => x && r && x.id === r.id) === idx)
      .slice(0, HISTORY_CAP),
  }, checkpointTimeoutMs);
  markPhase("checkpoint");
  const checkpointError = checkpoint.ok ? null : checkpoint.error;
  // Dynamic task deadline: remaining budget minus the persist
  // reserve, floor 500ms, cap TICK_DEADLINE_MS (deps override).
  const deadlineCapMs = typeof deps.tickDeadlineMs === "number" && deps.tickDeadlineMs > 0
    ? deps.tickDeadlineMs : TICK_DEADLINE_MS;
  const deadlineMs = Math.max(Math.min(500, deadlineCapMs), Math.min(deadlineCapMs, remainingMs() - TICK_PERSIST_RESERVE_MS));
  const settledTasks = new Array(TRIBE_PRINCIPALS.length).fill(null);
  const taskPromises = TRIBE_PRINCIPALS.map(async (principal, i) => {
    const { kind, label } = TASK_KINDS[(i + tickIndex) % TASK_KINDS.length];
    let outcome;
    try {
      outcome = await RUNNERS[kind](tickDeps);
    } catch {
      outcome = { state: "NO_DATA", evidence: "Task failed server-side this tick; nothing invented." };
    }
    const candidate = API_DISCOVERY_CATALOG[(i % 3) * 12 + ((Math.floor(i / 3) + (tickIndex - 1) * 4) % 12)]; // 4/domain/tick, full 36 over 3 ticks
    let apiDiscovery;
    try { apiDiscovery = await apiDiscoveryTask(tickDeps, candidate); }
    catch { apiDiscovery = { candidateId: candidate.id, domain: candidate.domain, provider: candidate.provider, costClass: candidate.costClass, supervisor: "STAR", state: "NO_DATA", acquisitionState: "KEYLESS_PROBE_FAILED", evidence: "API discovery task failed server-side; nothing invented.", execution: "DISABLED" }; }
    const harvester = harvesterAssignmentFor(principal, tickIndex);
    const task = {
      principal,
      workerId: `${principal}-W${tickIndex}`,
      kind,
      label,
      state: outcome.state,
      evidence: outcome.evidence,
      apiDiscovery,
      harvester,
      collectionPolicy: LAWFUL_COLLECTION_POLICY,
      recordedTask: { supervisor: "STAR", principal, workerId: `${principal}-W${tickIndex}`,
        harvestLaneId: harvester.laneId, categoryId: harvester.categoryId,
        outcomeState: apiDiscovery.state, acquisitionState: apiDiscovery.acquisitionState,
        policyId: LAWFUL_COLLECTION_POLICY.id, execution: "DISABLED" },
      execution: "DISABLED",
    };
    if (kind === "DEX_PRACTICE_QUOTE") {
      const prevQuote = prevState?.lastQuoteUsdc ?? null;
      task.quoteUsdc = outcome.quoteUsdc ?? null;
      if (outcome.quoteUsdc != null && typeof prevQuote === "number" && prevQuote > 0) {
        const deltaPct = ((outcome.quoteUsdc - prevQuote) / prevQuote) * 100;
        task.practiceSignal = Math.abs(deltaPct) >= 0.5 ? "WOULD_WATCH" : "WOULD_SKIP";
        task.practiceNote = `Practice only: quote moved ${deltaPct >= 0 ? "+" : ""}${deltaPct.toFixed(3)}% since last tick — ${task.practiceSignal}. No order placed, no fill, no P&L claimed.`;
      } else {
        task.practiceSignal = "WOULD_SKIP";
        task.practiceNote = "Practice only: first quote on record, no comparison yet — WOULD_SKIP. No order placed.";
      }
    }
    settledTasks[i] = task;
    return task;
  });
  // Deadline race: persist what finished, record the rest as
  // honest NO_DATA, and close the budget so background tasks
  // cannot start uncounted upstream calls after the persist.
  // Timer NOT unref'd: it must settle the race on its own.
  let deadlineTimer = null;
  const deadlineHit = await Promise.race([
    Promise.all(taskPromises).then(() => false),
    new Promise((resolve) => {
      deadlineTimer = setTimeout(() => resolve(true), deadlineMs);
    }),
  ]);
  if (deadlineTimer) clearTimeout(deadlineTimer);
  budget.closed = true;
  markPhase("tasks");
  const deadlineTaskCount = settledTasks.filter((t) => t === null).length;
  const partial = deadlineHit && deadlineTaskCount > 0;
  const tasks = settledTasks.map((task, i) => {
    if (task) return task;
    const principal = TRIBE_PRINCIPALS[i];
    const { kind, label } = TASK_KINDS[(i + tickIndex) % TASK_KINDS.length];
    const candidate = API_DISCOVERY_CATALOG[(i % 3) * 12 + ((Math.floor(i / 3) + (tickIndex - 1) * 4) % 12)];
    const harvester = harvesterAssignmentFor(principal, tickIndex);
    const apiDiscovery = {
      candidateId: candidate.id, domain: candidate.domain, provider: candidate.provider,
      costClass: candidate.costClass, supervisor: "STAR", state: "NO_DATA",
      acquisitionState: "DEADLINE_EXCEEDED",
      evidence: `Tick deadline (${deadlineMs}ms) passed before this task finished; recorded NO_DATA, nothing invented.`,
      execution: "DISABLED",
    };
    return {
      principal, workerId: `${principal}-W${tickIndex}`, kind, label,
      state: "NO_DATA", deadlineExceeded: true,
      evidence: `Tick deadline (${deadlineMs}ms) passed before ${kind} finished; unfinished work recorded NO_DATA, never claimed done.`,
      apiDiscovery, harvester, collectionPolicy: LAWFUL_COLLECTION_POLICY,
      recordedTask: { supervisor: "STAR", principal, workerId: `${principal}-W${tickIndex}`,
        harvestLaneId: harvester.laneId, categoryId: harvester.categoryId,
        outcomeState: "NO_DATA", acquisitionState: "DEADLINE_EXCEEDED",
        policyId: LAWFUL_COLLECTION_POLICY.id, execution: "DISABLED" },
      execution: "DISABLED",
    };
  });
  const workers = tasks.map((t) => ({ workerId: t.workerId, principal: t.principal, kind: t.kind, state: t.state, execution: "DISABLED" }));
  const run = {
    id: `server-tick-${tickIndex}`,
    tickIndex,
    trigger,
    deployContext: deployContext ?? "UNKNOWN",
    supervisor: "STAR",
    enabledBots: ENABLED_BOTS,
    apiDiscoverySummary: {
      supervisor: "STAR",
      assigned: tasks.length,
      keylessObserved: tasks.filter((t) => t.apiDiscovery?.acquisitionState === "KEYLESS_PROBE_OK").length,
      keylessFailed: tasks.filter((t) => t.apiDiscovery?.acquisitionState === "KEYLESS_PROBE_FAILED").length,
      freeKeyQueued: tasks.filter((t) => t.apiDiscovery?.acquisitionState === "EXISTING_ACCOUNT_CHECK").length,
      domains: { CRYPTO: tasks.filter((t) => t.apiDiscovery?.domain === "CRYPTO").length, EARNINGS: tasks.filter((t) => t.apiDiscovery?.domain === "EARNINGS").length, WORLD: tasks.filter((t) => t.apiDiscovery?.domain === "WORLD").length },
      catalogSize: API_DISCOVERY_CATALOG.length,
      policy: "Keyless probe live; free-key queue existing-account check -> Secure Vault signup -> Netlify env server-only -> live verify. Lawful public collection only: official API/feed/dataset/RSS/node/owner-import first, permitted public page last (terms+robots, human-scale, attributed, cached). No paywall/CAPTCHA/bot-protection bypass, ToS evasion, private harvesting, credential scraping, personal info, card, KYC or paid tier.",
      execution: "DISABLED",
    },
    harvesterSummary: {
      supervisor: "STAR",
      assigned: tasks.length,
      lanesCovered: new Set(tasks.map((t) => t.harvester.laneId)).size,
      laneCount: HARVEST_LANES.length,
      principals: tasks.map((t) => t.principal),
      domains: { CRYPTO: tasks.filter((t) => t.harvester.domain === "CRYPTO").length, EARNINGS: tasks.filter((t) => t.harvester.domain === "EARNINGS").length, WORLD: tasks.filter((t) => t.harvester.domain === "WORLD").length, INFRA: tasks.filter((t) => t.harvester.domain === "INFRA").length },
      rotation: "lane = (principalIndex + tickIndex) mod 12; each principal works every lane over 12 ticks",
      policy: LAWFUL_COLLECTION_POLICY,
      note: "Assignments are recorded tasks supervised by STAR; outcomes are the observed/queued/NO_DATA states in each task record. No activity, data, or earnings beyond those records is claimed.",
      execution: "DISABLED",
    },
    practiceEvidenceSummary: practiceEvidenceSummary(tasks, prevState?.lastQuoteUsdc ?? null),
    upstreamBudget: {
      ...budget,
      note: "Every attempted upstream fetch in this tick counted against the botsTick budget label (by host); cache hits and queued free-key candidates attempt nothing and count 0. Hard per-tick cap enforced before the call.",
      execution: "DISABLED",
    },
    workers,
    startedAt,
    // Real elapsed added to the entry clock: phase timing is
    // measurable instead of finishedAt reusing entry `now`.
    finishedAt: new Date(now + elapsedMs()).toISOString(),
    partial,
    deadlineMs,
    budgetMs,
    phaseMs: { ...phaseMs },
    checkpointError,
    recoveredStaleAttempt,
    staleAttempt: recoveredStaleAttempt,
    deadlineExceededTasks: deadlineTaskCount,
    completedTasks: tasks.length - deadlineTaskCount,
    tasks,
    execution: "DISABLED",
    note: partial
      ? `PARTIAL tick: deadline (${deadlineMs}ms) passed with ${deadlineTaskCount} of ${tasks.length} tasks unfinished, recorded NO_DATA; finished tasks are the observations in their records. Nothing signed, sent, swapped, or earned.`
      : "Server-side practice/research + API discovery/acquisition tick supervised by STAR. Bots observed, probed keyless APIs and queued free-key acquisition; nothing signed, sent, swapped, or earned.",
  };
  // Final persist overwrites the checkpoint (same tickIndex/id,
  // deduped); a recovered stale checkpoint is finalized first.
  const nextHistory = [run, ...finalizeStale(prevRecord?.history)]
    .filter((r, idx, arr) => arr.findIndex((x) => x && r && x.id === r.id) === idx)
    .slice(0, HISTORY_CAP);
  const quoteTask = tasks.find((t) => t.kind === "DEX_PRACTICE_QUOTE");
  const persistTimeoutMs = typeof deps.persistTimeoutMs === "number"
    ? Math.max(1, Math.min(deps.persistTimeoutMs, remainingMs()))
    : Math.max(500, Math.min(TICK_PERSIST_TIMEOUT_MS, remainingMs() - TICK_RELEASE_TIMEOUT_MS));
  const persist = await writeWithTimeout(store, "runtime", {
    state: {
      tickCount: tickIndex,
      lastRunAt: now,
      lastAttemptAt: now,
      lastTrigger: trigger,
      lastQuoteUsdc: quoteTask?.quoteUsdc ?? prevState?.lastQuoteUsdc ?? null,
      budget: {
        label: TICK_BUDGET_LABEL,
        lastTickUpstreamCalls: budget.upstreamCalls,
        // Cumulative counted upstream calls under the label.
        // Legacy state without a total starts from this tick's
        // measured count — earlier uncounted calls stay UNKNOWN,
        // never backfilled as zero-history.
        upstreamCallsTotal: (typeof prevState?.budget?.upstreamCallsTotal === "number"
          ? prevState.budget.upstreamCallsTotal : 0) + budget.upstreamCalls,
        upstreamCallsTotalSince: typeof prevState?.budget?.upstreamCallsTotalSince === "string"
          ? prevState.budget.upstreamCallsTotalSince : startedAt,
      },
    },
    latest: run,
    history: nextHistory,
  }, persistTimeoutMs);
  markPhase("persist");
  run.phaseMs = { ...phaseMs };
  if (!persist.ok) {
    throw new Error(`runtime persist failed (${persist.error.name}: ${persist.error.message})`);
  }
  releaseOnExit = true;
  return {
    ran: true, partial, run,
    // Marker writes dropped (hunt 3); kept null for callers.
    markerError: null,
    checkpointError,
    recoveredStaleAttempt,
    phaseMs: { ...phaseMs }, budgetMs, deadlineMs,
    budgetLabel: TICK_BUDGET_LABEL, upstreamCalls: budget.upstreamCalls,
  };
  } catch (err) {
    // Persist a small failure/cooldown marker (separate key, so
    // it lands even when the big runtime record write is what
    // failed), timeout-raced against remaining budget (min
    // 500ms), then release the lock and rethrow for TICK_FAILED.
    await writeWithTimeout(store, TICK_FAILURE_KEY, {
      lastAttemptAt: now, trigger,
      tickCount: prevState?.tickCount ?? 0,
      error: sanitizeTickError(err),
      execution: "DISABLED",
    }, Math.max(500, Math.min(
      typeof deps.markerTimeoutMs === "number" ? deps.markerTimeoutMs : TICK_MARKER_TIMEOUT_MS,
      remainingMs())));
    releaseOnExit = true;
    throw err;
  } finally {
    if (releaseOnExit) {
      await releaseTickLock(store, ownerId,
        Math.min(TICK_RELEASE_TIMEOUT_MS, Math.max(1, remainingMs())));
    }
  }
}

export async function readServerBotStatus({ store, now = Date.now() }) {
  const record = await readRuntimeRecord(store);
  const failure = await readTickFailure(store);
  const attempt = await readTickAttempt(store);
  const lastFailure = failureView(failure);
  const lastAttempt = attemptView(attempt);
  const state = record?.state ?? null;
  const latest = record?.latest ?? null;
  if (!state || !latest) {
    return {
      state: "NOT_YET_RUN",
      runtime: "NETLIFY_FUNCTION",
      scheduleCron: SCHEDULE_CRON,
      scheduleNote: "Netlify scheduled functions fire only on the published production deploy. Deploy Preview ticks are driven by bots.tick (Muse scheduled worker / manual) until a production or VPS ruling.",
      tickCount: 0,
      lastFailure,
      lastAttempt,
      enabledBots: ENABLED_BOTS,
      practiceEvidence: summarizePracticeHistory([]),
      upstreamBudget: { label: TICK_BUDGET_LABEL, upstreamCallsTotal: null, lastTickUpstreamCalls: null, cap: TICK_UPSTREAM_CALL_CAP },
      lastRunAt: null,
      latest: null,
      execution: "DISABLED",
    };
  }
  const ageMs = now - state.lastRunAt;
  return {
    state: ageMs > 30 * 60 * 1000 ? "STALE" : (state.lastTrigger === "netlify-schedule" ? "RUNNING_ON_SCHEDULE" : "RUNNING_VIA_DRIVER"),
    runtime: "NETLIFY_FUNCTION",
    scheduleCron: SCHEDULE_CRON,
    scheduleNote: "Netlify scheduled functions fire only on the published production deploy. Deploy Preview ticks are driven by bots.tick (Muse scheduled worker / manual) until a production or VPS ruling.",
    tickCount: state.tickCount,
    lastFailure,
    lastAttempt,
    enabledBots: ENABLED_BOTS,
    practiceEvidence: summarizePracticeHistory(record?.history ?? []),
    lastRunAt: new Date(state.lastRunAt).toISOString(),
    lastTrigger: state.lastTrigger ?? "UNKNOWN",
    nextAllowedAt: new Date(state.lastRunAt + MIN_TICK_INTERVAL_MS).toISOString(),
    // null = UNKNOWN for records predating budget counting.
    upstreamBudget: {
      label: TICK_BUDGET_LABEL,
      upstreamCallsTotal: typeof state.budget?.upstreamCallsTotal === "number" ? state.budget.upstreamCallsTotal : null,
      upstreamCallsTotalSince: state.budget?.upstreamCallsTotalSince ?? null,
      lastTickUpstreamCalls: typeof state.budget?.lastTickUpstreamCalls === "number" ? state.budget.lastTickUpstreamCalls : null,
      cap: TICK_UPSTREAM_CALL_CAP,
    },
    latest,
    execution: "DISABLED",
  };
}

/* Gateway handlers (bots.*). storeFactory injected by entry so
 * tests never touch Netlify Blobs. */
export async function handleBotsTick(payload, { storeFactory, deployContext, deps = {} }) {
  if (!isPlainObject(payload)) return fail("INVALID_REQUEST", "bots.tick payload must be an object.", 400);
  for (const banned of ["privateKey", "seedPhrase", "mnemonic", "signedTransaction"]) {
    if (Object.prototype.hasOwnProperty.call(payload, banned)) {
      return fail("READ_ONLY", "bots.tick is practice/research only: \"" + banned + "\" is refused. The server runtime holds no keys and never executes.", 400);
    }
  }
  const bad = unknownKey(payload, new Set(["trigger"]));
  if (bad) return fail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for bots.tick.", 400);
  const trigger = payload.trigger ?? "manual";
  if (!["manual", "muse-cron", "app"].includes(trigger)) {
    return fail("INVALID_REQUEST", "trigger must be manual, muse-cron, or app.", 400);
  }
  let store;
  try {
    store = storeFactory();
  } catch {
    return fail("STORE_UNAVAILABLE", "Server bot store (Netlify Blobs) is unavailable in this context; no tick ran.", 503);
  }
  try {
    const result = await runServerBotTick({ store, trigger, deployContext, deps });
    return envelope(true, "bots", result, null, 200);
  } catch (err) {
    const e = sanitizeTickError(err);
    return fail("TICK_FAILED", `Server bot tick failed (${e.name}: ${e.message}); nothing was recorded as done.`, 502);
  }
}

export async function handleBotsServerStatus(payload, { storeFactory }) {
  if (!isPlainObject(payload)) return fail("INVALID_REQUEST", "bots.serverStatus payload must be an object.", 400);
  const bad = unknownKey(payload, new Set([]));
  if (bad) return fail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for bots.serverStatus.", 400);
  let store;
  try {
    store = storeFactory();
  } catch {
    return envelope(true, "bots", {
      state: "STORE_UNAVAILABLE",
      runtime: "NETLIFY_FUNCTION",
      scheduleCron: SCHEDULE_CRON,
      tickCount: null,
      lastRunAt: null,
      latest: null,
      execution: "DISABLED",
      note: "Netlify Blobs store unavailable in this context; server runtime state is UNKNOWN, never invented.",
    }, null, 200);
  }
  const status = await readServerBotStatus({ store });
  return envelope(true, "bots", status, null, 200);
}

export async function handleBotsServerRuns(payload, { storeFactory }) {
  if (!isPlainObject(payload)) return fail("INVALID_REQUEST", "bots.serverRuns payload must be an object.", 400);
  const bad = unknownKey(payload, new Set(["limit"]));
  if (bad) return fail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for bots.serverRuns.", 400);
  const limit = payload.limit === undefined ? 12 : payload.limit;
  if (!Number.isInteger(limit) || limit < 1 || limit > HISTORY_CAP) {
    return fail("INVALID_REQUEST", `limit must be an integer 1-${HISTORY_CAP}.`, 400);
  }
  let store;
  try {
    store = storeFactory();
  } catch {
    return envelope(true, "bots", { state: "STORE_UNAVAILABLE", runs: [], execution: "DISABLED" }, null, 200);
  }
  const record = await readRuntimeRecord(store);
  const history = record?.history ?? [];
  return envelope(true, "bots", {
    state: Array.isArray(history) && history.length > 0 ? "RECORDED" : "NOT_YET_RUN",
    runs: (Array.isArray(history) ? history : []).slice(0, limit),
    execution: "DISABLED",
  }, null, 200);
}
