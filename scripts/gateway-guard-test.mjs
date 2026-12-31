// Run: node --test scripts/gateway-guard-test.mjs  (no deps, no network)
import { test } from "node:test";
import assert from "node:assert/strict";
import { decide, createMemoryStore, noteUpstream429 } from "../netlify/functions/mti6-proxy-guard.mjs";
import { createHmac } from "node:crypto";
import { mintOwnerSession } from "../netlify/functions/mti6-bot-security.mjs";
// Lane C: full gateway.status requires a verified owner session.
process.env.MTI6_OWNER_SESSION_SECRET = "s".repeat(40);
const __ownerToken = mintOwnerSession(process.env.MTI6_OWNER_SESSION_SECRET, Date.now(),
  (secret, msg) => createHmac("sha256", secret).update(msg).digest("hex")).token;
const __ownerHeaders = { "content-type": "application/json", authorization: "Bearer " + __ownerToken };

const now = Date.UTC(2026, 11, 18, 12, 0, 0);
const base = { ipHash: "ip1", now };

test("off and observe never deny; observe reports would-deny", () => {
  const s = createMemoryStore();
  for (let i = 0; i < 30; i++)
    assert.equal(decide({ ...base, action: "alphavantage.quote", mode: "off", store: s }).allowed, true);
  const s2 = createMemoryStore(); let last;
  for (let i = 0; i < 30; i++)
    last = decide({ ...base, action: "alphavantage.quote", mode: "observe", store: s2 });
  assert.equal(last.allowed, true);
  assert.match(last.decision, /OBSERVE_WOULD_DENY/);
});

test("enforce without verifier degrades to ratecap, never locks Daniel out", () => {
  const s = createMemoryStore();
  const r = decide({ ...base, action: "finnhub.quote", mode: "enforce",
    ownerVerifierConfigured: false, store: s });
  assert.equal(r.allowed, true);
  assert.equal(r.decision, "ENFORCE_UNAVAILABLE_RATECAP");
});

test("enforce with verifier: burn tiers and owner actions need owner; keyless open", () => {
  const s = createMemoryStore();
  const cfg = { mode: "enforce", ownerVerifierConfigured: true, store: s };
  assert.equal(decide({ ...base, action: "groq.chat", ...cfg }).http, 401);
  assert.equal(decide({ ...base, action: "bots.tick", ...cfg }).http, 401);
  assert.equal(decide({ ...base, action: "fx.rates", ...cfg }).allowed, true);
  assert.equal(decide({ ...base, action: "groq.chat", ownerVerified: true, ...cfg }).allowed, true);
});

test("always-allow: ping and appLock never budget-blocked", () => {
  const s = createMemoryStore();
  for (const a of ["gateway.ping", "appLock.status", "appLock.verify"])
    assert.equal(decide({ ...base, action: a, mode: "enforce",
      ownerVerifierConfigured: true, store: s }).allowed, true);
});

test("alpha budget: public stops at 20/day, owner may use reserve to 25, then hard stop", () => {
  const s = createMemoryStore();
  let allowed = 0;
  for (let i = 0; i < 40; i++) {
    const r = decide({ action: "alphavantage.quote", ipHash: "ip" + i,
      now: now + i * 61000, mode: "ratecap", store: s });
    if (r.allowed) allowed++;
  }
  assert.equal(allowed, 20);
  let ownerAllowed = 0;
  for (let i = 0; i < 10; i++) {
    const r = decide({ action: "alphavantage.quote", ipHash: "owner",
      ownerVerified: true, now: now + 3600000 + i * 61000, mode: "ratecap", store: s });
    if (r.allowed) ownerAllowed++;
  }
  assert.equal(ownerAllowed, 5);
});

test("per-IP rate cap on inference; owner bypasses", () => {
  const s = createMemoryStore(); let denied = 0;
  for (let i = 0; i < 8; i++)
    if (!decide({ ...base, action: "groq.chat", mode: "ratecap", store: s }).allowed) denied++;
  assert.ok(denied >= 1);
  assert.equal(decide({ ...base, action: "groq.chat", ownerVerified: true,
    mode: "ratecap", store: s }).allowed, true);
});

test("serpapi parked budget 0 denies in ratecap", () => {
  const s = createMemoryStore();
  const r = decide({ ...base, action: "serpapi.search", mode: "ratecap", store: s });
  assert.equal(r.allowed, false); assert.equal(r.code, "QUOTA_EXHAUSTED");
});

test("upstream 429 opens circuit with Retry-After, labels STALE, no retry", () => {
  const s = createMemoryStore();
  const n = noteUpstream429(s, "coinmarketcap", 120, now);
  assert.equal(n.label, "STALE"); assert.equal(n.circuitOpenSec, 120);
  const r = decide({ ...base, action: "cmc.quotesLatest", mode: "ratecap", store: s });
  assert.equal(r.allowed, false); assert.equal(r.http, 429); assert.equal(r.retryAfterSec, 120);
});

