import { test } from "node:test";
import assert from "node:assert/strict";
import { FinnhubClient, redact } from "../src/finnhub-client.mjs";
import { backoffDelayMs, CircuitBreaker } from "../src/backoff.mjs";
import { symbolTruth, connectionTruth } from "../src/truth.mjs";
import { parseSymbolList } from "../src/symbols.mjs";
import { RelayHub } from "../src/relay.mjs";
import { snapshotEnvelope } from "../src/gateway-contract.mjs";
import { createRelayServer, attachWebSocket, readConfig } from "../src/server.mjs";

// --- fakes ---------------------------------------------------------------
class FakeSocket {
  constructor(url) { this.url = url; this.sent = []; this.listeners = {}; this.closed = false; }
  addEventListener(ev, fn) { (this.listeners[ev] ||= []).push(fn); }
  emit(ev, arg) { for (const fn of this.listeners[ev] || []) fn(arg); }
  send(text) { this.sent.push(JSON.parse(text)); }
  close() { if (!this.closed) { this.closed = true; this.emit("close", { code: 1000 }); } }
  open() { this.emit("open", {}); }
  message(obj) { this.emit("message", { data: JSON.stringify(obj) }); }
}
function harness({ symbols = ["AAPL", "MSFT"], apiKey = "TESTKEY-not-real" } = {}) {
  const sockets = [], timers = [];
  let now = 1_000_000;
  const client = new FinnhubClient({
    apiKey, symbols,
    socketFactory: (url) => { const s = new FakeSocket(url); sockets.push(s); return s; },
    now: () => now, rng: () => 0.5,
    setTimer: (fn, ms) => { const t = { fn, ms, unref() {} }; timers.push(t); return t; },
    clearTimer: (t) => { const i = timers.indexOf(t); if (i >= 0) timers.splice(i, 1); },
  });
  return { client, sockets, timers, setNow: (v) => { now = v; }, now: () => now,
           runTimers: () => { const due = timers.splice(0); for (const t of due) t.fn(); } };
}

// --- symbols / truth / backoff -------------------------------------------
test("symbol list: normalize, dedupe, reject junk, cap 50 with overCap reported", () => {
  const many = Array.from({ length: 55 }, (_, i) => `S${i}`).join(",");
  const r = parseSymbolList(`aapl, AAPL ,bad symbol!,BINANCE:BTCUSDT,${many}`);
  assert.deepEqual(r.symbols.slice(0, 2), ["AAPL", "BINANCE:BTCUSDT"]);
  assert.equal(r.symbols.length, 50);
  assert.equal(r.rejected.length, 1);
  assert.ok(r.overCap.length >= 5);
});

test("truth labels: quiet=NO_DATA, fresh+open=LIVE, fresh+down=DELAYED, old=STALE, future=ERROR", () => {
  const now = 1_000_000;
  assert.equal(symbolTruth(null, now, true), "NO_DATA");
  assert.equal(symbolTruth({ price: 1, tradeTs: now - 1_000 }, now, true), "LIVE");
  assert.equal(symbolTruth({ price: 1, tradeTs: now - 1_000 }, now, false), "DELAYED");
  assert.equal(symbolTruth({ price: 1, tradeTs: now - 60_000 }, now, true), "DELAYED");
  assert.equal(symbolTruth({ price: 1, tradeTs: now - 600_000 }, now, true), "STALE");
  assert.equal(symbolTruth({ price: 1, tradeTs: now + 60_000 }, now, true), "ERROR");
});

test("connection truth: NOT_CONFIGURED / NOT_CONNECTED / LIVE / silent STALE / DISCONNECTED", () => {
  const base = { configured: true, everConnected: false, socketOpen: false, lastMessageAt: null, now: 1_000_000 };
  assert.equal(connectionTruth({ ...base, configured: false }), "NOT_CONFIGURED");
  assert.equal(connectionTruth(base), "NOT_CONNECTED");
  assert.equal(connectionTruth({ ...base, everConnected: true, socketOpen: true, lastMessageAt: 999_000 }), "LIVE");
  assert.equal(connectionTruth({ ...base, everConnected: true, socketOpen: true, lastMessageAt: 800_000 }), "STALE");
  assert.equal(connectionTruth({ ...base, everConnected: true }), "DISCONNECTED");
});

test("backoff: exponential ceiling capped 30s, full jitter", () => {
  assert.equal(backoffDelayMs(0, { rng: () => 1 }), 1_000);
  assert.equal(backoffDelayMs(3, { rng: () => 1 }), 8_000);
  assert.equal(backoffDelayMs(20, { rng: () => 1 }), 30_000);
  assert.equal(backoffDelayMs(3, { rng: () => 0 }), 0);
});

