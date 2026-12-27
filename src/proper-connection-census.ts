/* MTI6 proper-connection census (owner Dec 26, 2026).
 *
 * One derived row for every API/full-hookup matrix row, put
 * together the way a proper connection has to work:
 * provider/function -> every applicable transport -> key home
 * (one home per key) -> gateway action -> guard -> fallback ->
 * safe probe -> plain next step / blocker.
 *
 * This module connects nothing, fetches nothing, reads no env
 * value, and authorizes no signup/probe/execution. It makes the
 * existing registries agree in one place and names the missing
 * leg instead of calling a seam "hooked up".
 *
 * Truth rules:
 *  - RECORDED_LIVE = dated measurement on record, not a current
 *    live claim; recheck before relying on it.
 *  - KEY_STORED = key stored, NOT connected/tested.
 *  - CONFIGURED_UNTESTED = wired in code, no dated measured ok.
 *  - LOCAL_ONLY = on-device mechanism, no provider connection.
 *  - NOT_CONNECTED = seam/candidate only until its named next
 *    step and a dated measured test are done.
 *  - 429 is a hard stop. Execution DISABLED. DeepSeek excluded.
 */

import {
  API_FULL_HOOKUP_MATRIX,
  type ApiHookupRow,
  type HookupStatus,
  type HookupTransport,
} from './api-full-hookup-matrix.ts';
import { API_HOOKUP_PROBES } from './api-hookup-probes.ts';
import { GATEWAY_CENSUS_COUNTS } from './gateway-action-census.ts';
import { FUNCTION_CONNECTION_MASTER } from './function-connection-master.ts';
import { HOOKUP_TYPES } from './provider-hookup-types.ts';

export const PROPER_CONNECTION_VERDICTS = [
  'MEASURED_BEFORE_RECHECK',
  'CONNECTION_TESTED_DATED_RECHECK',
  'RATE_LIMITED_HARD_STOP',
  'UPSTREAM_ERROR_NOT_TESTED',
  'KEY_STORED_TEST_NEXT',
  'WIRED_UNTESTED',
  'LOCAL_ONLY',
  'SEAM_READY_NOT_CONNECTED',
  'BLOCKED_OR_GATED',
] as const;
export type ProperConnectionVerdict =
  (typeof PROPER_CONNECTION_VERDICTS)[number];

export type ProperKeyHome =
  | 'NETLIFY_ENV_NAMES'
  | 'APP_BOX_DEFAULT_NETLIFY_OPTIONAL'
  | 'APP_BOX_OR_NETLIFY_ONE_HOME'
  | 'KEYLESS_OR_INTERNAL'
  | 'OWNER_DEVICE'
  | 'NO_KEY_GATED_OR_SKIP';

export interface ProperConnectionRow {
  id: string;
  provider: string;
  status: HookupStatus;
  verdict: ProperConnectionVerdict;
  /** Primary transport first, then every other applicable leg. */
  transports: HookupTransport[];
  transportDetail: string;
  keyHome: ProperKeyHome;
  /** Env NAMES only, never values. */
  keyEnvNames: string[];
  gatewayActions: string[];
  /** Safe probe-definition ids; [] means no probe is defined. */
  probeIds: string[];
  guard: 'TIERED' | 'NOT_APPLICABLE_NO_GATEWAY_ACTION';
  fallback: string;
  blocker: string;
  nextStep: string;
  statusBasis: string;
  /** Ordered proper-connection path, plain enough for Settings. */
  path: string[];
  liveClaim: false;
  execution: 'DISABLED';
}

/* Paste-box providers whose default home is the app box; the
 * gateway env NAME is read only if Daniel chooses Netlify
 * instead. One home per key, never both. */
/* 2026-12-26 evening: GNews/OpenChargeMap/NREL/NPS/FRED (and
 * EIA/Congress/Census/USDA/CourtListener) keys verified present
 * in Netlify secrets, so their one home is Netlify now — no app
 * paste-box duplicate. NYT stays app-box-default in principle
 * but is BLOCKED (registrations closed, no account). */
