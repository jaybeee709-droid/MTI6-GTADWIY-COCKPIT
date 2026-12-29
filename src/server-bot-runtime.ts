import { getSessionToken } from './identity/session';
/* Server bot runtime client (2026-12-12, Daniel: "Server bots
 * now"). The bots run server-side in a Netlify Function
 * (STAR supervising ALL 12 Tribe principals + 12 workers): DEX practice
 * quote observation, DEX pair research, market research —
 * practice/research only, execution DISABLED, no keys, no
 * signing, no earnings claimed.
 *
 * Honest trigger state: the Netlify schedule (every 15 min)
 * fires only on the published production deploy. Deploy
 * Preview ticks are driven through bots.tick by the Muse
 * scheduled worker or the manual button in Bot Operations,
 * rate-limited server-side to one tick per 5 minutes. State
 * shown here is the server's own record (Netlify Blobs) —
 * NOT_YET_RUN / STALE are shown as-is, never dressed up. */

export interface ServerBotTask {
  principal: string;
  workerId?: string;
  kind: string;
  label: string;
  state: string;
  evidence: string;
  execution: 'DISABLED';
  quoteUsdc?: number | null;
  practiceSignal?: string;
  practiceNote?: string;
  apiDiscovery?: {
    candidateId: string; domain: 'CRYPTO' | 'EARNINGS' | 'WORLD'; provider: string;
    costClass: string; supervisor: 'STAR'; state: string; acquisitionState: string;
    envName?: string | null; envName2?: string | null; evidence: string; policyId?: string; execution: 'DISABLED';
  };
  harvester?: {
    principal: string; supervisor: 'STAR'; tickIndex: number; laneId: string;
    categoryId: string; domain: string; collectorRole: string; sourceType: string;
    refreshTier: string; collects: string; policyId: string; state: 'RECORDED';
    execution: 'DISABLED';
  };
  collectionPolicy?: { id: string; sourceOrder: string[]; rule: string; banned: string[]; onBlocked: string; execution: 'DISABLED' };
  recordedTask?: { supervisor: 'STAR'; principal: string; workerId: string; harvestLaneId: string; categoryId: string; outcomeState: string; acquisitionState: string; policyId: string; execution: 'DISABLED' };
}

export interface PracticeEvidenceSummary {
  supervisor: 'STAR';
  tasksRecorded: number;
  byState: Record<string, number>;
  byKind: Record<string, number>;
  wouldWatch: number;
  wouldSkip: number;
  quoteUsdc: number | null;
  quoteDeltaPct: number | null;
  lessonCandidates: { principal: string; kind: string; state: string; lesson: string; execution: 'DISABLED' }[];
  note: string;
  execution: 'DISABLED';
}
export interface PracticeEvidenceHistory {
  supervisor: 'STAR';
  ticksRecorded: number;
  tasksRecorded: number;
  byState: Record<string, number>;
  byKind?: Record<string, number>;
  wouldWatch: number;
  wouldSkip: number;
  quoteObservations: number;
  lastQuoteUsdc: number | null;
  lessonKinds: Record<string, number>;
  /** Canonical Tribe order, never ranked by outcomes. */
  byPrincipal?: {
    principal: string; tasks: number; byState: Record<string, number>;
    kinds: string[]; wouldWatch: number; wouldSkip: number;
    lessonCandidates: number; lastTickIndex: number | null; execution: 'DISABLED';
  }[];
  /** Aggregated candidates only — not lessons learned. */
  lessonCandidateSummary?: {
    kind: string; state: string; count: number; principals: string[];
    lastTickIndex: number | null; execution: 'DISABLED';
  }[];
  kindCoverage?: { recorded: string[]; notYetRecorded: string[]; totalKinds: number };
  note: string;
  execution: 'DISABLED';
}

export interface ServerBotRun {
  id: string;
  tickIndex: number;
  trigger: string;
  deployContext: string;
  supervisor: string;
  enabledBots?: { supervisor: string; principals: string[]; workersPerPrincipal: number; totalEnabled: number; execution: 'DISABLED' };
  workers?: { workerId: string; principal: string; kind: string; state: string; execution: 'DISABLED' }[];
  apiDiscoverySummary?: { supervisor: 'STAR'; assigned: number; keylessObserved: number; keylessFailed: number; freeKeyQueued: number; domains: Record<string, number>; catalogSize: number; policy: string; execution: 'DISABLED' };
  harvesterSummary?: { supervisor: 'STAR'; assigned: number; lanesCovered: number; laneCount: number; principals: string[]; domains: Record<string, number>; rotation: string; policy: ServerBotTask['collectionPolicy']; note: string; execution: 'DISABLED' };
  practiceEvidenceSummary?: PracticeEvidenceSummary;
  startedAt: string;
  finishedAt: string;
  tasks: ServerBotTask[];
  execution: 'DISABLED';
  note: string;
}

export interface ServerBotStatus {
  state: 'NOT_YET_RUN' | 'RUNNING_ON_SCHEDULE' | 'RUNNING_VIA_DRIVER' | 'STALE' | 'STORE_UNAVAILABLE' | 'DATA_UNAVAILABLE';
  runtime: string;
  scheduleCron: string;
  scheduleNote?: string;
  tickCount: number | null;
  enabledBots?: ServerBotRun['enabledBots'];
  practiceEvidence?: PracticeEvidenceHistory;
  lastRunAt: string | null;
  lastTrigger?: string;
  nextAllowedAt?: string;
  latest: ServerBotRun | null;
  execution: 'DISABLED';
  note?: string;
}

async function gateway<T>(action: string, payload: Record<string, unknown>): Promise<T | null> {
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const token = getSessionToken(); // Lane C: bots.tick is an owner write
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch('/api/mti6', {
      method: 'POST',
      headers,
      body: JSON.stringify({ action, payload }),
    });
    const body = await res.json();
    if (!res.ok || !body?.ok || !body.data) return null;
    return body.data as T;
  } catch {
    return null;
  }
}

export async function fetchServerBotStatus(): Promise<ServerBotStatus> {
  const data = await gateway<ServerBotStatus>('bots.serverStatus', {});
  if (!data) {
    return {
      state: 'DATA_UNAVAILABLE',
      runtime: 'NETLIFY_FUNCTION',
      scheduleCron: '*/15 * * * *',
      tickCount: null,
      lastRunAt: null,
      latest: null,
      execution: 'DISABLED',
      note: 'Gateway unreachable — server bot state is UNKNOWN, never invented.',
    };
  }
  return data;
}

export interface ServerBotTickResult {
  ran: boolean;
  reason?: string;
  lastRunAt?: string;
  nextAllowedAt?: string;
  tickCount?: number;
  run?: ServerBotRun;
}

export async function runServerBotTickNow(): Promise<ServerBotTickResult | null> {
  return gateway<ServerBotTickResult>('bots.tick', { trigger: 'app' });
}
