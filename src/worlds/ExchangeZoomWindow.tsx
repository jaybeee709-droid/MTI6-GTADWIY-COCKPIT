/* ExchangeZoomWindow (W3, owner Dec 25, 2026): click an exchange
 * name on the globe -> this screen zooms up with ALL the exchange
 * info, scrollable sections of ALL my crypto info (each in its own
 * section), and an analysis/data section. A prominent toggle switch
 * flips INFO <-> 📊 DATA & ANALYSIS (graphs view). Graphs + my
 * crypto appear on EVERY exchange window, stock included.
 *
 * Honesty: exchange places are DISCOVERED city-level (one-map.ts).
 * Venue BTC price only from the wired keyless PRICE_SOURCES feed
 * for that venue, labelled LIVE with fetch time, else NO_DATA.
 * Stock market data is NOT_CONNECTED · NO_DATA — never invented;
 * BTC/currency-context graphs still show on stock windows. History
 * via fetchHistory (CoinGecko keyed proxy, then Coinbase candles —
 * real series, source/range labelled, NO_DATA panel on failure).
 * My-crypto sections read the real local loaders synchronously;
 * missing money reads UNKNOWN / NOT_CONNECTED, never $0. Counts and
 * totals show only when recorded. CAN_EXECUTE = false, prepare-only:
 * nothing here trades, signs, or moves money. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { exchangePlaceLabel, type ExchangePlace } from '../one-map';
import { PRICE_SOURCES, fetchHistory, type PriceValue } from '../live-data-prices';
import { barLayout, buildSvgPath, seriesStats } from '../analytics-graphs';
import {
  PAPER_GOAL_USD, PAPER_KEY, PAPER_START_USD,
  parsePaperState, standings, winningTeam,
} from '../paper-standings';
import { parsePaperArena } from '../paper-dex-arena';
import { computedPnl, loadPositions } from '../positions';
import { loadWatchWallet } from '../swap-desk-tokens';
import { loadMiningEarnings, miningAppsSummary } from '../mining-apps';
import { loadOpportunities } from '../earnings-world';

/* Paper DEX Arena storage key — same key PaperDexArenaPanel writes. */
const ARENA_KEY = 'mti6_paper_dex_arena_v1';

export interface ExchangeZoomWindowProps {
  exchange: ExchangePlace;
  onClose: () => void;
  onPin: (exchange: ExchangePlace) => void;
  onFreeRoam: (exchange: ExchangePlace) => void;
}

type View = 'info' | 'data';
/* fetchHistory timeframe ids: '7d'/'30d' are aliases; 90 days is the
 * '3mo' seed (90 * DAY) in timeframe-selector.ts. */
type RangeId = '7d' | '30d' | '3mo';
const RANGES: Array<{ id: RangeId; label: string }> = [
  { id: '7d', label: '7d' },
  { id: '30d', label: '30d' },
  { id: '3mo', label: '90d' },
];

type VenueState =
  | { state: 'not-connected' | 'loading' | 'nodata' }
  | { state: 'live'; value: PriceValue; at: number };
type HistoryObs = Awaited<ReturnType<typeof fetchHistory>>;
type HistoryState =
  | { state: 'loading' }
  | { state: 'ready'; obs: HistoryObs };

const MUTED = 'var(--mti6-muted,#a9bfd6)';
const TEXT = 'var(--mti6-text,#fff)';
const GREEN = '#6EE7B7';
const AMBER = '#FDE68A';
const DOWN = '#FCA5A5';

