/* MTI6 WALLET PIPELINE — watch-only read seams (Lane 3, 2026-12-14).
 *
 * Builds ON Wallet Strategy A-D (src/wallet-strategy.ts): the registry
 * there is the address book; this module is the READ PIPELINE behind it.
 * No wallet is fetched, connected, or signed with here. The owner adds a
 * PUBLIC address to the registry later; until then every read honestly
 * reports NOT_CONNECTED and no network call is made.
 *
 * HARD WALL (unchanged): no seed phrases, private keys, passwords, or
 * secrets anywhere; CAN_EXECUTE = false; connecting/detecting a wallet
 * NEVER implies signing authority; bots never sign/broadcast/approve/
 * move money. Ladder: MONITOR -> ANALYZE -> RECOMMEND -> PREPARE ->
 * OWNER APPROVAL. EXECUTE exists in the vocabulary only as DISABLED.
 *
 * Truth rules: UNKNOWN is never zero (a failed read is NO_DATA with a
 * null amount, never "0"); no 0-100 score; freshness is a state
 * (FRESH/AGING/STALE/UNKNOWN), never a fabricated timestamp; Solana is
 * modeled in its own shapes (lamports, slots, SPL token accounts) and
 * never squeezed into EVM shapes. IndexedDB stays v3 — this module
 * persists nothing new (reads are in-session; the registry already
 * persists in localStorage via wallet-strategy).
 *
 * Standards-first: EIP-1193 provider interface + EIP-6963 discovery
 * types are declared for DETECTION ONLY (see src/injected-wallets.ts).
 * The signing methods are named in a forbidden list so tests can pin
 * that this pipeline never calls them. No wagmi/viem/wallet kits.
 */

import {
  checkPublicAddress,
  type RegistryEntry,
} from './wallet-strategy';

export const WALLET_PIPELINE_DATE = '2026-12-14';

/** Permanent. Nothing in this pipeline can execute a transaction. */
export const CAN_EXECUTE = false as const;

/* ---------------- authority ladder ---------------- */

export const WALLET_LADDER = [
  'MONITOR', 'ANALYZE', 'RECOMMEND', 'PREPARE', 'OWNER_APPROVAL',
] as const;
export type WalletLadderStep = (typeof WALLET_LADDER)[number];

/** EXECUTE is vocabulary only — permanently disabled for bots. */
export const EXECUTE_STATE = 'DISABLED' as const;

export function ladderLabel(): string {
  return 'MONITOR → ANALYZE → RECOMMEND → PREPARE → OWNER APPROVAL · EXECUTE: DISABLED (CAN_EXECUTE = false)';
}

/* ---------------- freshness + read states ---------------- */

export type Freshness = 'FRESH' | 'AGING' | 'STALE' | 'UNKNOWN';
export type ReadState = 'NOT_CONNECTED' | 'NO_DATA' | 'MEASURED';

/** Freshness windows for a balance read (ms since fetchedAt). */
export const FRESH_WINDOW_MS = 60_000;
export const AGING_WINDOW_MS = 10 * 60_000;

export function freshnessFor(fetchedAt: number | null, now = Date.now()): Freshness {
  if (fetchedAt === null || !Number.isFinite(fetchedAt)) return 'UNKNOWN';
  const age = now - fetchedAt;
  if (age < 0) return 'UNKNOWN'; // a future timestamp is not evidence
  if (age <= FRESH_WINDOW_MS) return 'FRESH';
  if (age <= AGING_WINDOW_MS) return 'AGING';
  return 'STALE';
}

/* ---------------- chain read seams (public, keyless) ---------------- */

export interface EvmChainSeam {
  kind: 'EVM';
  network: string;
  chainId: number;
  nativeSymbol: string;
  nativeDecimals: 18;
  /** Public keyless JSON-RPC endpoints, primary + fallback. Read-only
   * methods only (eth_getBalance / eth_call balanceOf / eth_gasPrice /
   * eth_blockNumber). No key, no account, no signing. */
  rpcEndpoints: string[];
}

export const EVM_CHAIN_SEAMS: EvmChainSeam[] = [
  { kind: 'EVM', network: 'Ethereum', chainId: 1, nativeSymbol: 'ETH', nativeDecimals: 18,
    rpcEndpoints: ['https://ethereum-rpc.publicnode.com', 'https://eth.llamarpc.com'] },
  { kind: 'EVM', network: 'Base', chainId: 8453, nativeSymbol: 'ETH', nativeDecimals: 18,
    rpcEndpoints: ['https://mainnet.base.org', 'https://base-rpc.publicnode.com'] },
  { kind: 'EVM', network: 'Arbitrum', chainId: 42161, nativeSymbol: 'ETH', nativeDecimals: 18,
    rpcEndpoints: ['https://arb1.arbitrum.io/rpc', 'https://arbitrum-one-rpc.publicnode.com'] },
  { kind: 'EVM', network: 'Optimism', chainId: 10, nativeSymbol: 'ETH', nativeDecimals: 18,
    rpcEndpoints: ['https://mainnet.optimism.io', 'https://optimism-rpc.publicnode.com'] },
  { kind: 'EVM', network: 'Polygon', chainId: 137, nativeSymbol: 'POL', nativeDecimals: 18,
    rpcEndpoints: ['https://polygon-bor-rpc.publicnode.com', 'https://polygon-rpc.com'] },
  { kind: 'EVM', network: 'Avalanche', chainId: 43114, nativeSymbol: 'AVAX', nativeDecimals: 18,
    rpcEndpoints: ['https://api.avax.network/ext/bc/C/rpc', 'https://avalanche-c-chain-rpc.publicnode.com'] },
  { kind: 'EVM', network: 'BNB Chain', chainId: 56, nativeSymbol: 'BNB', nativeDecimals: 18,
    rpcEndpoints: ['https://bsc-dataseed.binance.org', 'https://bsc-rpc.publicnode.com'] },
];

/** Solana is its own seam — lamports and slots, never EVM-shaped. */
export interface SolanaSeam {
  kind: 'SOLANA';
  network: 'Solana';
  nativeSymbol: 'SOL';
  lamportsPerSol: 1_000_000_000;
  rpcEndpoints: string[];
  /** Read methods modeled: getBalance (lamports+slot),
   * getTokenAccountsByOwner (SPL), getSlot. No signing methods. */
  readMethods: ['getBalance', 'getTokenAccountsByOwner', 'getSlot'];
}

export const SOLANA_SEAM: SolanaSeam = {
  kind: 'SOLANA',
  network: 'Solana',
  nativeSymbol: 'SOL',
  lamportsPerSol: 1_000_000_000,
  rpcEndpoints: ['https://api.mainnet-beta.solana.com', 'https://solana-rpc.publicnode.com'],
  readMethods: ['getBalance', 'getTokenAccountsByOwner', 'getSlot'],
};

/* ---------------- read result model ---------------- */

export interface NativeBalanceRead {
  state: ReadState;
  network: string;
  symbol: string;
  /** Decimal string when MEASURED; null otherwise. UNKNOWN never 0 —
   * a measured zero balance is the string "0" with state MEASURED,
   * which is a different fact from NO_DATA. */
  amount: string | null;
  /** Raw smallest-unit integer as a string (wei / lamports), or null. */
  rawUnits: string | null;
  /** EVM block number or Solana slot at read time; null if unknown. */
  height: number | null;
  fetchedAt: number | null;
  freshness: Freshness;
  source: string;
  note: string;
}

function notConnectedRead(network: string, symbol: string): NativeBalanceRead {
  return {
    state: 'NOT_CONNECTED', network, symbol,
    amount: null, rawUnits: null, height: null,
    fetchedAt: null, freshness: 'UNKNOWN',
    source: 'none',
    note: 'No public address registered yet — add one in Wallet Strategy A and this read goes live. Nothing is guessed.',
  };
}

