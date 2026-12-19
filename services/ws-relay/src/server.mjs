// MTI6 WS relay server (Railway trial target (Render card-blocked)).
// Routes:
//   GET /health          public, minimal: {ok, truth} for Railway/Render health check
//   GET /status          Bearer MTI6_WS_RELAY_TOKEN: full truthful status
//   GET /snapshot        Bearer token: gateway-contract envelope
//   WS  /stream          Bearer token (server consumers; see gateway-contract)
// Security posture:
//   - No relay token configured => /status,/snapshot,/stream refuse (503
//     NOT_CONFIGURED). An open public relay is never served by accident.
//   - Finnhub key only from env, only in the upstream socket URL, redacted
//     from every log/error/response.
//   - Read-only: no order, sign, send, or wallet surface exists.
import { createServer } from "node:http";
import { timingSafeEqual } from "node:crypto";
import { FinnhubClient } from "./finnhub-client.mjs";
import { RelayHub } from "./relay.mjs";
import { parseSymbolList, normalizeSymbol } from "./symbols.mjs";
import { snapshotEnvelope } from "./gateway-contract.mjs";

const cleanSecret = (v) => {
  const t = typeof v === "string" ? v.trim() : "";
  return t.length > 0 ? t : null; // pasted env values often carry a newline
};

export function readConfig(env = process.env) {
  const { symbols, rejected, overCap } = parseSymbolList(env.MTI6_WS_SYMBOLS || "AAPL,MSFT,SPY,QQQ,BINANCE:BTCUSDT");
  const port = Number(env.PORT);
  return {
    // Railway/Render inject PORT; anything not a real port falls back.
    port: Number.isInteger(port) && port >= 1 && port <= 65_535 ? port : 10000,
    finnhubKey: cleanSecret(env.MTI6_FINNHUB_API_KEY) || cleanSecret(env.MTI6_FINNHUB_KEY),
    relayToken: cleanSecret(env.MTI6_WS_RELAY_TOKEN),
    symbols, rejectedSymbols: rejected, overCapSymbols: overCap,
  };
}

function tokenOk(req, expected) {
  if (!expected) return false;
  const header = req.headers.authorization || "";
  const presented = header.startsWith("Bearer ") ? header.slice(7) : (req.headers["x-mti6-relay-token"] || "");
  const a = Buffer.from(String(presented));
  const b = Buffer.from(String(expected));
  return a.length === b.length && timingSafeEqual(a, b);
}

function sendJson(res, code, body) {
  const text = JSON.stringify(body);
  res.writeHead(code, { "content-type": "application/json", "cache-control": "no-store" });
  res.end(text);
}

// Fixed-window per-IP limiter for the token surface (/status,
// /snapshot, WS upgrade). The gateway guard is observe-only by
// Daniel's ruling and denies nothing, so the relay bounds itself:
// a leaked token or a brute-force loop cannot burn Railway egress
// unbounded. Defaults are far above the gateway's 5s poll (12/min).
// Keyed on socket remoteAddress only (X-Forwarded-For is spoofable
// by a direct caller; behind the Railway edge callers may share an
// edge address, which is why the limits stay generous).
export function createRateLimiter({ windowMs = 60_000, maxRequests = 240, maxAuthFailures = 60, now = Date.now } = {}) {
  const buckets = new Map(); // ip -> {windowStart, requests, authFailures}
  const bucketFor = (ip) => {
    const t = now();
    let b = buckets.get(ip);
    if (!b || t - b.windowStart >= windowMs) {
      if (buckets.size > 10_000) { // prune expired before growing forever
        for (const [k, v] of buckets) if (t - v.windowStart >= windowMs) buckets.delete(k);
      }
      b = { windowStart: t, requests: 0, authFailures: 0 };
      buckets.set(ip, b);
    }
    return b;
  };
  return {
    // true = allow this request; counts it either way.
    allow(ip) { const b = bucketFor(ip || "unknown"); b.requests += 1; return b.requests <= maxRequests; },
    authFailed(ip) { bucketFor(ip || "unknown").authFailures += 1; },
    authBlocked(ip) { return bucketFor(ip || "unknown").authFailures >= maxAuthFailures; },
  };
}