test("quota alerts fire once per threshold per day", () => {
  const s = createMemoryStore(); const seen = [];
  for (let i = 0; i < 25; i++) {
    const r = decide({ action: "alphavantage.quote", ipHash: "ip" + i,
      now: now + i * 61000, mode: "ratecap", store: s });
    seen.push(...r.alerts.map((a) => a.threshold));
  }
  assert.deepEqual(seen, [0.5, 0.75, 0.9, 1.0]);
});

test("bad mode value falls back to observe (never enforce by typo)", () => {
  const s = createMemoryStore();
  const r = decide({ ...base, action: "groq.chat", mode: "ENFORCE!!", store: s });
  assert.equal(r.allowed, true);
});

import { ACTION_TIERS, ACTION_PROVIDER, PROVIDER_BUDGETS } from "../netlify/functions/mti6-proxy-guard.mjs";

test("Slice A: 5 formerly-unmapped actions have explicit tier/provider/budget", () => {
  assert.equal(ACTION_TIERS["assemblyai.transcribe"], "inference");
  assert.equal(ACTION_TIERS["mapbox.geocodeTemporary"], "keyed");
  assert.equal(ACTION_TIERS["nvidia.chat"], "inference");
  assert.equal(ACTION_TIERS["flash.status"], "status");
  assert.equal(ACTION_TIERS["session.policy"], "status");
  assert.equal(ACTION_PROVIDER["assemblyai.transcribe"], "assemblyai");
  assert.equal(ACTION_PROVIDER["mapbox.geocodeTemporary"], "mapbox");
  assert.equal(ACTION_PROVIDER["nvidia.chat"], "nvidia");
  assert.equal(ACTION_PROVIDER["flash.status"], undefined);
  assert.equal(ACTION_PROVIDER["session.policy"], undefined);
  for (const p of ["assemblyai", "mapbox", "nvidia"]) {
    assert.ok(PROVIDER_BUDGETS[p].perDay > 0, p);
    assert.equal(PROVIDER_BUDGETS[p].providerCap, null); // UNMEASURED
  }
  const s = createMemoryStore();
  for (const a of ["assemblyai.transcribe", "mapbox.geocodeTemporary", "nvidia.chat", "flash.status", "session.policy"])
    assert.equal(decide({ ...base, action: a, mode: "observe", store: s }).allowed, true);
});

test("Slice A: observe meters count attempts past cap (no freeze), wouldDeny split", () => {
  const s = createMemoryStore(); let last;
  for (let i = 0; i < 30; i++)
    last = decide({ ...base, action: "alphavantage.quote", mode: "observe", store: s });
  assert.equal(last.allowed, true);
  assert.match(last.decision, /OBSERVE_WOULD_DENY/);
  const day = new Date(now).toISOString().slice(0, 10);
  assert.equal(s.get(`attempted:alphavantage:${day}`), 30);
  assert.ok(s.get(`woulddeny:alphavantage:${day}`) > 0);
  assert.equal(s.get(`prov:alphavantage:${day}`), 30); // was frozen at 2
});

test("Slice A: ratecap deny commits nothing; circuit never shortened; prune bounds store", () => {
  const s = createMemoryStore();
  noteUpstream429(s, "mapbox", 3600, now);
  noteUpstream429(s, "mapbox", 60, now); // must not shorten
  assert.equal(s.circuitUntil("mapbox"), now + 3600000);
  const r = decide({ ...base, action: "mapbox.geocodeTemporary", mode: "ratecap", store: s });
  assert.equal(r.allowed, false);
  const day = new Date(now).toISOString().slice(0, 10);
  assert.equal(s.get(`prov:mapbox:${day}`), 0);
  const ro = decide({ ...base, action: "mapbox.geocodeTemporary", mode: "observe", store: s });
  assert.equal(ro.allowed, true); // observe reports, denies nothing
  assert.match(ro.decision, /OBSERVE_WOULD_DENY:DENY_PROVIDER_CIRCUIT_OPEN/);
  assert.equal(s.get(`attempted:mapbox:${day}`), 1);
  for (let i = 0; i < 5; i++)
    decide({ action: "fx.rates", ipHash: "old" + i, now: now - 10 * 86400000, mode: "observe", store: s });
  const before = s.size();
  assert.ok(s.prune(now) > 0 && s.size() < before);
});

test("Slice A dispatcher: outcome health recorded after dispatch, guard observe", async () => {
  const handler = (await import("../netlify/functions/mti6-proxy.mjs")).default;
  const req = (action, payload) => new Request("http://x/api/mti6", {
    method: "POST", headers: __ownerHeaders,
    body: JSON.stringify({ action, payload }),
  });
  const r1 = await handler(req("nvidia.chat", { messages: [{ role: "user", content: "hi" }] }));
  assert.equal(r1.status, 503); // NOT_CONFIGURED, zero upstream
  const r2 = await handler(req("gateway.status", {}));
  const j = await r2.json();
  assert.equal(j.data.guard.mode, "observe");
  assert.equal(j.data.guard.observeOnly, true);
  const health = j.data.meters.healthHistory;
  const nvidia = health.find((h) => h.action === "nvidia.chat");
  assert.equal(nvidia.provider, "nvidia");
  assert.equal(nvidia.outcome, "NOT_CONFIGURED");
  assert.equal(nvidia.http, 503);
  assert.ok(j.data.meters.meters.providers.some((p) => p.provider === "nvidia"));
});

