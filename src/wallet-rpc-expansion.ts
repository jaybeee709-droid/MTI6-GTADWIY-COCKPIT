/* Wallet RPC expansion (lane wallet-95, base 3bcdd02, 2026-12-16).
 *
 * Watch-only balance/token reads across every chain the LIVE RPC
 * federation (src/rpc-federation.ts) can actually serve — not just
 * the 8 registry chains wallet-live-prep maps onto the gateway.
 * Chains are DERIVED from RPC_FEDERATION at module load, never
 * hand-copied here, so a federation change flows through and a
 * chain the federation does not carry is never invented.
 *
 * Truth discipline:
 *  - No public address is recorded in MTI6 and none is invented
 *    here. No address => NO_DATA, amount null (never $0.00, never
 *    0), zero network calls. A MEASURED zero is the string "0"
 *    with state MEASURED — a different fact from NO_DATA.
 *  - Only federation endpoints PROBE_VERIFIED_<date> are
 *    read-ready. RECORDED_UNVERIFIED chains are catalogued as
 *    UNVERIFIED_NOT_CALLED and are never fetched until a measured
 *    re-probe promotes them in the federation itself.
 *  - Non-EVM/non-Solana federation families (REST tips, NEAR,
 *    Polkadot, Bitcoin Esplora), keyed legs, and the planned VPS
 *    node have no balance method modeled here: catalogued as
 *    excluded/NOT_CONNECTED, never dressed up as wallet reads.
 *  - Native symbol/decimals are asserted ONLY where an existing
 *    seam records them (wallet-pipeline EVM_CHAIN_SEAMS by chainId,
 *    Solana lamports). Every other EVM chain reports rawUnits
 *    with amount/symbol/decimals null — raw is never dressed up
 *    as a human amount.
 *  - Reads only, by allowlist: eth_chainId (identity anchor,
 *    checked before any balance is trusted), eth_getBalance,
 *    eth_call (ERC-20 balanceOf), eth_blockNumber, Solana
 *    getBalance / getTokenAccountsByOwner. The internal RPC
 *    helper refuses any method outside that list. No signing,
 *    no seed/key input (secret-shaped input is REFUSED and never
 *    echoed), no broadcast, no approval, no money movement.
 *  - EXECUTE is disabled by design: walletRpcCanExecute()
 *    always returns false, canExecute:false on every result.
 */
import { RPC_FEDERATION, type RpcEndpoint } from './rpc-federation';
import {
  CAN_EXECUTE, EVM_CHAIN_SEAMS, EXECUTE_STATE, erc20BalanceOfCallData,
  rawToDecimal, type FetchFn,
} from './wallet-pipeline';
import { checkPublicAddress } from './wallet-strategy';

export const WALLET_RPC_EXPANSION_DATE = '2026-12-16';

/** Permanent. Nothing in this module can execute a transaction. */
export function walletRpcCanExecute(): false {
  return false;
}

/** The complete read-method allowlist. Anything else is refused
 * before a request is built — there is no signing/broadcast path. */
export const WALLET_READ_METHODS = [
  'eth_chainId', 'eth_getBalance', 'eth_call', 'eth_blockNumber',
  'getBalance', 'getTokenAccountsByOwner',
] as const;
export type WalletReadMethod = (typeof WALLET_READ_METHODS)[number];

export type WalletRpcChainState =
  | 'READ_READY_WATCH_ONLY'   // probe-verified federation endpoint(s)
  | 'UNVERIFIED_NOT_CALLED';  // recorded only; re-probe must promote

export interface WalletRpcChain {
  chain: string;
  kind: 'EVM' | 'SOLANA';
  chainId: number | null;
  tier: RpcEndpoint['tier'];
  state: WalletRpcChainState;
  /** Federation endpoint ids, primary/fallback order preserved. */
  endpointIds: string[];
  /** Public keyless URLs from the federation (never a key). */
  endpoints: string[];
  /** Asserted only from an existing seam; otherwise null. */
  nativeSymbol: string | null;
  nativeDecimals: number | null;
  readMethods: WalletReadMethod[];
  note: string;
}

