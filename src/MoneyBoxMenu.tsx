/* Top dollar box + Capital Intelligence Command Center
 * (owner direction 2026-12-12). Sections A REAL MONEY,
 * B PAPER CAPITAL, C CURRENCY INFO, D HOW IT EARNS,
 * E STRATEGY, F RISK, G COMPARISON, H BOT COVERAGE,
 * I WORLD GLOBE · J RISK COMMAND (36 FAMILIES) — kept
 * separate. Every asset carries Currency info / How it earns /
 * Strategy / Risk & Loss. No exchange rate, balance or APY is
 * invented: FX is the Frankfurter ECB daily reference via the
 * gateway (unsupported fiat reads NO_DATA), balances follow the truth
 * hierarchy, paper is amber PAPER and cannot prepare/sign. */
import React, { useEffect, useRef, useState } from 'react';
import { coinAvailability } from './asset-availability';
import { BookOpen, TrendingUp, ShieldAlert, Compass } from 'lucide-react';
import { DISPLAY_CURRENCIES } from './currencies';
import { CAPITAL_ASSETS, CAPITAL_BOT_COVERAGE, CAPITAL_COMPARISON, FX_SUPPORTED, capitalAssetOf, capitalIntelligenceOf, type CapitalAsset } from './capital-hub';
import { loadFxReference, formatFxRate, type FxReference } from './fx-rates';
import { fetchJupiterQuote, formatBaseUnits, SOL_MINT, USDC_MINT, USDC_DECIMALS, type JupiterQuote } from './jupiter-quote';
import { fetchSolanaNetworkStatus, type SolanaNetworkStatus } from './helius-solana';
import { MTI6_AMOUNT } from './tokens';
import { loadWatchWallet } from './swap-desk';
import { loadAngelStore } from './angel-security';
import { RISK_FAMILIES, botOwnership, commanderSummaryOf, concentrationOf, confirmedAlerts, dataQualityOf, dependencyMapOf, failurePathsOf, riskDimensionsOf } from './risk-command';
import {
  PAPER_QUICK_ASSETS,
  formatPaperAmount,
  loadMoneyBox,
  normalizePaperAmount,
  normalizePaperAsset,
  saveMoneyBox,
  balanceTruth,
  BALANCE_TRUTH_LABEL,
  type MoneyBoxSelection,
} from './money-box';

const micro = 'font-mono text-[10px] tracking-widest';
type DetailMode = 'info' | 'earns' | 'strategy' | 'risk' | 'riskcmd' | 'compare' | 'bots' | 'globe';