// --- Gateway hardening (2026-12-19): guard observe, provider
// truth, SSRF/malformed, NOT_CONNECTED honest. Observe still
// denies nothing; malformed input never crashes or echoes.
import { isPrivateOrReservedHost, validSecretBaseUrl } from "../netlify/functions/mti6-proxy-shared.mjs";
import { classifyOutcome } from "../netlify/functions/mti6-proxy-full.mjs";
import { parseRelayBase } from "../netlify/functions/mti6-proxy-wsrelay.mjs";

test("lane A: guardian.search keyed+budgeted, cesium.status status/no provider", () => {
  assert.equal(ACTION_TIERS["guardian.search"], "keyed");
  assert.equal(ACTION_PROVIDER["guardian.search"], "guardian");
  assert.ok(PROVIDER_BUDGETS.guardian.perDay > 0);
  assert.equal(PROVIDER_BUDGETS.guardian.providerCap, null); // UNMEASURED
  assert.equal(ACTION_TIERS["cesium.status"], "status");
  assert.equal(ACTION_TIERS["cesium.token"], "owner");
  assert.equal(ACTION_PROVIDER["cesium.status"], undefined);
  const s = createMemoryStore();
  assert.equal(decide({ ...base, action: "guardian.search", mode: "observe", store: s }).allowed, true);
  assert.equal(decide({ ...base, action: "cesium.status", mode: "observe", store: s }).allowed, true);
});

test("hardening: tiers swallowed by a comment are restored", () => {
  assert.equal(ACTION_TIERS["lifi.earnVaults"], "keyed");
  assert.equal(ACTION_TIERS["serpapi.search"], "keyed");
  assert.equal(ACTION_TIERS["nasa.firmsArea"], "keyed");
  assert.equal(decide({ ...base, action: "serpapi.search", mode: "observe", store: createMemoryStore() }).provider, "serpapi");
});

test("hardening: unknown actions share one meter bucket, observe allows", () => {
  const s = createMemoryStore();
  for (let i = 0; i < 50; i++) {
    const r = decide({ action: "evil." + i + "x".repeat(200), ipHash: "ip1", now, mode: "observe", store: s });
    assert.equal(r.allowed, true);
    assert.equal(r.provider, null);
  }
  const day = new Date(now).toISOString().slice(0, 10);
  assert.equal(s.get(`attempted:unknown-action:${day}`), 50);
  assert.ok(s.size() < 10, "store keys stay bounded, got " + s.size());
});

test("hardening: malformed guard input never crashes, never denies in observe", () => {
  assert.equal(decide().decision, "ALLOW_GUARD_STORE_UNAVAILABLE");
  assert.equal(decide({ action: "groq.chat", mode: "observe" }).allowed, true);
  assert.equal(decide({ action: 42, mode: "observe", store: createMemoryStore(), now: NaN, ipHash: {} }).allowed, true);
  assert.equal(decide({ action: "gateway.ping", mode: "enforce" }).decision, "ALLOW_ALWAYS");
  const s = createMemoryStore();
  const r = decide({ action: "groq.chat", ipHash: "y".repeat(5000), now: Infinity, mode: "observe", store: s });
  assert.equal(r.allowed, true);
});

test("hardening: malformed budget fails closed in ratecap, would-deny in observe", () => {
  const budgets = { groq: { perDay: NaN, reservePerDay: -5, perIpPerDay: "x", perMinute: null } };
  const denied = decide({ ...base, action: "groq.chat", mode: "ratecap", store: createMemoryStore(), budgets });
  assert.equal(denied.allowed, false);
  const observed = decide({ ...base, action: "groq.chat", mode: "observe", store: createMemoryStore(), budgets });
  assert.equal(observed.allowed, true);
  assert.match(observed.decision, /OBSERVE_WOULD_DENY/);
});

test("hardening: noteUpstream429 only opens circuits for known providers", () => {
  const s = createMemoryStore();
  assert.equal(noteUpstream429(s, "evil-" + "z".repeat(500), 60, now).provider, null);
  assert.equal(noteUpstream429(null, "groq", 60, now).provider, null);
  assert.equal(noteUpstream429(s, "groq", NaN, NaN).circuitOpenSec, 900);
  assert.ok(s.circuitUntil("groq") > Date.now());
});

test("hardening: SSRF host truth (private/reserved/metadata/mapped)", () => {
  for (const h of ["127.0.0.1", "10.0.0.5", "172.16.1.1", "192.168.1.1", "169.254.169.254",
    "100.64.0.1", "0.0.0.0", "localhost", "x.localhost", "svc.local", "a.internal",
    "metadata.google.com", "[::1]", "[fe80::1]", "[fd00::1]", "[::ffff:7f00:1]",
    "[64:ff9b::a9fe:a9fe]", "", null, 42])
    assert.equal(isPrivateOrReservedHost(h), true, String(h));
  for (const h of ["api.openrouter.ai", "8.8.8.8", "1.1.1.1", "[2606:4700:4700::1111]"])
    assert.equal(isPrivateOrReservedHost(h), false, h);
});

