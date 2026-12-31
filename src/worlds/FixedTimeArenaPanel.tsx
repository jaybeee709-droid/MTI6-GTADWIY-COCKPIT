/* Paper fixed-time HIGHER/LOWER + ETF + asset universe A-Z + NFTs
 * (owner Dec 25 20:58-21:01 EST). Paper only, verified-price
 * settlement or VOID, honest house-edge math, huge targets. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { fetchPrice } from '../live-data-prices';
import { gatewayPost } from '../star-client';
import {
  FT_ASSETS, FT_BOTS, FT_CAPS, FT_EXPIRIES, FT_LEGAL, FT_PAYOUT_PCT,
  FT_STRATEGIES, breakEvenWinRate, expectedValuePerTrade, ftStats,
  settleFt, type FtAsset, type FtTrade,
} from '../fixed-time-arena-data';
import { ASSET_UNIVERSE, NFT_COLLECTIONS, NFT_RULES, ingredientsFor } from '../asset-universe-data';
import { RESEARCH_DEPARTMENTS, RESEARCH_FLOW, RESEARCH_RULES } from '../research-workforce-data';
import { availabilityStyle, feedAvailability, feedWired } from '../asset-availability';
import { LEARNING_RULES, lessonsFromTrades, strategyScorecards } from '../bot-learning-data';
import { CircleIcon } from '../components/CircleIconSelector';

const big: React.CSSProperties = { minHeight: 56, padding: '12px 16px', borderRadius: 12, border: '1px solid #00CFFF88', background: 'rgba(16,24,44,.94)', color: '#FFF2D9', fontSize: 16, cursor: 'pointer' };
const card: React.CSSProperties = { border: '1px solid #00CFFF44', borderRadius: 16, padding: 16, margin: '14px 0', background: 'rgba(7,13,26,.92)' };
const load = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) as T : d; } catch { return d; } };
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* honest */ } };

async function quote(a: FtAsset): Promise<{ price: number|null; source: string }> {
  if (a.feed === 'crypto-chain') {
    const o = await fetchPrice(a.symbol);
    return { price: o.value?.price ?? null, source: o.source ?? 'keyless chain' };
  }
  if (a.feed === 'finnhub') {
    const d = await gatewayPost('finnhub.quote', { symbol: a.symbol }) as { price: number|null };
    return { price: d.price, source: 'Finnhub gateway · delay possible' };
  }
  return { price: null, source: a.feed === 'frankfurter-daily' ? 'Frankfurter daily — settle next fixing, NO_DATA intraday' : 'NO_DATA feed' };
}

