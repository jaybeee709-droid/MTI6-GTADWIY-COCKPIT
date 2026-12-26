/* StocksWorld (owner Dec 25 20:10/20:12 EST): stocks like crypto,
 * legally. Super-big globe, 16 gold stock-exchange ant-toggles on
 * orbit ring WITH lines -> ExchangeZoomWindow INFO/📊; 19 stock
 * work screens outer frame NO lines -> zoom-up detail. Legal route:
 * licensed data, brokerage seam owner tap, tax/reporting center,
 * bots prepare, owner approves, CAN_EXECUTE=false. */
import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { EXCHANGES, exchangePlaceLabel, globeProject, loadOneMap } from '../one-map';
import {
  BROKERAGE_ROUTES, DEFAULT_WATCHLIST, STOCK_CATEGORIES, STOCK_SCREENS,
  STOCKS_CAN_EXECUTE, TRIBES, paperFill, taxCsv, type PaperTrade, type StockScreen,
} from '../stocks-world-data';
import { gatewayPost } from '../star-client';
import { availabilityStyle, stockAvailability } from '../asset-availability';

const ExchangeZoomWindow = lazy(() => import('./ExchangeZoomWindow'));
const LAND = [
  { lat: 46, lon: -102, rx: 30, ry: 17 }, { lat: -12, lon: -60, rx: 17, ry: 22 },
  { lat: 52, lon: 18, rx: 20, ry: 11 }, { lat: 6, lon: 20, rx: 21, ry: 24 },
  { lat: 48, lon: 88, rx: 34, ry: 16 }, { lat: -25, lon: 134, rx: 16, ry: 11 },
];
const STARS = Array.from({ length: 36 }, (_, i) => {
  const a = i * 2.399963; const r = 8 + ((i * 37) % 86);
  return { x: 50 + Math.cos(a) * r * 0.48, y: 50 + Math.sin(a) * r * 0.48, s: 2 + (i % 3) };
});
const load = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) as T : d; } catch { return d; } };
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* honest */ } };

interface Quote { symbol: string; price: number | null; changePercent: number | null; quotedAt: string | null; state: string }

