/* MTI6 Hooks Lane A — Socket.IO / MQTT / gRPC-web seams
 * (2026-12-23). Fills the audit row socket.socketio (MISSING:
 * "Labels only in the connection board; no client hook in src")
 * with an honest seam, NOT a fake client: no socket.io-client,
 * mqtt, or gRPC-web library is bundled in this repo, so every
 * connect attempt returns NOT_CONNECTED with the exact missing
 * pieces named. Capability detection reports only what the
 * runtime actually exposes. Nothing here opens a socket,
 * publishes, emits, or calls an RPC. Execution DISABLED.
 * Erasable TS only. */
import { sseCapability } from './hooks-lane-a-sse.ts';
import { graphqlCapability } from './hooks-lane-a-graphql.ts';
import { DEFAULT_BACKOFF } from './hooks-lane-a-backoff.ts';

export const SOCKET_SEAM_EXECUTION = 'DISABLED' as const;
export function canExecuteTransaction(): false { return false; }

export type SocketSeamId = 'socket.io' | 'mqtt' | 'grpc-web';

export interface SocketSeam {
  id: SocketSeamId;
  protocol: string;
  hook: 'SEAM_ONLY';                 // code present, client absent
  connection: 'NOT_CONNECTED';       // always, until a real client lands
  execution: 'DISABLED';
  libraryPresent: boolean;           // measured against the runtime global
  transports: string[];
  missing: string[];                 // exact pieces before any connect
  nextStep: string;
}

/* Globals a bundled library would expose if it were loaded.
 * Absence is the measured fact today; presence alone would
 * still not be a connection. */
const LIBRARY_GLOBALS: Record<SocketSeamId, string[]> = {
  'socket.io': ['io'],
  mqtt: ['mqtt'],
  'grpc-web': ['grpc', 'GrpcWebClientBase'],
};

const SEAM_DEFS: Omit<SocketSeam, 'libraryPresent'>[] = [
  { id: 'socket.io', protocol: 'Socket.IO (Engine.IO polling + WebSocket upgrade)',
    hook: 'SEAM_ONLY', connection: 'NOT_CONNECTED', execution: 'DISABLED',
    transports: ['polling', 'websocket'],
    missing: ['socket.io-client library not bundled (no dependency in package.json)',
      'no Socket.IO server endpoint configured',
      'auth handshake design (gateway-held key, never in browser code)'],
    nextStep: 'Owner ruling to add socket.io-client + a named endpoint, then owner-tap connect with backoff policy' },
  { id: 'mqtt', protocol: 'MQTT over WebSocket (MQTT 3.1.1 / 5)',
    hook: 'SEAM_ONLY', connection: 'NOT_CONNECTED', execution: 'DISABLED',
    transports: ['websocket'],
    missing: ['mqtt client library not bundled (no dependency in package.json)',
      'no broker URL configured (wss:// only from a browser)',
      'topic ACL + credential design (gateway-held, never in browser code)',
      'publish is a write: needs its own owner ruling; subscribe-only first'],
    nextStep: 'Owner ruling to add an MQTT-over-WS client + broker, subscribe-only, owner-tap connect' },
  { id: 'grpc-web', protocol: 'gRPC-web (HTTP/1.1 or HTTP/2 via Envoy-style proxy)',
    hook: 'SEAM_ONLY', connection: 'NOT_CONNECTED', execution: 'DISABLED',
    transports: ['https'],
    missing: ['grpc-web runtime + generated stubs not bundled (no dependency, no .proto in repo)',
      'no gRPC-web proxy endpoint configured',
      'streaming mode decision (grpc-web text/binary) and auth design'],
    nextStep: 'Owner ruling naming a service + .proto, generate stubs, proxy endpoint, then read-only calls first' },
];

export function socketSeams(
  g: Record<string, unknown> = globalThis as Record<string, unknown>,
): SocketSeam[] {
  return SEAM_DEFS.map((d) => ({
    ...d, missing: [...d.missing], transports: [...d.transports],
    libraryPresent: LIBRARY_GLOBALS[d.id].some((k) => typeof g[k] !== 'undefined'),
  }));
}