const ROLE_ORDER: Record<RpcEndpoint['role'], number> = {
  primary: 0, fallback: 1, observation: 2,
};

function deriveChains(): WalletRpcChain[] {
  const byChain = new Map<string, RpcEndpoint[]>();
  for (const ep of RPC_FEDERATION) {
    if ((ep.family !== 'evm' && ep.family !== 'solana') || !ep.url) continue;
    const list = byChain.get(ep.chain) ?? [];
    list.push(ep);
    byChain.set(ep.chain, list);
  }
  const chains: WalletRpcChain[] = [];
  for (const [chain, eps] of byChain) {
    const ordered = [...eps].sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role]);
    const first = ordered[0];
    const kind = first.family === 'solana' ? 'SOLANA' : 'EVM';
    const verified = ordered.some((e) => e.state.startsWith('PROBE_VERIFIED_'));
    const seam = kind === 'EVM'
      ? EVM_CHAIN_SEAMS.find((s) => s.chainId === first.chainId)
      : undefined;
    chains.push({
      chain,
      kind,
      chainId: first.chainId,
      tier: first.tier,
      state: verified ? 'READ_READY_WATCH_ONLY' : 'UNVERIFIED_NOT_CALLED',
      /* Only probe-verified endpoints are ever called; an
       * unverified chain keeps its URL catalogued for the
       * re-probe but the read path below refuses it. */
      endpointIds: (verified
        ? ordered.filter((e) => e.state.startsWith('PROBE_VERIFIED_'))
        : ordered).map((e) => e.id),
      endpoints: (verified
        ? ordered.filter((e) => e.state.startsWith('PROBE_VERIFIED_'))
        : ordered).map((e) => e.url as string),
      nativeSymbol: kind === 'SOLANA' ? 'SOL' : (seam?.nativeSymbol ?? null),
      nativeDecimals: kind === 'SOLANA' ? 9 : (seam?.nativeDecimals ?? null),
      readMethods: kind === 'SOLANA'
        ? ['getBalance', 'getTokenAccountsByOwner']
        : ['eth_chainId', 'eth_getBalance', 'eth_call', 'eth_blockNumber'],
      note: verified
        ? 'Probe-verified federation endpoint(s); watch-only reads, identity-anchored by chainId where EVM.'
        : 'Recorded in the federation but NOT probe-verified — catalogued, never called, amount NO_DATA until a measured re-probe promotes it.',
    });
  }
  return chains;
}

/** Every EVM/Solana chain the federation carries, derived live. */
export const WALLET_RPC_CHAINS: WalletRpcChain[] = deriveChains();

/** Federation entries with no wallet-balance method modeled here. */
export const WALLET_RPC_EXCLUDED: {
  id: string; chain: string; family: RpcEndpoint['family'];
  state: 'NOT_CONNECTED'; reason: string;
}[] = RPC_FEDERATION
  .filter((e) => e.family !== 'evm' && e.family !== 'solana')
  .map((e) => ({
    id: e.id, chain: e.chain, family: e.family,
    state: 'NOT_CONNECTED' as const,
    reason: e.family === 'keyed'
      ? 'Keyed server-only leg — read via its gateway action, never from this client module.'
      : e.family === 'planned'
        ? 'Self-hosted node PLANNED — no server exists yet.'
        : 'Observation/status surface only; no watch-only balance method modeled for this family.',
  }));

export function findWalletRpcChain(name: string): WalletRpcChain | null {
  const wanted = name.trim().toLowerCase();
  return WALLET_RPC_CHAINS.find((c) => c.chain.toLowerCase() === wanted) ?? null;
}

/* ---------------- read result model ---------------- */

export type WalletRpcReadState =
  | 'MEASURED'        // a real read answered; "0" here is a measured zero
  | 'NO_DATA'         // no address, or read failed/untrusted — amount null
  | 'REFUSED'         // secret-shaped / invalid input, never echoed
  | 'NOT_CONNECTED';  // unknown chain, kind mismatch, or unverified chain