export function createRelayServer({ config, client, hub, log = console.log, rateLimiter } = {}) {
  const limiter = rateLimiter || createRateLimiter();
  const cfg = config || readConfig();
  const relayHub = hub || new RelayHub({ allowlist: cfg.symbols });
  const finnhub = client || new FinnhubClient({
    apiKey: cfg.finnhubKey,
    symbols: cfg.symbols,
    log,
    onTrade: (sample) => relayHub.publish(sample),
    onState: (status) => relayHub.broadcast({
      type: "status", connectionTruth: status.connectionTruth, socketOpen: status.socketOpen,
    }),
  });

  const httpServer = createServer((req, res) => {
    const url = new URL(req.url || "/", "http://relay.local");
    if (req.method === "GET" && url.pathname === "/health") {
      const s = finnhub.status();
      // 200 even when NOT_CONFIGURED: process is healthy; truth says the rest.
      return sendJson(res, 200, { ok: true, service: "mti6-ws-relay", truth: s.connectionTruth, execution: "DISABLED" });
    }
    if (req.method === "GET" && (url.pathname === "/status" || url.pathname === "/snapshot")) {
      const ip = req.socket?.remoteAddress;
      if (!limiter.allow(ip) || limiter.authBlocked(ip)) {
        return sendJson(res, 429, { ok: false, truth: "ERROR", error: "rate limited" });
      }
      if (!cfg.relayToken) return sendJson(res, 503, { ok: false, truth: "NOT_CONFIGURED", error: "MTI6_WS_RELAY_TOKEN not set on relay" });
      if (!tokenOk(req, cfg.relayToken)) {
        limiter.authFailed(ip);
        return sendJson(res, 401, { ok: false, truth: "ERROR", error: "unauthorized" });
      }
      if (url.pathname === "/status") {
        return sendJson(res, 200, {
          ok: true, service: "mti6-ws-relay",
          rejectedSymbols: cfg.rejectedSymbols, overCapSymbols: cfg.overCapSymbols,
          downstreamClients: relayHub.clientCount,
          ...finnhub.status(),
        });
      }
      const rawSymbols = url.searchParams.get("symbols");
      const requested = [...new Set((rawSymbols || "")
        .split(",").map(normalizeSymbol).filter((s) => s && cfg.symbols.includes(s)))];
      // No param = full allowlist. Param present but nothing allowlisted =
      // empty NO_DATA envelope, never silently the full allowlist.
      return sendJson(res, 200, snapshotEnvelope(finnhub, rawSymbols === null ? cfg.symbols : requested));
    }
    return sendJson(res, 404, { ok: false, error: "not found" });
  });

  return { httpServer, finnhub, hub: relayHub, config: cfg, rateLimiter: limiter };
}

