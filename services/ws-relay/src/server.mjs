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

export function readConfig(env = process.env) {
  const { symbols, rejected, overCap } = parseSymbolList(env.MTI6_WS_SYMBOLS || "AAPL,MSFT,SPY,QQQ,BINANCE:BTCUSDT");
  return {
    port: Number(env.PORT) || 10000, // Railway/Render inject PORT
    finnhubKey: env.MTI6_FINNHUB_API_KEY || env.MTI6_FINNHUB_KEY || null,
    relayToken: env.MTI6_WS_RELAY_TOKEN || null,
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

export function createRelayServer({ config, client, hub, log = console.log } = {}) {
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
      if (!cfg.relayToken) return sendJson(res, 503, { ok: false, truth: "NOT_CONFIGURED", error: "MTI6_WS_RELAY_TOKEN not set on relay" });
      if (!tokenOk(req, cfg.relayToken)) return sendJson(res, 401, { ok: false, truth: "ERROR", error: "unauthorized" });
      if (url.pathname === "/status") {
        return sendJson(res, 200, {
          ok: true, service: "mti6-ws-relay",
          rejectedSymbols: cfg.rejectedSymbols, overCapSymbols: cfg.overCapSymbols,
          downstreamClients: relayHub.clientCount,
          ...finnhub.status(),
        });
      }
      const rawSymbols = url.searchParams.get("symbols");
      const requested = (rawSymbols || "")
        .split(",").map(normalizeSymbol).filter((s) => s && cfg.symbols.includes(s));
      // No param = full allowlist. Param present but nothing allowlisted =
      // empty NO_DATA envelope, never silently the full allowlist.
      return sendJson(res, 200, snapshotEnvelope(finnhub, rawSymbols === null ? cfg.symbols : requested));
    }
    return sendJson(res, 404, { ok: false, error: "not found" });
  });

  return { httpServer, finnhub, hub: relayHub, config: cfg };
}

// Attach WS fan-out. `ws` is imported lazily so core modules/tests stay
// dependency-free; tests may inject {WebSocketServer}.
export async function attachWebSocket({ httpServer, hub, finnhub, config, WebSocketServer, heartbeatMs = 30_000 }) {
  const WSS = WebSocketServer || (await import("ws")).WebSocketServer;
  const wss = new WSS({ noServer: true, maxPayload: 16_384 });
  httpServer.on("upgrade", (req, socket, head) => {
    const url = new URL(req.url || "/", "http://relay.local");
    if (url.pathname !== "/stream") { socket.destroy(); return; }
    if (!config.relayToken || !tokenOk(req, config.relayToken)) {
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

export async function start(env = process.env) {
  const config = readConfig(env);
  const { httpServer, finnhub, hub } = createRelayServer({ config });
  await attachWebSocket({ httpServer, hub, finnhub, config });
  finnhub.start();
  await new Promise((resolve) => httpServer.listen(config.port, "0.0.0.0", resolve));
  console.log(`mti6-ws-relay listening port=${config.port} symbols=${config.symbols.length} finnhubConfigured=${Boolean(config.finnhubKey)} relayTokenConfigured=${Boolean(config.relayToken)} truth=${finnhub.status().connectionTruth}`);
  const shutdown = () => { finnhub.stop(); hub.close(); httpServer.close(() => process.exit(0)); };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
  return { httpServer, finnhub, hub, config };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  start().catch((err) => { console.error("relay failed to start:", err?.message); process.exit(1); });
}
