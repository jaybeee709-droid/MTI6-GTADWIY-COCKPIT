// Finnhub upstream WebSocket client (server-side only).
// Protocol (finnhub.io/docs/api, checked 2026-12-18):
//   wss://ws.finnhub.io?token=<KEY>   <- key in URL, so NEVER in browser/logs
//   send {"type":"subscribe","symbol":"AAPL"} / {"type":"unsubscribe",...}
//   recv {"type":"trade","data":[{"s","p","t"(ms),"v","c":[...]}]}
//        {"type":"ping"}  {"type":"error","msg":...}
// Free plan: 50 symbols max, 1 connection per key.
// Read-only observation only. No order/trade/execution surface exists here.
import { backoffDelayMs, CircuitBreaker } from "./backoff.mjs";
import { connectionTruth, symbolTruth, ageMs, TRUTH, FUTURE_SKEW_MS } from "./truth.mjs";
import { MAX_UPSTREAM_SYMBOLS } from "./symbols.mjs";

export const FINNHUB_WS_URL = "wss://ws.finnhub.io";

// Never let the key reach a log line or error string.
export function redact(text, secret) {
  let out = String(text ?? "");
  if (secret) out = out.split(secret).join("[REDACTED]");
  return out.replace(/token=[^&\s"']+/gi, "token=[REDACTED]");
}

function defaultSocketFactory(url) {
  // Node >=22 global WebSocket (undici). addEventListener interface.
  return new WebSocket(url);
}

export class FinnhubClient {
  constructor({
    apiKey = null,
    symbols = [],
    socketFactory = defaultSocketFactory,
    now = Date.now,
    rng = Math.random,
    setTimer = setTimeout,
    clearTimer = clearTimeout,
    log = () => {},
    onTrade = () => {},
    onState = () => {},
    watchdogMs = 90_000,     // no msg (incl. ping) this long -> recycle socket
    handshakeMs = 10_000,
  } = {}) {
    this.apiKey = apiKey || null;
    this.symbols = [...new Set(symbols)].slice(0, MAX_UPSTREAM_SYMBOLS);
    this.socketFactory = socketFactory;
    this.now = now; this.rng = rng;
    this.setTimer = setTimer; this.clearTimer = clearTimer;
    this.log = log; this.onTrade = onTrade; this.onState = onState;
    this.watchdogMs = watchdogMs; this.handshakeMs = handshakeMs;

    this.socket = null;
    this.socketOpen = false;
    this.everConnected = false;
    this.stopped = true;
    this.attempt = 0;
    this.lastMessageAt = null;
    this.lastTradeAt = null;
    this.lastError = null;       // redacted string
    this.connectCount = 0;
    this.tradeCount = 0;
    this.droppedTrades = 0;      // malformed / unsubscribed-symbol trades
    this.latest = new Map();     // symbol -> {price, volume, tradeTs, receivedAt, conditions}
    this.breaker = new CircuitBreaker({ now });
    this._reconnectTimer = null;
    this._watchdogTimer = null;
    this._handshakeTimer = null;
    this._countedSockets = new WeakSet(); // one failure per socket, ever
    this.outOfOrderTrades = 0;
  }

  get configured() { return Boolean(this.apiKey); }

  start() {
    // Idempotent: a second start must never open a second upstream
    // socket (Finnhub free = 1 connection/key; self-inflicted 429).
    if (!this.stopped && (this.socket || this._reconnectTimer)) {
      return { started: false, truth: this.status().connectionTruth, alreadyStarted: true };
    }
    this.stopped = false;
    if (!this.configured) { this._emitState(); return { started: false, truth: TRUTH.NOT_CONFIGURED }; }
    if (this.symbols.length === 0) { this._emitState(); return { started: false, truth: TRUTH.NO_DATA }; }
    this._connect();
    return { started: true };
  }

  stop() {
    this.stopped = true;
    for (const t of [this._reconnectTimer, this._watchdogTimer, this._handshakeTimer]) {
      if (t) this.clearTimer(t);
    }
    this._reconnectTimer = this._watchdogTimer = this._handshakeTimer = null;
    if (this.socket) { try { this.socket.close(); } catch { /* already gone */ } }
    this.socket = null; this.socketOpen = false;
    this._emitState();
  }

  _connect() {
    if (this.stopped || !this.configured) return;
    if (!this.breaker.canAttempt()) {
      this._scheduleReconnect(this.breaker.retryAfterMs());
      return;
    }
    this.breaker.beginAttempt();
    this.connectCount += 1;
    const url = `${FINNHUB_WS_URL}?token=${encodeURIComponent(this.apiKey)}`;
    let socket;
    try {
      socket = this.socketFactory(url);
    } catch (err) {
      this._onFailure(err);
      return;
    }
    this.socket = socket;
    this._handshakeTimer = this.setTimer(() => {
      if (!this.socketOpen && this.socket === socket) {
        this.lastError = "handshake timeout";
        try { socket.close(); } catch { /* noop */ }
        this._onFailure(new Error("handshake timeout"), { socket });
      }
    }, this.handshakeMs);

    socket.addEventListener("open", () => {
      if (this.socket !== socket) return;
      this.clearTimer(this._handshakeTimer);
      this.socketOpen = true;
      this.everConnected = true;
      this.attempt = 0;
      this.lastError = null; // stale error must not ride a LIVE status
      this._pendingRateLimit = false;
      this.lastMessageAt = this.now();
      this.breaker.recordSuccess();
      for (const symbol of this.symbols) {
        socket.send(JSON.stringify({ type: "subscribe", symbol }));
      }
      this._armWatchdog();
      this.log(`finnhub ws open, subscribed ${this.symbols.length} symbols`);
      this._emitState();
    });

    socket.addEventListener("message", (event) => {
      if (this.socket !== socket) return;
      this.lastMessageAt = this.now();
      this._armWatchdog();
      this._handleMessage(event?.data);
    });

    socket.addEventListener("error", (event) => {
      if (this.socket !== socket) return;
      const msg = redact(event?.message || event?.error?.message || "socket error", this.apiKey);
      this.lastError = msg;
      this.log(`finnhub ws error: ${msg}`);
      // 'close' normally follows; failure accounting happens there. If the
      // handshake was rejected (e.g. 429: second connection for this key),
      // ws-style errors carry it in the message.
      if (!this.socketOpen && /429|too many/i.test(msg)) this._pendingRateLimit = true;
    });

    socket.addEventListener("close", (event) => {
      if (this.socket !== socket) return;
      const wasOpen = this.socketOpen;
      this.socketOpen = false;
      this.socket = null;
      this.clearTimer(this._handshakeTimer);
      this.clearTimer(this._watchdogTimer);
      if (this.stopped) { this._emitState(); return; }
      const rateLimited = Boolean(this._pendingRateLimit) || event?.code === 4429;
      this._pendingRateLimit = false;
      this.lastError = this.lastError || `closed code=${event?.code ?? "?"}`;
      this.log(`finnhub ws closed code=${event?.code ?? "?"} wasOpen=${wasOpen}`);
      this._onFailure(new Error(this.lastError), { rateLimited, socket });
      this._emitState();
    });
  }

  _onFailure(err, { rateLimited = false, socket = null } = {}) {
    if (this.stopped) return;
    if (socket) {
      if (this._countedSockets.has(socket)) return; // already accounted
      this._countedSockets.add(socket);
    }
    this.lastError = redact(err?.message || err, this.apiKey);
    const { opened } = this.breaker.recordFailure({ rateLimited });
    const delay = opened
      ? this.breaker.retryAfterMs()
      : backoffDelayMs(this.attempt++, { rng: this.rng });
    this._scheduleReconnect(delay);
  }

  _scheduleReconnect(delayMs) {
    if (this.stopped || this._reconnectTimer) return;
    this._reconnectTimer = this.setTimer(() => {
      this._reconnectTimer = null;
      this._connect();
    }, Math.max(0, delayMs));
    // Do not keep a test/short-lived process alive just for a reconnect.
    this._reconnectTimer?.unref?.();
  }

  _armWatchdog() {
    this.clearTimer(this._watchdogTimer);
    this._watchdogTimer = this.setTimer(() => {
      if (this.socketOpen && this.socket) {
        this.lastError = `watchdog: no message for ${this.watchdogMs}ms`;
        this.log(this.lastError);
        try { this.socket.close(); } catch { /* close handler reconnects */ }
      }
    }, this.watchdogMs);
    this._watchdogTimer?.unref?.();
  }

  _handleMessage(raw) {
    let msg;
    try { msg = JSON.parse(String(raw)); } catch { this.droppedTrades += 1; return; }
    if (msg?.type === "ping") return; // liveness only, already timestamped
    if (msg?.type === "error") {
      this.lastError = redact(msg.msg || "provider error", this.apiKey);
      this.log(`finnhub ws provider error: ${this.lastError}`);
      return;
    }
    if (msg?.type !== "trade" || !Array.isArray(msg.data)) return;
    const receivedAt = this.now();
    // Bound one batch: an unbounded data[] is a CPU/memory lever.
    if (msg.data.length > 1000) this.droppedTrades += msg.data.length - 1000;
    for (const t of msg.data.slice(0, 1000)) {
      const symbol = typeof t?.s === "string" ? t.s.toUpperCase() : null;
      const price = typeof t?.p === "number" && Number.isFinite(t.p) ? t.p : null;
      const tradeTs = typeof t?.t === "number" && Number.isFinite(t.t) ? t.t : null;
      // price<=0 is never a trade; a far-future tradeTs would poison
      // `latest` and make every real trade look out-of-order forever.
      if (!symbol || price === null || price <= 0 || tradeTs === null
          || tradeTs <= 0 || tradeTs > receivedAt + FUTURE_SKEW_MS
          || !this.symbols.includes(symbol)) {
        this.droppedTrades += 1;
        continue;
      }
      const sample = {
        symbol, price,
        volume: typeof t.v === "number" && Number.isFinite(t.v) && t.v >= 0 ? t.v : null,
        tradeTs, receivedAt,
        conditions: Array.isArray(t.c)
          ? t.c.filter((c) => typeof c === "string").slice(0, 8) : [],
      };
      const prev = this.latest.get(symbol);
      if (prev && tradeTs < prev.tradeTs) { this.outOfOrderTrades += 1; continue; }
      this.latest.set(symbol, sample);
      this.tradeCount += 1;
      this.lastTradeAt = receivedAt;
      this.onTrade(sample);
    }
  }

  _emitState() { this.onState(this.status()); }

  // Truthful status snapshot. Contains NO key material, ever.
  status() {
    const now = this.now();
    return {
      provider: "finnhub",
      transport: "websocket",
      configured: this.configured,
      connectionTruth: connectionTruth({
        configured: this.configured,
        everConnected: this.everConnected,
        socketOpen: this.socketOpen,
        circuitOpen: this.breaker.isOpen,
        lastMessageAt: this.lastMessageAt,
        now,
      }),
      socketOpen: this.socketOpen,
      symbols: [...this.symbols],
      symbolCap: MAX_UPSTREAM_SYMBOLS,
      lastMessageAt: this.lastMessageAt,
      lastMessageAgeMs: ageMs(this.lastMessageAt, now),
      lastTradeAt: this.lastTradeAt,
      connectCount: this.connectCount,
      tradeCount: this.tradeCount,
      droppedTrades: this.droppedTrades,
      outOfOrderTrades: this.outOfOrderTrades,
      circuit: this.breaker.snapshot(),
      lastError: this.lastError,
      execution: "DISABLED",
    };
  }

  // Per-symbol snapshot with honest per-symbol truth.
  snapshot(requested = this.symbols) {
    const now = this.now();
    return requested.map((symbol) => {
      const s = this.latest.get(symbol) || null;
      return {
        symbol,
        price: s?.price ?? null,
        volume: s?.volume ?? null,
        tradeTs: s?.tradeTs ?? null,
        receivedAt: s?.receivedAt ?? null,
        ageMs: s ? ageMs(s.tradeTs, now) : null,
        truth: symbolTruth(s, now, this.socketOpen),
        source: "finnhub-ws",
      };
    });
  }
}