test("hardening: secret base URLs validated (STAR/relay/control-plane shape)", () => {
  assert.equal(validSecretBaseUrl("https://openrouter.ai/api/v1"), "https://openrouter.ai/api/v1");
  assert.equal(validSecretBaseUrl("https://openrouter.ai/api/v1/"), "https://openrouter.ai/api/v1");
  for (const u of ["http://openrouter.ai/api/v1", "https://169.254.169.254/latest",
    "https://127.0.0.1/admin", "https://user:pass@openrouter.ai", "https://openrouter.ai/?k=1",
    "https://openrouter.ai/#f", "not a url", "", null, "ftp://openrouter.ai"])
    assert.equal(validSecretBaseUrl(u), null, String(u));
  assert.equal(validSecretBaseUrl("http://127.0.0.1:8787", { allowLoopbackHttp: true }), "http://127.0.0.1:8787");
  assert.equal(validSecretBaseUrl("http://127.0.0.1:8787"), null);
  assert.ok(parseRelayBase("https://169.254.169.254").error);
  assert.ok(parseRelayBase("https://metadata.google.com").error);
  assert.ok(!parseRelayBase("https://relay.example.test").error);
});

test("hardening: NOT_CONNECTED stays distinct from NOT_CONFIGURED", () => {
  assert.equal(classifyOutcome({ errorCode: "NOT_CONFIGURED" }).outcome, "NOT_CONFIGURED");
  assert.equal(classifyOutcome({ errorCode: "NOT_CONNECTED" }).outcome, "NOT_CONNECTED");
  assert.equal(classifyOutcome({ errorCode: "NOT_CONNECTED" }).creditsEligible, false);
});

test("hardening: dispatcher malformed envelope + provider truth", async () => {
  const handler = (await import("../netlify/functions/mti6-proxy.mjs")).default;
  const post = (body) => handler(new Request("http://x/api/mti6", {
    method: "POST", headers: __ownerHeaders,
    body: typeof body === "string" ? body : JSON.stringify(body),
  }));
  assert.equal((await post([1, 2])).status, 400); // body not an object
  assert.equal((await post('"gateway.ping"')).status, 400);
  assert.equal((await post({ action: "gateway.ping", payload: "x" })).status, 400);
  assert.equal((await post({ action: "gateway.ping", payload: [] })).status, 400);
  const extra = await post({ action: "gateway.ping", secretShapedKeyName: 1 });
  assert.equal(extra.status, 400);
  assert.ok(!(await extra.text()).includes("secretShapedKeyName"), "key name never echoed");
  const badAction = await post({ action: "x".repeat(500) });
  assert.equal(badAction.status, 400);
  assert.ok(!(await badAction.text()).includes("xxxx"), "action value never echoed");
  assert.equal((await post({ action: "gateway.ping" })).status, 200);
  // Byte-accurate cap: 40k two-byte chars = 80k bytes > 64KiB.
  const big = await post({ action: "gateway.ping", payload: { pad: "é".repeat(40000) } });
  assert.equal(big.status, 413);
  const st = await (await post({ action: "gateway.status" })).json();
  assert.equal(st.data.guard.mode, "observe");
  assert.equal(st.data.guard.observeOnly, true);
  assert.equal(st.data.providerTruth.adsb.basis, "KEYLESS_WIRED");
  assert.equal(st.data.providerTruth.adsb.connection, "NOT_CONNECTED");
  assert.equal(st.data.providerTruth.adsb.probedByThisCall, false);
  assert.equal(st.data.providerTruth.arrowspace.configured, false);
  assert.equal(st.data.providerTruth.arrowspace.basis, "ENV_ABSENT");
  for (const row of Object.values(st.data.providerTruth))
    assert.equal(row.connection, "NOT_CONNECTED", "status probes nothing upstream");
});

test("Lane A 2026-12-26: burn budgets sovereign/bots/rpc/paper + get-next legs", () => {
  const want = { "sovereign.prices": "sovereign", "bots.tick": "botsTick",
    "rpc.federation": "rpcFederation", "paper.arenaStart": "paperArena",
    "eia.prices": "eia", "ridb.facilities": "ridb", "congress.bills": "congress",
    "courtlistener.search": "courtlistener", "usda.counts": "usda",
    "census.population": "census" };
  for (const [action, provider] of Object.entries(want)) {
    assert.equal(ACTION_PROVIDER[action], provider, action);
    assert.ok(PROVIDER_BUDGETS[provider].perDay > 0, provider);
    assert.ok(PROVIDER_BUDGETS[provider].perMinute > 0, provider);
    assert.equal(PROVIDER_BUDGETS[provider].providerCap, null, provider); // UNMEASURED
  }
  // Every mapped provider now carries a budget (no circuit no-ops).
  for (const p of new Set(Object.values(ACTION_PROVIDER)))
    assert.ok(PROVIDER_BUDGETS[p], "budget for " + p);
  // Observe caveat: budgets deny NOTHING in observe, even past cap.
  const s = createMemoryStore(); let last;
  for (let i = 0; i < 150; i++)
    last = decide({ ...base, action: "sovereign.prices", mode: "observe", store: s });
  assert.equal(last.allowed, true);
  assert.match(last.decision, /OBSERVE_WOULD_DENY/);
  assert.equal(last.provider, "sovereign");
  // 429 circuit arms for the new providers (was a no-op).
  const s2 = createMemoryStore();
  noteUpstream429(s2, "sovereign", 60, now);
  assert.equal(s2.circuitUntil("sovereign"), now + 60000);
  const ro = decide({ ...base, action: "sovereign.prices", mode: "observe", store: s2 });
  assert.equal(ro.allowed, true);
  assert.match(ro.decision, /OBSERVE_WOULD_DENY:DENY_PROVIDER_CIRCUIT_OPEN/);
});