function noDataRead(network: string, symbol: string, source: string, why: string): NativeBalanceRead {
  return {
    state: 'NO_DATA', network, symbol,
    amount: null, rawUnits: null, height: null,
    fetchedAt: null, freshness: 'UNKNOWN',
    source,
    note: `Read attempted, no usable answer (${why}). Amount UNKNOWN — never shown as 0.`,
  };
}

/** Exact decimal rendering of a raw integer amount. No floats, no
 * rounding invention: trailing zeros trimmed, integer part exact. */
export function rawToDecimal(raw: bigint, decimals: number): string {
  const neg = raw < 0n;
  const digits = (neg ? -raw : raw).toString().padStart(decimals + 1, '0');
  const whole = digits.slice(0, digits.length - decimals);
  const frac = decimals === 0 ? '' : digits.slice(digits.length - decimals).replace(/0+$/, '');
  return `${neg ? '-' : ''}${whole}${frac ? '.' + frac : ''}`;
}

export type FetchFn = (url: string, init?: {
  method?: string; headers?: Record<string, string>; body?: string;
}) => Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>;

const defaultFetch: FetchFn = (url, init) => fetch(url, init) as ReturnType<FetchFn>;

async function jsonRpc(
  endpoints: string[],
  method: string,
  params: unknown[],
  fetchFn: FetchFn,
): Promise<{ result: unknown; endpoint: string } | { error: string }> {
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

/** Watch-only native balance read for one EVM chain. Refuses secret-
 * shaped or malformed addresses before any network call; a missing
 * address is NOT_CONNECTED with zero network traffic. */
export async function readEvmNativeBalance(
  seam: EvmChainSeam,
  publicAddress: string | null,
  fetchFn: FetchFn = defaultFetch,
  now = Date.now(),
): Promise<NativeBalanceRead> {
  if (!publicAddress) return notConnectedRead(seam.network, seam.nativeSymbol);
  const check = checkPublicAddress(publicAddress);
  if (!check.ok || check.kind !== 'EVM') {
    return noDataRead(seam.network, seam.nativeSymbol, 'refused locally', 'not a valid EVM public address');
  }
  const bal = await jsonRpc(seam.rpcEndpoints, 'eth_getBalance', [publicAddress, 'latest'], fetchFn);
  if ('error' in bal || typeof bal.result !== 'string') {
    return noDataRead(seam.network, seam.nativeSymbol, 'public RPC', 'error' in bal ? bal.error : 'unexpected result shape');
  }
  let wei: bigint;
  try { wei = BigInt(bal.result); } catch {
    return noDataRead(seam.network, seam.nativeSymbol, bal.endpoint, 'unparseable balance value');
  }
  const blk = await jsonRpc(seam.rpcEndpoints, 'eth_blockNumber', [], fetchFn);
  let height: number | null = null;
  if (!('error' in blk) && typeof blk.result === 'string') {
    const n = Number(BigInt(blk.result));
    height = Number.isSafeInteger(n) ? n : null;
  }
  return {
    state: 'MEASURED', network: seam.network, symbol: seam.nativeSymbol,
    amount: rawToDecimal(wei, seam.nativeDecimals),
    rawUnits: wei.toString(),
    height, fetchedAt: now, freshness: freshnessFor(now, now),
    source: bal.endpoint,
    note: 'Measured via public keyless RPC (eth_getBalance). Watch-only: no connection, no signature.',
  };
}

/** Watch-only SOL balance read. Lamports in, SOL decimal string out;
 * slot height recorded. Separate shape from EVM by design. */
export async function readSolanaNativeBalance(
  publicAddress: string | null,
  fetchFn: FetchFn = defaultFetch,
  now = Date.now(),
): Promise<NativeBalanceRead> {
  const seam = SOLANA_SEAM;
  if (!publicAddress) return notConnectedRead(seam.network, seam.nativeSymbol);
  const check = checkPublicAddress(publicAddress);
  if (!check.ok || check.kind !== 'SOLANA') {
    return noDataRead(seam.network, seam.nativeSymbol, 'refused locally', 'not a valid Solana public address');
  }
  const bal = await jsonRpc(seam.rpcEndpoints, 'getBalance', [publicAddress], fetchFn);
  const result = 'error' in bal ? null : (bal.result as { value?: unknown; context?: { slot?: unknown } } | null);
  if (!result || typeof result.value !== 'number' || !Number.isSafeInteger(result.value) || result.value < 0) {
    return noDataRead(seam.network, seam.nativeSymbol, 'public RPC',
      'error' in bal ? bal.error : 'unexpected result shape');
  }
  const lamports = BigInt(result.value);
  const slot = typeof result.context?.slot === 'number' ? result.context.slot : null;
  return {
    state: 'MEASURED', network: seam.network, symbol: seam.nativeSymbol,
    amount: rawToDecimal(lamports, 9),
    rawUnits: lamports.toString(),
    height: slot, fetchedAt: now, freshness: freshnessFor(now, now),
    source: 'endpoint' in bal ? bal.endpoint : 'public RPC',
    note: 'Measured via public keyless RPC (getBalance, lamports). Watch-only: no connection, no signature.',
  };
}

/* ---------------- token balance seams ---------------- */

/** ERC-20 balanceOf call data (selector 0x70a08231 + padded address).
 * Read-only eth_call; decimals stay UNKNOWN until token metadata is
 * itself read — a raw integer is never dressed up as a human amount. */
export function erc20BalanceOfCallData(publicAddress: string): string | null {
  const check = checkPublicAddress(publicAddress);
  if (!check.ok || check.kind !== 'EVM') return null;
  return '0x70a08231' + publicAddress.toLowerCase().replace('0x', '').padStart(64, '0');
}

export interface TokenBalanceRead {
  state: ReadState;
  network: string;
  /** Token contract (EVM) or mint (Solana); null when not applicable. */
  tokenRef: string | null;
  rawUnits: string | null;
  /** Human amount only when decimals were measured/sourced; else null. */
  amount: string | null;
  decimals: number | null;
  fetchedAt: number | null;
  freshness: Freshness;
  source: string;
  note: string;
}

export async function readErc20Balance(
  seam: EvmChainSeam,
  tokenContract: string,
  publicAddress: string | null,
  decimals: number | null,
  fetchFn: FetchFn = defaultFetch,
  now = Date.now(),
): Promise<TokenBalanceRead> {
  const base: TokenBalanceRead = {
    state: 'NOT_CONNECTED', network: seam.network, tokenRef: tokenContract,
    rawUnits: null, amount: null, decimals,
    fetchedAt: null, freshness: 'UNKNOWN', source: 'none',
    note: 'No public address registered yet — token read waits for the owner address.',
  };
  if (!publicAddress) return base;
  const data = erc20BalanceOfCallData(publicAddress);
  const contractCheck = checkPublicAddress(tokenContract);
  if (!data || !contractCheck.ok || contractCheck.kind !== 'EVM') {
    return { ...base, state: 'NO_DATA', source: 'refused locally', note: 'Invalid address or token contract — refused before any network call.' };
  }
  const res = await jsonRpc(seam.rpcEndpoints, 'eth_call', [{ to: tokenContract, data }, 'latest'], fetchFn);
  if ('error' in res || typeof res.result !== 'string') {
    return { ...base, state: 'NO_DATA', source: 'public RPC', note: 'Token read failed — amount UNKNOWN, never 0.' };
  }
  let raw: bigint;
  try { raw = BigInt(res.result); } catch {
    return { ...base, state: 'NO_DATA', source: res.endpoint, note: 'Unparseable token balance — amount UNKNOWN.' };
  }
  return {
    state: 'MEASURED', network: seam.network, tokenRef: tokenContract,
    rawUnits: raw.toString(),
    amount: decimals === null ? null : rawToDecimal(raw, decimals),
    decimals, fetchedAt: now, freshness: freshnessFor(now, now),
    source: res.endpoint,
    note: decimals === null
      ? 'Raw units measured; decimals UNKNOWN so no human amount is shown.'
      : 'Measured via public keyless RPC (eth_call balanceOf). Watch-only.',
  };
}

/** SPL token-account read model (Solana-native shape). Modeled now;
 * the live call follows the same seam discipline as getBalance. */
export interface SplTokenAccountRead {
  state: ReadState;
  network: 'Solana';
  mint: string | null;
  rawUnits: string | null;
  amount: string | null;
  decimals: number | null;
  slot: number | null;
  fetchedAt: number | null;
  freshness: Freshness;
  source: string;
  note: string;
}

export function splNotConnected(): SplTokenAccountRead {
  return {
    state: 'NOT_CONNECTED', network: 'Solana', mint: null,
    rawUnits: null, amount: null, decimals: null, slot: null,
    fetchedAt: null, freshness: 'UNKNOWN', source: 'none',
    note: 'No Solana public address registered yet — SPL token accounts read via getTokenAccountsByOwner once the owner adds one.',
  };
}

/* ---------------- cost / risk display seams ---------------- */

export interface GasCostRead {
  state: ReadState;
  network: string;
  /** Gas price in gwei as decimal string when measured; else null. */
  gasPriceGwei: string | null;
  fetchedAt: number | null;
  freshness: Freshness;
  source: string;
  note: string;
}

/** Cost seam: eth_gasPrice via public RPC. A prepared intent's cost
 * stays UNKNOWN until this (or the owner's wallet) measures it —
 * never estimated from nothing, never $0. */
export async function readEvmGasPrice(
  seam: EvmChainSeam,
  fetchFn: FetchFn = defaultFetch,
  now = Date.now(),
): Promise<GasCostRead> {
  const res = await jsonRpc(seam.rpcEndpoints, 'eth_gasPrice', [], fetchFn);
  if ('error' in res || typeof res.result !== 'string') {
    return {
      state: 'NO_DATA', network: seam.network, gasPriceGwei: null,
      fetchedAt: null, freshness: 'UNKNOWN', source: 'public RPC',
      note: 'Gas price unread — cost UNKNOWN, never $0.',
    };
  }
  let wei: bigint;
  try { wei = BigInt(res.result); } catch {
    return {
      state: 'NO_DATA', network: seam.network, gasPriceGwei: null,
      fetchedAt: null, freshness: 'UNKNOWN', source: res.endpoint,
      note: 'Unparseable gas price — cost UNKNOWN.',
    };
  }
  return {
    state: 'MEASURED', network: seam.network,
    gasPriceGwei: rawToDecimal(wei, 9),
    fetchedAt: now, freshness: freshnessFor(now, now),
    source: res.endpoint,
    note: 'Measured via public keyless RPC (eth_gasPrice). Final cost is set in the owner wallet at signing.',
  };
}

/** Risk display seam: named dimensions with honest states. No score,
 * no collapsed rating — each dimension says what is known. */
export interface RiskDimension {
  id: string;
  label: string;
  state: 'MEASURED' | 'UNKNOWN' | 'NOT_CONNECTED';
  detail: string;
}

export function walletRiskDimensions(
  entry: RegistryEntry | null,
  allowanceReads: AllowanceRead[] = [],
): RiskDimension[] {
  if (!entry) {
    return [{
      id: 'no-address', label: 'Address registered', state: 'NOT_CONNECTED',
      detail: 'No public address in the registry — every wallet risk dimension is NOT_CONNECTED until the owner adds one.',
    }];
  }
  return [
    { id: 'custody', label: 'Custody', state: 'MEASURED',
      detail: `${entry.layer} layer, self-custody no-KYC. MTI6 holds the public address only; keys stay with the owner.` },
    { id: 'signing', label: 'Signing authority', state: 'MEASURED',
      detail: 'Bots: none. CAN_EXECUTE = false; owner tap-signs in his own wallet. Detection/registration never implies signing authority.' },
    allowanceExposureDimension(allowanceReads),
    { id: 'privacy', label: 'Privacy', state: 'MEASURED',
      detail: 'Pseudonymous, not invisible: activity at this address is public and linkable.' },
  ];
}

/* ---------------- STAR accounting read seam ---------------- */

export interface StarWalletAccounting {
  registeredAddresses: number;
  measuredReads: number;
  unknownReads: number;
  notConnectedReads: number;
  /** Per-symbol measured totals ONLY over MEASURED reads, with the
   * coverage stated. UNKNOWN reads are counted, never summed as 0.
   * No USD total: pricing is a separate sourced read, not invented. */
  measuredBySymbol: { symbol: string; total: string; reads: number }[];
  usdTotal: null;
  note: string;
}

function addDecimals(a: string, b: string): string {
  const scale = (s: string) => (s.split('.')[1] ?? '').length;
  const places = Math.max(scale(a), scale(b));
  const toRaw = (s: string) => {
    const [whole, frac = ''] = s.split('.');
    return BigInt(whole + frac.padEnd(places, '0'));
  };
  return rawToDecimal(toRaw(a) + toRaw(b), places);
}

/** What STAR may report: counts that never collapse, measured sums
 * labeled with coverage, UNKNOWN counted separately, USD always
 * UNKNOWN here (no price read attached). */
export function starWalletAccounting(
  entries: RegistryEntry[],
  reads: NativeBalanceRead[],
): StarWalletAccounting {
  const measured = reads.filter((r) => r.state === 'MEASURED' && r.amount !== null);
  const bySymbol = new Map<string, { total: string; reads: number }>();
  for (const r of measured) {
    const cur = bySymbol.get(r.symbol);
    bySymbol.set(r.symbol, cur
      ? { total: addDecimals(cur.total, r.amount as string), reads: cur.reads + 1 }
      : { total: r.amount as string, reads: 1 });
  }
  return {
    registeredAddresses: entries.length,
    measuredReads: measured.length,
    unknownReads: reads.filter((r) => r.state === 'NO_DATA').length,
    notConnectedReads: reads.filter((r) => r.state === 'NOT_CONNECTED').length,
    measuredBySymbol: [...bySymbol.entries()].map(([symbol, v]) => ({ symbol, ...v })),
    usdTotal: null,
    note: entries.length === 0
      ? 'No public address registered — STAR reports NOT_CONNECTED, no balances claimed.'
      : 'Totals cover MEASURED reads only; UNKNOWN reads are counted, never summed as zero. USD value UNKNOWN until a sourced price read is attached.',
  };
}

/* ---------------- EIP-1193 / EIP-6963 detection interfaces ---------------- */

/** EIP-1193 provider shape, declared for DETECTION ONLY. This pipeline
 * never calls request() at all; discovery lives in
 * src/injected-wallets.ts (EIP-6963 announce + legacy flags). */
export interface Eip1193ProviderLike {
  request: (args: { method: string; params?: unknown }) => Promise<unknown>;
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
}

export interface Eip6963ProviderInfo {
  uuid: string;
  name: string;
  rdns?: string;
  icon: string;
}

/** Methods this pipeline will NEVER invoke on any provider. Named so
 * the contract test can pin the wall. Detection is not connection;
 * connection (if the owner ever chooses it) is not signing authority. */
export const FORBIDDEN_PROVIDER_METHODS = [
  'eth_requestAccounts', 'eth_sendTransaction', 'eth_signTransaction',
  'eth_sign', 'personal_sign', 'eth_signTypedData', 'eth_signTypedData_v4',
  'wallet_sendCalls',
] as const;

export const DETECTION_NOTE =
  'EIP-6963/EIP-1193 detection only: MTI6 can name an installed wallet without connecting, requesting accounts, or asking for any signature. The watch-only registry (public address the owner pastes) stays the only address source.';

/* ---------------- W2-3 depth: allowance / metadata / NFT / per-address ----------------
 * Deepens the watch-only pipeline (2026-12-14 wave 2). Still no wallet
 * fetched, connected, or signed with: every read below is a public
 * keyless eth_call; revoke exists only as a PREPARE descriptor the
 * owner may sign himself; NFT metadata URIs are recorded UNVERIFIED
 * and never fetched. Ships empty: no recorded spenders, tokens, or
 * collections until the owner records them. */

function padAddressWord(publicAddress: string): string | null {
  const check = checkPublicAddress(publicAddress);
  if (!check.ok || check.kind !== 'EVM') return null;
  return publicAddress.toLowerCase().replace('0x', '').padStart(64, '0');
}

function padUintWord(value: bigint): string {
  return value.toString(16).padStart(64, '0');
}

/* ---- ERC-20 allowance seam (exposure dimension) ---- */

/** A spender the owner has recorded for allowance watching. The list
 * ships EMPTY — MTI6 invents no spenders; the owner records the
 * contracts he has approved (or a future sourced registry does, with
 * provenance). An unrecorded spender is unmeasured, never assumed 0. */
export interface RecordedSpender {
  label: string;
  network: string;
  tokenContract: string;
  spenderAddress: string;
  /** Where this record came from (owner entry / sourced registry). */
  provenance: string;
}

export const RECORDED_SPENDERS: RecordedSpender[] = [];

/** ERC-20 allowance(owner, spender) call data (selector 0xdd62ed3e).
 * Read-only eth_call; approving/revoking is never done here. */
export function erc20AllowanceCallData(owner: string, spender: string): string | null {
  const o = padAddressWord(owner);
  const s = padAddressWord(spender);
  if (!o || !s) return null;
  return '0xdd62ed3e' + o + s;
}

export const UINT256_MAX = (1n << 256n) - 1n;

export interface AllowanceRead {
  state: ReadState;
  network: string;
  tokenContract: string;
  spenderAddress: string;
  spenderLabel: string;
  /** Raw allowance integer as string when MEASURED; null otherwise. */
  rawAllowance: string | null;
  /** Human amount only when decimals were sourced; else null. An
   * unlimited allowance is never rendered as a human amount. */
  amount: string | null;
  decimals: number | null;
  /** true only when measured raw == 2^256-1; null when unmeasured. */
  unlimited: boolean | null;
  fetchedAt: number | null;
  freshness: Freshness;
  source: string;
  note: string;
}

export async function readErc20Allowance(
  seam: EvmChainSeam,
  recorded: RecordedSpender,
  ownerAddress: string | null,
  decimals: number | null,
  fetchFn: FetchFn = defaultFetch,
  now = Date.now(),
): Promise<AllowanceRead> {
  const base: AllowanceRead = {
    state: 'NOT_CONNECTED', network: seam.network,
    tokenContract: recorded.tokenContract, spenderAddress: recorded.spenderAddress,
    spenderLabel: recorded.label, rawAllowance: null, amount: null, decimals,
    unlimited: null, fetchedAt: null, freshness: 'UNKNOWN', source: 'none',
    note: 'No public address registered yet — allowance read waits for the owner address. Exposure UNKNOWN, not assumed safe.',
  };
  if (!ownerAddress) return base;
  const data = erc20AllowanceCallData(ownerAddress, recorded.spenderAddress);
  const tokenCheck = checkPublicAddress(recorded.tokenContract);
  if (!data || !tokenCheck.ok || tokenCheck.kind !== 'EVM') {
    return { ...base, state: 'NO_DATA', source: 'refused locally', note: 'Invalid owner, spender, or token contract — refused before any network call. Exposure UNKNOWN.' };
  }
  const res = await jsonRpc(seam.rpcEndpoints, 'eth_call', [{ to: recorded.tokenContract, data }, 'latest'], fetchFn);
  if ('error' in res || typeof res.result !== 'string') {
    return { ...base, state: 'NO_DATA', source: 'public RPC', note: 'Allowance read failed — exposure UNKNOWN, never assumed zero or safe.' };
  }
  let raw: bigint;
  try { raw = BigInt(res.result); } catch {
    return { ...base, state: 'NO_DATA', source: res.endpoint, note: 'Unparseable allowance value — exposure UNKNOWN.' };
  }
  const unlimited = raw === UINT256_MAX;
  return {
    state: 'MEASURED', network: seam.network,
    tokenContract: recorded.tokenContract, spenderAddress: recorded.spenderAddress,
    spenderLabel: recorded.label,
    rawAllowance: raw.toString(),
    amount: unlimited || decimals === null ? null : rawToDecimal(raw, decimals),
    decimals, unlimited,
    fetchedAt: now, freshness: freshnessFor(now, now),
    source: res.endpoint,
    note: unlimited
      ? 'UNLIMITED allowance measured (2^256-1). Revoke is PREPARE-only: the owner signs approve(spender, 0) in his own wallet; bots never execute.'
      : raw === 0n
        ? 'Measured zero allowance for this recorded spender. Unrecorded spenders remain unmeasured.'
        : 'Measured allowance via public keyless RPC (eth_call allowance). Watch-only.',
  };
}

/** Exposure dimension: UNKNOWN until at least one allowance is
 * actually measured; then MEASURED with coverage stated. Counts
 * never collapse into a score. */
export function allowanceExposureDimension(reads: AllowanceRead[]): RiskDimension {
  const measured = reads.filter((r) => r.state === 'MEASURED');
  if (measured.length === 0) {
    return {
      id: 'exposure', label: 'On-chain exposure', state: 'UNKNOWN',
      detail: reads.length === 0
        ? 'No recorded spenders and no allowance reads yet — UNKNOWN, not assumed safe. Owner records approved spenders to measure exposure.'
        : `Allowance reads attempted (${reads.length}) but none measured — UNKNOWN, not assumed safe.`,
    };
  }
  const unlimited = measured.filter((r) => r.unlimited === true).length;
  const nonzero = measured.filter((r) => r.rawAllowance !== null && r.rawAllowance !== '0').length;
  const unmeasured = reads.length - measured.length;
  return {
    id: 'exposure', label: 'On-chain exposure', state: 'MEASURED',
    detail: `${measured.length} recorded allowance(s) measured: ${nonzero} nonzero, ${unlimited} unlimited`
      + (unmeasured > 0 ? `; ${unmeasured} read(s) unmeasured (UNKNOWN, counted separately)` : '')
      + '. Unrecorded spenders are not covered by this measurement.',
  };
}

/** Revoke exists only as a PREPARE descriptor. It carries no calldata
 * to broadcast, no signature request, and executable=false forever;
 * the owner signs approve(spender, 0) himself if he chooses. */
export interface RevokePrepare {
  step: 'PREPARE';
  action: 'REVOKE_ALLOWANCE';
  executable: false;
  canExecute: false;
  network: string;
  tokenContract: string;
  spenderAddress: string;
  spenderLabel: string;
  note: string;
}

export function prepareRevokeIntent(read: AllowanceRead): RevokePrepare | null {
  if (read.state !== 'MEASURED' || read.rawAllowance === null || read.rawAllowance === '0') return null;
  return {
    step: 'PREPARE', action: 'REVOKE_ALLOWANCE',
    executable: false, canExecute: false,
    network: read.network, tokenContract: read.tokenContract,
    spenderAddress: read.spenderAddress, spenderLabel: read.spenderLabel,
    note: 'PREPARE only: owner reviews and signs approve(spender, 0) in his own wallet. MTI6 never broadcasts, signs, or executes a revoke. CAN_EXECUTE = false.',
  };
}

/* ---- token metadata seams (symbol / name / decimals) ---- */

export const ERC20_SYMBOL_SELECTOR = '0x95d89b41';
export const ERC20_NAME_SELECTOR = '0x06fdde03';
export const ERC20_DECIMALS_SELECTOR = '0x313ce567';

/** Decode an ABI string return (dynamic) or legacy bytes32 string.
 * Returns null on anything malformed, non-printable, or oversized —
 * metadata is evidence, never guessed. */
export function decodeAbiString(hex: string): string | null {
  if (typeof hex !== 'string' || !/^0x[0-9a-fA-F]*$/.test(hex)) return null;
  const body = hex.slice(2);
  const bytesOf = (h: string): number[] => {
    const out: number[] = [];
    for (let i = 0; i + 2 <= h.length; i += 2) out.push(parseInt(h.slice(i, i + 2), 16));
    return out;
  };
  const clean = (bytes: number[]): string | null => {
    const trimmed = bytes.filter((b, i) => !(b === 0 && i >= bytes.findIndex((x) => x === 0)));
    if (trimmed.length === 0 || trimmed.length > 64) return null;
    if (trimmed.some((b) => b < 0x20 || b > 0x7e)) return null;
    return String.fromCharCode(...trimmed);
  };
  if (body.length === 64) return clean(bytesOf(body)); // bytes32 legacy
  if (body.length < 128) return null;
  let offset: bigint; let length: bigint;
  try {
    offset = BigInt('0x' + body.slice(0, 64));
    if (offset !== 32n) return null;
    length = BigInt('0x' + body.slice(64, 128));
  } catch { return null; }
  if (length <= 0n || length > 64n) return null;
  const dataHex = body.slice(128, 128 + Number(length) * 2);
  if (dataHex.length !== Number(length) * 2) return null;
  return clean(bytesOf(dataHex));
}

export interface TokenMetadataRead {
  state: ReadState;
  network: string;
  tokenContract: string;
  symbol: string | null;
  name: string | null;
  decimals: number | null;
  fetchedAt: number | null;
  freshness: Freshness;
  source: string;
  /** Provenance of the metadata: which endpoint answered, when. */
  provenance: string;
  note: string;
}

/** Read symbol/name/decimals via eth_call. Partial truth is kept
 * partial: decimals can be MEASURED while symbol stays UNKNOWN.
 * Human amounts elsewhere unlock only from measured decimals. */
export async function readTokenMetadata(
  seam: EvmChainSeam,
  tokenContract: string,
  fetchFn: FetchFn = defaultFetch,
  now = Date.now(),
): Promise<TokenMetadataRead> {
  const base: TokenMetadataRead = {
    state: 'NO_DATA', network: seam.network, tokenContract,
    symbol: null, name: null, decimals: null,
    fetchedAt: null, freshness: 'UNKNOWN', source: 'none',
    provenance: 'unread',
    note: 'Token metadata unread — symbol/decimals UNKNOWN, never guessed.',
  };
  const check = checkPublicAddress(tokenContract);
  if (!check.ok || check.kind !== 'EVM') {
    return { ...base, source: 'refused locally', note: 'Invalid token contract — refused before any network call.' };
  }
  const call = async (data: string) => jsonRpc(seam.rpcEndpoints, 'eth_call', [{ to: tokenContract, data }, 'latest'], fetchFn);
  const [sym, nam, dec] = await Promise.all([
    call(ERC20_SYMBOL_SELECTOR), call(ERC20_NAME_SELECTOR), call(ERC20_DECIMALS_SELECTOR),
  ]);
  const symbol = !('error' in sym) && typeof sym.result === 'string' ? decodeAbiString(sym.result) : null;
  const name = !('error' in nam) && typeof nam.result === 'string' ? decodeAbiString(nam.result) : null;
  let decimals: number | null = null;
  if (!('error' in dec) && typeof dec.result === 'string') {
    try {
      const d = BigInt(dec.result);
      decimals = d >= 0n && d <= 36n ? Number(d) : null;
    } catch { decimals = null; }
  }
  if (symbol === null && name === null && decimals === null) {
    return { ...base, source: 'public RPC', note: 'Metadata calls returned nothing usable — symbol/decimals UNKNOWN, never guessed.' };
  }
  const endpoint = !('error' in dec) ? dec.endpoint : !('error' in sym) ? sym.endpoint : 'public RPC';
  return {
    state: 'MEASURED', network: seam.network, tokenContract,
    symbol, name, decimals,
    fetchedAt: now, freshness: freshnessFor(now, now),
    source: endpoint,
    provenance: `eth_call symbol/name/decimals via ${endpoint} at ${new Date(now).toISOString()}`,
    note: decimals === null
      ? 'Symbol/name measured; decimals UNKNOWN so human amounts stay hidden.'
      : 'Metadata measured on-chain. Human amounts may now render from measured decimals.',
  };
}

/** In-session metadata cache with provenance. Nothing persists
 * (IndexedDB stays v3, no localStorage): a reload re-reads. Cached
 * entries keep their fetchedAt so freshness ages honestly. */
export class TokenMetadataCache {
  private entries = new Map<string, TokenMetadataRead>();
  private key(network: string, tokenContract: string): string {
    return `${network}:${tokenContract.toLowerCase()}`;
  }
  get(network: string, tokenContract: string, now = Date.now()): TokenMetadataRead | null {
    const hit = this.entries.get(this.key(network, tokenContract));
    if (!hit) return null;
    return { ...hit, freshness: freshnessFor(hit.fetchedAt, now) };
  }
  put(read: TokenMetadataRead): void {
    if (read.state === 'MEASURED') this.entries.set(this.key(read.network, read.tokenContract), read);
  }
  get size(): number { return this.entries.size; }
}

export async function getOrReadTokenMetadata(
  cache: TokenMetadataCache,
  seam: EvmChainSeam,
  tokenContract: string,
  fetchFn: FetchFn = defaultFetch,
  now = Date.now(),
): Promise<TokenMetadataRead> {
  const hit = cache.get(seam.network, tokenContract, now);
  if (hit && hit.freshness !== 'STALE') return hit;
  const read = await readTokenMetadata(seam, tokenContract, fetchFn, now);
  cache.put(read);
  return read;
}

/** Attach measured decimals to a token balance read. Without measured
 * metadata the balance stays raw-only — decimals are never assumed. */
export function applyMetadataToBalance(read: TokenBalanceRead, meta: TokenMetadataRead): TokenBalanceRead {
  if (read.state !== 'MEASURED' || read.rawUnits === null) return read;
  if (meta.state !== 'MEASURED' || meta.decimals === null) return read;
  if (meta.network !== read.network) return read;
  if (read.tokenRef === null || meta.tokenContract.toLowerCase() !== read.tokenRef.toLowerCase()) return read;
  return {
    ...read,
    decimals: meta.decimals,
    amount: rawToDecimal(BigInt(read.rawUnits), meta.decimals),
    note: `Measured via public keyless RPC; decimals ${meta.decimals} from on-chain metadata (${meta.provenance}).`,
  };
}

/* ---- NFT ownership seam (ERC-721, URI never fetched) ---- */

/** A collection the owner has recorded for ownership watching.
 * Ships EMPTY — MTI6 invents no collections. */
export interface RecordedCollection {
  label: string;
  network: string;
  collectionContract: string;
  provenance: string;
}

export const RECORDED_COLLECTIONS: RecordedCollection[] = [];

export function erc721TokenOfOwnerByIndexCallData(owner: string, index: bigint): string | null {
  const o = padAddressWord(owner);
  if (!o || index < 0n) return null;
  return '0x2f745c59' + o + padUintWord(index);
}

export function erc721TokenUriCallData(tokenId: bigint): string | null {
  if (tokenId < 0n) return null;
  return '0xc87b56dd' + padUintWord(tokenId);
}

export interface NftOwnershipRead {
  state: ReadState;
  network: string;
  collectionContract: string;
  collectionLabel: string;
  /** Owned count as decimal string when MEASURED; null otherwise. */
  count: string | null;
  /** Token ids only when the enumerable extension actually answered. */
  tokenIds: string[];
  /** First token's URI as recorded on-chain. UNVERIFIED by rule:
   * metadata behind an untrusted URI is never fetched without
   * governance, so no name/image/attributes are claimed. */
  tokenUri: string | null;
  tokenUriTrust: 'UNVERIFIED' | 'UNKNOWN';
  metadataFetched: false;
  fetchedAt: number | null;
  freshness: Freshness;
  source: string;
  note: string;
}

export async function readErc721Ownership(
  seam: EvmChainSeam,
  recorded: RecordedCollection,
  ownerAddress: string | null,
  fetchFn: FetchFn = defaultFetch,
  now = Date.now(),
  enumerateCap = 1,
): Promise<NftOwnershipRead> {
  const base: NftOwnershipRead = {
    state: 'NOT_CONNECTED', network: seam.network,
    collectionContract: recorded.collectionContract, collectionLabel: recorded.label,
    count: null, tokenIds: [], tokenUri: null, tokenUriTrust: 'UNKNOWN',
    metadataFetched: false, fetchedAt: null, freshness: 'UNKNOWN', source: 'none',
    note: 'No public address registered yet — NFT ownership read waits for the owner address.',
  };
  if (!ownerAddress) return base;
  const balanceData = erc20BalanceOfCallData(ownerAddress); // ERC-721 balanceOf shares the selector
  const contractCheck = checkPublicAddress(recorded.collectionContract);
  if (!balanceData || !contractCheck.ok || contractCheck.kind !== 'EVM') {
    return { ...base, state: 'NO_DATA', source: 'refused locally', note: 'Invalid owner or collection contract — refused before any network call.' };
  }
  const bal = await jsonRpc(seam.rpcEndpoints, 'eth_call', [{ to: recorded.collectionContract, data: balanceData }, 'latest'], fetchFn);
  if ('error' in bal || typeof bal.result !== 'string') {
    return { ...base, state: 'NO_DATA', source: 'public RPC', note: 'NFT balanceOf read failed — ownership UNKNOWN, never shown as zero.' };
  }
  let count: bigint;
  try { count = BigInt(bal.result); } catch {
    return { ...base, state: 'NO_DATA', source: bal.endpoint, note: 'Unparseable NFT count — ownership UNKNOWN.' };
  }
  const out: NftOwnershipRead = {
    ...base, state: 'MEASURED', count: count.toString(),
    fetchedAt: now, freshness: freshnessFor(now, now), source: bal.endpoint,
    note: count === 0n
      ? 'Measured zero owned in this recorded collection.'
      : 'Ownership count measured via eth_call balanceOf. Token metadata is not fetched from untrusted URIs.',
  };
  if (count > 0n && enumerateCap > 0) {
    const idxData = erc721TokenOfOwnerByIndexCallData(ownerAddress, 0n);
    if (idxData) {
      const idx = await jsonRpc(seam.rpcEndpoints, 'eth_call', [{ to: recorded.collectionContract, data: idxData }, 'latest'], fetchFn);
      if (!('error' in idx) && typeof idx.result === 'string') {
        try {
          const tokenId = BigInt(idx.result);
          out.tokenIds = [tokenId.toString()];
          const uriData = erc721TokenUriCallData(tokenId);
          if (uriData) {
            const uri = await jsonRpc(seam.rpcEndpoints, 'eth_call', [{ to: recorded.collectionContract, data: uriData }, 'latest'], fetchFn);
            if (!('error' in uri) && typeof uri.result === 'string') {
              const decoded = decodeAbiString(uri.result);
              if (decoded !== null) {
                out.tokenUri = decoded;
                out.tokenUriTrust = 'UNVERIFIED';
                out.note = 'Count + first token id measured on-chain. tokenURI recorded UNVERIFIED — metadata behind it is never fetched without governance.';
              }
            }
          }
        } catch { /* enumeration unavailable: count stands, ids stay empty */ }
      } else {
        out.note = 'Ownership count measured; enumerable extension did not answer, so token ids stay UNKNOWN (not invented).';
      }
    }
  }
  return out;
}

/* ---- multi-address STAR accounting depth ---- */

export interface AddressAccounting {
  entryId: string;
  label: string;
  kind: RegistryEntry['kind'];
  measuredReads: number;
  unknownReads: number;
  notConnectedReads: number;
  measuredBySymbol: { symbol: string; total: string; reads: number }[];
  usdTotal: null;
  /** Coverage in words: what fraction of this address's reads measured. */
  coverage: string;
}

export interface StarWalletAccountingDepth {
  perAddress: AddressAccounting[];
  aggregate: StarWalletAccounting;
  note: string;
}

/** Per-address accounting plus aggregate. Each address reports its own
 * measured/unknown/not-connected counts and measured-only totals with
 * coverage; the aggregate never sums UNKNOWN as zero and USD stays
 * UNKNOWN at every level. */
export function starWalletAccountingByAddress(
  entries: RegistryEntry[],
  readsByEntry: ReadonlyMap<string, NativeBalanceRead[]>,
): StarWalletAccountingDepth {
  const perAddress: AddressAccounting[] = entries.map((entry) => {
    const reads = readsByEntry.get(entry.id) ?? [];
    const acct = starWalletAccounting([entry], reads);
    const total = reads.length;
    return {
      entryId: entry.id, label: entry.label, kind: entry.kind,
      measuredReads: acct.measuredReads,
      unknownReads: acct.unknownReads,
      notConnectedReads: acct.notConnectedReads,
      measuredBySymbol: acct.measuredBySymbol,
      usdTotal: null,
      coverage: total === 0
        ? 'no reads attempted yet — balances UNKNOWN'
        : `${acct.measuredReads}/${total} reads measured; ${acct.unknownReads} unknown, ${acct.notConnectedReads} not-connected (counted, never summed as zero)`,
    };
  });
  const allReads = entries.flatMap((e) => readsByEntry.get(e.id) ?? []);
  return {
    perAddress,
    aggregate: starWalletAccounting(entries, allReads),
    note: entries.length === 0
      ? 'No public address registered — STAR reports NOT_CONNECTED per address and in aggregate; no balances claimed.'
      : 'Per-address totals cover MEASURED reads only with coverage stated; aggregate sums measured reads across addresses. USD UNKNOWN until a sourced price read is attached.',
  };
}

/* ---------------- pipeline self-check ---------------- */

export function walletPipelineViolations(): string[] {
  const bad: string[] = [];
  if (CAN_EXECUTE !== false) bad.push('can-execute');
  if (EXECUTE_STATE !== 'DISABLED') bad.push('execute-state');
  if (EVM_CHAIN_SEAMS.length !== 7) bad.push('evm-seams');
  if (EVM_CHAIN_SEAMS.some((s) => s.rpcEndpoints.length < 2)) bad.push('rpc-fallback');
  if (SOLANA_SEAM.kind !== 'SOLANA' || SOLANA_SEAM.lamportsPerSol !== 1_000_000_000) bad.push('solana-seam');
  if (freshnessFor(null) !== 'UNKNOWN') bad.push('freshness-unknown');
  if (rawToDecimal(0n, 18) !== '0') bad.push('measured-zero');
  if (rawToDecimal(1500000000000000000n, 18) !== '1.5') bad.push('decimal-render');
  const acct = starWalletAccounting([], []);
  if (acct.usdTotal !== null || acct.registeredAddresses !== 0) bad.push('star-empty');
  if (!FORBIDDEN_PROVIDER_METHODS.includes('eth_sendTransaction')) bad.push('forbidden-list');
  if (RECORDED_SPENDERS.length !== 0 || RECORDED_COLLECTIONS.length !== 0) bad.push('recorded-ships-empty');
  if (allowanceExposureDimension([]).state !== 'UNKNOWN') bad.push('exposure-unknown-empty');
  if (decodeAbiString('0x' + '0'.repeat(63) + '1') !== null) bad.push('abi-decode-guard');
  const depth = starWalletAccountingByAddress([], new Map());
  if (depth.perAddress.length !== 0 || depth.aggregate.usdTotal !== null) bad.push('accounting-depth-empty');
  return bad;
}

/* ---------------- Wave12 read-time quarantine ----------------
 * Stored/relayed balance reads are not trusted at read time.
 * A read that claims MEASURED without a measured amount, a
 * NOT_CONNECTED/NO_DATA read carrying an amount, a future
 * fetch time, a freshness label that disagrees with its own
 * fetchedAt, or any execution/secret/address field is
 * quarantined (excluded + counted with reasons), never
 * repaired into a plausible balance. No address is invented
 * here: reads carry no address field at all, and a read that
 * arrives carrying one is refused rather than adopted. */
export interface WalletReadQuarantine {
  index: number;
  reasons: string[];
}
export interface WalletReadAudit {
  honest: NativeBalanceRead[];
  quarantined: WalletReadQuarantine[];
  checked: number;
  canExecute: false;
  executeState: typeof EXECUTE_STATE;
  addressInvented: false;
}

const WALLET_FORBIDDEN_READ_FIELDS = [
  'canExecute', 'execute', 'privateKey', 'seedPhrase', 'mnemonic',
  'password', 'secret', 'address', 'publicAddress', 'signer',
] as const;

export function auditWalletReads(
  reads: readonly unknown[],
  now = Date.now(),
): WalletReadAudit {
  const honest: NativeBalanceRead[] = [];
  const quarantined: WalletReadQuarantine[] = [];
  const seen = new Set<string>();
  reads.forEach((raw, index) => {
    const reasons: string[] = [];
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      quarantined.push({ index, reasons: ['not-a-record'] });
      return;
    }
    const r = raw as Record<string, unknown>;
    for (const f of WALLET_FORBIDDEN_READ_FIELDS)
      if (f in r) reasons.push(`forbidden-field:${f}`);
    const state = r.state;
    if (state !== 'NOT_CONNECTED' && state !== 'NO_DATA' && state !== 'MEASURED')
      reasons.push('state-vocab');
    if (typeof r.network !== 'string' || !r.network.trim()) reasons.push('network-missing');
    if (typeof r.symbol !== 'string' || !r.symbol.trim()) reasons.push('symbol-missing');
    if (typeof r.source !== 'string' || !r.source.trim()) reasons.push('source-missing');
    if (typeof r.note !== 'string') reasons.push('note-missing');
    if (state === 'NOT_CONNECTED' || state === 'NO_DATA') {
      /* UNKNOWN is never zero and never a figure: an unmeasured
       * read carrying any measured field is a fabrication. */
      if (r.amount !== null) reasons.push('unmeasured-carries-amount');
      if (r.rawUnits !== null) reasons.push('unmeasured-carries-rawUnits');
      if (r.height !== null) reasons.push('unmeasured-carries-height');
      if (r.fetchedAt !== null) reasons.push('unmeasured-carries-fetchedAt');
      if (r.freshness !== 'UNKNOWN') reasons.push('unmeasured-freshness-not-unknown');
    }
    if (state === 'MEASURED') {
      if (typeof r.amount !== 'string' || !/^\d+(\.\d+)?$/.test(r.amount))
        reasons.push('measured-amount-not-decimal');
      if (typeof r.rawUnits !== 'string' || !/^\d+$/.test(r.rawUnits))
        reasons.push('measured-rawUnits-not-integer');
      if (typeof r.fetchedAt !== 'number' || !Number.isFinite(r.fetchedAt) || r.fetchedAt <= 0)
        reasons.push('measured-fetchedAt-invalid');
      else if (r.fetchedAt > now) reasons.push('measured-fetchedAt-future');
      else if (r.freshness !== freshnessFor(r.fetchedAt, now))
        reasons.push('freshness-disagrees-with-fetchedAt');
      if (r.height !== null &&
          (typeof r.height !== 'number' || !Number.isSafeInteger(r.height) || r.height < 0))
        reasons.push('height-invalid');
      if (r.source === 'none') reasons.push('measured-source-none');
    }
    const key = `${String(r.network)}|${String(r.symbol)}|${String(r.state)}|${String(r.fetchedAt)}`;
    if (seen.has(key)) reasons.push('duplicate-read');
    seen.add(key);
    if (reasons.length) quarantined.push({ index, reasons });
    else honest.push(raw as NativeBalanceRead);
  });
  return {
    honest, quarantined, checked: reads.length,
    canExecute: CAN_EXECUTE, executeState: EXECUTE_STATE, addressInvented: false,
  };
}

