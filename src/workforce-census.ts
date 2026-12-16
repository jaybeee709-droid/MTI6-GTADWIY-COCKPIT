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
  /** Null when the alert input was not an array at all: live
   *  status is then unmeasured, never derived as 0/STANDBY. */
  angelsActive: number | null;
  angelsStandby: number | null;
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
  /* Wave6 census depth: malformed inputs fail honest, never
   * crash and never fabricate. A non-array alert input leaves
   * Angel live status unmeasured; malformed entries are
   * excluded from activity derivation and surface as census
   * violations (below) via the oversight audit; an invalid
   * worker count echoes back as null, matching its line. */
  const alertsIsArray = Array.isArray(alerts);
  const shaped = alertsIsArray
    ? alerts.filter((a) => a && typeof a === 'object'
      && typeof a.id === 'string' && a.id.trim().length > 0
      && typeof a.state === 'string'
      && (a.assignedAngelId === null
        || typeof a.assignedAngelId === 'string'))
    : [];
  const status = alertsIsArray ? angelStatus(shaped) : null;
  const oversight = angelOversightAudit(alerts);
  const bots = botRegistryAudit();
  const workersEcho = workersActiveMeasured !== null
    && Number.isInteger(workersActiveMeasured)
    && workersActiveMeasured >= 0
    ? workersActiveMeasured
    : null;
  const angelsApproved = ANGEL_REGISTRY.filter(
    (a) => a.approval === 'APPROVED',
  ).length;
  const assembled = workforceTruthCensus({
    workersActiveMeasured: workersEcho,
    angelsApproved,
    angelsActive: status ? status.active : null,
    angelsStandby: status ? status.standby : null,
    botsAssigned: bots.presentersAssigned,
    botsTotal: bots.workspaces,
    tribeSeats: TRIBE_PRINCIPALS.length,
    detectorDesigns: oversight.designs,
    detectorsConnected: oversight.detectorsConnected,
  });
  /* A census over orphan/malformed alert records or a bot
   * registry with violations must not read clean: integrity
   * violations ride in census.violations, prefixed by home. */
  const census = {
    ...assembled,
    violations: [
      ...assembled.violations,
      ...oversight.violations.map((v) => `oversight:${v}`),
      ...bots.violations.map((v) => `bots:${v}`),
    ],
  };
  return {
    census,
    workersActiveMeasured: workersEcho,
    angelsApproved,
    angelsActive: status ? status.active : null,
    angelsStandby: status ? status.standby : null,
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
