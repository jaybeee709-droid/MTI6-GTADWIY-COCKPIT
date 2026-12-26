/* MarketsWorld (owner Dec 25 20:26/20:27 EST): stocks + crypto
 * TOGETHER — one Markets Globe (CRYPTO/STOCKS/BOTH, 27 exchanges
 * orbit+lines, 58 crypto + 19 stock work screens outer no lines,
 * currencies remain), one portfolio/watchlist/search/alerts,
 * cross analysis, one paper arena, one tax center, stock
 * derivatives in crypto catalog. CAN_EXECUTE=false, email-only-
 * or-nothing, DEX no-signup, NO_DATA never $0. */
import React, { Suspense, lazy, useMemo, useState } from 'react';
import { CRYPTO_WORKSPACES } from '../crypto-workspaces-data';
import { fetchHistory, fetchPrice } from '../live-data-prices';
import {
  DEFAULT_UNIFIED_WATCH, MARKETS_CAN_EXECUTE, SECTOR_PAIRS, corrLabel,
  correlation, heatTone, unifiedArena, unifiedHoldings, unifiedSearch,
  unifiedTaxCsv, type HeatCell, type UnifiedTrade, type WatchItem,
} from '../markets-unified-data';
import { paperFill, type TaxLot } from '../stocks-world-data';
import { STOCK_DERIVATIVES, derivKindLabel } from '../stock-derivatives-data';
import { assetAvailability, availabilityStyle, coinAvailability } from '../asset-availability';
import { SCREEN_OPS, TRADING_MODES, tradingModeCounts } from '../trading-modes-data';
import { BOT_EARN_RULES, SCREEN_WAYS, screenWaysCounts } from '../screen-ways-data';
import { BOT_EQUIP_FLOW, inventoryRows } from '../inventory-fill-data';
import { PAPER_ENGINES, PAPER_CAPS } from '../paper-engines';
import { DEX_VENUES, dexVenueCounts } from '../dex-venues-data';
import { COIN_CATALOG, COIN_CATEGORIES, coinCounts } from '../coin-catalog-data';
import { fetchCoinMarket, fmtUsd, type CoinMarket } from '../coin-market-data';
import { KEYLESS_LEG_NOTES, checkPhishingDomain, fetchCisaKev, fetchForex, fetchTreasuryRates, type LegResult } from '../keyless-data-legs';
import { gatewayPost } from '../star-client';
import { PROFIT_PIPELINE, pipelineEstimate } from '../profit-pipeline-data';
import { CASHOUT_NOTE, CASHOUT_ROUTES, PINNED_FINANCE_TABS } from '../cashout-center-data';
import { CASHOUT_PRIVACY_RANK, DATA_FLOWS, PRIVACY_RULES } from '../privacy-architecture-data';

const FixedTimeArenaPanel = lazy(() => import('./FixedTimeArenaPanel').then((m) => ({ default: m.FixedTimeArenaPanel })));
const OneMapCryptoGlobe = lazy(() => import('./OneMapCryptoGlobe')
  .then((m) => ({ default: m.OneMapCryptoGlobe })));

