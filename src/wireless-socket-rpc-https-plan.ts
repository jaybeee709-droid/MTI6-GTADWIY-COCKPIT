/* MTI6 lane fn-wireless — complete wireless / sockets / RPC /
 * HTTPS-GraphQL plan + checklist (2026-12-24, base cddbe62).
 *
 * PLAN ONLY. This module connects nothing: no radio enabled, no
 * device paired/joined, no socket opened, no RPC called, no
 * request sent, no account created, no key read. Every row is
 * NOT_CONNECTED with UNMEASURED health until Daniel owner-taps a
 * row and a real measured probe exists — a seam in code is never
 * a connection, and KEY STORED is never connected.
 *
 * seamState is measured against the base tree (evidence paths):
 *   PRESENT   usable hook/client/guard code exists in src
 *   PARTIAL   record / detect / chooser only; no live control
 *   SEAM_ONLY honest refusal seam; client library/endpoint absent
 *   MISSING   no seam at all
 * Writes stay gated everywhere: sign / send / publish / mutate /
 * enforce each need their own explicit owner ruling. Execution
 * DISABLED; canExecuteTransaction() is always false.
 * Erasable TS only, no imports, no I/O. */

export const WIRELESS_SOCKET_RPC_HTTPS_EXECUTION = 'DISABLED' as const;
export function canExecuteTransaction(): false { return false; }
/** No row may be silently activated, signed, sent, or enforced. */
export function canSilentlyActivate(_id: string): false { return false; }
export function canSign(_id: string): false { return false; }
export function canSend(_id: string): false { return false; }
export function canEnforce(_id: string): false { return false; }

export type PlanGroup = 'WIRELESS' | 'SOCKETS' | 'RPC' | 'HTTPS_GRAPHQL';
export type SeamState = 'PRESENT' | 'PARTIAL' | 'SEAM_ONLY' | 'MISSING';
/** FREE = $0 route exists. EXISTING_PLAN = no new purchase, but
 *  rides Daniel's already-paid plan (data may count against it).
 *  FREE_TIER = free tier exists; paid upgrade never assumed. */
export type FreeRoute = 'FREE' | 'EXISTING_PLAN' | 'FREE_TIER';

export interface PlanRow {
  id: string;
  group: PlanGroup;
  label: string;
  purpose: string;
  seamPresent: boolean;
  seamState: SeamState;
  evidence: string[];        // files in base tree proving the seam
  missing: string[];         // exact pieces before any connect
  connection: 'NOT_CONNECTED';
  health: 'UNMEASURED';
  activation: 'OWNER_TAP_REQUIRED';
  silentActivation: 'FORBIDDEN';
  ownerTap: string;          // the exact tap/action only Daniel does
  freeRoute: FreeRoute;
  newCostUsd: 0;             // this plan spends nothing, ever
  freeNote: string;
  nextStep: string;          // smallest honest next step
  gated: string[];           // sign/send/enforcement held behind ruling
  execution: 'DISABLED';
}

type RowSeed = Omit<PlanRow,
  'connection' | 'health' | 'activation' | 'silentActivation' |
  'newCostUsd' | 'execution'>;

const R = (r: RowSeed): PlanRow => ({
  ...r,
  connection: 'NOT_CONNECTED', health: 'UNMEASURED',
  activation: 'OWNER_TAP_REQUIRED', silentActivation: 'FORBIDDEN',
  newCostUsd: 0, execution: 'DISABLED',
});