export interface WalletRpcRead {
  state: WalletRpcReadState;
  chain: string | null;
  kind: 'EVM' | 'SOLANA' | null;
  chainId: number | null;
  /** Supplied public address, echoed only when valid; never invented. */
  address: string | null;
  addressInvented: false;
  /** Token contract (EVM) / mint (Solana); null for native reads. */
  tokenRef: string | null;
  /** Human amount only when decimals are asserted/measured. */
  amount: string | null;
  amountState: 'MEASURED' | 'NO_DATA';
  rawUnits: string | null;
  symbol: string | null;
  decimals: number | null;
  /** EVM block number / Solana slot at read time; null if unknown. */
  height: number | null;
  fetchedAt: number | null;
  source: string;
  reason: string;
  canExecute: false;
  execution: 'DISABLED';
}

function readResult(
  partial: Omit<WalletRpcRead, 'addressInvented' | 'amountState' | 'canExecute' | 'execution'>,
): WalletRpcRead {
  return {
    ...partial,
    addressInvented: false,
    amountState: partial.state === 'MEASURED' ? 'MEASURED' : 'NO_DATA',
    canExecute: false,
    execution: 'DISABLED',
  };
}

function blank(
  state: WalletRpcReadState, reason: string,
  extra: Partial<WalletRpcRead> = {},
): WalletRpcRead {
  return readResult({
    state, chain: null, kind: null, chainId: null, address: null,
    tokenRef: null, amount: null, rawUnits: null, symbol: null,
    decimals: null, height: null, fetchedAt: null, source: 'none',
    reason, ...extra,
  });
}

/* ---------------- allowlisted JSON-RPC ---------------- */

const defaultFetch: FetchFn = (url, init) => fetch(url, init) as ReturnType<FetchFn>;

async function readRpc(
  endpoints: string[], method: WalletReadMethod, params: unknown[],
  fetchFn: FetchFn,
): Promise<{ result: unknown; endpoint: string } | { error: string }> {
  if (!(WALLET_READ_METHODS as readonly string[]).includes(method)) {
    return { error: `method ${method} is not on the watch-only allowlist — refused locally` };
  }
  let lastWhy = 'no endpoint answered';
  for (const endpoint of endpoints) {
    try {
      const res = await fetchFn(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
      });
      if (!res.ok) { lastWhy = `HTTP ${res.status}`; continue; }
      const body = (await res.json()) as { result?: unknown; error?: { message?: string } };
      if (body && 'result' in body) return { result: body.result, endpoint };
      lastWhy = body?.error?.message ?? 'malformed JSON-RPC reply';
    } catch (e) {
      lastWhy = e instanceof Error ? e.message : 'network error';
    }
  }
  return { error: lastWhy };
}

/** Validate address + chain before ANY network call. Returns the
 * chain to read, or the honest non-measured result to return. */
function gate(
  address: string | null | undefined, chainName: string,
  tokenRef: string | null,
): { chain: WalletRpcChain; address: string } | { refusal: WalletRpcRead } {
  const raw = typeof address === 'string' ? address.trim() : '';
  if (!raw) {
    return {
      refusal: blank('NO_DATA',
        'No public address supplied and none is recorded in MTI6 — amount NO_DATA '
        + '(never $0.00, never 0). Daniel supplies a public address for watch-only reads.',
        { tokenRef }),
    };
  }
  const check = checkPublicAddress(raw);
  if (!check.ok) {
    return { refusal: blank('REFUSED', check.reason, { tokenRef }) };
  }
  const chain = findWalletRpcChain(chainName);
  if (!chain) {
    return {
      refusal: blank('NOT_CONNECTED',
        `"${chainName}" is not an EVM/Solana chain in the live RPC federation — `
        + 'nothing read, amount NO_DATA.', { address: raw, tokenRef }),
    };
  }
  const base = {
    chain: chain.chain, kind: chain.kind, chainId: chain.chainId,
    address: raw, tokenRef, symbol: chain.nativeSymbol,
    decimals: chain.nativeDecimals,
  };
  if (chain.kind !== check.kind) {
    return {
      refusal: blank('NOT_CONNECTED',
        `${check.kind} public address does not belong on ${chain.chain} (${chain.kind}). `
        + 'Nothing read, amount NO_DATA.', base),
    };
  }
  if (chain.state !== 'READ_READY_WATCH_ONLY') {
    return {
      refusal: blank('NOT_CONNECTED',
        `${chain.chain} is recorded in the federation but not probe-verified — `
        + 'never called until a measured re-probe promotes it. Amount NO_DATA.', base),
    };
  }
  return { chain, address: raw };
}