const APP_BOX_DEFAULT = new Set(['gateway.nyt']);
const APP_BOX_OR_NETLIFY = new Set<string>();

/* Rows that must not be presented as merely waiting for a key:
 * owner ruling, human/phone step, deliberate skip, or a gated
 * capability. They stay visible with the exact blocker. */
const BLOCKED = new Set([
  'gateway.nyt', 'gateway.ridb',
  'gateway.browser', 'gateway.serpapi', 'gateway.nvidia',
  'gateway.coinbase', 'gateway.assemblyai', 'gateway.arrowspace',
  'orphan.uphold', 'orphan.tailscale', 'orphan.socket',
  'orphan.newsapi', 'orphan.dune', 'orphan.wireless-free',
  'master.rpc.sign-send', 'master.https.cert-pinning',
  'master.graphql.mutations', 'master.webhook.outbound',
  'master.wireless.wifi-scan', 'master.wallet.watch-only-address',
  'master.wallet.injected-read',
]);

/* Additional applicable transports beyond the matrix primary.
 * Only legs the code/record actually names; a provider is never
 * given a socket/RPC/wireless leg just because the platform can
 * speak that protocol somewhere else. */
const EXTRA_TRANSPORTS: Record<string, HookupTransport[]> = {
  'gateway.finnhub': ['WEBSOCKET'],
  'gateway.solana': ['HTTPS'],
  'gateway.onchain': ['HTTPS'],
  'gateway.cesium': ['LOCAL'],
  'gateway.sovereign': ['LOCAL'],
  'gateway.bots': ['HTTPS'],
  'gateway.paper': ['HTTPS'],
  'master.wallet.walletconnect-read': ['WEBSOCKET', 'LOCAL'],
  'master.socket.socketio-mqtt-grpc': ['WEBSOCKET'],
  'master.auth.oauth-oidc': ['HTTPS'],
  'master.storage.cloud-sync': ['HTTPS'],
};

const STATUS_ONLY_PROBE_BY_ROW: Record<string, string> = {
  'gateway.guardian': 'guardian',
  'gateway.cesium': 'cesium',
  'gateway.assemblyai': 'assemblyai',
  'master.wallet.walletconnect-read': 'reown',
  'orphan.socket': 'socket',
  'orphan.uphold': 'uphold',
  'orphan.tailscale': 'tailscale',
};

function verdictFor(row: ApiHookupRow): ProperConnectionVerdict {
  if (row.status === 'RECORDED_LIVE') return 'MEASURED_BEFORE_RECHECK';
  if (row.status === 'CONNECTION_TESTED') return 'CONNECTION_TESTED_DATED_RECHECK';
  if (row.status === 'RATE_LIMITED') return 'RATE_LIMITED_HARD_STOP';
  if (row.status === 'UPSTREAM_ERROR') return 'UPSTREAM_ERROR_NOT_TESTED';
  if (row.status === 'KEY_STORED') return 'KEY_STORED_TEST_NEXT';
  if (row.status === 'CONFIGURED_UNTESTED' || row.status === 'WIRED_KEYLESS_UNTESTED') return 'WIRED_UNTESTED';
  if (row.status === 'LOCAL_ONLY') return 'LOCAL_ONLY';
  if (BLOCKED.has(row.id)) return 'BLOCKED_OR_GATED';
  return 'SEAM_READY_NOT_CONNECTED';
}

function keyHomeFor(row: ApiHookupRow): ProperKeyHome {
  if (APP_BOX_DEFAULT.has(row.id)) return 'APP_BOX_DEFAULT_NETLIFY_OPTIONAL';
  if (APP_BOX_OR_NETLIFY.has(row.id)) return 'APP_BOX_OR_NETLIFY_ONE_HOME';
  if (row.transport === 'WIRELESS') return 'OWNER_DEVICE';
  if (row.keyEnvNames.length) return 'NETLIFY_ENV_NAMES';
  if (BLOCKED.has(row.id)) return 'NO_KEY_GATED_OR_SKIP';
  return 'KEYLESS_OR_INTERNAL';
}