/* ---------------- Wave16 batch census + deep quarantine ----------------
 * Wave12 audited each read alone. A relayed BATCH can still lie
 * in ways no single read can: credential/execute fields nested
 * one level down, two MEASURED reads of the same network+symbol
 * at the same height disagreeing, or a later fetch reporting a
 * lower height than an earlier one (regression presented as
 * current). This census reuses auditWalletReads, then applies
 * those cross-read checks. Counts cover honest reads only;
 * quarantined reads are counted, never totalled into a balance.
 * No address is adopted or invented, EXECUTE stays disabled,
 * and an all-unmeasured batch reports measuredCount 0 with
 * state NOT_CONNECTED/NO_DATA — never a $0 balance. */
export interface WalletReadBatchCensus {
  checked: number;
  honestCount: number;
  quarantinedCount: number;
  byState: Record<ReadState, number>;
  byFreshness: Record<Freshness, number>;
  /** Cross-read violations (labels only, values never echoed). */
  violations: string[];
  canExecute: false;
  executeState: typeof EXECUTE_STATE;
  addressInvented: false;
  /** True only when every read was honest and cross-checks clean. */
  batchHonest: boolean;
}

function deepForbiddenWalletFields(value: unknown, path: string, out: string[], seen: Set<object>): void {
  if (!value || typeof value !== 'object' || seen.has(value)) return;
  seen.add(value);
  if (Array.isArray(value)) {
    value.forEach((v, i) => deepForbiddenWalletFields(v, `${path}[${i}]`, out, seen));
    return;
  }
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if ((WALLET_FORBIDDEN_READ_FIELDS as readonly string[]).includes(k) && path !== '')
      out.push(`nested-forbidden-field:${path}.${k}`);
    deepForbiddenWalletFields(v, path ? `${path}.${k}` : k, out, seen);
  }
}

