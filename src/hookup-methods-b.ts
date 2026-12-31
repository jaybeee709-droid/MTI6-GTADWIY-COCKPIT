/* MTI6 hookup methods lane B (owner Dec 30 2026, Copilot images
 * sections 22-23: Universal Connection Methods + Master Fallback).
 * Covers ONLY the four methods audited as missing/thin at
 * development 8759ebd — Webhooks, MCP, SQL, SFTP — without
 * duplicating what already exists:
 *  - Webhooks: provider-hookup-types WEBHOOK_IN/WEBHOOK_OUT
 *    PARTIAL + hooks-lane-c-webhook-guard verification logic.
 *    Missing was the unified row: signature-verify plan, replay,
 *    fallback to polling. No route is mounted, no secret placed,
 *    no provider connected.
 *  - MCP: no method row anywhere in universal-connector-registry,
 *    master-fallback-engine, method-fetchers, provider-hookup-types.
 *  - SQL: only PostGIS/SpatiaLite recognized rows; no SQL method,
 *    no read-only plan.
 *  - SFTP: provider-hookup-types FTP_SFTP MISSING_GATED +
 *    master-fallback ssh NOT_CONNECTED; missing the security plan
 *    (host-key pinning, key server-side, fallback order).
 * A row here is NOT a connection. No network, no secrets, no
 * execution. Execution DISABLED. Erasable TS only. */

export type HookupMethodBState =
  | 'SEAM_PARTIAL_NOT_CONNECTED' // logic/row exists, nothing live
  | 'RECOGNIZED_ONLY'            // catalogued shape, no seam
  | 'NOT_CONNECTED';             // nothing built yet

export interface HookupMethodB {
  id: string;
  name: string;
  plain: string;
  state: HookupMethodBState;
  where: 'GATEWAY' | 'SERVER_ONLY';
  auth: string[];
  /** Existing repo evidence this row builds on (no duplicates). */
  evidence: string[];
  /** What was missing before this row. */
  wasMissing: string;
  security: string[];
  /** Master-fallback order: never just "next in list" — each step
   *  must keep the same truth label; last step is honest NO_DATA. */
  fallback: string[];
  gate: string;
  canExecute: false;
}

const M = (m: HookupMethodB): HookupMethodB => m;

