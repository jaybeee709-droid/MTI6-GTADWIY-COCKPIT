/* WS relay client — cockpit side of finnhub.wsSnapshot.
 *
 * The browser NEVER talks to the relay (or Finnhub) directly and
 * never sees MTI6_WS_RELAY_TOKEN / the Finnhub key: it POSTs the
 * gateway action via gatewayPost (src/star-client.ts), and the
 * Netlify gateway holds the token server-side. Browser-direct
 * wss://.../stream stays parked until gateway auth is enforced.
 *
 * Truth is passed through, never upgraded: until the Railway relay
 * deploy tap + Netlify env placement, every call resolves to
 * NOT_CONNECTED (gateway NOT_CONFIGURED) and panels must keep the
 * finnhub.quote REST fallback labelled DELAYED. Poll no faster
 * than WS_RELAY_POLL_MS while a panel is open (guard keyed tier).
 * Erasable TS only. Execution DISABLED; observation only. */
import { gatewayPost } from './star-client';

export const WS_RELAY_ACTION = 'finnhub.wsSnapshot';
export const WS_RELAY_POLL_MS = 5000;
export const WS_RELAY_DEFAULT_SYMBOLS = ['AAPL', 'MSFT', 'SPY', 'QQQ', 'BINANCE:BTCUSDT'];

export type WsRelayTruth =
  | 'LIVE' | 'DELAYED' | 'STALE' | 'DISCONNECTED' | 'NOT_CONNECTED'
  | 'NOT_CONFIGURED' | 'NO_DATA' | 'ERROR' | 'UNMEASURED';

export interface WsRelayRow {
  symbol: string;
  price: number | null; // null = UNKNOWN/NO_DATA, never $0
  volume: number | null;
  tradeTs: number | null;
  ageMs: number | null;
  truth: WsRelayTruth;
}

export interface WsRelaySnapshot {
  truth: WsRelayTruth;
  rows: WsRelayRow[];
  asOf: string | null;
  socketOpen: boolean;
  execution: 'DISABLED';
  note: string;
}

const TRUTHS: ReadonlySet<string> = new Set([
  'LIVE', 'DELAYED', 'STALE', 'DISCONNECTED', 'NOT_CONNECTED',
  'NOT_CONFIGURED', 'NO_DATA', 'ERROR', 'UNMEASURED',
]);

function asTruth(v: unknown): WsRelayTruth {
  return typeof v === 'string' && TRUTHS.has(v) ? (v as WsRelayTruth) : 'UNMEASURED';
}

function empty(truth: WsRelayTruth, note: string): WsRelaySnapshot {
  return { truth, rows: [], asOf: null, socketOpen: false, execution: 'DISABLED', note };
}

/** Normalize a gateway `data` payload; malformed = ERROR, no rows
 *  invented, a row claiming LIVE without a price is downgraded. */
const FRESH_MS = 15_000; // mirrors relay truth.mjs / gateway consumer
const DELAYED_MS = 120_000;

export function normalizeWsRelaySnapshot(data: unknown, now: number = Date.now()): WsRelaySnapshot {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return empty('ERROR', 'Gateway returned no WS relay snapshot; no price is invented.');
  }
  const d = data as Record<string, unknown>;
  const rawRows = Array.isArray(d.rows) ? d.rows : [];
  const rows: WsRelayRow[] = [];
  const seen = new Set<string>();
  for (const raw of rawRows) {
    if (!raw || typeof raw !== 'object') continue;
    const r = raw as Record<string, unknown>;
    if (typeof r.symbol !== 'string' || r.symbol.length === 0) continue;
    const symbol = r.symbol.trim().toUpperCase();
    if (!symbol || seen.has(symbol)) continue; // one row per symbol
    seen.add(symbol);
    let price = typeof r.price === 'number' && Number.isFinite(r.price) && r.price > 0
      ? r.price : null;
    const tradeTs = typeof r.tradeTs === 'number' && Number.isFinite(r.tradeTs) ? r.tradeTs : null;
    let ageMs = typeof r.ageMs === 'number' && Number.isFinite(r.ageMs) && r.ageMs >= 0
      ? r.ageMs : null;
    if (ageMs === null && tradeTs !== null) ageMs = Math.max(0, now - tradeTs);
    let truth = asTruth(r.truth);
    // Last line of truth defence: LIVE must be fresh at render, not
    // just fresh when the gateway labelled it (poll/render lag).
    if (truth === 'LIVE') {
      if (price === null || ageMs === null) truth = 'NO_DATA';
      else if (ageMs > DELAYED_MS) truth = 'STALE';
      else if (ageMs > FRESH_MS) truth = 'DELAYED';
    }
    if (truth === 'NO_DATA' || truth === 'ERROR') price = null;
    rows.push({
      symbol,
      price,
      volume: typeof r.volume === 'number' && Number.isFinite(r.volume) && r.volume >= 0
        ? r.volume : null,
      tradeTs,
      ageMs,
      truth,
    });
  }
  let truth = asTruth(d.truth);
  // Envelope LIVE requires a LIVE row (mirror of the gateway rule).
  if (truth === 'LIVE' && !rows.some((r) => r.truth === 'LIVE')) truth = 'NO_DATA';
  const conn = d.connection && typeof d.connection === 'object'
    ? (d.connection as Record<string, unknown>) : {};
  return {
    truth,
    rows,
    asOf: typeof d.asOf === 'string' ? d.asOf : null,
    socketOpen: conn.socketOpen === true,
    execution: 'DISABLED',
    note: typeof d.note === 'string' ? d.note : '',
  };
}

/** One snapshot read. Never throws: gateway error codes map to
 *  honest truth (NOT_CONFIGURED/NOT_CONNECTED until the relay is
 *  deployed and measured). */
export async function fetchWsRelaySnapshot(
  symbols: string[] = WS_RELAY_DEFAULT_SYMBOLS,
): Promise<WsRelaySnapshot> {
  try {
    const asked = Array.isArray(symbols) && symbols.length > 0
      ? symbols : WS_RELAY_DEFAULT_SYMBOLS; // [] would 400 at the gateway
    const data = await gatewayPost(WS_RELAY_ACTION, { symbols: asked });
    return normalizeWsRelaySnapshot(data);
  } catch (err) {
    const code = err && typeof err === 'object' && 'code' in err
      ? String((err as { code: unknown }).code) : '';
    if (code === 'NOT_CONFIGURED') {
      return empty('NOT_CONNECTED',
        'WS relay not deployed/configured yet (Railway tap + Netlify env pending). finnhub.quote REST fallback stays DELAYED.');
    }
    if (code === 'NOT_CONNECTED' || code === 'UNREACHABLE' || code === 'AUTH_REJECTED') {
      return empty('NOT_CONNECTED', 'WS relay unreachable; no price is invented.');
    }
    return empty('ERROR', 'WS relay snapshot failed; no price is invented.');
  }
}