function blockerFor(row: ApiHookupRow, verdict: ProperConnectionVerdict): string {
  const text = `${row.statusBasis} ${row.nextTest}`;
  if (verdict === 'MEASURED_BEFORE_RECHECK')
    return 'No blocker to the recorded leg; current state is unmeasured until a fresh dated recheck.';
  if (verdict === 'CONNECTION_TESTED_DATED_RECHECK')
    return 'Answered on the dated 2026-12-27 probe only: not LIVE, not STAR-routing authorized; recheck dated before relying.';
  if (verdict === 'RATE_LIMITED_HARD_STOP')
    return 'Upstream 429 RATE_LIMITED on the dated 2026-12-27 probe: hard stop, not retried, not connection-tested, not LIVE; later dated recheck only.';
  if (verdict === 'UPSTREAM_ERROR_NOT_TESTED')
    return 'Gateway 502 UPSTREAM_ERROR on the dated 2026-12-27 probe: not retried, not connection-tested, not LIVE; later dated recheck only.';
  if (verdict === 'KEY_STORED_TEST_NEXT')
    return 'Key stored is not connected: redeploy/presence by NAME, then one dated measured test.';
  if (verdict === 'WIRED_UNTESTED')
    return 'Wired in code only: no dated measured ok for this leg yet.';
  if (verdict === 'LOCAL_ONLY')
    return 'No provider blocker: on-device only, and it must never be labelled a provider connection.';
  if (/registrations closed/i.test(text)) return 'Provider registrations closed and no account exists; blocked until they reopen — no key, no retry loop.';
  if (/phone/i.test(text)) return 'Owner phone verification is the blocker; no key until Daniel completes it.';
  if (/human|checkbox/i.test(text)) return 'Owner human check is the blocker.';
  if (/ruling|approval|affiliate/i.test(text)) return 'Owner/provider approval ruling is the blocker.';
  if (/skip|do not sign up|do not start|deliberately not wired/i.test(text))
    return 'Deliberate skip: do not sign up or wire this leg without a new owner ruling.';
  if (/public-address|public address|watch-only/i.test(text))
    return 'Needs Daniel public watch-only address; never seed/private key/signing.';
  if (/no key yet|signup|place the key|key placement/i.test(text))
    return 'No key placed yet: email-only signup or stop, one key home, then dated test.';
  if (verdict === 'BLOCKED_OR_GATED')
    return 'Gated/blocked leg: exact owner or provider step is named in Next step.';
  return 'Seam ready only: finish the named placement/configuration, then a dated measured test.';
}

