/* Wallet Depth 2 panel — watch-only history / valuation / aggregation /
 * prepare-only drafts (Lane I, 2026-12-14). Sits under the Wallet
 * Pipeline panel in Our Accounts. Gold treasury accent, classy cards,
 * tap any card for a pop-up detail sheet. Ships NOT_CONNECTED until
 * the owner registers a public address; drafts are prepare-only and
 * the owner signs in their own wallet. CAN_EXECUTE = false; UNKNOWN
 * never renders as 0 or $0.00. 360px-safe, 44px targets. */
import React, { useEffect, useMemo, useState } from 'react';
import { Panel, StatusPill } from './shared';
import { loadRegistry, type RegistryEntry } from '../wallet-strategy';
import {
  EVM_CHAIN_SEAMS, readEvmGasPrice, readEvmNativeBalance,
  readSolanaNativeBalance, type NativeBalanceRead,
} from '../wallet-pipeline';
import {
  CAN_EXECUTE, EXPLORER_HISTORY_BASE, NATIVE_PRICE_IDS,
  aggregateAcrossChains, draftExpired, prepareSendDraft, prepareSwapDraft,
  readEvmTxHistory, readPrices, readSolanaSignatures, valuePortfolio,
  type PriceRead, type SendDraft, type SolanaHistoryRead, type SwapDraft,
  type TxHistoryRead,
} from '../wallet-depth2';

const GOLD = '#E3B341';
const btnCls = 'flex min-h-[44px] items-center justify-center rounded-xl border border-white/15 px-3 py-2 font-mono text-[11px] text-white hover:bg-[#202020] disabled:opacity-50';
const micro = 'font-mono text-[10px] tracking-widest';
const cardCls = 'w-full min-w-0 rounded-xl bg-[#151515] p-3.5 text-left [overflow-wrap:anywhere]';
const inputCls = 'min-h-[44px] w-full rounded-xl border border-white/15 bg-[#101010] px-3 py-2 font-mono text-base text-white placeholder:text-[#8a8a8a] sm:text-xs';

/* Colour law: green = verified only (a measured read is not verified),
 * red = confirmed active alert only (a failed read is not one), amber =
 * caution (aging/stale/expired), absence stays neutral. */
function toneFor(state: string): 'neutral' | 'warn' | 'bad' | 'ok' {
  if (state === 'AGING' || state === 'STALE' || state === 'ERROR' || state === 'EXPIRED') return 'warn';
  return 'neutral';
}

interface Sheet { title: string; lines: string[] }

const DetailSheet: React.FC<{ sheet: Sheet; onClose: () => void }> = ({ sheet, onClose }) => {
  const closeRef = React.useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);
  return (
  <div
    className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 sm:items-center"
    role="dialog" aria-modal="true" aria-label={sheet.title}
    onClick={onClose}
  >
    <div
      className="max-h-[85dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-white/20 bg-[#101418] p-4"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-semibold text-white">{sheet.title}</h3>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close detail"
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/15 font-mono text-xs text-white focus-visible:ring-2 focus-visible:ring-[#00B7FF]">
          ✕
        </button>
      </div>
      {sheet.lines.map((line, i) => (
        <p key={i} className="mt-2 break-words font-mono text-[11px] leading-relaxed text-[#C9D4DE]">{line}</p>
      ))}
    </div>
  </div>
  );
};

