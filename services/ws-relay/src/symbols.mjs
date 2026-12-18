// Symbol allowlist handling. Finnhub free WS: max 50 symbols, 1 conn/key.
export const MAX_UPSTREAM_SYMBOLS = 50;
const SYMBOL_RE = /^[A-Z0-9][A-Z0-9.:/_-]{0,31}$/;

export function normalizeSymbol(raw) {
  if (typeof raw !== "string") return null;
  const s = raw.trim().toUpperCase();
  return SYMBOL_RE.test(s) ? s : null;
}

// Parse MTI6_WS_SYMBOLS="AAPL,MSFT,BINANCE:BTCUSDT" -> {symbols, rejected, overCap}
// Over-cap symbols are reported, never silently subscribed (would break the
// free-plan 50-symbol limit upstream).
export function parseSymbolList(raw, cap = MAX_UPSTREAM_SYMBOLS) {
  const symbols = [], rejected = [], overCap = [], seen = new Set();
  for (const part of String(raw ?? "").split(",")) {
    if (!part.trim()) continue;
    const s = normalizeSymbol(part);
    if (!s) { rejected.push(part.trim()); continue; }
    if (seen.has(s)) continue;
    seen.add(s);
    if (symbols.length >= cap) overCap.push(s); else symbols.push(s);
  }
  return { symbols, rejected, overCap };
}