export function walletReadBatchCensus(
  reads: readonly unknown[],
  now = Date.now(),
): WalletReadBatchCensus {
  const audit = auditWalletReads(reads, now);
  const violations: string[] = [];
  reads.forEach((raw, i) => {
    const found: string[] = [];
    deepForbiddenWalletFields(raw, '', found, new Set());
    for (const f of found) violations.push(`read-${i}:${f}`);
  });
  const measured = audit.honest.filter((r) => r.state === 'MEASURED');
  const byHeight = new Map<string, string>();
  for (const r of measured) {
    if (r.height === null) continue;
    const key = `${r.network}|${r.symbol}|${r.height}`;
    const prior = byHeight.get(key);
    if (prior !== undefined && prior !== r.rawUnits)
      violations.push(`same-height-conflict:${r.network}:${r.symbol}`);
    else byHeight.set(key, r.rawUnits as string);
  }
  const latestByPair = new Map<string, NativeBalanceRead>();
  for (const r of [...measured].sort((a, b) => (a.fetchedAt ?? 0) - (b.fetchedAt ?? 0))) {
    const key = `${r.network}|${r.symbol}`;
    const prior = latestByPair.get(key);
    if (prior && prior.height !== null && r.height !== null && r.height < prior.height)
      violations.push(`height-regression:${r.network}:${r.symbol}`);
    latestByPair.set(key, r);
  }
  const byState: Record<ReadState, number> = { NOT_CONNECTED: 0, NO_DATA: 0, MEASURED: 0 };
  const byFreshness: Record<Freshness, number> = { FRESH: 0, AGING: 0, STALE: 0, UNKNOWN: 0 };
  for (const r of audit.honest) { byState[r.state] += 1; byFreshness[r.freshness] += 1; }
  return {
    checked: audit.checked,
    honestCount: audit.honest.length,
    quarantinedCount: audit.quarantined.length,
    byState, byFreshness, violations,
    canExecute: CAN_EXECUTE, executeState: EXECUTE_STATE, addressInvented: false,
    batchHonest: audit.quarantined.length === 0 && violations.length === 0,
  };
}

