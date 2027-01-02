// MTI6-GTADWIY-COCKPIT — server-side gateway (Phase 2: Transitland)
// Runs as a Netlify Function. The browser never talks to a provider
// directly through this file. Phase 2 wires ONE provider — Transitland
// (World Data → Transit/Transportation, Globe branch, NOT Crypto World)
// — behind two narrowly scoped actions, transit.stopsNear and
// transit.departures (owner rulings D1 + D2, 2026-11-17; v1 scope is
// STOPS + DEPARTURES only — no journey routing, no routes/operators
// lookups in this package; those stay unallowlisted until a later
// package with its own ruling).
// The Transitland key is read ONLY from the Netlify dashboard
// environment variable TRANSITLAND_API_KEY (Functions scope). It is
// never logged, never echoed in any response, and never leaves the
// server: it travels only in the server-to-server upstream query
// string. Runtime secrets come ONLY from Netlify dashboard environment
// variables, never from this file, the repo, or frontend code.
// Env read (verified 2026-11-17): this file is a serverless Netlify
// Function (Node runtime), so the documented read is process.env —
// the current Functions syntax for this exact handler shape. The
// Edge Functions (Deno) env-get API does not apply here. Dashboard
// variables apply at deploy time, so the key takes effect on the next
// deploy after it is saved.
//
// STAR (added 2026-11-23, owner's "Give STAR a real brain" package):
// one more narrowly scoped action, star.chat, behind the same
// discipline. The AI provider key is read ONLY from the Netlify
// dashboard environment variable MTI6_STAR_API_KEY; the provider base
// URL and model come from MTI6_STAR_BASE_URL / MTI6_STAR_MODEL with
// OpenRouter defaults (an OpenAI-compatible chat-completions API).
// The key travels only in the server-to-server Authorization header;
// it is never logged, never echoed, and no upstream body is ever
// returned to the client — responses are normalized to { reply,
// model } and errors to static messages. With no key configured,
// star.chat answers NOT_CONFIGURED and the app keeps STAR in its
// honest demo mode.
//
// PIPELINES (added 2026-11-23, owner's "make the pipelines, get the
// APIs" direction): two more narrowly scoped actions behind the
// same discipline — market.prices and the five crypto.* actions
// (CoinGecko: the owner's Demo key from MTI6_COINGECKO_API_KEY first,
// falling back to the existing COINGECKO_API_KEY Netlify variable,
// required — there is no keyless fallback; the key travels only in
// the server-to-server x-cg-demo-api-key header) and geo.geocode
// (a fallback CHAIN:
// Geoapify via MTI6_GEOAPIFY_KEY first, LocationIQ via
// MTI6_LOCATIONIQ_KEY second; with neither configured the action
// answers NOT_CONFIGURED and places nothing). gateway.status now
// reports per-provider configured booleans — env presence only,
// never a value.
//
// FLIGHTS (added 2026-11-25, v227 Living World atmosphere): one
// more narrowly scoped action, flights.nearby, behind the same
// discipline. The upstream is adsb.lol — a keyless community
// ADS-B aggregator. It sends no CORS header, so a browser fetch
// cannot read it; the proxy is the only route. Responses are
// normalized to { aircraft: [...] } with callsign, position,
// altitude, speed and heading only; the upstream body is never
// echoed. OpenSky was probed twice and is unreachable from this
// host (000/timeout both times); adsb.lol was verified live
// (27–28 aircraft near NYC). Weather stays out of the proxy:
// Met Norway (locationforecast compact) sends ACAO * and is
// fetched directly from the browser.
//
// CAMERAS (added 2026-11-25, v233 CCTV on the map — the owner's
// "Add cctv and other sources like that to our map too"): one
// more narrowly scoped action, cameras.nyc, behind the same
// discipline. The upstream is the NYCDOT traffic-camera list —
// a keyless public feed (name, position, area, online flag,
// snapshot image URL per camera). It sends no CORS header, so
// a browser fetch cannot read the list; the proxy is the only
// route. The action takes no parameters and returns online
// cameras only, normalized to { id, name, lat, lon, area,
// imageUrl }; the upstream body is never echoed. The snapshot
// images themselves are plain <img> loads from the browser
// (display needs no CORS). USGS earthquakes stay out of the
// proxy: the feed sends ACAO * and is fetched directly. The
// ISS position API (api.open-notify.org) was probed twice and
// is unreachable from this host (fetch failed both times);
// Windy webcams are WIRED (v251, F6 — cameras.windy below):
// the free key lives in Netlify as MTI6_WINDY_API_KEY and the
// proxy queries the v3 list endpoint near the map centre.
// Verified against Windy's public docs 2026-11-26: the v3 path
// is /webcams/api/v3/webcams (NOT /api/webcams/v3/webcams) and
// free-tier image URLs expire after 10 minutes (NOT 15) —
// the client re-queries for a fresh snapshot.
//
// DISASTERS + CALIFORNIA CAMERAS (added 2026-11-25, v234 —
// the owner's "every state city and country cameras too" and
// "hurricanes, volcano, tornados, everything"): two more
// narrowly scoped actions. disasters.gdacs reads the GDACS
// global disaster list (keyless; sends no CORS header, so the
// proxy is the only route) and normalizes it to { id, type,
// name, country, alertlevel, alertscore, iscurrent, fromdate,
// todate, severitytext, lat, lon, reportUrl } — tropical
// cyclones, volcanoes, floods, wildfires, earthquakes and
// droughts, current and recent (each pin carries its dates).
// NWS severe alerts (tornadoes, hurricanes, severe storms)
// are fetched DIRECTLY by the browser — api.weather.gov sends
// ACAO * — at the map centre point, and stay out of the proxy.
// cameras.california reads the Caltrans CCTV ArcGIS
// FeatureServer (keyless public data; sends no CORS header)
// with a validated bounding box, and returns in-service
// cameras with a snapshot image URL only. 511NY needs a free
// developer key (request form, weekly review) and is NOT
// wired; the German Autobahn webcam API answers 200 but
// returns zero webcams on every road probed (A1/A3/A7/A9),
// so it is NOT wired either.
//
// MORE CAMERA STATES (added 2026-11-25, v236 — the owner's
// "scrape the web for all thing we need"): the ArcGIS portal
// search for "traffic cameras" turned up state camera services
// across the US and beyond. The ones that verified keyless
// from the shell are wired DIRECTLY by the browser (they send
// ACAO *): Kentucky (KYTC), Oregon (TripCheck), Iowa, Illinois,
// Washington (WashDOT ArcGIS — the images.wsdot.wa.gov
// snapshots are public, so the WSDOT AccessCode key is no
// longer needed), Missouri (HLS video links), Austin TX,
// Montgomery County TX (feed links), Ontario (511on.ca PNGs),
// New Zealand (NZTA). MARYLAND is the one exception here: the
// MDOT SHA CHART MapServer sends no CORS header, so it gets a
// narrow proxy action, cameras.maryland, same bbox discipline
// as California. Maryland and Missouri serve VIDEO (HLS /
// GetVideo), not stills — the client shows them as links.
// NOT wired: Hawaii (its ArcGIS service requires a token),
// Utah + DC (camera inventories with no viewable feed), New
// Orleans (the list is red-light / speed enforcement cameras,
// not CCTV), Portland OR layer 83 (unreachable from this host),
// the IBI 511 mapIcons route (az511 + fl511 return 000 from
// this host — the FL511 ArcGIS layer already covers Florida).

// OWNER LOCK (added 2026-11-25, v248 part 1 — the owner's gate for
// the whole app): two narrowly scoped actions behind the same
// discipline — appLock.status (reports only whether a lock is
// configured) and appLock.verify (checks one password against the
// stored secret). The stored secret is read ONLY from Netlify
// dashboard environment variables (Functions scope), in either of
// two forms — MTI6_APP_LOCK_HASH (SHA-256 hex of the password,
// preferred when set) or MTI6_APP_LOCK_PASSWORD (the password
// itself, as a secret; the proxy hashes it server-side with SHA-256
// and compares constant-time — added v250, because the hash cannot
// be produced without seeing the password, and the password must
// never be seen, copied, or written anywhere by anyone except the
// owner). The plain password is NEVER stored in the repo, the
// frontend, or this file. verify answers { ok: true/false } only —
// never the hash, never the password, never a reason that leaks
// which part failed, and it answers ok:false (not an error) when no
// lock is configured, so the endpoint cannot distinguish "no lock"
// from "wrong password".
// The Google step of the lock is client-side (Google Identity
// Services email vs the owner's address) and never touches this file.

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { envelope, fail, isPlainObject, unknownKey, MAX_BODY_BYTES, validSecretBaseUrl, parseRetryAfterMs } from "./mti6-proxy-shared.mjs";
import { handleTransit } from "./mti6-proxy-transit.mjs";
import { handleStarChat } from "./mti6-proxy-star.mjs";
import { handleMarketPrices, handleSimplePrice, handleCoinMarkets, handleCoin, handleMarketChart, handleSearch, handleGeocode } from "./mti6-proxy-pipelines.mjs";
import { handleFlightsNearby, handleDisastersGdacs } from "./mti6-proxy-flights.mjs";
import { handleCamerasNyc, handleCamerasCalifornia, handleCamerasMaryland, handleCamerasLouisiana, handleCamerasUtah } from "./mti6-proxy-cameras.mjs";
import { handleKeylessCameras } from "./mti6-proxy-cameras-keyless.mjs";
import { handleCamerasWindy, handleStreamsTwitch } from "./mti6-proxy-windy-twitch.mjs";
import { handleBrowserFetch } from "./mti6-proxy-browser.mjs";
import { handleFxRates, handleNativeBalance } from "./mti6-proxy-fx-onchain.mjs";
import { handleDnsLookup } from "./mti6-proxy-dns.mjs";
import { handleOsmGeocode, handleOsmReverse } from "./mti6-proxy-osm.mjs";
import { handleArrowSpaceSearch } from "./mti6-proxy-arrowspace.mjs";
import { decide as guardDecide, createMemoryStore as createGuardStore, noteUpstream429, noteUpstream402, resolveGuardMode, ACTION_PROVIDER } from "./mti6-proxy-guard.mjs";
import { createBudgetStore, metersStatus } from "./mti6-proxy-meters.mjs";
import { handleCoinbaseViewOnly, readCoinbaseConfig } from "./mti6-proxy-coinbase.mjs";
import { handleLifiEarnVaults } from "./mti6-proxy-lifi-earn.mjs";
import { handleAssemblyAiTranscribe, readAssemblyAiConfig } from "./mti6-proxy-assemblyai.mjs";
import { handleMapboxGeocode, handleNvidiaChat, readMapboxNvidiaEnv } from "./mti6-proxy-mapbox-nvidia.mjs";
import { handleGithubRepoIntel } from "./mti6-proxy-github.mjs";
import { handleJupiterQuote } from "./mti6-proxy-jupiter.mjs";
import { handleSolanaBalance, handleSolanaTokenAccounts, handleSolanaNetworkStatus } from "./mti6-proxy-helius.mjs";
import { handleRpcFederation } from "./mti6-proxy-rpc.mjs";
import { handleCmcKeyInfo, handleCmcQuotesLatest, handleCmcListingsLatest, handleCmcGlobalMetrics } from "./mti6-proxy-cmc.mjs";
import { handleLifiQuote, handleRelayQuote, handleOpenAqLocations, handleNasaFirmsArea } from "./mti6-proxy-freequeue.mjs";
import { handleGroqChat, handleOpenWeatherCurrent, handleDexPaprikaToken, handleAlphaVantageQuote, handleFinnhubQuote, handleSerpApiSearch, handleGuardianSearch, handleCesiumStatus, handleCesiumToken, handleEdenAiModels, handleOllamaModels, handleHuggingFaceModels, handleNytTopStories, handleOpenChargeMapPoi, handleNrelStations, handleNpsParks, handleGNewsTopHeadlines, handleFredSeries, handleEiaPrices, handleRidbFacilities, handleCongressBills, handleCourtListenerSearch, handleUsdaCounts, handleCensusPopulation } from "./mti6-proxy-newapis.mjs";
import { handleFinnhubWsSnapshot, parseRelayBase } from "./mti6-proxy-wsrelay.mjs";
import { createOutcomeMeter, summarizeFull, buildFullRows, extractOutcomeSignals } from "./mti6-proxy-full.mjs";
import { handleSovereignPermissions, handleSovereignRoute, handleSovereignHealth, handleSovereignCache, handleSovereignPrices } from "./mti6-proxy-sovereign.mjs";
import { handleAcquisitionPriority, handleAcquisitionVault, handleAcquisitionHarvesters, handleAcquisitionArchive, handleAcquisitionPolicy, handleAcquisitionCache, handleAcquisitionRefresh } from "./mti6-proxy-acquisition.mjs";
import { handleBotsTick, handleBotsServerStatus, handleBotsServerRuns } from "./mti6-bot-runtime-core.mjs";
import { botRuntimeStore } from "./mti6-bot-runtime-store.mjs";
import { createDurableFlashGate } from "./mti6-proxy-flash-gate.mjs";
import { validateSessionPolicy } from "./mti6-proxy-session-policy.mjs";
import { handleOracleFreshness } from "./mti6-oracle-freshness.mjs";
import { handlePaperArena } from "./mti6-paper-arena.mjs";
import { handleCloudMemory, makeCloudMemoryStore } from "./mti6-cloud-memory.mjs";
import { getStore } from "@netlify/blobs";
import { handleCatalogLeg, handleNasaApod, handleNswCameras, handleTomTomFlow, handleKeylessLeg, universalRoute, universalProbe, universalStatus } from "./mti6-proxy-universal.mjs";
import { handleKeylessDbLeg } from "./mti6-proxy-keylessdb.mjs";
import { handleKeylessKnowledgeLeg } from "./mti6-proxy-keyless-knowledge.mjs";
import { handleKeylessGetBLeg } from "./mti6-proxy-keyless-getb.mjs";
import { handleKeylessGet2BLeg } from "./mti6-proxy-keyless-get2b.mjs";
import { handleKeylessGet3BLeg } from "./mti6-proxy-keyless-get3b.mjs";
import { handleKeylessGet3CLeg } from "./mti6-proxy-keyless-get3c.mjs";
import { parseBotHalt, haltForAction, ownerWriteDecision, resolveOwnerWritesMode,
  originContentTypeDecision, mintOwnerSession, verifyOwnerSession,
  auditRecord, resolveClientIp } from "./mti6-bot-security.mjs";
