/* Swap Desk panel (v210) — the wallet leg of the execution
 * track on the Crypto Market (trading) screen. Owner decisions
 * D1 (execution YES) + D2 FINAL (DEX only, no KYC venue),
 * 2026-11-24. The desk prepares and records; it never signs,
 * broadcasts, or holds keys — signing happens in Daniel's own
 * wallet via the sign handoff (v211: live Honeypot.is security
 * gate + fresh quote + the venue's own interface). Fetch
 * discipline matches the app: quotes and balances load on
 * button press only, through the governed live-data chains,
 * and every figure carries its provenance. F2 (v247): a radar
 * strip prepares a swap from a Money Radar candidate
 * (prepareFromCandidate in src/swap-desk.ts) — same ladder,
 * same approval, same handoff gate. */
import React, { useEffect, useState } from 'react';
import {
  SWAP_DESK_LAW,
  DESK_CAPITAL_BOUNDARY_USD,
  CANDIDATE_DEFAULT_AMOUNT_USD,
  loadWatchWallet,
  saveWatchWallet,
  clearWatchWallet,
  loadPreparedSwaps,
  prepareSwap,
  prepareFromCandidate,
  approvePreparedSwap,
  handoffSwap,
  swappableOn,
  type DeskNetwork,
  type PreparedSwap,
  type WatchWallet,
} from '../swap-desk';
import { listRadarCandidates, type RadarCandidate } from '../money-radar';
import {
  fetchSwapQuote,
  fetchAddressBalances,
  fetchBridgeFee,
  rawFromHuman,
  type Observation,
  type SwapQuote,
  type AddressBalances,
  type BridgeFeeObs,
} from '../live-data';
import { detectInjectedWallets, type InjectedWallet } from '../injected-wallets';
import { connectWalletReadOnly, reownStatus } from '../reown-walletconnect';
import { CapabilityLadderPanel } from './CapabilityLadderPanel';
import { MONEY_BOX_EVENT, loadMoneyBox, moneyBoxContextLabel, type MoneyBoxSelection } from '../money-box';
import { ExecutorPanel } from './ExecutorPanel';
import { SwapDeskWatch, btn, micro } from './SwapDesk-watch';
import { SwapDeskPrepare } from './SwapDesk-prepare';
import { SwapDeskHistory } from './SwapDesk-history';

