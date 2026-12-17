/* MTI6 Wireless / Tailscale adoption record (Lane 4, 2026-12-16).
 *
 * Expands wireless-free-expansion (27 free seams, all
 * NOT_CONNECTED) into the adoption layer Daniel asked for:
 * Tailscale Personal free seam scoped to his account, the
 * owner-explicit device join flow, the Galaxy A14 5G capability
 * record, the fixed connect order, permission-gated sensitive
 * features, and the T-Mobile Amplified house-internet record.
 *
 * Hard rules, no exceptions:
 *  - Record only. Nothing here joins a tailnet, pairs a device,
 *    scans, tracks, opens a hotspot, or activates a radio. Every
 *    status is NOT_CONNECTED / UNMEASURED / UNVERIFIED and
 *    execution is DISABLED until Daniel approves a join and a
 *    measured on-device test proves it, in a reviewed change.
 *  - Account creation, each device join, and each sensitive
 *    permission are Daniel's explicit steps (reserved gates).
 *    Silent activation is FORBIDDEN by construction.
 *  - No auth key, password, SSID, pairing code, phone number,
 *    account number/digits, tailnet address, or precise location
 *    is collected or recorded. Unknown values are null (UNKNOWN),
 *    never 0 and never invented.
 *  - Free only: Tailscale Personal free / keyless device
 *    capability. Never auto-upgrade, never add a card.
 */
import {
  HOME_INTERNET_RECORD, WIRELESS_FREE_SEAMS, canSilentlyActivate,
} from './wireless-free-expansion';

export { HOME_INTERNET_RECORD, canSilentlyActivate };

/* --- Tailscale Personal free seam, account-scoped --- */
export const TAILSCALE_PERSONAL_SEAM = {
  id: 'wireless.free.tailscale',
  provider: 'Tailscale',
  plan: 'Personal free',
  costUsd: 0,
  /** Account scope only — the identity the free signup is queued
   *  under. Not a credential; no password/key is held anywhere. */
  accountScope: 'jaybeee709@gmail.com',
  signupState: 'QUEUED_NOT_CREATED',
  status: 'NOT_CONNECTED',
  healthState: 'UNMEASURED',
  verificationState: 'UNVERIFIED',
  activation: 'OWNER_ONLY_EXPLICIT',
  silentActivation: 'FORBIDDEN',
  sensitive: true,
  /** UNKNOWN until Daniel creates/joins and reports measured state. */
  tailnetName: null,
  joinedDeviceCount: null,
  firstDevice: 'Galaxy A14 5G',
  boundary:
    'Daniel approves account signup, then approves each device join ' +
    'one by one. Auth keys are generated/held in Tailscale and on ' +
    'the device only — never in chat, code, docs, or MTI6 storage. ' +
    'No exit node, subnet router, or sharing is enabled by default; ' +
    'each is a separate owner-explicit ruling.',
  execution: 'DISABLED',
} as const;

/* --- Device join flow: every step is Daniel's explicit approval --- */
export interface DeviceJoinStep {
  step: number;
  id: string;
  label: string;
  actor: 'DANIEL';
  approval: 'OWNER_EXPLICIT_REQUIRED';
  state: 'NOT_STARTED_WAITING_OWNER';
  detail: string;
}

const J = (step: number, id: string, label: string, detail: string): DeviceJoinStep => ({
  step, id, label, actor: 'DANIEL',
  approval: 'OWNER_EXPLICIT_REQUIRED',
  state: 'NOT_STARTED_WAITING_OWNER', detail,
});

export const TAILSCALE_DEVICE_JOIN_FLOW: DeviceJoinStep[] = [
  J(1, 'rule', 'Daniel rules: start Tailscale Personal free',
    'Reserved gate: account creation needs Daniel\'s specific yes. Silence is not approval.'),
  J(2, 'signup', 'Daniel approves signup under jaybeee709@gmail.com',
    'Free Personal plan only; no card, no paid upgrade. Password stays with Daniel/provider.'),
  J(3, 'install', 'Daniel installs the official Tailscale app on the Galaxy A14 5G',
    'Official store listing only. MTI6 never installs or sideloads anything.'),
  J(4, 'signin', 'Daniel signs in on the device himself',
    'Credentials and any one-time code are Daniel\'s; never shared into chat or code.'),
  J(5, 'vpn-permission', 'Daniel grants the Android VPN permission on-device',
    'Permission-gated sensitive feature: granted per device, revocable in Android settings.'),
  J(6, 'approve-device', 'Daniel approves this device in the Tailscale admin console',
    'Each device is approved one by one; no auth key is pasted into MTI6.'),
  J(7, 'verify-measured', 'Daniel verifies on the device; measured result recorded with date',
    'Only a measured pass may move the seam out of NOT_CONNECTED, in a reviewed change.'),
  J(8, 'revoke-path', 'Removal path confirmed: Daniel can remove the device / sign out anytime',
    'Revocation is owner-only and immediate; MTI6 keeps no copy of keys or device addresses.'),
];

