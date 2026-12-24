/* MTI6 Hooks Lane C — RPC federation: failover + health scoring,
 * READ-ONLY only. Closes audit gap rpc.federation-failover
 * ("recorded labels only; failover not re-measured").
 *
 * Truth discipline:
 *  - No endpoint ships here and none is claimed connected. The
 *    caller supplies endpoints; every record starts NOT_CONNECTED
 *    with health UNKNOWN. A score exists ONLY from observations
 *    actually recorded through recordObservation() — no data is
 *    score:null / UNKNOWN, never 0 (UNMEASURED != 0).
 *  - Health is local bookkeeping about past attempts, not a live
 *    probe. This module makes no network call of its own: the
 *    transport is injected by the caller.
 *  - Read-only allowlist, deny-first: any sign/send/submit/
 *    broadcast/airdrop-shaped method is refused before transport,
 *    even if a caller allowlists it. Execution DISABLED; there is
 *    no path here to sign, send, or move money.
 * Erasable TS only. Clock injectable for tests. */

export const RPC_FEDERATION_EXECUTION = 'DISABLED' as const;
export function canExecuteTransaction(): false { return false; }

/** Read-only methods this federation will ever carry. */
export const READ_ONLY_RPC_METHODS = [
  // EVM reads
  'eth_blockNumber', 'eth_call', 'eth_chainId', 'eth_estimateGas',
  'eth_feeHistory', 'eth_gasPrice', 'eth_getBalance', 'eth_getBlockByHash',
  'eth_getBlockByNumber', 'eth_getCode', 'eth_getLogs',
  'eth_getStorageAt', 'eth_getTransactionByHash',
  'eth_getTransactionCount', 'eth_getTransactionReceipt',
  'net_listening', 'net_version', 'web3_clientVersion',
  // Solana reads
  'getAccountInfo', 'getBalance', 'getBlockHeight', 'getEpochInfo',
  'getHealth', 'getLatestBlockhash', 'getSlot', 'getTransaction',
  'getVersion', 'isBlockhashValid',
] as const;
const READ_ONLY = new Set<string>(READ_ONLY_RPC_METHODS);

/** Deny-first: checked before the allowlist, cannot be overridden. */
const FORBIDDEN = /send|sign|submit|broadcast|airdrop|transfer|withdraw|swap|execute|personal_|wallet_/i;

export type RpcMethodVerdict =
  | { allowed: true }
  | { allowed: false; reason: 'FORBIDDEN_METHOD' | 'NOT_READ_ONLY_ALLOWLISTED' };

export function rpcMethodVerdict(method: string): RpcMethodVerdict {
  if (typeof method !== 'string' || FORBIDDEN.test(method)) {
    return { allowed: false, reason: 'FORBIDDEN_METHOD' };
  }
  if (!READ_ONLY.has(method)) {
    return { allowed: false, reason: 'NOT_READ_ONLY_ALLOWLISTED' };
  }
  return { allowed: true };
}

export interface RpcEndpoint {
  id: string;
  /** https URL supplied by caller. Never put a key in source; a
   *  keyed URL belongs in server config, and errors redact it. */
  url: string;
  chain: string;
  priority: number; // lower tried first when scores tie/absent
  enabled: boolean;
  connection: 'NOT_CONNECTED'; // until a measured call proves a leg
}

export function rpcEndpoint(
  id: string, url: string, chain: string, priority = 100,
): RpcEndpoint {
  return { id, url, chain, priority, enabled: true, connection: 'NOT_CONNECTED' };
}

export interface RpcObservation {
  atMs: number;
  ok: boolean;
  latencyMs: number | null; // null = unmeasured, never faked as 0
  status: number | null;
}

export interface RpcHealth {
  endpointId: string;
  state: 'UNKNOWN' | 'HEALTHY' | 'DEGRADED' | 'COOLDOWN';
  /** 0..100 from recorded observations only; null = UNKNOWN. */
  score: number | null;
  observations: number;
  successes: number;
  failures: number;
  consecutiveFailures: number;
  ewmaLatencyMs: number | null;
  lastOkAtMs: number | null;
  lastFailAtMs: number | null;
  cooldownUntilMs: number | null;
}

export interface FederationOptions {
  /** Consecutive failures that open the circuit. Default 3. */
  failureThreshold?: number;
  /** How long an opened circuit stays out of rotation. Default 30s. */
  cooldownMs?: number;
  /** Observations kept per endpoint (ring). Default 50. */
  windowSize?: number;
  now?: () => number;
}

