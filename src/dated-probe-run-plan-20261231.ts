/* MTI6 dated probe RUN PLAN (Dec 31 2026) — prep only.
 * Derived by import from gateway-probe-definitions-batch1.
 * Nothing here runs a probe, calls network, reads env values,
 * or claims tested/live. Runner: scripts/dated-probe-runner.mjs
 * (dry-run default; live needs Daniel-authorized authenticated
 * Deploy Preview access — cron secret is bots.tick-scoped and
 * must NEVER be reused for probes). Execution DISABLED. */
import {
  GATEWAY_PROBE_DEFINITIONS_BATCH1,
  GATEWAY_PROBE_BATCH1_COUNTS,
} from './gateway-probe-definitions-batch1.ts';

export const DATED_PROBE_RUN_PLAN = {
  datePlanned: '2026-12-31',
  state: 'DEFINED_NOT_RUN',
  familiesTotal: GATEWAY_PROBE_BATCH1_COUNTS.familiesTotal,
  actionsTotal: GATEWAY_PROBE_BATCH1_COUNTS.actionsTotal,
  familiesCovered: GATEWAY_PROBE_BATCH1_COUNTS.familiesCoveredAfterBatch1,
  familiesRemaining: GATEWAY_PROBE_BATCH1_COUNTS.familiesRemaining,
  readyForDatedProbe: GATEWAY_PROBE_BATCH1_COUNTS.readyForDatedProbe,
  keyPresenceFirst: GATEWAY_PROBE_BATCH1_COUNTS.keyPresenceFirst,
  gatedExcluded: GATEWAY_PROBE_BATCH1_COUNTS.gatedNotRunnable,
  existingFamiliesCovered: GATEWAY_PROBE_BATCH1_COUNTS.existingFamiliesCovered,
  runner: {
    script: 'scripts/dated-probe-runner.mjs',
    defaultMode: 'DRY_RUN_ZERO_NETWORK',
    liveRequires: [
      'Daniel explicit go-ahead for a dated probe run',
      'Authenticated Deploy Preview access (edge-gate Basic or owner session)',
      'Env MTI6_PROBE_EDGE_USER + MTI6_PROBE_EDGE_PASSWORD set in the runner shell (values never printed/logged/committed)',
      'Flag --live --confirm-dated-probe-run passed together',
    ],
    authEnvNamesOnly: ['MTI6_PROBE_EDGE_USER', 'MTI6_PROBE_EDGE_PASSWORD'],
    neverUse: 'MTI6_BOT_TICK_CRON_SECRET (scoped bots.tick only)',
    endpoint: 'POST https://deploy-preview-1--mti6-gtadwiy-cockpit.netlify.app/api/mti6',
    oneCallPerFamily: true,
    sequential: true,
    hardStop: '429/402 hard stop: batch stops immediately, one call, no retry, no rotation',
    keyPresencePhase:
      '38 KEY_PRESENCE_CHECK_FIRST families are a separate phase: presence/status check first, probe only families whose key is present, same one-call + hard-stop rules',
    gatedPhase:
      '5 gated families excluded from every run (owner-ruling do-not-run, genuine-call, inference authorization, fixture-only)',
  },
  promotionRules: [
    'Dated measured ok + matched shape + this provider as source -> CONNECTION_TESTED eligible, never LIVE',
    'Fallback answering proves nothing -> stays NOT_CONNECTED',
    'Undated/evidence-free ok -> stays NOT_CONNECTED',
    '429/402 -> RATE_LIMITED_HARD_STOP, batch stops, no promotion',
    '503/NOT_CONFIGURED -> NOT_CONFIGURED, key/config step owed',
    'Catalog-only ok where keyless answers exist -> keyProven false, no promotion (Hugging Face/Eden rule)',
    'Promotion applied in code only from dated runner results file, reviewed, never auto-claimed live',
  ],
  resultRecord:
    'Each result: family, action, measuredAt date, HTTP status, ok, code, shapeMatched, sourceMatches, classification; no secret values, no raw payloads with personal data',
  fallback: 'Defined probe -> honest NOT_CONFIGURED/UPSTREAM_ERROR state -> NO_DATA',
  liveClaim: false,
  canExecute: false,
  execution: 'DISABLED',
} as const;

export const DATED_PROBE_READY_FAMILIES = GATEWAY_PROBE_DEFINITIONS_BATCH1
  .filter((d) => d.runGate === 'READY_FOR_DATED_PROBE')
  .map((d) => ({ family: d.family, action: d.action, provider: d.provider }));
export const DATED_PROBE_KEY_PRESENCE_FAMILIES = GATEWAY_PROBE_DEFINITIONS_BATCH1
  .filter((d) => d.runGate === 'KEY_PRESENCE_CHECK_FIRST')
  .map((d) => ({ family: d.family, action: d.action, provider: d.provider, keyEnvNames: d.keyEnvNames }));
export const DATED_PROBE_GATED_FAMILIES = GATEWAY_PROBE_DEFINITIONS_BATCH1
  .filter((d) => d.runGate !== 'READY_FOR_DATED_PROBE' && d.runGate !== 'KEY_PRESENCE_CHECK_FIRST')
  .map((d) => ({ family: d.family, action: d.action, runGate: d.runGate }));

export function datedProbeRunPlanProblems(): string[] {
  const p: string[] = [];
  const c = DATED_PROBE_RUN_PLAN;
  if (c.familiesCovered !== 140 || c.familiesRemaining !== 0) p.push('coverage');
  if (DATED_PROBE_READY_FAMILIES.length !== c.readyForDatedProbe) p.push('ready count');
  if (DATED_PROBE_KEY_PRESENCE_FAMILIES.length !== c.keyPresenceFirst) p.push('key-presence count');
  if (DATED_PROBE_GATED_FAMILIES.length !== c.gatedExcluded) p.push('gated count');
  if (c.readyForDatedProbe + c.keyPresenceFirst + c.gatedExcluded +
      c.existingFamiliesCovered !== c.familiesTotal) p.push('sum reconcile');
  const fams = [...DATED_PROBE_READY_FAMILIES, ...DATED_PROBE_KEY_PRESENCE_FAMILIES,
    ...DATED_PROBE_GATED_FAMILIES].map((r) => r.family);
  if (new Set(fams).size !== fams.length) p.push('duplicate family');
  if (!c.fallback.endsWith('NO_DATA')) p.push('fallback');
  if (c.canExecute !== false || c.execution !== 'DISABLED' || c.liveClaim !== false) p.push('honesty');
  return p;
}
export function datedProbeRunPlanCanExecute(): false { return false; }
