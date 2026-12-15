/* Swap Desk panel — watch section (split from SwapDeskPanel.tsx, Tier A 2026-11-30).
 *
 * SwapDesk-watch.tsx — SwapDeskWatch: bridge-to-Base quote, the
 * read-only watch wallet + balances, and injected-wallet detection.
 * Also the home of the panel's shared style consts (micro / btn /
 * inputCls), which the prepare, history, and core modules import
 * from here so the three one-liners are not duplicated four times.
 */
import React from 'react';
import { SWAPPABLE_TOKENS, type DeskNetwork, type WatchWallet } from '../swap-desk';
import type { Observation, AddressBalances, BridgeFeeObs } from '../live-data';
import { ProvenanceChip } from '../ProvenanceChip';
import { type InjectedWallet } from '../injected-wallets';

export const micro = 'font-mono text-[10px] tracking-widest text-[#8A93A3]';
export const btn =
  'min-h-[44px] rounded-md border border-white/15 bg-white/5 px-2.5 py-1.5 font-mono text-[11px] text-[#E8EAF0] disabled:opacity-40';
export const inputCls =
  'min-h-[44px] w-full rounded-md border border-white/15 bg-black/30 px-2 py-1.5 font-mono text-xs text-[#E8EAF0]';

export const SwapDeskWatch: React.FC<{
  watch: WatchWallet | null;
  watchInput: string;
  onWatchInputChange: (value: string) => void;
  onSaveWatch: () => void;
  balances: Observation<AddressBalances> | null;
  balBusy: boolean;
  onLoadBalances: () => void;
  onClearWatch: () => void;
  detected: InjectedWallet[] | null;
  scanBusy: boolean;
  onScanWallets: () => void;
  wcConfigured: boolean;
  wcBusy: boolean;
  wcMsg: string | null;
  onConnectWalletConnect: () => void;
  bridge: Observation<BridgeFeeObs> | null;
  bridgeBusy: boolean;
  onBridge: () => void;
  network: DeskNetwork;
}> = ({
  watch,
  watchInput,
  onWatchInputChange,
  onSaveWatch,
  balances,
  balBusy,
  onLoadBalances,
  onClearWatch,
  detected,
  scanBusy,
  onScanWallets,
  wcConfigured,
  wcBusy,
  wcMsg,
  onConnectWalletConnect,
  bridge,
  bridgeBusy,
  onBridge,
  network,
}) => {
  const heldCatalogued = (balances?.value?.tokens ?? []).filter((t) =>
    SWAPPABLE_TOKENS.some((s) => s.address.toLowerCase() === t.address.toLowerCase()),
  );
  const heldOther = (balances?.value?.tokens ?? []).length - heldCatalogued.length;

  return (
    <>
      {/* Bridge to Base — Across (v221) */}
      <div className="space-y-1.5">
        <div className={micro}>BRIDGE TO BASE (ACROSS) — THE $50 FUNDING LEG</div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={btn} onClick={onBridge} disabled={bridgeBusy}>
            {bridgeBusy ? 'LOADING…' : 'QUOTE $50 USDC → BASE'}
          </button>
          {bridge && bridge.value && (
            <span className="font-mono text-[11px] text-[#E8EAF0]">
              FEE ${bridge.value.feeUsd === null ? '—' : bridge.value.feeUsd.toFixed(2)} · YOU RECEIVE $
              {bridge.value.outputUsd === null ? '—' : bridge.value.outputUsd.toFixed(2)} · ~
              {bridge.value.fillTimeSec === null ? '—' : bridge.value.fillTimeSec}S
            </span>
          )}
          {bridge && !bridge.value && (
            <span className={micro}>BRIDGE FEE: NO_DATA — ACROSS DID NOT ANSWER</span>
          )}
        </div>
        <div className={micro}>A QUOTE ONLY — BRIDGING HAPPENS IN YOUR OWN WALLET, NEVER HERE.</div>
        {bridge && <ProvenanceChip obs={bridge} compact />}
      </div>

      {/* Watch wallet — read-only */}
      <div className="space-y-1.5">
        <div className={micro}>WATCH WALLET (READ-ONLY)</div>
        {watch ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="break-all font-mono text-[11px] text-[#E8EAF0]">{watch.address}</span>
            <button type="button" className={btn} onClick={onLoadBalances} disabled={balBusy}>
              {balBusy ? 'LOADING…' : 'LOAD BALANCES'}
            </button>
            <button
              type="button"
              className={btn}
              onClick={onClearWatch}
            >
              CLEAR
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <input
              className={inputCls}
              placeholder="Your public wallet address (0x…)"
              value={watchInput}
              onChange={(e) => onWatchInputChange(e.target.value)}
              aria-label="Watch wallet address"
            />
            <button type="button" className={btn} onClick={onSaveWatch}>
              SAVE
            </button>
          </div>
        )}
        {!watch && (
          <div className={micro}>
            BALANCES: NOT CONNECTED — NO WATCH WALLET SAVED (NOT $0.00, NOT INVENTED)
          </div>
        )}
        {watch && !balances && !balBusy && (
          <div className={micro}>
            BALANCES: DATA UNAVAILABLE — WATCH WALLET SAVED, NOT READ YET. PRESS LOAD BALANCES.
          </div>
        )}
        {balances && (
          <div className="space-y-1">
            {balances.value ? (
              <>
                <div className={micro}>BALANCES: KNOWN — MEASURED ON {network.toUpperCase()}</div>
                <div className="font-mono text-[11px] text-[#E8EAF0]">
                  ETH {balances.value.eth ?? 'DATA UNAVAILABLE'}
                  {heldCatalogued.map((t) => (
                    <span key={t.address}> · {t.symbol} {t.amount}</span>
                  ))}
                </div>
                {heldOther > 0 && (
                  <div className={micro}>
                    + {heldOther} OTHER TOKEN{heldOther === 1 ? '' : 'S'} NOT IN THE CATALOGUE — HELD, NOT PRICED HERE
                  </div>
                )}
              </>
            ) : (
              <div className={micro}>BALANCES: DATA UNAVAILABLE — READ ATTEMPTED, {network === 'base' ? 'THE BASE RPC' : 'BLOCKSCOUT'} DID NOT ANSWER (NOT $0.00)</div>
            )}
            <ProvenanceChip obs={balances} compact />
          </div>
        )}
      </div>

      {/* Detected wallets — read-only (v220) */}
      <div className="space-y-1.5">
        <div className={micro}>DETECTED WALLETS (READ-ONLY — NO CONNECTION)</div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={btn} onClick={onScanWallets} disabled={scanBusy}>
            {scanBusy ? 'SCANNING…' : 'SCAN FOR WALLETS'}
          </button>
          {detected !== null && detected.length === 0 && (
            <span className={micro}>
              NO INJECTED WALLET FOUND IN THIS BROWSER — METAMASK, COINBASE WALLET AND OTHERS APPEAR HERE WHEN
              INSTALLED. NO SIGN-IN, NO SIGNATURE.
            </span>
          )}
          {detected !== null &&
            detected.map((w) => (
              <span key={w.name} className="font-mono text-[11px] text-[#E8EAF0]">
                {w.name} · READ-ONLY — NOT CONNECTED
              </span>
            ))}
        </div>
        <div className={micro}>
          DETECTION ONLY — NOTHING CONNECTS, NOTHING IS READ. SIGNING ALWAYS HAPPENS IN YOUR OWN WALLET.
        </div>
      </div>

      {/* WalletConnect (Reown) — read-only address capture */}
      <div className="space-y-1.5">
        <div className={micro}>WALLETCONNECT — MAJOR WALLETS (READ-ONLY ADDRESS)</div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className={btn}
            onClick={onConnectWalletConnect}
            disabled={wcBusy || !wcConfigured}
          >
            {wcBusy ? 'CONNECTING…' : 'CONNECT WALLET — READ-ONLY'}
          </button>
          {!wcConfigured && (
            <span className={micro}>
              NOT_CONFIGURED — VITE_MTI6_REOWN_PROJECT_ID IS NOT SET IN NETLIFY YET
            </span>
          )}
        </div>
        <div className={micro}>
          METAMASK · COINBASE WALLET · TRUST · RAINBOW AND OTHER WALLETCONNECT WALLETS VIA QR OR DEEP LINK. THE
          SESSION REQUESTS READ-ONLY METHODS ONLY, CAPTURES YOUR PUBLIC ADDRESS INTO THE WATCH WALLET, THEN
          DISCONNECTS. NO SEED PHRASE, NO PRIVATE KEY, NO SIGNING.
        </div>
        {wcMsg && <div className={micro}>{wcMsg}</div>}
      </div>
    </>
  );
};