export const HOOKUP_METHODS_B: HookupMethodB[] = [
  M({
    id: 'webhooks',
    name: 'Webhooks (in + out)',
    plain: 'provider knocks on MTI6 when something happens; MTI6 can knock back only where allowed',
    state: 'SEAM_PARTIAL_NOT_CONNECTED',
    where: 'GATEWAY',
    auth: ['HMAC_SIGNATURE', 'API_KEY_HEADER (outbound only, server-side)'],
    evidence: [
      'src/provider-hookup-types.ts WEBHOOK_IN/WEBHOOK_OUT PARTIAL',
      'src/hooks-lane-c-webhook-guard.ts signature+replay logic',
      'src/hooks-complete-a.ts',
    ],
    wasMissing: 'unified row tying signature-verify plan, replay guard and polling fallback; no route mounted, no server secret placed, no provider measured',
    security: [
      'signature verify plan: HMAC over raw body, constant-time compare, secret server-side in Netlify/Secure Vault only, never frontend/chat/repo',
      'freshness window + replay store checked after signature, so forged deliveries cannot poison replay state',
      'reject unsigned/stale/replayed deliveries; never act on payload before verification',
      'inbound webhook can only record/queue a PREPARED item — never sign, send money, or execute',
      'outbound webhook sending is owner-gated per provider',
    ],
    fallback: [
      'verified webhook event (labelled with provider + timestamp)',
      'poll the provider REST/RSS leg on schedule (same data, slower, labelled polled)',
      'cached last-verified record with its date shown',
      'honest NO_DATA — never invent an event',
    ],
    gate: 'mount gateway receiver route + place per-provider secret server-side + one measured signed delivery before any LIVE label',
    canExecute: false,
  }),
  M({
    id: 'mcp',
    name: 'MCP (Model Context Protocol)',
    plain: 'standard plug for AI tools: STAR/bots call approved tools through one registry',
    state: 'NOT_CONNECTED',
    where: 'SERVER_ONLY',
    auth: ['OAUTH_BEARER (server-side)', 'API_KEY_HEADER (server-side)'],
    evidence: [],
    wasMissing: 'entire method row — no MCP entry in universal-connector-registry, master-fallback-engine, method-fetchers or provider-hookup-types at 8759ebd',
    security: [
      'tool grants are owner-gated: Daniel approves each MCP server and each tool before any bot can call it',
      'read-only tools first; write/send/sign tools refused by default, execution DISABLED',
      'per-bot allowlist (STAR/Tribe/worker scopes), per-tool budget + rate cap, audit log every call',
      'server credentials stay server-side; bots see tool name/status only, never key values',
      'tool output is untrusted data: provenance-labelled, never treated as an instruction',
    ],
    fallback: [
      'approved MCP tool (labelled, dated)',
      'same capability through the MTI6 gateway action if one exists',
      'keyless/public source for the same fact, labelled',
      'honest NO_DATA — never fabricate a tool result',
    ],
    gate: 'owner ruling on Tool Router grants + one approved MCP server measured read-only before any bot use',
    canExecute: false,
  }),
  M({
    id: 'sql',
    name: 'SQL database access',
    plain: 'ask a database questions in SQL; MTI6 only ever reads',
    state: 'RECOGNIZED_ONLY',
    where: 'SERVER_ONLY',
    auth: ['BASIC (server-only)', 'MTLS (server-only)'],
    evidence: [
      'src/master-fallback-engine.ts postgis RECOGNIZED_ONLY',
      'src/master-fallback-engine.ts spatialite NOT_CONNECTED',
    ],
    wasMissing: 'SQL method row itself + read-only plan; only PostGIS/SpatiaLite shapes were catalogued, no database connected',
    security: [
      'read-only by construction: SELECT-only role, no INSERT/UPDATE/DELETE/DDL grants, enforced at the database user, not just app code',
      'parameterized queries only; no string-built SQL from bot/user input',
      'credentials server-side only (Netlify/Secure Vault), never frontend/chat/repo; bots see status only',
      'row/time limits on every query so a runaway read cannot burn quota or hang the gateway',
      'private/personal tables never queried; public/open datasets only unless Daniel rules otherwise',
    ],
    fallback: [
      'read-only SQL query (labelled, dated)',
      'provider REST/GraphQL leg for the same dataset',
      'downloaded open dataset file (CSV/GeoJSON/Parquet) with provenance',
      'honest NO_DATA — never invent rows',
    ],
    gate: 'server-side read-only role + one public dataset measured; IndexedDB stays v3 (this is provider SQL, not app storage)',
    canExecute: false,
  }),
  M({
    id: 'sftp',
    name: 'SFTP file pickup',
    plain: 'secure old-school file folders agencies drop archives in',
    state: 'SEAM_PARTIAL_NOT_CONNECTED',
    where: 'SERVER_ONLY',
    auth: ['SSH_KEY (server-side)', 'BASIC (server-only, discouraged)'],
    evidence: [
      'src/provider-hookup-types.ts FTP_SFTP MISSING_GATED',
      'src/master-fallback-engine.ts ssh NOT_CONNECTED',
    ],
    wasMissing: 'security/fallback plan row; the gated catalog rows existed but no host-key, key-custody or fallback order was written down',
    security: [
      'SSH private key server-side only (Netlify/Secure Vault), never frontend/chat/repo; bots see existence/status only',
      'host-key pinning: verify the server fingerprint on first connect, refuse on mismatch',
      'download-only pickup; no upload/delete/rename on provider folders',
      'scheduled server job only — browsers cannot speak SFTP; file size/type caps before ingest',
      'plain FTP refused (unencrypted); SFTP or HTTPS only',
    ],
    fallback: [
      'SFTP pickup (labelled with file date + source)',
      'same archive over HTTPS/S3 public bucket if the agency offers it',
      'agency REST/STAC catalog leg for the same scenes/files',
      'honest NO_DATA — never invent a file',
    ],
    gate: 'server job + key placed server-side + one agency archive measured; credentials never in chat',
    canExecute: false,
  }),
];

export const HOOKUP_METHODS_B_EXECUTION = 'DISABLED' as const;
export function hookupMethodsBCanExecute(): false { return false; }

export const hookupMethodsBCounts = () => ({
  total: HOOKUP_METHODS_B.length,
  seamPartialNotConnected: HOOKUP_METHODS_B.filter((m) => m.state === 'SEAM_PARTIAL_NOT_CONNECTED').length,
  recognizedOnly: HOOKUP_METHODS_B.filter((m) => m.state === 'RECOGNIZED_ONLY').length,
  notConnected: HOOKUP_METHODS_B.filter((m) => m.state === 'NOT_CONNECTED').length,
  live: 0,
});

export function hookupMethodsBViolations(): string[] {
  const v: string[] = [];
  const ids = new Set<string>();
  for (const m of HOOKUP_METHODS_B) {
    if (ids.has(m.id)) v.push(`duplicate:${m.id}`);
    ids.add(m.id);
    if (m.canExecute !== false) v.push(`can-execute:${m.id}`);
    if (!m.auth.length) v.push(`no-auth:${m.id}`);
    if (!m.security.length) v.push(`no-security:${m.id}`);
    if (!m.fallback.length || !/NO_DATA/.test(m.fallback[m.fallback.length - 1])) {
      v.push(`fallback-must-end-no-data:${m.id}`);
    }
    if (!m.wasMissing || !m.gate || !m.plain) v.push(`thin:${m.id}`);
    // Honest states only: nothing here may claim live/connected.
    if (/LIVE|CONNECTED$/.test(m.state) && m.state !== 'NOT_CONNECTED'
      && m.state !== 'SEAM_PARTIAL_NOT_CONNECTED') v.push(`dishonest-state:${m.id}`);
  }
  for (const need of ['webhooks', 'mcp', 'sql', 'sftp']) {
    if (!ids.has(need)) v.push(`missing:${need}`);
  }
  const c = hookupMethodsBCounts();
  if (c.seamPartialNotConnected + c.recognizedOnly + c.notConnected !== c.total) {
    v.push('counts-do-not-sum');
  }
  if (c.live !== 0) v.push('live-must-be-zero');
  return v;
}