/** Join readiness from explicit approvals only. Even with every
 *  approval present this returns READY_FOR_OWNER_JOIN, never
 *  CONNECTED — connection is a measured on-device fact. */
export function evaluateJoinReadiness(approvedStepIds: string[] = []): {
  state: 'BLOCKED_WAITING_OWNER' | 'READY_FOR_OWNER_JOIN';
  approved: number; total: number; missing: string[]; label: string;
} {
  const approved = new Set(approvedStepIds);
  const missing = TAILSCALE_DEVICE_JOIN_FLOW
    .filter((s) => !approved.has(s.id)).map((s) => s.id);
  const ready = missing.length === 0;
  return {
    state: ready ? 'READY_FOR_OWNER_JOIN' : 'BLOCKED_WAITING_OWNER',
    approved: TAILSCALE_DEVICE_JOIN_FLOW.length - missing.length,
    total: TAILSCALE_DEVICE_JOIN_FLOW.length,
    missing,
    label: ready
      ? 'All owner approvals recorded — Daniel joins on the device; still NOT_CONNECTED until measured.'
      : `BLOCKED_WAITING_OWNER: ${missing.length} owner-explicit step(s) missing; no silent join.`,
  };
}

/* --- Fixed connect order (Daniel's priority sequence) --- */
export interface ConnectOrderEntry {
  rank: number;
  id: string;
  label: string;
  seamId: string;
  sensitive: boolean;
  permissionGated: boolean;
  status: 'NOT_CONNECTED';
  activation: 'OWNER_ONLY_EXPLICIT';
  silentActivation: 'FORBIDDEN';
  ownerStep: string;
}

const C = (rank: number, id: string, label: string, sensitive: boolean,
  permissionGated: boolean, ownerStep: string): ConnectOrderEntry => ({
  rank, id, label, seamId: `wireless.free.${id}`, sensitive, permissionGated,
  status: 'NOT_CONNECTED', activation: 'OWNER_ONLY_EXPLICIT',
  silentActivation: 'FORBIDDEN', ownerStep,
});

export const WIRELESS_CONNECT_ORDER: ConnectOrderEntry[] = [
  C(1, 'tailscale', 'Tailscale', true, true,
    'Daniel approves signup + each device join (join flow above).'),
  C(2, 'wifi', 'Wi-Fi', false, false,
    'Daniel joins the home network on the handset; SSID/password never collected.'),
  C(3, 'gps', 'GPS / GNSS location', true, true,
    'Daniel grants location permission for a defined use, per use; position UNKNOWN until then.'),
  C(4, 'bluetooth', 'Bluetooth / BLE', true, true,
    'Daniel pairs each accessory on-device; no silent scanning.'),
  C(5, 'hotspot', 'Mobile hotspot', true, true,
    'Daniel enables per session when a second device exists; tethering entitlement UNVERIFIED.'),
  C(6, 'wifi-direct', 'Wi-Fi Direct / Quick Share', true, true,
    'Receiver accepts each session; Bluetooth + location permission granted per use.'),
  C(7, 'nfc', 'NFC', true, true,
    'Confirm Galaxy hardware first; Daniel enables on-device; wallet/card setup is Daniel alone.'),
];

/* --- Galaxy A14 5G capability record (recorded vs unverified) --- */
export interface GalaxyCapability {
  id: string;
  label: string;
  capabilityState: 'RECORDED' | 'UNVERIFIED';
  status: 'NOT_CONNECTED';
  note: string;
}

const G = (id: string, label: string,
  capabilityState: GalaxyCapability['capabilityState'], note: string): GalaxyCapability => ({
  id, label, capabilityState, status: 'NOT_CONNECTED', note,
});

