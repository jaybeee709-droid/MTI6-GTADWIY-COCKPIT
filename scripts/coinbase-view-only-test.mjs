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
  const r = await handleCoinbaseViewOnly({}, cfg, { fetchImpl, mintJwt: async () => "test-jwt" });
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
  const r = await handleCoinbaseViewOnly({}, cfg, { fetchImpl, mintJwt: async () => "test-jwt" });
  assert.equal(r.status, 429);
  assert.ok(seenInit.signal, "AbortSignal timeout present");
  assert.equal((await r.json()).error.retryAfterSec, 45);
});
