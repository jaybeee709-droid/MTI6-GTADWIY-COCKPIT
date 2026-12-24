/* MTI6 Hooks Lane A — GraphQL client (2026-12-23).
 * Fills the audit gap api.graphql-client (PARTIAL: "no general
 * GraphQL client hook measured live"). Real client over fetch,
 * but constructing it connects NOTHING and no endpoint is
 * baked in: state is NOT_CONNECTED until a caller-supplied
 * endpoint answers a real request, and that answer proves
 * only that one request — never a standing "connected" claim.
 * Queries are reads. Mutations are classified and refused by
 * default (execution DISABLED); subscriptions are a
 * NOT_CONNECTED seam (needs graphql-ws/SSE transport + ruling).
 * Headers are caller-supplied per request, never stored,
 * logged, or defaulted here. Erasable TS only. */

export const GRAPHQL_EXECUTION = 'DISABLED' as const;

export type GraphqlOperationKind = 'query' | 'mutation' | 'subscription' | 'unknown';

/** Classify the first operation in a document (shorthand = query). */
export function graphqlOperationKind(document: string): GraphqlOperationKind {
  const stripped = document.replace(/#[^\n]*/g, ' ').trimStart();
  if (stripped.startsWith('{')) return 'query';
  const m = /^(query|mutation|subscription)\b/.exec(stripped);
  return m ? (m[1] as GraphqlOperationKind) : 'unknown';
}

/** https only, except http on loopback. No credentials in URL. */
export function graphqlEndpointProblems(endpoint: string): string[] {
  let u: URL;
  try { u = new URL(endpoint); } catch { return ['not a valid URL']; }
  const out: string[] = [];
  const loopback = ['localhost', '127.0.0.1', '::1'].includes(u.hostname);
  if (u.protocol !== 'https:' && !(u.protocol === 'http:' && loopback)) {
    out.push('GraphQL endpoint must be https (http allowed on loopback only)');
  }
  if (u.username || u.password) out.push('credentials must not be embedded in the endpoint URL');
  for (const k of u.searchParams.keys()) {
    if (/key|token|secret|password|auth/i.test(k)) {
      out.push(`credential-shaped query param "${k}" refused; keyed endpoints go via gateway`);
    }
  }
  return out;
}

export interface GraphqlErrorItem { message: string; path?: (string | number)[] }

export type GraphqlResult<T> =
  | { ok: true; data: T; errors: GraphqlErrorItem[]; httpStatus: number;
      connection: 'ANSWERED_ONCE_NOT_A_STANDING_CONNECTION'; execution: 'DISABLED' }
  | { ok: false; reason: string; errors: GraphqlErrorItem[]; httpStatus: number | null;
      connection: 'NOT_CONNECTED'; execution: 'DISABLED' };

export interface GraphqlRequestOptions {
  variables?: Record<string, unknown>;
  operationName?: string;
  headers?: Record<string, string>;  // per-request only, never stored
  timeoutMs?: number;
  signal?: AbortSignal;
}

export type FetchLike = (url: string, init: {
  method: string; headers: Record<string, string>; body: string; signal: AbortSignal;
}) => Promise<{ status: number; json(): Promise<unknown> }>;

const fail = (reason: string, httpStatus: number | null = null,
  errors: GraphqlErrorItem[] = []): GraphqlResult<never> => ({
  ok: false, reason, errors, httpStatus,
  connection: 'NOT_CONNECTED', execution: 'DISABLED',
});

export class GraphqlClient {
  readonly execution = 'DISABLED' as const;
  /** No standing connection is ever claimed by this client. */
  readonly connection = 'NOT_CONNECTED' as const;
  private endpoint: string;
  private fetchFn: FetchLike | null;

  constructor(endpoint: string, fetchFn?: FetchLike) {
    this.endpoint = endpoint;
    this.fetchFn = fetchFn ?? (typeof fetch === 'function'
      ? (fetch as unknown as FetchLike) : null);
  }

  /** Subscription seam: honest NOT_CONNECTED, never a fake stream. */
  subscribe(): { connection: 'NOT_CONNECTED'; execution: 'DISABLED'; reason: string } {
    return { connection: 'NOT_CONNECTED', execution: 'DISABLED',
      reason: 'GraphQL subscriptions need a graphql-ws or SSE transport decision + endpoint; '
        + 'no transport is bundled, nothing was connected' };
  }

  async request<T = unknown>(document: string,
    opts: GraphqlRequestOptions = {}): Promise<GraphqlResult<T>> {
    const problems = graphqlEndpointProblems(this.endpoint);
    if (problems.length) return fail(problems.join('; '));
    if (!document.trim()) return fail('empty GraphQL document');
    const kind = graphqlOperationKind(document);
    if (kind === 'unknown') return fail('could not classify operation (query/mutation/subscription)');
    if (kind === 'mutation') {
      return fail('mutations refused: execution DISABLED; a mutation is a write and needs '
        + 'its own owner ruling per endpoint, never a silent client default');
    }
    if (kind === 'subscription') return fail(this.subscribe().reason);
    if (!this.fetchFn) return fail('fetch unsupported in this runtime');

    const timeoutMs = opts.timeoutMs ?? 15_000;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    const onAbort = () => ctrl.abort();
    opts.signal?.addEventListener('abort', onAbort, { once: true });
    try {
      const res = await this.fetchFn(this.endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json',
          ...(opts.headers ?? {}) },
        body: JSON.stringify({ query: document, variables: opts.variables ?? {},
          ...(opts.operationName ? { operationName: opts.operationName } : {}) }),
        signal: ctrl.signal,
      });
      let body: unknown;
      try { body = await res.json(); } catch {
        return fail('endpoint returned non-JSON', res.status);
      }
      const b = (body ?? {}) as { data?: T; errors?: GraphqlErrorItem[] };
      const errors = Array.isArray(b.errors) ? b.errors : [];
      if (res.status < 200 || res.status >= 300) {
        return fail(`HTTP ${res.status}`, res.status, errors);
      }
      if (b.data === undefined || b.data === null) {
        return fail(errors.length ? 'GraphQL errors with no data' : 'response had no data',
          res.status, errors);
      }
      return { ok: true, data: b.data, errors, httpStatus: res.status,
        connection: 'ANSWERED_ONCE_NOT_A_STANDING_CONNECTION', execution: 'DISABLED' };
    } catch (e) {
      const name = (e as { name?: string })?.name;
      return fail(name === 'AbortError'
        ? `aborted (timeout ${timeoutMs}ms or caller signal)` : `fetch failed: ${String(e)}`);
    } finally {
      clearTimeout(timer);
      opts.signal?.removeEventListener('abort', onAbort);
    }
  }
}

export function graphqlCapability(): {
  client: 'PRESENT'; connection: 'NOT_CONNECTED'; execution: 'DISABLED';
  mutations: 'REFUSED'; subscriptions: 'NOT_CONNECTED'; note: string;
} {
  return { client: 'PRESENT', connection: 'NOT_CONNECTED', execution: 'DISABLED',
    mutations: 'REFUSED', subscriptions: 'NOT_CONNECTED',
    note: 'Client hook present; no endpoint configured or measured live in this lane' };
}
