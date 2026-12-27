/* MTI6 Universal Runtime Connect — client seam (owner Dec 26).
 * Screens request a capability domain; the gateway walks the
 * registry chain in order (read/catalog/status/quote legs only)
 * and names the answering provider, or the honest floor.
 * KEY_STORED is not connected; a dated probe ok is
 * CONNECTION_TESTED that day, never LIVE. Inference/session
 * legs never auto-run. Execution DISABLED. */
import { MASTER_API_DOMAINS } from './master-universal-api-registry.ts';

export interface UniversalAttempt {
  provider: string; action?: string; kind?: string;
  disposition: string; outcome: string; http?: number;
}
export interface UniversalRouteResult {
  domain: string; answeredBy: string | null; action?: string;
  floor?: string; localFallback?: string; dated: string;
  attempts: UniversalAttempt[]; data: unknown; note: string;
  connectionTested?: { provider: string; action: string; verdict: string; dated: string }[];
  execution: 'DISABLED';
}

export const UNIVERSAL_DOMAIN_IDS = MASTER_API_DOMAINS.map((d) => d.id);

async function gateway(action: string, payload: unknown): Promise<UniversalRouteResult> {
  const res = await fetch('/api/mti6', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, payload }),
  });
  const body = await res.json().catch(() => null);
  if (!body?.ok) {
    return {
      domain: String((payload as { domain?: string })?.domain ?? 'unknown'),
      answeredBy: null, floor: 'NOT_CONNECTED', dated: new Date().toISOString().slice(0, 10),
      attempts: [], data: null,
      note: body?.error?.message ?? 'Gateway unreachable; NOT_CONNECTED, nothing invented.',
      execution: 'DISABLED',
    };
  }
  return body.data as UniversalRouteResult;
}

/** Route one capability domain through its fallback chain. */
export function universalRoute(domain: string, legPayload?: Record<string, unknown>) {
  return gateway('universal.route', { domain, ...(legPayload ? { legPayload } : {}) });
}

/** Dated probe of one domain chain (read/catalog legs only). */
export function universalProbe(domain: string) {
  return gateway('universal.probe', { domain });
}

/** Every leg disposition; probes nothing upstream. */
export async function universalStatus(): Promise<unknown> {
  const res = await fetch('/api/mti6', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'universal.status', payload: {} }),
  });
  const body = await res.json().catch(() => null);
  return body?.ok ? body.data : null;
}

export function universalRuntimeCanExecute(): false { return false; }