function buildRow(row: ApiHookupRow): ProperConnectionRow {
  const verdict = verdictFor(row);
  const transports = [...new Set([
    row.transport, ...(EXTRA_TRANSPORTS[row.id] ?? []),
  ])];
  const probeIds = API_HOOKUP_PROBES
    .filter((p) => p.action !== null && row.gatewayActions.includes(p.action))
    .map((p) => p.id);
  const statusProbe = STATUS_ONLY_PROBE_BY_ROW[row.id];
  if (statusProbe && API_HOOKUP_PROBES.some((p) => p.id === statusProbe)
      && !probeIds.includes(statusProbe)) probeIds.push(statusProbe);
  const keyHome = keyHomeFor(row);
  const path = [
    `${row.provider} (${row.status})`,
    `Transport: ${transports.join(' + ')} — ${row.transportDetail}`,
    keyHome === 'NETLIFY_ENV_NAMES'
      ? `Key home: Netlify env NAME(s) ${row.keyEnvNames.join(', ')} (values never shown)`
      : keyHome === 'APP_BOX_DEFAULT_NETLIFY_OPTIONAL'
        ? `Key home: app paste box default; Netlify ${row.keyEnvNames.join(', ')} only if Daniel chooses Netlify instead (one home)`
        : keyHome === 'APP_BOX_OR_NETLIFY_ONE_HOME'
          ? `Key home: app box first or Netlify ${row.keyEnvNames.join(', ')} (one home)`
          : keyHome === 'OWNER_DEVICE'
            ? 'Key home: owner device permission only; never silent activation'
            : keyHome === 'NO_KEY_GATED_OR_SKIP'
              ? 'Key home: none until the blocker/ruling changes'
              : 'Key home: keyless/internal; no key to place',
    row.gatewayActions.length
      ? `Gateway: ${row.gatewayActions.join(', ')} (guard tiered; 429 hard stop)`
      : 'Gateway: no gateway action wired for this row; none invented',
    probeIds.length
      ? `Safe probe definition: ${probeIds.join(', ')}`
      : 'Safe probe definition: none yet; define one before any connected claim',
    `Fallback: ${row.fallback}`,
    `Next: ${row.nextTest}`,
  ];
  return {
    id: row.id,
    provider: row.provider,
    status: row.status,
    verdict,
    transports,
    transportDetail: row.transportDetail,
    keyHome,
    keyEnvNames: [...row.keyEnvNames],
    gatewayActions: [...row.gatewayActions],
    probeIds,
    guard: row.gatewayActions.length
      ? 'TIERED' : 'NOT_APPLICABLE_NO_GATEWAY_ACTION',
    fallback: row.fallback,
    blocker: blockerFor(row, verdict),
    nextStep: row.nextTest,
    statusBasis: row.statusBasis,
    path,
    liveClaim: false,
    execution: 'DISABLED',
  };
}

export const PROPER_CONNECTION_CENSUS: ProperConnectionRow[] =
  API_FULL_HOOKUP_MATRIX.map(buildRow);

export function properConnectionCounts(
  rows: ProperConnectionRow[] = PROPER_CONNECTION_CENSUS,
) {
  const byVerdict = Object.fromEntries(
    PROPER_CONNECTION_VERDICTS.map((v) => [v, 0]),
  ) as Record<ProperConnectionVerdict, number>;
  const byStatus = {
    RECORDED_LIVE: 0, CONNECTION_TESTED: 0, RATE_LIMITED: 0, UPSTREAM_ERROR: 0, KEY_STORED: 0, CONFIGURED_UNTESTED: 0, WIRED_KEYLESS_UNTESTED: 0,
    LOCAL_ONLY: 0, NOT_CONNECTED: 0,
  } as Record<HookupStatus, number>;
  const byTransport: Record<string, number> = {};
  for (const r of rows) {
    byVerdict[r.verdict] += 1;
    byStatus[r.status] += 1;
    for (const t of r.transports) byTransport[t] = (byTransport[t] ?? 0) + 1;
  }
  return {
    total: rows.length,
    byVerdict,
    byStatus,
    /** Transport counts can exceed total: multi-leg rows count
     *  once per applicable transport, by design. */
    byTransport,
    gatewayActions: rows.reduce((n, r) => n + r.gatewayActions.length, 0),
    gatewayFamilies: GATEWAY_CENSUS_COUNTS.families,
    masterFunctions: FUNCTION_CONNECTION_MASTER.length,
    probeDefinitions: API_HOOKUP_PROBES.length,
    rowsWithProbe: rows.filter((r) => r.probeIds.length).length,
    rowsWithoutProbe: rows.filter((r) => !r.probeIds.length).length,
    hookupTypes: HOOKUP_TYPES.length,
  };
}

/** Structural/truth validator; [] = every row has a complete,
 *  honest proper-connection path. Executes nothing. */