export const WalletDepth2Panel: React.FC = () => {
  const [registry, setRegistry] = useState<RegistryEntry[]>(() => loadRegistry());
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<TxHistoryRead[]>([]);
  const [solHistory, setSolHistory] = useState<SolanaHistoryRead | null>(null);
  const [reads, setReads] = useState<NativeBalanceRead[]>([]);
  const [prices, setPrices] = useState<PriceRead[]>([]);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [drafts, setDrafts] = useState<(SendDraft | SwapDraft)[]>([]);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [sendForm, setSendForm] = useState({ network: 'Base', to: '', amount: '' });
  const [swapForm, setSwapForm] = useState({
    network: 'Base', tokenIn: 'ETH', tokenOut: 'USDC', amountIn: '',
    quoteSource: '', amountOut: '', slippageBps: '50',
  });
  const [, setTick] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setTick((n) => n + 1);
      setRegistry((prev) => {
        const next = loadRegistry();
        const sig = (list: RegistryEntry[]) => list.map((e) => e.publicAddress).join(',');
        if (sig(prev) !== sig(next)) {
          // Address set changed — old reads must not stay attributed.
          setReads([]); setHistory([]); setSolHistory(null); setPrices([]);
        }
        return next;
      });
    }, 30_000);
    return () => clearInterval(t);
  }, []);

  const pricesBySymbol = useMemo(() => {
    const map = new Map<string, PriceRead>();
    for (const p of prices) {
      const symbol = Object.entries(NATIVE_PRICE_IDS).find(([, id]) => id === p.id)?.[0];
      if (symbol) map.set(symbol, p);
    }
    return map;
  }, [prices]);

  const valuation = useMemo(() => valuePortfolio(reads, pricesBySymbol), [reads, pricesBySymbol]);
  const aggregates = useMemo(() => aggregateAcrossChains(reads), [reads]);
  const evmEntry = registry.find((e) => e.kind === 'EVM') ?? null;

  const runAll = async () => {
    setBusy(true);
    try {
      const nextReads: NativeBalanceRead[] = [];
      const nextHistory: TxHistoryRead[] = [];
      for (const entry of registry) {
        if (entry.kind === 'SOLANA') {
          nextReads.push(await readSolanaNativeBalance(entry.publicAddress));
          setSolHistory(await readSolanaSignatures(entry.publicAddress));
        } else if (entry.kind === 'EVM') {
          for (const seam of EVM_CHAIN_SEAMS) {
            nextReads.push(await readEvmNativeBalance(seam, entry.publicAddress));
            nextHistory.push(await readEvmTxHistory(seam, entry.publicAddress));
          }
        }
      }
      setReads(nextReads);
      setHistory(nextHistory);
      const symbols = [...new Set(nextReads.map((r) => r.symbol))];
      const ids = symbols.map((s) => NATIVE_PRICE_IDS[s]).filter(Boolean);
      setPrices(ids.length ? await readPrices(ids) : []);
    } finally {
      setBusy(false);
    }
  };

  const makeSendDraft = async () => {
    setDraftError(null);
    if (!evmEntry) { setDraftError('Register a public EVM address in Wallet Strategy A first — drafts prepare from your own address only.'); return; }
    const seam = EVM_CHAIN_SEAMS.find((s) => s.network === sendForm.network);
    let gasPriceWei: string | null = null;
    if (seam) {
      const gas = await readEvmGasPrice(seam);
      if (gas.state === 'MEASURED' && gas.gasPriceGwei) {
        const [whole, frac = ''] = gas.gasPriceGwei.split('.');
        gasPriceWei = (BigInt(whole) * 1_000_000_000n
          + BigInt((frac + '000000000').slice(0, 9))).toString();
      }
    }
    const symbol = seam?.nativeSymbol ?? 'ETH';
    const result = prepareSendDraft({
      network: sendForm.network,
      fromAddress: evmEntry.publicAddress,
      toAddress: sendForm.to.trim(),
      amount: sendForm.amount.trim(),
      gasPriceWei,
      price: pricesBySymbol.get(symbol) ?? null,
    });
    if (!result.ok) { setDraftError(result.reason); return; }
    setDrafts((d) => [result.draft, ...d]);
  };

  const makeSwapDraft = () => {
    setDraftError(null);
    if (!evmEntry) { setDraftError('Register a public EVM address in Wallet Strategy A first — drafts prepare from your own address only.'); return; }
    const result = prepareSwapDraft({
      network: swapForm.network,
      tokenIn: swapForm.tokenIn, tokenOut: swapForm.tokenOut,
      amountIn: swapForm.amountIn.trim(),
      quote: swapForm.quoteSource.trim() && swapForm.amountOut.trim()
        ? { source: swapForm.quoteSource.trim(), quotedAt: Date.now(),
            amountOut: swapForm.amountOut.trim(), priceImpactBps: null }
        : null,
      slippageBps: Number(swapForm.slippageBps),
    });
    if (!result.ok) { setDraftError(result.reason); return; }
    setDrafts((d) => [result.draft, ...d]);
  };

  return (
    <Panel title="Wallet depth — history, value, drafts">
      <p className={`${micro} text-[#00B7FF]`}>
        WATCH-ONLY · PREPARE-ONLY DRAFTS · OWNER SIGNS · CAN_EXECUTE = {String(CAN_EXECUTE)}
      </p>
      <p className="mt-2 text-xs text-[#B8B8B8]">
        Transaction history, sourced prices and valuation, multi-chain totals, and
        send/swap drafts for your review. Nothing connects, nothing signs, nothing
        broadcasts. Tap any card for its detail sheet.
      </p>

      {registry.length === 0 ? (
        <div className="mt-3 rounded-xl bg-[#151515] p-3.5">
          <StatusPill status="NOT_CONNECTED" tone="neutral" />
          <p className="mt-2 text-xs text-[#B8B8B8]">
            No public address registered yet — history, value, and totals stay
            NOT_CONNECTED and UNKNOWN, never $0.00. Add a public address in Wallet
            Strategy A above and watch-only reads become available. Explorer history is wired for{' '}
            {Object.entries(EXPLORER_HISTORY_BASE).filter(([, v]) => v).map(([k]) => k).join(' + ')};
            other chains report nonce-only until a probed keyless explorer answers.
          </p>
        </div>
      ) : (
        <button type="button" className={`${btnCls} mt-3 w-full`} disabled={busy} onClick={runAll}>
          {busy ? 'READING…' : 'READ HISTORY + BALANCES + PRICES (WATCH-ONLY)'}
        </button>
      )}

      {/* valuation + aggregation */}
      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <button type="button" className={cardCls}
          onClick={() => setSheet({
            title: 'Portfolio valuation — detail',
            lines: [valuation.coverage,
              ...valuation.perRead.map((v) => `${v.network} ${v.symbol}: ${v.state}${v.usd !== null ? ` $${v.usd.toFixed(2)}` : ''} — ${v.note}`),
              ...prices.map((p) => `price ${p.id}: ${p.state}${p.priceUsd !== null ? ` $${p.priceUsd}` : ''} · freshness ${p.freshness} · ${p.source}`)],
          })}>
          <span className={micro} style={{ color: GOLD }}>PORTFOLIO VALUE</span>
          {valuation.unknownReads > 0 && valuation.measuredUsd !== null && (
            <span className="ml-2"><StatusPill status="PARTIAL — measured subset" tone="neutral" /></span>
          )}
          <p className="mt-1 font-mono text-lg" style={{ color: valuation.measuredUsd !== null ? GOLD : '#fff' }}>
            {valuation.measuredUsd !== null
              ? `$${valuation.measuredUsd.toFixed(2)}`
              : 'UNKNOWN — never $0.00'}
          </p>
          <p className="mt-1 text-xs text-[#B8B8B8]">{valuation.coverage}</p>
        </button>
        <button type="button" className={cardCls}
          onClick={() => setSheet({
            title: 'Multi-chain totals — detail',
            lines: aggregates.length
              ? aggregates.map((a) => `${a.symbol}: ${a.coverage}`)
              : ['No balance reads yet — totals UNKNOWN. Run the watch-only read above.'],
          })}>
          <span className={micro} style={{ color: GOLD }}>MULTI-CHAIN TOTALS</span>
          {aggregates.length === 0
            ? <p className="mt-1 font-mono text-sm text-white">UNKNOWN — no reads yet</p>
            : aggregates.map((a) => (
              <p key={a.symbol} className="mt-1 font-mono text-sm text-white">
                {a.total !== null ? `${a.total} ${a.symbol}` : `UNKNOWN ${a.symbol}`}
                <span className="text-[10px] text-[#8a8a8a]"> · {a.measuredNetworks.length} chain(s) measured</span>
              </p>
            ))}
          <p className="mt-1 text-xs text-[#B8B8B8]">Exact raw-unit sums of measured reads; unmeasured chains named, never zeroed.</p>
        </button>
      </div>

      {/* history */}
      {(history.length > 0 || solHistory) && (
        <div className="mt-3 space-y-2.5">
          <p className={`${micro} text-[#00B7FF]`}>TRANSACTION HISTORY (WATCH-ONLY)</p>
          {history.map((h) => (
            <button key={h.network} type="button" className={cardCls}
              onClick={() => setSheet({
                title: `${h.network} history — detail`,
                lines: [h.note, `source: ${h.source}`,
                  `nonce (outgoing count): ${h.nonce !== null ? h.nonce : 'UNKNOWN'}`,
                  ...h.entries.map((e) =>
                    `${e.direction} ${e.amount !== null ? `${e.amount} ${e.symbol}` : `UNKNOWN ${e.symbol}`} · ${e.status}${e.method ? ` · ${e.method}` : ''} · ${e.timestamp ?? 'time UNKNOWN'} · ${e.hash}`)],
              })}>
              <span className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-white">{h.network}</span>
                <StatusPill status={h.state} tone={toneFor(h.state)} />
              </span>
              <p className="mt-1 font-mono text-xs text-white">
                {h.entries.length > 0
                  ? `${h.entries.length} latest transactions · nonce ${h.nonce !== null ? h.nonce : 'UNKNOWN'}`
                  : `nonce ${h.nonce !== null ? h.nonce : 'UNKNOWN'} · no explorer list wired`}
              </p>
              <p className="mt-1 text-xs text-[#B8B8B8]">{h.note}</p>
            </button>
          ))}
          {solHistory && (
            <button type="button" className={cardCls}
              onClick={() => setSheet({
                title: 'Solana history — detail',
                lines: [solHistory.note, `source: ${solHistory.source}`,
                  ...solHistory.entries.map((e) =>
                    `${e.status} · slot ${e.slot !== null ? e.slot : 'UNKNOWN'} · ${e.signature}`)],
              })}>
              <span className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-white">Solana</span>
                <StatusPill status={solHistory.state} tone={toneFor(solHistory.state)} />
              </span>
              <p className="mt-1 font-mono text-xs text-white">
                {solHistory.entries.length} latest signatures
              </p>
              <p className="mt-1 text-xs text-[#B8B8B8]">{solHistory.note}</p>
            </button>
          )}
        </div>
      )}

      {/* prepare-only drafts — gated until an address is registered */}
      <div className="mt-4 space-y-2.5">
        <p className={`${micro} text-[#00B7FF]`}>PREPARE-ONLY DRAFTS — YOU SIGN IN YOUR OWN WALLET</p>
        {!evmEntry ? (
          <p className="text-xs text-[#B8B8B8]">
            Draft forms unlock when a public EVM address is registered in Wallet
            Strategy A — drafts prepare from your own address only, and swap drafts
            need a recorded quote with a named source. Bots never invent a rate.
          </p>
        ) : (<></>)}
        {evmEntry && (<>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <select aria-label="Send network" className={inputCls} value={sendForm.network}
            onChange={(e) => setSendForm({ ...sendForm, network: e.target.value })}>
            {EVM_CHAIN_SEAMS.map((s) => <option key={s.network} value={s.network}>{s.network}</option>)}
          </select>
          <input aria-label="Send to public address" className={inputCls} placeholder="to: 0x… public address"
            value={sendForm.to} onChange={(e) => setSendForm({ ...sendForm, to: e.target.value })} />
          <input aria-label="Send amount" className={inputCls} placeholder="amount (native)"
            inputMode="decimal" value={sendForm.amount}
            onChange={(e) => setSendForm({ ...sendForm, amount: e.target.value })} />
        </div>
        <button type="button" className={`${btnCls} w-full`} onClick={makeSendDraft}>
          PREPARE SEND DRAFT (NO SIGNING)
        </button>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <input aria-label="Swap token in" className={inputCls} placeholder="token in"
            value={swapForm.tokenIn} onChange={(e) => setSwapForm({ ...swapForm, tokenIn: e.target.value })} />
          <input aria-label="Swap token out" className={inputCls} placeholder="token out"
            value={swapForm.tokenOut} onChange={(e) => setSwapForm({ ...swapForm, tokenOut: e.target.value })} />
          <input aria-label="Swap amount in" className={inputCls} placeholder="amount in"
            inputMode="decimal" value={swapForm.amountIn}
            onChange={(e) => setSwapForm({ ...swapForm, amountIn: e.target.value })} />
          <input aria-label="Recorded quote source" className={inputCls} placeholder="quote source (required)"
            value={swapForm.quoteSource} onChange={(e) => setSwapForm({ ...swapForm, quoteSource: e.target.value })} />
          <input aria-label="Recorded quote amount out" className={inputCls} placeholder="quoted amount out"
            inputMode="decimal" value={swapForm.amountOut}
            onChange={(e) => setSwapForm({ ...swapForm, amountOut: e.target.value })} />
          <input aria-label="Slippage basis points" className={inputCls} placeholder="slippage bps"
            inputMode="numeric" value={swapForm.slippageBps}
            onChange={(e) => setSwapForm({ ...swapForm, slippageBps: e.target.value })} />
        </div>
        <button type="button" className={`${btnCls} w-full`} onClick={makeSwapDraft}>
          PREPARE SWAP DRAFT FROM RECORDED QUOTE (NO SIGNING)
        </button>
        </>)}
        {draftError && <p role="alert" className="text-xs text-[#FFB020]">{draftError}</p>}
        {drafts.map((d, i) => (
          <button key={`${d.preparedAt}-${i}`} type="button" className={cardCls}
            onClick={() => setSheet({
              title: `${d.kind === 'SEND_DRAFT' ? 'Send' : 'Swap'} draft — detail`,
              lines: d.kind === 'SEND_DRAFT'
                ? [`${d.amount} ${d.symbol} on ${d.network}`,
                   `from ${d.fromAddress}`, `to ${d.toAddress}`,
                   `cost: ${d.estimatedCostUsd !== null ? `ESTIMATE $${d.estimatedCostUsd.toFixed(4)}` : 'UNKNOWN'}`,
                   d.costNote, d.broadcast,
                   `expires ${new Date(d.expiresAt).toLocaleTimeString()}${draftExpired(d) ? ' (EXPIRED — re-prepare)' : ''}`]
                : [`${d.amountIn} ${d.tokenIn} → min ${d.minAmountOut} ${d.tokenOut} on ${d.network}`,
                   `recorded quote: ${d.quote.amountOut} out via ${d.quote.source} at ${new Date(d.quote.quotedAt).toLocaleTimeString()}`,
                   `slippage ${d.slippageBps} bps`, d.costNote, d.broadcast,
                   `expires ${new Date(d.expiresAt).toLocaleTimeString()}${draftExpired(d) ? ' (EXPIRED — re-prepare)' : ''}`],
            })}>
            <span className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-white">
                {d.kind === 'SEND_DRAFT'
                  ? `Send ${d.amount} ${d.symbol} · ${d.network}`
                  : `Swap ${d.amountIn} ${d.tokenIn} → ${d.tokenOut} · ${d.network}`}
              </span>
              <StatusPill status={draftExpired(d) ? 'EXPIRED' : d.state} tone={draftExpired(d) ? 'warn' : 'neutral'} />
            </span>
            <p className="mt-1 text-xs text-[#B8B8B8]">{d.costNote}</p>
          </button>
        ))}
      </div>

      {sheet && <DetailSheet sheet={sheet} onClose={() => setSheet(null)} />}
    </Panel>
  );
};