function chainBase(chain: WalletRpcChain, address: string, tokenRef: string | null) {
  return {
    chain: chain.chain, kind: chain.kind, chainId: chain.chainId,
    address, tokenRef,
  };
}

/** EVM identity anchor: the endpoint must answer the federation
 * chainId before any balance from it is trusted. */
async function anchorEvm(
  chain: WalletRpcChain, fetchFn: FetchFn,
): Promise<{ endpoint: string } | { error: string }> {
  /* Lane09 failover: try each leg in order; a dead or
   * chainId-mismatched leg falls through to the next, and the
   * caller pins balance/block reads to the anchored leg only —
   * never a balance from an unanchored leg. */
  let lastWhy = 'no endpoint answered';
  for (const endpoint of chain.endpoints) {
    const id = await readRpc([endpoint], 'eth_chainId', [], fetchFn);
    if ('error' in id || typeof id.result !== 'string') {
      lastWhy = 'error' in id ? id.error : 'unexpected eth_chainId shape';
      continue;
    }
    let seen: bigint;
    try { seen = BigInt(id.result); } catch { lastWhy = 'unparseable eth_chainId'; continue; }
    if (chain.chainId === null || seen !== BigInt(chain.chainId)) {
      lastWhy = `chainId mismatch: answered ${seen}, federation says ${chain.chainId}`;
      continue;
    }
    return { endpoint };
  }
  return { error: lastWhy };
}

/* ---------------- native balance reads ---------------- */

export async function readWalletNativeBalance(
  input: { address?: string | null; chain: string },
  fetchFn: FetchFn = defaultFetch,
  now = Date.now(),
): Promise<WalletRpcRead> {
  const gated = gate(input.address, input.chain, null);
  if ('refusal' in gated) return gated.refusal;
  const { chain, address } = gated;
  const base = chainBase(chain, address, null);

  if (chain.kind === 'SOLANA') {
    const bal = await readRpc(chain.endpoints, 'getBalance', [address], fetchFn);
    const result = 'error' in bal ? null
      : (bal.result as { value?: unknown; context?: { slot?: unknown } } | null);
    if (!result || typeof result.value !== 'number'
      || !Number.isSafeInteger(result.value) || result.value < 0) {
      return blank('NO_DATA',
        `Solana getBalance gave no usable answer (${'error' in bal ? bal.error : 'unexpected shape'}) `
        + '— amount NO_DATA, never 0.',
        { ...base, symbol: 'SOL', decimals: 9, source: 'public RPC' });
    }
    const lamports = BigInt(result.value);
    return readResult({
      ...base, state: 'MEASURED',
      amount: rawToDecimal(lamports, 9), rawUnits: lamports.toString(),
      symbol: 'SOL', decimals: 9,
      height: typeof result.context?.slot === 'number' ? result.context.slot : null,
      fetchedAt: now, source: 'endpoint' in bal ? bal.endpoint : 'public RPC',
      reason: 'Measured via federation public RPC (getBalance, lamports). Watch-only: no connection, no signature.',
    });
  }

  const anchor = await anchorEvm(chain, fetchFn);
  if ('error' in anchor) {
    return blank('NO_DATA',
      `${chain.chain} identity anchor failed (${anchor.error}) — balance not trusted, amount NO_DATA.`,
      { ...base, symbol: chain.nativeSymbol, decimals: chain.nativeDecimals, source: 'public RPC' });
  }
  const bal = await readRpc([anchor.endpoint], 'eth_getBalance', [address, 'latest'], fetchFn);
  if ('error' in bal || typeof bal.result !== 'string') {
    return blank('NO_DATA',
      `${chain.chain} eth_getBalance gave no usable answer (${'error' in bal ? bal.error : 'unexpected shape'}) `
      + '— amount NO_DATA, never 0.',
      { ...base, symbol: chain.nativeSymbol, decimals: chain.nativeDecimals, source: 'public RPC' });
  }
  let raw: bigint;
  try { raw = BigInt(bal.result); } catch {
    return blank('NO_DATA', `${chain.chain} balance value unparseable — amount NO_DATA.`,
      { ...base, symbol: chain.nativeSymbol, decimals: chain.nativeDecimals, source: bal.endpoint });
  }
  const blk = await readRpc([anchor.endpoint], 'eth_blockNumber', [], fetchFn);
  let height: number | null = null;
  if (!('error' in blk) && typeof blk.result === 'string') {
    try {
      const n = Number(BigInt(blk.result));
      height = Number.isSafeInteger(n) ? n : null;
    } catch { height = null; }
  }
  return readResult({
    ...base, state: 'MEASURED',
    amount: chain.nativeDecimals === null ? null : rawToDecimal(raw, chain.nativeDecimals),
    rawUnits: raw.toString(),
    symbol: chain.nativeSymbol, decimals: chain.nativeDecimals,
    height, fetchedAt: now, source: bal.endpoint,
    reason: chain.nativeDecimals === null
      ? `Measured raw units via federation public RPC (eth_getBalance, chainId ${chain.chainId} anchored). `
        + 'Native symbol/decimals not asserted by any seam — no human amount shown. Watch-only.'
      : `Measured via federation public RPC (eth_getBalance, chainId ${chain.chainId} anchored). Watch-only: no connection, no signature.`,
  });
}