export function properConnectionProblems(
  rows: ProperConnectionRow[] = PROPER_CONNECTION_CENSUS,
): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  const matrixIds = new Set(API_FULL_HOOKUP_MATRIX.map((r) => r.id));
  for (const r of rows) {
    if (ids.has(r.id)) problems.push(`duplicate id: ${r.id}`);
    ids.add(r.id);
    if (!matrixIds.has(r.id)) problems.push(`unknown matrix row: ${r.id}`);
    if (!r.provider.trim()) problems.push(`${r.id}: empty provider`);
    if (!r.transports.length) problems.push(`${r.id}: no transport`);
    if (new Set(r.transports).size !== r.transports.length)
      problems.push(`${r.id}: duplicate transport`);
    if (!r.fallback.trim() || !r.blocker.trim() || !r.nextStep.trim())
      problems.push(`${r.id}: missing fallback/blocker/next step`);
    if (r.path.length < 7 || r.path.some((s) => !s.trim()))
      problems.push(`${r.id}: incomplete connection path`);
    if (r.liveClaim !== false) problems.push(`${r.id}: live claim`);
    if (r.execution !== 'DISABLED') problems.push(`${r.id}: execution not DISABLED`);
    if (r.status === 'KEY_STORED' && r.verdict !== 'KEY_STORED_TEST_NEXT')
      problems.push(`${r.id}: KEY_STORED verdict promoted`);
    if (r.status === 'KEY_STORED' && !/not connected/i.test(r.statusBasis + r.blocker))
      problems.push(`${r.id}: KEY_STORED basis must say not connected`);
    if (r.status === 'RECORDED_LIVE' && r.verdict !== 'MEASURED_BEFORE_RECHECK')
      problems.push(`${r.id}: recorded-live verdict promoted`);
    if (r.status === 'CONNECTION_TESTED'
      && (r.verdict !== 'CONNECTION_TESTED_DATED_RECHECK'
        || !/not LIVE/i.test(r.blocker)))
      problems.push(`${r.id}: connection-tested verdict/blocker promoted`);
    if (r.status === 'RATE_LIMITED'
      && (r.verdict !== 'RATE_LIMITED_HARD_STOP'
        || !/429/.test(r.blocker) || !/not connection-tested/i.test(r.blocker)))
      problems.push(`${r.id}: rate-limited verdict/blocker promoted`);
    if (r.status === 'UPSTREAM_ERROR'
      && (r.verdict !== 'UPSTREAM_ERROR_NOT_TESTED'
        || !/502/.test(r.blocker) || !/not retried/.test(r.blocker)
        || !/not connection-tested/i.test(r.blocker)))
      problems.push(`${r.id}: upstream-error verdict/blocker promoted`);
    if (r.gatewayActions.length && r.guard !== 'TIERED')
      problems.push(`${r.id}: gateway action without guard tier`);
    for (const n of r.keyEnvNames)
      if (!/^[A-Z][A-Z0-9_]*$/.test(n))
        problems.push(`${r.id}: env entry is not a bare NAME`);
    const blob = JSON.stringify(r);
    if (/deepseek/i.test(blob)) problems.push(`${r.id}: excluded provider present`);
    if (/(sk-[A-Za-z0-9]|ghp_[A-Za-z0-9]|AKIA[A-Z0-9]|-----BEGIN)/.test(blob))
      problems.push(`${r.id}: secret-shaped value present`);
  }
  for (const id of matrixIds)
    if (!ids.has(id)) problems.push(`matrix row missing from census: ${id}`);
  const counts = properConnectionCounts(rows);
  if (Object.values(counts.byVerdict).reduce((a, b) => a + b, 0) !== counts.total)
    problems.push('byVerdict does not sum to total');
  if (Object.values(counts.byStatus).reduce((a, b) => a + b, 0) !== counts.total)
    problems.push('byStatus does not sum to total');
  return problems;
}

export function properConnectionCanExecute(): false {
  return false;
}
