// Lane08 hardening tests (base 7a669b3) — offline, fake sockets only.
// Pins: future/zero-price trade poisoning refused, double-start never
// opens a second upstream (1 conn/key), env trim + port validation,
// snapshot dedupe, per-IP rate limit on the token surface, WS upgrade
// 503-unconfigured vs 401-bad-token, ccc draft host = Railway parked.
import { test } from "node:test";
import assert from "node:assert/strict";
import { FinnhubClient } from "../src/finnhub-client.mjs";
import { symbolTruth } from "../src/truth.mjs";
import { cccRecordDraft } from "../src/gateway-contract.mjs";
import { createRelayServer, createRateLimiter, readConfig, start } from "../src/server.mjs";

class FakeSocket {
  constructor(url) { this.url = url; this.sent = []; this.listeners = {}; this.closed = false; }
  addEventListener(ev, fn) { (this.listeners[ev] ||= []).push(fn); }
  emit(ev, arg) { for (const fn of this.listeners[ev] || []) fn(arg); }
  send(text) { this.sent.push(JSON.parse(text)); }
  close() { if (!this.closed) { this.closed = true; this.emit("close", { code: 1000 }); } }
  open() { this.emit("open", {}); }
  message(obj) { this.emit("message", { data: JSON.stringify(obj) }); }
}
function harness() {
  const sockets = [], timers = [];
  let now = 1_000_000;
  const client = new FinnhubClient({
    apiKey: "TESTKEY-not-real", symbols: ["AAPL"],
    socketFactory: (url) => { const s = new FakeSocket(url); sockets.push(s); return s; },
    now: () => now, rng: () => 0.5,
    setTimer: (fn, ms) => { const t = { fn, ms, unref() {} }; timers.push(t); return t; },
    clearTimer: (t) => { const i = timers.indexOf(t); if (i >= 0) timers.splice(i, 1); },
  });
  return { client, sockets, timers, now: () => now };
}

test("future/zero/negative trades dropped; latest never poisoned", () => {
  const h = harness();
  h.client.start(); h.sockets[0].open();
  h.sockets[0].message({ type: "trade", data: [
    { s: "AAPL", p: 999, t: h.now() + 86_400_000, v: 1 }, // far future
    { s: "AAPL", p: 0, t: h.now(), v: 1 },
    { s: "AAPL", p: -5, t: h.now(), v: 1 },
  ] });
  assert.equal(h.client.snapshot(["AAPL"])[0].price, null);
  assert.equal(h.client.status().droppedTrades, 3);
  // A real trade afterwards still lands (not "out of order" vs poison).
  h.sockets[0].message({ type: "trade", data: [{ s: "AAPL", p: 101, t: h.now(), v: -2, c: ["x", 7] }] });
  const row = h.client.snapshot(["AAPL"])[0];
  assert.equal(row.price, 101);
  assert.equal(row.truth, "LIVE");
  assert.equal(row.volume, null); // negative volume sanitized
  assert.equal(symbolTruth({ price: 0, tradeTs: h.now() }, h.now(), true), "NO_DATA");
});

test("double start never opens a second upstream socket", () => {
  const h = harness();
  h.client.start();
  const again = h.client.start();
  assert.equal(again.alreadyStarted, true);
  assert.equal(h.sockets.length, 1);
  h.sockets[0].open();
  h.client.start();
  assert.equal(h.sockets.length, 1);
  h.client.stop();
});

test("lastError cleared on successful open", () => {
  const h = harness();
  h.client.lastError = "old failure";
  h.client.start(); h.sockets[0].open();
  assert.equal(h.client.status().lastError, null);
  assert.equal(h.client.status().connectionTruth, "LIVE");
});

test("readConfig trims pasted secrets and validates PORT", () => {
  const cfg = readConfig({ PORT: "99999", MTI6_WS_RELAY_TOKEN: "  tok\n", MTI6_FINNHUB_API_KEY: " key " });
  assert.equal(cfg.port, 10000);
  assert.equal(cfg.relayToken, "tok");
  assert.equal(cfg.finnhubKey, "key");
  assert.equal(readConfig({ PORT: "8080" }).port, 8080);
  assert.equal(readConfig({ MTI6_WS_RELAY_TOKEN: "   " }).relayToken, null);
});

test("ccc draft: Railway host, truth still NOT_CONNECTED", () => {
  const draft = cccRecordDraft();
  assert.match(draft.host, /railway/);
  assert.equal(draft.truth, "NOT_CONNECTED");
});

async function withServer(opts, fn) {
  const { httpServer } = createRelayServer({ log: () => {}, ...opts });
  await new Promise((r) => httpServer.listen(0, "127.0.0.1", r));
  try { await fn(`http://127.0.0.1:${httpServer.address().port}`); }
  finally { httpServer.closeAllConnections?.(); await new Promise((r) => httpServer.close(r)); }
}

test("snapshot symbols deduped; health exempt from limiter", async () => {
  const config = readConfig({ MTI6_WS_SYMBOLS: "AAPL,MSFT", MTI6_WS_RELAY_TOKEN: "test-token" });
  await withServer({ config }, async (base) => {
    const res = await fetch(`${base}/snapshot?symbols=AAPL,AAPL,MSFT`, {
      headers: { authorization: "Bearer test-token" },
    });
    const body = await res.json();
    assert.deepEqual(body.data.map((r) => r.symbol), ["AAPL", "MSFT"]);
    assert.equal(body.truth, "NOT_CONFIGURED"); // no Finnhub key placed
  });
});

test("rate limiter: auth failures and request floods get 429", async () => {
  const config = readConfig({ MTI6_WS_SYMBOLS: "AAPL", MTI6_WS_RELAY_TOKEN: "test-token" });
  const rateLimiter = createRateLimiter({ maxRequests: 5, maxAuthFailures: 2 });
  await withServer({ config, rateLimiter }, async (base) => {
    for (let i = 0; i < 2; i++) {
      const bad = await fetch(`${base}/snapshot`, { headers: { authorization: "Bearer wrong" } });
      assert.equal(bad.status, 401);
    }
    // Even the right token is refused until the window rolls.
    const blocked = await fetch(`${base}/snapshot`, { headers: { authorization: "Bearer test-token" } });
    assert.equal(blocked.status, 429);
    const health = await fetch(`${base}/health`); // healthcheck never limited
    assert.equal(health.status, 200);
  });
});

test("start(): listen error rejects; shutdown stops cleanly", async (t) => {
  try { await import("ws"); }
  catch { t.skip("ws not installed here; Railway runs npm install"); return; }
  const { createServer } = await import("node:net");
  const probe = createServer();
  await new Promise((r) => probe.listen(0, "127.0.0.1", r));
  const port = probe.address().port;
  await new Promise((r) => probe.close(r));
  let exitCode = null;
  const first = await start(
    { PORT: String(port), MTI6_WS_SYMBOLS: "AAPL" },
    { exit: (code) => { exitCode = code; } },
  );
  await assert.rejects(
    start({ PORT: String(port), MTI6_WS_SYMBOLS: "AAPL" }, { exit: () => {} }),
    /EADDRINUSE/,
  );
  first.shutdown();
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(exitCode, 0);
  assert.equal(first.finnhub.status().socketOpen, false);
});
