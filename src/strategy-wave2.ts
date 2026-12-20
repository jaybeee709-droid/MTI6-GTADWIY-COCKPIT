/* Lane 7 (2026-12-19): Strategy Wave 2 playbooks — numeric caps/stops.
 * Wave 1 (strategy-box.ts, 28 playbooks) carries cap/stop as prose.
 * Wave 2 adds 14 playbooks (2 per category) with MACHINE-CHECKABLE
 * caps, stops and diversification, plus a gate evaluator that can
 * only ever return ALLOW_PREPARE or BLOCKED — never execute.
 * Bounds honour session-policy (per-trade $2 / day $5 / total $10
 * paper) and the 20% loss stop. CAN_EXECUTE=false. Paper only. */
import { CAN_EXECUTE } from './wallet-pipeline.ts';
import type { PlaybookCategory } from './strategy-box.ts';
export { CAN_EXECUTE };

export interface Wave2Caps { perActionUsd: number; dayUsd: number; totalUsd: number; minutesPerDay: number }
export interface Wave2Stops { lossStopPct: number; consecutiveFailures: number; staleDataMinutes: number }
export interface Wave2Playbook {
  id: string; category: PlaybookCategory; name: string; trigger: string;
  steps: string[]; caps: Wave2Caps; stops: Wave2Stops;
  diversify: { maxSharePct: number; minSources: number };
  bot: string; status: 'PREPARE_ONLY';
}
const P = (id: string, category: PlaybookCategory, name: string, trigger: string,
  steps: string[], caps: Wave2Caps, stops: Wave2Stops,
  diversify: Wave2Playbook['diversify'], bot: string): Wave2Playbook =>
  ({ id, category, name, trigger, steps, caps, stops, diversify, bot, status: 'PREPARE_ONLY' });