export interface SeamConnectRefusal {
  id: SocketSeamId;
  connection: 'NOT_CONNECTED';
  execution: 'DISABLED';
  refused: true;
  reason: string;
  missing: string[];
}

/** The only "connect" a seam offers: an honest refusal. */
export function seamConnect(id: SocketSeamId,
  g: Record<string, unknown> = globalThis as Record<string, unknown>): SeamConnectRefusal {
  const seam = socketSeams(g).find((s) => s.id === id);
  if (!seam) throw new Error(`unknown socket seam ${id}`);
  return { id, connection: 'NOT_CONNECTED', execution: 'DISABLED', refused: true,
    reason: seam.libraryPresent
      ? `${id} library global detected, but no endpoint/auth/ruling is configured; refusing to fake a connect`
      : `${id} client library is not bundled; nothing to connect with, refusing to fake a connect`,
    missing: seam.missing };
}

/* ---- Lane summary: every hook this lane built, honest states ---- */
export interface HooksLaneARow {
  id: string;
  hook: 'PRESENT' | 'SEAM_ONLY';
  connection: 'NOT_CONNECTED';
  execution: 'DISABLED';
  evidence: string[];
  note: string;
}

export function hooksLaneARows(
  g: Record<string, unknown> = globalThis as Record<string, unknown>,
): HooksLaneARow[] {
  const sse = sseCapability(g);
  const gql = graphqlCapability();
  return [
    { id: 'api.sse-client', hook: 'PRESENT', connection: 'NOT_CONNECTED',
      execution: 'DISABLED', evidence: ['src/hooks-lane-a-sse.ts'],
      note: sse.note },
    { id: 'api.graphql-client', hook: 'PRESENT', connection: 'NOT_CONNECTED',
      execution: 'DISABLED', evidence: ['src/hooks-lane-a-graphql.ts'],
      note: `${gql.note}; mutations ${gql.mutations}, subscriptions ${gql.subscriptions}` },
    { id: 'socket.ws-reconnect-backoff', hook: 'PRESENT', connection: 'NOT_CONNECTED',
      execution: 'DISABLED', evidence: ['src/hooks-lane-a-backoff.ts'],
      note: `Pure backoff policy (base ${DEFAULT_BACKOFF.baseMs}ms, cap ${DEFAULT_BACKOFF.maxMs}ms, `
        + `max ${DEFAULT_BACKOFF.maxAttempts} attempts); panel owns socket + timer, no auto-connect claimed` },
    ...socketSeams(g).map((s): HooksLaneARow => ({
      id: `socket.${s.id}`, hook: 'SEAM_ONLY', connection: 'NOT_CONNECTED',
      execution: 'DISABLED', evidence: ['src/hooks-lane-a-socket-seams.ts'],
      note: `${s.protocol}; libraryPresent=${s.libraryPresent}; missing: ${s.missing[0]}`,
    })),
  ];
}

/** Honesty validator for the lane rows, [] = clean. */
export function hooksLaneAProblems(rows: HooksLaneARow[] = hooksLaneARows()): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const r of rows) {
    if (seen.has(r.id)) out.push(`duplicate id ${r.id}`);
    seen.add(r.id);
    if (r.connection !== 'NOT_CONNECTED') out.push(`${r.id}: lane claims a connection it never measured`);
    if (r.execution !== 'DISABLED') out.push(`${r.id}: execution must be DISABLED`);
    if (!r.evidence.length) out.push(`${r.id}: no evidence file`);
    if (/sk-[A-Za-z0-9]|Bearer\s+[A-Za-z0-9._-]{12,}/.test(JSON.stringify(r))) {
      out.push(`${r.id}: credential-shaped value in row`);
    }
  }
  for (const id of ['api.sse-client', 'api.graphql-client', 'socket.ws-reconnect-backoff',
    'socket.socket.io', 'socket.mqtt', 'socket.grpc-web']) {
    if (!seen.has(id)) out.push(`missing lane row ${id}`);
  }
  if (canExecuteTransaction() !== false) out.push('canExecuteTransaction must return false');
  return out;
}
