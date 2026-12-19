// Run: node --test scripts/coinbase-view-only-test.mjs (fake fetch, no network, no real keys)
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  readCoinbaseConfig, assertCoinbaseGetOnly, assertCoinbaseViewOnlyScope,
  handleCoinbaseViewOnly, COINBASE_ENV_CANONICAL,
} from "../netlify/functions/mti6-proxy-coinbase.mjs";

test("canonical MTI6_ names win, unprefixed backward read works", () => {
  assert.ok(COINBASE_ENV_CANONICAL.every((n) => n.startsWith("MTI6_COINBASE")));
  const both = readCoinbaseConfig({
    MTI6_COINBASE_CDP_API_KEY_NAME: "canonical-name",
    COINBASE_CDP_API_KEY_NAME: "legacy-name",
    MTI6_COINBASE_CDP_API_PRIVATE_KEY: "placeholder",
    MTI6_COINBASE_VIEW_ONLY: "1",
  });
  assert.equal(both.keyName, "canonical-name");
  assert.equal(both.configured, true);
  const legacy = readCoinbaseConfig({
    COINBASE_CDP_API_KEY_NAME: "legacy-name",
    COINBASE_CDP_API_PRIVATE_KEY: "placeholder",
    COINBASE_VIEW_ONLY: "1",
  });
  assert.equal(legacy.configured, true);
  assert.equal(readCoinbaseConfig({}).configured, false);
});

test("GET-only allowlist bans trade/transfer paths and non-GET", () => {
  assert.equal(assertCoinbaseGetOnly("GET", "/api/v3/brokerage/accounts"), "/api/v3/brokerage/accounts");
  assert.throws(() => assertCoinbaseGetOnly("POST", "/api/v3/brokerage/orders"), /SCOPE_REFUSED/);
  assert.throws(() => assertCoinbaseGetOnly("GET", "/api/v3/brokerage/portfolios/move_funds"), /SCOPE_REFUSED/);
  assert.throws(() => assertCoinbaseGetOnly("GET", "/api/v3/brokerage/convert/quote"), /SCOPE_REFUSED/);
});

test("scope proof refuses trade/transfer keys", () => {
  assert.equal(assertCoinbaseViewOnlyScope({ can_view: true, can_trade: false, can_transfer: false }), true);
  assert.throws(() => assertCoinbaseViewOnlyScope({ can_view: true, can_trade: true, can_transfer: false }), /SCOPE_REFUSED/);
});

test("unconfigured = NOT_CONFIGURED zero calls; configured without JWT = NOT_CONNECTED", async () => {
  let calls = 0;
  const fetchImpl = async () => { calls++; throw new Error("must not call"); };
  let r = await handleCoinbaseViewOnly({}, readCoinbaseConfig({}), { fetchImpl });
  assert.equal(r.status, 503);
  assert.equal((await r.json()).error.code, "NOT_CONFIGURED");
  const cfg = readCoinbaseConfig({
    MTI6_COINBASE_CDP_API_KEY_NAME: "n", MTI6_COINBASE_CDP_API_PRIVATE_KEY: "p",
    MTI6_COINBASE_VIEW_ONLY: "1",
  });
  r = await handleCoinbaseViewOnly({}, cfg, {});
  assert.equal((await r.json()).error.code, "NOT_CONNECTED");
  assert.equal(calls, 0);
});

test("scope-proofed read returns accounts only after key_permissions", async () => {
  const seen = [];
  const fetchImpl = async (url) => {
    seen.push(url);
    const body = url.endsWith("key_permissions")
      ? { can_view: true, can_trade: false, can_transfer: false }
      : { accounts: [{ uuid: "u1", name: "BTC", currency: "BTC", available_balance: { value: "0.1" }, hold: { value: "0" } }] };
    return { ok: true, status: 200, json: async () => body };
  };
  const cfg = readCoinbaseConfig({
    MTI6_COINBASE_CDP_API_KEY_NAME: "n", MTI6_COINBASE_CDP_API_PRIVATE_KEY: "p",
    MTI6_COINBASE_VIEW_ONLY: "1",
  });
  const r = await handleCoinbaseViewOnly({}, cfg, { fetchImpl, mintJwt: async () => "test-jwt", ownerVerified: true });
  const j = await r.json();
  assert.equal(j.data.state, "LIVE");
  assert.equal(j.data.accounts[0].available, "0.1");
  assert.match(seen[0], /key_permissions/);
});