import { handleResearch2928MarketsLeg } from "./mti6-proxy-research2928-markets.mjs";
import { handleResearch2928CamerasLeg } from "./mti6-proxy-research2928-cameras.mjs";
import { handleResearch2928SecurityLeg } from "./mti6-proxy-research2928-security.mjs";
import { handleResearch2928WorldcamsLeg } from "./mti6-proxy-research2928-worldcams.mjs";
import { handleWorldcams2SaNaLeg } from "./mti6-proxy-worldcams2-sa-na.mjs";
import { handleWorldcams2EuLeg } from "./mti6-proxy-worldcams2-eu.mjs";
import { handleResearch30Leg } from "./mti6-proxy-research30.mjs";
import { handleKeyless20270101Leg } from "./mti6-proxy-keyless20270101.mjs";
import { handleBartMbtaGtfsRtLeg } from "./mti6-proxy-bart-mbta-gtfsrt.mjs";

const STAR_DEFAULT_BASE_URL = "https://openrouter.ai/api/v1";
// v244 (2026-11-25): v242's default google/gemma-4-31b-it:free
// exists and is configured, but the 5:27 PM live check answered
// RATE_LIMITED (upstream 429, no retry-after) on a call and one
// retry — the free model is rate-limited at the provider right
// now. The default switches to a different free model family,
// nvidia/nemotron-3.5-lightning:free, verified live on the public
// models list the same day ($0 prompt/completion). Honest caveat:
// if the 429 is a shared daily free-tier cap per key, a different
// free model may hit the same wall — this is a model switch, not
// a guarantee the limit lifts. MTI6_STAR_MODEL still overrides
// it when set.
const STAR_DEFAULT_MODEL = "nvidia/nemotron-3.5-lightning:free";

// Control Plane auth-gate seam (P1, U25(c)) — testable, non-enforcing.
// The gate is DISABLED by explicit flag: U25(c) Google identity is not
// provisioned, so no client could satisfy an enforced boundary yet.
// requireControlPlaneAuth() returns the would-be decision; with the
// flag off it always allows. When a later package flips enforcement
// on (only after Google identity is provisioned and a client is
// proven to pass the gate), the seam verifies the Bearer JWT and
// denies with AUTH_REQUIRED when it is missing or unverifiable —
// fail-closed, never an unverified allow.
//
// F1 (2026-12-07): the Worker gate and this proxy gate must flip IN
// STEP. One enforced gate rejects traffic the other end still sends
// unauthenticated — flipping either one alone breaks STAR and
// Transitland. The Transitland leg (server-to-server from this proxy,
// no user token) has no identity decision yet: Control Plane service
// token vs a server-side-only allowlisted path is an OPEN DECISION
// (Foundation MAP §8 / Knowledge Pack §1.4 step 3). Do not enforce
// before it is settled.
const CONTROL_PLANE_AUTH_ENFORCED = false;

// Gateway guard (observe 2026-12-18; ratecap/enforce unclamped
// 2026-12-29, Daniel "do necessary API gating").
// MTI6_GATEWAY_AUTH_MODE=off|observe|ratecap|enforce is honored
// as set in Netlify; unset/invalid defaults to "observe" (a
// default ratecap would cap Daniel at public per-IP limits while
// the client does not reliably present an owner session — flip
// the env var to arm it). Kill switch: MTI6_GATEWAY_GUARD=off
// (or MTI6_GATEWAY_AUTH_MODE=off). Enforce degrades to ratecap
// when no owner verifier (Control Plane URL) is configured, so
// nobody — Daniel included — can be locked out by a bare env
// flip. Decisions are logged (action/decision/provider/alerts
// only; never token or IP).
const guardStore = createGuardStore();
// Durable budget seam (2026-12-29): decide() is synchronous over
// per-instance memory; the dispatcher best-effort merge-restores
// a Blobs snapshot once per warm instance and re-persists it
// throttled (provider day counters + circuits only — per-IP
// keys are never persisted). Every failure is fail-open to
// per-instance counting; this is best-effort, NOT a hard global
// cap (concurrent instances diverge, last writer wins).
const GUARD_SNAPSHOT_KEY = "guard-snapshot-v1";
const GUARD_PERSIST_THROTTLE_MS = 30000;
let guardRestorePromise = null;
let guardDurableState = "PER_INSTANCE_ONLY"; // -> BEST_EFFORT_BLOBS once a read/write lands
let guardRestored = false;
let guardLastPersistAt = 0;
function guardBlobsStore() {
  return getStore({ name: "mti6-gateway-guard", consistency: "strong" });
}
async function ensureGuardRestored() {
  if (!guardRestorePromise) {
    guardRestorePromise = (async () => {
      try {
        const snap = await guardBlobsStore().get(GUARD_SNAPSHOT_KEY, { type: "json" });
        if (snap) guardRestored = guardStore.restore(snap).restored;
        guardDurableState = "BEST_EFFORT_BLOBS";
      } catch { guardDurableState = "PER_INSTANCE_ONLY"; /* fail-open */ }
    })();
  }
  return guardRestorePromise;
}
async function persistGuardSnapshot(force = false) {
  const nowMs = Date.now();
  if (!force && nowMs - guardLastPersistAt < GUARD_PERSIST_THROTTLE_MS) return;
  guardLastPersistAt = nowMs;
  try {
    await guardBlobsStore().setJSON(GUARD_SNAPSHOT_KEY,
      guardStore.snapshot({ durableOnly: true, now: nowMs }));
    guardDurableState = "BEST_EFFORT_BLOBS";
  } catch { guardDurableState = "PER_INSTANCE_ONLY"; /* fail-open */ }
}
const budgetStore = createBudgetStore();
// Slice B/C (lane03): outcome metering + durable per-instance shards +
// derived FULL. Observe only: fail-open, denies nothing, auth NOT
// enforced. Blobs adapter lazy so local/no-context runs stay honest
// STORE_UNAVAILABLE instead of throwing into dispatch.
const outcomeMeter = createOutcomeMeter({
  instanceId: "i" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
  store: {
    get: async (k) => getStore({ name: "mti6-gateway-meters", consistency: "strong" }).get(k, { type: "json" }),
    set: async (k, v) => getStore({ name: "mti6-gateway-meters", consistency: "strong" }).setJSON(k, v),
    list: async (prefix) => (await getStore({ name: "mti6-gateway-meters", consistency: "strong" }).list({ prefix })).blobs.map((b) => b.key),
  },
});
let lastGuardAlerts = [];
function guardMode() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  return resolveGuardMode(env);
}
// Lane E edge/tick gate (2026-12-29): env NAMES only, values in
// Netlify Functions scope, never logged/echoed. The edge gate
// (netlify/edge-functions/mti6-edge-gate.js) makes the preview
// private to humans (Basic) and admits the cron secret for
// POST bots.tick trigger "muse-cron" only. This function
// re-verifies both legs (defense in depth): a valid cron header
// counts as owner for the guard (reserve budget, no per-IP cap;
// provider hard budget + tick lock/cooldown/cap still apply),
// and x-mti6-edge-owner counts only when the edge credentials
// are configured here too — the edge strips inbound copies on
// /*, so an unconfigured deployment can never be spoofed by
// sending the header directly. When the cron secret is armed,
// bots.tick without cron/edge-owner/owner-session is 401 in
// every guard mode (arming the secret is the intent; the guard
// kill switch does not reopen the tick). Unarmed = legacy
// ratecap-budget-only tick, reported honestly in gateway.status.
function readEdgeTickEnv() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  const pick = (v) => (typeof v === "string" && v.length > 0 ? v : null);
  return {
    edgeUser: pick(env.MTI6_EDGE_GATE_USER),
    edgePassword: pick(env.MTI6_EDGE_GATE_PASSWORD),
    cronSecret: (() => { const v = pick(env.MTI6_BOT_TICK_CRON_SECRET); return v !== null && v.length >= 32 ? v : null; })(),
  };
}
function secretHeaderEqual(presented, expected) {
  if (typeof presented !== "string" || presented.length === 0 ||
      typeof expected !== "string" || expected.length === 0) return false;
  const a = createHash("sha256").update(presented, "utf8").digest();
  const b = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(a, b);
}
// WS relay consumer config (lane01): Netlify env only, never browser.
// Absent until Railway deploy tap + secure env placement; leg answers
// NOT_CONFIGURED, CCC stays NOT_CONNECTED, finnhub.quote fallback DELAYED.
function readWsRelayConfig() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  const pick = (v) => { const t = typeof v === "string" ? v.trim() : ""; return t.length > 0 ? t : null; };
  return { url: pick(env.MTI6_WS_RELAY_URL), token: pick(env.MTI6_WS_RELAY_TOKEN) };
}
const appLockThrottle = { failures: 0, lockedUntil: 0 };
// Lane C: per-IP-hash appLock buckets (global bucket above stays as a
// backstop, raised so one attacker cannot lock Daniel out alone).
const appLockByIp = new Map();
// Lane C audit: hash-chained structured log lines for security
// decisions (halt/owner-write/injection/status-projection). Chain
// head is per warm instance; Dec 31 durability seam: each record is
// also appended best-effort to Blobs under its own hash key
// (audit/<hash>) — append-only by construction, no read-modify-write
// race, prevHash links records across instances. Fire-and-forget:
// audit never breaks or delays dispatch; a failed append leaves the
// log line as evidence. MTI6_AUDIT_BLOBS=off disables the append.
// No raw prompts, passwords, tokens, or IPs — action/code/band only.
let __auditPrevHash = "GENESIS";
function securityAudit(action, result, reason) {
  try {
    const rec = auditRecord({ at: Date.now(), actor: { kind: "gateway" },
      action, target: { kind: "gateway" }, result, reason,
      inputs: {}, outputs: {}, prevHash: __auditPrevHash },
      (x) => createHash("sha256").update(x, "utf8").digest("hex"));
    __auditPrevHash = rec.hash;
    console.log(JSON.stringify({ source: "mti6-security-audit", ...rec }));
    if (envOf().MTI6_AUDIT_BLOBS !== "off") {
      try {
        const p = getStore({ name: "mti6-security-audit", consistency: "strong" })
          .setJSON("audit/" + rec.hash, rec);
        if (p && typeof p.catch === "function") p.catch(() => {});
      } catch { /* Blobs unavailable (local/test): log line stands */ }
    }
  } catch { /* audit never breaks dispatch */ }
}
function envOf() { return typeof process !== "undefined" && process.env ? process.env : {}; }
function ownerSessionSecret() {
  const v = envOf().MTI6_OWNER_SESSION_SECRET;
  return typeof v === "string" && v.length >= 32 ? v : null;
}
const __hmacHex = (secret, msg) => createHmac("sha256", secret).update(msg, "utf8").digest("hex");
const __timingEqHex = (a, b) => {
  const ba = Buffer.from(String(a), "hex"), bb = Buffer.from(String(b), "hex");
  return ba.length === bb.length && ba.length > 0 && timingSafeEqual(ba, bb);
};
function localOwnerSessionVerified(req) {
  const auth = req && req.headers ? (req.headers.get("Authorization") || "") : "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  return verifyOwnerSession(ownerSessionSecret(), token, Date.now(), __hmacHex, __timingEqHex);
}
// Integration 2026-12-29 (Lanes C+E unified): ONE cron secret env
// name everywhere — MTI6_BOT_TICK_CRON_SECRET (edge gate, this
// function, cron secret store). Lane C's MTI6_BOT_TICK_SECRET name
// is retired; do not set it. Owner writes are "armed" only when a
// verification path exists: owner-session secret (>=32), cron
// secret (>=32), edge-gate credentials, or a Control Plane
// verifier. Before any of those is armed, owner writes pass
// through in observe-unarmed mode (audited WOULD_DENY, reported in
// gateway.status) so a bare deploy cannot lock Daniel out of
// bots.tick/paper/browser/cesium/coinbase before the secret step.
// Arming any path flips the default to enforce; explicit
// MTI6_OWNER_WRITES_MODE=observe remains the documented escape,
// explicit =enforce enforces even unarmed (owner's choice).
function ownerWritesArmed() {
  const et = readEdgeTickEnv();
  return ownerSessionSecret() !== null || et.cronSecret !== null ||
    (et.edgeUser !== null && et.edgePassword !== null) ||
    validControlPlaneUrl(readControlPlaneUrl()) !== null;
}
function cronSecretVerified(req) {
  const expected = envOf().MTI6_BOT_TICK_CRON_SECRET;
  if (typeof expected !== "string" || expected.length < 32) return false;
  const given = req && req.headers ? (req.headers.get("x-mti6-cron-secret") || "") : "";
  if (!given) return false;
  const a = createHash("sha256").update(given, "utf8").digest();
  const b = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(a, b);
}
async function requireControlPlaneAuth(req) {
  if (!CONTROL_PLANE_AUTH_ENFORCED) {
    return { enforced: false, allowed: true, decision: "ALLOW_UNENFORCED", reason: "U25(c) identity not provisioned" };
  }
  const auth = req && req.headers ? (req.headers.get("Authorization") || "") : "";
  const token = auth.startsWith("Bearer ") ? auth.slice("Bearer ".length) : "";
  if (!token) {
    return { enforced: true, allowed: false, code: "AUTH_REQUIRED", decision: "DENY_NO_TOKEN", reason: "No bearer token was supplied." };
  }
  return { enforced: true, allowed: false, code: "AUTH_REQUIRED", decision: "DENY_NOT_PROVISIONED", reason: "JWT verification is designed but not yet implemented for this proxy." };
}