export const WAVE2_PLAYBOOKS: Wave2Playbook[] = [
  P('W2-EARN-1', 'earning', 'Honeygain joined — monitor, do not stack yet', 'Owner joined Honeygain (rank 1)',
    ['Record payout mode chosen before earning', 'Check earnings only from owner-reported figures, NO_DATA until then', 'Wi-Fi only, never metered data', 'Next source only after owner says go, one by one'],
    { perActionUsd: 0, dayUsd: 0, totalUsd: 0, minutesPerDay: 10 },
    { lossStopPct: 20, consecutiveFailures: 3, staleDataMinutes: 10080 },
    { maxSharePct: 50, minSources: 2 }, 'ISSACHAR'),
  P('W2-EARN-2', 'earning', 'Offerwall session with $/hour floor', 'Idle time + verified offerwall (rank 2)',
    ['Pick offers beating survey baseline $/hour', 'Screenshot terms before starting', 'Never pay, no card trials without cancel plan', 'Log real payout only'],
    { perActionUsd: 0, dayUsd: 0, totalUsd: 0, minutesPerDay: 60 },
    { lossStopPct: 20, consecutiveFailures: 2, staleDataMinutes: 1440 },
    { maxSharePct: 40, minSources: 3 }, 'ASHER'),
  P('W2-DEX-1', 'dex', 'Paper spread ticket, hard session caps', 'Net edge >= 80bps after costs',
    ['Verify oracle age + liquidity', 'Prepare ticket at paper caps', 'Owner approves/signs or passes', 'Review outcome, never auto-execute'],
    { perActionUsd: 2, dayUsd: 5, totalUsd: 10, minutesPerDay: 30 },
    { lossStopPct: 20, consecutiveFailures: 2, staleDataMinutes: 5 },
    { maxSharePct: 25, minSources: 2 }, 'JUDAH'),
  P('W2-DEX-2', 'dex', 'Yield watch, rotation plan only', 'APY delta >= 200bps sustained 1h',
    ['Check lockups, audit status, exit cost', 'Prepare rotation plan with caps', 'Owner decides', 'No unaudited protocol, ever'],
    { perActionUsd: 2, dayUsd: 5, totalUsd: 10, minutesPerDay: 20 },
    { lossStopPct: 15, consecutiveFailures: 2, staleDataMinutes: 60 },
    { maxSharePct: 33, minSources: 3 }, 'LEVI'),
  P('W2-RISK-1', 'risk', 'Drawdown brake', 'Paper losses reach half the loss stop',
    ['Halve per-action cap', 'Require fresh evidence before next ticket', 'Two more failures ends the session', 'Never revenge-trade'],
    { perActionUsd: 1, dayUsd: 2.5, totalUsd: 10, minutesPerDay: 15 },
    { lossStopPct: 10, consecutiveFailures: 2, staleDataMinutes: 30 },
    { maxSharePct: 25, minSources: 2 }, 'SIMEON'),
  P('W2-RISK-2', 'risk', 'New-source quarantine', 'Unverified earning/API source appears',
    ['DISCOVERED only, never VERIFIED by claim', 'Two independent sources before queueing', 'Scam flags = AVOID, stop', 'Owner card before any signup'],
    { perActionUsd: 0, dayUsd: 0, totalUsd: 0, minutesPerDay: 20 },
    { lossStopPct: 20, consecutiveFailures: 1, staleDataMinutes: 10080 },
    { maxSharePct: 20, minSources: 2 }, 'MICHAEL (Angel)'),
  P('W2-CLOUD-1', 'cloud', 'Free-tier credit brake', 'Provider credits below 25% of free tier',
    ['Mark provider at-risk in health panel', 'Shift reads to fallback rotation', 'NO_DATA shown, never invented', 'No paid upgrade without owner ruling'],
    { perActionUsd: 0, dayUsd: 0, totalUsd: 0, minutesPerDay: 10 },
    { lossStopPct: 20, consecutiveFailures: 3, staleDataMinutes: 60 },
    { maxSharePct: 50, minSources: 2 }, 'BENJAMIN'),
  P('W2-CLOUD-2', 'cloud', 'Keyless API wiring wave', 'Candidate from tiers 15-28 census picked',
    ['Verify official docs first', 'Keyless probe, 429 = hard stop', 'Governed fetcher + parser + panel leg', 'Derived counts updated same commit'],
    { perActionUsd: 0, dayUsd: 0, totalUsd: 0, minutesPerDay: 45 },
    { lossStopPct: 20, consecutiveFailures: 1, staleDataMinutes: 1440 },
    { maxSharePct: 34, minSources: 3 }, 'ASHER'),
  P('W2-REC-1', 'recovery', 'Stale-head save check', 'Save requested or 20% usage reached',
    ['Verify live head before citing it', 'Save repo + email + drives', 'START-HERE handoff updated', 'Never trash old sets'],
    { perActionUsd: 0, dayUsd: 0, totalUsd: 0, minutesPerDay: 30 },
    { lossStopPct: 20, consecutiveFailures: 2, staleDataMinutes: 60 },
    { maxSharePct: 34, minSources: 3 }, 'JOSEPH'),
  P('W2-REC-2', 'recovery', 'Worker crash reassign', 'Bot heartbeat stale > 60s',
    ['Checkpoint state read first', 'Reassign to healthy backend', 'Duplicate-action prevention check', 'Audit trail entry'],
    { perActionUsd: 0, dayUsd: 0, totalUsd: 0, minutesPerDay: 15 },
    { lossStopPct: 20, consecutiveFailures: 3, staleDataMinutes: 1 },
    { maxSharePct: 50, minSources: 2 }, 'STAR'),
  P('W2-RES-1', 'research', 'Probe before build', 'New lane proposed',
    ['Read before roadmap', 'Probe PASS/FAIL/BLOCKED with evidence', 'Spec then review', 'Build only what is authorized'],
    { perActionUsd: 0, dayUsd: 0, totalUsd: 0, minutesPerDay: 60 },
    { lossStopPct: 20, consecutiveFailures: 2, staleDataMinutes: 1440 },
    { maxSharePct: 50, minSources: 2 }, 'NAPHTALI'),
  P('W2-RES-2', 'research', 'Mining discovery sweep', 'Weekly Monday sweep',
    ['Discover candidates, risk-flag scams AVOID', 'Queue owner cards only', 'Never sign up/install/mine', 'Report only new legitimate candidates'],
    { perActionUsd: 0, dayUsd: 0, totalUsd: 0, minutesPerDay: 45 },
    { lossStopPct: 20, consecutiveFailures: 1, staleDataMinutes: 10080 },
    { maxSharePct: 20, minSources: 3 }, 'GAD'),
  P('W2-COM-1', 'comms', 'One-tap decision card', 'Owner decision needed',
    ['One clear ask, big tap targets', 'Downside named plain', 'Voice/read-aloud offered', 'Stop stacking asks'],
    { perActionUsd: 0, dayUsd: 0, totalUsd: 0, minutesPerDay: 5 },
    { lossStopPct: 20, consecutiveFailures: 1, staleDataMinutes: 1440 },
    { maxSharePct: 50, minSources: 2 }, 'STAR'),
  P('W2-COM-2', 'comms', 'Security batch confirmation', 'Account alert batch arrives',
    ['Confirm exact batch with owner', 'Never emailed links', 'Official site check only', 'Close only the confirmed batch'],
    { perActionUsd: 0, dayUsd: 0, totalUsd: 0, minutesPerDay: 10 },
    { lossStopPct: 20, consecutiveFailures: 1, staleDataMinutes: 1440 },
    { maxSharePct: 50, minSources: 2 }, 'MICHAEL (Angel)'),
];

