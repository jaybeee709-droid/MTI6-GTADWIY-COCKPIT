/* Wallet live-prep (lane wallet-live2, base 3206abf, 2026-12-16).
 *
 * Watch-only PREP only. This module maps the wallet registry's
 * chains (wallet-strategy EVM_NETWORKS + Solana, chain seams from
 * wallet-pipeline) onto the server gateway read actions that
 * already exist, and prepares — never sends — a read request for
 * an owner-supplied PUBLIC address.
 *
 * Truth at prep time:
 *  - No address is recorded anywhere in MTI6 and none is invented
 *    here: with no supplied address every amount is NO_DATA
 *    (null, never $0.00, never 0).
 *  - Alchemy / Etherscan / Helius key seams are NAMES ONLY
 *    (ALCHEMY_API_KEY, ETHERSCAN_API_KEY, MTI6_HELIUS_API_KEY,
 *    server-only per api-key-seam-inventory). Stored state is
 *    UNKNOWN — this lane checked no dashboard — and even a stored
 *    key's ceiling claim is KEY_STORED, not CONNECTED. No leg is
 *    called by this module: called:false on every leg, no fetch.
 *  - Gateway truth (netlify/functions/mti6-proxy-fx-onchain.mjs +
 *    mti6-proxy-helius.mjs): onchain.nativeBalance serves network
 *    "ethereum" | "base" only (Alchemy -> Etherscan -> keyless
 *    public RPC); solana.balance serves Solana (Helius -> keyless
 *    public RPC). The other five registry EVM chains have a
 *    client public-RPC seam in wallet-pipeline but NO gateway
 *    leg, so they prep as NOT_CONNECTED here — never dressed up
 *    as wired.
 *  - EXECUTE is disabled by design: CAN_EXECUTE=false,
 *    canExecute:false on every result. No signing, broadcasting,
 *    approving, or money movement exists in this module; a
 *    prepared read is PREPARED_NOT_CALLED, and preparation of
 *    anything spendable still caps at PREPARED_NOT_EXECUTED.
 */
import { API_KEY_SEAMS } from './api-key-seam-inventory';
import {
  CAN_EXECUTE, EVM_CHAIN_SEAMS, EXECUTE_STATE, SOLANA_SEAM,
} from './wallet-pipeline';
import { checkPublicAddress, EVM_NETWORKS, SOLANA_NETWORK } from './wallet-strategy';

export const WALLET_LIVE_PREP_DATE = '2026-12-16';

export interface WalletReadLeg {
  /** Ordered fallback position within the gateway handler. */
  order: number;
  provider: 'Alchemy' | 'Etherscan' | 'Helius' | 'public-rpc';
  /** Env var NAME only for keyed legs; null for keyless public RPC. */
  envName: string | null;
  keyed: boolean;
  /** This lane measured no dashboard state. */
  storedState: 'UNKNOWN' | 'NOT_APPLICABLE';
  /** A stored key alone can never claim more than this. */
  claimCeiling: 'KEY_STORED' | 'NOT_APPLICABLE';
  /** Stored-not-called: prep never calls any leg. */
  called: false;
  /** Read method the server leg uses. No signing method exists. */
  readMethod: string;
}

export interface WalletChainPrep {
  network: string;
  kind: 'EVM' | 'SOLANA';
  chainId: number | null;
  nativeSymbol: string;
  /** Gateway action, or null when no gateway leg is wired. */
  gatewayAction: 'onchain.nativeBalance' | 'solana.balance' | null;
  /** Server network parameter, where the action takes one. */
  gatewayNetwork: 'ethereum' | 'base' | null;
  state: 'GATEWAY_WIRED_NOT_CALLED' | 'NOT_CONNECTED';
  legs: WalletReadLeg[];
  note: string;
}

function keyedLeg(
  order: number,
  provider: WalletReadLeg['provider'],
  envName: string,
  readMethod: string,
): WalletReadLeg {
  return {
    order, provider, envName, keyed: true,
    storedState: 'UNKNOWN', claimCeiling: 'KEY_STORED',
    called: false, readMethod,
  };
}

function publicRpcLeg(order: number, readMethod: string): WalletReadLeg {
  return {
    order, provider: 'public-rpc', envName: null, keyed: false,
    storedState: 'NOT_APPLICABLE', claimCeiling: 'NOT_APPLICABLE',
    called: false, readMethod,
  };
}