// Browser-fetch hardening (2026-12-08): browser.fetch ALWAYS
// requires a valid owner session, regardless of the global gate
// above — same shape as F4 R1 ledger hardening. The proxy holds no
// session secret; it verifies the bearer server-to-server against
// the Control Plane auth.status (signature + live session row +
// revocation decided there). Fail-closed on every path: no token,
// no Control Plane URL configured, unreachable, or not
// authenticated all deny. Stage 0 stays disabled client-side;
// this only closes the gateway bypass.
function readControlPlaneUrl() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  const v = env.MTI6_CONTROL_PLANE_URL || env.VITE_MTI6_CONTROL_PLANE_URL;
  return typeof v === "string" && v.trim().length > 0 ? v.trim().replace(/\/+$/, "") : null;
}

// The owner session token is sent to this URL: only https to a
// public host (or loopback http for local development), no
// embedded credentials, query, or fragment. A private/metadata
// https host fails closed — the token must never be POSTed into
// an internal address because an env var was mis-set.
function validControlPlaneUrl(raw) {
  return validSecretBaseUrl(raw, { allowLoopbackHttp: true });
}

export async function requireOwnerSessionForBrowserFetch(req, deps = {}) {
  const auth = req && req.headers ? (req.headers.get("Authorization") || "") : "";
  const token = auth.startsWith("Bearer ") ? auth.slice("Bearer ".length) : "";
  if (!token || token.length > 8192 || /\s/.test(token)) return { allowed: false, code: "AUTH_REQUIRED", reason: "browser.fetch requires a valid owner session." };
  const cpUrl = validControlPlaneUrl(deps.controlPlaneUrl !== undefined ? deps.controlPlaneUrl : readControlPlaneUrl());
  if (!cpUrl) return { allowed: false, code: "AUTH_REQUIRED", reason: "Control Plane is not configured for session verification." };
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  if (typeof fetchImpl !== "function") return { allowed: false, code: "AUTH_REQUIRED", reason: "Owner session could not be verified." };
  let res;
  try {
    res = await fetchImpl(cpUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify({ action: "auth.status" }),
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    return { allowed: false, code: "AUTH_REQUIRED", reason: "Owner session could not be verified." };
  }
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  if (!res.ok || !data || data.ok !== true || !data.data || data.data.authenticated !== true) {
    return { allowed: false, code: "AUTH_REQUIRED", reason: "Owner session is not valid." };
  }
  return { allowed: true };
}

function readTransitlandKey() {
  const v = typeof process !== "undefined" && process.env
    ? process.env.TRANSITLAND_API_KEY
    : undefined;
  return typeof v === "string" && v.length > 0 ? v : null;
}

// Owner lock (v248): the SHA-256 hex of the app password, from the
// Netlify dashboard environment variable MTI6_APP_LOCK_HASH only.
// Never logged, never echoed, never returned to the client.
function readAppLockHash() {
  const v = typeof process !== "undefined" && process.env
    ? process.env.MTI6_APP_LOCK_HASH
    : undefined;
  return typeof v === "string" && v.length > 0 ? v : null;
}

// Owner lock (v250): the app password itself, from the Netlify
// dashboard environment variable MTI6_APP_LOCK_PASSWORD (Functions
// scope, secret). The fallback when no hash is set — the hash cannot
// be produced without seeing the password, and the password must
// never be seen by anyone except the owner. Never logged, never
// echoed, never returned to the client; hashed server-side only.
function readAppLockPassword() {
  const v = typeof process !== "undefined" && process.env
    ? process.env.MTI6_APP_LOCK_PASSWORD
    : undefined;
  return typeof v === "string" && v.length > 0 ? v : null;
}

// Owner lock (v250): configured when EITHER stored form is set —
// the SHA-256 hex (preferred) or the password secret. Presence only,
// never a value.
function isAppLockConfigured() {
  return readAppLockHash() !== null || readAppLockPassword() !== null;
}

const APP_LOCK_HASH_HEX_RE = /^[0-9a-fA-F]{64}$/;

// Server-side password check for appLock.verify. Hashes the supplied
// password with SHA-256 and compares against the stored secret with
// a constant-time compare. The stored secret is the SHA-256 hex when
// MTI6_APP_LOCK_HASH is set (preferred); otherwise the password
// secret MTI6_APP_LOCK_PASSWORD is hashed server-side first and
// compared the same way. Returns false for every failure mode —
// missing secret, malformed hash, wrong password — with no reason, so
// the caller cannot learn which part failed.
function verifyAppLockPassword(password) {
  const rawHash = readAppLockHash();
  const storedHash = rawHash !== null ? rawHash.trim() : null;
  if (storedHash !== null && APP_LOCK_HASH_HEX_RE.test(storedHash)) {
    const expected = Buffer.from(storedHash, "hex");
    const actual = createHash("sha256").update(password, "utf8").digest();
    if (expected.length !== actual.length) return false;
    return timingSafeEqual(expected, actual);
  }
  const storedPassword = readAppLockPassword();
  // A whitespace-only stored password is a misconfiguration, not
  // a guessable one-space password: configured (lock stays up),
  // never verifiable.
  if (storedPassword === null || storedPassword.trim().length === 0) return false;
  const expected = createHash("sha256").update(storedPassword, "utf8").digest();
  const actual = createHash("sha256").update(password, "utf8").digest();
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}

// Server-side validation for appLock.verify. Returns { password } on
// success or { error } (a Response) on failure. No hash comparison
// happens for invalid input.
function validateAppLockVerify(payload) {
  if (!isPlainObject(payload)) {
    return { error: fail("INVALID_REQUEST", "appLock.verify payload must be an object.", 400, "appLock") };
  }
  const bad = unknownKey(payload, new Set(["password"]));
  if (bad) {
    return { error: fail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for appLock.verify.", 400, "appLock") };
  }
  if (typeof payload.password !== "string" || payload.password.length < 1 || payload.password.length > 1024) {
    return { error: fail("INVALID_REQUEST", "password must be a string of 1 to 1024 characters.", 400, "appLock") };
  }
  return { password: payload.password };
}

function readStarConfig() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  const apiKey = typeof env.MTI6_STAR_API_KEY === "string" && env.MTI6_STAR_API_KEY.length > 0
    ? env.MTI6_STAR_API_KEY
    : null;
  // The STAR key travels in an Authorization header to baseUrl:
  // an env override must be https to a public host with no
  // embedded credentials/query/fragment, or the leg is honestly
  // NOT_CONFIGURED (never a silent fallback, never key-to-SSRF).
  const baseUrlRaw = typeof env.MTI6_STAR_BASE_URL === "string" && env.MTI6_STAR_BASE_URL.trim().length > 0
    ? env.MTI6_STAR_BASE_URL
    : STAR_DEFAULT_BASE_URL;
  const baseUrl = validSecretBaseUrl(baseUrlRaw);
  const model = typeof env.MTI6_STAR_MODEL === "string" && env.MTI6_STAR_MODEL.length > 0
    ? env.MTI6_STAR_MODEL
    : STAR_DEFAULT_MODEL;
  return { apiKey, baseUrl, model,
    configured: apiKey !== null && baseUrl !== null,
    baseUrlInvalid: baseUrl === null };
}

// Literal env reads (one named variable per provider) so the
// posture generator can mechanically extract every env NAME this
// file reads — no dynamic lookups.
function readStarProviderKeys() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  const pick = (v) => (typeof v === "string" && v.length > 0 ? v : null);
  return {
    openrouter: pick(env.MTI6_STAR_API_KEY),
    anthropic: pick(env.ANTHROPIC_API_KEY),
    gemini: pick(env.GEMINI_API_KEY)
  };
}

// Literal env reads (one named variable per provider) so the
// posture generator can mechanically extract every env NAME this
// file reads — no dynamic lookups.
function readPipelineKeys() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  const pick = (v) => (typeof v === "string" && v.length > 0 ? v : null);
  return {
    coingecko: pick(env.MTI6_COINGECKO_API_KEY) || pick(env.COINGECKO_API_KEY),
    geoapify: pick(env.MTI6_GEOAPIFY_KEY),
    locationiq: pick(env.MTI6_LOCATIONIQ_KEY)
  };
}

// Literal env reads (one named variable per provider) so the
// posture generator can mechanically extract every env NAME this
// file reads — no dynamic lookups.
function readWindyKey() {
  const v = typeof process !== "undefined" && process.env
    ? process.env.MTI6_WINDY_API_KEY
    : undefined;
  return typeof v === "string" && v.length > 0 ? v : null;
}

// Literal env reads for the read-only on-chain leg (Alchemy
// primary, Etherscan fallback). Presence only in gateway.status;
// values travel only server-to-server inside the handler.
function readOnchainKeys() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  const pick = (v) => (typeof v === "string" && v.length > 0 ? v : null);
  return {
    alchemy: pick(env.ALCHEMY_API_KEY),
    etherscan: pick(env.ETHERSCAN_API_KEY)
  };
}

// Literal env read for the read-only Solana leg (Helius).
// Presence only in gateway.status; the value travels only
// server-to-server inside the handler.
function readHeliusKey() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  const v = env.MTI6_HELIUS_API_KEY;
  const trimmed = typeof v === "string" ? v.trim() : "";
  return trimmed.length > 0 ? trimmed : null;
}

// Literal env read for the CoinMarketCap Basic leg (free account
// created 2026-12-13). Presence only in gateway.status; the value
// travels only server-to-server inside the handler.
function readCmcKey() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  const v = env.MTI6_CMC_API_KEY;
  const trimmed = typeof v === "string" ? v.trim() : "";
  return trimmed.length > 0 ? trimmed : null;
}

// Literal env reads for the free-API queue legs (2026-12-13):
// LI.FI / Relay quote-only, OpenAQ locations, NASA FIRMS area.
// Keys are NOT in Netlify yet (Daniel/browser placement steps);
// presence only in gateway.status, values travel only
// server-to-server inside the handlers. The FIRMS MAP_KEY rides
// the upstream URL path and is never logged.
function readFreeQueueKeys() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  const pick = (v) => {
    const t = typeof v === "string" ? v.trim() : "";
    return t.length > 0 ? t : null;
  };
  return {
    lifi: pick(env.MTI6_LIFI_API_KEY),
    relay: pick(env.MTI6_RELAY_API_KEY),
    // Canonical MTI6_OPENAQ_API_KEY first; shorter queue alias
    // MTI6_OPENAQ_KEY accepted as fallback (2026-12-16 Lane 2).
    openaq: pick(env.MTI6_OPENAQ_API_KEY) || pick(env.MTI6_OPENAQ_KEY),
    nasaFirms: pick(env.MTI6_NASA_FIRMS_MAP_KEY)
  };
}

// Literal env reads for the new free-API legs (2026-12-16,
// Lane 2 GATEWAY-ACTIONS-NEW-APIS): Groq, OpenWeather (free
// current only, never One Call), DexPaprika, Alpha Vantage,
// Finnhub, SerpApi. Canonical ONE name per provider is
// MTI6_<PROVIDER>_API_KEY (src/free-api-gateway-seams.ts);
// the shorter queue alias MTI6_<PROVIDER>_KEY is accepted as
// a fallback so a key placed under either recorded name
// works — new placements use the canonical name. Alpha
// Vantage is the exception: the key is stored in Netlify as
// MTI6_ALPHA_VANTAGE_API_KEY, so that name is read FIRST and
// the older MTI6_ALPHAVANTAGE_API_KEY / MTI6_ALPHAVANTAGE_KEY
// names are fallbacks only (a stale value under an old name
// must never shadow the stored key). Presence only in
// gateway.status; values travel only server-to-server inside
// the handlers.
function readNewApiKeys() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  const pick = (v) => {
    const t = typeof v === "string" ? v.trim() : "";
    return t.length > 0 ? t : null;
  };
  return {
    groq: pick(env.MTI6_GROQ_API_KEY),
    openweather: pick(env.MTI6_OPENWEATHER_API_KEY) || pick(env.MTI6_OPENWEATHER_KEY),
    dexpaprika: pick(env.MTI6_DEXPAPRIKA_API_KEY) || pick(env.MTI6_DEXPAPRIKA_KEY),
    alphavantage: pick(env.MTI6_ALPHA_VANTAGE_API_KEY) || pick(env.MTI6_ALPHAVANTAGE_API_KEY) || pick(env.MTI6_ALPHAVANTAGE_KEY),
    finnhub: pick(env.MTI6_FINNHUB_API_KEY) || pick(env.MTI6_FINNHUB_KEY),
    serpapi: pick(env.MTI6_SERPAPI_API_KEY) || pick(env.MTI6_SERPAPI_KEY)
  };
}

// Literal env read for the Guardian headline leg. Presence only
// in gateway.status; the value travels only server-to-server
// inside the handler.
function readGuardianKey() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  const v = env.MTI6_GUARDIAN_API_KEY;
  const trimmed = typeof v === "string" ? v.trim() : "";
  return trimmed.length > 0 ? trimmed : null;
}

// Literal env read for the Cesium ion leg — PRESENCE ONLY. This
// returns a boolean and discards the value: the token itself is
// never passed to a handler, never logged, and never returned
// in any response (gateway.status / cesium.status report the
// boolean only). Presence is not connected.
function readCesiumTokenPresence() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  const v = env.MTI6_CESIUM_ION_TOKEN;
  return typeof v === "string" && v.trim().length > 0;
}

// The ONE place the Cesium token value is read: cesium.token,
// after the owner-session gate, deploy-preview context only
// (handleCesiumToken enforces the context). Ion tokens are
// client tokens URL-restricted to the preview origin; the value
// is never logged and never appears in gateway.status.
function readCesiumTokenValue() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  const v = env.MTI6_CESIUM_ION_TOKEN;
  return typeof v === "string" && v.trim().length > 0 ? v.trim() : null;
}

// Literal env reads for Eden AI / Ollama catalog legs (keys
// stored 2026-12-24). Presence only in gateway.status; values
// travel only server-to-server inside the handlers.
function readEdenOllamaKeys() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  const pick = (v) => { const t = typeof v === "string" ? v.trim() : "";
    return t.length > 0 ? t : null; };
  return { edenai: pick(env.MTI6_EDENAI_API_KEY),
    ollama: pick(env.MTI6_OLLAMA_API_KEY),
    huggingface: pick(env.MTI6_HUGGINGFACE_API_KEY) };
}

