/* Data Acquisition Federation gateway read (2026-12-13):
 * priority queue + vault registry (names only) in one governed
 * observation. Recorded state only — no signup, no scraping. */
import { governed, type Observation } from './live-data-core';

export interface AcquisitionRead {
  domains: number;
  p1: { categoryId: string; title: string; owner: string; nextAction: string }[];
  vault: { configured: number; rejected: number; planned: number; unknown: number };
}

async function gatewayPost(action: string, payload: Record<string, unknown>) {
  const res = await fetch('/api/mti6', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, payload }),
  });
  return { res, body: await res.json().catch(() => null) };
}

export function fetchAcquisition(): Promise<Observation<AcquisitionRead>> {
  return governed<AcquisitionRead>('acquisition-federation', 120_000,
    ['MTI6 gateway acquisition.priority + acquisition.vault'], async () => {
      const [pri, vault] = await Promise.all([
        gatewayPost('acquisition.priority', { priority: 'P1_FREE_KEY' }),
        gatewayPost('acquisition.vault', {}),
      ]);
      if (!pri.res.ok || !pri.body?.ok || !Array.isArray(pri.body.data?.queue)) return null;
      if (!vault.res.ok || !vault.body?.ok || !vault.body.data?.counts) return null;
      return {
        value: {
          domains: Number(pri.body.data.domains ?? 0),
          p1: pri.body.data.queue,
          vault: vault.body.data.counts,
        },
        source: 'MTI6 gateway acquisition.*',
        note: 'Priority queue + vault NAMES only. Lawful harvesters; archive provenance; backup uploads paused.',
      };
    });
}