export const WIRELESS_SOCKET_RPC_HTTPS_PLAN: PlanRow[] = [
  /* ---------- WIRELESS (9) ---------- */
  R({ id: 'wireless.wifi', group: 'WIRELESS', label: 'Wi-Fi',
    purpose: 'Home/local link state (online, effective type) for the cockpit; browsers cannot scan or join networks.',
    seamPresent: true, seamState: 'PARTIAL',
    evidence: ['src/wireless-free-expansion.ts', 'src/hooks-lane-b-wireless.ts'],
    missing: ['no Wi-Fi scan/join exists in browsers (by design, not faked)', 'no SSID recorded (never invented)'],
    ownerTap: 'Daniel joins Wi-Fi in device Settings; MTI6 only reads online/effective-type after his tap.',
    freeRoute: 'EXISTING_PLAN', freeNote: 'Rides existing home internet; no new purchase.',
    nextStep: 'Owner-tap read of NetworkInformation on the Galaxy; record measured state, still no join control.',
    gated: ['joining/leaving a network', 'reading or storing Wi-Fi passwords'] }),
  R({ id: 'wireless.cellular', group: 'WIRELESS', label: 'Cellular (4G/5G/LTE)',
    purpose: 'Mobile data link state when Wi-Fi is absent; carrier control stays in the OS.',
    seamPresent: true, seamState: 'PARTIAL',
    evidence: ['src/wireless-free-expansion.ts', 'src/hooks-lane-b-wireless.ts', 'src/wireless-tailscale-adoption.ts'],
    missing: ['no carrier/SIM control from a web app', 'signal/plan usage UNMEASURED'],
    ownerTap: 'Daniel toggles mobile data in device Settings; MTI6 reads link state only.',
    freeRoute: 'EXISTING_PLAN', freeNote: 'No new purchase; data may count against his existing plan.',
    nextStep: 'Owner-tap link-state read off Wi-Fi; label carrier data honestly, never as free.',
    gated: ['changing carrier/APN settings', 'any purchase or plan change'] }),
  R({ id: 'wireless.bluetooth', group: 'WIRELESS', label: 'Bluetooth / BLE',
    purpose: 'Pick a nearby BLE device through the browser chooser for read-only telemetry later.',
    seamPresent: true, seamState: 'PRESENT',
    evidence: ['src/hooks-lane-b-wireless.ts'],
    missing: ['no device paired or selected', 'GATT read/write session not built; chooser only'],
    ownerTap: 'Daniel taps Pick and chooses the device in the browser chooser (user gesture required).',
    freeRoute: 'FREE', freeNote: 'Web Bluetooth is built into Chromium; $0.',
    nextStep: 'Owner-tap capability check on the Galaxy; record SUPPORTED/UNSUPPORTED as measured.',
    gated: ['pairing/bonding', 'GATT writes', 'background scanning'] }),
  R({ id: 'wireless.nfc', group: 'WIRELESS', label: 'NFC',
    purpose: 'Read an NDEF tag Daniel taps to the phone; write path does not exist here.',
    seamPresent: true, seamState: 'PRESENT',
    evidence: ['src/hooks-lane-b-wireless.ts'],
    missing: ['no scan running', 'NDEFReader support on the Galaxy UNVERIFIED'],
    ownerTap: 'Daniel taps Start scan, then holds a tag to the phone.',
    freeRoute: 'FREE', freeNote: 'Web NFC is built into Chromium on Android; $0.',
    nextStep: 'Owner-tap capability check; if present, one read-only tag scan with result shown verbatim.',
    gated: ['NFC write (DISABLED, not exposed)', 'payment/emulation modes'] }),
  R({ id: 'wireless.usb', group: 'WIRELESS', label: 'USB (WebUSB / tether)',
    purpose: 'Pick a USB device via chooser; tethering itself is an OS setting.',
    seamPresent: true, seamState: 'PRESENT',
    evidence: ['src/hooks-lane-b-wireless.ts', 'src/wireless-free-expansion.ts'],
    missing: ['no device selected', 'open/transfer session not built; chooser only'],
    ownerTap: 'Daniel plugs in the device and picks it in the browser chooser.',
    freeRoute: 'FREE', freeNote: 'WebUSB built into Chromium; $0. Cable already owned or none.',
    nextStep: 'Owner-tap chooser test with a real device when one exists; record selected-not-connected.',
    gated: ['USB transfers/writes', 'enabling USB tethering silently'] }),
  R({ id: 'wireless.serial', group: 'WIRELESS', label: 'Serial (WebSerial)',
    purpose: 'Pick a serial port for read-only device/console telemetry later.',
    seamPresent: true, seamState: 'PRESENT',
    evidence: ['src/hooks-lane-b-wireless.ts'],
    missing: ['no port selected', 'open/read/write session not built; chooser only'],
    ownerTap: 'Daniel taps Pick port and chooses the port in the browser chooser.',
    freeRoute: 'FREE', freeNote: 'WebSerial built into Chromium; $0.',
    nextStep: 'Owner-tap capability check; no port opened until a named device exists.',
    gated: ['opening a port', 'serial writes/commands to a device'] }),
  R({ id: 'wireless.gps', group: 'WIRELESS', label: 'GPS / GNSS location',
    purpose: 'One-shot owner-tap position for maps; no watch, no tracking, no background location.',
    seamPresent: true, seamState: 'PARTIAL',
    evidence: ['src/worlds/RegionalPeoplePanel.tsx', 'src/gps/store.ts', 'src/gps/geo.ts'],
    missing: ['position UNKNOWN until Daniel taps and grants permission', 'no watchPosition by design'],
    ownerTap: 'Daniel taps Locate and grants the browser location permission for that one read.',
    freeRoute: 'FREE', freeNote: 'Device GPS + browser Geolocation API; $0.',
    nextStep: 'Owner-tap one-shot read on the Galaxy; show measured fix or honest denial, store nothing.',
    gated: ['continuous tracking', 'background location', 'sharing position off-device'] }),
  R({ id: 'wireless.tailscale', group: 'WIRELESS', label: 'Tailscale (private overlay)',
    purpose: 'Private reach between Daniel devices (phone/laptop/PC later) without public exposure.',
    seamPresent: true, seamState: 'PARTIAL',
    evidence: ['src/wireless-tailscale-adoption.ts', 'src/wireless-free-expansion.ts'],
    missing: ['no account/tailnet joined, no device approved', 'join flow is record-only (8 owner steps, none started)'],
    ownerTap: 'Daniel approves each join step himself: signup, install, sign-in, VPN permission, device approval.',
    freeRoute: 'FREE_TIER', freeNote: 'Personal plan is free for personal use; no card, no upgrade assumed.',
    nextStep: 'Daniel rules go/no-go on step 1 (rule) of the recorded join flow; nothing joins before that.',
    gated: ['joining a tailnet', 'VPN permission', 'exposing any service beyond the tailnet'] }),
  R({ id: 'wireless.hotspot', group: 'WIRELESS', label: 'Mobile hotspot',
    purpose: 'Share phone data to a second device per session; OS-controlled only.',
    seamPresent: true, seamState: 'PARTIAL',
    evidence: ['src/wireless-free-expansion.ts', 'src/wireless-tailscale-adoption.ts'],
    missing: ['no hotspot control exists in a web app', 'no second device recorded yet'],
    ownerTap: 'Daniel enables hotspot in device Settings per session and sets its password there.',
    freeRoute: 'EXISTING_PLAN', freeNote: 'No new purchase; hotspot data may count against his existing plan.',
    nextStep: 'Wait for a second device; then owner-enabled session with measured link state only.',
    gated: ['enabling hotspot silently', 'reading/storing the hotspot password'] }),

  /* ---------- SOCKETS (6) ---------- */
  R({ id: 'socket.websocket', group: 'SOCKETS', label: 'WebSocket (WS/WSS)',
    purpose: 'Live public feeds (prices/streams) over wss:// with reconnect backoff.',
    seamPresent: true, seamState: 'PRESENT',
    evidence: ['src/live-connections.ts', 'src/LiveConnectionsPanel.tsx'],
    missing: ['no authenticated/keyed stream connected', 'server relay not deployed or measured'],
    ownerTap: 'Daniel taps Connect on a named public feed; disconnect is always one tap.',
    freeRoute: 'FREE', freeNote: 'Public keyless wss feeds; $0. Keyed feeds stay gateway-held.',
    nextStep: 'Owner-tap one public feed, measure open/message/close, label LIVE only while measured.',
    gated: ['sending orders/messages on a socket', 'keyed streams without gateway design'] }),
  R({ id: 'socket.sse', group: 'SOCKETS', label: 'Server-Sent Events (SSE)',
    purpose: 'One-way server push over HTTPS via EventSource, owner-tap connect.',
    seamPresent: true, seamState: 'PRESENT',
    evidence: ['src/hooks-lane-a-sse.ts'],
    missing: ['no SSE endpoint configured or connected', 'EventSource cannot set auth headers (by design)'],
    ownerTap: 'Daniel taps Connect on a named public SSE stream.',
    freeRoute: 'FREE', freeNote: 'Public SSE endpoints; $0.',
    nextStep: 'Name one public SSE endpoint, owner-tap connect, measure frames before calling it LIVE.',
    gated: ['credentialed streams via URL keys', 'auto-connect on load'] }),
  R({ id: 'socket.socketio', group: 'SOCKETS', label: 'Socket.IO',
    purpose: 'Engine.IO polling + WebSocket upgrade for Socket.IO servers.',
    seamPresent: true, seamState: 'SEAM_ONLY',
    evidence: ['src/hooks-lane-a-socket-seams.ts'],
    missing: ['socket.io-client library not bundled', 'no Socket.IO server endpoint configured', 'auth handshake design (gateway-held key)'],
    ownerTap: 'Daniel rules on adding the library + a named endpoint, then taps Connect.',
    freeRoute: 'FREE', freeNote: 'Library is open source; public endpoints $0.',
    nextStep: 'Owner ruling naming a real Socket.IO endpoint worth the dependency; until then seam refuses honestly.',
    gated: ['emit/send on a socket', 'bundling a client without a named endpoint'] }),
  R({ id: 'socket.mqtt', group: 'SOCKETS', label: 'MQTT over WebSocket',
    purpose: 'Pub/sub telemetry via an MQTT broker over wss://, subscribe-only first.',
    seamPresent: true, seamState: 'SEAM_ONLY',
    evidence: ['src/hooks-lane-a-socket-seams.ts'],
    missing: ['MQTT client library not bundled', 'no broker URL configured (wss only from browser)', 'topic ACL + credential design'],
    ownerTap: 'Daniel rules on a broker + topics, then taps Connect (subscribe-only).',
    freeRoute: 'FREE_TIER', freeNote: 'Public/free-tier brokers exist; no paid broker assumed.',
    nextStep: 'Owner ruling naming broker + read-only topics; publish stays a separate ruling.',
    gated: ['publish (a write)', 'retained messages / device commands'] }),
  R({ id: 'socket.grpc', group: 'SOCKETS', label: 'gRPC-web',
    purpose: 'Typed RPC streaming from browser via a gRPC-web proxy.',
    seamPresent: true, seamState: 'SEAM_ONLY',
    evidence: ['src/hooks-lane-a-socket-seams.ts'],
    missing: ['grpc-web runtime + generated stubs not bundled', 'no .proto in repo', 'no proxy endpoint configured'],
    ownerTap: 'Daniel rules on a named service + .proto before any stub is generated.',
    freeRoute: 'FREE', freeNote: 'Open-source runtime; endpoint cost depends on the named service.',
    nextStep: 'Name a real gRPC service MTI6 needs; until then seam refuses honestly.',
    gated: ['mutating RPCs', 'streaming without auth design'] }),
  R({ id: 'socket.webhook', group: 'SOCKETS', label: 'Webhooks (inbound)',
    purpose: 'Receive provider callbacks with signature verification + replay guard.',
    seamPresent: true, seamState: 'PARTIAL',
    evidence: ['src/hooks-lane-c-webhook-guard.ts'],
    missing: ['guard logic present; no server route wired', 'no webhook has ever arrived or been measured'],
    ownerTap: 'Daniel approves wiring one named provider route + its signing secret into Netlify only.',
    freeRoute: 'FREE', freeNote: 'Netlify function route; $0 at personal scale.',
    nextStep: 'Pick one provider, wire route behind the guard, prove with a test event before trusting it.',
    gated: ['outbound webhook sends', 'acting on unverified/replayed events', 'secrets anywhere but Netlify'] }),

  /* ---------- RPC (2) ---------- */
  R({ id: 'rpc.federation', group: 'RPC', label: 'RPC federation (read-only)',
    purpose: 'Many public RPC endpoints behind one read-only federation with health scoring.',
    seamPresent: true, seamState: 'PRESENT',
    evidence: ['src/hooks-lane-c-rpc-federation.ts', 'src/rpc-federation.ts'],
    missing: ['endpoints recorded/probe-verified in catalog; none connected by this plan', 'keyed endpoints stay server-only'],
    ownerTap: 'Daniel taps Probe on a named chain; reads only, results measured before any LIVE label.',
    freeRoute: 'FREE_TIER', freeNote: 'Public/free-tier RPC first; paid RPC never assumed.',
    nextStep: 'Owner-tap read-only probe (e.g. block number) across the federation; record per-endpoint health.',
    gated: ['signing', 'sending raw transactions', 'any write method (refused by verdict)'] }),
  R({ id: 'rpc.failover', group: 'RPC', label: 'RPC failover',
    purpose: 'Ordered failover across endpoints on timeout/rate-limit, chain-mismatch never retried blindly.',
    seamPresent: true, seamState: 'PRESENT',
    evidence: ['src/hooks-lane-c-rpc-federation.ts'],
    missing: ['failover logic present over injected transport; not re-measured live by this plan'],
    ownerTap: 'Daniel taps Probe; failover order + each attempt shown, nothing hidden.',
    freeRoute: 'FREE', freeNote: 'Logic is local; rides the same free endpoints.',
    nextStep: 'Measured failover drill: kill first endpoint in test transport, prove order + honest errors.',
    gated: ['failover for write/send methods', 'silent endpoint switching for signing'] }),

  /* ---------- HTTPS / GRAPHQL (2) ---------- */
  R({ id: 'https.fetch', group: 'HTTPS_GRAPHQL', label: 'HTTPS fetch (safe)',
    purpose: 'HTTPS-only requests with retry/backoff, replayable-body and URL safety rules.',
    seamPresent: true, seamState: 'PRESENT',
    evidence: ['src/hooks-lane-c-https-fetch.ts'],
    missing: ['no endpoint connected by this plan', 'keyed calls stay behind the gateway, keys never in browser code'],
    ownerTap: 'Daniel taps Fetch/Probe on a named endpoint; plain http is refused.',
    freeRoute: 'FREE_TIER', freeNote: 'Free/keyless or free-tier endpoints first.',
    nextStep: 'Owner-tap probe of one keyless HTTPS endpoint; measure status/latency before LIVE.',
    gated: ['POST writes without ruling', 'sending credentials from the browser'] }),
  R({ id: 'https.graphql', group: 'HTTPS_GRAPHQL', label: 'GraphQL over HTTPS',
    purpose: 'Typed queries over HTTPS; mutations/subscriptions classified and gated.',
    seamPresent: true, seamState: 'PRESENT',
    evidence: ['src/hooks-lane-a-graphql.ts'],
    missing: ['no GraphQL endpoint configured or connected', 'auth design for non-public endpoints'],
    ownerTap: 'Daniel names an endpoint + query, then taps Run (query only).',
    freeRoute: 'FREE_TIER', freeNote: 'Public/free-tier GraphQL endpoints; $0 to start.',
    nextStep: 'Owner-tap one public read-only query; measure response before any LIVE label.',
    gated: ['mutations (writes)', 'subscriptions without ruling', 'sending auth tokens from browser code'] }),
];