// Literal env reads for Dec 26 next batch (NYT/OpenChargeMap/
// NREL/NPS/GNews/FRED). No key yet: NOT_CONNECTED. Placement is
// app box by default; these Netlify NAMEs are read only if Daniel
// chooses Netlify instead (one home per key). Presence only in
// gateway.status; values travel only server-to-server.
function readNextBatchKeys() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  const pick = (v) => { const t = typeof v === "string" ? v.trim() : "";
    return t.length > 0 ? t : null; };
  return { nyt: pick(env.MTI6_NYT_API_KEY),
    openchargemap: pick(env.MTI6_OPENCHARGEMAP_API_KEY),
    nrel: pick(env.MTI6_NREL_API_KEY), nps: pick(env.MTI6_NPS_API_KEY),
    gnews: pick(env.MTI6_GNEWS_API_KEY), fred: pick(env.MTI6_FRED_API_KEY),
    eia: pick(env.MTI6_EIA_API_KEY), ridb: pick(env.MTI6_RIDB_API_KEY),
    congress: pick(env.MTI6_CONGRESS_API_KEY), courtlistener: pick(env.MTI6_COURTLISTENER_API_KEY),
    usda: pick(env.MTI6_USDA_API_KEY) || pick(env.MTI6_USDA_QUICKSTATS_API_KEY), census: pick(env.MTI6_CENSUS_API_KEY) };
}

// Voice/avatar catalog keys stored 2026-12-26 evening + NASA
// api.nasa.gov. Catalog reads only; no inference/session/credits.
function readUniversalKeys() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  const pick = (v) => { const t = typeof v === "string" ? v.trim() : "";
    return t.length > 0 ? t : null; };
  return { simli: pick(env.MTI6_SIMLI_API_KEY), tavus: pick(env.MTI6_TAVUS_API_KEY),
    anam: pick(env.MTI6_ANAM_API_KEY), elevenlabs: pick(env.MTI6_ELEVENLABS_API_KEY),
    deepgram: pick(env.MTI6_DEEPGRAM_API_KEY), cartesia: pick(env.MTI6_CARTESIA_API_KEY),
    nasaApod: pick(env.MTI6_NASA_API_KEY), nsw: pick(env.MTI6_NSW_API_KEY), tomtom: pick(env.MTI6_TOMTOM_API_KEY) };
}

function readTwitchKeys() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  const pick = (v) => (typeof v === "string" && v.length > 0 ? v : null);
  return {
    clientId: pick(env.MTI6_TWITCH_CLIENT_ID),
    clientSecret: pick(env.MTI6_TWITCH_CLIENT_SECRET)
  };
}

// Literal env reads for the OpenStreetMap Nominatim leg (Wave 3
// Lane 1, from Wave 2 Lane 7): keyless — no API key exists. The
// only config is the identifying contact for the Nominatim
// User-Agent (MTI6_OSM_CONTACT, an identifier, not a secret) plus
// an optional https Referer. Both are read ONLY from Netlify env,
// never hard-coded; with no contact set, osm.geocode/osm.reverse
// answer NOT_CONFIGURED and call nothing upstream. Presence in
// gateway.status is the identifier's presence only, never a
// value and never a live probe: the leg stays NOT_CONNECTED
// until a dated probe passes.
function readOsmConfig() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  const pick = (v) => {
    const t = typeof v === "string" ? v.trim() : "";
    return t.length > 0 ? t : null;
  };
  return { contact: pick(env.MTI6_OSM_CONTACT), referer: pick(env.MTI6_OSM_REFERER) };
}

function readAssemblyAiEnv(){const env=typeof process!=="undefined"&&process.env?process.env:{};return readAssemblyAiConfig({MTI6_ASSEMBLYAI_API_KEY:env.MTI6_ASSEMBLYAI_API_KEY});}
function readMapboxNvidia(){const env=typeof process!=="undefined"&&process.env?process.env:{};return readMapboxNvidiaEnv({MTI6_MAPBOX_PUBLIC_TOKEN:env.MTI6_MAPBOX_PUBLIC_TOKEN,MTI6_NVIDIA_API_KEY:env.MTI6_NVIDIA_API_KEY});}
// Literal env reads for Coinbase view-only (canonical MTI6_COINBASE_CDP_*,
// backward COINBASE_CDP_* fallback). Presence only in gateway.status.
function readCoinbaseEnv() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  return readCoinbaseConfig({
    MTI6_COINBASE_CDP_API_KEY_NAME: env.MTI6_COINBASE_CDP_API_KEY_NAME,
    COINBASE_CDP_API_KEY_NAME: env.COINBASE_CDP_API_KEY_NAME,
    MTI6_COINBASE_CDP_API_PRIVATE_KEY: env.MTI6_COINBASE_CDP_API_PRIVATE_KEY,
    COINBASE_CDP_API_PRIVATE_KEY: env.COINBASE_CDP_API_PRIVATE_KEY,
    MTI6_COINBASE_PORTFOLIO_UUID: env.MTI6_COINBASE_PORTFOLIO_UUID,
    COINBASE_PORTFOLIO_UUID: env.COINBASE_PORTFOLIO_UUID,
    MTI6_COINBASE_VIEW_ONLY: env.MTI6_COINBASE_VIEW_ONLY,
    COINBASE_VIEW_ONLY: env.COINBASE_VIEW_ONLY,
  });
}