/** One honest line for a batch: unmeasured is named, never $0. */
export function walletReadBatchLine(census: WalletReadBatchCensus): string {
  if (census.checked === 0)
    return 'Wallet reads: none measured on this surface (UNMEASURED, never $0). EXECUTE disabled; no address on record is invented here.';
  return `Wallet reads: ${census.byState.MEASURED} MEASURED, ${census.byState.NOT_CONNECTED} NOT_CONNECTED, ${census.byState.NO_DATA} NO_DATA, ${census.quarantinedCount} quarantined of ${census.checked} checked. EXECUTE disabled; read-only observation only.`;
}
/* ---------------- Wave21 read-set cross-consistency ----------------
 * Wave12 quarantines single forged reads. Wave21 checks the
 * honest remainder against each other and against the seams:
 * a MEASURED amount must equal its rawUnits at the seam's
 * decimals, its source must be an https endpoint, its
 * network/symbol must be a known seam pair, two reads at the
 * same height must not disagree, and height must not regress
 * as fetchedAt advances. Cross-network amounts are never
 * summed: the set total stays null / NOT_SUMMED (UNKNOWN is
 * not zero, and unlike units have no honest total).
 * Read-only observation only; EXECUTE stays DISABLED. */
export interface WalletReadSetDepth {
  checked: number;
  honest: number;
  quarantined: number;
  byState: Record<string, number>;
  byFreshness: Record<string, number>;
  violations: string[];
  total: null;
  totalState: 'NOT_SUMMED';
  canExecute: false;
  executeState: typeof EXECUTE_STATE;
  addressInvented: false;
}