/* Gateway-wired chains, exactly as the server handlers serve them.
 * Host labels mirror mti6-proxy-fx-onchain.mjs NETWORKS publicRpc;
 * no URL here carries a key and none is fetched by this module. */
const GATEWAY_EVM: Record<string, { gatewayNetwork: 'ethereum' | 'base'; publicHosts: string[] }> = {
  Ethereum: { gatewayNetwork: 'ethereum', publicHosts: ['ethereum-rpc.publicnode.com'] },
  Base: { gatewayNetwork: 'base', publicHosts: ['mainnet.base.org', 'base-rpc.publicnode.com'] },
};

export const WALLET_CHAIN_PREP: WalletChainPrep[] = [
  ...EVM_CHAIN_SEAMS.map((seam): WalletChainPrep => {
    const gw = GATEWAY_EVM[seam.network];
    if (!gw) {
      return {
        network: seam.network, kind: 'EVM', chainId: seam.chainId,
        nativeSymbol: seam.nativeSymbol,
        gatewayAction: null, gatewayNetwork: null,
        state: 'NOT_CONNECTED', legs: [],
        note: 'Registry chain with a client public-RPC seam (wallet-pipeline) but no gateway '
          + 'Alchemy/Etherscan leg — the server rejects this network today. Amount NO_DATA.',
      };
    }
    return {
      network: seam.network, kind: 'EVM', chainId: seam.chainId,
      nativeSymbol: seam.nativeSymbol,
      gatewayAction: 'onchain.nativeBalance', gatewayNetwork: gw.gatewayNetwork,
      state: 'GATEWAY_WIRED_NOT_CALLED',
      legs: [
        keyedLeg(1, 'Alchemy', 'ALCHEMY_API_KEY', 'eth_getBalance'),
        keyedLeg(2, 'Etherscan', 'ETHERSCAN_API_KEY', 'account/balance'),
        ...gw.publicHosts.map((host, i) => publicRpcLeg(3 + i, `eth_getBalance via ${host}`)),
      ],
      note: 'Gateway read wired server-side; keys stored-not-called (names only, stored state '
        + 'UNKNOWN). Prep sends nothing; amount stays NO_DATA until a real read is attested.',
    };
  }),
  {
    network: SOLANA_SEAM.network, kind: 'SOLANA', chainId: null,
    nativeSymbol: SOLANA_SEAM.nativeSymbol,
    gatewayAction: 'solana.balance', gatewayNetwork: null,
    state: 'GATEWAY_WIRED_NOT_CALLED',
    legs: [
      keyedLeg(1, 'Helius', 'MTI6_HELIUS_API_KEY', 'getBalance'),
      publicRpcLeg(2, 'getBalance via solana-public-rpc'),
    ],
    note: 'Gateway read wired server-side; key stored-not-called (name only, stored state '
      + 'UNKNOWN). Solana stays lamports/slots, never EVM-shaped. Amount NO_DATA until read.',
  },
];

export type WalletPrepState =
  | 'NO_DATA'               // no public address supplied
  | 'REFUSED'               // secret-shaped or invalid input
  | 'NOT_CONNECTED'         // valid address, chain has no gateway leg / mismatch
  | 'PREPARED_NOT_CALLED';  // request prepared, deliberately not sent

export interface PreparedWatchOnlyRead {
  state: WalletPrepState;
  /** Supplied public address, echoed only when valid; never invented. */
  address: string | null;
  addressInvented: false;
  network: string | null;
  chainId: number | null;
  /** Prep never measures: amount is always NO_DATA / null. */
  amountState: 'NO_DATA';
  amount: null;
  /** The exact gateway request a later, separately authorized
   * read would send. Prepared here, NOT sent. */
  preparedRequest: {
    action: 'onchain.nativeBalance' | 'solana.balance';
    payload: { address: string; network?: 'ethereum' | 'base' };
    readOnly: true;
    sent: false;
  } | null;
  legs: WalletReadLeg[];
  reason: string;
  canExecute: false;
  execution: 'DISABLED';
}