export const GALAXY_A14_CAPABILITY_RECORD = {
  device: 'Galaxy A14 5G',
  role: 'Daniel\'s phone; first Tailscale join candidate',
  status: 'NOT_CONNECTED',
  healthState: 'UNMEASURED',
  verificationState: 'UNVERIFIED',
  capabilities: [
    G('wifi', 'Wi-Fi', 'RECORDED', 'Recorded in wireless-free-expansion; MTI6 seam still NOT_CONNECTED.'),
    G('cellular', 'Cellular 5G/LTE data', 'RECORDED', 'Carrier plan details UNVERIFIED here; quota-aware routing applies.'),
    G('tailscale-client', 'Tailscale client', 'UNVERIFIED', 'Not installed/joined as far as MTI6 can verify; join flow not started.'),
    G('gps', 'GPS / GNSS', 'UNVERIFIED', 'Permission not recorded as granted; position UNKNOWN (null).'),
    G('bluetooth', 'Bluetooth / BLE', 'UNVERIFIED', 'No pairing recorded; nearby-device lists are sensitive.'),
    G('hotspot', 'Mobile hotspot', 'UNVERIFIED', 'Plan tethering entitlement UNVERIFIED; password never collected.'),
    G('wifi-direct', 'Wi-Fi Direct / Quick Share', 'UNVERIFIED', 'Needs a second capable device + per-use permissions.'),
    G('nfc', 'NFC', 'UNVERIFIED', 'Hardware presence not assumed; confirm on the handset first.'),
  ] as GalaxyCapability[],
  boundary:
    'Capability recorded ≠ connected, and UNVERIFIED ≠ absent. ' +
    'Nothing is enabled, paired, scanned, or tracked by MTI6.',
  execution: 'DISABLED',
} as const;

/* --- Permission-gated sensitive features: never silently activated --- */
export interface PermissionGatedFeature {
  id: string;
  label: string;
  permission: string;
  permissionState: 'NOT_RECORDED';
  sensitive: true;
  activation: 'OWNER_ONLY_EXPLICIT';
  silentActivation: 'FORBIDDEN';
  status: 'NOT_CONNECTED';
  boundary: string;
}

const P = (id: string, label: string, permission: string, boundary: string): PermissionGatedFeature => ({
  id, label, permission, permissionState: 'NOT_RECORDED', sensitive: true,
  activation: 'OWNER_ONLY_EXPLICIT', silentActivation: 'FORBIDDEN',
  status: 'NOT_CONNECTED', boundary,
});

export const PERMISSION_GATED_FEATURES: PermissionGatedFeature[] = [
  P('tailscale-vpn', 'Tailscale VPN tunnel', 'Android VPN permission, per device',
    'No tunnel starts without Daniel granting it on that device.'),
  P('gps-location', 'GPS / precise location', 'Location permission, per defined use',
    'Never background-tracked; position UNKNOWN (null) until granted for a named use.'),
  P('bluetooth-scan-pair', 'Bluetooth scan / pairing', 'Nearby-devices permission, per pairing',
    'No silent scanning or auto-pairing; Daniel pairs each accessory.'),
  P('hotspot', 'Mobile hotspot', 'Hotspot toggle on handset, per session',
    'Never opened by STAR/bots; hotspot password never collected.'),
  P('wifi-direct-quick-share', 'Wi-Fi Direct / Quick Share', 'Bluetooth + location permission, per session',
    'Receiver accepts each session on-device.'),
  P('nfc', 'NFC', 'NFC toggle on handset (hardware UNVERIFIED)',
    'No payment credential touches MTI6; wallet setup is Daniel alone.'),
  P('lan-discovery', 'mDNS / LAN discovery scan', 'Explicit scan start, per scan',
    'No scan has been run; scanning is sensitive even at home.'),
];

/** Permission-gated features can never be silently activated. */
export function canSilentlyActivateFeature(_id: string): false {
  return false;
}