/** Checklist every row walks, in order. No step may be skipped,
 *  and CONNECTED/LIVE may only be claimed after MEASURE. */
export const PLAN_CHECKLIST = [
  { step: 1, id: 'verify-seam', label: 'Verify seam in code (evidence paths) — seam is not a connection' },
  { step: 2, id: 'owner-tap', label: 'Daniel owner-taps this row (permission/chooser/connect); never silent' },
  { step: 3, id: 'free-route', label: 'Confirm free/existing-plan route; any cost stops for his ruling' },
  { step: 4, id: 'read-only-first', label: 'Connect read-only/subscribe-only first; writes stay gated' },
  { step: 5, id: 'measure', label: 'Measure health (open/probe/frame) — only then may LIVE be shown' },
  { step: 6, id: 'gate-writes', label: 'Sign/send/publish/mutate/enforce each need their own owner ruling' },
] as const;

export const REQUIRED_PLAN_IDS = [
  'wireless.wifi', 'wireless.cellular', 'wireless.bluetooth', 'wireless.nfc',
  'wireless.usb', 'wireless.serial', 'wireless.gps', 'wireless.tailscale',
  'wireless.hotspot',
  'socket.websocket', 'socket.sse', 'socket.socketio', 'socket.mqtt',
  'socket.grpc', 'socket.webhook',
  'rpc.federation', 'rpc.failover',
  'https.fetch', 'https.graphql',
] as const;