test("Slice A coinbase: upstream fetch carries timeout signal; 429 retryAfter surfaced", async () => {
  const cfg = readCoinbaseConfig({
    MTI6_COINBASE_CDP_API_KEY_NAME: "n", MTI6_COINBASE_CDP_API_PRIVATE_KEY: "p",
    MTI6_COINBASE_VIEW_ONLY: "1",
  });
  let seenInit = null;
  const fetchImpl = async (url, init) => {
    seenInit = init;
    return { ok: false, status: 429, headers: { get: () => "45" }, json: async () => ({}) };
  };
  const r = await handleCoinbaseViewOnly({}, cfg, { fetchImpl, mintJwt: async () => "test-jwt", ownerVerified: true });
  assert.equal(r.status, 429);
  assert.ok(seenInit.signal, "AbortSignal timeout present");
  assert.equal((await r.json()).error.retryAfterSec, 45);
});

// --- Lane7 JWT minter tests: throwaway keys in-test, no network, no real secrets ---
import { generateKeyPairSync, verify } from "node:crypto";
import { createCoinbaseJwtMinter } from "../netlify/functions/mti6-proxy-coinbase.mjs";
const ecCfg = (pem) => readCoinbaseConfig({
  MTI6_COINBASE_CDP_API_KEY_NAME: "organizations/test/apiKeys/test",
  MTI6_COINBASE_CDP_API_PRIVATE_KEY: pem, MTI6_COINBASE_VIEW_ONLY: "1" });
const dec = (seg) => JSON.parse(Buffer.from(seg, "base64url").toString());

test("minter: ES256 claims exact, signature verifies, 64-byte JOSE sig", async () => {
  const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const pem = privateKey.export({ type: "pkcs8", format: "pem" });
  const mint = createCoinbaseJwtMinter(ecCfg(pem), { nowSec: 1700000000 });
  const jwt = await mint("GET", "/api/v3/brokerage/key_permissions");
  const [h, p, sig] = jwt.split(".");
  const header = dec(h), payload = dec(p);
  assert.equal(header.alg, "ES256"); assert.equal(header.typ, "JWT");
  assert.equal(header.kid, "organizations/test/apiKeys/test");
  assert.ok(/^[0-9a-f]{32}$/.test(header.nonce));
  assert.equal(payload.sub, header.kid); assert.equal(payload.iss, "cdp");
  assert.equal(payload.exp - payload.nbf, 120);
  assert.equal(payload.uri, "GET api.coinbase.com/api/v3/brokerage/key_permissions");
  assert.equal(Buffer.from(sig, "base64url").length, 64);
  assert.ok(verify("sha256", Buffer.from(h + "." + p),
    { key: publicKey, dsaEncoding: "ieee-p1363" }, Buffer.from(sig, "base64url")));
});

