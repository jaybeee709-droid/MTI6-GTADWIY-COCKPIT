/* Wallet Pipeline panel — watch-only read seams (Lane 3, 2026-12-14).
 * Sits under Wallet Strategy A-D in Our Accounts. The registry there is
 * the address book; this panel is the read pipeline behind it: public
 * keyless RPC balance reads (EVM 7 chains + Solana modeled separately),
 * freshness states, gas-cost seam, risk dimensions, STAR accounting.
 * Ships empty: NOT_CONNECTED until the owner registers a public
 * address. No wallet is fetched/connected/signed with; detection
 * (EIP-6963) names installed wallets only. CAN_EXECUTE = false;
 * EXECUTE disabled. UNKNOWN never renders as 0. Responsive phone /
 * tablet / desktop (1 / 2 / 3 columns, 44px targets). */
import React, { useEffect, useMemo, useState } from 'react';
import { Panel, StatusPill, MonoLine } from './shared';
import { loadRegistry, type RegistryEntry } from '../wallet-strategy';
import { detectInjectedWallets, type InjectedWallet } from '../injected-wallets';
import {
  CAN_EXECUTE, DETECTION_NOTE, EVM_CHAIN_SEAMS, RECORDED_COLLECTIONS,
  RECORDED_SPENDERS, SOLANA_SEAM,
  freshnessFor, ladderLabel, readEvmGasPrice, readEvmNativeBalance,
  readSolanaNativeBalance, splNotConnected, starWalletAccountingByAddress,
  walletRiskDimensions,
  type GasCostRead, type NativeBalanceRead,
} from '../wallet-pipeline';

const btnCls = 'flex min-h-[44px] items-center justify-center rounded-xl border border-white/15 px-3 py-2 font-mono text-[11px] text-white hover:bg-[#202020] disabled:opacity-50';
const micro = 'font-mono text-[10px] tracking-widest text-[#00B7FF]';
const cardCls = 'rounded-xl bg-[#151515] p-3.5';

function toneFor(state: string): 'neutral' | 'warn' | 'bad' | 'live' {
  if (state === 'MEASURED' || state === 'FRESH') return 'live'; // measured/fresh is not verified
  if (state === 'AGING' || state === 'STALE' || state === 'NO_DATA') return 'warn';
  return 'neutral';
}

const ReadCard: React.FC<{ read: NativeBalanceRead }> = ({ read }) => (
  <div className={cardCls}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-sm font-semibold">{read.network}</span>
      <span className="flex gap-1.5">
        <StatusPill status={read.state} tone={toneFor(read.state)} />
        <StatusPill status={read.freshness} tone={toneFor(read.freshness)} />
      </span>
    </div>
    <p className="mt-1.5 font-mono text-sm text-white">
      {read.state === 'MEASURED' && read.amount !== null
        ? `${read.amount} ${read.symbol}`
        : `UNKNOWN ${read.symbol} — never shown as 0`}
    </p>
    <p className="mt-1 text-xs text-[#B8B8B8]">{read.note}</p>
    <p className="mt-1 font-mono text-[10px] text-[#8a8a8a]">
      source: {read.source}
      {read.height !== null ? ` · height ${read.height}` : ''}
      {read.fetchedAt !== null ? ` · read ${new Date(read.fetchedAt).toLocaleTimeString()}` : ''}
    </p>
  </div>
);

