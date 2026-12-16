/* Wave 38 cross-check depth 2 (2026-12-16): Wallet read-only,
 * Browser Stage 0 shadow, F4 ledger shadow, Mission records,
 * Universal Search phase gates — composed in ONE verdict so a
 * drift in any lane is named against the others.
 *
 * Composition only over the Wave21/22/24 pure audits. Flags
 * only: execution DISABLED, canExecute false everywhere, no
 * live fetch, no sign-in/click/submit, F2/F4 enforcement and
 * gate and dual-write OFF, dispatch HOLD_WF_1A_3, workers
 * UNMEASURED (null, never zero), Runtime NOT_ACTIVATED.
 * Approval is not activity; a claimed owner approval string
 * is UNVERIFIED and opens nothing. No address is invented,
 * no figure rides a non-MEASURED wallet state, UNKNOWN is
 * never zero. Pure; no storage, clock (now handed in),
 * network, dispatch, or execution. */
import {
  crosscheckWalletReads, walletCrosscheckViolations,
} from './wallet-crosscheck-w21';
import {
  browserCrosscheckViolations, crosscheckShadowRecords,
} from './browser-crosscheck-w21';
import {
  crosscheckLedgerStatus, ledgerCrosscheckViolations,
} from './ledger-crosscheck-w21';
import {
  WAVE22_DISPATCH, WAVE22_EXECUTION, auditMissionHistories,
  universalSearchPhaseGate, type MissionRecordLike22,
} from './mission-memory-search-gates';
import {
  auditF2F4Posture, type F2F4PostureInput,
} from './security-f2-f4-posture';

export interface Wave38Input {
  walletReads?: readonly unknown[];
  shadowRecords?: readonly unknown[];
  missions?: readonly MissionRecordLike22[] | null;
  posture?: F2F4PostureInput;
  claimedSearchApproval?: string | null;
  now?: number;
}

export interface Wave38Crosscheck {
  wallet: ReturnType<typeof crosscheckWalletReads>;
  browser: ReturnType<typeof crosscheckShadowRecords>;
  ledger: ReturnType<typeof crosscheckLedgerStatus>;
  missionIntegrity: string;
  missionsAudited: number;
  workersMeasured: null;
  dispatch: typeof WAVE22_DISPATCH;
  searchPhases: { phase: number; state: string; executableFromSearch: boolean }[];
  f2Open1: string;
  f3Chain: string;
  execution: 'DISABLED';
  canExecute: false;
  liveFetch: false;
  runtimeActivation: 'NOT_ACTIVATED';
}

export function crosscheckWave38(input: Wave38Input = {}): Wave38Crosscheck {
  const now = input.now ?? Date.now();
  const wallet = crosscheckWalletReads(input.walletReads ?? [], now);
  const browser = crosscheckShadowRecords(input.shadowRecords ?? []);
  const ledger = crosscheckLedgerStatus();
  const mission = auditMissionHistories(input.missions ?? null);
  const posture = auditF2F4Posture({
    shadowWouldAllow: browser.wouldAllow,
    shadowWouldDeny: browser.wouldDeny,
    ...(input.posture ?? {}),
  });
  const searchPhases = [1, 2, 3, 4].map((phase) => {
    const g = universalSearchPhaseGate(phase, input.claimedSearchApproval ?? null);
    return { phase, state: g.state, executableFromSearch: g.executableFromSearch };
  });
  return {
    wallet, browser, ledger,
    missionIntegrity: mission.integrity,
    missionsAudited: mission.missionsAudited,
    workersMeasured: null,
    dispatch: WAVE22_DISPATCH,
    searchPhases,
    f2Open1: posture.f2.f2Open1,
    f3Chain: posture.f3.chain,
    execution: 'DISABLED',
    canExecute: false,
    liveFetch: false,
    runtimeActivation: 'NOT_ACTIVATED',
  };
}

export function wave38Violations(input: Wave38Input = {}): string[] {
  const now = input.now ?? Date.now();
  const c = crosscheckWave38(input);
  const bad: string[] = [];
  bad.push(...walletCrosscheckViolations(input.walletReads ?? [], now)
    .map((v) => `wallet:${v}`));
  bad.push(...browserCrosscheckViolations(input.shadowRecords ?? [])
    .map((v) => `browser:${v}`));
  bad.push(...ledgerCrosscheckViolations().map((v) => `ledger:${v}`));
  const mission = auditMissionHistories(input.missions ?? null);
  /* UNMEASURED (no records handed in) is honest, not a defect;
   * only measured violations are named here. */
  if (mission.integrity === 'VIOLATIONS_FOUND')
    bad.push(...mission.violations.map((v) => `mission:${v}`));
  if (mission.workersMeasured !== null) bad.push('workers-derived-from-records');
  if (mission.canExecute !== false) bad.push('mission-canExecute');
  if (WAVE22_EXECUTION !== 'DISABLED') bad.push('wave22-execution-not-DISABLED');
  if (c.wallet.canExecute !== false || c.wallet.executeState !== 'DISABLED')
    bad.push('wallet-execute-not-disabled');
  if (c.wallet.addressInvented !== false) bad.push('wallet-address-invented');
  if (c.browser.liveFetch !== false) bad.push('browser-live-fetch');
  if (c.browser.wouldAllow + c.browser.wouldDeny > c.browser.checked)
    bad.push('browser-verdict-partition');
  if (c.ledger.enforcement !== false || c.ledger.gate !== false
    || c.ledger.dualWrite !== false) bad.push('f4-not-off');
  if (!c.ledger.opsDisjoint) bad.push('f4-ops-overlap');
  for (const p of c.searchPhases) {
    if (p.phase > 1 && p.executableFromSearch)
      bad.push(`search-phase-${p.phase}-executable`);
    const g = universalSearchPhaseGate(p.phase, input.claimedSearchApproval ?? null);
    if (g.canExecute !== false) bad.push(`search-phase-${p.phase}-canExecute`);
    if (input.claimedSearchApproval
      && g.approvalClaim !== 'UNVERIFIED_CLAIM_NOT_A_RULING')
      bad.push(`search-phase-${p.phase}-claim-promoted`);
  }
  const invalid = universalSearchPhaseGate(5, input.claimedSearchApproval ?? null);
  if (invalid.state !== 'INVALID_PHASE' || invalid.executableFromSearch)
    bad.push('search-invalid-phase-open');
  const posture = auditF2F4Posture(input.posture ?? {});
  bad.push(...posture.defects.map((v) => `posture:${v}`));
  if (posture.execution !== 'DISABLED') bad.push('posture-execution');
  if (c.execution !== 'DISABLED' || c.canExecute !== false) bad.push('envelope-overclaim');
  return bad;
}