export function MoneyBoxMenu({
  pinnedCurrency,
  setPinnedCurrency,
  setAccountsOpen,
}: {
  pinnedCurrency: string;
  setPinnedCurrency: (code: string) => void;
  setAccountsOpen: (open: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState<MoneyBoxSelection>(() => loadMoneyBox());
  const [assetInput, setAssetInput] = useState(sel.paperAsset);
  const [amountInput, setAmountInput] = useState(String(sel.paperAmount));
  const [msg, setMsg] = useState<string | null>(null);
  const [detail, setDetail] = useState<{ mode: DetailMode; code: string } | null>(null);
  const [query, setQuery] = useState('');
  const [botsOpen, setBotsOpen] = useState(false);
  const [watchAddress, setWatchAddress] = useState<string | null>(
    () => loadWatchWallet()?.address ?? null,
  );
  const [fx, setFx] = useState<FxReference | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  // Esc closes the money box and returns focus to the dollar box.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); triggerRef.current?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (!open || fx) return;
    let alive = true;
    const fiat = CAPITAL_ASSETS.filter((a) => a.kind === 'fiat').map((a) => a.code);
    loadFxReference(fiat).then((data) => { if (alive) setFx(data); });
    return () => { alive = false; };
  }, [open, fx]);

  /* Jupiter keyless quote, SOL detail only: 1 SOL -> USDC,
   * quote-only observation, never a trade. Fetched when the
   * SOL info detail opens; failure reads DATA UNAVAILABLE. */
  const [jup, setJup] = useState<JupiterQuote | null>(null);
  useEffect(() => {
    if (!open || detail?.code !== 'SOL' || detail.mode !== 'info') return;
    let alive = true;
    setJup(null);
    fetchJupiterQuote({ inputMint: SOL_MINT, outputMint: USDC_MINT, amount: '1000000000' })
      .then((q) => { if (alive) setJup(q); });
    return () => { alive = false; };
  }, [open, detail]);

  /* Helius read-only Solana network status, SOL detail only:
   * slot/health/epoch observation via the gateway (key stays
   * in Netlify server env). Unmeasured fields read UNKNOWN —
   * never a guessed "ok". */
  const [solNet, setSolNet] = useState<SolanaNetworkStatus | null>(null);
  useEffect(() => {
    if (!open || detail?.code !== 'SOL' || detail.mode !== 'info') return;
    let alive = true;
    setSolNet(null);
    fetchSolanaNetworkStatus().then((n) => { if (alive) setSolNet(n); });
    return () => { alive = false; };
  }, [open, detail]);

  const solNetLine = (): string => {
    if (!solNet) return 'DATA UNAVAILABLE — reading Solana network via Helius…';
    if (solNet.state !== 'KNOWN' || solNet.slot === null) return 'DATA UNAVAILABLE (Helius read failed; nothing invented)';
    const health = solNet.health ?? 'UNKNOWN';
    const epoch = solNet.epoch !== null ? ` · epoch ${solNet.epoch}` : '';
    return `slot ${solNet.slot} · health ${health}${epoch} · Helius read-only observation`;
  };

  const jupLine = (): string => {
    if (!jup) return 'DATA UNAVAILABLE — reading Jupiter quote…';
    if (jup.state !== 'QUOTE' || !jup.outAmount) return jup.state === 'NO_DATA' ? 'NO DATA (no Jupiter route)' : 'DATA UNAVAILABLE';
    const min = jup.otherAmountThreshold ? ` · min after slippage ${formatBaseUnits(jup.otherAmountThreshold, USDC_DECIMALS)} USDC` : '';
    return `1 SOL ≈ ${formatBaseUnits(jup.outAmount, USDC_DECIMALS)} USDC${min} · Jupiter keyless quote only, not a trade`;
  };

  const fxLine = (code: string): string => {
    if (!FX_SUPPORTED.includes(code)) return 'NO DATA (outside ECB reference set)';
    if (code === 'USD') return 'settlement currency';
    if (!fx) return 'DATA UNAVAILABLE — reading reference rate…';
    if (fx.state !== 'REFERENCE' || typeof fx.rates[code] !== 'number') return 'DATA UNAVAILABLE';
    return `1 USD = ${formatFxRate(fx.rates[code])} ${code} · ECB reference ${fx.date ?? 'date unknown'} · Frankfurter`;
  };

  const apply = (next: MoneyBoxSelection) => setSel(saveMoneyBox(next));
  const realCode = sel.realAsset || pinnedCurrency;
  const realAsset = capitalAssetOf(realCode);

  const selectReal = (code: string) => {
    /* Display pin only moves for catalogue display currencies;
     * the hub selection itself accepts every world asset. */
    if (DISPLAY_CURRENCIES.some((c) => c.code === code)) setPinnedCurrency(code);
    apply({ ...sel, source: 'REAL', realAsset: code });
    const a = capitalAssetOf(code);
    setMsg(
      `REAL ${code} selected — balance state: ${BALANCE_TRUTH_LABEL[balanceTruth({ code, kind: a?.kind ?? 'crypto', watchSaved: !!watchAddress })]}. Exchange rate: ${a?.kind === 'fiat' ? fxLine(code) : 'crypto — see DEX and CEX World prices'}.`,
    );
  };

  const usePaper = () => {
    const asset = normalizePaperAsset(assetInput);
    const amount = normalizePaperAmount(amountInput);
    if (!asset) {
      setMsg('Paper asset must be a symbol (2–12 letters/digits, e.g. USDC, ETH, PEPE).');
      return;
    }
    if (amount === null) {
      setMsg('Paper amount must be a positive number.');
      return;
    }
    /* Faded = fully inert (owner Dec 26): no paper capital for an
     * asset with no exchange/feed hooked up. */
    const av = asset === 'USD' ? { wired: true, reason: '' } : coinAvailability(asset);
    if (!av.wired) { setMsg(av.reason); return; }
    apply({ ...sel, source: 'PAPER', paperAsset: asset, paperAmount: amount, updatedAt: Date.now() });
    setMsg(
      `FAKE/PAPER ${formatPaperAmount(amount)} ${asset} selected for SIMULATION only — not a balance, cannot be spent or signed.`,
    );
  };

  const paper = sel.source === 'PAPER';
  const topLabel = paper ? `PAPER · ${sel.paperAsset}` : `REAL · ${realCode}`;
  const topTruth = balanceTruth({
    code: realCode,
    kind: realAsset?.kind ?? 'crypto',
    watchSaved: !!watchAddress,
  });
  const topValue = paper
    ? `${formatPaperAmount(sel.paperAmount)} PAPER`
    : BALANCE_TRUTH_LABEL[topTruth];

  const q = query.trim().toUpperCase();
  const match = (a: CapitalAsset) =>
    !q || a.code.includes(q) || a.name.toUpperCase().includes(q) || a.region.toUpperCase().includes(q);

  const assetRow = (a: CapitalAsset) => (
    <div key={a.code} className="flex flex-wrap items-center gap-1 rounded-lg px-1 hover:bg-[#202020]">
      <button
        type="button"
        onClick={() => selectReal(a.code)}
        className="flex min-h-[44px] min-w-0 flex-1 items-center justify-between rounded-lg px-1 py-1.5 text-left"
      >
        <span className="truncate font-semibold text-white">
          {a.code}
          <span className="ml-2 font-normal text-[#B8B8B8]">{a.name}</span>
        </span>
        <span className="shrink-0 font-mono text-[10px] uppercase text-[#B8B8B8]">
          {!paper && realCode === a.code ? 'SELECTED · ' : ''}
          {BALANCE_TRUTH_LABEL[balanceTruth({ code: a.code, kind: a.kind, watchSaved: !!watchAddress })]}
        </span>
      </button>
      {(
        [
          ['info', 'INFO', BookOpen, `Currency info for ${a.code}`],
          ['earns', 'EARNS', TrendingUp, `How ${a.code} earns on MTI6`],
          ['strategy', 'STRAT', Compass, `Strategy analysis for ${a.code}`],
          ['risk', 'RISK', ShieldAlert, `Risk and loss analysis for ${a.code}`],
        ] as Array<[DetailMode, string, typeof BookOpen, string]>
      ).map(([mode, label, Icon, aria]) => (
        <button
          key={mode}
          type="button"
          aria-label={aria}
          onClick={() => setDetail({ mode, code: a.code })}
          className="flex min-h-[44px] shrink-0 items-center gap-1 rounded border border-white/15 px-2 py-1 font-mono text-[10px] text-[#00B7FF] hover:bg-[#151515]"
        >
          <Icon className="h-3 w-3" /> {label}
        </button>
      ))}
    </div>
  );

  const detailAsset = detail ? capitalAssetOf(detail.code) : null;

  return (
    <div className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          setWatchAddress(loadWatchWallet()?.address ?? null);
          setOpen((v) => !v);
        }}
        aria-label={`Money box: ${topLabel}, ${topValue}. Tap to open the Capital Intelligence Command Center.`}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="flex min-h-[44px] flex-col items-end justify-center rounded-lg border border-white/10 bg-[#151515] px-2 py-1 leading-tight"
      >
        <span className="font-mono text-[10px] tracking-widest text-[#B8B8B8]">{topLabel}</span>
        <span className="text-sm font-semibold" style={{ color: paper ? '#FFB020' : MTI6_AMOUNT.noData }}>
          {topValue}
        </span>
      </button>

      {open && (
        <div role="dialog" aria-label="Capital Intelligence Command Center" className="fixed inset-x-2 top-16 z-40 mt-2 max-h-[80dvh] w-auto sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:w-96 sm:max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-white/15 bg-[#101010] p-3 text-xs shadow-2xl">
          <div className={`${micro} text-white`}>CAPITAL INTELLIGENCE COMMAND CENTER</div>
          <p className="mt-1 text-[11px] leading-snug text-[#B8B8B8]">
            A REAL MONEY · B PAPER CAPITAL · C CURRENCY INFO · D HOW IT EARNS · E STRATEGY · F RISK · G COMPARISON · H BOT COVERAGE · I WORLD GLOBE · J RISK COMMAND (36 FAMILIES) — kept separate. Exchange
            rates: Frankfurter ECB daily reference via the gateway (keyless; reference only,
            not a tradable quote; fiat outside the ECB set reads NO DATA). Balances follow
            the truth hierarchy, never $0.00 for an absence.
          </p>
          <p className="mt-1 font-mono text-[10px] leading-snug text-[#B8B8B8]">
            KNOWN = measured · DATA UNAVAILABLE = covered, unread/failed · NO DATA = asset not
            covered · NOT CONNECTED = no wallet/account
          </p>
          <input
            aria-label="Search currencies and assets"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search code, name or country…"
            className="mt-2 min-h-[44px] w-full rounded-lg border border-white/15 bg-[#050505] px-2.5 text-xs text-white outline-none placeholder:text-[#B8B8B8]/70"
          />

          {/* REAL MONEY — FIAT */}
          <div className={`${micro} mt-4 text-[#00B7FF]`}>A · REAL MONEY — FIAT CURRENCIES</div>
          <p className="mt-1 text-[11px] leading-snug text-[#B8B8B8]">
            No fiat account is connected, so every fiat balance reads NOT CONNECTED — never
            invented. Info / Earns / Strategy / Risk explain each currency qualitatively; no
            APY or rate is claimed.
          </p>
          <div className="mt-2 max-h-44 space-y-1 overflow-y-auto">
            {CAPITAL_ASSETS.filter((a) => a.kind === 'fiat' && match(a)).map(assetRow)}
          </div>

          {/* CRYPTO ASSETS */}
          <div className={`${micro} mt-4 text-[#00B7FF]`}>A · REAL CRYPTO ASSETS</div>
          <p className="mt-1 text-[11px] leading-snug text-[#B8B8B8]">
            {watchAddress
              ? `Watch wallet ${watchAddress.slice(0, 6)}…${watchAddress.slice(-4)} saved (read-only). ETH/USDC/USDT: DATA UNAVAILABLE here — balances read on the Swap Desk. Other crypto: NO DATA — the EVM watch wallet does not cover them.`
              : 'No watch wallet saved — real crypto is NOT CONNECTED. Add only your PUBLIC address on the Swap Desk.'}
          </p>
          <p className="mt-1 font-mono text-[10px] leading-snug text-[#B8B8B8]">
            ADDRESS: {watchAddress ?? 'NOT CONNECTED'} · NETWORK: EVM watch (Ethereum/Base reads on Swap Desk) ·
            COST BASIS: NO DATA (never estimated) · LAST UPDATED: {watchAddress ? 'DATA UNAVAILABLE here — measured on Swap Desk' : 'NOT CONNECTED'}
          </p>
          <div className="mt-2 max-h-44 space-y-1 overflow-y-auto">
            {CAPITAL_ASSETS.filter((a) => a.kind === 'crypto' && match(a)).map(assetRow)}
          </div>
          <button
            type="button"
            onClick={() => {
              setAccountsOpen(true);
              setOpen(false);
            }}
            className="mt-2 min-h-[44px] rounded border border-[#00B7FF]/40 px-2.5 py-0.5 font-mono text-[10px] text-[#00B7FF] hover:bg-[#202020]"
          >
            WALLET / ACCOUNTS
          </button>

          {/* Detail: info / earns / strategy / risk-loss */}
          {detail && detailAsset && (
            <div className="mt-3 rounded-lg border border-white/15 bg-[#151515] p-2.5">
              <div className="mb-1 font-semibold text-white">
                {detailAsset.code} · {detailAsset.name}
                <span className="ml-2 font-normal text-[#B8B8B8]">{detailAsset.region}</span>
              </div>
              <div className="mb-2 flex flex-wrap gap-1">
                {(
                  [
                    ['info', 'C · Currency info'],
                    ['earns', `D · How ${detailAsset.code} earns`],
                    ['strategy', 'E · Strategy'],
                    ['risk', 'F · Risk & Loss'],
                    ['riskcmd', 'J · Risk Command (36)'],
                    ['compare', 'G · Compare'],
                    ['bots', 'H · Bots'],
                    ['globe', 'I · Globe'],
                  ] as Array<[DetailMode, string]>
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setDetail({ mode, code: detailAsset.code })}
                    aria-pressed={detail.mode === mode}
                    className={`min-h-[44px] rounded border px-2 py-0.5 font-mono text-[10px] hover:bg-[#202020] ${
                      detail.mode === mode
                        ? 'border-[#00B7FF] text-[#00B7FF]'
                        : 'border-white/15 text-[#B8B8B8]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {(() => { const intel = capitalIntelligenceOf(detailAsset); return (<>
              {detail.mode === 'info' && (
                <div className="space-y-2 text-[11px] leading-relaxed text-[#B8B8B8]">
                  <p>{detailAsset.profile}</p>
                  <p><span className="font-semibold text-white">Identity:</span> {intel.identity.join(' · ')}</p>
                  <p><span className="font-semibold text-white">{detailAsset.kind === 'fiat' ? 'Central bank' : 'Network'}:</span> {intel.centralBankOrNetwork} · <span className="font-semibold text-white">Global usage:</span> {intel.globalUsage}</p>
                  <p><span className="font-semibold text-white">Function:</span> {intel.functions.join(' · ')}</p>
                  <p><span className="font-semibold text-white">Ecosystem:</span> {intel.ecosystem.join(' · ')}</p>
                  <p><span className="font-semibold text-white">Market:</span> {intel.market.join(' · ')}</p>
                  <p><span className="font-semibold text-white">Risk overview:</span> {intel.riskOverview.join(' · ')}</p>
                  <p className="font-mono text-[10px]">
                    HOLDINGS: {BALANCE_TRUTH_LABEL[balanceTruth({ code: detailAsset.code, kind: detailAsset.kind, watchSaved: !!watchAddress })]}
                    {' '}· EXCHANGE RATE: {detailAsset.kind === 'fiat' ? fxLine(detailAsset.code) : detailAsset.code === 'SOL' ? jupLine() : 'crypto — see DEX and CEX World prices'}
                    {detailAsset.kind === 'crypto' && <> · ADDRESS: {watchAddress ?? 'NOT CONNECTED'} · COST BASIS: NO DATA · LAST UPDATED: {watchAddress ? 'DATA UNAVAILABLE here' : 'NOT CONNECTED'}</>}
                  </p>
                  {detailAsset.code === 'SOL' && (
                    <p className="font-mono text-[10px]">SOLANA NETWORK: {solNetLine()}</p>
                  )}
                </div>
              )}
              {detail.mode === 'earns' && (
                <div className="space-y-2 text-[11px] leading-relaxed text-[#B8B8B8]">
                  <div className="font-semibold text-white">Where does the return come from? (not “what is the APY?”)</div>
                  {intel.earnSources.map((e) => (
                    <p key={e.route}><span className="font-semibold text-white">{e.route}:</span> source — {e.source}; why — {e.why}; who pays — {e.whoPays}; risks — {e.risks}.</p>
                  ))}
                  <p className="text-[10px]">Routes are catalogue entries — nothing is live. Feeds are NOT_CONNECTED and execution is DISABLED, so no earnings or APY are claimed for {detailAsset.code} yet.</p>
                </div>
              )}
              {detail.mode === 'strategy' && (
                <div className="space-y-3 text-[11px] leading-relaxed text-[#B8B8B8]">
                  {intel.strategies.map((st) => (
                    <div key={st.name}>
                      <div className="font-semibold text-white">{st.name}</div>
                      <p>Capital: {st.capital} · Horizon: {st.horizon} · Complexity: {st.complexity}</p>
                      <p>What: {st.what} How: {st.how} Required: {st.required}</p>
                      <p>Creates returns: {st.creates} Destroys returns: {st.destroys} What can go wrong: {st.wrong}</p>
                      <p>Who benefits: {st.benefits} Appropriate when: {st.appropriate}</p>
                    </div>
                  ))}
                  <ul className="list-disc space-y-1 pl-4">{detailAsset.strategy.map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
              )}
              {detail.mode === 'risk' && (
                <div className="space-y-2 text-[11px] leading-relaxed text-[#B8B8B8]">
                  <div className="font-semibold text-white">What can make me lose money?</div>
                  <p>{intel.riskCategories.join(' · ')}</p>
                  <ul className="list-disc space-y-1 pl-4">{detailAsset.riskLoss.map((x) => <li key={x}>{x}</li>)}</ul>
                  <p><span className="font-semibold text-white">Best case:</span> {intel.cases.best}</p>
                  <p><span className="font-semibold text-white">Expected case:</span> {intel.cases.expected}</p>
                  <p><span className="font-semibold text-white">Stress case:</span> {intel.cases.stress}</p>
                  <p><span className="font-semibold text-white">Failure case:</span> {intel.cases.failure}</p>
                </div>
              )}
              {detail.mode === 'riskcmd' && (() => {
                const alerts = loadAngelStore().alerts;
                const confirmed = confirmedAlerts(alerts);
                const conc = concentrationOf({ watchSaved: !!watchAddress, paperAsset: sel.paperAsset, paperAmount: sel.paperAmount });
                return (
                <div className="space-y-3 text-[11px] leading-relaxed text-[#B8B8B8]">
                  <div className="font-semibold text-white">J · Risk Command Dashboard — {detailAsset.code} · {RISK_FAMILIES.length} families, no single number</div>
                  <div>
                    <div className="font-semibold text-white">Commander summary (qualitative)</div>
                    {commanderSummaryOf(detailAsset, alerts).map((x) => <p key={x}>{x}</p>)}
                  </div>
                  <div>
                    <div className="font-semibold text-white">Core dimensions — state, never a score</div>
                    <div className="mt-1 max-h-56 space-y-1 overflow-y-auto">
                      {riskDimensionsOf(detailAsset).map((d) => (
                        <p key={d.id}><span className="font-semibold text-white">{d.name}</span> <span className="font-mono text-[10px] text-[#FFB020]">{d.state}</span> · owner {d.owner} · {d.what} Impact: {d.impact} <span className="text-[10px]">{d.note}</span></p>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="font-semibold text-white">Dependency map (each node can break everything above it)</div>
                    <p className="font-mono text-[10px]">{dependencyMapOf(detailAsset).join(' → ')}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-white">Failure paths — what can break?</div>
                    {failurePathsOf(detailAsset).map((fp) => (
                      <p key={fp.name}><span className="font-semibold text-white">{fp.name}:</span> {fp.steps.join(' → ')}</p>
                    ))}
                  </div>
                  <div>
                    <div className="font-semibold text-white">Concentration monitor (measured or PAPER only)</div>
                    <p>Real: {conc.real}</p>
                    <p className="text-[#FFB020]">{conc.paper}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-white">Loss scenarios (qualitative)</div>
                    <p>Best: {intel.cases.best} Expected: {intel.cases.expected}</p>
                    <p>Stress: {intel.cases.stress} Failure: {intel.cases.failure}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-white">Bot ownership (assignment roles — page-open, server HOLD)</div>
                    {botOwnership().map((b) => (
                      <p key={b.role}><span className="font-semibold text-white">{b.role}:</span> {b.families.join(' · ')}</p>
                    ))}
                  </div>
                  <div>
                    <div className="font-semibold text-white">Data quality — never hide uncertainty</div>
                    {dataQualityOf(detailAsset, !!watchAddress).map((d) => (
                      <p key={d.source}><span className="font-semibold text-white">{d.source}:</span> {d.state}</p>
                    ))}
                  </div>
                  <div>
                    <div className="font-semibold text-white">Alert layer — CONFIRMED only</div>
                    {confirmed.length === 0
                      ? <p>No confirmed alerts on file. Unconfirmed intake (DETECTED/VERIFYING) is never shown as a threat; no detector feed exists.</p>
                      : confirmed.map((a) => <p key={a.id}><span className="font-mono text-[10px] text-[#FFB020]">{a.state}</span> {a.title} · {a.severity} · source {a.source}</p>)}
                  </div>
                  <p className="text-[10px]">World Globe: geographic/network/protocol linkage in the I · Globe tab; live risk hotspots and concentration layers are NOT_CONNECTED — never invented pins.</p>
                </div>
                );
              })()}
              {detail.mode === 'compare' && (
                <div className="text-[11px] leading-relaxed text-[#B8B8B8]">
                  <div className="mb-1 font-semibold text-white">Strategy comparison — analysis only, not recommendations</div>
                  <div className="overflow-x-auto"><table className="w-full min-w-[420px] text-left">
                    <thead><tr className="text-white"><th className="py-1 pr-2">Factor</th><th className="py-1 pr-2">BTC Hold</th><th className="py-1 pr-2">ETH Stake</th><th className="py-1">Stablecoin Lending</th></tr></thead>
                    <tbody>{CAPITAL_COMPARISON.map((r) => (
                      <tr key={r.factor} className="border-t border-white/10"><td className="py-1 pr-2 font-semibold text-white">{r.factor}</td><td className="py-1 pr-2">{r.btcHold}</td><td className="py-1 pr-2">{r.ethStake}</td><td className="py-1">{r.stableLending}</td></tr>
                    ))}</tbody>
                  </table></div>
                  <p className="mt-1 text-[10px]">Qualitative bands only — no score, no APY, no recommendation.</p>
                </div>
              )}
              {detail.mode === 'bots' && (
                <div className="space-y-1 text-[11px] leading-relaxed text-[#B8B8B8]">
                  <div className="font-semibold text-white">Bot coverage for {detailAsset.code}</div>
                  {CAPITAL_BOT_COVERAGE.map((b) => (
                    <p key={b.role}><span className="font-semibold text-white">{b.role}:</span> {b.watches}</p>
                  ))}
                  <p className="text-[10px]">Roles are assignments on Tribe principals, not bot identities. Design map — bots work page-open, server runtime stays HOLD, nothing here claims a bot is live.</p>
                </div>
              )}
              {detail.mode === 'globe' && (
                <div className="space-y-1 text-[11px] leading-relaxed text-[#B8B8B8]">
                  <div className="font-semibold text-white">World Globe linkage — {detailAsset.code}</div>
                  <p>Geographic layer: {intel.globe.geographic}</p>
                  <p>Network layer: {intel.globe.network}</p>
                  <p>Protocol layer: {intel.globe.protocol}</p>
                  <p>Risk layer: {intel.globe.risk}</p>
                  <p>Opportunity layer: {intel.globe.opportunity}</p>
                  <p className="text-[10px]">Open the World Map from the top bar to view geographic layers; live concentration/opportunity data stays NOT_CONNECTED until a governed source is wired — never invented pins.</p>
                </div>
              )}
              </>); })()}
              <button
                type="button"
                onClick={() => setDetail(null)}
                className="mt-2 min-h-[44px] w-full rounded-lg px-2 py-1.5 text-left text-[#B8B8B8] hover:bg-[#202020]"
              >
                ← Back
              </button>
            </div>
          )}

          {/* BOT COVERAGE */}
          <button
            type="button"
            onClick={() => setBotsOpen((v) => !v)}
            aria-expanded={botsOpen}
            className={`${micro} mt-4 flex min-h-[44px] items-center text-[#8B5CFF]`}
          >
            H · BOT COVERAGE {botsOpen ? '▾' : '▸'}
          </button>
          {botsOpen && (
            <div className="mt-1 space-y-1">
              {CAPITAL_BOT_COVERAGE.map((b) => (
                <p key={b.role} className="text-[11px] leading-snug text-[#B8B8B8]">
                  <span className="font-semibold text-white">{b.role}:</span> {b.watches}
                </p>
              ))}
              <p className="text-[10px] leading-snug text-[#B8B8B8]">
                Roles are assignments on Tribe principals, not bot identities. Coverage is a
                design map — bots work page-open, server runtime stays HOLD, nothing here
                claims a bot is live.
              </p>
            </div>
          )}

          {/* FAKE / PAPER */}
          <div className={`${micro} mt-4 text-[#FFB020]`}>B · PAPER CAPITAL — FAKE MONEY / SIMULATION 🟠 PAPER</div>
          <p className="mt-1 text-[11px] leading-snug text-[#B8B8B8]">
            Simulated cash, crypto, portfolios and strategies. Permanent 🟠 PAPER badge. Restrictions: no signing, no execution, no broadcasting, no wallet interaction. Set any amount of a bright (wired-in) crypto; faded assets are OFF and inert. Feeds the simulator only, never a balance.
          </p>
          <div className="mt-2 flex flex-wrap gap-1">
            {PAPER_QUICK_ASSETS.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAssetInput(a)}
                aria-pressed={assetInput.toUpperCase() === a}
                className={`min-h-[44px] rounded border px-2.5 py-0.5 font-mono text-[10px] hover:bg-[#202020] ${
                  assetInput.toUpperCase() === a
                    ? 'border-[#FFB020] text-[#FFB020]'
                    : 'border-white/15 text-[#B8B8B8]'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              aria-label="Paper amount"
              inputMode="decimal"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder="Amount"
              className="min-h-[44px] w-28 rounded-lg border border-white/15 bg-[#050505] px-2.5 text-xs text-white outline-none placeholder:text-[#B8B8B8]/70"
            />
            <input
              aria-label="Paper crypto symbol"
              value={assetInput}
              onChange={(e) => setAssetInput(e.target.value.toUpperCase())}
              placeholder="CRYPTO"
              className="min-h-[44px] w-24 rounded-lg border border-white/15 bg-[#050505] px-2.5 font-mono text-xs uppercase text-white outline-none placeholder:text-[#B8B8B8]/70"
            />
          </div>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={usePaper}
              className="flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[#FFB020] px-3 font-mono text-[10px] font-bold text-black"
            >
              USE FAKE MONEY (PAPER)
            </button>
            <button
              type="button"
              onClick={() => selectReal(realCode)}
              className="flex min-h-[44px] items-center justify-center rounded-lg border border-white/15 px-3 font-mono text-[10px] text-white hover:bg-[#202020]"
            >
              USE REAL
            </button>
          </div>
          {msg && <p className="mt-2 text-[11px] leading-snug text-[#B8B8B8]">{msg}</p>}
          <button
            type="button"
            onClick={() => { setOpen(false); triggerRef.current?.focus(); }}
            className="mt-2 min-h-[44px] w-full rounded-lg px-2 py-1.5 text-left text-[#B8B8B8] hover:bg-[#202020]"
          >
            ✕ Close
          </button>
        </div>
      )}
    </div>
  );
}