function prepResult(
  partial: Omit<PreparedWatchOnlyRead, 'addressInvented' | 'amountState' | 'amount' | 'canExecute' | 'execution'>,
): PreparedWatchOnlyRead {
  return {
    ...partial,
    addressInvented: false,
    amountState: 'NO_DATA', amount: null,
    canExecute: false, execution: 'DISABLED',
  };
}

/** Prepare (never send) a watch-only native-balance read.
 * Input is an owner-supplied PUBLIC address only; secret-shaped
 * input is refused and never echoed back. EVM default network is
 * Base, matching the server handler default, and is named in the
 * prepared payload so the choice is never silent. */
export function prepareWatchOnlyRead(
  input?: { address?: string | null; network?: string | null },
): PreparedWatchOnlyRead {
  const raw = typeof input?.address === 'string' ? input.address.trim() : '';
  if (!raw) {
    return prepResult({
      state: 'NO_DATA', address: null, network: null, chainId: null,
      preparedRequest: null, legs: [],
      reason: 'No public address supplied and none is recorded in MTI6 — amount NO_DATA '
        + '(never $0.00). Daniel supplies a public address when he wants watch-only reads.',
    });
  }
  const check = checkPublicAddress(raw);
  if (!check.ok) {
    return prepResult({
      state: 'REFUSED', address: null, network: null, chainId: null,
      preparedRequest: null, legs: [],
      reason: check.reason,
    });
  }
  const wanted = typeof input?.network === 'string' && input.network.trim()
    ? input.network.trim()
    : (check.kind === 'SOLANA' ? SOLANA_NETWORK : 'Base');
  const chain = WALLET_CHAIN_PREP.find(
    (c) => c.network.toLowerCase() === wanted.toLowerCase(),
  );
  if (!chain) {
    return prepResult({
      state: 'NOT_CONNECTED', address: raw, network: wanted, chainId: null,
      preparedRequest: null, legs: [],
      reason: `"${wanted}" is not a registry chain (${[...EVM_NETWORKS, SOLANA_NETWORK].join(', ')}). `
        + 'Nothing prepared, amount NO_DATA.',
    });
  }
  if (chain.kind !== check.kind) {
    return prepResult({
      state: 'NOT_CONNECTED', address: raw, network: chain.network, chainId: chain.chainId,
      preparedRequest: null, legs: [],
      reason: `${check.kind} public address does not belong on ${chain.network} (${chain.kind}). `
        + 'Nothing prepared, amount NO_DATA.',
    });
  }
  if (chain.state !== 'GATEWAY_WIRED_NOT_CALLED' || !chain.gatewayAction) {
    return prepResult({
      state: 'NOT_CONNECTED', address: raw, network: chain.network, chainId: chain.chainId,
      preparedRequest: null, legs: chain.legs,
      reason: `${chain.network} has no gateway Alchemy/Etherscan leg wired server-side yet. `
        + 'Watch-only prep only; amount NO_DATA, never $0.00.',
    });
  }
  return prepResult({
    state: 'PREPARED_NOT_CALLED', address: raw, network: chain.network,
    chainId: chain.chainId,
    preparedRequest: {
      action: chain.gatewayAction,
      payload: chain.gatewayNetwork
        ? { address: raw, network: chain.gatewayNetwork }
        : { address: raw },
      readOnly: true, sent: false,
    },
    legs: chain.legs,
    reason: `Watch-only ${chain.gatewayAction} request prepared for ${chain.network} and NOT sent. `
      + 'Key legs are stored-not-called (names only); amount remains NO_DATA until a separately '
      + 'authorized read returns an attested balance. EXECUTE disabled.',
  });
}

export interface WalletLivePrepCensus {
  chains: number;
  gatewayWiredNotCalled: number;
  notConnected: number;
  /** Distinct keyed env-var NAMES across all legs. */
  keyedSeamNames: string[];
  legsCalled: 0;
  amountState: 'NO_DATA';
  addressInvented: false;
  canExecute: false;
  execution: 'DISABLED';
  label: string;
}