const usd = (n: number): string =>
  `$${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const signedUsd = (n: number): string => `${n < 0 ? '−' : '+'}${usd(Math.abs(n))}`;
const pct = (n: number): string => `${n >= 0 ? '▲ +' : '▼ −'}${Math.abs(n).toFixed(2)}%`;
const when = (ms: number): string => new Date(ms).toLocaleString();
const day = (ms: number): string => new Date(ms).toLocaleDateString();
const raw = (key: string): string | null => {
  try { return localStorage.getItem(key); } catch { return null; }
};

/* ---------------- small building blocks (inline styles only) ---------------- */

function Section({ title, accent, children }: {
  title: string; accent: string; children: React.ReactNode;
}) {
  return (
    <section style={{
      border: '1px solid rgba(255,255,255,.16)', borderRadius: 16,
      background: 'rgba(0,0,0,.35)', padding: '14px 16px', marginTop: 14,
    }}>
      <h4 style={{
        margin: 0, fontSize: 13, fontWeight: 900, letterSpacing: 2, color: accent,
      }}>{title}</h4>
      <div style={{ marginTop: 8 }}>{children}</div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', gap: 12,
      padding: '5px 0', fontSize: 16, flexWrap: 'wrap',
    }}>
      <span style={{ color: MUTED }}>{label}</span>
      <span style={{ fontWeight: 700, textAlign: 'right' }}>{children}</span>
    </div>
  );
}

function NoData({ children }: { children: React.ReactNode }) {
  return (
    <p style={{
      margin: '6px 0', fontSize: 16, lineHeight: 1.45, color: AMBER,
      border: '1px dashed rgba(253,230,138,.45)', borderRadius: 12, padding: '10px 12px',
    }}>{children}</p>
  );
}

function Caption({ children }: { children: React.ReactNode }) {
  return <p style={{ margin: '6px 0 0', fontSize: 13, lineHeight: 1.45, color: MUTED }}>{children}</p>;
}

/** Real-series sparkline via analytics-graphs (gaps break the line,
 *  never bridged; stats computed from the series itself). */
function Sparkline({ points, accent, height }: {
  points: Array<{ t: number; p: number }>; accent: string; height: number;
}) {
  const W = 640;
  const pts = points.map((pt) => ({ t: pt.t, v: pt.p }));
  const d = buildSvgPath(pts, { width: W, height, padding: 8 });
  const stats = seriesStats(pts);
  if (!d || stats.min === null || stats.max === null) {
    return <NoData>NO_DATA — series has no drawable points. Nothing invented.</NoData>;
  }
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${height}`} width="100%" height={height}
        role="img" aria-label={`BTC price line, ${stats.count} points`}
        style={{ display: 'block', background: 'rgba(0,0,0,.3)', borderRadius: 12 }}>
        <path d={d} fill="none" stroke={accent} strokeWidth={2.5}
          strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <div style={{
        display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap',
        gap: 8, fontSize: 14, marginTop: 6, color: MUTED,
      }}>
        <span>Low <b style={{ color: TEXT }}>{usd(stats.min)}</b></span>
        <span>High <b style={{ color: TEXT }}>{usd(stats.max)}</b></span>
        {stats.changePct !== null && (
          <span style={{ color: stats.changePct >= 0 ? GREEN : DOWN }}>
            <b>{pct(stats.changePct)}</b> over range
          </span>
        )}
        <span>{stats.count} points</span>
      </div>
    </div>
  );
}

/* ------------------------------ main window ------------------------------ */