test("circuit: 429 opens immediately; 5 failures open; half-open single probe; success resets", () => {
  let now = 0;
  const cb = new CircuitBreaker({ now: () => now });
  cb.recordFailure({ rateLimited: true });
  assert.equal(cb.isOpen, true);
  assert.equal(cb.canAttempt(), false);
  now += 61_000;
  assert.equal(cb.canAttempt(), true);
  cb.beginAttempt();
  assert.equal(cb.canAttempt(), false); // one probe only
  cb.recordSuccess();
  assert.equal(cb.isOpen, false);
  for (let i = 0; i < 5; i++) cb.recordFailure();
  assert.equal(cb.isOpen, true);
  assert.ok(cb.retryAfterMs() > 0);
});

// --- finnhub client --------------------------------------------------------
test("no key => NOT_CONFIGURED, no socket attempted", () => {
  const h = harness({ apiKey: null });
  assert.deepEqual(h.client.start(), { started: false, truth: "NOT_CONFIGURED" });
  assert.equal(h.sockets.length, 0);
  assert.equal(h.client.status().connectionTruth, "NOT_CONFIGURED");
});

test("subscribe on open for exactly the allowlist; key only in upstream URL", () => {
  const h = harness();
  h.client.start();
  assert.equal(h.sockets.length, 1);
  assert.match(h.sockets[0].url, /^wss:\/\/ws\.finnhub\.io\?token=/);
  h.sockets[0].open();
  assert.deepEqual(h.sockets[0].sent, [
    { type: "subscribe", symbol: "AAPL" },
    { type: "subscribe", symbol: "MSFT" },
  ]);
  assert.equal(h.client.status().connectionTruth, "LIVE");
  assert.ok(!JSON.stringify(h.client.status()).includes("TESTKEY"));
});

test("trades parsed, latest kept, ping is liveness only, junk/unsubscribed dropped", () => {
  const h = harness();
  h.client.start(); h.sockets[0].open();
  h.sockets[0].message({ type: "ping" });
  assert.equal(h.client.snapshot()[0].truth, "NO_DATA"); // quiet market, honest
  h.sockets[0].message({ type: "trade", data: [
    { s: "AAPL", p: 200.5, t: h.now() - 500, v: 10, c: ["1"] },
    { s: "TSLA", p: 1, t: h.now(), v: 1 },          // not subscribed
    { s: "MSFT", p: "x", t: h.now(), v: 1 },        // malformed
  ]});
  const [aapl, msft] = h.client.snapshot();
  assert.equal(aapl.price, 200.5); assert.equal(aapl.truth, "LIVE");
  assert.equal(msft.truth, "NO_DATA");
  assert.equal(h.client.droppedTrades, 2);
});

test("provider error + close => DISCONNECTED, reconnect scheduled with backoff, resubscribes", () => {
  const h = harness();
  h.client.start(); h.sockets[0].open();
  h.sockets[0].message({ type: "error", msg: "boom token=TESTKEY-not-real" });
  assert.ok(!h.client.status().lastError.includes("TESTKEY"));
  h.sockets[0].close();
  assert.equal(h.client.status().connectionTruth, "DISCONNECTED");
  h.runTimers(); // fire reconnect (watchdog/handshake timers cleared on close)
  assert.equal(h.sockets.length, 2);
  h.sockets[1].open();
  assert.equal(h.sockets[1].sent.length, 2); // full resubscribe
  assert.equal(h.client.status().connectionTruth, "LIVE");
});

test("429 handshake error opens circuit: no immediate reconnect spin", () => {
  const h = harness();
  h.client.start();
  h.sockets[0].emit("error", { message: "Unexpected server response: 429" });
  h.sockets[0].emit("close", { code: 1006 });
  assert.equal(h.client.breaker.isOpen, true);
  const delays = h.timers.map((t) => t.ms);
  assert.ok(delays.some((d) => d >= 60_000), `expected circuit delay, got ${delays}`);
});

test("redact strips key and token= params", () => {
  assert.equal(redact("wss://x?token=abc123 failed abc123", "abc123"),
    "wss://x?token=[REDACTED] failed [REDACTED]");
});

test("envelope: quiet socket = NO_DATA not fake LIVE; unconfigured = NOT_CONFIGURED", () => {
  const h = harness();
  h.client.start(); h.sockets[0].open();
  let env = snapshotEnvelope(h.client, ["AAPL"], h.now());
  assert.equal(env.truth, "NO_DATA"); assert.equal(env.execution, "DISABLED");
  h.sockets[0].message({ type: "trade", data: [{ s: "AAPL", p: 1, t: h.now(), v: 1 }] });
  env = snapshotEnvelope(h.client, ["AAPL"], h.now());
  assert.equal(env.truth, "LIVE");
  const h2 = harness({ apiKey: null });
  assert.equal(snapshotEnvelope(h2.client, ["AAPL"], h2.now()).truth, "NOT_CONFIGURED");
});