interface EndpointState {
  endpoint: RpcEndpoint;
  obs: RpcObservation[];
  consecutiveFailures: number;
  ewmaLatencyMs: number | null;
  lastOkAtMs: number | null;
  lastFailAtMs: number | null;
  cooldownUntilMs: number | null;
}

export class RpcFederation {
  private states = new Map<string, EndpointState>();
  private failureThreshold: number;
  private cooldownMs: number;
  private windowSize: number;
  private now: () => number;

  constructor(endpoints: RpcEndpoint[] = [], opts: FederationOptions = {}) {
    this.failureThreshold = Math.max(1, opts.failureThreshold ?? 3);
    this.cooldownMs = Math.max(0, opts.cooldownMs ?? 30_000);
    this.windowSize = Math.max(1, opts.windowSize ?? 50);
    this.now = opts.now ?? Date.now;
    for (const e of endpoints) this.add(e);
  }

  add(endpoint: RpcEndpoint): void {
    if (this.states.has(endpoint.id)) throw new Error(`duplicate endpoint ${endpoint.id}`);
    let u: URL;
    try { u = new URL(endpoint.url); } catch { throw new Error(`bad url for ${endpoint.id}`); }
    if (u.protocol !== 'https:') throw new Error(`endpoint ${endpoint.id} must be https`);
    this.states.set(endpoint.id, {
      endpoint, obs: [], consecutiveFailures: 0, ewmaLatencyMs: null,
      lastOkAtMs: null, lastFailAtMs: null, cooldownUntilMs: null,
    });
  }

  recordObservation(id: string, o: Omit<RpcObservation, 'atMs'> & { atMs?: number }): RpcHealth {
    const s = this.must(id);
    const atMs = o.atMs ?? this.now();
    s.obs.push({ atMs, ok: o.ok, latencyMs: o.latencyMs, status: o.status });
    if (s.obs.length > this.windowSize) s.obs.splice(0, s.obs.length - this.windowSize);
    if (o.ok) {
      s.consecutiveFailures = 0;
      s.lastOkAtMs = atMs;
      s.cooldownUntilMs = null; // a success closes the circuit
      if (o.latencyMs !== null && Number.isFinite(o.latencyMs)) {
        s.ewmaLatencyMs = s.ewmaLatencyMs === null
          ? o.latencyMs
          : s.ewmaLatencyMs * 0.7 + o.latencyMs * 0.3;
      }
    } else {
      s.consecutiveFailures += 1;
      s.lastFailAtMs = atMs;
      if (s.consecutiveFailures >= this.failureThreshold) {
        s.cooldownUntilMs = atMs + this.cooldownMs;
      }
    }
    return this.health(id);
  }

  health(id: string): RpcHealth {
    const s = this.must(id);
    const total = s.obs.length;
    const successes = s.obs.filter((o) => o.ok).length;
    const inCooldown = s.cooldownUntilMs !== null && this.now() < s.cooldownUntilMs;
    let score: number | null = null;
    if (total > 0) {
      // Success rate dominates; latency only breaks quality down
      // when actually measured. 100ms=full marks, >=2s=none.
      const rate = successes / total;
      const latencyFactor = s.ewmaLatencyMs === null ? 1
        : Math.max(0, Math.min(1, 1 - (s.ewmaLatencyMs - 100) / 1900));
      score = Math.round(100 * rate * (0.7 + 0.3 * latencyFactor)
        - Math.min(20, s.consecutiveFailures * 5));
      score = Math.max(0, Math.min(100, score));
    }
    return {
      endpointId: id,
      state: total === 0 ? 'UNKNOWN'
        : inCooldown ? 'COOLDOWN'
        : (score !== null && score >= 70 ? 'HEALTHY' : 'DEGRADED'),
      score, observations: total, successes, failures: total - successes,
      consecutiveFailures: s.consecutiveFailures,
      ewmaLatencyMs: s.ewmaLatencyMs === null ? null
        : Math.round(s.ewmaLatencyMs),
      lastOkAtMs: s.lastOkAtMs, lastFailAtMs: s.lastFailAtMs,
      cooldownUntilMs: inCooldown ? s.cooldownUntilMs : null,
    };
  }

  /** Failover order: eligible endpoints, best first. UNKNOWN-score
   *  endpoints rank after measured-healthy ones but before
   *  measured-degraded ones; COOLDOWN/disabled are excluded.
   *  Ties break by priority, then id (deterministic). */
  failoverOrder(chain?: string): RpcEndpoint[] {
    const rows = [...this.states.values()]
      .filter((s) => s.endpoint.enabled
        && (chain === undefined || s.endpoint.chain === chain))
      .map((s) => ({ s, h: this.health(s.endpoint.id) }))
      .filter(({ h }) => h.state !== 'COOLDOWN');
    const rank = (h: RpcHealth): number =>
      h.state === 'HEALTHY' ? 0 : h.state === 'UNKNOWN' ? 1 : 2;
    rows.sort((a, b) =>
      rank(a.h) - rank(b.h)
      || (b.h.score ?? -1) - (a.h.score ?? -1)
      || a.s.endpoint.priority - b.s.endpoint.priority
      || a.s.endpoint.id.localeCompare(b.s.endpoint.id));
    return rows.map(({ s }) => s.endpoint);
  }