export function walletLivePrepCensus(): WalletLivePrepCensus {
  const keyedSeamNames = [...new Set(
    WALLET_CHAIN_PREP.flatMap((c) => c.legs)
      .filter((l) => l.keyed && l.envName)
      .map((l) => l.envName as string),
  )].sort();
  return {
    chains: WALLET_CHAIN_PREP.length,
    gatewayWiredNotCalled: WALLET_CHAIN_PREP.filter((c) => c.state === 'GATEWAY_WIRED_NOT_CALLED').length,
    notConnected: WALLET_CHAIN_PREP.filter((c) => c.state === 'NOT_CONNECTED').length,
    keyedSeamNames,
    legsCalled: 0,
    amountState: 'NO_DATA',
    addressInvented: false,
    canExecute: false,
    execution: 'DISABLED',
    label: 'Watch-only prep: gateway read seams mapped, keys stored-not-called, no address '
      + 'invented, amount NO_DATA (never $0.00). Execution DISABLED.',
  };
}

/** Ordered go-live evidence for a watch-only read. Out-of-order
 * evidence promotes nothing; KEY_STORED is not CONNECTED, and a
 * prepared request is not a read. */
export const WALLET_GO_LIVE_STEPS = [
  'OWNER_SUPPLIES_PUBLIC_ADDRESS',
  'KEY_PRESENCE_CHECKED_SERVER_SIDE',
  'PREVIEW_READ_ATTESTED',
  'PROVENANCE_VERIFIED',
  'LIVE_LABEL_GRANTED',
] as const;
export type WalletGoLiveStep = (typeof WALLET_GO_LIVE_STEPS)[number];

export function evaluateWalletGoLive(evidence: Partial<Record<WalletGoLiveStep, boolean>>): {
  reached: WalletGoLiveStep | null;
  nextStep: WalletGoLiveStep | null;
  mayClaimLive: boolean;
  canExecute: false;
  execution: 'DISABLED';
} {
  let reached: WalletGoLiveStep | null = null;
  for (const step of WALLET_GO_LIVE_STEPS) {
    if (!evidence[step]) break;
    reached = step;
  }
  const idx = reached ? WALLET_GO_LIVE_STEPS.indexOf(reached) : -1;
  return {
    reached,
    nextStep: idx + 1 < WALLET_GO_LIVE_STEPS.length ? WALLET_GO_LIVE_STEPS[idx + 1] : null,
    mayClaimLive: reached === 'LIVE_LABEL_GRANTED',
    canExecute: false,
    execution: 'DISABLED',
  };
}

export function walletLivePrepViolations(): string[] {
  const v: string[] = [];
  if (CAN_EXECUTE !== false) v.push('can-execute-not-false');
  if (EXECUTE_STATE !== 'DISABLED') v.push('execute-state-not-disabled');
  const networks = WALLET_CHAIN_PREP.map((c) => c.network);
  for (const n of [...EVM_NETWORKS, SOLANA_NETWORK]) {
    if (!networks.includes(n)) v.push(`registry-chain-missing:${n}`);
  }
  if (networks.length !== EVM_NETWORKS.length + 1) v.push('chain-count-drift');
  for (const chain of WALLET_CHAIN_PREP) {
    if (chain.gatewayNetwork && chain.gatewayNetwork !== 'ethereum' && chain.gatewayNetwork !== 'base') {
      v.push(`gateway-network-not-served:${chain.network}`);
    }
    if (chain.state === 'GATEWAY_WIRED_NOT_CALLED' && !chain.gatewayAction) {
      v.push(`wired-without-action:${chain.network}`);
    }
    if (chain.state === 'NOT_CONNECTED' && chain.gatewayAction) {
      v.push(`not-connected-with-action:${chain.network}`);
    }
    for (const leg of chain.legs) {
      if (leg.called !== false) v.push(`leg-called:${chain.network}/${leg.provider}`);
      if (leg.keyed) {
        const seam = API_KEY_SEAMS.find((s) => s.envName === leg.envName);
        if (!seam) v.push(`key-seam-unrecorded:${leg.envName}`);
        else if (seam.surface !== 'server-only') v.push(`key-seam-not-server-only:${leg.envName}`);
        if (leg.claimCeiling !== 'KEY_STORED') v.push(`claim-ceiling-raised:${leg.envName}`);
      }
    }
  }
  const census = walletLivePrepCensus();
  if (census.canExecute !== false || census.execution !== 'DISABLED') v.push('census-execution-not-disabled');
  if (census.amountState !== 'NO_DATA') v.push('census-amount-not-no-data');
  return v;
}