/* --- Free wireless inventory: honest catalogue census --- */
export function wirelessAdoptionSummary() {
  const seams = WIRELESS_FREE_SEAMS;
  return {
    freeSeams: seams.length,
    notConnected: seams.filter((s) => s.status === 'NOT_CONNECTED').length,
    /* Measured census of the catalogue itself (the check ran);
     * this is not a claim about Daniel's devices. */
    catalogueConnected: seams.filter((s) => s.status !== 'NOT_CONNECTED').length,
    connectOrder: WIRELESS_CONNECT_ORDER.map((c) => c.label),
    joinFlowSteps: TAILSCALE_DEVICE_JOIN_FLOW.length,
    joinState: evaluateJoinReadiness().state,
    permissionGated: PERMISSION_GATED_FEATURES.length,
    homeInternet: `${HOME_INTERNET_RECORD.provider} ${HOME_INTERNET_RECORD.service} ${HOME_INTERNET_RECORD.plan}`,
    homeInternetStatus: HOME_INTERNET_RECORD.status,
    label:
      `Free wireless inventory: ${seams.length} seams, all NOT_CONNECTED ` +
      'until Daniel approves each join/activation and a measured test proves it.',
  };
}

export function wirelessTailscaleProblems(): string[] {
  const p: string[] = [];
  const seamIds = new Set(WIRELESS_FREE_SEAMS.map((s) => s.id));
  const t = TAILSCALE_PERSONAL_SEAM;
  if (!seamIds.has(t.id)) p.push('tailscale seam missing from free catalogue');
  if (t.accountScope !== 'jaybeee709@gmail.com') p.push('tailscale account scope drift');
  if (t.plan !== 'Personal free' || t.costUsd !== 0) p.push('tailscale must stay Personal free $0');
  if (t.status !== 'NOT_CONNECTED' || t.silentActivation !== 'FORBIDDEN'
    || t.activation !== 'OWNER_ONLY_EXPLICIT' || t.execution !== 'DISABLED') {
    p.push('tailscale seam must stay NOT_CONNECTED/owner-explicit');
  }
  if (t.tailnetName !== null || t.joinedDeviceCount !== null) {
    p.push('tailnet/device count UNKNOWN (null), never invented or zero');
  }
  const orderIds = WIRELESS_CONNECT_ORDER.map((c) => c.id).join(',');
  if (orderIds !== 'tailscale,wifi,gps,bluetooth,hotspot,wifi-direct,nfc') {
    p.push(`connect order drift: ${orderIds}`);
  }
  WIRELESS_CONNECT_ORDER.forEach((c, i) => {
    if (c.rank !== i + 1) p.push(`connect rank ${c.id}`);
    if (!seamIds.has(c.seamId)) p.push(`connect seam missing ${c.seamId}`);
    if (c.status !== 'NOT_CONNECTED' || c.silentActivation !== 'FORBIDDEN') {
      p.push(`connect entry must stay NOT_CONNECTED ${c.id}`);
    }
    if (c.sensitive && !c.permissionGated) p.push(`sensitive not permission-gated ${c.id}`);
  });
  TAILSCALE_DEVICE_JOIN_FLOW.forEach((s, i) => {
    if (s.step !== i + 1 || s.actor !== 'DANIEL'
      || s.approval !== 'OWNER_EXPLICIT_REQUIRED'
      || s.state !== 'NOT_STARTED_WAITING_OWNER') p.push(`join step ${s.id}`);
  });
  if (evaluateJoinReadiness().state !== 'BLOCKED_WAITING_OWNER') {
    p.push('join must start blocked waiting owner');
  }
  if (evaluateJoinReadiness(TAILSCALE_DEVICE_JOIN_FLOW.map((s) => s.id)).state
    !== 'READY_FOR_OWNER_JOIN') p.push('full approval is ready-for-owner, never connected');
  for (const cap of GALAXY_A14_CAPABILITY_RECORD.capabilities) {
    if (cap.status !== 'NOT_CONNECTED') p.push(`galaxy capability connected claim ${cap.id}`);
  }
  if (GALAXY_A14_CAPABILITY_RECORD.device !== 'Galaxy A14 5G') p.push('galaxy device drift');
  for (const f of PERMISSION_GATED_FEATURES) {
    if (!f.sensitive || f.silentActivation !== 'FORBIDDEN'
      || f.activation !== 'OWNER_ONLY_EXPLICIT' || f.status !== 'NOT_CONNECTED'
      || canSilentlyActivateFeature(f.id) !== false) p.push(`permission gate ${f.id}`);
  }
  const h = HOME_INTERNET_RECORD;
  if (h.provider !== 'T-Mobile' || h.plan !== 'Amplified'
    || h.status !== 'NOT_CONNECTED' || /\d/.test(h.accountReference)) {
    p.push('home internet record drift or digits recorded');
  }
  return p;
}