  private must(id: string): EndpointState {
    const s = this.states.get(id);
    if (!s) throw new Error(`unknown endpoint ${id}`);
    return s;
  }
}

/* ---- read-only call with failover over an injected transport ---- */

export interface RpcTransportResult { status: number; body: unknown }
export type RpcTransport = (
  endpoint: RpcEndpoint, payload: unknown,
) => Promise<RpcTransportResult>;

export interface RpcCallOutcome {
  result: unknown;
  endpointId: string;
  attempts: { endpointId: string; outcome: string; status: number | null }[];
}

/** RPC errors that will fail identically everywhere: do not fail over. */
const DETERMINISTIC_RPC_CODES = new Set([-32700, -32600, -32601, -32602]);

export async function callReadOnlyRpc(
  fed: RpcFederation,
  chain: string,
  method: string,
  params: unknown,
  transport: RpcTransport,
  opts: { maxEndpoints?: number; now?: () => number } = {},
): Promise<RpcCallOutcome> {
  const verdict = rpcMethodVerdict(method);
  if (!verdict.allowed) {
    throw new Error(`RPC method refused (${verdict.reason}): read-only federation, execution DISABLED`);
  }
  const now = opts.now ?? Date.now;
  const order = fed.failoverOrder(chain)
    .slice(0, Math.max(1, opts.maxEndpoints ?? 4));
  if (!order.length) {
    throw new Error(`no eligible RPC endpoint for chain ${chain} (none configured, or all in cooldown)`);
  }
  const attempts: RpcCallOutcome['attempts'] = [];
  let lastError = 'no attempt made';
  for (const endpoint of order) {
    const started = now();
    try {
      const { status, body } = await transport(endpoint, {
        jsonrpc: '2.0', id: 1, method, params,
      });
      const latencyMs = Math.max(0, now() - started);
      if (status === 429 || status >= 500) {
        fed.recordObservation(endpoint.id, { ok: false, latencyMs, status });
        attempts.push({ endpointId: endpoint.id, outcome: `HTTP_${status}`, status });
        lastError = `HTTP ${status} from ${endpoint.id}`;
        continue;
      }
      const b = body as { result?: unknown; error?: { code?: number; message?: string } } | null;
      if (!b || typeof b !== 'object' || (!('result' in b) && !('error' in b))) {
        fed.recordObservation(endpoint.id, { ok: false, latencyMs, status });
        attempts.push({ endpointId: endpoint.id, outcome: 'MALFORMED_RESPONSE', status });
        lastError = `malformed JSON-RPC response from ${endpoint.id}`;
        continue;
      }
      if (b.error) {
        const code = typeof b.error.code === 'number' ? b.error.code : null;
        attempts.push({ endpointId: endpoint.id, outcome: `RPC_ERROR_${code ?? 'UNKNOWN'}`, status });
        if (code !== null && DETERMINISTIC_RPC_CODES.has(code)) {
          // Caller error, not endpoint ill-health: do not punish
          // the endpoint, do not waste failover on it.
          throw new Error(`RPC error ${code} for ${method}: ${b.error.message ?? 'no message'}`);
        }
        fed.recordObservation(endpoint.id, { ok: false, latencyMs, status });
        lastError = `RPC error ${code ?? 'unknown'} from ${endpoint.id}`;
        continue;
      }
      fed.recordObservation(endpoint.id, { ok: true, latencyMs, status });
      attempts.push({ endpointId: endpoint.id, outcome: 'OK', status });
      return { result: b.result, endpointId: endpoint.id, attempts };
    } catch (err) {
      if (err instanceof Error && err.message.startsWith('RPC error ')) throw err;
      const latencyMs = Math.max(0, now() - started);
      fed.recordObservation(endpoint.id, { ok: false, latencyMs, status: null });
      attempts.push({ endpointId: endpoint.id, outcome: 'TRANSPORT_ERROR', status: null });
      lastError = `transport error from ${endpoint.id}`;
    }
  }
  throw new Error(`read-only RPC ${method} failed on all ${attempts.length} endpoint(s); last: ${lastError}`);
}