export function validateWave2(): string[] {
  const v: string[] = [];
  const ids = new Set<string>();
  for (const p of WAVE2_PLAYBOOKS) {
    if (ids.has(p.id)) v.push(`${p.id}:dup`); ids.add(p.id);
    if (p.status !== 'PREPARE_ONLY') v.push(`${p.id}:status`);
    if (p.caps.perActionUsd > 2) v.push(`${p.id}:per-action-cap>session $2`);
    if (p.caps.dayUsd > 5) v.push(`${p.id}:day-cap>session $5`);
    if (p.caps.totalUsd > 10) v.push(`${p.id}:total-cap>$10`);
    if (p.caps.minutesPerDay <= 0 || p.caps.minutesPerDay > 120) v.push(`${p.id}:minutes`);
    if (p.stops.lossStopPct <= 0 || p.stops.lossStopPct > 20) v.push(`${p.id}:loss-stop`);
    if (p.stops.consecutiveFailures < 1) v.push(`${p.id}:failure-stop`);
    if (p.stops.staleDataMinutes <= 0) v.push(`${p.id}:stale-stop`);
    if (p.diversify.maxSharePct > 50) v.push(`${p.id}:max-share`);
    if (p.diversify.minSources < 2) v.push(`${p.id}:min-sources`);
    if (p.steps.length < 3) v.push(`${p.id}:steps`);
    // Only DEX playbooks (and the W2-RISK-1 paper-session brake) carry spend caps.
    if (p.category !== 'dex' && p.id !== 'W2-RISK-1' && p.caps.totalUsd !== 0) v.push(`${p.id}:non-dex-spend`);
  }
  return v;
}

export interface Wave2State {
  spentTodayUsd: number; spentTotalUsd: number; lossPct: number;
  consecutiveFailures: number; dataAgeMinutes: number; minutesUsedToday: number;
}
/** Gate: ALLOW_PREPARE or BLOCKED with reasons. Never executes. */
export function evaluateWave2Gate(p: Wave2Playbook, s: Wave2State):
  { verdict: 'ALLOW_PREPARE' | 'BLOCKED'; reasons: string[]; canExecute: false } {
  const reasons: string[] = [];
  if (s.spentTodayUsd + p.caps.perActionUsd > p.caps.dayUsd && p.caps.dayUsd > 0) reasons.push('DAY_CAP');
  if (s.spentTotalUsd + p.caps.perActionUsd > p.caps.totalUsd && p.caps.totalUsd > 0) reasons.push('TOTAL_CAP');
  if (s.lossPct >= p.stops.lossStopPct) reasons.push('LOSS_STOP');
  if (s.consecutiveFailures >= p.stops.consecutiveFailures) reasons.push('FAILURE_STOP');
  if (s.dataAgeMinutes > p.stops.staleDataMinutes) reasons.push('STALE_DATA');
  if (s.minutesUsedToday >= p.caps.minutesPerDay) reasons.push('TIME_CAP');
  return { verdict: reasons.length ? 'BLOCKED' : 'ALLOW_PREPARE', reasons, canExecute: false };
}

export const wave2Summary = () => ({
  playbooks: WAVE2_PLAYBOOKS.length,
  categories: [...new Set(WAVE2_PLAYBOOKS.map((p) => p.category))].length,
  violations: validateWave2(), canExecute: CAN_EXECUTE,
  mode: 'PAPER / PREPARE_ONLY — numeric caps/stops, gate never executes',
});