// Attach WS fan-out. `ws` is imported lazily so core modules/tests stay
// dependency-free; tests may inject {WebSocketServer}.
export async function attachWebSocket({ httpServer, hub, finnhub, config, WebSocketServer, heartbeatMs = 30_000, rateLimiter }) {
  const limiter = rateLimiter || createRateLimiter();
  const WSS = WebSocketServer || (await import("ws")).WebSocketServer;
  const wss = new WSS({ noServer: true, maxPayload: 16_384 });
  httpServer.on("upgrade", (req, socket, head) => {
    const url = new URL(req.url || "/", "http://relay.local");
    if (url.pathname !== "/stream") { socket.destroy(); return; }
    const ip = req.socket?.remoteAddress;
    if (!limiter.allow(ip) || limiter.authBlocked(ip)) {
      socket.write("HTTP/1.1 429 Too Many Requests\r\nConnection: close\r\n\r\n");
      socket.destroy();
      return;
    }
    if (!config.relayToken) { // unconfigured is 503, same as HTTP routes
      socket.write("HTTP/1.1 503 Service Unavailable\r\nConnection: close\r\n\r\n");
      socket.destroy();
      return;
    }
    if (!tokenOk(req, config.relayToken)) {
      limiter.authFailed(ip);
      socket.write("HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n");
      socket.destroy();
      return;
    }
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit("connection", ws, req));
  });
  wss.on("connection", (ws) => {
    const client = hub.addClient((text) => { if (ws.readyState === 1) ws.send(text); });
    if (!client) { ws.close(1013, "relay full"); return; }
    ws.send(JSON.stringify({
      type: "hello", service: "mti6-ws-relay", execution: "DISABLED",
      allowlist: [...hub.allowlist], status: finnhub.status(),
      snapshot: finnhub.snapshot(),
    }));
    ws.on("message", (raw) => {
      let msg;
      try { msg = JSON.parse(String(raw)); } catch { return; }
      if (msg?.type === "subscribe") {
        const { subscribed, rejected } = hub.subscribe(client, msg.symbols);
        ws.send(JSON.stringify({ type: "subscribed", subscribed, rejected, snapshot: finnhub.snapshot(subscribed) }));
      } else if (msg?.type === "unsubscribe") {
        hub.unsubscribe(client, msg.symbols);
        ws.send(JSON.stringify({ type: "unsubscribed", symbols: [...client.symbols] }));
      } else if (msg?.type === "ping") {
        ws.send(JSON.stringify({ type: "pong", at: Date.now() }));
      }
      // Anything else (orders, sends, signs): ignored by design. No such surface.
    });
    ws.on("close", () => hub.removeClient(client.id));
    ws.on("error", () => hub.removeClient(client.id));
    // Server heartbeat: dead downstream sockets are terminated, not kept
    // in the hub forever receiving flushes into the void.
    ws.isAlive = true;
    ws.on("pong", () => { ws.isAlive = true; });
  });
  const heartbeat = setInterval(() => {
    for (const ws of wss.clients || []) {
      if (ws.isAlive === false) { try { ws.terminate(); } catch { /* gone */ } continue; }
      ws.isAlive = false;
      try { ws.ping(); } catch { /* gone */ }
    }
  }, heartbeatMs);
  heartbeat.unref?.();
  wss.on("close", () => clearInterval(heartbeat));
  return wss;
}

export async function start(env = process.env, { exit = (code) => process.exit(code) } = {}) {
  const config = readConfig(env);
  const { httpServer, finnhub, hub, rateLimiter } = createRelayServer({ config });
  const wss = await attachWebSocket({ httpServer, hub, finnhub, config, rateLimiter });
  finnhub.start();
  await new Promise((resolve, reject) => {
    httpServer.once("error", reject); // e.g. EADDRINUSE must not hang/crash bare
    httpServer.listen(config.port, "0.0.0.0", resolve);
  });
  console.log(`mti6-ws-relay listening port=${config.port} symbols=${config.symbols.length} finnhubConfigured=${Boolean(config.finnhubKey)} relayTokenConfigured=${Boolean(config.relayToken)} truth=${finnhub.status().connectionTruth}`);
  let shuttingDown = false;
  const shutdown = () => {
    if (shuttingDown) return;
    shuttingDown = true;
    finnhub.stop();
    hub.close();
    // Downstream WS + keep-alive sockets would otherwise hold
    // httpServer.close() open past Railway's SIGTERM grace period.
    for (const ws of wss.clients || []) { try { ws.terminate(); } catch { /* gone */ } }
    try { wss.close(); } catch { /* already closed */ }
    const force = setTimeout(() => exit(0), 5_000);
    force.unref?.();
    httpServer.close(() => { clearTimeout(force); exit(0); });
    httpServer.closeAllConnections?.();
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
  return { httpServer, finnhub, hub, config, wss, shutdown };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  start().catch((err) => { console.error("relay failed to start:", err?.message); process.exit(1); });
}