export default function ExchangeZoomWindow({
  exchange, onClose, onPin, onFreeRoam,
}: ExchangeZoomWindowProps) {
  const [view, setView] = useState<View>('info');
  const [range, setRange] = useState<RangeId>('7d');
  const [venue, setVenue] = useState<VenueState>({ state: 'loading' });
  const [breadth, setBreadth] = useState<Record<string, VenueState>>({});
  const [history, setHistory] = useState<Partial<Record<RangeId, HistoryState>>>({});
  const historyAsked = useRef<Set<RangeId>>(new Set());
  const breadthAsked = useRef(false);

  const isCrypto = exchange.kind === 'crypto';
  const accent = isCrypto ? '#00CFFF' : '#F5C542';
  const accentSoft = isCrypto ? '#7DF9FF' : AMBER;
  const feedFn = exchange.priceSource ? PRICE_SOURCES[exchange.priceSource] : undefined;

  /* Venue BTC price — this venue's own keyless feed only. */
  useEffect(() => {
    let alive = true;
    if (!feedFn) { setVenue({ state: 'not-connected' }); return; }
    setVenue({ state: 'loading' });
    feedFn('BTC')
      .then((value) => {
        if (!alive) return;
        setVenue(value && Number.isFinite(value.price)
          ? { state: 'live', value, at: Date.now() }
          : { state: 'nodata' });
      })
      .catch(() => { if (alive) setVenue({ state: 'nodata' }); });
    return () => { alive = false; };
    // feedFn identity follows exchange.priceSource
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exchange.id, exchange.priceSource]);

  /* BTC history for the selected range (cached per range this open). */
  useEffect(() => {
    if (historyAsked.current.has(range)) return;
    historyAsked.current.add(range);
    setHistory((h) => ({ ...h, [range]: { state: 'loading' } }));
    fetchHistory('BTC', range)
      .then((obs) => setHistory((h) => ({ ...h, [range]: { state: 'ready', obs } })))
      .catch(() => setHistory((h) => ({
        ...h,
        [range]: {
          state: 'ready',
          obs: {
            value: null, status: 'NO_DATA', source: null, fetchedAt: null,
            chain: ['CoinGecko', 'Coinbase'],
            note: 'History fetch failed — NO_DATA, not zero.',
          } as HistoryObs,
        },
      })));
  }, [range]);

  /* Breadth (ETH/SOL on the same venue feed) — fetched lazily the
   * first time the 📊 view opens, to stay lean. */
  useEffect(() => {
    if (view !== 'data' || breadthAsked.current || !feedFn) return;
    breadthAsked.current = true;
    for (const sym of ['ETH', 'SOL']) {
      setBreadth((b) => ({ ...b, [sym]: { state: 'loading' } }));
      feedFn(sym)
        .then((value) => setBreadth((b) => ({
          ...b,
          [sym]: value && Number.isFinite(value.price)
            ? { state: 'live', value, at: Date.now() }
            : { state: 'nodata' },
        })))
        .catch(() => setBreadth((b) => ({ ...b, [sym]: { state: 'nodata' } })));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, exchange.id]);

  /* Escape closes. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  /* ALL my crypto — real local loaders, read once per window open. */
  const mine = useMemo(() => {
    const paperRaw = raw(PAPER_KEY);
    const paper = parsePaperState(paperRaw);
    const arenaRaw = raw(ARENA_KEY);
    const arena = parsePaperArena(arenaRaw);
    const positions = loadPositions();
    const watch = loadWatchWallet();
    const mining = loadMiningEarnings();
    const opportunities = loadOpportunities();
    return {
      paper, paperRecorded: paperRaw !== null,
      arena, arenaRecorded: arenaRaw !== null,
      positions, watch, mining,
      miningSummary: miningAppsSummary(mining),
      opportunities,
      readAt: Date.now(),
    };
    // Re-read when a different exchange window opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exchange.id]);

  const paperRows = standings(mine.paper);
  const paperWinner = winningTeam(mine.paper);
  const paperWithPnl = paperRows.filter((b) => b.paperPnlUsd !== null);
  const arenaOpen = mine.arena.bots.reduce((n, b) => n + b.positions.length, 0);
  const arenaCash = mine.arena.bots.reduce((n, b) => n + b.cashUsd, 0);
  const openPositions = mine.positions.filter((p) => p.status === 'OPEN');

  const hist = history[range];
  const histObs = hist?.state === 'ready' ? hist.obs : null;
  const histPoints = histObs?.value?.points ?? null;
  const rangeLabel = RANGES.find((r) => r.id === range)?.label ?? range;

  const historyBlock = (height: number) => {
    if (!hist || hist.state === 'loading') {
      return <p style={{ fontSize: 17, margin: '6px 0' }}>Loading BTC {rangeLabel} history…</p>;
    }
    if (!histPoints || histPoints.length < 2 || !histObs) {
      return (
        <NoData>
          BTC {rangeLabel} history NO_DATA — {histObs?.note ?? 'no source answered.'}{' '}
          Chain tried: {(histObs?.chain ?? ['CoinGecko', 'Coinbase']).join(' → ')}.
          No chart is drawn from made-up data.
        </NoData>
      );
    }
    return (
      <div>
        <Sparkline points={histPoints} accent={accentSoft} height={height} />
        <Caption>
          BTC/USD · {rangeLabel} range ({day(histPoints[0].t)} – {day(histPoints[histPoints.length - 1].t)})
          {' '}· source {histObs.source ?? 'UNKNOWN'} · {histObs.status}
          {histObs.fetchedAt ? ` · fetched ${when(histObs.fetchedAt)}` : ''}
          {histObs.note ? ` · ${histObs.note}` : ''}
        </Caption>
      </div>
    );
  };

  const venueBlock = () => {
    if (!isCrypto || !exchange.priceSource) {
      return (
        <NoData>
          Stock market data NOT_CONNECTED · NO_DATA — no stock feed is wired,
          so no index or share price is shown. Never invented. BTC context
          graphs below still apply on this window.
        </NoData>
      );
    }
    if (venue.state === 'loading') {
      return <p style={{ fontSize: 17, margin: '6px 0' }}>Loading BTC from {exchange.priceSource}…</p>;
    }
    if (venue.state !== 'live') {
      return (
        <NoData>
          BTC price NO_DATA — the {exchange.priceSource} keyless feed did not
          answer. Nothing invented, never shown as $0.
        </NoData>
      );
    }
    return (
      <div>
        <p style={{ fontSize: 30, fontWeight: 900, margin: '4px 0' }}>
          BTC {usd(venue.value.price)}
          {venue.value.change24h !== null && (
            <span style={{ fontSize: 19, color: venue.value.change24h >= 0 ? GREEN : DOWN }}>
              {' '}{pct(venue.value.change24h)} 24h
            </span>
          )}
        </p>
        <Caption>
          <span style={{ color: GREEN, fontWeight: 900 }}>● LIVE</span> —{' '}
          {exchange.priceSource} keyless public feed · fetched {when(venue.at)}
          {venue.value.change24h === null ? ' · 24h change not reported by this feed (UNKNOWN)' : ''}
        </Caption>
      </div>
    );
  };

  /* My-crypto sections — shared by INFO (full) and 📊 (mini bars). */
  const myCryptoSections = () => (
    <>
      <Section title="🏁 MY CRYPTO — PAPER RACE (12 TEAMS, PAPER ONLY)" accent={accentSoft}>
        <Row label="Race">{usd(PAPER_START_USD)} → {usd(PAPER_GOAL_USD)} · referee STAR</Row>
        <Row label="Leader">
          {paperWinner === 'NO_WINNER_YET' ? 'NO_WINNER_YET (no recorded P&L)' : paperWinner}
        </Row>
        {paperRows.map((b) => (
          <Row key={b.name} label={b.name}>
            {b.paperPnlUsd === null
              ? <span style={{ color: AMBER }}>P&L NO_DATA</span>
              : <span style={{ color: b.paperPnlUsd >= 0 ? GREEN : DOWN }}>{signedUsd(b.paperPnlUsd)} paper</span>}
            {' · '}{b.distinct}/60 researched · {b.records} records
          </Row>
        ))}
        <Caption>
          Source: this device, {PAPER_KEY}
          {mine.paperRecorded ? '' : ' — nothing recorded yet, roster defaults shown'}.
          Paper money only; missing P&L is NO_DATA, never $0.
        </Caption>
      </Section>

      <Section title="⚔️ MY CRYPTO — PAPER DEX ARENA (PAPER ONLY)" accent={accentSoft}>
        {!mine.arenaRecorded ? (
          <NoData>
            Paper DEX Arena not started on this device — UNKNOWN. No paper
            balance is claimed until a season is recorded.
          </NoData>
        ) : (
          <>
            <Row label="Bots">{mine.arena.bots.length} (STAR + Tribes + workers)</Row>
            <Row label="Paper trades recorded">{mine.arena.trades.length}</Row>
            <Row label="Open paper positions">{arenaOpen}</Row>
            <Row label="Paper cash (ledger, not equity)">{usd(arenaCash)}</Row>
            <Caption>
              Source: this device, {ARENA_KEY}. Equity/P&L need fresh price
              marks and are not claimed here — UNKNOWN in this window.
            </Caption>
          </>
        )}
      </Section>

      <Section title="💼 MY CRYPTO — HOLDINGS / POSITIONS" accent={accentSoft}>
        {mine.positions.length === 0 ? (
          <NoData>
            No position records on this device — holdings value UNKNOWN,
            never $0. Records you add in Positions &amp; Assets appear here.
          </NoData>
        ) : (
          <>
            <Row label="Records">{mine.positions.length} ({openPositions.length} OPEN)</Row>
            {mine.positions.slice(0, 8).map((p) => {
              const pnl = computedPnl(p);
              return (
                <Row key={p.positionId} label={`${p.assetIds.join(', ')} · ${p.type} · ${p.status}`}>
                  {p.currentValue
                    ? `${p.currentValue.value.toLocaleString()} ${p.currentValue.currency}`
                    : <span style={{ color: AMBER }}>value UNKNOWN</span>}
                  {' · P/L '}
                  {pnl
                    ? `${pnl.value >= 0 ? '+' : '−'}${Math.abs(pnl.value).toLocaleString()} ${pnl.currency}`
                    : <span style={{ color: AMBER }}>UNKNOWN</span>}
                </Row>
              );
            })}
            {mine.positions.length > 8 && (
              <Caption>…and {mine.positions.length - 8} more records (see Positions &amp; Assets).</Caption>
            )}
            <Caption>
              Source: owner records on this device, UNVERIFIED. P/L computed
              only from sourced cost + value in one currency, else UNKNOWN.
            </Caption>
          </>
        )}
      </Section>

      <Section title="👛 MY CRYPTO — WATCH WALLET (READ-ONLY)" accent={accentSoft}>
        {mine.watch === null ? (
          <NoData>
            Watch wallet NOT_CONNECTED — no public address saved on this
            device. Balances UNKNOWN, never $0.
          </NoData>
        ) : (
          <>
            <Row label="Watching">
              {mine.watch.address.slice(0, 6)}…{mine.watch.address.slice(-4)}
            </Row>
            <Row label="Added">{when(mine.watch.addedAt)}</Row>
            <Caption>
              Public address only — never a key or seed. Balances are read in
              the Swap Desk, not fetched in this window, so no balance is
              claimed here.
            </Caption>
          </>
        )}
      </Section>

      <Section title="⛏️ MY CRYPTO — MINING EARNINGS" accent={accentSoft}>
        <p style={{ fontSize: 16, margin: '4px 0', lineHeight: 1.45 }}>
          {mine.miningSummary.display}
        </p>
        {mine.mining.length === 0 ? (
          <NoData>Recorded mining earnings UNKNOWN — none recorded yet, never $0.</NoData>
        ) : (
          mine.miningSummary.recordedByUnit.map((u) => (
            <Row key={u.unit} label={`Recorded total (${u.unit})`}>
              {u.total.toLocaleString()} {u.unit}
            </Row>
          ))
        )}
        <Caption>
          Source: owner-recorded evidence on this device ({mine.mining.length}{' '}
          {mine.mining.length === 1 ? 'entry' : 'entries'}). Apps are DISCOVERED,
          none VERIFIED, until payout evidence is recorded.
        </Caption>
      </Section>

      <Section title="💰 MY CRYPTO — EARNINGS OPPORTUNITIES" accent={accentSoft}>
        {mine.opportunities.length === 0 ? (
          <NoData>
            No earning opportunities recorded on this device — NO_DATA.
            Earnings UNKNOWN, never $0.
          </NoData>
        ) : (
          <>
            <Row label="Recorded opportunities">{mine.opportunities.length}</Row>
            <Row label="Categories">
              {new Set(mine.opportunities.map((o) => o.category)).size}
            </Row>
            {mine.opportunities.slice(0, 5).map((o) => (
              <Row key={o.id} label={o.title}>
                {o.category} · {o.source}
              </Row>
            ))}
            <Caption>
              Source: owner records on this device, UNVERIFIED. These records
              carry no dollar amounts, so no earnings total is claimed.
            </Caption>
          </>
        )}
      </Section>
    </>
  );

  /* 📊 mini bars: paper-race P&L (null = no bar, slot preserved). */
  const paperBars = () => {
    if (paperWithPnl.length === 0) {
      return (
        <NoData>
          Paper Race P&L bars NO_DATA — no team has a recorded paper P&L yet,
          so no bars are drawn. UNKNOWN is never drawn as zero.
        </NoData>
      );
    }
    const W = 640; const H = 180;
    const bars = barLayout(
      paperRows.map((b, i) => ({ t: i, v: b.paperPnlUsd })),
      { width: W, height: H, padding: 10 },
    );
    return (
      <div>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} role="img"
          aria-label="Paper Race P and L bars by team"
          style={{ display: 'block', background: 'rgba(0,0,0,.3)', borderRadius: 12 }}>
          {bars.map((bar) => (
            <rect key={bar.index} x={bar.x} y={bar.y} width={bar.width}
              height={Math.max(2, bar.height)} rx={3}
              fill={bar.v >= 0 ? GREEN : DOWN} />
          ))}
        </svg>
        {paperRows.filter((b) => b.paperPnlUsd !== null).map((b) => (
          <Row key={b.name} label={b.name}>
            <span style={{ color: (b.paperPnlUsd ?? 0) >= 0 ? GREEN : DOWN }}>
              {signedUsd(b.paperPnlUsd as number)} paper
            </span>
          </Row>
        ))}
        <Caption>
          Source: this device, {PAPER_KEY}. Teams with NO_DATA P&L keep an
          empty slot — no bar, not a zero bar. Paper money only.
        </Caption>
      </div>
    );
  };

  /* 📊 market breadth: venue BTC/ETH/SOL 24h bars + currencies note. */
  const breadthBlock = () => {
    if (!isCrypto || !exchange.priceSource) {
      return (
        <div>
          <NoData>
            Venue breadth NOT_CONNECTED on a stock window — no stock feed is
            wired. BTC history above is the crypto context graph.
          </NoData>
          <Caption>
            Crypto vs currencies: no FX/currency feed is wired in MTI6 yet
            (NOT_CONNECTED), so no currency rates are shown anywhere here.
          </Caption>
        </div>
      );
    }
    const rows: Array<{ sym: string; st: VenueState }> = [
      { sym: 'BTC', st: venue },
      { sym: 'ETH', st: breadth.ETH ?? { state: 'loading' } },
      { sym: 'SOL', st: breadth.SOL ?? { state: 'loading' } },
    ];
    const maxAbs = Math.max(
      0.01,
      ...rows.map((r) => (r.st.state === 'live' && r.st.value.change24h !== null
        ? Math.abs(r.st.value.change24h) : 0)),
    );
    return (
      <div>
        {rows.map(({ sym, st }) => (
          <div key={sym} style={{ margin: '8px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16 }}>
              <b>{sym}</b>
              {st.state === 'live' ? (
                <span>
                  {usd(st.value.price)}{' '}
                  {st.value.change24h !== null
                    ? <span style={{ color: st.value.change24h >= 0 ? GREEN : DOWN }}>{pct(st.value.change24h)} 24h</span>
                    : <span style={{ color: AMBER }}>24h UNKNOWN</span>}
                </span>
              ) : st.state === 'loading' ? (
                <span style={{ color: MUTED }}>loading…</span>
              ) : (
                <span style={{ color: AMBER }}>NO_DATA</span>
              )}
            </div>
            {st.state === 'live' && st.value.change24h !== null && (
              <div style={{
                height: 12, borderRadius: 6, marginTop: 4,
                background: 'rgba(255,255,255,.08)', position: 'relative',
              }}>
                <div style={{
                  position: 'absolute', top: 0, bottom: 0, borderRadius: 6,
                  left: st.value.change24h >= 0 ? '50%' : `${50 - (Math.abs(st.value.change24h) / maxAbs) * 50}%`,
                  width: `${(Math.abs(st.value.change24h) / maxAbs) * 50}%`,
                  background: st.value.change24h >= 0 ? GREEN : DOWN,
                }} />
              </div>
            )}
          </div>
        ))}
        <Caption>
          Source: {exchange.priceSource} keyless public feed
          {venue.state === 'live' ? `, BTC fetched ${when(venue.at)}` : ''}.
          Bars are 24h change, scaled to the biggest mover of the three.
        </Caption>
        <Caption>
          Crypto vs currencies: no FX/currency feed is wired in MTI6 yet
          (NOT_CONNECTED) — currency rates are not shown or invented here.
          When a currency feed is connected, it joins this section.
        </Caption>
      </div>
    );
  };

  const bigBtn = (bg: string, border: string): React.CSSProperties => ({
    minHeight: 64, padding: '12px 20px', borderRadius: 14, cursor: 'pointer',
    border: `2px solid ${border}`, background: bg, color: TEXT,
    fontSize: 18, fontWeight: 900, flex: '1 1 150px',
  });

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 95, display: 'flex',
        alignItems: 'center', justifyContent: 'center', padding: 12,
        background: 'rgba(0,0,0,.72)',
      }}
      onClick={onClose}>
      <style>{`
        @keyframes exz-zoomup{from{opacity:0;transform:scale(.7) translateY(30px)}to{opacity:1;transform:scale(1) translateY(0)}}
        .exz-zoomup{animation:exz-zoomup .28s ease-out}
        html[data-eye-comfort] .exz-zoomup{animation:none}
        @media (prefers-reduced-motion:reduce){.exz-zoomup{animation:none}}
      `}</style>
      <div
        className="exz-zoomup"
        role="dialog" aria-modal="true" aria-label={`${exchange.name} information`}
        style={{
          width: '100%', maxWidth: '42rem', maxHeight: '92vh', overflowY: 'auto',
          borderRadius: 20, border: `2px solid ${accent}`,
          background: 'linear-gradient(160deg,#06203f,#020d1c)', color: TEXT,
          padding: '0 18px 20px', boxSizing: 'border-box',
        }}
        onClick={(e) => e.stopPropagation()}>

        {/* Sticky header: name + huge close + INFO/📊 toggle switch */}
        <div style={{
          position: 'sticky', top: 0, zIndex: 2, paddingTop: 16, paddingBottom: 10,
          background: 'linear-gradient(160deg,#06203f,#04182e)',
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{
                margin: 0, fontSize: 12, fontWeight: 900, letterSpacing: 2, color: accentSoft,
              }}>
                {isCrypto ? '🪙 CRYPTO EXCHANGE' : '📈 STOCK EXCHANGE'} · DISCOVERED (city-level)
              </p>
              <h3 style={{ margin: '4px 0 0', fontSize: 30, fontWeight: 900, lineHeight: 1.15 }}>
                {exchange.name}
              </h3>
              <p style={{ margin: '4px 0 0', fontSize: 17 }}>
                📍 {exchangePlaceLabel(exchange)}
              </p>
            </div>
            <button type="button" onClick={onClose} aria-label="Close exchange window"
              style={{
                minWidth: 64, minHeight: 64, borderRadius: 16, cursor: 'pointer',
                border: '2px solid rgba(255,255,255,.45)', background: 'rgba(0,0,0,.45)',
                color: TEXT, fontSize: 26, fontWeight: 900, flexShrink: 0,
              }}>✕</button>
          </div>

          {/* Prominent toggle switch: INFO <-> 📊 DATA & ANALYSIS */}
          <div role="tablist" aria-label="Exchange window view"
            style={{
              display: 'flex', marginTop: 14, borderRadius: 999, padding: 5,
              border: `2px solid ${accent}`, background: 'rgba(0,0,0,.5)',
            }}>
            {([
              { id: 'info' as View, label: 'ℹ️ INFO' },
              { id: 'data' as View, label: '📊 DATA & ANALYSIS' },
            ]).map((t) => (
              <button key={t.id} type="button" role="tab"
                aria-selected={view === t.id}
                onClick={() => setView(t.id)}
                style={{
                  flex: 1, minHeight: 60, borderRadius: 999, cursor: 'pointer',
                  border: 'none', fontSize: 17, fontWeight: 900,
                  background: view === t.id ? accent : 'transparent',
                  color: view === t.id ? '#02101f' : TEXT,
                  transition: 'background .18s ease, color .18s ease',
                }}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {view === 'info' ? (
          <>
            <Section title="🏛️ EXCHANGE INFO" accent={accentSoft}>
              <Row label="Name">{exchange.name}</Row>
              <Row label="Kind">{isCrypto ? 'Crypto exchange' : 'Stock exchange'}</Row>
              <Row label="Town">{exchange.town}</Row>
              <Row label="State / region">{exchange.state}</Row>
              <Row label="Country">{exchange.country}</Row>
              <Row label="Coordinates">
                {exchange.lat.toFixed(2)}°, {exchange.lon.toFixed(2)}°
              </Row>
              <Row label="Status">
                <span style={{ color: AMBER }}>DISCOVERED · city-level</span>
              </Row>
              <Row label="Price feed">
                {exchange.priceSource
                  ? `${exchange.priceSource} keyless public feed`
                  : <span style={{ color: AMBER }}>NOT_CONNECTED</span>}
              </Row>
              <Caption>
                City-level public HQ/listing location, authored Dec 25, 2026 —
                DISCOVERED, not VERIFIED, not a street address.
              </Caption>
            </Section>

            <Section title="📡 MARKET — LIVE" accent={accentSoft}>
              {venueBlock()}
            </Section>

            <Section title="📊 ANALYSIS PREVIEW — BTC HISTORY" accent={accentSoft}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                {RANGES.map((r) => (
                  <button key={r.id} type="button" onClick={() => setRange(r.id)}
                    aria-pressed={range === r.id}
                    style={{
                      flex: 1, minHeight: 52, borderRadius: 12, cursor: 'pointer',
                      border: `2px solid ${range === r.id ? accent : 'rgba(255,255,255,.3)'}`,
                      background: range === r.id ? 'rgba(0,207,255,.18)' : 'rgba(0,0,0,.35)',
                      color: TEXT, fontSize: 17, fontWeight: 900,
                    }}>{r.label}</button>
                ))}
              </div>
              {historyBlock(150)}
              <Caption>
                Flip the switch at the top to 📊 DATA &amp; ANALYSIS for the full
                graphs view. History is real fetched data or an honest NO_DATA
                panel — never invented.
              </Caption>
            </Section>

            {myCryptoSections()}
          </>
        ) : (
          <>
            <Section title={`📊 BTC HISTORY — ${rangeLabel} GRAPH`} accent={accentSoft}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                {RANGES.map((r) => (
                  <button key={r.id} type="button" onClick={() => setRange(r.id)}
                    aria-pressed={range === r.id}
                    style={{
                      flex: 1, minHeight: 56, borderRadius: 12, cursor: 'pointer',
                      border: `2px solid ${range === r.id ? accent : 'rgba(255,255,255,.3)'}`,
                      background: range === r.id ? 'rgba(0,207,255,.18)' : 'rgba(0,0,0,.35)',
                      color: TEXT, fontSize: 18, fontWeight: 900,
                    }}>{r.label}</button>
                ))}
              </div>
              {historyBlock(220)}
              {histPoints && histPoints.length >= 2 && (() => {
                const stats = seriesStats(histPoints.map((p) => ({ t: p.t, v: p.p })));
                return (
                  <>
                    <Row label="First point">
                      {stats.first ? `${usd(stats.first.v)} · ${day(stats.first.t)}` : 'UNKNOWN'}
                    </Row>
                    <Row label="Latest point">
                      {stats.latest ? `${usd(stats.latest.v)} · ${day(stats.latest.t)}` : 'UNKNOWN'}
                    </Row>
                    <Row label="Mean of series">
                      {stats.mean !== null ? usd(stats.mean) : 'UNKNOWN'}
                    </Row>
                  </>
                );
              })()}
            </Section>

            <Section title="🏦 VENUE PRICE vs HISTORY" accent={accentSoft}>
              {venueBlock()}
              {venue.state === 'live' && histPoints && histPoints.length >= 2 ? (() => {
                const last = histPoints[histPoints.length - 1].p;
                const diff = venue.value.price - last;
                return (
                  <Row label={`Venue vs ${rangeLabel} history latest (${usd(last)})`}>
                    <span style={{ color: diff >= 0 ? GREEN : DOWN }}>
                      {signedUsd(diff)} ({pct((diff / last) * 100).replace('▲ ', '').replace('▼ ', '')})
                    </span>
                  </Row>
                );
              })() : (
                <Caption>
                  Venue-vs-history difference needs both a live venue price and
                  a history series — otherwise UNKNOWN, not zero.
                </Caption>
              )}
              <Caption>
                Derived on this screen from the two sourced numbers above;
                sources and fetch times are labelled with each.
              </Caption>
            </Section>

            {!isCrypto && (
              <Section title="📈 STOCK GRAPH" accent={accentSoft}>
                <NoData>
                  Stock chart NOT_CONNECTED · NO_DATA — no stock feed is wired,
                  so no stock line is drawn. The BTC and breadth-context graphs
                  on this window are real fetched data.
                </NoData>
              </Section>
            )}

            <Section title="🌐 MARKET BREADTH — CRYPTO vs CURRENCIES" accent={accentSoft}>
              {breadthBlock()}
            </Section>

            <Section title="🏁 MY CRYPTO — PAPER RACE P&L BARS" accent={accentSoft}>
              {paperBars()}
            </Section>

            <Section title="🪙 MY CRYPTO — AT A GLANCE" accent={accentSoft}>
              <Row label="Paper DEX Arena">
                {mine.arenaRecorded
                  ? `${mine.arena.trades.length} paper trades · ${arenaOpen} open`
                  : <span style={{ color: AMBER }}>not started · UNKNOWN</span>}
              </Row>
              <Row label="Holdings records">
                {mine.positions.length > 0
                  ? `${mine.positions.length} (${openPositions.length} OPEN)`
                  : <span style={{ color: AMBER }}>none recorded · value UNKNOWN</span>}
              </Row>
              <Row label="Watch wallet">
                {mine.watch
                  ? `${mine.watch.address.slice(0, 6)}…${mine.watch.address.slice(-4)}`
                  : <span style={{ color: AMBER }}>NOT_CONNECTED</span>}
              </Row>
              <Row label="Mining recorded">
                {mine.mining.length > 0
                  ? mine.miningSummary.recordedByUnit
                    .map((u) => `${u.total.toLocaleString()} ${u.unit}`).join(' · ')
                  : <span style={{ color: AMBER }}>UNKNOWN</span>}
              </Row>
              <Row label="Earning opportunities">
                {mine.opportunities.length > 0
                  ? `${mine.opportunities.length} recorded`
                  : <span style={{ color: AMBER }}>NO_DATA</span>}
              </Row>
              <Caption>
                Source: this device&apos;s records, read {when(mine.readAt)}. Full
                sections are on the ℹ️ INFO side of the switch. Missing money
                reads UNKNOWN / NOT_CONNECTED, never $0.
              </Caption>
            </Section>
          </>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
          <button type="button" style={bigBtn('rgba(245,197,66,.16)', '#F5C542')}
            onClick={() => onPin(exchange)}>
            📍 PIN HERE
          </button>
          <button type="button" style={bigBtn('rgba(0,207,255,.18)', '#00CFFF')}
            onClick={() => onFreeRoam(exchange)}>
            🎮 FREE ROAM HERE
          </button>
          <button type="button" style={bigBtn('rgba(0,0,0,.45)', 'rgba(255,255,255,.45)')}
            onClick={onClose}>
            ✕ CLOSE
          </button>
        </div>
        <Caption>
          Prepare-only — CAN_EXECUTE = false. Nothing in this window trades,
          signs, or moves money; you approve and sign everything yourself.
          UNKNOWN is never shown as zero.
        </Caption>
      </div>
    </div>
  );
}
