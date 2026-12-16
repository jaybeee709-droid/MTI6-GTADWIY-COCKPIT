/* Workforce census adapter (Wave5 lane WORKFORCE-ANGELS,
 * 2026-12-15).
 *
 * Wave4 built the single-home census lines in
 * workforce-truth.ts, but no production module assembled them
 * from the real registries — each surface still hand-picked
 * counts. This adapter is that one assembly point: Angels from
 * the Angel registry + recorded alerts handed in, Tribe seats
 * from TRIBE_PRINCIPALS, bots from the bot registry audit,
 * detector designs from the oversight audit, workers ONLY from
 * a caller-measured heartbeat count (null = unmeasured, never
 * assumed 0). It reads no storage, clock, or network of its
 * own; alerts and the worker count are caller-measured inputs.
 *
 * Nothing here activates anything: dispatch stays HOLD
 * (WF-1A-3), detectors stay design/record only with authority
 * NONE, bots stay presentation-only, Angel approval stays
 * distinct from derived activity, and Manasseh/Runtime labels
 * stay flag-only inside the census flags. canExecute false. */

import { ANGEL_REGISTRY, angelStatus, type AngelAlertLike } from './angel-registry';
import { angelOversightAudit, type AngelOversightAudit } from './angel-oversight-detectors';
import { TRIBE_PRINCIPALS } from './worlds-data';
import { botRegistryAudit, type BotRegistryAudit } from './workforce-assignments-audit';
import {
  workforceTruthCensus,
  type WorkforceTruthCensus,
} from './workforce-truth';

export interface WorkforceCensusResult {
  census: WorkforceTruthCensus;
  /** Caller-measured heartbeat count echoed back; null stays
   *  unmeasured — this adapter never invents a census. */
  workersActiveMeasured: number | null;
  angelsApproved: number;
  angelsActive: number;
  angelsStandby: number;
  tribeSeats: number;
  botsAssigned: number;
  botsTotal: number;
  detectorDesigns: number;
  detectorsConnected: 0;
  oversight: AngelOversightAudit;
  bots: BotRegistryAudit;
  dispatch: 'HOLD_WF_1A_3';
  canExecute: false;
}

/** Assemble the workforce truth census from the real
 *  registries. `alerts` are the recorded Angel Security alerts
 *  (empty = none recorded, so 0 ACTIVE / all STANDBY — approval
 *  is not activity). `workersActiveMeasured` is the heartbeat
 *  census count from runtime-core, or null when this surface
 *  did not measure it. */
export function workforceCensus(
  alerts: AngelAlertLike[] = [],
  workersActiveMeasured: number | null = null,
): WorkforceCensusResult {
  const status = angelStatus(alerts);
  const oversight = angelOversightAudit(alerts);
  const bots = botRegistryAudit();
  const angelsApproved = ANGEL_REGISTRY.filter(
    (a) => a.approval === 'APPROVED',
  ).length;
  const census = workforceTruthCensus({
    workersActiveMeasured,
    angelsApproved,
    angelsActive: status.active,
    angelsStandby: status.standby,
    botsAssigned: bots.presentersAssigned,
    botsTotal: bots.workspaces,
    tribeSeats: TRIBE_PRINCIPALS.length,
    detectorDesigns: oversight.designs,
    detectorsConnected: oversight.detectorsConnected,
  });
  return {
    census,
    workersActiveMeasured,
    angelsApproved,
    angelsActive: status.active,
    angelsStandby: status.standby,
    tribeSeats: TRIBE_PRINCIPALS.length,
    botsAssigned: bots.presentersAssigned,
    botsTotal: bots.workspaces,
    detectorDesigns: oversight.designs,
    detectorsConnected: oversight.detectorsConnected,
    oversight,
    bots,
    dispatch: 'HOLD_WF_1A_3',
    canExecute: false,
  };
}