const gatewayHandler = async (req) => {
  if (req.method !== "POST") {
    return fail("METHOD_NOT_ALLOWED", "POST required.", 405);
  }
  // Lane C: origin + content-type gate before body parse/budget burn.
  {
    let __host = null;
    try { __host = new URL(req.url).host; } catch { __host = null; }
    const __allowedOrigins = String(envOf().MTI6_ALLOWED_ORIGINS || "")
      .split(",").map((x) => x.trim()).filter(Boolean);
    const __oc = originContentTypeDecision({
      contentType: req.headers.get("content-type"),
      origin: req.headers.get("origin"),
      host: req.headers.get("host") || __host,
      secFetchSite: req.headers.get("sec-fetch-site"),
      allowedOrigins: __allowedOrigins,
    });
    if (!__oc.allowed) {
      securityAudit("ORIGIN_GATE", "DENIED", __oc.code);
      return fail(__oc.code, __oc.reason, __oc.http);
    }
  }

  let raw;
  try {
    raw = await req.text();
  } catch {
    return fail("INVALID_REQUEST", "Request could not be read.", 400);
  }
  // Byte-accurate cap: raw.length counts UTF-16 code units, so
  // multibyte text could exceed MAX_BODY_BYTES on the wire.
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
    return fail("PAYLOAD_TOO_LARGE", "Request is too large.", 413);
  }

  let body;
  try {
    body = raw ? JSON.parse(raw) : {};
  } catch {
    return fail("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  // Malformed-envelope hardening: the envelope is exactly
  // {action, payload?} with a plain-object payload. Anything
  // else is refused BEFORE the guard meters it or any log line
  // echoes it (an unbounded/secret-shaped action string must
  // never reach logs or meter keys). Key names are never echoed.
  if (!isPlainObject(body)) {
    return fail("INVALID_REQUEST", "Request body must be a JSON object.", 400);
  }
  if (unknownKey(body, new Set(["action", "payload"]))) {
    return fail("INVALID_REQUEST", "Unknown top-level parameter (name never echoed).", 400);
  }
  if (body.payload !== undefined && !isPlainObject(body.payload)) {
    return fail("INVALID_REQUEST", "payload must be an object.", 400);
  }
  const action = body.action;
  if (typeof action !== "string" || !action) {
    return fail("MISSING_ACTION", "No MTI6 action was supplied.", 400);
  }
  if (!/^[A-Za-z][A-Za-z0-9_.-]{0,63}$/.test(action)) {
    return fail("INVALID_REQUEST", "action shape refused (value never echoed).", 400);
  }

  const authGate = await requireControlPlaneAuth(req);
  // F1 shadow / observe: log Authorization header presence per action
  // (never the token value) so the client proving it can pass the
  // gate is observable before any enforcement flip. The gate stays
  // OFF — this line changes no behaviour. Remove it when the flag
  // and the unenforced code path are removed.
  const __authHeader = req && req.headers ? (req.headers.get("Authorization") || "") : "";
  console.log(JSON.stringify({ source: "mti6-proxy", shadow: true, action, authPresent: __authHeader.startsWith("Bearer ") && __authHeader.length > 7, authEnforced: CONTROL_PLANE_AUTH_ENFORCED, decision: authGate.decision }));
  if (!authGate.allowed) return fail(authGate.code || "AUTH_REQUIRED", "Control Plane authentication failed.", 401);

  // Gateway guard: mode from MTI6_GATEWAY_AUTH_MODE (default
  // observe; ratecap/enforce honored when set; off = kill
  // switch). ipHash is a truncated hash; raw IP never logged.
  // Dec 31: XFF is spoofable — trusted only with MTI6_TRUST_XFF=1;
  // Netlify's own connection-ip header is the default source.
  const __ipRaw = resolveClientIp(
    req && req.headers ? (h) => req.headers.get(h) : null, envOf());
  // Salted when MTI6_GATEWAY_IP_SALT is set (server env only);
  // hash is per-instance memory only, never logged or persisted
  // (durable guard snapshots exclude per-IP keys by construction).
  const __ipSalt = (typeof process !== "undefined" && process.env && process.env.MTI6_GATEWAY_IP_SALT) || "";
  const __ipHash = createHash("sha256").update(__ipSalt + ":" + __ipRaw).digest("hex").slice(0, 16);
  const __guardMode = guardMode();
  // Owner verification is opportunistic: only when the client
  // presents a bearer session AND a Control Plane verifier is
  // configured. A missing/invalid session is simply unverified
  // (public caps in ratecap; 401 on burn/owner tiers only in
  // enforce). Never deny here on verification failure alone.
  const __ownerVerifierConfigured = validControlPlaneUrl(readControlPlaneUrl()) !== null;
  let __ownerVerified = localOwnerSessionVerified(req);
  if (!__ownerVerified && __guardMode !== "off" && __ownerVerifierConfigured &&
      __authHeader.startsWith("Bearer ") && __authHeader.length > 7) {
    try {
      __ownerVerified = (await requireOwnerSessionForBrowserFetch(req)).allowed === true;
    } catch { __ownerVerified = false; }
  }
  // Lane E tick gate (see readEdgeTickEnv): classify the caller
  // for bots.tick only; other actions keep existing semantics
  // (edge Basic already gated the human, ratecap caps the rest).
  let __tickAuth = "none";
  if (action === "bots.tick") {
    const __et = readEdgeTickEnv();
    const __trigger = body.payload && typeof body.payload.trigger === "string"
      ? body.payload.trigger : "manual";
    const __cronOk = __trigger === "muse-cron" && secretHeaderEqual(
      req && req.headers ? req.headers.get("x-mti6-cron-secret") : null,
      __et.cronSecret);
    const __edgeOwnerOk = __et.edgeUser !== null && __et.edgePassword !== null &&
      req && req.headers && req.headers.get("x-mti6-edge-owner") === "1";
    if (__cronOk) __tickAuth = "cron";
    else if (__edgeOwnerOk) __tickAuth = "edge-owner";
    else if (__ownerVerified) __tickAuth = "owner-session";
    if (__tickAuth !== "none") __ownerVerified = true;
    // No second 401 here: the Lane C owner-write gate below is the
    // single denial point, so unarmed/observe pass-through and the
    // audit trail stay in one place.
  }
  // Lane C kill switch + owner-write fail-close, BEFORE guard budget
  // burn: a halted/unauthorized call spends no provider quota.
  const __botHalt = parseBotHalt(envOf().MTI6_BOT_HALT);
  const __halt = haltForAction(__botHalt, action);
  if (!__halt.allowed) {
    securityAudit("HALT_REFUSAL", "DENIED", action + ":" + __halt.scope);
    return fail("HALTED", "Kill switch HALTED (" + __halt.scope + "). Nothing was called or executed. Resume is owner-only (MTI6_BOT_HALT).", 503);
  }
  const __ownerWritesArmed = ownerWritesArmed();
  const __ownerWritesMode = resolveOwnerWritesMode(envOf(), __ownerWritesArmed);
  const __write = ownerWriteDecision({ action, ownerVerified: __ownerVerified,
    cronVerified: __tickAuth === "cron", mode: __ownerWritesMode });
  if (!__write.allowed) {
    securityAudit("OWNER_WRITE_REFUSAL", "DENIED", action);
    return fail(__write.code, __write.reason, __write.http);
  }
  if (__write.wouldDeny) securityAudit("OWNER_WRITE_OBSERVE", "WOULD_DENY", action + ":" + __write.code);
  if (__guardMode !== "off") await ensureGuardRestored();
  const __guard = guardDecide({ action, ipHash: __ipHash, ownerVerified: __ownerVerified, ownerVerifierConfigured: __ownerVerifierConfigured, mode: __guardMode, store: guardStore });
  if (__guard.alerts && __guard.alerts.length) lastGuardAlerts = __guard.alerts;
  const __dispatchStarted = Date.now();
  console.log(JSON.stringify({ source: "mti6-proxy", guard: true, mode: __guard.mode || __guardMode, degraded: __guard.degraded === true, action, decision: __guard.decision, provider: __guard.provider, alerts: __guard.alerts, ...(action === "bots.tick" ? { tickAuth: __tickAuth } : {}) }));
  if (!__guard.allowed) {
    const __err = { code: __guard.code || "RATE_LIMITED", message: "Gateway guard limit reached." };
    if (Number.isFinite(__guard.retryAfterSec) && __guard.retryAfterSec > 0)
      __err.retryAfterSec = __guard.retryAfterSec;
    return envelope(false, "gateway", null, __err, __guard.http || 429);
  }

  // Explicit allowlist. Anything not listed here is rejected before
  // any upstream code could run. Transitland v1 admits exactly two
  // actions (D1 + D2, 2026-11-17): transit.stopsNear and
  // transit.departures. transit.routes / transit.route /
  // transit.operators and any Routing Platform action are NOT
  // allowlisted in v1.
  // Slice A: dispatch wrapped so outcome health + upstream
  // 429/402 circuit wiring see the real result (lane11/12 H1/H2).
  // In observe the circuit only reports would-deny; in
  // ratecap/enforce an open circuit denies before dispatch.
  let __response;
  try {
    __response = await (async () => {
  switch (action) {
    case "gateway.status": {
      const star = readStarConfig();
      // Lane C status gating, trimmed Dec 31: unverified callers get
      // ONLY projection + star.configured (the one field the client
      // STAR panel reads) + execution. Guard/halt/owner-write/tick-
      // gate/app-lock presence was attacker recon (which defenses
      // are armed, env names, cron scope) and now lives only in the
      // owner-verified full status below (guard.tickGate etc.).
      if (!__ownerVerified) {
        securityAudit("STATUS_PROJECTION", "MINIMAL", "gateway.status");
        return envelope(true, "gateway", {
          projection: "public-minimal",
          star: { configured: star.configured },
          execution: "DISABLED",
          note: "Minimal status for unverified callers. Full status requires a verified owner session.",
        }, null, 200);
      }
      // Lane01: flush first (fail-open) so FULL durable evidence is
      // current; this status call itself is recorded after dispatch.
      await outcomeMeter.flush();
      const __totals = await outcomeMeter.durableTotals();
      const __providersConfigured = {
        transitland: readTransitlandKey() !== null,
        star: star.configured,
        appLock: isAppLockConfigured(),
        anthropic: readStarProviderKeys().anthropic !== null,
        gemini: readStarProviderKeys().gemini !== null,
        coingecko: readPipelineKeys().coingecko !== null,
        geoapify: readPipelineKeys().geoapify !== null,
        locationiq: readPipelineKeys().locationiq !== null,
        adsb: true,
        nycdot: true,
        gdacs: true,
        caltrans: true,
        maryland: true,
        louisiana: true,
        utah: true,
        windy: readWindyKey() !== null,
        twitch: readTwitchKeys().clientId !== null && readTwitchKeys().clientSecret !== null,
        frankfurter: true,
        alchemy: readOnchainKeys().alchemy !== null,
        etherscan: readOnchainKeys().etherscan !== null,
        github: true,
        jupiter: true,
        helius: readHeliusKey() !== null,
        coinmarketcap: readCmcKey() !== null,
        lifi: readFreeQueueKeys().lifi !== null,
        relay: readFreeQueueKeys().relay !== null,
        openaq: readFreeQueueKeys().openaq !== null,
        nasaFirms: readFreeQueueKeys().nasaFirms !== null,
        groq: readNewApiKeys().groq !== null,
        openweather: readNewApiKeys().openweather !== null,
        dexpaprika: readNewApiKeys().dexpaprika !== null,
        alphavantage: readNewApiKeys().alphavantage !== null,
        finnhub: readNewApiKeys().finnhub !== null,
        // Presence AND a valid public base: an invalid/private
        // relay URL is NOT_CONFIGURED, never "configured".
        finnhubWsRelay: readWsRelayConfig().token !== null &&
          !parseRelayBase(readWsRelayConfig().url || "").error,
        serpapi: readNewApiKeys().serpapi !== null,
        serverBots: true,
        cloudflareDoh: true,
        openstreetmap: readOsmConfig().contact !== null,
        arrowspace: false,
        coinbase: readCoinbaseEnv().configured,
        assemblyai: readAssemblyAiEnv().configured,
        mapbox: readMapboxNvidia().mapbox !== null,
        nvidia: readMapboxNvidia().nvidia !== null, flashGate: true,
        guardian: readGuardianKey() !== null,
        cesium: readCesiumTokenPresence(),
        edenai: readEdenOllamaKeys().edenai !== null,
        ollama: readEdenOllamaKeys().ollama !== null,
        huggingface: readEdenOllamaKeys().huggingface !== null,
        nyt: readNextBatchKeys().nyt !== null,
        openchargemap: readNextBatchKeys().openchargemap !== null,
        nrel: readNextBatchKeys().nrel !== null,
        nps: readNextBatchKeys().nps !== null,
        gnews: readNextBatchKeys().gnews !== null,
        fred: readNextBatchKeys().fred !== null,
        eia: readNextBatchKeys().eia !== null, ridb: readNextBatchKeys().ridb !== null,
        congress: readNextBatchKeys().congress !== null, courtlistener: readNextBatchKeys().courtlistener !== null,
        usda: readNextBatchKeys().usda !== null, census: readNextBatchKeys().census !== null,
        simli: readUniversalKeys().simli !== null, tavus: readUniversalKeys().tavus !== null,
        anam: readUniversalKeys().anam !== null, elevenlabs: readUniversalKeys().elevenlabs !== null,
        deepgram: readUniversalKeys().deepgram !== null, cartesia: readUniversalKeys().cartesia !== null,
        nasaApod: readUniversalKeys().nasaApod !== null, nsw: readUniversalKeys().nsw !== null, tomtom: readUniversalKeys().tomtom !== null,
        secEdgar: true, usaspending: true, nycSocrata: true, digitraffic: true,
        crossref: true, arxiv: true, openalex: true, fredCsv: true,
        seattleSdot: true, kingCounty: true, finlandDigitraffic: true, hongKongTd: true, spainDgt: true, driveBc: true, usgsAshcam: true,
        nasaEonet: true, gbif: true, inaturalist: true, openLibrary: true, internetArchive: true, europePmc: true, pubmed: true, semanticScholar: true,
        wikimediaCommons: true, openverse: true, openfda: true, libraryOfCongress: true,
        sunriseSunset: true, usgsVolcanoes: true, noaaSwpc: true, grantsGov: true,
        dbpedia: true, musicbrainz: true, openFoodFacts: true, blsPublic: true,
        fccGeo: true, censusGeocoder: true, wikidata: true, tvmaze: true,
        nagerDate: true, openMeteoAir: true, openMeteoGeocode: true,
        coinPaprika: true, pokeApi: true, datamuse: true, jokeApi: true,
        openLibraryIsbn: true,
        ecb: true, bankOfEngland: true, launchLibrary: true, openF1: true,
        jolpica: true, worms: true, chembl: true, rcsbPdb: true,
        alphafold: true, openTargets: true, checklistBank: true,
        librivox: true, poetryDb: true, jsonPlaceholderTest: true
      };
      return envelope(true, "gateway", {
        providers: ["transitland", "star", "coingecko", "geoapify", "locationiq", "adsb.lol", "nycdot", "gdacs", "caltrans", "maryland", "louisiana", "utah", "windy", "twitch", "frankfurter", "alchemy", "etherscan", "github", "jupiter", "helius", "coinmarketcap", "lifi", "relay", "openaq", "nasa-firms", "groq", "openweather", "dexpaprika", "alphavantage", "finnhub", "serpapi", "sovereign", "acquisition", "netlify-blobs", "cloudflare-doh", "openstreetmap", "arrowspace", "coinbase", "assemblyai", "mapbox", "nvidia", "guardian", "cesium", "edenai", "ollama", "huggingface", "nyt", "openchargemap", "nrel", "nps", "gnews", "fred"],
        actions: ["gateway.status", "gateway.ping", "transit.stopsNear", "transit.departures", "star.chat", "star.providers", "market.prices", "geo.geocode", "flights.nearby", "cameras.nyc", "disasters.gdacs", "cameras.california", "cameras.maryland", "cameras.louisiana", "cameras.utah", "cameras.windy", "streams.twitch", "crypto.simplePrice", "crypto.coinMarkets", "crypto.coin", "crypto.marketChart", "crypto.search", "appLock.status", "appLock.verify", "browser.fetch", "fx.rates", "onchain.nativeBalance", "github.repoIntel", "solana.jupiterQuote", "solana.balance", "solana.tokenAccounts", "solana.networkStatus", "rpc.federation", "cmc.keyInfo", "cmc.quotesLatest", "cmc.listingsLatest", "cmc.globalMetrics", "lifi.quote", "relay.quote", "openaq.locations", "nasa.firmsArea", "groq.chat", "openweather.current", "dexpaprika.token", "alphavantage.quote", "finnhub.quote", "finnhub.wsSnapshot", "serpapi.search", "sovereign.permissions", "sovereign.route", "sovereign.health", "sovereign.cache", "sovereign.prices", "acquisition.priority", "acquisition.vault", "acquisition.harvesters", "acquisition.archive", "acquisition.policy", "acquisition.cache", "acquisition.refresh", "bots.tick", "bots.serverStatus", "bots.serverRuns", "dns.lookup", "osm.geocode", "osm.reverse", "arrowspace.search", "coinbase.viewOnly", "lifi.earnVaults", "assemblyai.transcribe", "mapbox.geocodeTemporary", "nvidia.chat", "flash.status", "session.policy", "oracle.freshness", "paper.arenaStart", "paper.arenaStatus", "paper.arenaTick", "memory.status", "memory.save", "memory.load", "memory.clear", "guardian.search", "cesium.status", "cesium.token", "edenai.models", "ollama.models", "huggingface.models", "nyt.topStories", "openchargemap.poi", "nrel.stations", "nps.parks", "gnews.topHeadlines", "fred.series", "eia.prices", "ridb.facilities", "congress.bills", "courtlistener.search", "usda.counts", "census.population", "simli.faces", "tavus.replicas", "anam.avatars", "elevenlabs.voices", "deepgram.projects", "cartesia.voices", "nasa.apod", "nws.forecast", "openmeteo.current", "usgs.quakes", "defillama.chains", "opensky.states", "mta.gtfsRt", "osrm.route", "universal.status", "universal.route", "universal.probe", "cameras.nsw", "tomtom.flow", "edgar.submissions", "usaspending.awards", "nyc.socrata", "digitraffic.marine", "crossref.work", "arxiv.search", "openalex.work", "fred.csv", "cameras.seattle", "cameras.kingcounty", "cameras.finland", "cameras.hongkong", "cameras.spain", "cameras.drivebc", "cameras.ashcam", "nasa.eonet", "gbif.occurrences", "inaturalist.observations", "openlibrary.search", "archive.search", "europepmc.search", "pubmed.search", "semanticscholar.search", "commons.search", "openverse.images", "openfda.enforcement", "loc.search", "sunrise.times", "usgs.volcanoes", "swpc.kp", "grants.search", "dbpedia.lookup", "musicbrainz.artists", "openfoodfacts.product", "bls.series", "fcc.block", "census.geocode", "wikidata.search", "tvmaze.shows", "nager.holidays", "openmeteo.airQuality", "openmeteo.geocode", "coinpaprika.ticker", "pokeapi.pokemon", "datamuse.words", "jokeapi.joke", "openlibrary.isbn", "ecb.fxRate", "boe.series", "launchlibrary.upcoming", "openf1.sessions", "jolpica.results", "worms.taxon", "chembl.molecule", "rcsb.entry", "alphafold.prediction", "opentargets.target", "checklistbank.datasets", "librivox.audiobooks", "poetrydb.poem", "jsonplaceholder.post", "trifecta.sentiment", "bis.rates", "commodityorigins.index", "fxtrusts.headlines", "austin.cameras", "iceland.webcams", "carpathian.threats", "scamblocklist.check", "shadowwhisperer.check", "epss.score", "osv.query", "hibp.breaches", "hibp.range", "cameras.singapore", "cameras.calgary", "cameras.livetrafficcam", "cameras.quebec", "cameras.taiwan", "cameras.medellin", "cameras.ottawa", "cameras.norway", "allratestoday.ecb", "pocketworld.earth", "envstreams.licensed", "dryscout.flood", "alterlab.headlines", "phishfeed.check", "worldbank.indicator", "unesco.indicator", "who.indicator", "cdc.dataset", "gdelt.articles", "panoramax.search", "overture.catalog", "copernicus.stac", "digitraffic.trains", "wikivoyage.search", "celestrak.group", "dexscreener.search", "geckoterminal.trending", "rss.feed", "rss.parse", "coinmarketcap.keyless", "uogw.weather", "perilscore.hazard", "sofia.gtfs", "orcapot.aibot", "bart.gtfsRt", "mbta.gtfsRt"],
        providersConfigured: __providersConfigured,
        // Provider truth (2026-12-19): configured is PRESENCE
        // only — a key in Netlify or a keyless leg wired in code.
        // It is never connected/live: this status call probes
        // nothing upstream, so every provider's connection truth
        // here is NOT_CONNECTED until a dated measured outcome
        // (full.rows / meters health) proves otherwise. Keyless
        // legs hard-coded true above are labelled as such, not
        // dressed as measured connections.
        providerTruth: Object.fromEntries(Object.entries(__providersConfigured).map(([name, configured]) => {
          const keyless = ["adsb", "nycdot", "gdacs", "caltrans", "maryland",
            "louisiana", "utah", "frankfurter", "github", "jupiter",
            "serverBots", "cloudflareDoh", "flashGate",
            "secEdgar", "usaspending", "nycSocrata", "digitraffic",
            "crossref", "arxiv", "openalex", "fredCsv", "seattleSdot", "kingCounty", "finlandDigitraffic", "hongKongTd", "spainDgt", "driveBc", "usgsAshcam", "nasaEonet", "gbif", "inaturalist", "openLibrary", "internetArchive", "europePmc", "pubmed", "semanticScholar",
            "wikimediaCommons", "openverse", "openfda", "libraryOfCongress",
            "sunriseSunset", "usgsVolcanoes", "noaaSwpc", "grantsGov",
            "dbpedia", "musicbrainz", "openFoodFacts", "blsPublic",
            "fccGeo", "censusGeocoder", "wikidata", "tvmaze",
            "nagerDate", "openMeteoAir", "openMeteoGeocode", "coinPaprika",
            "pokeApi", "datamuse", "jokeApi", "openLibraryIsbn",
            "ecb", "bankOfEngland", "launchLibrary", "openF1", "jolpica",
            "worms", "chembl", "rcsbPdb", "alphafold", "openTargets",
            "checklistBank", "librivox", "poetryDb", "jsonPlaceholderTest"].includes(name);
          return [name, {
            configured,
            basis: keyless ? "KEYLESS_WIRED" : configured ? "ENV_PRESENCE_ONLY" : "ENV_ABSENT",
            connection: "NOT_CONNECTED",
            probedByThisCall: false,
          }];
        })),
        providerTruthNote: "configured != connected != live. connection stays NOT_CONNECTED in gateway.status (no upstream probe runs here); dated OK outcomes in full.rows/meters are the only measured-connection evidence.",
        star: { configured: star.configured, model: star.configured ? star.model : null,
          ...(star.baseUrlInvalid ? { baseUrlInvalid: true } : {}) },
        controlPlane: { authEnforced: CONTROL_PLANE_AUTH_ENFORCED, jwtRequired: CONTROL_PLANE_AUTH_ENFORCED },
        meters: metersStatus(guardStore, budgetStore),
        full: { meter: outcomeMeter.status(), totals: __totals,
          // Lane01: per-provider derived rows (was finnhubWsRelay only).
          rows: buildFullRows({ providersConfigured: __providersConfigured,
            meterStatus: outcomeMeter.status(), totals: __totals,
            actionProvider: ACTION_PROVIDER, guardMode: guardMode() }),
          summary: summarizeFull(buildFullRows({ providersConfigured: __providersConfigured,
            meterStatus: outcomeMeter.status(), totals: __totals,
            actionProvider: ACTION_PROVIDER, guardMode: guardMode() })),
          note: "FULL derived per provider, never hand-labelled; FULL_ENFORCED 0 under observe ruling. FULL_OBSERVE needs dated fresh OK outcome + durable shard row + known credit weight + failover proof or single-leg waiver." },
        guard: { tickGate: (() => { const et = readEdgeTickEnv(); return { armed: et.cronSecret !== null, cronSecretConfigured: et.cronSecret !== null, edgeGateConfigured: et.edgeUser !== null && et.edgePassword !== null, cronScope: "bots.tick trigger muse-cron only", envNames: ["MTI6_EDGE_GATE_USER", "MTI6_EDGE_GATE_PASSWORD", "MTI6_BOT_TICK_CRON_SECRET"] }; })(), ownerWrites: { mode: __ownerWritesMode, armed: __ownerWritesArmed }, mode: guardMode(), observeOnly: guardMode() === "observe", authEnforced: guardMode() === "enforce" && validControlPlaneUrl(readControlPlaneUrl()) !== null, ownerVerifierConfigured: validControlPlaneUrl(readControlPlaneUrl()) !== null, durable: { state: guardDurableState, restored: guardRestored, lastPersistAt: guardLastPersistAt ? new Date(guardLastPersistAt).toISOString() : null, truth: "BEST_EFFORT_SNAPSHOT_NOT_HARD_GLOBAL_CAP" }, decisionVocabulary: ["ALLOW", "ALLOW_ALWAYS", "ALLOW_GUARD_OFF", "ALLOW_GUARD_STORE_UNAVAILABLE", "OBSERVE_WOULD_DENY:*", "ENFORCE_UNAVAILABLE_RATECAP", "DENY_OWNER_ONLY", "DENY_UNAUTHENTICATED_BURN_TIER", "DENY_PROVIDER_CIRCUIT_OPEN", "DENY_PROVIDER_QUOTA_CIRCUIT_OPEN", "DENY_IP_RATE", "DENY_PROVIDER_BUDGET", "DENY_PROVIDER_IP_BUDGET", "DENY_PROVIDER_RATE"], quotaAlerts: lastGuardAlerts, note: "MTI6_GATEWAY_AUTH_MODE=off|observe|ratecap|enforce honored (unset/invalid=observe; MTI6_GATEWAY_GUARD=off kill switch). Observe denies nothing. Ratecap enforces provider budgets/per-IP caps/429+402 circuits; owner-tier actions are budget-capped but never auth-denied in ratecap (owner session is opportunistic today, Daniel must not be locked out). Enforce additionally requires a verified owner session for owner/inference/keyed/quote tiers and degrades to ratecap when no Control Plane verifier is configured. Budgets cover universal.route/probe fan-out and all keyless burn actions; multi-leg actions count once per gateway call (universal inner legs count again under their own provider). Provider day counters + circuits persist best-effort via Blobs snapshot (per-IP keys never persisted) — not a hard global cap." },
        note: "Providers sit behind the proxy as Capability Router providers; configured means the server's Netlify variable exists (presence only, never a value). CoinGecko is keyed-only via MTI6_COINGECKO_API_KEY or COINGECKO_API_KEY (Demo plan, 10,000 credits/month; no keyless fallback). STAR chat is available when star.configured is true; otherwise STAR remains in demo mode. Powered by CoinGecko. fx.rates is Frankfurter keyless ECB daily reference (not a tradable quote). onchain.nativeBalance is read-only public-address balance via Alchemy/Etherscan; no signing or broadcasting exists. github.repoIntel is fixed-repo development read-only observation; bots propose Build Queue changes, no commit/merge/main action exists. solana.jupiterQuote is Jupiter keyless quote-only: no taker is ever sent, no transaction is returned, execution is disabled. solana.balance / solana.tokenAccounts / solana.networkStatus are Helius read-only Solana observation (public address only, MTI6_HELIUS_API_KEY server-side); no signing or broadcasting exists. cmc.keyInfo/quotesLatest/listingsLatest/globalMetrics are CoinMarketCap Basic read-only market observation (MTI6_CMC_API_KEY server-side; NOT_CONFIGURED until the key is placed in Netlify, AUTH_REJECTED if CMC refuses it). lifi.quote / relay.quote are LI.FI + Relay QUOTE-ONLY route pricing (MTI6_LIFI_API_KEY / MTI6_RELAY_API_KEY server-side; NOT_CONFIGURED until Daniel places the keys; upstream transactionRequest/steps are dropped and never returned, execution DISABLED). openaq.locations is OpenAQ station metadata (MTI6_OPENAQ_API_KEY server-side, NOT_CONFIGURED until placed). nasa.firmsArea is NASA FIRMS active-fire detection counts (MTI6_NASA_FIRMS_MAP_KEY server-side in the upstream URL path, never logged, NOT_CONFIGURED until placed). sovereign.permissions/route/health/cache/prices are the Sovereign Data Federation layer (gateway cache + measured health + permission matrix + super-fallback price lanes CoinGecko -> CMC -> DefiLlama -> CoinPaprika -> labelled stale cache -> NO_DATA, any lane 429 HARD STOPS with no rotation (stale cache or RATE_LIMITED only); EXECUTE/SIGN/BROADCAST forbidden for every role). acquisition.priority/vault/harvesters/archive/policy/cache/refresh are the Data Acquisition Federation + compliant crawler (priority queue, key-vault NAMES only, lawful harvesters, archive/cache/refresh policy; lawful only, no scraping people, no paywall/CAPTCHA bypass). bots.tick/serverStatus/serverRuns are the server bot runtime (Netlify Function + Blobs): STAR/Tribe DEX practice + research ticks, execution DISABLED; the Netlify schedule fires only on published production, preview ticks are driven via bots.tick. dns.lookup is Cloudflare DNS-over-HTTPS keyless via the gateway (fixed upstream, validated hostname + A/AAAA/CNAME/MX/TXT only; identity evidence, never verification). groq.chat is Groq free-plan inference only (MTI6_GROQ_API_KEY server-side, NOT_CONFIGURED until placed; no tools/autonomous action, STAR routing needs its own ruling). openweather.current is OpenWeather FREE current weather only (MTI6_OPENWEATHER_API_KEY, alias MTI6_OPENWEATHER_KEY; One Call is never called). dexpaprika.token is DexPaprika DEX quote observation (MTI6_DEXPAPRIKA_API_KEY, alias MTI6_DEXPAPRIKA_KEY; no keyless fallback, execution DISABLED). alphavantage.quote / finnhub.quote are free-tier stock quote observation (MTI6_ALPHA_VANTAGE_API_KEY read first, MTI6_ALPHAVANTAGE_API_KEY / MTI6_ALPHAVANTAGE_KEY fallback aliases; MTI6_FINNHUB_API_KEY, _KEY alias accepted; Alpha Vantage 25 requests/day quota reported honestly, never a trade). serpapi.search is SerpApi free SERP read (MTI6_SERPAPI_API_KEY, alias MTI6_SERPAPI_KEY; 250 searches/month hard stop). Those six answer NOT_CONFIGURED until Daniel places the keys; configured booleans are presence only, never values. osm.geocode/osm.reverse are OpenStreetMap Nominatim keyless reads (max 1 request/second app-wide, identifying User-Agent via MTI6_OSM_CONTACT, cached, attribution © OpenStreetMap contributors; NOT_CONFIGURED until the contact is set in Netlify, no autocomplete/bulk; openstreetmap presence is the contact identifier only, not a live probe). lifi.earnVaults is LI.FI Earn vault APY/TVL read-only discovery (MTI6_LIFI_API_KEY server-side, no wallet, sortBy=tvl, Composer/deposit parked, execution DISABLED; LIVE only on validated vault rows, quote separately unproven). arrowspace.search is the ArrowSpace spectral-search seam (offline lambda-tau index artifact only, never in the client bundle; NOT_CONFIGURED with existing-search fallback until the artifact is loaded server-side, state NOT_CONNECTED/UNMEASURED; no key, no external call). assemblyai.transcribe/mapbox.geocodeTemporary/nvidia.chat NOT_CONNECTED until keys via secure tap plus one genuine dated call; Mapbox temporary-no-store attribution, NVIDIA prototype only. finnhub.wsSnapshot is the server-side WS relay consumer (MTI6_WS_RELAY_URL/MTI6_WS_RELAY_TOKEN Netlify only; NOT_CONFIGURED/NOT_CONNECTED until relay deployed on Railway and a snapshot measured; finnhub.quote REST fallback DELAYED; execution DISABLED). guardian.search is Guardian Open Platform headline observation (MTI6_GUARDIAN_API_KEY server-side, NOT_CONFIGURED until placed; fixed HTTPS upstream, key never echoed). cesium.status is Cesium ion token PRESENCE ONLY (MTI6_CESIUM_ION_TOKEN boolean, no upstream probe); cesium.token hands the URL-restricted client token only to a valid owner session in the deploy-preview context (stored 2026-12-24, preview-origin restricted; other contexts refuse honestly); NOT_CONNECTED until a dated measured load test. edenai.models/ollama.models/huggingface.models are model-catalog observation only (MTI6_EDENAI_API_KEY / MTI6_OLLAMA_API_KEY stored 2026-12-24, MTI6_HUGGINGFACE_API_KEY stored 2026-12-28 from existing Danieljrich169@gmail.com account, KEY_STORED not connection-tested; catalogs may answer keyless so a 200 does not prove Eden/Hugging Face tokens; no inference, no credits, STAR routing not authorized; DeepSeek models excluded). nyt.topStories/openchargemap.poi/nrel.stations/nps.parks/gnews.topHeadlines/fred.series are Dec 26 read-only legs (MTI6_NYT_API_KEY / MTI6_OPENCHARGEMAP_API_KEY / MTI6_NREL_API_KEY / MTI6_NPS_API_KEY / MTI6_GNEWS_API_KEY / MTI6_FRED_API_KEY server-side if Netlify placement is chosen, app box default, one home per key; no key yet, NOT_CONNECTED, NOT_CONFIGURED until placed, 429 hard stop). eia.prices/ridb.facilities/congress.bills/courtlistener.search/usda.counts/census.population are Dec 26 get-next read-only legs (MTI6_EIA_API_KEY / MTI6_RIDB_API_KEY / MTI6_CONGRESS_API_KEY / MTI6_COURTLISTENER_API_KEY / MTI6_USDA_QUICKSTATS_API_KEY / MTI6_CENSUS_API_KEY server-side if Netlify placement is chosen, app box default, one home per key; no key yet, NOT_CONNECTED, NOT_CONFIGURED until placed, 429 hard stop). edgar.submissions/usaspending.awards/nyc.socrata/digitraffic.marine/crossref.work/arxiv.search/openalex.work/fred.csv are API lane B 2026-12-27 keyless database reads (CONNECTION_TESTED 2026-12-27 ~08:35 EST on Deploy Preview, dated only, never LIVE/STAR-authorized; EDGAR declared User-Agent fair access, Digitraffic-User + gzip + CC BY 4.0 attribution, NYC licence per dataset unstated=hold, scholarly cited-by per-provider and preprints not peer-reviewed, FRED CSV per-series licence; one upstream call per action, 429 hard stop with no retry/fallback hop, absent=null never 0, execution DISABLED). nasa.eonet/gbif.occurrences/inaturalist.observations/openlibrary.search/archive.search/europepmc.search/pubmed.search/semanticscholar.search are next lane C 2026-12-27 keyless knowledge/nature reads (7 CONNECTION_TESTED 2026-12-27 ~09:25 EST on Deploy Preview, dated only, never LIVE/STAR-authorized; semanticscholar.search RATE_LIMITED upstream 429 hard stop, not retried, not connection-tested; ReliefWeb skipped, pre-approved appname required since 2025-11-01; per-record/dataset/article licence carried or null=UNKNOWN, observer/coords/photos dropped, Semantic Scholar unauthenticated shared pool, PubMed tool sent with no email; one upstream call per action, 429 hard stop, absent=null never 0, execution DISABLED). commons.search/openverse.images/openfda.enforcement/loc.search/sunrise.times/usgs.volcanoes/swpc.kp/grants.search are get lane B 2026-12-27 keyless reads (CONFIGURED_UNTESTED until a dated Deploy Preview probe; Frankfurter fx.rates + USAspending duplicates skipped, REST Countries v5 key-required skipped, CDC Socrata deferred per-dataset licence; per-file/work/item licence carried or null=UNKNOWN, Sunrise-Sunset attribution link required, openFDA no key used under its published no-key limits, Grants.gov search2 authentication not required with eligibility/amount null=UNKNOWN, USGS elevated-only empty=measured zero, SWPC Kp preliminary; one upstream call per action, 429 hard stop, absent=null never 0, execution DISABLED). dbpedia.lookup/musicbrainz.artists/openfoodfacts.product/bls.series/fcc.block/census.geocode/wikidata.search/tvmaze.shows are get2 lane B 2026-12-27 keyless reads (CONFIGURED_UNTESTED until a dated Deploy Preview probe; DBpedia CC BY-SA, MusicBrainz core CC0 with 1 call/sec + meaningful User-Agent and 503 hard stop, Open Food Facts ODbL with custom User-Agent, BLS unregistered v1 only at 25 queries/day with v2 registration tier skipped, FCC block + Census Geocoder US federal public domain with NO_DATA/NO_MATCH never guessed, Wikidata CC0, TVmaze CC BY-SA with per-show url attribution; REST Countries key-required and Nominatim/USGS-water/NOAA/GBIF duplicates skipped; one upstream call per action, 429 hard stop, absent=null never 0, execution DISABLED). nager.holidays/openmeteo.airQuality/openmeteo.geocode/coinpaprika.ticker/pokeapi.pokemon/datamuse.words/jokeapi.joke/openlibrary.isbn are get3 lane B 2026-12-27 keyless reads (CONFIGURED_UNTESTED until a dated Deploy Preview probe; Nager private/non-profit free with commercial sponsorship term, Open-Meteo CC BY 4.0 non-commercial modelled CAMS + GeoNames geocoding, CoinPaprika free personal-use observation only, PokeAPI fair-use metadata with game IP not licensed, Datamuse keyless today with reported 2027-02-01 key change, JokeAPI safe-mode fixed with Dark not offered, Open Library ISBN edition metadata with cover rights UNKNOWN; Frankfurter/LOC duplicates and REST Countries/exchangerate.host key-required skipped; one upstream call per action, 429/402 hard stop, absent=null never 0, execution DISABLED). ecb.fxRate/boe.series/launchlibrary.upcoming/openf1.sessions/jolpica.results/worms.taxon/chembl.molecule/rcsb.entry/alphafold.prediction/opentargets.target/checklistbank.datasets/librivox.audiobooks/poetrydb.poem are get3-C 2026-12-29 keyless reads (direct upstream probes HTTP 200 keyless that date, CONFIGURED_UNTESTED until dated Deploy Preview gateway probe; OpenF1 historical 2023-2025 only never live timing, AlphaFold predicted never experimental, Open Targets server-fixed GraphQL only, per-dataset/per-poem licence null=UNKNOWN; 429/402 hard stop, absent=null never 0, execution DISABLED). jsonplaceholder.post is TEST ONLY fake data, never a provider or CONNECTION_TESTED. bart.gtfsRt/mbta.gtfsRt are Jan2 2027 cycle3 keyless GTFS-RT surface legs (CONFIGURED_UNTESTED gateway, direct-probe evidence 2027-01-02, dated Deploy Preview probe owed; header + entity count only, entities never decoded; BART predicted/alerts only, no vehicle-positions feed, canPaintObserved false permanently; MBTA VehiclePositions observed-candidate only, paint blocked until protobuf decode + static GTFS join + dated gateway probe; 429/402 hard stop, execution DISABLED)."      }, null, 200);
    }
    case "flash.status": {
      // Durable $10 gate status only. Tap issuance/authorize NOT
      // exposed until gateway owner auth is enforced; HALTED.
      try {
        const gate = await createDurableFlashGate(getStore({ name: "mti6-flash-gate", consistency: "strong" }), { readOnly: true });
        return envelope(true, "flash", { ...gate.status(), executed: false }, null, 200);
      } catch {
        return envelope(true, "flash", { halted: true, durable: false, label: "STORE_UNAVAILABLE_FAIL_CLOSED", executed: false }, null, 200);
      }
    }
    case "session.policy":
      return envelope(true, "session", validateSessionPolicy(body.payload || {}), null, 200);
    case "oracle.freshness":
      return envelope(true, "oracle", handleOracleFreshness(body.payload || {}), null, 200);
    case "paper.arenaStart":
    case "paper.arenaStatus":
    case "paper.arenaTick": {
      // Server PAPER competition (Daniel 2026-12-19): durable Blobs
      // ledger, CoinGecko verified-live fills only, stale=NO_DATA.
      // PAPER only — no signing/orders/wallet, flash stays HALTED.
      const payload = body.payload === undefined ? {} : body.payload;
      return handlePaperArena(action, payload, {
        storeFactory: () => getStore({ name: "mti6-paper-arena", consistency: "strong" }),
        coingeckoKey: readPipelineKeys().coingecko,
      });
    }
    case "gateway.ping":
      return envelope(true, "gateway", { pong: true }, null, 200);
    // v248 — owner lock. appLock.status takes no parameters and
    // reports only whether a lock is configured (either stored form;
    // env presence only, never a value). appLock.verify checks one
    // password server-side and answers { ok } only — never a reason.
    case "appLock.status": {
      return envelope(true, "appLock", { configured: isAppLockConfigured() }, null, 200);
    }
    case "appLock.verify": {
      // Audit 2026-12-15: throttle the password oracle. Per-instance
      // in-memory counter (best-effort across warm instances): after
      // 5 failures, each further attempt waits and then refuses.
      const now = Date.now();
      const __lockBucket = appLockByIp.get(__ipHash) || { failures: 0, lockedUntil: 0 };
      if (__lockBucket.lockedUntil > now || appLockThrottle.lockedUntil > now) {
        return envelope(true, "appLock", { ok: false }, null, 200);
      }
      const payload = body.payload === undefined ? {} : body.payload;
      const checked = validateAppLockVerify(payload);
      if (checked.error) return checked.error;
      const ok = verifyAppLockPassword(checked.password);
      if (ok) { appLockThrottle.failures = 0; appLockByIp.delete(__ipHash); }
      else {
        __lockBucket.failures += 1;
        if (__lockBucket.failures >= 5) {
          __lockBucket.lockedUntil = now + 60_000;
          __lockBucket.failures = 0;
        }
        if (appLockByIp.size > 512) appLockByIp.clear();
        appLockByIp.set(__ipHash, __lockBucket);
        appLockThrottle.failures += 1;
        if (appLockThrottle.failures >= 25) {
          appLockThrottle.lockedUntil = now + 60_000;
          appLockThrottle.failures = 0;
        }
        await new Promise((r) => setTimeout(r, 750));
      }
      // Lane C session: on success, mint a 30-min owner session when
      // MTI6_OWNER_SESSION_SECRET is set; otherwise ok only (honest —
      // no session exists to present, owner writes stay refused).
      const __minted = ok ? mintOwnerSession(ownerSessionSecret(), now, __hmacHex) : null;
      if (ok) securityAudit("OWNER_SESSION_MINT", __minted ? "MINTED" : "NO_SECRET", "appLock.verify");
      return envelope(true, "appLock", __minted
        ? { ok, sessionToken: __minted.token, sessionExpiresAtMs: __minted.expiresAtMs }
        : { ok }, null, 200);
    }
    case "transit.stopsNear":
    case "transit.departures": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleTransit(action, payload, readTransitlandKey());
    }
    case "star.chat": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleStarChat(payload, readStarProviderKeys(), readStarConfig());
    }
    // v246: star.providers — diagnostics only. Reports booleans
    // for which STAR provider keys are configured (env presence
    // only, never a value, never a partial value).
    case "star.providers": {
      const keys = readStarProviderKeys();
      return envelope(true, "star", {
        providers: {
          openrouter: keys.openrouter !== null,
          anthropic: keys.anthropic !== null,
          gemini: keys.gemini !== null
        }
      }, null, 200);
    }
    case "market.prices": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleMarketPrices(payload, readPipelineKeys().coingecko);
    }
    case "geo.geocode": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleGeocode(payload, readPipelineKeys());
    }
    case "flights.nearby": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleFlightsNearby(payload);
    }
    case "cameras.nyc": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleCamerasNyc(payload);
    }
    case "disasters.gdacs": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleDisastersGdacs(payload);
    }
    case "cameras.california": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleCamerasCalifornia(payload);
    }
    case "cameras.maryland": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleCamerasMaryland(payload);
    }
    case "cameras.louisiana": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleCamerasLouisiana(payload);
    }
    case "cameras.utah": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleCamerasUtah(payload);
    }
    case "cameras.windy": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleCamerasWindy(payload, readWindyKey());
    }
    case "streams.twitch": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleStreamsTwitch(payload, readTwitchKeys());
    }
    case "crypto.simplePrice": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleSimplePrice(payload, readPipelineKeys().coingecko);
    }
    case "crypto.coinMarkets": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleCoinMarkets(payload, readPipelineKeys().coingecko);
    }
    case "crypto.coin": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleCoin(payload, readPipelineKeys().coingecko);
    }
    case "crypto.marketChart": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleMarketChart(payload, readPipelineKeys().coingecko);
    }
    case "crypto.search": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleSearch(payload, readPipelineKeys().coingecko);
    }
    // Workstream D (2026-12-08) — Browser Manager Stage 0 ONLY:
    // governed read-only browser.fetch. The gateway action is
    // allowlist-checked server-side, SSRF-guarded, response-
    // capped. The browser-fetch Tool Router class is registered
    // DISABLED / UNAVAILABLE with grant null. The F2 Matrix
    // revision (Daniel, 2026-12-08) permits Stage 0 governed
    // read-only browser.fetch under the 7-step gate, but does
    // not enable the class — no Stage 0 fetch runs until Daniel
    // separately rules shadow/observe on. No Stage 1/2, no
    // provider pick, no vault.
    case "browser.fetch": {
      const session = await requireOwnerSessionForBrowserFetch(req);
      if (!session.allowed) return fail(session.code, session.reason, 401, "browser");
      // Wave9 shadow boundary: Stage 0 is SHADOW / OBSERVE only
      // (Daniel 2026-12-08) — verdicts recorded client-side,
      // execution withheld, NO live fetch. An owner session alone
      // is not the live-fetch ruling, so the gateway refuses
      // execution here even for an authenticated caller.
      // handleBrowserFetch remains the hardened internal seam
      // (allowlist/SSRF/cap, injected-deps tested) for the day
      // Daniel separately rules live fetch; wiring it back is
      // that ruling's build, not a config flip.
      return fail("REFUSED_NOT_STAGE_0", "Browser Stage 0 is shadow/observe only — execution withheld, no live fetch ran. Live fetch needs a separate Daniel ruling.", 403, "browser");
    }
    case "fx.rates": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleFxRates(payload);
    }
    case "dns.lookup": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleDnsLookup(payload);
    }
    case "osm.geocode": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleOsmGeocode(payload, readOsmConfig());
    }
    case "osm.reverse": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleOsmReverse(payload, readOsmConfig());
    }
    case "arrowspace.search": {
      const payload = body.payload === undefined ? {} : body.payload;
      // No index artifact is loaded yet (docs/ARROWSPACE-SEAM.md):
      // empty config answers NOT_CONFIGURED + existing-search
      // fallback. Loading the artifact server-side is the next
      // integrator step; providersConfigured.arrowspace stays
      // false until then.
      return handleArrowSpaceSearch(payload, {});
    }
    case "onchain.nativeBalance": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleNativeBalance(payload, readOnchainKeys());
    }
    case "github.repoIntel": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleGithubRepoIntel(payload);
    }
    case "solana.jupiterQuote": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleJupiterQuote(payload);
    }
    case "solana.balance": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleSolanaBalance(payload, readHeliusKey());
    }
    case "solana.tokenAccounts": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleSolanaTokenAccounts(payload, readHeliusKey());
    }
    case "solana.networkStatus": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleSolanaNetworkStatus(payload, readHeliusKey());
    }
    case "rpc.federation": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleRpcFederation(payload);
    }
    case "cmc.keyInfo": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleCmcKeyInfo(payload, readCmcKey());
    }
    case "cmc.quotesLatest": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleCmcQuotesLatest(payload, readCmcKey());
    }
    case "cmc.listingsLatest": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleCmcListingsLatest(payload, readCmcKey());
    }
    case "cmc.globalMetrics": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleCmcGlobalMetrics(payload, readCmcKey());
    }
    case "lifi.quote": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleLifiQuote(payload, readFreeQueueKeys().lifi);
    }
    case "lifi.earnVaults": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleLifiEarnVaults(payload, readFreeQueueKeys().lifi);
    }
    case "relay.quote": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleRelayQuote(payload, readFreeQueueKeys().relay);
    }
    case "openaq.locations": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleOpenAqLocations(payload, readFreeQueueKeys().openaq);
    }
    case "nasa.firmsArea": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleNasaFirmsArea(payload, readFreeQueueKeys().nasaFirms);
    }
    case "groq.chat": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleGroqChat(payload, readNewApiKeys().groq);
    }
    case "openweather.current": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleOpenWeatherCurrent(payload, readNewApiKeys().openweather);
    }
    case "dexpaprika.token": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleDexPaprikaToken(payload, readNewApiKeys().dexpaprika);
    }
    case "alphavantage.quote": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleAlphaVantageQuote(payload, readNewApiKeys().alphavantage);
    }
    case "finnhub.quote": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleFinnhubQuote(payload, readNewApiKeys().finnhub);
    }
    case "finnhub.wsSnapshot": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleFinnhubWsSnapshot(payload, readWsRelayConfig());
    }
    case "serpapi.search": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleSerpApiSearch(payload, readNewApiKeys().serpapi);
    }
    case "guardian.search": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleGuardianSearch(payload, readGuardianKey());
    }
    case "cesium.status": {
      const payload = body.payload === undefined ? {} : body.payload;
      // Presence boolean only — the token value never leaves
      // readCesiumTokenPresence() on this leg.
      return handleCesiumStatus(payload, readCesiumTokenPresence());
    }
    case "cesium.token": {
      const payload = body.payload === undefined ? {} : body.payload;
      // Owner session ALWAYS (browser.fetch gate), then the
      // handler enforces deploy-preview context: the stored
      // token is URL-restricted to the preview origin.
      const session = await requireOwnerSessionForBrowserFetch(req);
      if (!session.allowed) return fail(session.code, session.reason, 401, "cesium");
      const env = typeof process !== "undefined" && process.env ? process.env : {};
      return handleCesiumToken(payload, readCesiumTokenValue(),
        typeof env.CONTEXT === "string" ? env.CONTEXT : "UNKNOWN");
    }
    case "edenai.models": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleEdenAiModels(payload, readEdenOllamaKeys().edenai);
    }
    case "ollama.models": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleOllamaModels(payload, readEdenOllamaKeys().ollama);
    }
    case "huggingface.models": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleHuggingFaceModels(payload, readEdenOllamaKeys().huggingface);
    }
    case "nyt.topStories": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleNytTopStories(payload, readNextBatchKeys().nyt);
    }
    case "openchargemap.poi": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleOpenChargeMapPoi(payload, readNextBatchKeys().openchargemap);
    }
    case "nrel.stations": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleNrelStations(payload, readNextBatchKeys().nrel);
    }
    case "nps.parks": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleNpsParks(payload, readNextBatchKeys().nps);
    }
    case "gnews.topHeadlines": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleGNewsTopHeadlines(payload, readNextBatchKeys().gnews);
    }
    case "fred.series": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleFredSeries(payload, readNextBatchKeys().fred);
    }
    case "eia.prices": { const payload = body.payload === undefined ? {} : body.payload; return handleEiaPrices(payload, readNextBatchKeys().eia); }
    case "ridb.facilities": { const payload = body.payload === undefined ? {} : body.payload; return handleRidbFacilities(payload, readNextBatchKeys().ridb); }
    case "congress.bills": { const payload = body.payload === undefined ? {} : body.payload; return handleCongressBills(payload, readNextBatchKeys().congress); }
    case "courtlistener.search": { const payload = body.payload === undefined ? {} : body.payload; return handleCourtListenerSearch(payload, readNextBatchKeys().courtlistener); }
    case "usda.counts": { const payload = body.payload === undefined ? {} : body.payload; return handleUsdaCounts(payload, readNextBatchKeys().usda); }
    case "census.population": { const payload = body.payload === undefined ? {} : body.payload; return handleCensusPopulation(payload, readNextBatchKeys().census); }
    case "sovereign.permissions": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleSovereignPermissions(payload);
    }
    case "sovereign.route": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleSovereignRoute(payload);
    }
    case "sovereign.health": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleSovereignHealth(payload);
    }
    case "sovereign.cache": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleSovereignCache(payload);
    }
    case "sovereign.prices": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleSovereignPrices(payload, {
        coingecko: readPipelineKeys().coingecko,
        coinmarketcap: readCmcKey(),
      });
    }
    case "acquisition.priority": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleAcquisitionPriority(payload);
    }
    case "acquisition.vault": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleAcquisitionVault(payload);
    }
    case "acquisition.harvesters": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleAcquisitionHarvesters(payload);
    }
    case "acquisition.archive": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleAcquisitionArchive(payload);
    }
    case "acquisition.policy": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleAcquisitionPolicy(payload);
    }
    case "acquisition.cache": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleAcquisitionCache(payload);
    }
    case "acquisition.refresh": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleAcquisitionRefresh(payload);
    }
    case "coinbase.viewOnly": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleCoinbaseViewOnly(payload, readCoinbaseEnv(), { ownerVerified: __ownerVerified });
    }
    case "assemblyai.transcribe": { const payload=body.payload===undefined?{}:body.payload; return handleAssemblyAiTranscribe(payload, readAssemblyAiEnv()); }
    case "mapbox.geocodeTemporary": { const payload=body.payload===undefined?{}:body.payload; return handleMapboxGeocode(payload, readMapboxNvidia().mapbox); }
    case "nvidia.chat": { const payload=body.payload===undefined?{}:body.payload; return handleNvidiaChat(payload, readMapboxNvidia().nvidia); }
    case "bots.tick": {
      const payload = body.payload === undefined ? {} : body.payload;
      const env = typeof process !== "undefined" && process.env ? process.env : {};
      return handleBotsTick(payload, {
        storeFactory: botRuntimeStore,
        deployContext: typeof env.CONTEXT === "string" ? env.CONTEXT : "UNKNOWN",
        deps: { coingeckoKey: readPipelineKeys().coingecko },
      });
    }
    case "bots.serverStatus": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleBotsServerStatus(payload, { storeFactory: botRuntimeStore });
    }
    case "bots.serverRuns": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleBotsServerRuns(payload, { storeFactory: botRuntimeStore });
    }
    case "memory.status":
    case "memory.save":
    case "memory.load":
    case "memory.clear": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleCloudMemory(action, payload, { storeFactory: () => makeCloudMemoryStore(getStore) });
    }
    case "simli.faces": case "tavus.replicas": case "anam.avatars":
    case "elevenlabs.voices": case "deepgram.projects": case "cartesia.voices": {
      const payload = body.payload === undefined ? {} : body.payload;
      const keys = readUniversalKeys();
      const key = { "simli.faces": keys.simli, "tavus.replicas": keys.tavus,
        "anam.avatars": keys.anam, "elevenlabs.voices": keys.elevenlabs,
        "deepgram.projects": keys.deepgram, "cartesia.voices": keys.cartesia }[action];
      return handleCatalogLeg(action, payload, key);
    }
    case "cameras.nsw": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleNswCameras(payload, readUniversalKeys().nsw);
    }
    case "tomtom.flow": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleTomTomFlow(payload, readUniversalKeys().tomtom);
    }
    case "cameras.seattle": case "cameras.kingcounty": case "cameras.finland":
    case "cameras.hongkong": case "cameras.spain": case "cameras.drivebc":
    case "cameras.ashcam": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleKeylessCameras(action, payload);
    }
    case "nasa.apod": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleNasaApod(payload, readUniversalKeys().nasaApod);
    }
    case "nws.forecast": case "openmeteo.current": case "usgs.quakes":
    case "defillama.chains": case "opensky.states": case "mta.gtfsRt":
    case "osrm.route": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleKeylessLeg(action, payload);
    }
    case "edgar.submissions": case "usaspending.awards": case "nyc.socrata":
    case "digitraffic.marine": case "crossref.work": case "arxiv.search":
    case "openalex.work": case "fred.csv": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleKeylessDbLeg(action, payload);
    }
    case "nasa.eonet": case "gbif.occurrences":
    case "inaturalist.observations": case "openlibrary.search":
    case "archive.search": case "europepmc.search":
    case "pubmed.search": case "semanticscholar.search": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleKeylessKnowledgeLeg(action, payload);
    }
    case "commons.search": case "openverse.images":
    case "openfda.enforcement": case "loc.search":
    case "sunrise.times": case "usgs.volcanoes":
    case "swpc.kp": case "grants.search": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleKeylessGetBLeg(action, payload);
    }
    case "dbpedia.lookup": case "musicbrainz.artists":
    case "openfoodfacts.product": case "bls.series":
    case "fcc.block": case "census.geocode":
    case "wikidata.search": case "tvmaze.shows": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleKeylessGet2BLeg(action, payload);
    }
    case "nager.holidays": case "openmeteo.airQuality":
    case "openmeteo.geocode": case "coinpaprika.ticker":
    case "pokeapi.pokemon": case "datamuse.words":
    case "jokeapi.joke": case "openlibrary.isbn": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleKeylessGet3BLeg(action, payload);
    }
    case "ecb.fxRate": case "boe.series":
    case "launchlibrary.upcoming": case "openf1.sessions":
    case "jolpica.results": case "worms.taxon":
    case "chembl.molecule": case "rcsb.entry":
    case "alphafold.prediction": case "opentargets.target":
    case "checklistbank.datasets": case "librivox.audiobooks":
    case "poetrydb.poem": case "jsonplaceholder.post": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleKeylessGet3CLeg(action, payload);
    }
    case "trifecta.sentiment": case "bis.rates":
    case "commodityorigins.index": case "fxtrusts.headlines": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleResearch2928MarketsLeg(action, payload);
    }
    case "austin.cameras": case "iceland.webcams": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleResearch2928CamerasLeg(action, payload);
    }
    case "carpathian.threats": case "scamblocklist.check":
    case "shadowwhisperer.check": case "epss.score": case "osv.query":
    case "hibp.breaches": case "hibp.range": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleResearch2928SecurityLeg(action, payload);
    }
    case "cameras.singapore": case "cameras.calgary":
    case "cameras.livetrafficcam": case "cameras.quebec":
    case "cameras.taiwan": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleResearch2928WorldcamsLeg(action, payload);
    }
    case "cameras.medellin": case "cameras.ottawa": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleWorldcams2SaNaLeg(action, payload);
    }
    case "cameras.norway": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleWorldcams2EuLeg(action, payload);
    }
    case "allratestoday.ecb": case "pocketworld.earth":
    case "envstreams.licensed": case "dryscout.flood":
    case "alterlab.headlines": case "phishfeed.check": {
      const payload = body.payload === undefined ? {} : body.payload;
      return handleResearch30Leg(action, payload);
    }
    case "worldbank.indicator": case "unesco.indicator": case "who.indicator": case "cdc.dataset": case "gdelt.articles": case "panoramax.search": case "overture.catalog": case "copernicus.stac": case "digitraffic.trains": case "wikivoyage.search": case "celestrak.group": case "dexscreener.search": case "geckoterminal.trending": case "rss.feed": case "rss.parse": case "coinmarketcap.keyless": case "uogw.weather": case "perilscore.hazard": case "sofia.gtfs": case "orcapot.aibot": {
      const payload = body.payload ?? {};
      return handleKeyless20270101Leg(action, payload);
    }
    case "bart.gtfsRt": case "mbta.gtfsRt": {
      const payload = body.payload ?? {};
      return handleBartMbtaGtfsRtLeg(action, payload);
    }
    case "universal.status":
      return universalStatus();
    case "universal.route":
    case "universal.probe": {
      const payload = body.payload === undefined ? {} : body.payload;
      const dispatch = async (legAction, legPayload) => {
        // Forward the client IP (internal request only, never
        // logged/persisted raw) so inner legs are guard-counted
        // against the real per-IP caps instead of one shared
        // "unknown" bucket for every universal caller. The
        // Authorization header is deliberately NOT forwarded:
        // inner legs stay unverified public-tier in ratecap.
        const res = await gatewayHandler(new Request("https://mti6.internal/api/mti6", {
          method: "POST", headers: { "Content-Type": "application/json", Origin: "https://mti6.internal", "x-nf-client-connection-ip": __ipRaw },
          body: JSON.stringify({ action: legAction, payload: legPayload }),
        }));
        let parsed = null;
        try { parsed = await res.clone().json(); } catch { /* non-JSON leg */ }
        return { http: res.status, body: parsed };
      };
      return action === "universal.route"
        ? universalRoute(payload.domain, payload, dispatch)
        : universalProbe(payload, dispatch);
    }
    default:
      return fail("UNSUPPORTED_ACTION", "That MTI6 action is not enabled.", 400);
  }
    })();
  } catch (__err) {
    budgetStore.recordHealth({ action, provider: __guard.provider,
      decision: __guard.decision, mode: guardMode(), outcome: "UPSTREAM_ERROR",
      http: 502, errorCode: "DISPATCH_THROW", latencyMs: Date.now() - __dispatchStarted });
    try { outcomeMeter.record({ action, provider: __guard.provider, http: 502,
      errorCode: "DISPATCH_THROW", latencyMs: Date.now() - __dispatchStarted,
      decision: __guard.decision, mode: guardMode() }); } catch { /* fail-open */ }
    throw __err;
  }
  {
    let __code = null, __retryAfterSec = null, __signals = {};
    try {
      const __body = await __response.clone().json();
      __signals = extractOutcomeSignals(__body);
      __code = __body && __body.error && typeof __body.error.code === "string"
        ? __body.error.code : null;
      const __ra = __body && __body.error
        ? (__body.error.retryAfterSec ?? __body.error.retryAfter) : null;
      // Retry-After may be delta-seconds OR an HTTP-date
      // (RFC 9110); Number() alone silently dropped the date
      // form and the circuit fell back to the default cooldown.
      const __raMs = parseRetryAfterMs(__ra);
      if (__raMs !== null && __raMs > 0) __retryAfterSec = Math.ceil(__raMs / 1000);
    } catch { /* non-JSON response: outcome from status only */ }
    const __isRateLimited = __response.status === 429 || __code === "RATE_LIMITED";
    // 402 quota/payment is a hard stop exactly like 429: open
    // the provider circuit, no retry, no key rotation. Handlers
    // that map an upstream 402 to a generic error never surface
    // it here — those legs stay uncircuited until they report
    // QUOTA/402 honestly (handler files are outside this package).
    const __isQuota = __response.status === 402 || __code === "QUOTA";
    if (__isQuota && __guard.provider)
      noteUpstream402(guardStore, __guard.provider, __retryAfterSec ?? undefined);
    else if (__isRateLimited && __guard.provider)
      noteUpstream429(guardStore, __guard.provider, __retryAfterSec ?? undefined);
    budgetStore.recordHealth({ action, provider: __guard.provider,
      decision: __guard.decision, mode: guardMode(),
      outcome: __response.ok ? "OK" : __isQuota ? "QUOTA_HARD_STOP"
        : __isRateLimited ? "RATE_LIMITED"
        : __code === "NOT_CONFIGURED" ? "NOT_CONFIGURED"
        : __code === "NOT_CONNECTED" ? "NOT_CONNECTED"
        : __response.status === 400 ? "INVALID" : "UPSTREAM_ERROR",
      http: __response.status, errorCode: __code,
      latencyMs: Date.now() - __dispatchStarted });
    // Best-effort durable budget snapshot: throttled, forced
    // when a circuit just opened so the hard stop survives a
    // cold start. Fail-open inside; never breaks dispatch.
    if (__guardMode !== "off")
      await persistGuardSnapshot(__isQuota || __isRateLimited);
    // Slice B outcome metering + auth-observe (presence only, no token).
    try {
      outcomeMeter.record({ action, provider: __guard.provider, http: __response.status,
        errorCode: __code, latencyMs: Date.now() - __dispatchStarted,
        decision: __guard.decision, mode: guardMode(), ...__signals });
      outcomeMeter.recordAuthObserve({ tier: __guard.tier,
        authPresent: Boolean(req && req.headers && req.headers.get("Authorization")),
        decision: __guard.decision });
      if (outcomeMeter.shouldFlush()) await outcomeMeter.flush();
    } catch { /* fail-open: metering never breaks dispatch */ }
  }
  return __response;
};
export default gatewayHandler;