// --- relay hub -------------------------------------------------------------
test("hub: allowlist-only subscribe, coalesced flush, client cap", () => {
  const sent = [];
  let flushFn;
  const hub = new RelayHub({ allowlist: ["AAPL"], maxClients: 1,
    setTimer: (fn) => { flushFn = fn; return { unref() {} }; }, clearTimer: () => {} });
  const c = hub.addClient((t) => sent.push(JSON.parse(t)));
  assert.equal(hub.addClient(() => {}), null); // cap
  assert.deepEqual(hub.subscribe(c, ["aapl", "TSLA", "bad symbol"]),
    { subscribed: ["AAPL"], rejected: ["TSLA", "bad symbol"] });
  hub.publish({ symbol: "AAPL", price: 1 });
  hub.publish({ symbol: "AAPL", price: 2 }); // coalesces to latest
  hub.publish({ symbol: "MSFT", price: 3 }); // not subscribed
  flushFn();
  assert.deepEqual(sent, [{ type: "trades", trades: [{ symbol: "AAPL", price: 2 }] }]);
});

// --- http server -----------------------------------------------------------
async function withServer(config, fn) {
  const { httpServer, finnhub, hub } = createRelayServer({ config, log: () => {} });
  await new Promise((r) => httpServer.listen(0, r));
  const base = `http://127.0.0.1:${httpServer.address().port}`;
  try { await fn(base, { finnhub, hub, httpServer }); }
  finally { finnhub.stop(); hub.close(); httpServer.close(); }
}

test("http: health public+truthful; snapshot needs token; no token configured => 503", async () => {
  await withServer(readConfig({ MTI6_WS_SYMBOLS: "AAPL" }), async (base) => {
    const health = await (await fetch(`${base}/health`)).json();
    assert.deepEqual([health.ok, health.truth], [true, "NOT_CONFIGURED"]);
    const snap = await fetch(`${base}/snapshot`);
    assert.equal(snap.status, 503);
  });
  await withServer(readConfig({ MTI6_WS_SYMBOLS: "AAPL", MTI6_WS_RELAY_TOKEN: "relay-secret" }), async (base) => {
    assert.equal((await fetch(`${base}/snapshot`)).status, 401);
    assert.equal((await fetch(`${base}/snapshot`, { headers: { authorization: "Bearer wrong" } })).status, 401);
    const ok = await fetch(`${base}/snapshot?symbols=AAPL,TSLA`, { headers: { authorization: "Bearer relay-secret" } });
    const body = await ok.json();
    assert.equal(ok.status, 200);
    assert.equal(body.truth, "NOT_CONFIGURED"); // no Finnhub key on relay
    assert.deepEqual(body.data.map((d) => d.symbol), ["AAPL"]); // TSLA not on allowlist
    assert.ok(!JSON.stringify(body).includes("relay-secret"));
  });
});

test("ws stream: auth required, hello+subscribe+coalesced trade fan-out", async (t) => {
  let WS;
  try { WS = await import("ws"); }
  catch {
    // Local proof path: sibling build checkout has ws installed.
    try { WS = await import(process.env.MTI6_WS_MODULE_PATH); }
    catch { t.skip("ws not installed here; Render runs npm install"); return; }
  }
  const config = readConfig({ MTI6_WS_SYMBOLS: "AAPL", MTI6_WS_RELAY_TOKEN: "relay-secret", MTI6_FINNHUB_API_KEY: "TESTKEY" });
  const { httpServer, finnhub, hub } = createRelayServer({ config, log: () => {} });
  // Swap upstream for a fake so no real Finnhub connection is made.
  finnhub.socketFactory = (url) => { const s = new FakeSocket(url); finnhub._fake = s; return s; };
  await attachWebSocket({ httpServer, hub, finnhub, config, WebSocketServer: WS.WebSocketServer || WS.default.WebSocketServer });
  await new Promise((r) => httpServer.listen(0, r));
  const port = httpServer.address().port;
  try {
    const denied = new (WS.WebSocket || WS.default.WebSocket)(`ws://127.0.0.1:${port}/stream`);
    await new Promise((resolve) => { denied.on("error", resolve); denied.on("open", resolve); });
    assert.notEqual(denied.readyState, 1);

    finnhub.start(); finnhub._fake.open();
    const ws = new (WS.WebSocket || WS.default.WebSocket)(`ws://127.0.0.1:${port}/stream`, { headers: { authorization: "Bearer relay-secret" } });
    const msgs = [];
    ws.on("message", (d) => msgs.push(JSON.parse(String(d))));
    await new Promise((r) => ws.on("open", r));
    ws.send(JSON.stringify({ type: "subscribe", symbols: ["AAPL", "TSLA"] }));
    await new Promise((r) => setTimeout(r, 50));
    finnhub._fake.message({ type: "trade", data: [{ s: "AAPL", p: 42, t: Date.now(), v: 1 }] });
    await new Promise((r) => setTimeout(r, 400)); // coalesce flush 250ms
    assert.equal(msgs[0].type, "hello");
    assert.deepEqual(msgs.find((m) => m.type === "subscribed").rejected, ["TSLA"]);
    const trades = msgs.find((m) => m.type === "trades");
    assert.equal(trades.trades[0].price, 42);
    ws.close();
  } finally { finnhub.stop(); hub.close(); httpServer.close(); }
});