/** Derived counts — computed from rows, never hand-written. */
export function planCounts(rows: PlanRow[] = WIRELESS_SOCKET_RPC_HTTPS_PLAN) {
  const by = <K extends string>(key: (r: PlanRow) => K) => {
    const out = {} as Record<K, number>;
    for (const r of rows) out[key(r)] = (out[key(r)] ?? 0) + 1;
    return out;
  };
  return {
    total: rows.length,
    byGroup: by((r) => r.group),
    bySeamState: by((r) => r.seamState),
    seamPresent: rows.filter((r) => r.seamPresent).length,
    seamMissing: rows.filter((r) => !r.seamPresent).length,
    notConnected: rows.filter((r) => r.connection === 'NOT_CONNECTED').length,
    connected: rows.filter((r) => (r.connection as string) === 'CONNECTED').length,
    unmeasured: rows.filter((r) => r.health === 'UNMEASURED').length,
    ownerTapRequired: rows.filter((r) => r.activation === 'OWNER_TAP_REQUIRED').length,
    silentForbidden: rows.filter((r) => r.silentActivation === 'FORBIDDEN').length,
    byFreeRoute: by((r) => r.freeRoute),
    newCostUsd: rows.reduce((sum, r) => sum + r.newCostUsd, 0),
    gatedRows: rows.filter((r) => r.gated.length > 0).length,
    checklistSteps: PLAN_CHECKLIST.length,
  };
}