export function StockDetail({ screen, onClose, onOpen }: { screen: StockScreen; onClose: () => void; onOpen: (s: StockScreen) => void }) {
  const [watch, setWatch] = useState<string[]>(() => load('mti6_stocks_watchlist_v1', DEFAULT_WATCHLIST));
  const [sym, setSym] = useState('AAPL');
  const [quote, setQuote] = useState<Quote | null>(null);
  const [qState, setQState] = useState('Tap TEST LIVE quote — Finnhub gateway, personal use, source+time labelled.');
  const [trades, setTrades] = useState<PaperTrade[]>(() => load('mti6_paper_stock_trades_v1', []));
  const fetchQuote = async (symbol: string) => {
    setQState(`Fetching ${symbol}…`);
    try {
      const d = await gatewayPost('finnhub.quote', { symbol }) as Quote & { note?: string };
      setQuote(d); setQState(d.state === 'QUOTE' ? `Finnhub · quoted ${d.quotedAt ?? 'UNKNOWN time'} · personal use · delayed display possible` : `NO_DATA — ${d.note ?? 'no usable quote, never $0'}`);
    } catch (e) { setQuote(null); setQState(`NOT_CONNECTED — gateway did not answer (${e instanceof Error ? e.message : 'error'}). No price invented.`); }
  };
  const big: React.CSSProperties = { minHeight: 56, padding: '12px 16px', borderRadius: 12, border: '1px solid #F5C54288', background: 'rgba(16,24,44,.94)', color: '#FFF2D9', fontSize: 16, cursor: 'pointer' };
  return (
    <div role="dialog" aria-label={screen.title} style={{ position: 'fixed', inset: 0, zIndex: 96, background: 'rgba(0,0,0,.78)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }} onClick={onClose}>
      <div style={{ maxWidth: 860, width: '100%', maxHeight: '92dvh', overflow: 'auto', background: '#070D1A', border: '1px solid #F5C542', borderRadius: 16, padding: 18, color: '#FFF2D9' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 24 }}>★ {screen.title} <span style={{ fontSize: 13, color: '#F5C542' }}>{screen.group} · STOCK WORK SCREEN</span></h2>
          <button type="button" aria-label="Close" onClick={onClose} style={{ ...big, minWidth: 56 }}>✕</button>
        </div>
        <p style={{ fontSize: 17, lineHeight: 1.5 }}>{screen.blurb}</p>
        {(screen.id === 'watchlist' || screen.id === 'markets' || screen.id === 'analysis' || screen.id === 'trade-prepare' || screen.id === 'bots-paper-arena') && (
          <section>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {watch.map((w) => { const av = stockAvailability(w); return <button key={w} type="button" style={{ ...big, ...availabilityStyle(av.wired) }} aria-label={av.wired ? w : `${w} faded off, tap why`} onClick={() => { setSym(w); if (!av.wired) { setQState(av.reason); return; } void fetchQuote(w); }}>{av.wired ? w : `◐ ${w} faded OFF`}</button>; })}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              <input aria-label="Ticker" value={sym} onChange={(e) => setSym(e.target.value.toUpperCase().slice(0, 8))} style={{ minHeight: 56, fontSize: 18, borderRadius: 12, padding: '0 14px', background: '#0B1526', color: '#FFF2D9', border: '1px solid #00B7FF' }} />
              <button type="button" style={{ ...big, ...availabilityStyle(stockAvailability(sym).wired) }} onClick={() => { const av = stockAvailability(sym); if (!av.wired) { setQState(av.reason); return; } void fetchQuote(sym); }}>▶ TEST LIVE QUOTE</button>
              <button type="button" style={{ ...big, ...availabilityStyle(stockAvailability(sym).wired) }} onClick={() => { const av = stockAvailability(sym); if (!av.wired) { setQState(av.reason); return; } const n = [...new Set([...watch, sym])].slice(0, 24); setWatch(n); save('mti6_stocks_watchlist_v1', n); }}>＋ WATCH</button>
            </div>
            <p role="status" style={{ fontSize: 16 }}>{qState}</p>
            {quote?.price != null && <p style={{ fontSize: 28 }}>{quote.symbol} ${quote.price} <span style={{ fontSize: 16 }}>{quote.changePercent ?? 'UNKNOWN'}% · Finnhub · {quote.quotedAt ?? 'time UNKNOWN'}</span></p>}
          </section>
        )}
        {screen.id === 'bots-paper-arena' && (
          <section>
            <p>STAR benchmark + 12 Tribes · $50 paper each · cap $10/trade, $25/day, 20% stop · fills only on verified quote.</p>
            <button type="button" style={{ ...big, ...availabilityStyle(stockAvailability(sym).wired && quote?.price != null) }} onClick={() => {
              const av = stockAvailability(sym);
              if (!av.wired || quote?.price == null) { setQState(av.wired ? `◐ ${sym} faded OFF right now: no verified quote yet — paper, alerts, bots and analysis stay inert until a live quote lands. Tap TEST LIVE QUOTE.` : av.reason); return; }
              const t = paperFill({ bot: TRIBES[trades.length % 12], symbol: sym, side: 'BUY', usd: 10, price: quote?.price ?? null, source: quote ? 'Finnhub gateway' : '', quotedAt: quote?.quotedAt ?? null });
              const n = [t, ...trades].slice(0, 100); setTrades(n); save('mti6_paper_stock_trades_v1', n);
            }}>🤖 PREPARE PAPER TRADE (owner approves)</button>
            {trades.length === 0 ? <p>Standings NO_DATA — no paper trades recorded yet, never $0.</p> :
              trades.slice(0, 13).map((t) => <p key={t.id}>{t.bot} {t.side} {t.symbol} ${t.usd} · {t.status} · {t.price ?? 'NO_DATA'}</p>)}
          </section>
        )}
        {(screen.id === 'brokerage' || screen.id === 'add-money' || screen.id === 'trade-prepare') && (
          <section>
            <p style={{ fontSize: 17 }}>EMAIL-ONLY MODE today: paper/watchlist/alerts/analysis, no card, no platform signup. Licensed live route (future, only if you rule it): your licensed brokerage account, your KYC, your funding inside their official screens. DEX stays no-signup wallet-seam prepare-only, connection is a reserved gate; no no-KYC platform signups/routing anywhere. MTI6 never holds your money or keys in the browser. Bots prepare tickets; you approve each real trade. <strong>CAN_EXECUTE = {String(STOCKS_CAN_EXECUTE)}</strong> until your specific reserved-gate ruling.</p>
            {BROKERAGE_ROUTES.map((r) => /SKIP|NOT_CONNECTED/i.test(r.note)
              ? <p key={r.name} style={{ opacity: 0.72, color: '#C9D4E3' }}><strong>◐ {r.name} — faded OFF, not hooked up</strong> — {r.note}</p>
              : <p key={r.name}><a href={r.url} target="_blank" rel="noreferrer" style={{ color: '#7DF9FF', fontSize: 18 }}>{r.name} ↗</a> — {r.note}</p>)}
          </section>
        )}
        {screen.id === 'tax-reporting' && (
          <section style={{ fontSize: 17, lineHeight: 1.55 }}>
            <p>Stocks and crypto both report. Broker sends 1099-B (stocks) / 1099-DA (crypto); MTI6 keeps cost-basis lots, short vs long term, wash-sale flags, gains/losses — export for your tax professional. Nothing hidden, nothing filed by bots.</p>
            <button type="button" style={big} onClick={() => {
              const blob = new Blob([taxCsv(load('mti6_tax_lots_v1', []))], { type: 'text/csv' });
              const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'mti6-tax-lots.csv'; a.click();
            }}>⬇ EXPORT TAX LOTS CSV</button>
            <p>Recorded lots: {load<unknown[]>('mti6_tax_lots_v1', []).length} · empty is honest until trades settle.</p>
          </section>
        )}
        {!['watchlist','markets','analysis','trade-prepare','bots-paper-arena','brokerage','add-money','tax-reporting'].includes(screen.id) && (
          <p style={{ fontSize: 17 }}>Status: catalogue/education ready · live data NOT_CONNECTED until its licensed leg answers · NO_DATA never invented. Official route in Brokerage (Legal) / Fundamentals (SEC).</p>
        )}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
          {STOCK_SCREENS.filter((s) => s.id !== screen.id).slice(0, 6).map((s) => (
            <button key={s.id} type="button" style={big} onClick={() => onOpen(s)}>★ {s.title}</button>))}
        </div>
      </div>
    </div>
  );
}

export function StocksWorld({ onFreeRoam }: { onFreeRoam?: (lat: number, lon: number, label: string) => void }) {
  const [rot, setRot] = useState(() => loadOneMap().lon);
  const [selected, setSelected] = useState<StockScreen | null>(null);
  const [exchange, setExchange] = useState<(typeof EXCHANGES)[number] | null>(null);
  const drag = useRef<{ x: number; rot: number } | null>(null);
  const stocks = useMemo(() => EXCHANGES.filter((e) => e.kind === 'stock'), []);
  useEffect(() => {
    if (selected || exchange) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    if (document.documentElement.hasAttribute('data-eye-comfort')) return;
    const id = window.setInterval(() => setRot((r) => r + 0.4), 120);
    return () => window.clearInterval(id);
  }, [selected, exchange]);
  const chip = (s: StockScreen): React.CSSProperties => ({
    minHeight: 56, minWidth: 56, padding: '8px 10px', borderRadius: 999, cursor: 'pointer',
    border: `1px solid ${STOCK_CATEGORIES[s.group]}`, color: '#FFF2D9', fontSize: 13,
    background: 'linear-gradient(180deg,rgba(16,24,44,.94),rgba(5,5,5,.92))',
    boxShadow: `0 0 7px ${STOCK_CATEGORIES[s.group]}66`, whiteSpace: 'nowrap', flex: '0 0 auto',
  });
  return (
    <div data-testid="stocks-world" style={{ background: '#04070F', color: '#FFF2D9', minHeight: '100%', padding: 12 }}>
      <h1 style={{ fontSize: 28, margin: '4px 0' }}>📈 STOCKS WORLD GLOBE — ONE MAP</h1>
      <p style={{ margin: '4px 0 10px', fontSize: 16 }}>16 stock exchanges on the orbit ring with lines · {STOCK_SCREENS.length} work screens outside, no lines · EMAIL-ONLY OR NOTHING: any signup email-only or skip it — more than email = over · paper/watchlist/alerts/analysis · NO real-money trading · NO card/ID · not signing into nobody platform · licensed live = your future ruling · CAN_EXECUTE=false</p>
      <div data-testid="stock-work-toggles" style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8 }}>
        {STOCK_SCREENS.slice(0, 10).map((s) => <button key={s.id} type="button" data-stock-screen={s.id} style={chip(s)} onClick={() => setSelected(s)}>★ {s.title}</button>)}
      </div>
      <div
        role="img" aria-label="Stocks globe, drag to spin"
        style={{ position: 'relative', width: 'min(92vw,560px)', aspectRatio: '1', margin: '6px auto', borderRadius: '50%', overflow: 'hidden', background: 'radial-gradient(circle at 35% 30%,#123A5E,#04121E 70%)', border: '2px solid #F5C54288', touchAction: 'pan-y' }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, rot }; }}
        onPointerMove={(e) => { if (drag.current) setRot(drag.current.rot - (e.clientX - drag.current.x) * 0.35); }}
        onPointerUp={() => { drag.current = null; }}
      >
        {STARS.map((s, i) => <span key={i} style={{ position: 'absolute', left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, borderRadius: '50%', background: '#FDE68A' }} />)}
        <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {LAND.map((l, i) => { const p = globeProject(l.lat, l.lon, rot); return p.visible ? <ellipse key={i} cx={50 + p.x * 48} cy={50 + p.y * 48} rx={l.rx * 0.55} ry={l.ry * 0.55} fill="#1E5C3A" opacity="0.85" /> : null; })}
          {stocks.map((e) => { const p = globeProject(e.lat, e.lon, rot); return p.visible ? <line key={e.id} x1={50 + p.x * 48} y1={50 + p.y * 48} x2={50 + p.x * 62} y2={50 + p.y * 62} stroke="#F5C542" strokeWidth="0.35" /> : null; })}
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', pointerEvents: 'none', textAlign: 'center' }}>
          <div><div style={{ fontSize: 34, fontWeight: 800, letterSpacing: 2 }}>STOCKS</div><div>MTI6 GTADWIY</div></div>
        </div>
        {stocks.map((e, i) => {
          const a = (i / stocks.length) * Math.PI * 2 - Math.PI / 2;
          const p = globeProject(e.lat, e.lon, rot);
          return (
            <button key={e.id} type="button" aria-label={`${e.name}, ${exchangePlaceLabel(e)}`} onClick={() => setExchange(e)}
              style={{ position: 'absolute', left: `${50 + Math.cos(a) * 44}%`, top: `${50 + Math.sin(a) * 44}%`, transform: 'translate(-50%,-50%)', width: 62, minHeight: 48, borderRadius: 12, border: '1px solid #F5C542', background: 'rgba(5,5,5,.9)', color: '#FFF2D9', fontSize: 10, opacity: p.visible ? 1 : 0.45, cursor: 'pointer', padding: 4 }}>
              📈 {e.name.replace(' Stock Exchange', '').replace(' Exchange', '')}<br />{e.town}
            </button>);
        })}
      </div>
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingTop: 8 }}>
        {STOCK_SCREENS.slice(10).map((s) => <button key={s.id} type="button" data-stock-screen={s.id} style={chip(s)} onClick={() => setSelected(s)}>★ {s.title}</button>)}
      </div>
      <p style={{ fontSize: 14 }}>Prices only from licensed feed inside windows (Finnhub personal · Alpha EOD · Twelve/FRED owner-tap · SEC open) else NO_DATA/NOT_CONNECTED · UNKNOWN never $0 · reporting center included · nothing trades or moves money today.</p>
      {selected && <StockDetail screen={selected} onClose={() => setSelected(null)} onOpen={setSelected} />}
      {exchange && (
        <Suspense fallback={<p role="status">⏳ Loading exchange…</p>}>
          <ExchangeZoomWindow exchange={exchange} onClose={() => setExchange(null)} onPin={() => setExchange(null)} onFreeRoam={(e) => { setExchange(null); onFreeRoam?.(e.lat, e.lon, e.name); }} />
        </Suspense>
      )}
    </div>
  );
}
export default StocksWorld;
