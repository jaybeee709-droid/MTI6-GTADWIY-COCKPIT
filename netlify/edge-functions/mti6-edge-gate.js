// MTI6 app edge gate (Lane E, 2026-12-29, Daniel: preview
// private + bots tick all the time).
//
// Why in-repo edge instead of Netlify Project visibility /
// Password Protection: the platform perimeter has no bypass for
// a machine caller, so a Private/Password preview answers the
// Muse cron bots.tick POST with a Netlify login 401 before any
// function runs (BOT-TICK-401) and the tick stops. This edge
// gate makes the preview private to humans while admitting
// exactly one machine path: POST /api/mti6 with action
// "bots.tick", trigger "muse-cron", and the cron-secret header.
// The cron secret unlocks that one API action only — never the
// app, never any other action.
//
// Env NAMES only (values live in Netlify, Functions scope;
// never in repo/chat/logs):
//   MTI6_EDGE_GATE_USER        human Basic-auth user
//   MTI6_EDGE_GATE_PASSWORD    human Basic-auth password (secret)
//   MTI6_BOT_TICK_CRON_SECRET  cron header secret (secret)
// Header names: x-mti6-cron-secret (caller -> edge -> function,
// re-verified by the function), x-mti6-edge-owner (edge ->
// function only; inbound copies are ALWAYS stripped, set to "1"
// only after Basic auth succeeds).
//
// Arming: BOTH edge user and password must be visible to the
// edge runtime (Netlify UI/CLI/API, Functions scope, correct
// deploy context; netlify.toml vars never reach edge runtime).
// Unarmed on a public host FAILS CLOSED with Basic 401: a
// platform-public flip can never silently expose the app if
// env scope/context is wrong. Localhost only passes through
// for development. Env changes require a redeploy.
//
// Trust boundary: the function trusts x-mti6-edge-owner only
// when the edge credentials are configured, and this function
// runs on /* so every /api/mti6 request passes here first and
// has any spoofed copy stripped. onError "fail" = fail closed.

export const EDGE_OWNER_HEADER = "x-mti6-edge-owner";
export const CRON_SECRET_HEADER = "x-mti6-cron-secret";

const MAX_TICK_BODY_BYTES = 16384;

function readEnv(name) {
  try {
    if (typeof Netlify !== "undefined" && Netlify.env &&
        typeof Netlify.env.get === "function") {
      const v = Netlify.env.get(name);
      return typeof v === "string" && v.length > 0 ? v : null;
    }
  } catch { /* fall through to process env (tests/local) */ }
  const v = typeof process !== "undefined" && process.env
    ? process.env[name] : undefined;
  return typeof v === "string" && v.length > 0 ? v : null;
}

// Constant-time compare via SHA-256 digests (lengths of the
// inputs never leak through early exit).
async function secretEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" ||
      a.length === 0 || b.length === 0) return false;
  const enc = new TextEncoder();
  const [da, db] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  const va = new Uint8Array(da), vb = new Uint8Array(db);
  let diff = 0;
  for (let i = 0; i < va.length; i++) diff |= va[i] ^ vb[i];
  return diff === 0;
}

function unauthorized(isApi) {
  const headers = {
    "Cache-Control": "no-store",
    "WWW-Authenticate": 'Basic realm="MTI6", charset="UTF-8"',
  };
  if (isApi) {
    return new Response(JSON.stringify({
      ok: false, source: "edge-gate", data: null,
      error: { code: "AUTH_REQUIRED",
        message: "Owner authentication required." },
    }), { status: 401,
      headers: { ...headers, "Content-Type": "application/json" } });
  }
  return new Response("Authentication required.", {
    status: 401,
    headers: { ...headers, "Content-Type": "text/plain; charset=utf-8" },
  });
}

// Forward with a rebuilt header set. The original body stream
// is untouched unless we already consumed a clone for the tick
// check; new Request(req, {headers}) reuses the unread body.
function forward(req, context, mutate) {
  const headers = new Headers(req.headers);
  headers.delete(EDGE_OWNER_HEADER); // spoof strip, always
  mutate(headers);
  return context.next(new Request(req, { headers }));
}

export function createEdgeGate(envReader = readEnv) {
  return async function edgeGate(req, context) {
    const user = envReader("MTI6_EDGE_GATE_USER");
    const password = envReader("MTI6_EDGE_GATE_PASSWORD");
    const url = new URL(req.url);
    const isApi = url.pathname === "/api/mti6";

    if (!user || !password) {
      const host = url.hostname.toLowerCase();
      if (host === "localhost" || host === "127.0.0.1" || host === "::1") {
        return forward(req, context, () => {});
      }
      return unauthorized(isApi);
    }

    // Machine path first: cron secret, API only, tick only.
    const cronRaw = envReader("MTI6_BOT_TICK_CRON_SECRET");
    // Unified with the function (Lane C+E integration): the cron
    // secret counts as armed only at >=32 chars, one env name
    // MTI6_BOT_TICK_CRON_SECRET everywhere (edge, function, cron
    // store). A short value is unarmed, never a weak credential.
    const cronSecret = cronRaw && cronRaw.length >= 32 ? cronRaw : null;
    const presentedCron = req.headers.get(CRON_SECRET_HEADER);
    if (isApi && req.method === "POST" && cronSecret && presentedCron &&
        await secretEqual(presentedCron, cronSecret)) {
      let action = null, trigger = null;
      try {
        const text = await req.clone().text();
        if (new TextEncoder().encode(text).length <= MAX_TICK_BODY_BYTES) {
          const body = JSON.parse(text);
          action = body && typeof body === "object" ? body.action : null;
          trigger = body && body.payload && typeof body.payload === "object"
            ? body.payload.trigger : null;
        }
      } catch { action = null; }
      if (action === "bots.tick" && trigger === "muse-cron") {
        // Keep the cron header: the function re-verifies it.
        // No edge-owner mark: cron is not the human owner.
        return forward(req, context, () => {});
      }
      // Valid cron secret, wrong scope: refuse outright. The
      // secret must never become an app/other-action credential,
      // and falling through to Basic would mask the misuse.
      return unauthorized(true);
    }

    // Human path: HTTP Basic against the edge credentials.
    const auth = req.headers.get("Authorization") || "";
    if (auth.startsWith("Basic ")) {
      let decoded = "";
      try { decoded = atob(auth.slice("Basic ".length)); } catch { decoded = ""; }
      const sep = decoded.indexOf(":");
      if (sep > 0) {
        const okUser = await secretEqual(decoded.slice(0, sep), user);
        const okPass = await secretEqual(decoded.slice(sep + 1), password);
        if (okUser && okPass) {
          return forward(req, context, (headers) => {
            headers.set(EDGE_OWNER_HEADER, "1");
            headers.delete(CRON_SECRET_HEADER);
          });
        }
      }
    }
    return unauthorized(isApi);
  };
}

export default createEdgeGate();

export const config = {
  path: "/*",
  onError: "fail",
};