export function planRow(id: string): PlanRow | null {
  return WIRELESS_SOCKET_RPC_HTTPS_PLAN.find((r) => r.id === id) ?? null;
}

export function planSummary(rows: PlanRow[] = WIRELESS_SOCKET_RPC_HTTPS_PLAN) {
  const c = planCounts(rows);
  return {
    ...c,
    execution: WIRELESS_SOCKET_RPC_HTTPS_EXECUTION,
    label: `${c.total} rows · ${c.seamPresent} seams present · ` +
      `${c.notConnected} NOT_CONNECTED · ${c.connected} connected · ` +
      `$${c.newCostUsd} new cost · owner tap on every row · execution DISABLED`,
  };
}

/** Validator: derived counts + honesty invariants. Empty = clean. */
export function wirelessSocketRpcHttpsProblems(
  rows: PlanRow[] = WIRELESS_SOCKET_RPC_HTTPS_PLAN,
): string[] {
  const p: string[] = [];
  const ids = rows.map((r) => r.id);
  if (new Set(ids).size !== ids.length) p.push('duplicate ids');
  for (const id of REQUIRED_PLAN_IDS)
    if (!ids.includes(id)) p.push(`missing required row ${id}`);
  if (rows.length !== REQUIRED_PLAN_IDS.length)
    p.push(`row count ${rows.length} != required ${REQUIRED_PLAN_IDS.length}`);
  for (const r of rows) {
    if (r.connection !== 'NOT_CONNECTED') p.push(`${r.id}: not NOT_CONNECTED`);
    if (r.health !== 'UNMEASURED') p.push(`${r.id}: health not UNMEASURED`);
    if (r.activation !== 'OWNER_TAP_REQUIRED') p.push(`${r.id}: no owner tap`);
    if (r.silentActivation !== 'FORBIDDEN') p.push(`${r.id}: silent activation allowed`);
    if (r.execution !== 'DISABLED') p.push(`${r.id}: execution not DISABLED`);
    if (r.newCostUsd !== 0) p.push(`${r.id}: new cost not $0`);
    if (!r.ownerTap || !r.nextStep || !r.freeNote || !r.purpose)
      p.push(`${r.id}: empty ownerTap/nextStep/freeNote/purpose`);
    if (r.gated.length === 0) p.push(`${r.id}: nothing gated`);
    if (r.seamPresent && r.evidence.length === 0)
      p.push(`${r.id}: seam claimed with no evidence`);
    if (!r.seamPresent && r.seamState !== 'MISSING')
      p.push(`${r.id}: seam absent but state ${r.seamState}`);
    if (r.seamState === 'MISSING' && r.seamPresent)
      p.push(`${r.id}: MISSING but seamPresent`);
    if (r.missing.length === 0) p.push(`${r.id}: missing list empty (dishonest)`);
    if (canSilentlyActivate(r.id) || canSign(r.id) || canSend(r.id) || canEnforce(r.id))
      p.push(`${r.id}: gate function open`);
  }
  const c = planCounts(rows);
  const groupSum = Object.values(c.byGroup).reduce((a, b) => a + b, 0);
  if (groupSum !== c.total) p.push('group counts do not sum to total');
  const seamSum = Object.values(c.bySeamState).reduce((a, b) => a + b, 0);
  if (seamSum !== c.total) p.push('seam-state counts do not sum to total');
  const freeSum = Object.values(c.byFreeRoute).reduce((a, b) => a + b, 0);
  if (freeSum !== c.total) p.push('free-route counts do not sum to total');
  if (c.connected !== 0) p.push('plan claims a connection');
  if (c.notConnected !== c.total) p.push('not every row NOT_CONNECTED');
  if (PLAN_CHECKLIST.some((s, i) => s.step !== i + 1))
    p.push('checklist steps not sequential');
  if (canExecuteTransaction() !== false) p.push('canExecuteTransaction not false');
  return p;
}