export const SwapDeskPanel: React.FC = () => {
  const [watch, setWatch] = useState<WatchWallet | null>(() => loadWatchWallet());
  const [watchInput, setWatchInput] = useState('');
  const [balances, setBalances] = useState<Observation<AddressBalances> | null>(null);
  const [balBusy, setBalBusy] = useState(false);
  /* Injected wallets (v220): detected, never connected. */
  const [detected, setDetected] = useState<InjectedWallet[] | null>(null);
  const [scanBusy, setScanBusy] = useState(false);
  /* WalletConnect (Reown): read-only public-address capture into
   * the watch wallet; session disconnects immediately. */
  const [wcBusy, setWcBusy] = useState(false);
  const [wcMsg, setWcMsg] = useState<string | null>(null);
  /* Bridge fee (v221): Across quote for the $50 funding leg. */
  const [bridge, setBridge] = useState<Observation<BridgeFeeObs> | null>(null);
  const [bridgeBusy, setBridgeBusy] = useState(false);
  /* Manual defaults match D3/D6: Base leg, 10 USDC (inside the
   * $50 boundary and the $10/trade D6 cap). Preparation only. */
  const [fromSym, setFromSym] = useState('USDC');
  const [toSym, setToSym] = useState('WETH');
  const [amount, setAmount] = useState('10');
  const [quote, setQuote] = useState<Observation<SwapQuote> | null>(null);
  const [quoteBusy, setQuoteBusy] = useState(false);
  const [prepBusy, setPrepBusy] = useState(false);
  /* F2 (v247) — radar candidates, strongest first. The ranking is
   * the shared helper the BotOperations TEAM LOOP panel uses
   * (listRadarCandidates: evidence count descending); the desk
   * reuses it, it does not re-rank. Selection defaults to the
   * strongest candidate (candidates[0]). */
  const [candidates, setCandidates] = useState<RadarCandidate[]>(() => listRadarCandidates());
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [candidateAmount, setCandidateAmount] = useState(String(CANDIDATE_DEFAULT_AMOUNT_USD));
  const [candidateBusy, setCandidateBusy] = useState(false);
  const selectedCandidate = candidates.find((c) => c.id === selectedCandidateId) ?? candidates[0] ?? null;
  const [msg, setMsg] = useState<string | null>(null);
  const [swaps, setSwaps] = useState<PreparedSwap[]>(() => loadPreparedSwaps());
  const [handoffBusy, setHandoffBusy] = useState<string | null>(null);
  const [handoffBox, setHandoffBox] = useState<{ swap: PreparedSwap; link: string } | null>(null);
  const [network, setNetwork] = useState<DeskNetwork>('base');
  /* Money box context: PAPER selection is labelled here and is
   * NEVER used to prepare/approve/sign — desk defaults stay real. */
  const [moneyBox, setMoneyBox] = useState<MoneyBoxSelection>(() => loadMoneyBox());
  useEffect(() => {
    const onMoneyBox = (e: Event) => {
      const m = (e as CustomEvent<MoneyBoxSelection>).detail;
      if (m) setMoneyBox(m);
    };
    window.addEventListener(MONEY_BOX_EVENT, onMoneyBox);
    return () => window.removeEventListener(MONEY_BOX_EVENT, onMoneyBox);
  }, []);
  const tokensOn = swappableOn(network);

  const switchNetwork = (n: DeskNetwork) => {
    setNetwork(n);
    setQuote(null);
    setBalances(null);
    setMsg(
      n === 'base'
        ? 'Base — the low-fee leg. Same wallet address, same safety gate; quotes run Paraswap → KyberSwap → CoW Swap → Velora → OpenOcean, balances read from the public Base RPC.'
        : 'Ethereum mainnet — quotes run Paraswap → KyberSwap → CoW Swap → Velora → OpenOcean; balances read from Blockscout.',
    );
  };

  const doSaveWatch = () => {
    const w = saveWatchWallet(watchInput);
    if (!w) {
      setMsg('That is not a valid Ethereum address — the watch wallet was not saved.');
      return;
    }
    setWatch(w);
    setWatchInput('');
    setBalances(null);
    setMsg('Watch wallet saved (read-only). Balances are read per network — Blockscout on Ethereum, the public Base RPC on Base; the address is public information, never a key.');
  };

  const doClearWatch = () => {
    clearWatchWallet();
    setWatch(null);
    setBalances(null);
  };

  const doBalances = async () => {
    if (!watch || balBusy) return;
    setBalBusy(true);
    try {
      setBalances(await fetchAddressBalances(watch.address, network, swappableOn('base')));
    } finally {
      setBalBusy(false);
    }
  };

  /* Injected-wallet scan (v220): EIP-6963 + window.ethereum,
   * read-only detection only. No connection is requested, no
   * account is read, nothing is signed. */
  const doScanWallets = async () => {
    if (scanBusy) return;
    setScanBusy(true);
    try {
      setDetected(await detectInjectedWallets());
    } finally {
      setScanBusy(false);
    }
  };

  const doConnectWalletConnect = async () => {
    if (wcBusy) return;
    setWcBusy(true);
    setWcMsg(null);
    try {
      const result = await connectWalletReadOnly();
      if (result.status === 'ADDRESS_CAPTURED' && result.address) {
        const w = saveWatchWallet(result.address);
        if (w) {
          setWatch(w);
          setBalances(null);
        }
      }
      setWcMsg(result.message);
    } finally {
      setWcBusy(false);
    }
  };

  /* Bridge fee (v221): Across quote for $50 USDC Ethereum →
   * Base — the funding leg for the $50 start. A quote only;
   * bridging happens in Daniel's own wallet, never here. */
  const doBridge = async () => {
    if (bridgeBusy) return;
    setBridgeBusy(true);
    try {
      setBridge(await fetchBridgeFee());
    } finally {
      setBridgeBusy(false);
    }
  };

  const doQuote = async () => {
    const from = tokensOn.find((t) => t.symbol === fromSym);
    const to = tokensOn.find((t) => t.symbol === toSym);
    if (!from || !to || quoteBusy) return;
    const raw = rawFromHuman(amount, from.decimals);
    if (!raw) {
      setMsg('Amount is not a valid positive number for this token.');
      return;
    }
    setQuoteBusy(true);
    try {
      setQuote(await fetchSwapQuote(from, to, raw, watch?.address, network));
    } finally {
      setQuoteBusy(false);
    }
  };

  const doPrepare = async () => {
    if (prepBusy) return;
    setPrepBusy(true);
    try {
      const r = await prepareSwap(fromSym, toSym, amount, network);
      if (!r.ok) {
        setMsg(r.error);
        return;
      }
      setSwaps(loadPreparedSwaps());
      setMsg(`Prepared: ${r.swap.fromAmount} ${r.swap.fromSymbol} → ~${r.swap.toAmount} ${r.swap.toSymbol} (quote: ${r.swap.quoteSource ?? 'unknown'}, ${r.swap.quoteStatus}). PREPARED only — approve it below, then SIGN HANDOFF takes it to your wallet.`);
    } finally {
      setPrepBusy(false);
    }
  };

  const doApprove = (id: string) => {
    approvePreparedSwap(id);
    setSwaps(loadPreparedSwaps());
  };

  /* F2 (v247) — prepare a swap from the selected radar candidate.
   * The prepared swap lands in the same list below with the same
   * approve → SIGN HANDOFF flow; the desk records no fills. */
  const doPrepareFromCandidate = async () => {
    if (!selectedCandidate || candidateBusy) return;
    const amountUsd = Number(candidateAmount);
    if (!Number.isFinite(amountUsd) || amountUsd <= 0) {
      setMsg('Candidate amount must be a positive USD number.');
      return;
    }
    setCandidateBusy(true);
    try {
      const r = await prepareFromCandidate(selectedCandidate, { amountUsd });
      if (!r.ok) {
        setMsg(r.error);
        return;
      }
      setSwaps(loadPreparedSwaps());
      setMsg(
        `Prepared from radar candidate ${selectedCandidate.asset}: ${r.swap.fromAmount} ${r.swap.fromSymbol} → ~${r.swap.toAmount} ${r.swap.toSymbol} on ${r.swap.network} (quote: ${r.swap.quoteSource ?? 'unknown'}, ${r.swap.quoteStatus}). PREPARED only — approve it below, then SIGN HANDOFF takes it to your wallet.`,
      );
    } finally {
      setCandidateBusy(false);
    }
  };

  const doHandoff = async (id: string) => {
    if (handoffBusy) return;
    setHandoffBusy(id);
    try {
      const r = await handoffSwap(id);
      if (!r.ok) {
        setMsg(r.error);
        return;
      }
      setSwaps(loadPreparedSwaps());
      setHandoffBox({ swap: r.swap, link: r.link });
      setMsg(`Handoff ready: fresh quote ${r.swap.fromAmount} ${r.swap.fromSymbol} → ~${r.swap.toAmount} ${r.swap.toSymbol} (${r.swap.quoteSource ?? 'unknown'}, ${r.swap.quoteStatus}). Security gate passed — open the venue, compare its numbers with this quote, and sign with your wallet only if they match your intent.`);
    } finally {
      setHandoffBusy(null);
    }
  };

  return (
    <section className="space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
      <div className="flex items-baseline justify-between gap-2">
        <span className={micro}>SWAP DESK — WALLET LEG (D2 · DEX ONLY)</span>
        <span className={micro}>PREPARE → OWNER APPROVAL → YOU SIGN</span>
      </div>
      <div className="flex items-center gap-2">
        <span className={micro}>NETWORK</span>
        {(['ethereum', 'base'] as DeskNetwork[]).map((n) => (
          <button
            key={n}
            type="button"
            className={btn}
            onClick={() => switchNetwork(n)}
            aria-pressed={network === n}
            style={network === n ? { borderColor: '#00B7FF', color: '#FFFFFF' } : undefined}
          >
            {n === 'base' ? 'BASE (LOW FEE)' : 'ETHEREUM'}
          </button>
        ))}
        <span className={micro}>{tokensOn.length} TOKENS ON {network.toUpperCase()}</span>
      </div>

      <SwapDeskWatch
        watch={watch}
        watchInput={watchInput}
        onWatchInputChange={setWatchInput}
        onSaveWatch={doSaveWatch}
        balances={balances}
        balBusy={balBusy}
        onLoadBalances={doBalances}
        onClearWatch={doClearWatch}
        detected={detected}
        scanBusy={scanBusy}
        onScanWallets={doScanWallets}
        wcConfigured={reownStatus() === 'READY'}
        wcBusy={wcBusy}
        wcMsg={wcMsg}
        onConnectWalletConnect={doConnectWalletConnect}
        bridge={bridge}
        bridgeBusy={bridgeBusy}
        onBridge={doBridge}
        network={network}
      />

      <p className={micro} style={moneyBox.source === 'PAPER' ? { color: '#FFB020' } : undefined}>
        MONEY BOX: {moneyBoxContextLabel(moneyBox)}
        {moneyBox.source === 'PAPER'
          ? ' — PAPER CANNOT PREPARE, APPROVE, OR SIGN HERE; SWITCH THE TOP BOX TO REAL FOR THE DESK.'
          : ''}
      </p>

      <SwapDeskPrepare
        network={network}
        tokensOn={tokensOn}
        fromSym={fromSym}
        toSym={toSym}
        amount={amount}
        onFromSymChange={setFromSym}
        onToSymChange={setToSym}
        onAmountChange={setAmount}
        quote={quote}
        quoteBusy={quoteBusy}
        prepBusy={prepBusy}
        onGetQuote={doQuote}
        onPrepare={doPrepare}
        candidates={candidates}
        selectedCandidate={selectedCandidate}
        selectedCandidateId={selectedCandidateId}
        onSelectedCandidateChange={setSelectedCandidateId}
        candidateAmount={candidateAmount}
        onCandidateAmountChange={setCandidateAmount}
        candidateBusy={candidateBusy}
        onPrepareFromCandidate={doPrepareFromCandidate}
        onRefreshCandidates={() => setCandidates(listRadarCandidates())}
        msg={msg}
      />

      <SwapDeskHistory
        swaps={swaps}
        handoffBusy={handoffBusy}
        handoffBox={handoffBox}
        onApprove={doApprove}
        onHandoff={doHandoff}
      />

      <p className="text-[11px] leading-relaxed text-[#B8B8B8]">{SWAP_DESK_LAW}</p>
      <p className={micro}>
        CAPITAL BOUNDARY (D3): ${DESK_CAPITAL_BOUNDARY_USD} STARTING CAPITAL, SET BY DANIEL 2026-11-24 — A SINGLE STABLECOIN-DENOMINATED PREPARATION ABOVE IT IS REFUSED; EVERY SWAP STILL NEEDS ITS OWN OWNER APPROVAL, AND SIGNING HAPPENS ONLY IN HIS WALLET. QUOTE CHAINS (KEYLESS, PROBED LIVE 2026-11-24): ETHEREUM PARASWAP → KYBERSWAP → COW SWAP · BASE PARASWAP → KYBERSWAP → COW SWAP. SECURITY GATE: EVERY HANDOFF RUNS A LIVE HONEYPOT.IS CHECK ON THE TOKEN YOU WOULD RECEIVE — A HONEYPOT FLAG REFUSES THE HANDOFF.
      </p>

      {/* Capability ladder (v217) — the six-rung permission
          progression from the wallet-infrastructure branch,
          rendered fresh with live states */}
      <CapabilityLadderPanel />

      {/* D6 executor console (v219) — dry-run only: decides
          and logs, never signs */}
      <ExecutorPanel />
    </section>
  );
};
