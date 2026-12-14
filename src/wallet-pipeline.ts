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

export function walletRiskDimensions(entry: RegistryEntry | null): RiskDimension[] {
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
    { id: 'exposure', label: 'On-chain exposure', state: 'UNKNOWN',
      detail: 'Approvals/allowances for this address have not been read yet — UNKNOWN, not assumed safe.' },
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
  return bad;
}