/** Native reads across every READ_READY chain matching the
 * address kind. Unverified chains are reported NOT_CONNECTED,
 * never silently dropped and never called. */
export async function readWalletNativeAcrossFederation(
  address: string | null | undefined,
  fetchFn: FetchFn = defaultFetch,
  now = Date.now(),
): Promise<WalletRpcRead[]> {
  const raw = typeof address === 'string' ? address.trim() : '';
  if (!raw) {
    return [blank('NO_DATA',
      'No public address supplied and none is recorded in MTI6 — every amount NO_DATA '
      + '(never $0.00). Zero network calls made.')];
  }
  const check = checkPublicAddress(raw);
  if (!check.ok) return [blank('REFUSED', check.reason)];
  const mine = WALLET_RPC_CHAINS.filter((c) => c.kind === check.kind);
  return Promise.all(mine.map((c) => readWalletNativeBalance(
    { address: raw, chain: c.chain }, fetchFn, now,
  )));
}

/* ---------------- token balance reads ---------------- */

/** ERC-20 balanceOf (eth_call) on any read-ready EVM chain, or
 * SPL token accounts by owner+mint on Solana. Token ref is a
 * public contract/mint address, validated like any public
 * address; decimals stay null (amount null, rawUnits measured)
 * unless the caller supplies measured decimals for EVM. */