test("minter: fresh nonce per call; \\n-escaped one-line PEM accepted", async () => {
  const { privateKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const pem = privateKey.export({ type: "pkcs8", format: "pem" });
  const mint = createCoinbaseJwtMinter(ecCfg(pem.replace(/\n/g, "\\n")));
  const a = await mint("GET", "/api/v3/brokerage/accounts");
  const b = await mint("GET", "/api/v3/brokerage/accounts");
  assert.notEqual(a, b);
  assert.notEqual(dec(a.split(".")[0]).nonce, dec(b.split(".")[0]).nonce);
});

test("minter: refuses non-GET / banned / non-allowlisted URIs", async () => {
  const { privateKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const mint = createCoinbaseJwtMinter(ecCfg(privateKey.export({ type: "pkcs8", format: "pem" })));
  await assert.rejects(() => mint("POST", "/api/v3/brokerage/orders"), /SCOPE_REFUSED/);
  await assert.rejects(() => mint("GET", "/api/v3/brokerage/portfolios/move_funds"), /SCOPE_REFUSED/);
  await assert.rejects(() => mint("GET", "/api/v3/brokerage/payment_methods"), /SCOPE_REFUSED/);
});

test("minter: Ed25519 / P-384 / garbage / gate-off refused KEY_INVALID, no key echo", () => {
  const ed = generateKeyPairSync("ed25519").privateKey.export({ type: "pkcs8", format: "pem" });
  const p384 = generateKeyPairSync("ec", { namedCurve: "secp384r1" }).privateKey.export({ type: "pkcs8", format: "pem" });
  for (const bad of [ed, p384, "not-a-pem"]) {
    assert.throws(() => createCoinbaseJwtMinter(ecCfg(bad)),
      (e) => e.code === "KEY_INVALID" && !String(e.message).includes("PRIVATE"));
  }
  const { privateKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const off = { ...ecCfg(privateKey.export({ type: "pkcs8", format: "pem" })), viewOnly: false };
  assert.throws(() => createCoinbaseJwtMinter(off), /KEY_INVALID/);
});

test("handler+minter end-to-end fake fetch: scope first, partial flag, no JWT/key in body", async () => {
  const { privateKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const pem = privateKey.export({ type: "pkcs8", format: "pem" });
  const cfg = ecCfg(pem);
  const auths = [];
  const fetchImpl = async (url, init) => {
    auths.push(init.headers.Authorization);
    const body = url.endsWith("key_permissions")
      ? { can_view: true, can_trade: false, can_transfer: false }
      : { accounts: [], has_next: true };
    return { ok: true, status: 200, json: async () => body };
  };
  const r = await handleCoinbaseViewOnly({}, cfg,
    { fetchImpl, mintJwt: createCoinbaseJwtMinter(cfg), ownerVerified: true });
  const text = await r.text();
  const j = JSON.parse(text);
  assert.equal(j.data.partial, true); assert.ok(j.data.fetchedAt);
  assert.equal(auths.length, 2); assert.notEqual(auths[0], auths[1]); // fresh JWT per GET
  assert.ok(!text.includes("Bearer") && !text.includes("PRIVATE"));
});

test("handler error hygiene: mint/fetch internals never echoed", async () => {
  const cfg = ecCfg("placeholder");
  const r = await handleCoinbaseViewOnly({}, cfg, {
    fetchImpl: async () => { throw new Error("secret-internal-detail"); },
    mintJwt: async () => "test-jwt", ownerVerified: true });
  const text = await r.text();
  assert.ok(!text.includes("secret-internal-detail"));
  assert.equal(JSON.parse(text).error.code, "ERROR");
});


// --- Retry lane7 (7a669b3): owner gate + truth hardening ---
test("R7 owner gate: wired mint+fetch without owner proof = OWNER_GATE, zero calls", async () => {
  const cfg = readCoinbaseConfig({
    MTI6_COINBASE_CDP_API_KEY_NAME: "n", MTI6_COINBASE_CDP_API_PRIVATE_KEY: "p",
    MTI6_COINBASE_VIEW_ONLY: "1" });
  let calls = 0, mints = 0;
  const deps = { fetchImpl: async () => { calls++; throw new Error("must not call"); },
    mintJwt: async () => { mints++; return "test-jwt"; } };
  for (const extra of [{}, { ownerVerified: false }, { ownerVerified: "true" }]) {
    const r = await handleCoinbaseViewOnly({ ownerVerified: true }, cfg, { ...deps, ...extra });
    assert.equal(r.status, 503);
    const j = await r.json();
    assert.equal(j.error.code, "OWNER_GATE"); assert.match(j.error.message, /NOT_CONNECTED/);
  }
  assert.equal(calls, 0); assert.equal(mints, 0); // payload claim never counts
});

test("R7 partial when >50 rows; malformed accounts = ERROR not NO_DATA; null rows safe", async () => {
  const cfg = readCoinbaseConfig({
    MTI6_COINBASE_CDP_API_KEY_NAME: "n", MTI6_COINBASE_CDP_API_PRIVATE_KEY: "p",
    MTI6_COINBASE_VIEW_ONLY: "1" });
  const mk = (accountsBody) => async (url) => ({ ok: true, status: 200,
    json: async () => url.endsWith("key_permissions")
      ? { can_view: true, can_trade: false, can_transfer: false } : accountsBody });
  const deps = (b) => ({ fetchImpl: mk(b), mintJwt: async () => "t", ownerVerified: true });
  let j = await (await handleCoinbaseViewOnly({}, cfg,
    deps({ accounts: Array.from({ length: 80 }, (_, i) => ({ uuid: "u" + i })), has_next: false }))).json();
  assert.equal(j.data.accountCount, 80); assert.equal(j.data.accounts.length, 50);
  assert.equal(j.data.partial, true);
  let r = await handleCoinbaseViewOnly({}, cfg, deps({ accounts: "nope" }));
  assert.equal((await r.json()).error.code, "ERROR");
  j = await (await handleCoinbaseViewOnly({}, cfg,
    deps({ accounts: [null, { uuid: "u", available_balance: { value: "1e9" } }] }))).json();
  assert.equal(j.data.accounts[0].uuid, null);
  assert.equal(j.data.accounts[1].available, null); // non-decimal amount = UNKNOWN
});

test("R7 redirect manual + retry-after capped; readCoinbaseConfig(null) safe", async () => {
  assert.equal(readCoinbaseConfig(null).configured, false);
  const cfg = readCoinbaseConfig({
    MTI6_COINBASE_CDP_API_KEY_NAME: "n", MTI6_COINBASE_CDP_API_PRIVATE_KEY: "p",
    MTI6_COINBASE_VIEW_ONLY: "1" });
  let init = null;
  const fetchImpl = async (url, i) => { init = i;
    return { ok: false, status: 429, headers: { get: () => "99999999" }, json: async () => ({}) }; };
  const r = await handleCoinbaseViewOnly({}, cfg,
    { fetchImpl, mintJwt: async () => "t", ownerVerified: true });
  assert.equal(init.redirect, "manual");
  assert.equal((await r.json()).error.retryAfterSec, 3600);
});