// --- API gating 2026-12-29: ratecap/enforce unclamped, 402
// circuit hard stop, owner tier in ratecap, universal + keyless
// burn budgets, durable snapshot seam. Default stays observe so
// Daniel is never capped as public traffic by a bare deploy.
import { resolveGuardMode, noteUpstream402, noteUpstreamHardStop } from "../netlify/functions/mti6-proxy-guard.mjs";

test("gating: resolveGuardMode honors ratecap/enforce, default observe, off preserved", () => {
  assert.equal(resolveGuardMode({}), "observe");
  assert.equal(resolveGuardMode({ MTI6_GATEWAY_AUTH_MODE: "ratecap" }), "ratecap");
  assert.equal(resolveGuardMode({ MTI6_GATEWAY_AUTH_MODE: "enforce" }), "enforce");
  assert.equal(resolveGuardMode({ MTI6_GATEWAY_AUTH_MODE: "observe" }), "observe");
  assert.equal(resolveGuardMode({ MTI6_GATEWAY_AUTH_MODE: "off" }), "off");
  assert.equal(resolveGuardMode({ MTI6_GATEWAY_AUTH_MODE: "ratecap", MTI6_GATEWAY_GUARD: "off" }), "off");
  assert.equal(resolveGuardMode({ MTI6_GATEWAY_AUTH_MODE: "ENFORCE!!" }), "observe"); // typo never arms enforce
  assert.equal(resolveGuardMode({ MTI6_GATEWAY_AUTH_MODE: " RateCap " }), "ratecap");
  assert.equal(resolveGuardMode(null), "observe");
});

test("gating: owner tier budget-capped in ratecap, auth-denied only in enforce+verifier", () => {
  const s = createMemoryStore();
  // ratecap: Daniel unverified still reaches owner actions.
  const r = decide({ ...base, action: "bots.tick", mode: "ratecap", store: s });
  assert.equal(r.allowed, true); assert.equal(r.mode, "ratecap"); assert.equal(r.degraded, false);
  // enforce + verifier: owner tier requires ownerVerified.
  const e = decide({ ...base, action: "bots.tick", mode: "enforce",
    ownerVerifierConfigured: true, store: createMemoryStore() });
  assert.equal(e.allowed, false); assert.equal(e.http, 401);
  assert.equal(e.decision, "DENY_OWNER_ONLY");
  // enforce WITHOUT verifier degrades to ratecap: no lockout.
  const d = decide({ ...base, action: "bots.tick", mode: "enforce",
    ownerVerifierConfigured: false, store: createMemoryStore() });
  assert.equal(d.allowed, true); assert.equal(d.mode, "ratecap"); assert.equal(d.degraded, true);
  assert.equal(d.decision, "ENFORCE_UNAVAILABLE_RATECAP");
  // Owner budget still caps in ratecap (botsTick perMinute 2).
  const s2 = createMemoryStore(); let denied = 0;
  for (let i = 0; i < 5; i++)
    if (!decide({ ...base, action: "bots.tick", mode: "ratecap", store: s2 }).allowed) denied++;
  assert.ok(denied >= 1);
});

test("gating: upstream 402 opens QUOTA circuit hard stop like 429", () => {
  const s = createMemoryStore();
  const n = noteUpstream402(s, "coinmarketcap", undefined, now);
  assert.equal(n.label, "QUOTA_HARD_STOP"); assert.equal(n.circuitOpenSec, 3600);
  assert.equal(n.httpStatus, 402);
  assert.equal(s.circuitCause("coinmarketcap"), 402);
  const r = decide({ ...base, action: "cmc.quotesLatest", mode: "ratecap", store: s });
  assert.equal(r.allowed, false); assert.equal(r.http, 402); assert.equal(r.code, "QUOTA");
  assert.equal(r.decision, "DENY_PROVIDER_QUOTA_CIRCUIT_OPEN");
  assert.equal(r.retryAfterSec, 3600);
  // Observe reports would-deny, denies nothing.
  const o = decide({ ...base, action: "cmc.quotesLatest", mode: "observe", store: s });
  assert.equal(o.allowed, true);
  assert.match(o.decision, /OBSERVE_WOULD_DENY:DENY_PROVIDER_QUOTA_CIRCUIT_OPEN/);
  // Retry-After respected; a shorter 429 never shortens a 402 circuit.
  const s2 = createMemoryStore();
  assert.equal(noteUpstream402(s2, "groq", 120, now).circuitOpenSec, 120);
  noteUpstream429(s2, "groq", 60, now);
  assert.equal(s2.circuitUntil("groq"), now + 120000);
  assert.equal(s2.circuitCause("groq"), 402);
  // Unknown provider is a no-op; generalized entry agrees.
  assert.equal(noteUpstream402(s2, "evil", 60, now).provider, null);
  assert.equal(noteUpstreamHardStop(s2, "groq", 402, 30, now).label, "QUOTA_HARD_STOP");
});