export async function readWalletTokenBalance(
  input: {
    address?: string | null; chain: string; tokenRef: string;
    decimals?: number | null;
  },
  fetchFn: FetchFn = defaultFetch,
  now = Date.now(),
): Promise<WalletRpcRead> {
  const tokenRef = typeof input.tokenRef === 'string' ? input.tokenRef.trim() : '';
  const gated = gate(input.address, input.chain, tokenRef || null);
  if ('refusal' in gated) return gated.refusal;
  const { chain, address } = gated;
  const base = chainBase(chain, address, tokenRef || null);
  const tokenCheck = tokenRef ? checkPublicAddress(tokenRef) : null;
  if (!tokenCheck?.ok || tokenCheck.kind !== chain.kind) {
    return blank('REFUSED',
      `Token ${chain.kind === 'EVM' ? 'contract' : 'mint'} is not a valid ${chain.kind} `
      + 'public address — refused before any network call, amount NO_DATA.',
      { ...base, tokenRef: null });
  }

  if (chain.kind === 'SOLANA') {
    const res = await readRpc(chain.endpoints, 'getTokenAccountsByOwner',
      [address, { mint: tokenRef }, { encoding: 'jsonParsed' }], fetchFn);
    const result = 'error' in res ? null
      : (res.result as {
        context?: { slot?: unknown };
        value?: { account?: { data?: { parsed?: { info?: {
          tokenAmount?: { amount?: unknown; decimals?: unknown };
        } } } } }[];
      } | null);
    if (!result || !Array.isArray(result.value)) {
      return blank('NO_DATA',
        `Solana getTokenAccountsByOwner gave no usable answer (${'error' in res ? res.error : 'unexpected shape'}) `
        + '— amount NO_DATA, never 0.', { ...base, source: 'public RPC' });
    }
    let raw = 0n;
    let decimals: number | null = null;
    for (const acct of result.value) {
      const ta = acct.account?.data?.parsed?.info?.tokenAmount;
      if (!ta || typeof ta.amount !== 'string' || !/^\d+$/.test(ta.amount)
        || typeof ta.decimals !== 'number') {
        return blank('NO_DATA',
          'An SPL token account answered an unparseable amount — total not trusted, amount NO_DATA.',
          { ...base, source: 'endpoint' in res ? res.endpoint : 'public RPC' });
      }
      if (decimals === null) decimals = ta.decimals;
      else if (decimals !== ta.decimals) {
        return blank('NO_DATA',
          'SPL token accounts disagree on decimals — total not trusted, amount NO_DATA.',
          { ...base, source: 'endpoint' in res ? res.endpoint : 'public RPC' });
      }
      raw += BigInt(ta.amount);
    }
    return readResult({
      ...base, state: 'MEASURED',
      amount: decimals === null ? null : rawToDecimal(raw, decimals),
      rawUnits: raw.toString(), symbol: null, decimals,
      height: typeof result.context?.slot === 'number' ? result.context.slot : null,
      fetchedAt: now, source: 'endpoint' in res ? res.endpoint : 'public RPC',
      reason: result.value.length === 0
        ? 'Measured: no SPL token accounts for this mint (getTokenAccountsByOwner) — raw 0 is a measured zero, decimals UNKNOWN so no human amount.'
        : `Measured via federation public RPC (getTokenAccountsByOwner, ${result.value.length} account(s) summed). Watch-only.`,
    });
  }

  const data = erc20BalanceOfCallData(address);
  if (!data) {
    return blank('REFUSED', 'Address refused locally — amount NO_DATA.', { ...base, tokenRef: null });
  }
  const anchor = await anchorEvm(chain, fetchFn);
  if ('error' in anchor) {
    return blank('NO_DATA',
      `${chain.chain} identity anchor failed (${anchor.error}) — token balance not trusted, amount NO_DATA.`,
      { ...base, source: 'public RPC' });
  }
  const res = await readRpc([anchor.endpoint], 'eth_call',
    [{ to: tokenRef, data }, 'latest'], fetchFn);
  if ('error' in res || typeof res.result !== 'string') {
    return blank('NO_DATA',
      `${chain.chain} eth_call balanceOf gave no usable answer (${'error' in res ? res.error : 'unexpected shape'}) `
      + '— amount NO_DATA, never 0.', { ...base, source: 'public RPC' });
  }
  let raw: bigint;
  try { raw = BigInt(res.result); } catch {
    return blank('NO_DATA', `${chain.chain} token balance unparseable — amount NO_DATA.`,
      { ...base, source: res.endpoint });
  }
  const decimals = typeof input.decimals === 'number'
    && Number.isInteger(input.decimals) && input.decimals >= 0 && input.decimals <= 36
    ? input.decimals : null;
  return readResult({
    ...base, state: 'MEASURED',
    amount: decimals === null ? null : rawToDecimal(raw, decimals),
    rawUnits: raw.toString(), symbol: null, decimals,
    height: null, fetchedAt: now, source: res.endpoint,
    reason: decimals === null
      ? `Measured raw units via federation public RPC (eth_call balanceOf, chainId ${chain.chainId} anchored). `
        + 'Decimals UNKNOWN — no human amount shown. Watch-only.'
      : `Measured via federation public RPC (eth_call balanceOf, chainId ${chain.chainId} anchored). Watch-only.`,
  });
}

/* ---------------- census + self-check ---------------- */

