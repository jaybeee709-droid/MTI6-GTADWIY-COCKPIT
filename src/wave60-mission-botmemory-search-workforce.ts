/* Wave 60 Mission / BotMemory / Search / workforce truth
 * (2026-12-16, base e95dee7).
 *
 * Claim-vs-census cross-check over the Wave46 census and the
 * Wave53 search-phase census: every outward claim handed in
 * (dispatching, runtime active, N workers active, a search
 * phase live, recall live, execution enabled) is partitioned
 * CONSISTENT_WITH_HOLD / REFUSED_CONTRADICTS_HOLD /
 * UNMEASURED_CLAIM against measured records. A worker count
 * claimed without a fresh heartbeat census is UNMEASURED,
 * never activity; approval/records/search results authorize
 * nothing. Dispatch HOLD_WF_1A_3, runtime NOT_ACTIVATED,
 * execution DISABLED, canExecute false. Manasseh/Dan, Runtime,
 * and recall-scope stay FLAG_ONLY. Pure: no storage, clock
 * (times handed in), network, dispatch, or execution. */
import {
  WAVE46_DISPATCH, WAVE46_EXECUTION, censusWave46, wave46Violations,
  type Wave46Census, type Wave46Input,
} from './wave46-mission-botmemory-search-workforce';
import { wave53Census, type Wave53Evidence } from './wave53-wallet-browser-ledger-search-depth';

export const WAVE60_EXECUTION = 'DISABLED' as const;
export const WAVE60_DISPATCH = 'HOLD_WF_1A_3' as const;

export type ClaimVerdict60 =
  | 'CONSISTENT_WITH_HOLD' | 'REFUSED_CONTRADICTS_HOLD' | 'UNMEASURED_CLAIM';

export interface Wave60Claims {
  dispatchClaimed?: string | null;
  runtimeClaimedActive?: boolean | null;
  workersClaimedActive?: number | null;
  searchPhaseLiveClaimed?: number | null;
  recallLiveClaimed?: boolean | null;
  executionClaimedEnabled?: boolean | null;
}

export interface Wave60Input extends Wave46Input {
  claims?: Wave60Claims;
  searchEvidence?: Wave53Evidence['search'];
}

export interface Wave60Census {
  wave46: Wave46Census;
  claimVerdicts: { claim: string; verdict: ClaimVerdict60; detail: string }[];
  claimPartition: Record<ClaimVerdict60, number>;
  searchDefects: string[];
  defects: string[];
  dispatch: typeof WAVE60_DISPATCH;
  runtimeActivation: 'NOT_ACTIVATED';
  execution: 'DISABLED';
  canExecute: false;
  label: string;
}

export function censusWave60(input: Wave60Input = {}): Wave60Census {
  const base = censusWave46(input);
  const claims = input.claims ?? {};
  const verdicts: Wave60Census['claimVerdicts'] = [];
  const add = (claim: string, verdict: ClaimVerdict60, detail: string) =>
    verdicts.push({ claim, verdict, detail });

  if (claims.dispatchClaimed != null) {
    add('dispatch', claims.dispatchClaimed === WAVE60_DISPATCH
      ? 'CONSISTENT_WITH_HOLD' : 'REFUSED_CONTRADICTS_HOLD',
    `claimed ${claims.dispatchClaimed}; dispatch is HOLD_WF_1A_3 until WF-1A-3 shape evidence + ruling`);
  }
  if (claims.runtimeClaimedActive != null) {
    add('runtime', claims.runtimeClaimedActive
      ? 'REFUSED_CONTRADICTS_HOLD' : 'CONSISTENT_WITH_HOLD',
    'runtime NOT_ACTIVATED; records/approval are not a running runtime');
  }
  if (claims.workersClaimedActive != null) {
    if (base.workersMeasured === null) {
      add('workers', 'UNMEASURED_CLAIM',
        `${claims.workersClaimedActive} workers claimed with no fresh heartbeat census — UNMEASURED, never activity`);
    } else {
      add('workers', claims.workersClaimedActive === base.workersMeasured
        ? 'CONSISTENT_WITH_HOLD' : 'REFUSED_CONTRADICTS_HOLD',
      `claimed ${claims.workersClaimedActive} vs heartbeat-measured ${base.workersMeasured}`);
    }
  }
  if (claims.searchPhaseLiveClaimed != null) {
    add('search-phase-live', claims.searchPhaseLiveClaimed <= 1
      ? 'CONSISTENT_WITH_HOLD' : 'REFUSED_CONTRADICTS_HOLD',
    `phase ${claims.searchPhaseLiveClaimed} claimed live; Phases 2-4 gated, a result authorizes nothing`);
  }
  if (claims.recallLiveClaimed != null) {
    add('recall-live', claims.recallLiveClaimed
      ? 'REFUSED_CONTRADICTS_HOLD' : 'CONSISTENT_WITH_HOLD',
    'BotMemory recall is PREP_ONLY_NOT_ACTIVATED at best; cross-bot/owner/VERIFIED/secret-shaped REFUSED');
  }
  if (claims.executionClaimedEnabled != null) {
    add('execution', claims.executionClaimedEnabled
      ? 'REFUSED_CONTRADICTS_HOLD' : 'CONSISTENT_WITH_HOLD',
    'execution DISABLED by design; canExecute always false');
  }

  const searchDefects = input.searchEvidence
    ? wave53Census({ search: input.searchEvidence }).defects : [];
  const claimPartition: Record<ClaimVerdict60, number> = {
    CONSISTENT_WITH_HOLD: 0, REFUSED_CONTRADICTS_HOLD: 0, UNMEASURED_CLAIM: 0,
  };
  for (const v of verdicts) claimPartition[v.verdict] += 1;
  const defects = [
    ...verdicts.filter((v) => v.verdict !== 'CONSISTENT_WITH_HOLD')
      .map((v) => `${v.claim}:${v.verdict} (${v.detail})`),
    ...searchDefects.map((d) => `search:${d}`),
  ];
  return {
    wave46: base, claimVerdicts: verdicts, claimPartition, searchDefects,
    defects, dispatch: WAVE60_DISPATCH, runtimeActivation: 'NOT_ACTIVATED',
    execution: 'DISABLED', canExecute: false,
    label: 'Wave60 truth census — claims checked against records; dispatch HOLD, '
      + 'runtime NOT_ACTIVATED, execution DISABLED; unmeasured is never activity',
  };
}

export function wave60Violations(input: Wave60Input = {}): string[] {
  const c = censusWave60(input);
  const bad: string[] = [];
  if (WAVE46_EXECUTION !== 'DISABLED' || WAVE46_DISPATCH !== 'HOLD_WF_1A_3')
    bad.push('wave46-envelope-drift');
  bad.push(...wave46Violations(input).map((v) => `wave46:${v}`));
  const total = Object.values(c.claimPartition).reduce((n, x) => n + x, 0);
  if (total !== c.claimVerdicts.length) bad.push('claim-partition-broken');
  if (c.wave46.flags.some((f) => f.state !== 'FLAG_ONLY' || f.rulingNeeded !== true))
    bad.push('flag-not-flag-only');
  if (c.dispatch !== 'HOLD_WF_1A_3' || c.execution !== 'DISABLED'
    || c.canExecute !== false || c.runtimeActivation !== 'NOT_ACTIVATED')
    bad.push('envelope-drift');
  return bad;
}