test("gating: universal fan-out + keyless burn actions all budgeted", () => {
  const want = { "universal.route": "universalRoute", "universal.probe": "universalProbe",
    "flights.nearby": "adsbLol", "cameras.nyc": "nycDot", "disasters.gdacs": "gdacs",
    "cameras.california": "caltrans", "cameras.maryland": "marylandChart",
    "cameras.louisiana": "louisiana511", "cameras.utah": "udot", "fx.rates": "frankfurter",
    "dns.lookup": "cloudflareDoh", "nws.forecast": "noaaNws",
    "openmeteo.current": "openMeteo", "usgs.quakes": "usgsQuakes",
    "defillama.chains": "defillama", "opensky.states": "opensky",
    "mta.gtfsRt": "mtaGtfsRt", "osrm.route": "osrm",
    "arrowspace.search": "arrowspace", "sovereign.route": "sovereignRoute" };
  for (const [action, provider] of Object.entries(want)) {
    assert.equal(ACTION_PROVIDER[action], provider, action);
    assert.ok(PROVIDER_BUDGETS[provider].perDay > 0, provider);
    assert.ok(PROVIDER_BUDGETS[provider].perMinute > 0, provider);
    assert.ok(PROVIDER_BUDGETS[provider].perIpPerDay > 0, provider);
  }
  // Probe tighter than route; ratecap actually denies past cap.
  assert.ok(PROVIDER_BUDGETS.universalProbe.perDay < PROVIDER_BUDGETS.universalRoute.perDay);
  const s = createMemoryStore(); let denied = 0;
  for (let i = 0; i < 10; i++)
    if (!decide({ action: "universal.probe", ipHash: "ip" + i, now,
      mode: "ratecap", store: s }).allowed) denied++;
  assert.ok(denied >= 1, "universal.probe per-minute cap denies in ratecap");
  // 402 circuit arms for the new providers too.
  const s2 = createMemoryStore();
  noteUpstream402(s2, "osrm", 60, now);
  const r = decide({ ...base, action: "osrm.route", mode: "ratecap", store: s2 });
  assert.equal(r.allowed, false); assert.equal(r.http, 402);
});

test("gating: durable snapshot excludes per-IP keys; restore merges max only", () => {
  const s = createMemoryStore();
  decide({ ...base, action: "alphavantage.quote", mode: "ratecap", store: s });
  noteUpstream402(s, "groq", 600, now);
  const snap = s.snapshot({ durableOnly: true, now });
  const keys = Object.keys(snap.counts);
  assert.ok(keys.some((k) => k.startsWith("prov:alphavantage:")));
  assert.ok(!keys.some((k) => k.startsWith("ip:") || k.startsWith("provip:") || k.startsWith("provmin:")),
    "per-IP keys never persisted: " + keys.join(","));
  assert.equal(snap.circuits.groq.cause, 402);
  // Restore into a fresh instance: budget + circuit survive.
  const s2 = createMemoryStore();
  const res = s2.restore(snap, now);
  assert.equal(res.restored, true);
  const day = new Date(now).toISOString().slice(0, 10);
  assert.equal(s2.get(`prov:alphavantage:${day}`), 1);
  assert.equal(s2.circuitCause("groq"), 402);
  // A stale snapshot can never roll a counter back.
  s2.restore({ v: 1, counts: { [`prov:alphavantage:${day}`]: 0 }, circuits: {}, alerted: [] }, now);
  assert.equal(s2.get(`prov:alphavantage:${day}`), 1);
  // Malformed / hostile snapshots are dropped, per-IP refused.
  const s3 = createMemoryStore();
  assert.equal(s3.restore(null, now).restored, false);
  assert.equal(s3.restore({ v: 2, counts: {} }, now).restored, false);
  const hostile = s3.restore({ v: 1,
    counts: { "ip:abc:keyed:1": 999, "provip:groq:abc:2026-12-18": 999,
      [`prov:groq:${day}`]: "x", [`prov:groq:${day}x`]: -5 },
    circuits: { evil: { until: now + 60000, cause: 402 }, groq: { until: now - 1, cause: 402 } },
    alerted: ["alert:groq:" + day + ":0.5", 42] }, now);
  assert.equal(s3.size(), 1); // only the valid alert marker landed
  assert.equal(hostile.circuits, 0);
});

