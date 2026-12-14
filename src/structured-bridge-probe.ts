/* Structured-bridge re-probe seam (wave-2 lane W2-1, 2026-12-14).
 *
 * The recorded probe evidence lives in the shared contract
 * (packages/knowledge-data/src/structured-bridges.ts) and is
 * what the structured panel renders. This seam is the explicit,
 * owner/coordinator-triggered re-verification read behind it:
 * it re-probes a registry-recorded candidate keyless and
 * returns observation evidence ONLY (HTTP status, CORS, shape
 * counts) — never figures mounted on the structured screen,
 * never a score, never execution. Payloads are heavy
 * (DefiLlama yields ~10.5 MB), so nothing here auto-fetches on
 * render; the governed legs (fetchYields / fetchDexVolumes /
 * GoPlus security leg) remain the cached data paths on the
 * screens that already mount them. 429 is a hard stop: record
 * RATE_LIMITED and do not retry inside the TTL. */
import { structuredBridgeFor } from './structured-bridges';

export interface BridgeReprobeEndpoint {
  label: string;
  url: string;
}

export const BRIDGE_REPROBE_ENDPOINTS: Record<string, BridgeReprobeEndpoint[]> = {
  opportunities: [
    { label: 'DefiLlama Yields pools', url: 'https://yields.llama.fi/pools' },
    {
      label: 'DefiLlama DEX Overview',
      url: 'https://api.llama.fi/overview/dexs?excludeTotalDataChart=true&excludeTotalDataChartBreakdown=true',
    },
  ],
  risk: [
    {
      label: 'GoPlus token_security (chain 1, USDC contract)',
      url: 'https://api.gopluslabs.io/api/v1/token_security/1?contract_addresses=0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
    },
  ],
};

export type BridgeReprobeState =
  | 'PROBED_OK' | 'RATE_LIMITED' | 'UNREACHABLE' | 'NOT_RECORDED';

export interface BridgeReprobeResult {
  workspaceId: string;
  state: BridgeReprobeState;
  probedAt: string;
  endpoints: {
    label: string;
    httpStatus: number | null;
    cors: string;
    shapeNote: string;
  }[];
  note: string;
  execution: 'DISABLED';
}

type FetchImpl = (url: string, init?: { headers?: Record<string, string> }) => Promise<{
  status: number;
  headers: { get(name: string): string | null };
  text(): Promise<string>;
}>;

const cache = new Map<string, { at: number; result: BridgeReprobeResult }>();

function shapeNote(label: string, body: string): string {
  try {
    const d: unknown = JSON.parse(body);
    if (d && typeof d === 'object') {
      const rec = d as Record<string, unknown>;
      if (Array.isArray(rec.data)) return `data[] ${rec.data.length} rows`;
      if (Array.isArray(rec.protocols)) return `protocols[] ${rec.protocols.length} rows`;
      if (rec.result && typeof rec.result === 'object') {
        const first = Object.values(rec.result as Record<string, unknown>)[0];
        const fields = first && typeof first === 'object' ? Object.keys(first).length : 0;
        return `result keyed by contract, ${fields} fields on first subject`;
      }
      return `top-level keys: ${Object.keys(rec).slice(0, 6).join(', ')}`;
    }
  } catch {
    return 'body not JSON at probe read — shape UNKNOWN';
  }
  return `${label}: shape UNKNOWN`;
}

/** Re-probe a registry-recorded bridge candidate. Workspaces
 *  without a probe record (draft or gated) return NOT_RECORDED
 *  and fetch nothing — gated seats are never probed. */
export async function reprobeStructuredBridge(
  workspaceId: string,
  fetchImpl: FetchImpl = (url, init) => fetch(url, init),
  now: number = Date.now(),
): Promise<BridgeReprobeResult> {
  const probedAt = new Date(now).toISOString();
  const bridge = structuredBridgeFor(workspaceId);
  const endpoints = BRIDGE_REPROBE_ENDPOINTS[workspaceId];
  if (!bridge || bridge.bridgeState !== 'REGISTRY_RECORDED_PROBED_NOT_MOUNTED' || !endpoints) {
    return {
      workspaceId, state: 'NOT_RECORDED', probedAt, endpoints: [],
      note: 'No registry-recorded probe for this workspace; nothing fetched. Draft and gated bridges are never probed.',
      execution: 'DISABLED',
    };
  }
  const ttlMs = Math.min(...bridge.candidates.map((c) => c.cacheTtlSeconds)) * 1000;
  const hit = cache.get(workspaceId);
  if (hit && now - hit.at < ttlMs) return hit.result;

  const out: BridgeReprobeResult['endpoints'] = [];
  let state: BridgeReprobeState = 'PROBED_OK';
  for (const ep of endpoints) {
    try {
      const res = await fetchImpl(ep.url, { headers: { Origin: 'https://deploy-preview-1--mti6-gtadwiy-cockpit.netlify.app' } });
      const cors = res.headers.get('access-control-allow-origin') ?? 'none observed';
      if (res.status === 429) {
        state = 'RATE_LIMITED';
        out.push({ label: ep.label, httpStatus: 429, cors, shapeNote: '429 — hard stop, not re-probed inside TTL' });
        break;
      }
      const body = res.status === 200 ? await res.text() : '';
      if (res.status !== 200) state = 'UNREACHABLE';
      out.push({
        label: ep.label, httpStatus: res.status, cors,
        shapeNote: res.status === 200 ? shapeNote(ep.label, body) : `HTTP ${res.status} — shape UNKNOWN`,
      });
    } catch {
      state = 'UNREACHABLE';
      out.push({ label: ep.label, httpStatus: null, cors: 'UNKNOWN', shapeNote: 'fetch failed — UNKNOWN, never zero' });
    }
  }
  const result: BridgeReprobeResult = {
    workspaceId, state, probedAt, endpoints: out,
    note: 'Re-probe evidence only; screen stays structured, nothing mounted, pipeline caps unchanged.',
    execution: 'DISABLED',
  };
  cache.set(workspaceId, { at: now, result });
  return result;
}