const WALLET_SEAM_DECIMALS: Record<string, { symbol: string; decimals: number }> = {
  ...Object.fromEntries(
    EVM_CHAIN_SEAMS.map((s) => [s.network, { symbol: s.nativeSymbol, decimals: s.nativeDecimals }]),
  ),
  [SOLANA_SEAM.network]: { symbol: SOLANA_SEAM.nativeSymbol, decimals: 9 },
};

function normalizeDecimal(amount: string): string {
  if (!amount.includes('.')) return amount.replace(/^0+(?=\d)/, '');
  const [whole, frac] = amount.split('.');
  const trimmed = frac.replace(/0+$/, '');
  const w = whole.replace(/^0+(?=\d)/, '');
  return trimmed ? `${w}.${trimmed}` : w;
}

export function auditWalletReadSetDepth(
  reads: readonly unknown[],
  now = Date.now(),
): WalletReadSetDepth {
  const base = auditWalletReads(reads, now);
  const violations: string[] = [];
  const byState: Record<string, number> = {};
  const byFreshness: Record<string, number> = {};
  const byHeight = new Map<string, string>();
  const latestByNetwork = new Map<string, { fetchedAt: number; height: number }>();
  /* Wave31: the same network+symbol cannot be MEASURED and
   * NOT_CONNECTED/NO_DATA in one honest set — one of the two
   * claims about connection state is fabricated. */
  const statesByPair = new Map<string, Set<string>>();
  for (const r of base.honest) {
    const pair = `${r.network}|${r.symbol}`;
    const set = statesByPair.get(pair) ?? new Set<string>();
    set.add(r.state);
    statesByPair.set(pair, set);
  }
  for (const [pair, set] of statesByPair)
    if (set.has('MEASURED') && set.size > 1)
      violations.push(`pair-state-contradiction:${pair.split('|')[0]}`);
  for (const r of base.honest) {
    byState[r.state] = (byState[r.state] ?? 0) + 1;
    byFreshness[r.freshness] = (byFreshness[r.freshness] ?? 0) + 1;
    const seam = WALLET_SEAM_DECIMALS[r.network];
    if (!seam) violations.push(`unknown-network:${r.network}`);
    else if (seam.symbol !== r.symbol)
      violations.push(`symbol-mismatch:${r.network}`);
    if (r.state !== 'MEASURED') continue;
    /* Wave31: source must be a clean https URL — credentials,
     * query, or fragment in a recorded source are a secret-riding
     * channel, and a bare 'https://' prefix proved nothing. */
    let sourceOk = false;
    try {
      const u = new URL(r.source);
      sourceOk = u.protocol === 'https:' && !u.username && !u.password &&
        !u.search && !u.hash && u.hostname.includes('.');
    } catch { sourceOk = false; }
    if (!sourceOk)
      violations.push(`measured-source-not-https:${r.network}`);
    if (seam && r.amount !== null && r.rawUnits !== null) {
      let rendered: string | null = null;
      try { rendered = rawToDecimal(BigInt(r.rawUnits), seam.decimals); } catch { rendered = null; }
      if (rendered === null || normalizeDecimal(r.amount) !== rendered)
        violations.push(`amount-rawUnits-disagree:${r.network}`);
    }
    if (r.height !== null && r.amount !== null) {
      const key = `${r.network}|${r.height}`;
      const prior = byHeight.get(key);
      if (prior !== undefined && prior !== normalizeDecimal(r.amount))
        violations.push(`same-height-amount-conflict:${r.network}`);
      byHeight.set(key, normalizeDecimal(r.amount));
      if (r.fetchedAt !== null) {
        const latest = latestByNetwork.get(r.network);
        if (latest && r.fetchedAt > latest.fetchedAt && r.height < latest.height)
          violations.push(`height-regression:${r.network}`);
        if (!latest || r.fetchedAt >= latest.fetchedAt)
          latestByNetwork.set(r.network, { fetchedAt: r.fetchedAt, height: r.height });
      }
    }
  }
  return {
    checked: base.checked,
    honest: base.honest.length,
    quarantined: base.quarantined.length,
    byState, byFreshness, violations,
    total: null, totalState: 'NOT_SUMMED',
    canExecute: CAN_EXECUTE, executeState: EXECUTE_STATE, addressInvented: false,
  };
}