test("gating dispatcher: env ratecap denies, enforce w/o verifier degrades, off preserved", async () => {
  const handler = (await import("../netlify/functions/mti6-proxy.mjs")).default;
  const post = (action, payload = {}) => handler(new Request("http://x/api/mti6", {
    method: "POST", headers: __ownerHeaders,
    body: JSON.stringify({ action, payload }),
  }));
  const saved = { mode: process.env.MTI6_GATEWAY_AUTH_MODE,
    guard: process.env.MTI6_GATEWAY_GUARD,
    cp: process.env.MTI6_CONTROL_PLANE_URL, vcp: process.env.VITE_MTI6_CONTROL_PLANE_URL };
  try {
    delete process.env.MTI6_GATEWAY_GUARD;
    delete process.env.MTI6_CONTROL_PLANE_URL;
    delete process.env.VITE_MTI6_CONTROL_PLANE_URL;
    process.env.MTI6_GATEWAY_AUTH_MODE = "ratecap";
    // Parked serpapi budget 0 now actually denies (was observe).
    const denied = await post("serpapi.search", { q: "x" });
    assert.equal(denied.status, 429);
    assert.equal((await denied.json()).error.code, "QUOTA_EXHAUSTED");
    // Always-allow still reaches Daniel in ratecap.
    assert.equal((await post("gateway.ping")).status, 200);
    const st = await (await post("gateway.status")).json();
    assert.equal(st.data.guard.mode, "ratecap");
    assert.equal(st.data.guard.observeOnly, false);
    assert.equal(st.data.guard.authEnforced, false);
    assert.ok(st.data.guard.durable.truth.includes("NOT_HARD_GLOBAL_CAP"));
    // Enforce with no verifier configured degrades to ratecap:
    // groq.chat is NOT auth-denied (handler answers on its own).
    process.env.MTI6_GATEWAY_AUTH_MODE = "enforce";
    const degraded = await post("groq.chat", { messages: [{ role: "user", content: "hi" }] });
    assert.notEqual(degraded.status, 401);
    // Kill switch preserved.
    process.env.MTI6_GATEWAY_AUTH_MODE = "ratecap";
    process.env.MTI6_GATEWAY_GUARD = "off";
    const off = await post("serpapi.search", { q: "x" });
    assert.notEqual(off.status, 429);
  } finally {
    for (const [k, v] of [["MTI6_GATEWAY_AUTH_MODE", saved.mode],
        ["MTI6_GATEWAY_GUARD", saved.guard],
        ["MTI6_CONTROL_PLANE_URL", saved.cp],
        ["VITE_MTI6_CONTROL_PLANE_URL", saved.vcp]]) {
      if (v === undefined) delete process.env[k]; else process.env[k] = v;
    }
  }
});

// --- Lane E 2026-12-29: app edge gate + cron-secret tick gate.
// Preview private to humans (Basic), cron secret unlocks ONLY
// POST bots.tick trigger muse-cron, function re-verifies both.
import { createEdgeGate, config as edgeConfig }
  from "../netlify/edge-functions/mti6-edge-gate.js";

const EDGE_ENV = { MTI6_EDGE_GATE_USER: "owner-test",
  MTI6_EDGE_GATE_PASSWORD: "edge-pass-test",
  MTI6_BOT_TICK_CRON_SECRET: "cron-secret-test-0123456789abcdef" };
const edgeGate = createEdgeGate((n) => EDGE_ENV[n] ?? null);
function edgeCtx() {
  const seen = { req: null };
  return { seen, next: async (r) => { seen.req = r;
    return new Response("origin", { status: 200 }); } };
}
const basic = "Basic " + Buffer.from("owner-test:edge-pass-test").toString("base64");
const tickReq = (headers = {}, payload = { trigger: "muse-cron" },
    action = "bots.tick") => new Request("https://x.invalid/api/mti6", {
  method: "POST", headers: { "content-type": "application/json", ...headers },
  body: JSON.stringify({ action, payload }) });

test("laneE edge: config fails closed on /*", () => {
  assert.deepEqual(edgeConfig, { path: "/*", onError: "fail" });
});

test("laneE edge: unarmed public host fails closed; localhost passes stripped", async () => {
  const gate = createEdgeGate(() => null);
  const pub = await gate(new Request("https://x.invalid/"), edgeCtx());
  assert.equal(pub.status, 401);
  assert.match(pub.headers.get("www-authenticate"), /Basic realm="MTI6"/);
  const ctx = edgeCtx();
  const res = await gate(new Request("http://localhost/", {
    headers: { "x-mti6-edge-owner": "1" } }), ctx);
  assert.equal(res.status, 200);
  assert.equal(ctx.seen.req.headers.get("x-mti6-edge-owner"), null);
});

test("laneE edge: armed preview is private; Basic owner passes marked", async () => {
  const anon = await edgeGate(new Request("https://x.invalid/"), edgeCtx());
  assert.equal(anon.status, 401);
  assert.match(anon.headers.get("www-authenticate"), /Basic realm="MTI6"/);
  const wrong = await edgeGate(new Request("https://x.invalid/", {
    headers: { authorization: "Basic " +
      Buffer.from("owner-test:nope").toString("base64") } }), edgeCtx());
  assert.equal(wrong.status, 401);
  const ctx = edgeCtx();
  const ok = await edgeGate(new Request("https://x.invalid/", {
    headers: { authorization: basic,
      "x-mti6-cron-secret": "cron-secret-test-0123456789abcdef" } }), ctx);
  assert.equal(ok.status, 200);
  assert.equal(ctx.seen.req.headers.get("x-mti6-edge-owner"), "1");
  assert.equal(ctx.seen.req.headers.get("x-mti6-cron-secret"), null);
});

