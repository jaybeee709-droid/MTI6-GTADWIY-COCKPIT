/* Wireless/sockets/RPC/HTTPS-GraphQL plan: record only — no radio,
 * device, socket, RPC, request, account, or key touched. */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';

const M = await loadBundled(
  'src/wireless-socket-rpc-https-plan.ts', 'wireless-socket-rpc-https-plan');
const { check, report } = makeChecks('Wireless socket RPC HTTPS plan');
const rows = M.WIRELESS_SOCKET_RPC_HTTPS_PLAN;
const c = M.planCounts();

check('19 rows: wireless 9, sockets 6, RPC 2, HTTPS/GraphQL 2 (derived)',
  c.total === 19 && c.byGroup.WIRELESS === 9 && c.byGroup.SOCKETS === 6
  && c.byGroup.RPC === 2 && c.byGroup.HTTPS_GRAPHQL === 2);
check('required ids exact and unique',
  rows.map((r) => r.id).join(',') === M.REQUIRED_PLAN_IDS.join(',')
  && new Set(rows.map((r) => r.id)).size === 19);
check('wireless covers wifi/cell/BT/NFC/USB/serial/GPS/tailscale/hotspot',
  ['wifi', 'cellular', 'bluetooth', 'nfc', 'usb', 'serial', 'gps', 'tailscale', 'hotspot']
    .every((id) => M.planRow(`wireless.${id}`)));
check('sockets cover WS/SSE/SocketIO/MQTT/gRPC/webhook',
  ['websocket', 'sse', 'socketio', 'mqtt', 'grpc', 'webhook']
    .every((id) => M.planRow(`socket.${id}`)));
check('RPC federation+failover, HTTPS fetch+GraphQL present',
  ['rpc.federation', 'rpc.failover', 'https.fetch', 'https.graphql']
    .every((id) => M.planRow(id)));
check('every row NOT_CONNECTED / UNMEASURED / owner-tap / silent forbidden / DISABLED',
  rows.every((r) => r.connection === 'NOT_CONNECTED' && r.health === 'UNMEASURED'
    && r.activation === 'OWNER_TAP_REQUIRED' && r.silentActivation === 'FORBIDDEN'
    && r.execution === 'DISABLED')
  && c.notConnected === 19 && c.connected === 0 && c.unmeasured === 19
  && c.ownerTapRequired === 19 && c.silentForbidden === 19);
check('seam states derived: PRESENT 10, PARTIAL 6, SEAM_ONLY 3, MISSING 0',
  c.bySeamState.PRESENT === 10 && c.bySeamState.PARTIAL === 6
  && c.bySeamState.SEAM_ONLY === 3 && (c.bySeamState.MISSING ?? 0) === 0
  && c.seamPresent === 19 && c.seamMissing === 0);
check('SocketIO/MQTT/gRPC are SEAM_ONLY (library absent), never fake clients',
  ['socket.socketio', 'socket.mqtt', 'socket.grpc']
    .every((id) => M.planRow(id).seamState === 'SEAM_ONLY'));
check('every evidence path exists in the tree',
  rows.every((r) => r.evidence.length > 0
    && r.evidence.every((e) => existsSync(path.join(WORKTREE, e)))));
check('every row names missing pieces, owner tap, free note, next step, gated writes',
  rows.every((r) => r.missing.length > 0 && r.ownerTap.length > 10
    && r.freeNote.length > 0 && r.nextStep.length > 10 && r.gated.length > 0)
  && c.gatedRows === 19);
check('free routes derived, $0 new cost; cellular/hotspot/wifi ride existing plan',
  c.newCostUsd === 0 && rows.every((r) => r.newCostUsd === 0)
  && ['wireless.wifi', 'wireless.cellular', 'wireless.hotspot']
    .every((id) => M.planRow(id).freeRoute === 'EXISTING_PLAN')
  && Object.values(c.byFreeRoute).reduce((a, b) => a + b, 0) === 19);
check('sign/send/enforcement gated: gate functions all false, RPC/GraphQL name them',
  rows.every((r) => M.canSilentlyActivate(r.id) === false && M.canSign(r.id) === false
    && M.canSend(r.id) === false && M.canEnforce(r.id) === false)
  && M.canExecuteTransaction() === false
  && M.WIRELESS_SOCKET_RPC_HTTPS_EXECUTION === 'DISABLED'
  && M.planRow('rpc.federation').gated.join(' ').includes('signing')
  && M.planRow('https.graphql').gated.join(' ').includes('mutations'));
check('checklist 6 sequential steps ending in gated writes',
  M.PLAN_CHECKLIST.length === 6
  && M.PLAN_CHECKLIST.every((s, i) => s.step === i + 1)
  && M.PLAN_CHECKLIST[5].id === 'gate-writes' && c.checklistSteps === 6);
check('summary honest: 19 rows, 0 connected, $0, DISABLED',
  (() => { const s = M.planSummary();
    return s.total === 19 && s.connected === 0 && s.newCostUsd === 0
      && s.label.includes('NOT_CONNECTED') && s.label.includes('DISABLED'); })());
check('validator clean on real rows', M.wirelessSocketRpcHttpsProblems().length === 0);
check('validator catches a fake CONNECTED / silent / paid row',
  (() => { const bad = rows.map((r, i) => i === 0
      ? { ...r, connection: 'CONNECTED', silentActivation: 'ALLOWED', newCostUsd: 5 }
      : r);
    const p = M.wirelessSocketRpcHttpsProblems(bad);
    return p.some((x) => x.includes('NOT_CONNECTED'))
      && p.some((x) => x.includes('silent')) && p.some((x) => x.includes('$0')); })());
check('validator catches a dropped required row',
  M.wirelessSocketRpcHttpsProblems(rows.slice(1))
    .some((x) => x.includes('missing required row wireless.wifi')));

const src = readFileSync(
  path.join(WORKTREE, 'src/wireless-socket-rpc-https-plan.ts'), 'utf8');
check('no I/O, env, keys, or device activation in module',
  !/fetch\(|XMLHttpRequest|new WebSocket|EventSource\(|navigator\.|process\.env|import\.meta\.env/.test(src)
  && !/\bsk-[A-Za-z0-9]{8,}/.test(src) && !/deepseek/i.test(src));

finish(report);
