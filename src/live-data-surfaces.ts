/* Split from live-data.ts (v261) — move-only refactor, no behaviour change. See the barrel src/live-data.ts. */
/* Weather + governance + the useObservation hook + formatting
 * helpers (fmtUsd / fmtTime). */
import { useCallback, useEffect, useRef, useState } from 'react';
import { governed, fetchJson, fetchJsonPost, isRecord, noData, type Observation } from './live-data-core';

/* ------------- weather (Open-Meteo — keyless, probed 2026-11-24) ------ */
export interface WeatherNow {
  tempF: number;
  feelsF: number | null;
  humidity: number | null;
  windMph: number | null;
  code: number;
  highF: number | null;
  lowF: number | null;
}

export function fetchWeather(lat: number, lon: number): Promise<Observation<WeatherNow>> {
  return governed<WeatherNow>(`weather:openmeteo:${lat},${lon}`, 600_000, ['Open-Meteo'], async () => {
    const j = (await fetchJson(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&temperature_unit=fahrenheit&wind_speed_unit=mph&forecast_days=1`,
    )) as {
      current?: { temperature_2m?: unknown; apparent_temperature?: unknown; relative_humidity_2m?: unknown; wind_speed_10m?: unknown; weather_code?: unknown };
      daily?: { temperature_2m_max?: unknown[]; temperature_2m_min?: unknown[] };
    } | null;
    const c = j?.current;
    if (!c || typeof c.temperature_2m !== 'number' || typeof c.weather_code !== 'number') return null;
    const num = (v: unknown): number | null => (typeof v === 'number' ? v : null);
    return {
      value: {
        tempF: c.temperature_2m,
        feelsF: num(c.apparent_temperature),
        humidity: num(c.relative_humidity_2m),
        windMph: num(c.wind_speed_10m),
        code: c.weather_code,
        highF: num(j?.daily?.temperature_2m_max?.[0]),
        lowF: num(j?.daily?.temperature_2m_min?.[0]),
      },
      source: 'Open-Meteo',
    };
  });
}

/* ---------------- governance (Snapshot — keyless GraphQL) ------------- */

export interface GovernanceProposal {
  id: string;
  title: string;
  spaceId: string;
  spaceName: string;
  state: string;
  created: number; // epoch seconds, as the source reports
  end: number; // epoch seconds
}

/** Watched Snapshot spaces — every id here was verified against
 * the Snapshot API itself on 2026-11-24 (the space query returned
 * its name). Ids that answered null (aave.eth, makerdao.eth,
 * comp-voting.eth, pendlefinance.eth, optimismgov.eth, …) are
 * EXCLUDED — a watched space is never guessed. */
export const GOVERNANCE_SPACES: { id: string; name: string }[] = [
  { id: 'uniswapgovernance.eth', name: 'Uniswap' },
  { id: 'lido-snapshot.eth', name: 'Lido' },
  { id: 'balancer.eth', name: 'Balancer' },
  { id: 'curve.eth', name: 'Curve Finance' },
  { id: 'ens.eth', name: 'ENS' },
  { id: 'arbitrumfoundation.eth', name: 'Arbitrum DAO' },
  { id: 'safe.eth', name: 'SafeDAO' },
  { id: 'gmx.eth', name: 'GMX' },
];

export function fetchGovernanceProposals(): Promise<Observation<GovernanceProposal[]>> {
  return governed<GovernanceProposal[]>('governance:snapshot', 600_000, ['Snapshot GraphQL'], async () => {
    const query = `{ proposals(first: 30, skip: 0, where: { space_in: [${GOVERNANCE_SPACES.map(
      (s) => `"${s.id}"`,
    ).join(', ')}] }, orderBy: "created", orderDirection: desc) { id title state created end space { id name } } }`;
    const data = await fetchJsonPost('https://hub.snapshot.org/graphql', { query });
    if (!isRecord(data) || !isRecord(data.data) || !Array.isArray(data.data.proposals)) return null;
    const out: GovernanceProposal[] = [];
    for (const raw of data.data.proposals as Record<string, unknown>[]) {
      if (!raw || typeof raw.id !== 'string' || typeof raw.title !== 'string') continue;
      const space = isRecord(raw.space) ? raw.space : {};
      out.push({
        id: raw.id,
        title: raw.title,
        spaceId: typeof space.id === 'string' ? space.id : '',
        spaceName: typeof space.name === 'string' ? space.name : '',
        state: typeof raw.state === 'string' ? raw.state : 'unknown',
        created: typeof raw.created === 'number' ? raw.created : 0,
        end: typeof raw.end === 'number' ? raw.end : 0,
      });
    }
    return out.length > 0 ? { value: out, source: 'Snapshot GraphQL' } : null;
  });
}

/* ---------------- React hook ---------------- */

export function useObservation<T>(
  load: () => Promise<Observation<T>>,
  deps: unknown[],
): { obs: Observation<T>; refresh: () => void; loading: boolean } {
  const [obs, setObs] = useState<Observation<T>>(() =>
    noData([], 'Not fetched yet.'),
  );
  const [loading, setLoading] = useState(false);
  const loadRef = useRef(load);
  loadRef.current = load;
  const runId = useRef(0);

  const refresh = useCallback(() => {
    const id = ++runId.current;
    setLoading(true);
    loadRef
      .current()
      .then((result) => {
        if (runId.current === id) {
          setObs(result);
          setLoading(false);
        }
      })
      .catch(() => {
        if (runId.current === id) setLoading(false);
      });
  }, []);

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { obs, refresh, loading };
}

/* ---------------- formatting ---------------- */

export function fmtUsd(v: number): string {
  return v.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: v >= 1 ? 2 : 4,
    maximumFractionDigits: v >= 1 ? 2 : 4,
  });
}

export function fmtTime(epochMs: number | null): string {
  if (epochMs === null) return '—';
  return new Date(epochMs).toLocaleTimeString('en-US', { hour12: false });
}