export interface WalletRpcExpansionCensus {
  federationEndpoints: number;
  chains: number;
  evmChains: number;
  solanaChains: number;
  readReady: number;
  unverifiedNotCalled: number;
  excludedNotConnected: number;
  amountState: 'NO_DATA';
  addressInvented: false;
  canExecute: false;
  execution: 'DISABLED';
  label: string;
}

export function walletRpcExpansionCensus(): WalletRpcExpansionCensus {
  const readReady = WALLET_RPC_CHAINS.filter((c) => c.state === 'READ_READY_WATCH_ONLY').length;
  return {
    federationEndpoints: RPC_FEDERATION.length,
    chains: WALLET_RPC_CHAINS.length,
    evmChains: WALLET_RPC_CHAINS.filter((c) => c.kind === 'EVM').length,
    solanaChains: WALLET_RPC_CHAINS.filter((c) => c.kind === 'SOLANA').length,
    readReady,
    unverifiedNotCalled: WALLET_RPC_CHAINS.length - readReady,
    excludedNotConnected: WALLET_RPC_EXCLUDED.length,
    amountState: 'NO_DATA',
    addressInvented: false,
    canExecute: false,
    execution: 'DISABLED',
    label: `Watch-only RPC expansion: ${readReady} federation chains read-ready `
      + `(${WALLET_RPC_CHAINS.length - readReady} unverified, never called; `
      + `${WALLET_RPC_EXCLUDED.length} non-wallet federation entries NOT_CONNECTED), `
      + 'no address invented, amount NO_DATA (never $0.00). Execution DISABLED.',
  };
}

export function walletRpcExpansionViolations(): string[] {
  const v: string[] = [];
  if (CAN_EXECUTE !== false || walletRpcCanExecute() !== false) v.push('can-execute-not-false');
  if (EXECUTE_STATE !== 'DISABLED') v.push('execute-state-not-disabled');
  const fedIds = new Set(RPC_FEDERATION.map((e) => e.id));
  const seenChains = new Set<string>();
  for (const chain of WALLET_RPC_CHAINS) {
    if (seenChains.has(chain.chain)) v.push(`dup-chain:${chain.chain}`);
    seenChains.add(chain.chain);
    if (chain.endpoints.length === 0) v.push(`no-endpoints:${chain.chain}`);
    for (const id of chain.endpointIds) {
      if (!fedIds.has(id)) v.push(`endpoint-not-in-federation:${id}`);
    }
    for (const url of chain.endpoints) {
      if (!url.startsWith('https://')) v.push(`non-https:${chain.chain}`);
      if (/api-key|apikey|key=/.test(url)) v.push(`key-in-url:${chain.chain}`);
    }
    if (chain.kind === 'EVM' && chain.chainId === null) v.push(`evm-no-chainid:${chain.chain}`);
    if (chain.state === 'READ_READY_WATCH_ONLY') {
      const anyVerified = chain.endpointIds.some((id) => RPC_FEDERATION
        .find((e) => e.id === id)?.state.startsWith('PROBE_VERIFIED_'));
      if (!anyVerified) v.push(`ready-without-probe:${chain.chain}`);
    }
    for (const m of chain.readMethods) {
      if (!(WALLET_READ_METHODS as readonly string[]).includes(m)) {
        v.push(`method-not-allowlisted:${chain.chain}/${m}`);
      }
    }
    if (chain.nativeDecimals !== null && chain.nativeSymbol === null) {
      v.push(`decimals-without-symbol:${chain.chain}`);
    }
  }
  for (const ex of WALLET_RPC_EXCLUDED) {
    if (ex.state !== 'NOT_CONNECTED') v.push(`excluded-not-not-connected:${ex.id}`);
    if (WALLET_RPC_CHAINS.some((c) => c.endpointIds.includes(ex.id))) {
      v.push(`excluded-also-chain:${ex.id}`);
    }
  }
  const census = walletRpcExpansionCensus();
  if (census.chains !== census.readReady + census.unverifiedNotCalled) v.push('census-chain-drift');
  if (census.canExecute !== false || census.execution !== 'DISABLED') v.push('census-execution-not-disabled');
  if (census.amountState !== 'NO_DATA') v.push('census-amount-not-no-data');
  return v;
}
