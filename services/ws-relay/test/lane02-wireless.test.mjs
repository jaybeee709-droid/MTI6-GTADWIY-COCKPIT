// Lane 02 wireless slice tests — offline, fake sockets only, no network.
import { test } from "node:test";
import assert from "node:assert/strict";
import { FinnhubClient } from "../src/finnhub-client.mjs";
import { snapshotEnvelope } from "../src/gateway-contract.mjs";
import { RelayHub } from "../src/relay.mjs";
import { createRelayServer } from "../src/server.mjs";

class FakeSocket {
  constructor(url) { this.url = url; this.sent = []; this.listeners = {}; this.closed = false; }
  addEventListener(ev, fn) { (this.listeners[ev] ||= []).push(fn); }
  emit(ev, arg) { for (const fn of this.listeners[ev] || []) fn(arg); }
  send(text) { this.sent.push(JSON.parse(text)); }
  close() { if (!this.closed) { this.closed = true; this.emit("close", { code: 1000 }); } }
  open() { this.emit("open", {}); }
  message(obj) { this.emit("message", { data: JSON.stringify(obj) }); }
}
function harness({ onTrade } = {}) {
  const sockets = [], timers = [];
  let now = 1_000_000;
  const client = new FinnhubClient({
    apiKey: "TESTKEY-not-real", symbols: ["AAPL"],
    socketFactory: (url) => { const s = new FakeSocket(url); sockets.push(s); return s; },
    now: () => now, rng: () => 0.5, onTrade,
    setTimer: (fn, ms) => { const t = { fn, ms, unref() {} }; timers.push(t); return t; },
    clearTimer: (t) => { const i = timers.indexOf(t); if (i >= 0) timers.splice(i, 1); },
  });
  return { client, sockets, timers, setNow: (v) => { now = v; }, now: () => now };
}

test("envelope: live socket + only stale rows = STALE, never LIVE", () => {
  const h = harness();
  h.client.start(); h.sockets[0].open();
  h.sockets[0].message({ type: "trade", data: [{ s: "AAPL", p: 100, t: h.now() - 600_000, v: 1 }] });
  const env = snapshotEnvelope(h.client, ["AAPL"], h.now());
  assert.equal(env.connection.truth, "LIVE");
  assert.equal(env.data[0].truth, "STALE");
  assert.equal(env.truth, "STALE");
});

test("envelope: one fresh row = LIVE; delayed-only = DELAYED", () => {
  const h = harness();
  h.client.start(); h.sockets[0].open();
  h.sockets[0].message({ type: "trade", data: [{ s: "AAPL", p: 100, t: h.now() - 60_000, v: 1 }] });
  assert.equal(snapshotEnvelope(h.client, ["AAPL"], h.now()).truth, "DELAYED");
  h.sockets[0].message({ type: "trade", data: [{ s: "AAPL", p: 101, t: h.now() - 1_000, v: 1 }] });
  assert.equal(snapshotEnvelope(h.client, ["AAPL"], h.now()).truth, "LIVE");
});

test("handshake timeout counts exactly one breaker failure", () => {
  const h = harness();
  h.client.start();
  const handshake = h.timers.find((t) => t.ms === 10_000);
  assert.ok(handshake);
  handshake.fn(); // closes socket (close handler fires) + records failure
  assert.equal(h.client.breaker.snapshot().failuresInWindow, 1);
  assert.equal(h.client.attempt, 1);
});

test("out-of-order trade is counted, not fanned out, latest kept", () => {
  const seen = [];
  const h = harness({ onTrade: (s) => seen.push(s.price) });
  h.client.start(); h.sockets[0].open();
  h.sockets[0].message({ type: "trade", data: [{ s: "AAPL", p: 101, t: h.now(), v: 1 }] });
  h.sockets[0].message({ type: "trade", data: [{ s: "AAPL", p: 99, t: h.now() - 5_000, v: 1 }] });
  assert.deepEqual(seen, [101]);
  assert.equal(h.client.snapshot(["AAPL"])[0].price, 101);
  assert.equal(h.client.status().outOfOrderTrades, 1);
});

test("hub subscribe is bounded (100 entries max processed)", () => {
  const hub = new RelayHub({ allowlist: ["AAPL"] });
  const client = hub.addClient(() => {});
  const r = hub.subscribe(client, Array.from({ length: 500 }, () => "NOPE"));
  assert.equal(r.rejected.length, 100);
  hub.close();
});

test("snapshot ?symbols=none-allowlisted = empty NO_DATA, not full allowlist", async () => {
  const config = { port: 0, finnhubKey: null, relayToken: "test-token-not-real",
    symbols: ["AAPL"], rejectedSymbols: [], overCapSymbols: [] };
  const { httpServer } = createRelayServer({ config, log: () => {} });
  await new Promise((r) => httpServer.listen(0, "127.0.0.1", r));
  const port = httpServer.address().port;
  const headers = { authorization: "Bearer test-token-not-real" };
  try {
    const bad = await (await fetch(`http://127.0.0.1:${port}/snapshot?symbols=ZZZZ`, { headers })).json();
    assert.deepEqual(bad.data, []);
    const all = await (await fetch(`http://127.0.0.1:${port}/snapshot`, { headers })).json();
    assert.equal(all.data.length, 1);
    assert.equal(all.data[0].symbol, "AAPL");
  } finally { httpServer.close(); }
});
