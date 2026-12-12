/* Top dollar box + money menu (owner direction 2026-12-12).
 * Click the box → menu with a REAL CRYPTO section (watch
 * wallet / NO DATA, kept distinct) and a FAKE/PAPER section
 * (set any amount of any crypto for simulation). Paper is
 * labelled PAPER in amber everywhere; it never renders as a
 * real balance and cannot prepare or sign anything. */
import React, { useState } from 'react';
import { BookOpen, TrendingUp } from 'lucide-react';
import { DISPLAY_CURRENCIES, currencyOf } from './currencies';
import { MTI6_AMOUNT } from './tokens';
import { loadWatchWallet } from './swap-desk';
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
  /* Restored owner actions (2026-11-23 panel): Currency info /
   * How it earns, inside this menu for any real currency. */
  const [detail, setDetail] = useState<{ mode: 'info' | 'earns'; code: string } | null>(null);
  const [watchAddress, setWatchAddress] = useState<string | null>(
    () => loadWatchWallet()?.address ?? null,
  );

  const apply = (next: MoneyBoxSelection) => setSel(saveMoneyBox(next));

  const selectReal = (code: string) => {
    setPinnedCurrency(code);
    apply({ ...sel, source: 'REAL' });
    setMsg(`REAL ${code} selected — balance state: ${BALANCE_TRUTH_LABEL[balanceTruth({ code, kind: currencyOf(code).kind, watchSaved: !!watchAddress })]}.`);
  };

  const usePaper = () => {
    const asset = normalizePaperAsset(assetInput);
    const amount = normalizePaperAmount(amountInput);
    if (!asset) {
      setMsg('Paper asset must be a crypto symbol (2–12 letters/digits, e.g. USDC, ETH, PEPE).');
      return;
    }
    if (amount === null) {
      setMsg('Paper amount must be a positive number.');
      return;
    }
    /* Paper never overwrites the REAL display currency pin. */
    apply({ source: 'PAPER', paperAsset: asset, paperAmount: amount, updatedAt: Date.now() });
    setMsg(
      `FAKE/PAPER ${formatPaperAmount(amount)} ${asset} selected for SIMULATION only — not a balance, cannot be spent or signed.`,
    );
  };

  const paper = sel.source === 'PAPER';
  const topLabel = paper ? `PAPER · ${sel.paperAsset}` : `REAL · ${pinnedCurrency}`;
  const topTruth = balanceTruth({
    code: pinnedCurrency,
    kind: currencyOf(pinnedCurrency).kind,
    watchSaved: !!watchAddress,
  });
  const topValue = paper
    ? `${formatPaperAmount(sel.paperAmount)} PAPER`
    : BALANCE_TRUTH_LABEL[topTruth];

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => {
          setWatchAddress(loadWatchWallet()?.address ?? null);
          setOpen((v) => !v);
        }}
        aria-label={`Money box: ${topLabel}, ${topValue}. Tap to select real or fake paper money.`}
        aria-expanded={open}
        className="flex flex-col items-end rounded-lg border border-white/10 bg-[#151515] px-2 py-1 leading-tight"
      >
        <span className="font-mono text-[9px] tracking-widest text-[#B8B8B8]">{topLabel}</span>
        <span
          className="text-sm font-semibold"
          style={{ color: paper ? '#FFB020' : MTI6_AMOUNT.noData }}
        >
          {topValue}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-white/15 bg-[#101010] p-3 text-xs shadow-2xl">
          {/* REAL CRYPTO */}
          <div className={`${micro} text-[#00B7FF]`}>REAL CRYPTO</div>
          <p className="mt-1 text-[11px] leading-snug text-[#B8B8B8]">
            {watchAddress
              ? `Watch wallet ${watchAddress.slice(0, 6)}…${watchAddress.slice(-4)} saved (read-only). ETH/USDC/USDT: DATA UNAVAILABLE here — balances are read on the Swap Desk. BTC/SOL: NO DATA — the EVM watch wallet does not cover them. Never $0.00 for an absence.`
              : 'No watch wallet saved — real crypto is NOT CONNECTED, never $0.00 and never invented. Add only your PUBLIC address on the Swap Desk.'}
          </p>
          <p className="mt-1 font-mono text-[9px] leading-snug text-[#B8B8B8]">
            KNOWN = measured · DATA UNAVAILABLE = covered, unread/failed · NO DATA = asset not
            covered · NOT CONNECTED = no wallet/account
          </p>
          <div className="mt-2 max-h-40 space-y-1 overflow-y-auto">
            {DISPLAY_CURRENCIES.filter((c) => c.kind === 'crypto').map((c) => (
              <div key={c.code} className="flex items-center gap-1 rounded-lg px-1 hover:bg-[#202020]">
                <button
                  type="button"
                  onClick={() => selectReal(c.code)}
                  className="flex min-w-0 flex-1 items-center justify-between rounded-lg px-1 py-1.5 text-left"
                >
                  <span className="font-semibold text-white">
                    {c.code}
                    <span className="ml-2 font-normal text-[#B8B8B8]">{c.name}</span>
                  </span>
                  <span className="font-mono text-[9px] uppercase text-[#B8B8B8]">
                    {!paper && pinnedCurrency === c.code ? 'SELECTED · ' : ''}
                    {BALANCE_TRUTH_LABEL[balanceTruth({ code: c.code, kind: c.kind, watchSaved: !!watchAddress })]}
                  </span>
                </button>
                <button
                  type="button"
                  aria-label={`Currency info for ${c.code}`}
                  onClick={() => setDetail({ mode: 'info', code: c.code })}
                  className="flex shrink-0 items-center gap-1 rounded border border-white/15 px-1.5 py-1 font-mono text-[9px] text-[#00B7FF] hover:bg-[#151515]"
                >
                  <BookOpen className="h-3 w-3" /> INFO
                </button>
                <button
                  type="button"
                  aria-label={`How ${c.code} earns on MTI6`}
                  onClick={() => setDetail({ mode: 'earns', code: c.code })}
                  className="flex shrink-0 items-center gap-1 rounded border border-white/15 px-1.5 py-1 font-mono text-[9px] text-[#00B7FF] hover:bg-[#151515]"
                >
                  <TrendingUp className="h-3 w-3" /> EARNS
                </button>
              </div>
            ))}
          </div>
          <div className="mt-1 flex flex-wrap gap-1">
            {DISPLAY_CURRENCIES.filter((c) => c.kind === 'fiat').map((c) => (
              <button
                key={c.code}
                type="button"
                onClick={() => selectReal(c.code)}
                className="rounded border border-white/15 px-1.5 py-0.5 font-mono text-[10px] text-[#B8B8B8] hover:bg-[#202020]"
              >
                {c.code}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setAccountsOpen(true);
                setOpen(false);
              }}
              className="rounded border border-[#00B7FF]/40 px-1.5 py-0.5 font-mono text-[10px] text-[#00B7FF] hover:bg-[#202020]"
            >
              WALLET / ACCOUNTS
            </button>
          </div>

          <div className="mt-2 flex gap-1">
            <button
              type="button"
              onClick={() => setDetail({ mode: 'info', code: pinnedCurrency })}
              className="flex items-center gap-1.5 rounded-lg border border-white/15 px-2 py-1.5 text-[11px] text-white hover:bg-[#202020]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#00B7FF]" /> Currency info
            </button>
            <button
              type="button"
              onClick={() => setDetail({ mode: 'earns', code: pinnedCurrency })}
              className="flex items-center gap-1.5 rounded-lg border border-white/15 px-2 py-1.5 text-[11px] text-white hover:bg-[#202020]"
            >
              <TrendingUp className="h-3.5 w-3.5 text-[#00B7FF]" /> How {pinnedCurrency} earns on MTI6
            </button>
          </div>
          {detail && detail.mode === 'info' && (
            <div className="mt-2 rounded-lg border border-white/15 bg-[#151515] p-2.5">
              <div className="mb-1 font-semibold text-white">
                {detail.code} · {currencyOf(detail.code).name}
              </div>
              <p className="text-[11px] leading-relaxed text-[#B8B8B8]">
                {currencyOf(detail.code).info}
              </p>
              <p className="mt-2 font-mono text-[10px] text-[#B8B8B8]">
                HOLDINGS:{' '}
                {BALANCE_TRUTH_LABEL[
                  balanceTruth({
                    code: detail.code,
                    kind: currencyOf(detail.code).kind,
                    watchSaved: !!watchAddress,
                  })
                ]}
                {watchAddress && currencyOf(detail.code).kind === 'crypto'
                  ? ' — watch-wallet balances read on the Swap Desk'
                  : ''}
              </p>
              <button
                type="button"
                onClick={() => setDetail(null)}
                className="mt-2 w-full rounded-lg px-2 py-1.5 text-left text-[#B8B8B8] hover:bg-[#202020]"
              >
                ← Back
              </button>
            </div>
          )}
          {detail && detail.mode === 'earns' && (
            <div className="mt-2 rounded-lg border border-white/15 bg-[#151515] p-2.5">
              <div className="mb-1 font-semibold text-white">
                How {detail.code} earns on MTI6
              </div>
              <div className="mb-2 text-[11px] text-[#B8B8B8]">
                Catalogue routes in {currencyOf(detail.code).earnWorld}:
              </div>
              <div className="flex flex-wrap gap-1">
                {currencyOf(detail.code).earnRoutes.map((r) => (
                  <span
                    key={r}
                    className="rounded border border-white/15 bg-[#101010] px-1.5 py-0.5 text-[10px] text-white"
                  >
                    {r}
                  </span>
                ))}
              </div>
              <p className="mt-2 text-[10px] leading-relaxed text-[#B8B8B8]">
                Routes are catalogue entries — nothing is live. Feeds are NOT_CONNECTED and
                execution is DISABLED, so no earnings are claimed for {detail.code} yet.
              </p>
              <button
                type="button"
                onClick={() => setDetail(null)}
                className="mt-1 w-full rounded-lg px-2 py-1.5 text-left text-[#B8B8B8] hover:bg-[#202020]"
              >
                ← Back
              </button>
            </div>
          )}

          {/* FAKE / PAPER */}
          <div className={`${micro} mt-4 text-[#FFB020]`}>FAKE MONEY — PAPER / SIMULATION</div>
          <p className="mt-1 text-[11px] leading-snug text-[#B8B8B8]">
            Set any amount of any crypto. Feeds the simulator only — labelled PAPER, never a
            balance, never spendable, execution stays disabled.
          </p>
          <div className="mt-2 flex flex-wrap gap-1">
            {PAPER_QUICK_ASSETS.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAssetInput(a)}
                className={`rounded border px-1.5 py-0.5 font-mono text-[10px] hover:bg-[#202020] ${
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
              className="h-9 w-28 rounded-lg border border-white/15 bg-[#050505] px-2.5 text-xs text-white outline-none placeholder:text-[#B8B8B8]/60"
            />
            <input
              aria-label="Paper crypto symbol"
              value={assetInput}
              onChange={(e) => setAssetInput(e.target.value.toUpperCase())}
              placeholder="CRYPTO"
              className="h-9 w-24 rounded-lg border border-white/15 bg-[#050505] px-2.5 font-mono text-xs uppercase text-white outline-none placeholder:text-[#B8B8B8]/60"
            />
          </div>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={usePaper}
              className="flex min-h-[40px] flex-1 items-center justify-center rounded-lg bg-[#FFB020] px-3 font-mono text-[10px] font-bold text-black"
            >
              USE FAKE MONEY (PAPER)
            </button>
            <button
              type="button"
              onClick={() => selectReal(pinnedCurrency)}
              className="flex min-h-[40px] items-center justify-center rounded-lg border border-white/15 px-3 font-mono text-[10px] text-white hover:bg-[#202020]"
            >
              USE REAL
            </button>
          </div>
          {msg && <p className="mt-2 text-[11px] leading-snug text-[#B8B8B8]">{msg}</p>}
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-2 w-full rounded-lg px-2 py-1.5 text-left text-[#B8B8B8] hover:bg-[#202020]"
          >
            ✕ Close
          </button>
        </div>
      )}
    </div>
  );
}