export function FixedTimeArenaPanel() {
  const [asset, setAsset] = useState<FtAsset>(FT_ASSETS[0]);
  const [cls, setCls] = useState('all');
  const [expiry, setExpiry] = useState(FT_EXPIRIES[1]);
  const [stake, setStake] = useState(5);
  const [trades, setTrades] = useState<FtTrade[]>(() => load('mti6_fixedtime_paper_v1', []));
  const [status, setStatus] = useState('Paper fixed-time: pick asset + expiry, tap HIGHER or LOWER. Strike = verified price now; settle = verified price at expiry or VOID.');
  const [now, setNow] = useState(Date.now());
  const settling = useRef(new Set<string>());
  const stats = useMemo(() => ftStats(trades), [trades]);
  const shown = FT_ASSETS.filter((a) => cls === 'all' || a.cls === cls);

  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => {
    for (const t of trades) {
      if (t.status !== 'OPEN' || Date.parse(t.expiresAt) > now || settling.current.has(t.id)) continue;
      settling.current.add(t.id);
      const a = FT_ASSETS.find((x) => x.symbol === t.symbol && x.cls === t.cls) ?? asset;
      void quote(a).then((q) => {
        setTrades((prev) => {
          const next = prev.map((x) => x.id === t.id ? settleFt(x, q.price) : x);
          save('mti6_fixedtime_paper_v1', next.slice(0, 200));
          return next;
        });
        setStatus(`${t.symbol} settled: ${q.price ?? 'NO_DATA — VOID, stake returned paper'} via ${q.source}`);
      }).catch(() => setStatus(`${t.symbol} settle NO_DATA — VOID, never invented.`));
    }
  }, [now, trades, asset]);

  const place = async (dir: 'HIGHER'|'LOWER', bot = 'STAR') => {
    /* Faded = fully inert (owner Dec 26): no paper, no bots. */
    if (!feedWired(asset.feed)) { setStatus(feedAvailability(asset.symbol, asset.feed).reason); return; }
    if (stake > FT_CAPS.maxTradeUsd) { setStatus(`Cap $${FT_CAPS.maxTradeUsd}/trade — stake lowered by rule.`); return; }
    setStatus(`Fetching verified ${asset.symbol} strike…`);
    try {
      const q = await quote(asset);
      const t: FtTrade = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, bot,
        symbol: asset.symbol, cls: asset.cls, dir, stake, payoutPct: FT_PAYOUT_PCT,
        strike: q.price, source: q.source, openedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + expiry.sec * 1000).toISOString(),
        expirySec: expiry.sec, status: q.price ? 'OPEN' : 'PENDING_NO_DATA',
        settlePrice: null, pnl: null, strategy: FT_STRATEGIES[trades.length % FT_STRATEGIES.length],
      };
      const next = [t, ...trades].slice(0, 200);
      setTrades(next); save('mti6_fixedtime_paper_v1', next);
      setStatus(q.price
        ? `PAPER ${dir} ${asset.symbol} $${stake} · strike ${q.price} (${q.source}) · expires ${expiry.label} · payout ${FT_PAYOUT_PCT}% if right, lose stake if wrong`
        : `${asset.symbol} NO_DATA strike — ticket PENDING_NO_DATA, no fake price. ${asset.note}`);
    } catch (e) { setStatus(`NOT_CONNECTED — ${e instanceof Error ? e.message : 'error'}. No ticket invented.`); }
  };
  const botsRun = () => { void place(trades.length % 2 ? 'LOWER' : 'HIGHER', FT_BOTS[trades.length % FT_BOTS.length]); };

  return (
    <>
      <section style={card} aria-label="Paper fixed-time arena" data-testid="fixedtime-arena">
        <h2>⏱️ PO TRADING — PAPER FIXED-TIME ARENA · HIGHER / LOWER, ALL ASSETS</h2>
        <p><strong>PO Trading</strong> is the Pocket-Option way as its own named screen in DEX and CEX World + Markets: timed HIGHER/LOWER, fixed payout, honest house-edge math. STAR + 12 Tribes bots trade it paper with caps/stops and a ledger below — bots earn paper only, real money prepare-only, you approve and sign. Bright asset = wired, full operations. Faded asset = OFF, inert, tap explains.</p>
        <p>Timed direction like Pocket Option style, but PAPER ONLY in MTI6 — no offshore venue, no real binary.
          Payout {FT_PAYOUT_PCT}% paper · break-even win rate {breakEvenWinRate(FT_PAYOUT_PCT)}% ·
          expected value at 50/50 on ${stake}: ${expectedValuePerTrade(stake, FT_PAYOUT_PCT)} per trade (house edge honest) ·
          caps ${FT_CAPS.maxTradeUsd}/trade ${FT_CAPS.maxDayUsd}/day {FT_CAPS.stopPct}% stop · CAN_EXECUTE=false</p>
        {/* Asset toggle: scroll through assets (owner Dec 26).
            Bright = exchange/feed wired in, full operations. Faded =
            no exchange/feed hooked up: fully inert — no paper,
            no alerts, no bots, no analysis; tap only explains.
            Real money stays prepare-only for every asset. */}
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }} role="group" aria-label="Asset class toggle, scroll sideways">
          {['all','crypto','stock','etf','index','fx','commodity','bond'].map((c) => (
            <button key={c} type="button" style={{ ...big, flex: '0 0 auto', outline: cls === c ? '3px solid #FFD166' : 'none' }} onClick={() => setCls(c)}>{c.toUpperCase()}</button>
          ))}
        </div>
        <p style={{ fontSize: 15 }}>
          <b style={{ color: '#FFFFFF' }}>Bright name = exchange/feed wired in — full operations (paper, alerts, bots, analysis).</b>{' '}
          <span style={{ color: '#C9D4E3' }}>Faded name = no exchange hooked up, so it does nothing on the platform — no paper trade, no alerts, no bots, no analysis. Tap it and I explain what turns it on. Real-money trading is prepare-only for every asset until you rule a licensed venue and sign yourself; CAN_EXECUTE=false.</span>
        </p>
        <div style={{ display: 'flex', gap: 8, marginTop: 8, overflowX: 'auto', paddingBottom: 4 }} role="group" aria-label="Assets, scroll sideways">
          {shown.map((a) => {
            const wired = feedWired(a.feed);
            const reason = feedAvailability(a.symbol, a.feed).reason;
            return (
              <button key={`${a.cls}:${a.symbol}`} type="button"
                aria-label={`${a.symbol} ${a.cls} ${wired ? 'wired in, working' : 'faded, needs feed or signup'}`}
                style={{
                  ...big, flex: '0 0 auto', textAlign: 'left',
                  outline: asset.symbol === a.symbol && asset.cls === a.cls ? '3px solid #8B5CFF' : 'none',
                  ...availabilityStyle(wired),
                }}
                onClick={() => { if (wired) setAsset(a); setStatus(`${a.symbol} ${a.name} · ${a.cls} · ${reason} ${a.note}`); }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <CircleIcon name={a.name} symbol={a.symbol} selected={asset.symbol === a.symbol && asset.cls === a.cls} />
                  <span>
                    <span style={{ display: 'block', fontWeight: 900 }}>{a.name}</span>
                    <span style={{ display: 'block', fontSize: 13 }}>{a.symbol} · {a.cls} · {wired ? 'wired — full operations' : 'faded OFF — tap why'}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
          {FT_EXPIRIES.map((e) => (
            <button key={e.id} type="button" style={{ ...big, outline: expiry.id === e.id ? '3px solid #FFD166' : 'none' }} onClick={() => setExpiry(e)}>{e.label}</button>
          ))}
          {[1,5,10].map((s) => (
            <button key={s} type="button" style={{ ...big, outline: stake === s ? '3px solid #FFD166' : 'none' }} onClick={() => setStake(s)}>${s} paper</button>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12 }}>
          <button type="button" style={{ ...big, minHeight: 84, fontSize: 28, background: '#06351F', borderColor: '#00FFC8' }} onClick={() => void place('HIGHER')}>▲ HIGHER</button>
          <button type="button" style={{ ...big, minHeight: 84, fontSize: 28, background: '#3A0D16', borderColor: '#FF5C7A' }} onClick={() => void place('LOWER')}>▼ LOWER</button>
        </div>
        <button type="button" style={{ ...big, width: '100%', marginTop: 10 }} onClick={botsRun}>🤖 STAR + TRIBES PAPER PICK (strategy labelled)</button>
        <p role="status" style={{ fontSize: 17 }}>{status}</p>
        <h3>🤖 Bot earn board — PO Trading paper (STAR + Tribes)</h3>
        <p>Caps ${FT_CAPS.maxTradeUsd}/trade · ${FT_CAPS.maxDayUsd}/day · {FT_CAPS.stopPct}% stop · strategies: {FT_STRATEGIES.join(' · ')}. Paper earnings only, never a balance, never guaranteed.</p>
        {FT_BOTS.map((b) => {
          const mine = trades.filter((t) => t.bot === b);
          const pnl = mine.reduce((s, t) => s + (t.pnl ?? 0), 0);
          const settled = mine.filter((t) => t.status === 'WIN' || t.status === 'LOSS').length;
          return <p key={b}>{b} · PO paper trades {mine.length} · settled {settled} · paper P&amp;L {mine.length ? `$${pnl.toFixed(2)}` : 'NO_DATA — no trades yet, never $0 claimed as earnings'}</p>;
        })}
        <p>Ledger: settled {stats.settled} · wins {stats.wins} · losses {stats.losses} ·
          win rate {stats.winRatePct ?? 'NO_DATA'}% · paper P&amp;L {stats.pnl ?? 'NO_DATA'} · voids {stats.voids}</p>
        {trades.slice(0, 12).map((t) => (
          <p key={t.id}>{t.bot} · {t.dir} {t.symbol} ({t.cls}) ${t.stake} · strike {t.strike ?? 'NO_DATA'} ·
            {t.status === 'OPEN' ? ` ⏳ ${Math.max(0, Math.ceil((Date.parse(t.expiresAt) - now) / 1000))}s left` : ` ${t.status} settle ${t.settlePrice ?? 'NO_DATA'} P&L ${t.pnl ?? 'NO_DATA'}`}
            · {t.strategy}</p>
        ))}
        <h3>🧠 Bot learning — learn from mistakes, cut any loss</h3>
        {LEARNING_RULES.map((r) => <p key={r}>• {r}</p>)}
        <h4>Strategy scorecards (paper, settled only)</h4>
        {strategyScorecards(trades).length === 0
          ? <p>NO_DATA — no paper trades yet, no scorecard invented.</p>
          : strategyScorecards(trades).map((s) => (
            <p key={s.strategy} style={s.paused ? { opacity: 0.72, color: '#C9D4E3' } : undefined}>
              {s.paused ? '⏸️' : '●'} {s.strategy} · settled {s.settled} · wins {s.wins} · losses {s.losses} ·
              win rate {s.winRatePct ?? 'NO_DATA'}% · paper P&amp;L ${s.pnl} — {s.verdict}
            </p>))}
        <h4>Lessons registry (plain words)</h4>
        {lessonsFromTrades(trades).map((l, i) => <p key={i}>• {l}</p>)}
        <h3>Legal labels</h3>
        {FT_LEGAL.map((l) => <p key={l.venue}>{l.venue} — {l.label}: {l.note}</p>)}
      </section>

      <section style={card} aria-label="Asset universe A to Z" data-testid="asset-universe">
        <h2>🌍 OUR ASSETS — EVERYTHING A–Z</h2>
        <p>Every asset class in one universe: paper arena + unified watchlist/portfolio · lawful data or NO_DATA · email-only-or-nothing.</p>
        {ASSET_UNIVERSE.map((r) => {
          const wiredCls = r.status === 'LIVE_KEYLESS' || r.status === 'GATEWAY';
          return (
          <p key={r.id} style={wiredCls ? undefined : { opacity: 0.72, color: '#C9D4E3' }}><strong>{wiredCls ? '●' : '◐'} {r.title}</strong> [{r.status}]{wiredCls ? '' : ' faded OFF — no exchange/feed hooked up: no paper, alerts, bots or analysis until wired'} — {r.examples} · data: {r.dataRoute} · charts: {ingredientsFor(r).charts} · paper: {wiredCls ? ingredientsFor(r).paper : 'OFF until wired'} · alerts: {wiredCls ? ingredientsFor(r).alerts : 'OFF'} · bots: {wiredCls ? ingredientsFor(r).bots : 'OFF'} · tax: {ingredientsFor(r).tax} · risk: {r.risk} · learn: {ingredientsFor(r).education} · access: {ingredientsFor(r).accessibility}</p>
          );
        })}
        <h3>🖼️ NFTs</h3>
        <p>{NFT_RULES}</p>
        {NFT_COLLECTIONS.map((n) => (
          <p key={n.name}>{n.name} ({n.chain}) · floor {n.floor} · volume {n.volume} · ⚠️ {n.flags}</p>
        ))}
      </section>
      <section style={card} aria-label="Research workforce" data-testid="research-workforce">
        <h2>🔬 RESEARCH WORKFORCE — BOTS ALWAYS RESEARCHING</h2>
        <p>Flow: {RESEARCH_FLOW.join(' → ')} · WORKERS ACTIVE: fresh heartbeat only, currently NOT_CONNECTED until sweep runs — never invented.</p>
        {RESEARCH_RULES.map((r) => <p key={r}>• {r}</p>)}
        {RESEARCH_DEPARTMENTS.map((d) => (
          <p key={d.id}><strong>{d.title}</strong> [{d.heartbeat}] — {d.assignment} · queue: {d.queue}</p>
        ))}
      </section>
    </>
  );
}
