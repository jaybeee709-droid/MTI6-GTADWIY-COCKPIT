/* RPC Federation health read via gateway rpc.federation.
 * Allowlist server-side; client sends only an optional tier.
 * No URL/method from client, no signing/broadcast. */
import { governed, type Observation } from './live-data-core';
import type { RpcHealthRow, RpcTier } from './rpc-federation';

export interface RpcFederationRead {
  tier: string; rows: RpcHealthRow[]; endpoints: number;
  live: number; unreachable: number; mismatch: number; cached: boolean;
}

export function fetchRpcFederation(tier?: RpcTier): Promise<Observation<RpcFederationRead>> {
  return governed<RpcFederationRead>(`rpc-federation:${tier ?? 'ALL'}`, 60_000, ['MTI6 gateway rpc.federation (allowlist)'], async () => {
    const res = await fetch('/api/mti6', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'rpc.federation', payload: tier ? { tier } : {} }),
    });
    const body = await res.json().catch(() => null);
    if (!res.ok || !body?.ok || !body.data || !Array.isArray(body.data.rows)) return null;
    return { value: body.data as RpcFederationRead, source: 'MTI6 gateway rpc.federation',
      note: 'Measured allowlist probes at fetch time. UNREACHABLE = UNKNOWN, never zero. Read-only.' };
  });
}