const load = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) as T : d; } catch { return d; } };
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* honest */ } };
const big: React.CSSProperties = { minHeight: 56, padding: '12px 16px', borderRadius: 12, border: '1px solid #00CFFF88', background: 'rgba(16,24,44,.94)', color: '#FFF2D9', fontSize: 16, cursor: 'pointer' };
const card: React.CSSProperties = { border: '1px solid #00CFFF44', borderRadius: 16, padding: 16, margin: '14px 0', background: 'rgba(7,13,26,.92)' };
const money = (v: number | null) => v === null ? 'UNKNOWN (NO_DATA)' : `$${v.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

interface Q { price: number | null; changePct: number | null; source: string; at: string | null }
interface Alert { symbol: string; kind: string; above: number }

export function MarketsWorld({ onFreeRoam }: { onFreeRoam?: () => void }) {
  const [globe, setGlobe] = useState(false);
  const [watch, setWatch] = useState<WatchItem[]>(() => load('mti6_markets_watchlist_v1', DEFAULT_UNIFIED_WATCH));
  const [quotes, setQuotes] = useState<Record<string, Q>>({});
  const [status, setStatus] = useState('Tap a symbol for a verified quote — crypto keyless chain, stocks Finnhub gateway (personal use, delay labelled).');
  const [q, setQ] = useState('');
  const [trades, setTrades] = useState<UnifiedTrade[]>(() => [
    ...load<UnifiedTrade[]>('mti6_markets_paper_trades_v1', []),
    ...load<UnifiedTrade[]>('mti6_paper_stock_trades_v1', []).map((t) => ({ ...t, kind: 'stock' as const })),
  ]);
  const [alerts, setAlerts] = useState<Alert[]>(() => load('mti6_markets_alerts_v1', []));
  const [corr, setCorr] = useState<string>('Correlation not run yet — tap RUN: BTC history (CoinGecko→Coinbase) vs SPY history (licensed leg owed).');
  const [derivFilter, setDerivFilter] = useState('all');
  const [coinCat, setCoinCat] = useState('all');
  const [tradeMode, setTradeMode] = useState('fixed-time');
  const [coinMkt, setCoinMkt] = useState<Map<string, CoinMarket>>(new Map());
  const [coinNote, setCoinNote] = useState('Tap LOAD LIVE COIN DATA — keyless batch price/mcap/volume for every coin that has a leg.');
  const [legs, setLegs] = useState<LegResult[]>([]);
  const [phish, setPhish] = useState('');
  const [profitInput, setProfitInput] = useState('100');

  const prices = useMemo(() => Object.fromEntries(
    Object.entries(quotes).map(([k, v]) => [k, v.price])), [quotes]);
  const portfolio = useMemo(() => unifiedHoldings(trades, prices), [trades, prices]);
  const arena = useMemo(() => unifiedArena(trades, prices), [trades, prices]);
  const hits = useMemo(() => unifiedSearch(q, CRYPTO_WORKSPACES), [q]);
  const heat: HeatCell[] = watch.map((w) => ({
    symbol: w.symbol, kind: w.kind,
    changePct: quotes[w.symbol]?.changePct ?? null,
    source: quotes[w.symbol]?.source ?? 'not fetched',
  }));

  const fetchQuote = async (w: WatchItem) => {
    setStatus(`Fetching ${w.symbol} (${w.kind})…`);
    try {
      if (w.kind === 'crypto') {
        const o = await fetchPrice(w.symbol);
        if (o.value) {
          setQuotes((s) => ({ ...s, [w.symbol]: { price: o.value!.price, changePct: o.value!.change24h, source: o.source ?? 'keyless chain', at: o.fetchedAt ? new Date(o.fetchedAt).toISOString() : null } }));
          setStatus(`${w.symbol} via ${o.source ?? 'keyless chain'} · ${o.status}`);
        } else setStatus(`${w.symbol} NO_DATA — ${o.note ?? 'no source answered'}, never $0`);
      } else {
        const d = await gatewayPost('finnhub.quote', { symbol: w.symbol }) as { price: number | null; changePercent: number | null; quotedAt: string | null; state: string; note?: string };
        if (d.price != null) {
          setQuotes((s) => ({ ...s, [w.symbol]: { price: d.price, changePct: d.changePercent, source: 'Finnhub gateway · personal use · delay possible', at: d.quotedAt } }));
          setStatus(`${w.symbol} Finnhub · quoted ${d.quotedAt ?? 'UNKNOWN time'}`);
        } else setStatus(`${w.symbol} NO_DATA — ${d.note ?? 'no usable quote'}, never $0`);
      }
    } catch (e) { setStatus(`${w.symbol} NOT_CONNECTED — ${e instanceof Error ? e.message : 'error'}. No price invented.`); }
  };

  const preparePaper = (w: WatchItem) => {
    const av = assetAvailability(w.symbol, w.kind);
    if (!av.wired) { setStatus(av.reason); return; }
    const quote = quotes[w.symbol];
    const bot = arena[trades.length % arena.length]?.bot ?? 'STAR';
    const t: UnifiedTrade = {
      ...paperFill({ bot, symbol: w.symbol, side: 'BUY', usd: 10, price: quote?.price ?? null, source: quote?.source ?? '', quotedAt: quote?.at ?? null }),
      kind: w.kind,
    };
    const next = [t, ...trades.filter((x) => x.id !== t.id)].slice(0, 200);
    setTrades(next);
    save('mti6_markets_paper_trades_v1', next.filter((x) => x.kind === 'crypto' || x.id.startsWith(bot)));
    setStatus(`Paper ${t.status}: ${bot} BUY ${w.symbol} $10 · ${t.price ?? 'NO_DATA — fetch a verified quote first'}`);
  };

  const runCorr = async () => {
    setCorr('Fetching BTC 30d history…');
    try {
      const btc = await fetchHistory('BTC', '30d');
      const pts = btc.value?.points ?? [];
      /* SPY licensed history leg (Twelve owner-tap) not wired yet:
       * correlation stays NO_DATA until BOTH series are real. */
      const c = correlation(pts.map((p) => p.p), []);
      setCorr(`BTC history: ${pts.length} points via ${btc.source ?? 'NO_DATA'} · BTC vs SPY correlation ${c ?? 'NO_DATA'} — ${corrLabel(c)}. SPY history NOT_CONNECTED (Twelve Data email-only tap owed); no correlation invented from one side.`);
    } catch (e) { setCorr(`Correlation NO_DATA — ${e instanceof Error ? e.message : 'fetch failed'}`); }
  };

  return (
    <div data-testid="markets-world" style={{ background: '#04070F', color: '#FFF2D9', minHeight: '100%', padding: 12 }}>
      <h1 style={{ fontSize: 28, margin: '4px 0' }}>🌐 MARKETS WORLD — STOCKS + CRYPTO TOGETHER</h1>
      <p style={{ fontSize: 16, lineHeight: 1.5 }}>
        One globe, CRYPTO / STOCKS / BOTH · 27 exchanges orbit with lines (11 crypto cyan + 16 stock gold) ·
        58 crypto + 19 stock work screens outside, no lines · currencies on the globe · one portfolio,
        watchlist, search, arena and tax center · EMAIL-ONLY OR NOTHING · DEX no-signup ·
        bots prepare, you approve · CAN_EXECUTE = {String(MARKETS_CAN_EXECUTE)}
      </p>
      <button type="button" style={{ ...big, fontSize: 20, width: '100%' }} onClick={() => setGlobe(true)}>
        🌐 OPEN MARKETS GLOBE — CRYPTO / STOCKS / BOTH
      </button>
      <button type="button" style={{ ...big, fontSize: 20, width: '100%', marginTop: 8, borderColor: '#57E389' }}
        onClick={() => document.getElementById('fixed-time-arena')?.scrollIntoView({ behavior: 'smooth' })}>
        ⏱️ PO TRADING — PAPER FIXED-TIME HIGHER / LOWER · stocks · crypto · everything
      </button>

      <section style={card} aria-label="Trading modes and screen operations" data-testid="trading-modes">
        <h2>🎛️ Trading modes — pick how to trade</h2>
        <p>58 DEX and CEX screens, each doing different things. CEX assets do what CEX venues do,
          DEX assets what DEX venues do, bonds/stocks their own operations. Pocket-style fixed-time
          is ONE mode here, not the only way. Bright mode = feed/exchange wired, paper works.
          Faded mode = nothing hooked up, fully OFF — tap explains. Real money prepare-only always.
          Modes {tradingModeCounts().modes} · bright {tradingModeCounts().brightModes} · faded {tradingModeCounts().fadedModes} · screens {tradingModeCounts().screens}.</p>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }} role="group" aria-label="Trading mode selector, scroll sideways">
          {TRADING_MODES.map((m) => (
            <button key={m.id} type="button" aria-pressed={tradeMode === m.id}
              aria-label={`${m.label} ${m.wired ? 'wired in, paper works' : 'faded off, tap why'}`}
              style={{ ...big, flex: '0 0 auto', textAlign: 'left', outline: tradeMode === m.id ? '3px solid #FFD166' : 'none', ...availabilityStyle(m.wired) }}
              onClick={() => { setTradeMode(m.id); setStatus(`${m.label}: ${m.plain} ${m.wiredNote}`); }}>
              <span style={{ display: 'block', fontWeight: 900 }}>{m.wired ? '●' : '◐'} {m.label}</span>
              <span style={{ display: 'block', fontSize: 13 }}>{m.venues.join(' · ')} · {m.wired ? 'paper ✓ wired' : 'faded OFF — tap why'}</span>
            </button>))}
        </div>
        {TRADING_MODES.filter((m) => m.id === tradeMode).map((m) => (
          <p key={m.id} role="status" style={{ fontSize: 16 }}>
            <strong>{m.label}</strong> — {m.plain}<br />{m.wiredNote}<br />
            Screens: {m.screenIds.join(' · ')}
            {m.id === 'fixed-time' && <> · <button type="button" style={big} onClick={() => document.getElementById('fixed-time-arena')?.scrollIntoView({ behavior: 'smooth' })}>⏱️ OPEN PO TRADING SCREEN</button></>}
          </p>))}
        <h3>🔀 Other ways of doing each screen — bots earn paper where a paper engine is wired; bright-observe ways bots watch/compare only</h3>
        <p>Like PO Trading is another way to trade, most screens have several ways. Bright way =
          wired, bots earn paper with caps/stops/ledger. Faded way = OFF, inert, tap explains.
          Ways {screenWaysCounts().ways} · bright {screenWaysCounts().brightWays} · faded {screenWaysCounts().fadedWays} ·
          bot-paper ways {screenWaysCounts().botPaperWays} · screen groups {screenWaysCounts().screens}.</p>
        {SCREEN_WAYS.map((s) => (
          <div key={s.screen} style={{ marginTop: 8 }}>
            <strong>{s.screen}</strong>
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }} role="group" aria-label={`${s.screen} ways, scroll sideways`}>
              {s.ways.map((w) => (
                <button key={w.label} type="button" style={{ ...big, flex: '0 0 auto', textAlign: 'left', ...availabilityStyle(w.wired) }}
                  aria-label={`${s.screen} ${w.label} ${w.paper ? 'wired, bots earn paper' : w.wired ? 'bright observe, bots watch only' : 'faded off, tap why'}`}
                  onClick={() => setStatus(w.paper && !w.wired
                    ? `◐ ${s.screen} — ${w.label}: paper engine simulated on verified input, real venue faded OFF. Bots: ${w.botPaper}.`
                    : w.wired
                    ? `● ${s.screen} — ${w.label}: wired in. Bots: ${w.botPaper}. Caps $10/$25, 20% stop, verified-only, ledger honest, never guaranteed. Real money prepare-only, you approve and sign.`
                    : `◐ ${s.screen} — ${w.label}: faded OFF, nothing hooked up, so bots and paper do nothing here. ${w.botPaper}.`)}>
                  <span style={{ display: 'block', fontWeight: 900 }}>{w.wired ? '●' : '◐'} {w.label}</span>
                  <span style={{ display: 'block', fontSize: 13 }}>{w.paper && !w.wired ? '🤖 paper simulated · real faded OFF' : w.paper ? '🤖 bots earn paper' : w.wired ? '👁 bright-observe — bots watch, no paper engine yet' : 'faded OFF — tap why'}</span>
                </button>))}
            </div>
          </div>))}
        {BOT_EARN_RULES.map((r) => <p key={r}>• {r}</p>)}
        <h3>🧪 Paper engines — perps, options, prediction, yield and the rest</h3>
        <p>{PAPER_ENGINES.length} engines · caps ${PAPER_CAPS.perTradeUsd}/trade, ${PAPER_CAPS.perDayUsd}/day, {PAPER_CAPS.stopPct}% stop, max {PAPER_CAPS.maxLeverage}×.
          Fill only on verified fresh input, else PENDING_NO_DATA. PAPER_SIMULATED, venue NOT_CONNECTED, real prepare-only.</p>
        {PAPER_ENGINES.map((e) => <p key={e.kind}><strong>{e.label}</strong> — input: {e.input} · risk: {e.risk}.</p>)}
        <h3>🏦 DEX venues seeded — {dexVenueCounts().venues} DISCOVERED</h3>
        <p>AMM {dexVenueCounts().amm} · aggregators {dexVenueCounts().aggregators} · perps {dexVenueCounts().perps} ·
          lending {dexVenueCounts().lending} · options {dexVenueCounts().options} · prediction {dexVenueCounts().prediction}.
          No-signup wallet seam, bots prepare quotes, you sign. DISCOVERED is not VERIFIED.</p>
        {DEX_VENUES.map((v) => <p key={v.id}><strong>{v.name}</strong> {v.kind} · {v.chains.join(', ')} · {v.feeNote} · data: {v.keylessLeg} · risk: {v.risk}.</p>)}
        <h3>📦 Inventories filled — bots knowledgeable &amp; equipped</h3>
        <p>Every inventory counted per category, never summed. Gaps named honest, DISCOVERED is not VERIFIED.</p>
        {inventoryRows().map((r) => (
          <p key={r.category}><strong>{r.category}: {r.count}</strong> — {r.detail}. Gap: {r.gap}.</p>))}
        <h4>🤖 Bot equip flow — equip → verify → report → release</h4>
        {BOT_EQUIP_FLOW.map((r) => <p key={r}>• {r}</p>)}
        <h3>🗂️ What each screen category does (58 screens)</h3>
        {SCREEN_OPS.map((r) => (
          <p key={r.group}><strong>{r.label}</strong> — {r.screens} screens · venues {r.venues.join(' · ')} · {r.operations}. {r.brightNote}</p>))}
      </section>

      <section style={card} aria-label="Unified search watchlist portfolio">
        <h2>🔎 One search · ⭐ one watchlist · 💼 one portfolio</h2>
        <input aria-label="Search stocks and crypto" value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="Search BTC, AAPL, staking, dividends…" style={{ minHeight: 56, width: '100%', fontSize: 18, borderRadius: 12, padding: '0 14px', background: '#0B1526', color: '#FFF2D9', border: '1px solid #00B7FF', boxSizing: 'border-box' }} />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
          {hits.map((h) => {
            const av = h.kind === 'screen' ? null : assetAvailability(h.symbol, h.kind);
            return (
            <button key={`${h.kind}-${h.symbol}-${h.label}`} type="button" style={{ ...big, ...(av ? availabilityStyle(av.wired) : {}) }}
              aria-label={av && !av.wired ? `${h.label} faded off, tap why` : h.label}
              onClick={() => {
                if (av && !av.wired) { setStatus(av.reason); return; }
                if (h.kind === 'screen') { setStatus(`${h.label} — open it from the Markets Globe outer ★ screens.`); return; }
                const item = { symbol: h.symbol, kind: h.kind, name: h.label };
                if (!watch.some((w) => w.symbol === h.symbol)) {
                  const n = [...watch, item].slice(0, 24); setWatch(n); save('mti6_markets_watchlist_v1', n);
                }
                void fetchQuote(item);
              }}>
              {h.kind === 'crypto' ? '🪙' : h.kind === 'stock' ? '📈' : '★'} {av && !av.wired ? '◐ ' : ''}{h.label}{av && !av.wired ? ' · faded OFF — tap why' : ''}
            </button>); })}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          {watch.map((w) => { const av = assetAvailability(w.symbol, w.kind); return (
            <span key={`${w.kind}-${w.symbol}`} style={{ display: 'inline-flex', gap: 4 }}>
              <button type="button" style={{ ...big, ...availabilityStyle(av.wired) }} onClick={() => { if (!av.wired) { setStatus(av.reason); return; } void fetchQuote(w); }}>
                {w.kind === 'crypto' ? '🪙' : '📈'} {w.symbol}
                {quotes[w.symbol]?.price != null ? ` $${quotes[w.symbol].price}` : ''}
              </button>
              <button type="button" style={{ ...big, ...availabilityStyle(av.wired) }} aria-label={`Paper buy ${w.symbol}`} onClick={() => { if (!av.wired) { setStatus(av.reason); return; } preparePaper(w); }}>🤖 $10 paper</button>
              <button type="button" style={{ ...big, ...availabilityStyle(av.wired) }} aria-label={`Alert ${w.symbol}`} onClick={() => {
                if (!av.wired) { setStatus(av.reason); return; }
                const px = quotes[w.symbol]?.price;
                if (px == null) { setStatus(`Alert needs a verified ${w.symbol} price first — tap the symbol.`); return; }
                const n = [...alerts, { symbol: w.symbol, kind: w.kind, above: +(px * 1.05).toFixed(2) }].slice(0, 24);
                setAlerts(n); save('mti6_markets_alerts_v1', n);
                setStatus(`Alert set: ${w.symbol} above $${(px * 1.05).toFixed(2)} (+5% from verified quote)`);
              }}>🔔</button>
            </span>); })}
        </div>
        <p role="status" style={{ fontSize: 16 }}>{status}</p>
        {alerts.length > 0 && <p>🔔 Alerts: {alerts.map((a) => `${a.symbol} > $${a.above}`).join(' · ')}</p>}
        <p style={{ fontSize: 17 }}>
          Paper portfolio — cost {money(portfolio.totalCost || null)} · value {money(portfolio.totalValue)} ·
          P&amp;L {money(portfolio.totalPnl)} · crypto sleeve {money(portfolio.byClass.crypto || null)} ·
          stock sleeve {money(portfolio.byClass.stock || null)}
        </p>
        {portfolio.holdings.length === 0
          ? <p>Holdings NO_DATA — no filled paper trades yet, never $0. Fetch a quote, tap 🤖 $10 paper.</p>
          : portfolio.holdings.map((h) => (
            <p key={`${h.kind}-${h.symbol}`}>
              {h.kind === 'crypto' ? '🪙' : '📈'} {h.symbol} qty {h.qty} · cost {money(h.costUsd)} ·
              value {money(h.valueUsd)} · P&amp;L {money(h.pnlUsd)} · allocation {h.allocPct ?? 'UNKNOWN'}%
            </p>))}
      </section>

      <section style={card} aria-label="Cross analysis">
        <h2>📊 Cross analysis — crypto ⇄ stocks</h2>
        <button type="button" style={big} onClick={() => void runCorr()}>▶ RUN BTC vs SPY CORRELATION</button>
        <p role="status">{corr}</p>
        <h3>Risk heatmap (verified change only; grey = NO_DATA, never 0%)</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {heat.map((c) => (
            <span key={`${c.kind}-${c.symbol}`} title={`${c.symbol} source: ${c.source}`}
              style={{ minWidth: 84, minHeight: 56, borderRadius: 12, padding: 10, background: heatTone(c.changePct), color: '#fff', fontWeight: 800 }}>
              {c.kind === 'crypto' ? '🪙' : '📈'} {c.symbol}<br />
              {c.changePct === null ? 'NO_DATA' : `${c.changePct > 0 ? '+' : ''}${c.changePct}%`}
            </span>))}
        </div>
        <h3>Sector ⇄ crypto sector map (derived, labelled)</h3>
        {SECTOR_PAIRS.map((s) => <p key={s.stock}>📈 {s.stock} ⇄ 🪙 {s.crypto} — {s.note} · DERIVED map, not a price claim</p>)}
        <p>Bots analysis prepare-only: caps, stops, diversification, downside named. Never never-losing.</p>
      </section>

      <section style={card} aria-label="Unified paper arena and tax">
        <h2>🏆 One paper arena — STAR + 12 Tribes, both markets</h2>
        <p>$50 paper sleeves · cap $10/trade, $25/day, 20% stop · fills only on verified quote, else PENDING_NO_DATA · combined standings, P&amp;L UNKNOWN until priced.</p>
        {arena.map((r) => (
          <p key={r.bot}>{r.bot} · 🪙 {money(r.cryptoUsd || null)} · 📈 {money(r.stockUsd || null)} ·
            filled {r.filled} · pending {r.pending} · P&amp;L {money(r.pnlUsd)}</p>))}
        <h2>🧾 One tax center — 1099-B + 1099-DA together</h2>
        <p>Stocks and crypto both report. Broker 1099-B (stocks) / 1099-DA (crypto), cost-basis lots,
          short vs long term, wash-sale flags — export for your tax professional. Nothing hidden, bots never file.</p>
        <button type="button" style={big} onClick={() => {
          const blob = new Blob([unifiedTaxCsv(load<TaxLot[]>('mti6_tax_lots_v1', []))], { type: 'text/csv' });
          const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
          a.download = 'mti6-tax-lots-unified.csv'; a.click();
        }}>⬇ EXPORT UNIFIED TAX LOTS CSV</button>
        <p>Recorded lots: {load<unknown[]>('mti6_tax_lots_v1', []).length} · empty is honest until trades settle.</p>
      </section>

      <section style={card} aria-label="Coin catalog">
        <h2>🪙 Coin catalog — {COIN_CATALOG.length} coins, nothing missing</h2>
        <p>Counts per category, never summed: {COIN_CATEGORIES.map((c) => `${c.label} ${coinCounts()[c.id]}`).join(' · ')}.
          Bright coin = wired in, tap adds watchlist + paper. Faded coin = no exchange/feed hooked up, fully OFF (no paper, alerts, bots, analysis) — tap only explains. Prices keyless chain or NO_DATA, never $0.
          ⚠️ flags = illiquid/scam/distressed — DISCOVERED is not VERIFIED. AVOID_SCAM shown as warnings only, never routed.</p>
        <button type="button" style={big} onClick={() => { setCoinNote('Fetching keyless batch…');
          void fetchCoinMarket().then(({ rows, note }) => { setCoinMkt(rows); setCoinNote(note); }); }}>
          📡 LOAD LIVE COIN DATA (keyless)</button>
        <p role="status">{coinNote}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {['all', ...COIN_CATEGORIES.map((c) => c.id)].map((k) => (
            <button key={k} type="button" style={big} aria-pressed={coinCat === k}
              onClick={() => setCoinCat(k)}>{k === 'all' ? 'ALL COINS' : COIN_CATEGORIES.find((c) => c.id === k)?.label}</button>))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {COIN_CATALOG.filter((c) => coinCat === 'all' || c.cat === coinCat).map((c) => { const av = coinAvailability(c.symbol); return (
            <button key={c.symbol} type="button" style={{ ...big, ...availabilityStyle(av.wired) }}
              aria-label={`${c.symbol} ${c.name} ${c.status} ${av.wired ? 'wired in' : 'faded off, tap why'} ${c.flags}`}
              onClick={() => {
                if (!av.wired) { setCoinNote(av.reason); setStatus(av.reason); return; }
                const w = { symbol: c.symbol, kind: 'crypto' as const, name: c.name };
                setWatch((prev) => { const next = prev.some((x) => x.symbol === c.symbol && x.kind === 'crypto') ? prev : [...prev, w]; save('mti6_markets_watchlist_v1', next); return next; });
                void fetchQuote(w);
              }}>
              {c.symbol} · {c.name}{c.status !== 'CATALOGUED' ? ` ⚠️ ${c.status}` : ''}
              {coinMkt.get(c.symbol) ? ` · ${fmtUsd(coinMkt.get(c.symbol)!.price)} · mcap ${fmtUsd(coinMkt.get(c.symbol)!.marketCap)} · vol ${fmtUsd(coinMkt.get(c.symbol)!.volume24h)}` : c.priceLeg === 'NO_DATA' ? ' · NO_DATA' : ''}{av.wired ? '' : ' · ◐ faded OFF'}
            </button>); })}
        </div>
      </section>

      <section style={card} aria-label="Easy keyless data legs">
        <h2>📡 Easy keyless data — tap to fetch</h2>
        <p>Treasury rates · forex · CISA exploited vulns · phishing check. Official/public keyless,
          source+date labelled, NO_DATA honest. Nothing signed up, no keys.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button type="button" style={big} onClick={() => void fetchTreasuryRates().then((r) => setLegs((p) => [r, ...p])).catch(() => setLegs((p) => [{ title: '🏛️ Treasury', lines: ['NO_DATA — leg did not answer'], source: 'Treasury Fiscal Data' }, ...p]))}>🏛️ TREASURY RATES</button>
          <button type="button" style={big} onClick={() => void fetchForex().then((r) => setLegs((p) => [r, ...p])).catch(() => setLegs((p) => [{ title: '💱 Forex', lines: ['NO_DATA — leg did not answer'], source: 'Frankfurter/ECB' }, ...p]))}>💱 FOREX RATES</button>
          <button type="button" style={big} onClick={() => void fetchCisaKev().then((r) => setLegs((p) => [r, ...p])).catch(() => setLegs((p) => [{ title: '🛡️ CISA KEV', lines: ['NO_DATA — leg did not answer'], source: 'CISA' }, ...p]))}>🛡️ CISA KEV</button>
        </div>
        <label style={{ display: 'block', marginTop: 12 }}>Check a crypto site domain before connecting a wallet
          <input aria-label="Domain to check" value={phish} onChange={(e) => setPhish(e.target.value)}
            placeholder="example.com" style={{ minHeight: 56, width: '100%', fontSize: 18, borderRadius: 12, padding: '0 14px', background: '#0B1526', color: '#FFF2D9', border: '1px solid #00B7FF', boxSizing: 'border-box' }} />
        </label>
        <button type="button" style={{ ...big, marginTop: 8 }} onClick={() => void checkPhishingDomain(phish).then((r) => setLegs((p) => [r, ...p])).catch(() => setLegs((p) => [{ title: '🎣 Phishing check', lines: ['NO_DATA — list did not answer'], source: 'MetaMask eth-phishing-detect' }, ...p]))}>🎣 CHECK DOMAIN</button>
        {legs.map((l, i) => (
          <article key={i} style={{ borderTop: '1px solid #00CFFF33', padding: '10px 0' }}>
            <strong>{l.title}</strong>
            {l.lines.map((x) => <div key={x}>{x}</div>)}
            <div>Source: {l.source}</div>
          </article>))}
        {KEYLESS_LEG_NOTES.map((n) => <p key={n}>• {n}</p>)}
      </section>

      <section style={card} aria-label="Stock derivatives in crypto">
        <h2>🧬 Derivatives in crypto that use stocks</h2>
        <p>Tokenized stocks · stock perpetuals/futures · synthetic stocks · stock options on crypto venues.
          Catalog DISCOVERED, faded OFF — no venue hooked up, so no paper, alerts, bots or analysis actions; reading the catalog card is tap-to-explain only. Most crypto-venue stock derivatives are RESTRICTED for US
          persons — MTI6 never routes to restricted/no-KYC venues, never VPN evasion. Regulated US routes
          (CME futures, listed options) need licensed broker KYC, so they fail email-only-or-nothing today.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {['all', 'tokenized-stock', 'stock-perp', 'stock-future', 'synthetic-stock', 'stock-option'].map((k) => (
            <button key={k} type="button" style={big} aria-pressed={derivFilter === k}
              onClick={() => setDerivFilter(k)}>{k === 'all' ? 'ALL' : derivKindLabel(k as never)}</button>))}
        </div>
        {STOCK_DERIVATIVES.filter((d) => derivFilter === 'all' || d.kind === derivFilter).map((d) => (
          <article key={d.id} style={{ borderTop: '1px solid #00CFFF33', padding: '10px 0', opacity: 0.72, color: '#C9D4E3' }}>
            <strong>◐ {derivKindLabel(d.kind)} — {d.product}</strong> <span>DISCOVERED · faded OFF — no exchange hooked up</span>
            <br />Venue: {d.venue} · Underlying: {d.underlying} · Leverage: {d.leverage}
            <br />🇺🇸 US availability: {d.usAvailability}
            <br />⚖️ {d.legalFlags}
          </article>))}
        <p>Cross-linked screens: crypto ★ Perpetuals / Futures / Options / Synthetics / RWA on the globe outer
          frame ⇄ stock ★ Options (Paper) / ETFs / Bonds. Paper Greeks/leverage practice only.</p>
      </section>

      <section style={card} aria-label="Profit pipeline stocks to crypto to wallet">
        <h2>🔁 Profit pipeline — stock profit → crypto → app → wallet</h2>
        <p>Prepare-only: bots prepare each step, you approve/sign every real move. CAN_EXECUTE=false,
          no bypass/evasion routing, tokenized-stock conversion only where lawful + US-available (flagged below).</p>
        {PROFIT_PIPELINE.map((s) => (
          <article key={s.id} style={{ borderTop: '1px solid #00CFFF33', padding: '10px 0' }}>
            <strong>{s.title}</strong> <span>{s.status}</span>
            <br />{s.detail}
            <br />💸 Fees: {s.fees}
            <br />🧾 Tax: {s.taxEvent}
            <br />🔐 Gate: {s.gate}
          </article>))}
        <label style={{ display: 'block', marginTop: 12 }}>
          Paper profit to plan with ($)
          <input aria-label="Paper profit amount" inputMode="decimal" value={profitInput}
            onChange={(e) => setProfitInput(e.target.value.replace(/[^0-9.]/g, '').slice(0, 10))}
            style={{ minHeight: 56, width: '100%', fontSize: 18, borderRadius: 12, padding: '0 14px', background: '#0B1526', color: '#FFF2D9', border: '1px solid #00B7FF', boxSizing: 'border-box' }} />
        </label>
        {(() => { const est = pipelineEstimate(parseFloat(profitInput)); return est
          ? <p>Gross {money(est.gross)} − est. fees {money(est.estFees)} − tax reserve {money(est.estTaxReserve)} = <strong>{money(est.netToCrypto)} to crypto</strong>. {est.note}</p>
          : <p>Enter a paper profit above $0 to see the labelled estimate — NO_DATA never invented.</p>; })()}
      </section>

      <section style={card} aria-label="Cash-out center">
        <h2>💸 Cash-out center — crypto → PayPal / Cash App / Chime / bank / crypto card</h2>
        <p>Prepare-only: bots prepare route + amount + checklist, you approve and execute in the
          official app. CAN_EXECUTE=false, no evasion. {CASHOUT_NOTE}</p>
        <p>Pinned finance tabs: {PINNED_FINANCE_TABS.map((t) => `${t.label} ${t.status}`).join(' · ')}
          {' '}— connecting any account is your reserved-gate ruling, official links only, transfers disabled in MTI6.</p>
        {CASHOUT_ROUTES.map((r) => (
          <article key={r.id} style={{ borderTop: '1px solid #00CFFF33', padding: '10px 0' }}>
            <strong>{r.title}</strong> <span>{r.status}</span>
            <br />{r.how}
            <br />💸 Fees: {r.fees} · Limits: {r.limits}
            <br />🪪 KYC: {r.kyc}
            <br />🧾 Tax/reporting: {r.tax}
          </article>))}
      </section>

      <section style={card} aria-label="Privacy dashboard">
        <h2>🔒 Privacy — nobody in your business</h2>
        <p>Built local-first, even if that means taking stocks out — your ruling. Privacy is not
          reporting evasion: lawful tax/venue reporting still happens, MTI6 just shares nothing extra.</p>
        {PRIVACY_RULES.map((r) => <p key={r}>• {r}</p>)}
        <h3>📤 What leaves this device, where</h3>
        {DATA_FLOWS.map((f) => (
          <article key={f.id} style={{ borderTop: '1px solid #00CFFF33', padding: '10px 0' }}>
            <strong>{f.data}</strong>
            <br />🏠 Stays: {f.stays}
            <br />📤 Leaves to: {f.leavesTo} · When: {f.when}
            <br />🎛️ Your control: {f.control}
          </article>))}
        <h3>💸 Cash-out route chooser — fewest intermediaries, lawfully</h3>
        {CASHOUT_PRIVACY_RANK.map((r) => (
          <p key={r.route}>{r.intermediaries} parties · <strong>{r.route}</strong> — {r.note}</p>))}
      </section>

      <div id="fixed-time-arena"><Suspense fallback={<p role="status">⏳ Loading fixed-time arena…</p>}><FixedTimeArenaPanel /></Suspense></div>

      {globe && (
        <Suspense fallback={<p role="status" style={{ fontSize: 22 }}>⏳ Loading Markets Globe…</p>}>
          <OneMapCryptoGlobe onClose={() => setGlobe(false)}
            onFixedTime={() => {
              setGlobe(false);
              window.setTimeout(() => document.getElementById('fixed-time-arena')?.scrollIntoView({ behavior: 'smooth' }), 350);
            }}
            onFreeRoam={(lat, lon, label) => {
              /* Zoom all the way down lands AT the place (owner
               * Dec 26): carry coords like OneMapOverlay does,
               * never drop them on the launch screen. */
              try {
                sessionStorage.setItem('mti6_freeroam_entry', JSON.stringify({ lat, lon, label }));
              } catch { /* storage unavailable: navigation still happens */ }
              setGlobe(false);
              onFreeRoam?.();
            }} />
        </Suspense>
      )}
    </div>
  );
}
export default MarketsWorld;