export const WalletPipelinePanel: React.FC = () => {
  const [registry, setRegistry] = useState<RegistryEntry[]>(() => loadRegistry());
  const [readsByEntry, setReadsByEntry] = useState<Map<string, NativeBalanceRead[]>>(new Map());
  const reads = useMemo(() => [...readsByEntry.values()].flat(), [readsByEntry]);
  const [gas, setGas] = useState<GasCostRead | null>(null);
  const [busy, setBusy] = useState(false);
  const [detected, setDetected] = useState<InjectedWallet[] | null>(null);
  const [, setTick] = useState(0);

  useEffect(() => {
    let live = true;
    detectInjectedWallets().then((w) => { if (live) setDetected(w); }).catch(() => { if (live) setDetected([]); });
    const t = setInterval(() => {
      setTick((n) => n + 1);
      setRegistry(loadRegistry()); // pick up addresses added in Strategy A above
    }, 30_000);
    return () => { live = false; clearInterval(t); };
  }, []);

  const accounting = useMemo(
    () => starWalletAccountingByAddress(registry, readsByEntry),
    [registry, readsByEntry],
  );
  const risk = useMemo(() => walletRiskDimensions(registry[0] ?? null), [registry]);
  const spl = splNotConnected();

  const runReads = async () => {
    setBusy(true);
    try {
      const grouped = new Map<string, NativeBalanceRead[]>();
      for (const entry of registry) {
        const out: NativeBalanceRead[] = [];
        if (entry.kind === 'SOLANA') {
          out.push(await readSolanaNativeBalance(entry.publicAddress));
        } else {
          for (const seam of EVM_CHAIN_SEAMS) {
            out.push(await readEvmNativeBalance(seam, entry.publicAddress));
          }
        }
        grouped.set(entry.id, out);
      }
      setReadsByEntry(grouped);
    } finally {
      setBusy(false);
    }
  };

  const runGas = async () => {
    setBusy(true);
    try {
      setGas(await readEvmGasPrice(EVM_CHAIN_SEAMS[1])); // Base
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel title="Wallet pipeline — watch-only reads">
      <p className={micro}>{ladderLabel()}</p>
      <p className="mt-2 text-xs text-[#B8B8B8]">
        Read seams behind the Wallet Strategy registry: public keyless RPC balance reads
        across {EVM_CHAIN_SEAMS.length} EVM chains plus Solana (lamports/slots, modeled
        separately), freshness states, a gas-cost seam, and STAR accounting. No wallet is
        connected and nothing can sign — CAN_EXECUTE = {String(CAN_EXECUTE)}.
      </p>

      {registry.length === 0 ? (
        <div className={`mt-3 ${cardCls}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold">Address book</span>
            <StatusPill status="NOT_CONNECTED" tone="neutral" />
          </div>
          <p className="mt-1 text-xs text-[#B8B8B8]">
            No public address registered yet, so every balance read is NOT_CONNECTED and no
            network call is made. Owner step that unlocks live reads: add a public address
            (never a key or phrase) in Wallet Strategy A above — reads then run watch-only
            against public RPC. Balances stay UNKNOWN until measured, never $0.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {EVM_CHAIN_SEAMS.map((s) => (
              <div key={s.network} className="rounded-xl border border-white/10 p-3">
                <p className="text-xs font-semibold">{s.network} · {s.nativeSymbol}</p>
                <p className="mt-1 font-mono text-[10px] text-[#8a8a8a]">eth_getBalance · {s.rpcEndpoints[0]}</p>
                <p className="mt-1 text-xs text-[#B8B8B8]">UNKNOWN — waiting for owner address</p>
              </div>
            ))}
            <div className="rounded-xl border border-white/10 p-3">
              <p className="text-xs font-semibold">Solana · SOL</p>
              <p className="mt-1 font-mono text-[10px] text-[#8a8a8a]">getBalance (lamports) · {SOLANA_SEAM.rpcEndpoints[0]}</p>
              <p className="mt-1 text-xs text-[#B8B8B8]">UNKNOWN — waiting for owner address</p>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={btnCls} disabled={busy} onClick={runReads}>
              {busy ? 'Reading…' : `Read balances watch-only (${registry.length} address${registry.length === 1 ? '' : 'es'})`}
            </button>
          </div>
          {reads.length > 0 && (
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {reads.map((r, i) => (
                <ReadCard key={`${r.network}-${i}`} read={{ ...r, freshness: freshnessFor(r.fetchedAt) }} />
              ))}
            </div>
          )}
        </>
      )}

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className={cardCls}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold">Cost seam — Base gas</span>
            <StatusPill status={gas ? gas.state : 'UNKNOWN'} tone={toneFor(gas?.state ?? 'UNKNOWN')} />
          </div>
          <p className="mt-1.5 font-mono text-sm text-white">
            {gas && gas.state === 'MEASURED' && gas.gasPriceGwei !== null
              ? `${gas.gasPriceGwei} gwei`
              : 'UNKNOWN — cost is never $0'}
          </p>
          <p className="mt-1 text-xs text-[#B8B8B8]">
            {gas ? gas.note : 'Prepared-intent cost stays UNKNOWN until measured here or in the owner wallet at signing.'}
          </p>
          <button type="button" className={`${btnCls} mt-2 w-full`} disabled={busy} onClick={runGas}>
            Read gas price (public RPC, no wallet needed)
          </button>
        </div>

        <div className={cardCls}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold">STAR accounting</span>
            <StatusPill status={registry.length === 0 ? 'NOT_CONNECTED' : 'MEASURED'} tone={registry.length === 0 ? 'neutral' : 'live'} />
          </div>
          <p className="mt-1 text-xs text-[#B8B8B8]">{accounting.note}</p>
          <p className="mt-1 font-mono text-[10px] text-[#8a8a8a]">
            addresses {accounting.aggregate.registeredAddresses} · measured {accounting.aggregate.measuredReads} ·
            unknown {accounting.aggregate.unknownReads} · not-connected {accounting.aggregate.notConnectedReads} ·
            USD UNKNOWN
          </p>
          {accounting.aggregate.measuredBySymbol.map((m) => (
            <p key={m.symbol} className="mt-1 font-mono text-xs text-white">
              {m.total} {m.symbol} <span className="text-[#8a8a8a]">({m.reads} measured read{m.reads === 1 ? '' : 's'} aggregate)</span>
            </p>
          ))}
          {accounting.perAddress.map((a) => (
            <div key={a.entryId} className="mt-2 border-t border-white/10 pt-2">
              <p className="text-xs font-semibold">{a.label} <span className="font-mono text-[10px] text-[#8a8a8a]">{a.kind}</span></p>
              <p className="font-mono text-[10px] text-[#8a8a8a]">coverage: {a.coverage} · USD UNKNOWN</p>
              {a.measuredBySymbol.map((m) => (
                <p key={m.symbol} className="mt-0.5 font-mono text-xs text-white">
                  {m.total} {m.symbol} <span className="text-[#8a8a8a]">({m.reads} measured)</span>
                </p>
              ))}
            </div>
          ))}
        </div>

        <div className={cardCls}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold">Installed wallets (detection only)</span>
            <StatusPill status={detected === null ? 'UNKNOWN' : detected.length ? 'MEASURED' : 'NOT_CONNECTED'} tone="neutral" />
          </div>
          <p className="mt-1 text-xs text-[#B8B8B8]">
            {detected === null
              ? 'Listening for EIP-6963 announcements…'
              : detected.length
                ? `Detected: ${detected.map((w) => w.name).join(', ')}. Naming only — not connected, no account requested, no signature asked.`
                : 'None detected in this browser. Detection never connects anything.'}
          </p>
          <p className="mt-1 text-xs text-[#B8B8B8]">{DETECTION_NOTE}</p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className={cardCls}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold">Allowance exposure</span>
            <StatusPill status={RECORDED_SPENDERS.length === 0 ? 'UNKNOWN' : 'MEASURED'} tone="neutral" />
          </div>
          <p className="mt-1 text-xs text-[#B8B8B8]">
            {RECORDED_SPENDERS.length === 0
              ? 'No recorded spenders yet, so approvals exposure is UNKNOWN — not assumed safe. Owner records approved spender contracts and allowance(owner, spender) reads measure exposure watch-only; unlimited approvals surface by name. Revoke stays PREPARE-only: the owner signs approve(spender, 0) himself, bots never execute.'
              : `${RECORDED_SPENDERS.length} recorded spender(s) watched via eth_call allowance. Revoke is PREPARE-only.`}
          </p>
        </div>

        <div className={cardCls}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold">Token metadata</span>
            <StatusPill status="UNKNOWN" tone="neutral" />
          </div>
          <p className="mt-1 text-xs text-[#B8B8B8]">
            Symbol, name, and decimals read on-chain via eth_call and cached in-session with
            provenance. Human token amounts render only from measured decimals — raw units
            stay raw while decimals are UNKNOWN, never dressed up with a guessed scale.
          </p>
        </div>

        <div className={cardCls}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold">NFT ownership</span>
            <StatusPill status={RECORDED_COLLECTIONS.length === 0 ? 'UNKNOWN' : 'MEASURED'} tone="neutral" />
          </div>
          <p className="mt-1 text-xs text-[#B8B8B8]">
            {RECORDED_COLLECTIONS.length === 0
              ? 'No recorded collections yet, so NFT ownership is UNKNOWN. Owner records a collection contract and ERC-721 balanceOf measures the count watch-only; tokenURI is recorded UNVERIFIED and metadata behind it is never fetched from untrusted URIs.'
              : `${RECORDED_COLLECTIONS.length} recorded collection(s) watched via eth_call balanceOf; tokenURI UNVERIFIED, metadata never fetched.`}
          </p>
        </div>
      </div>

      <div className={`mt-3 ${cardCls}`}>
        <p className={micro}>RISK DIMENSIONS — NO SCORE</p>
        <div className="mt-2 space-y-2">
          {risk.map((d) => (
            <div key={d.id} className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold">{d.label}</p>
                <p className="text-xs text-[#B8B8B8]">{d.detail}</p>
              </div>
              <StatusPill status={d.state} tone={toneFor(d.state)} />
            </div>
          ))}
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold">SPL token accounts</p>
              <p className="text-xs text-[#B8B8B8]">{spl.note}</p>
            </div>
            <StatusPill status={spl.state} tone="neutral" />
          </div>
        </div>
      </div>

      <MonoLine>
        WALLET PIPELINE: {registry.length} ADDRESS{registry.length === 1 ? '' : 'ES'} ·{' '}
        {EVM_CHAIN_SEAMS.length} EVM SEAMS + SOLANA · CAN_EXECUTE=FALSE · EXECUTE DISABLED
      </MonoLine>
    </Panel>
  );
};
