// Fan-out hub: one upstream Finnhub socket -> many downstream consumers.
// Consumers may only subscribe to symbols already on the server-side
// allowlist (MTI6_WS_SYMBOLS). A consumer can never add upstream symbols,
// so the public surface cannot burn the 50-symbol free-plan cap.
// Updates are coalesced per consumer (latest price per symbol per flush).
import { normalizeSymbol } from "./symbols.mjs";

export class RelayHub {
  constructor({ allowlist = [], flushMs = 250, maxClients = 50, setTimer = setInterval, clearTimer = clearInterval } = {}) {
    this.allowlist = new Set(allowlist);
    this.flushMs = flushMs;
    this.maxClients = maxClients;
    this.clients = new Map(); // id -> {send, symbols:Set, pending:Map, timer}
    this._seq = 0;
    this._setTimer = setTimer;
    this._clearTimer = clearTimer;
  }

  get clientCount() { return this.clients.size; }

  addClient(send) {
    if (this.clients.size >= this.maxClients) return null; // caller sends 503-style refusal
    const id = ++this._seq;
    const client = { id, send, symbols: new Set(), pending: new Map(), timer: null };
    client.timer = this._setTimer(() => this._flush(client), this.flushMs);
    client.timer?.unref?.();
    this.clients.set(id, client);
    return client;
  }

  removeClient(id) {
    const c = this.clients.get(id);
    if (c) { this._clearTimer(c.timer); this.clients.delete(id); }
  }

  // Returns {subscribed:[], rejected:[]} — rejected = not on allowlist/invalid.
  subscribe(client, rawSymbols) {
    const subscribed = [], rejected = [];
    for (const raw of (Array.isArray(rawSymbols) ? rawSymbols : []).slice(0, 100)) {
      const s = normalizeSymbol(raw);
      if (s && this.allowlist.has(s)) { client.symbols.add(s); subscribed.push(s); }
      else rejected.push(String(raw));
    }
    return { subscribed, rejected };
  }

  unsubscribe(client, rawSymbols) {
    for (const raw of (Array.isArray(rawSymbols) ? rawSymbols : []).slice(0, 100)) {
      const s = normalizeSymbol(raw);
      if (s) { client.symbols.delete(s); client.pending.delete(s); }
    }
  }

  // Upstream trade -> queue latest-per-symbol for interested clients.
  publish(sample) {
    for (const client of this.clients.values()) {
      if (client.symbols.has(sample.symbol)) client.pending.set(sample.symbol, sample);
    }
  }

  // Immediate control/status message to every client (not coalesced).
  broadcast(message) {
    const text = JSON.stringify(message);
    for (const client of this.clients.values()) {
      try { client.send(text); } catch { /* dead client pruned on close */ }
    }
  }

  _flush(client) {
    if (client.pending.size === 0) return;
    const trades = [...client.pending.values()];
    client.pending.clear();
    try {
      client.send(JSON.stringify({ type: "trades", trades }));
    } catch { /* dead client pruned on close */ }
  }

  close() {
    for (const id of [...this.clients.keys()]) this.removeClient(id);
  }
}