test("laneE edge: cron secret is API-tick-only, never app/other action", async () => {
  const ctx = edgeCtx();
  const ok = await edgeGate(tickReq(
    { "x-mti6-cron-secret": "cron-secret-test-0123456789abcdef",
      "x-mti6-edge-owner": "1" }), ctx);
  assert.equal(ok.status, 200);
  assert.equal(ctx.seen.req.headers.get("x-mti6-edge-owner"), null,
    "cron is not marked human owner");
  assert.equal(ctx.seen.req.headers.get("x-mti6-cron-secret"),
    "cron-secret-test-0123456789abcdef", "kept for function re-verification");
  // Same secret on the app, another action, wrong trigger, or
  // wrong secret: all 401 (BOT-TICK-401 stays diagnosable JSON).
  for (const req of [
    new Request("https://x.invalid/", {
      headers: { "x-mti6-cron-secret": "cron-secret-test-0123456789abcdef" } }),
    tickReq({ "x-mti6-cron-secret": "cron-secret-test-0123456789abcdef" }, {}, "gateway.status"),
    tickReq({ "x-mti6-cron-secret": "cron-secret-test-0123456789abcdef" }, { trigger: "app" }),
    tickReq({ "x-mti6-cron-secret": "wrong" }),
    tickReq({}),
  ]) {
    const r = await edgeGate(req, edgeCtx());
    assert.equal(r.status, 401);
  }
  const api401 = await edgeGate(tickReq({}), edgeCtx());
  assert.equal((await api401.json()).error.code, "AUTH_REQUIRED");
});

test("laneE dispatcher: armed tick gate 401s public, admits cron/edge-owner in ratecap", async () => {
  const handler = (await import("../netlify/functions/mti6-proxy.mjs")).default;
  const post = (payload, headers = {}) => handler(new Request(
    "http://x/api/mti6", { method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify({ action: "bots.tick", payload }) }));
  const keys = ["MTI6_GATEWAY_AUTH_MODE", "MTI6_GATEWAY_GUARD",
    "MTI6_EDGE_GATE_USER", "MTI6_EDGE_GATE_PASSWORD",
    "MTI6_BOT_TICK_CRON_SECRET", "MTI6_CONTROL_PLANE_URL",
    "VITE_MTI6_CONTROL_PLANE_URL"];
  const saved = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
  try {
    process.env.MTI6_GATEWAY_AUTH_MODE = "ratecap";
    delete process.env.MTI6_GATEWAY_GUARD;
    delete process.env.MTI6_CONTROL_PLANE_URL;
    delete process.env.VITE_MTI6_CONTROL_PLANE_URL;
    Object.assign(process.env, EDGE_ENV);
    // Public tick in ratecap: owner-gated now, not just capped.
    const pub = await post({ trigger: "muse-cron" });
    assert.equal(pub.status, 401);
    assert.equal((await pub.json()).error.code, "AUTH_REQUIRED");
    // Cron secret with the app trigger is out of scope.
    assert.equal((await post({ trigger: "app" },
      { "x-mti6-cron-secret": "cron-secret-test-0123456789abcdef" })).status, 401);
    // Cron secret + muse-cron: passes the gate (store may answer
    // STORE_UNAVAILABLE locally; anything but the 401 gate).
    const cron = await post({ trigger: "muse-cron" },
      { "x-mti6-cron-secret": "cron-secret-test-0123456789abcdef" });
    assert.notEqual(cron.status, 401);
    // Edge-owner mark (edge credentials configured): app tick ok.
    const app = await post({ trigger: "app" },
      { "x-mti6-edge-owner": "1" });
    assert.notEqual(app.status, 401);
    // Spoof attempt: edge credentials NOT configured here, so
    // the mark alone must not authorize (cron secret still armed).
    delete process.env.MTI6_EDGE_GATE_USER;
    delete process.env.MTI6_EDGE_GATE_PASSWORD;
    assert.equal((await post({ trigger: "app" },
      { "x-mti6-edge-owner": "1" })).status, 401);
    // Dec 31 trim: unverified status is public-minimal — no tickGate
    // recon (armed/env names/cron scope), never values. tickGate now
    // lives only in owner-verified full status (guard.tickGate).
    const st = await (await handler(new Request("http://x/api/mti6", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "gateway.status", payload: {} }),
    }))).json();
    assert.equal(st.data.projection, "public-minimal");
    assert.equal(st.data.tickGate, undefined);
    assert.equal(st.data.guard, undefined);
    assert.equal(st.data.botHalt, undefined);
    assert.equal(st.data.ownerWrites, undefined);
    assert.ok(!JSON.stringify(st.data)
      .includes("cron-secret-test-0123456789abcdef"));
  } finally {
    for (const k of keys) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  }
});
