/* Wireless device seams + RPC federation live-prep seams
 * (Daniel go-ahead, live-prep lane from 3206abf).
 *
 * Source inventory: WIRELESS-SERVICES-INVENTORY (2026-12-08) —
 * inventory now, connect after the build, each connection still
 * needs Daniel's go-ahead at that time. This module is the code
 * seam for that inventory: every device wireless service is
 * NOT_CONNECTED, honestly. The phone being online does NOT make
 * an MTI6 seam connected: no radio state was read, paired,
 * enabled, or configured here, no credential was collected, and
 * signal/throughput are UNKNOWN (null), never zero.
 *
 * RPC federation seams group the existing single-home registries
 * (rpc-federation.ts + RPC_ADDITIONS in wireless-rpc.ts) by chain
 * for live prep. This module makes NO network call and holds NO
 * key: a seam is NOT_CONNECTED until a measured probe is handed
 * to deriveRpcSeamState(). Historical probe records stay labelled
 * as records, never as current liveness. Reads only — signing,
 * broadcasting, and send methods are forbidden in this layer;
 * CAN_EXECUTE stays false elsewhere and untouched. */
import { RPC_FEDERATION } from './rpc-federation';
import { RPC_ADDITIONS } from './wireless-rpc';

/* ---- Device wireless seams ---- */

export type DeviceWirelessId =
  | 'wifi' | 'cellular' | 'hotspot' | 'bluetooth' | 'nfc'
  | 'tailscale' | 'gps' | 'wifi-direct' | 'local-discovery';

export interface DeviceWirelessSeam {
  id: DeviceWirelessId;
  label: string;
  /** Radio/overlay/positioning — Tailscale & GPS are not radios. */
  kind: 'radio' | 'overlay' | 'positioning' | 'discovery';
  /** Live-prep truth: nothing here is connected by MTI6. */
  state: 'NOT_CONNECTED';
  /** What the inventory recorded about the Galaxy A14 5G. */
  capability: 'RECORDED_CAPABLE' | 'UNKNOWN_ON_HANDSET' | 'SOFTWARE_OVERLAY';
  /** Unmeasured radio metrics stay UNKNOWN — null, never 0. */
  signalDbm: null;
  throughputMbps: null;
  /** This module never touches the network or a device setting. */
  networkCall: false;
  /** Passwords/keys are Daniel's, entered on-device only. */
  credential: 'OWNER_ONLY_NEVER_COLLECTED' | 'NONE';
  enables: string;
  /** The exact future owner step; not done, not authorized here. */
  ownerStep: string;
  risk: string;
}

const W = (
  id: DeviceWirelessId, label: string, kind: DeviceWirelessSeam['kind'],
  capability: DeviceWirelessSeam['capability'],
  credential: DeviceWirelessSeam['credential'],
  enables: string, ownerStep: string, risk: string,
): DeviceWirelessSeam => ({
  id, label, kind, state: 'NOT_CONNECTED', capability,
  signalDbm: null, throughputMbps: null, networkCall: false,
  credential, enables, ownerStep, risk,
});

export const DEVICE_WIRELESS_SEAMS: DeviceWirelessSeam[] = [
  W('wifi', 'Wi-Fi', 'radio', 'RECORDED_CAPABLE', 'OWNER_ONLY_NEVER_COLLECTED',
    'Phone as live cockpit on home/work Wi-Fi; transport for local services.',
    'Daniel joins the network in phone Settings and enters the password on the handset.',
    'Whether the phone is on any Wi-Fi now is UNKNOWN to MTI6; SSID/password never collected.'),
  W('cellular', 'Cellular 5G / LTE', 'radio', 'RECORDED_CAPABLE', 'OWNER_ONLY_NEVER_COLLECTED',
    'Command-surface connectivity away from Wi-Fi; fallback data path.',
    'Carrier plan + SIM are Daniel\'s account; no MTI6 setup step exists.',
    'Phone online implies a data path, not an MTI6-verified carrier state; heavy traffic costs carrier data.'),
  W('hotspot', 'Mobile hotspot / tethering', 'radio', 'RECORDED_CAPABLE', 'OWNER_ONLY_NEVER_COLLECTED',
    'Stopgap internet for a future laptop when no Wi-Fi exists.',
    'Daniel enables hotspot + password on the phone; carrier plan must allow tethering (unverified).',
    'NOT ENABLED. Only relevant once a laptop exists; plan restrictions UNKNOWN.'),
  W('bluetooth', 'Bluetooth 5.2', 'radio', 'RECORDED_CAPABLE', 'NONE',
    'Headset/mic for voice, future keyboard; BLE presence only if a use is defined.',
    'Daniel pairs each accessory in phone Settings and confirms on the handset.',
    'NOT PAIRED; no pairing list was read. No BLE use is defined yet.'),
  W('nfc', 'NFC', 'radio', 'UNKNOWN_ON_HANDSET', 'OWNER_ONLY_NEVER_COLLECTED',
    'Optional conveniences only: tap-to-pay (Daniel\'s wallet), tags opening the cockpit, tap-to-pair.',
    'Confirm NFC exists on Daniel\'s actual handset first; wallet/card setup is Daniel\'s alone.',
    'Market/region dependent on the A14 5G — presence UNKNOWN until checked on-device. No MTI6 feature depends on NFC.'),
  W('tailscale', 'Tailscale tailnet', 'overlay', 'SOFTWARE_OVERLAY', 'OWNER_ONLY_NEVER_COLLECTED',
    'Private encrypted VM ↔ phone/laptop/PC path; home services without public exposure.',
    'Daniel installs Tailscale per device and approves this VM\'s join in his admin console.',
    'NOT CONNECTED (read-only status check 2026-12-08). Rides Wi-Fi/cellular; not a radio. Device-terminal access stays deferred.'),
  W('gps', 'GPS / location', 'positioning', 'RECORDED_CAPABLE', 'NONE',
    'Location-aware features if defined (e.g. nearby transit); computed on-device.',
    'Daniel grants location permission to the relevant app on the phone.',
    'NOT ENABLED by MTI6; no location was read. Position is UNKNOWN (null), never a default coordinate.'),
  W('wifi-direct', 'Wi-Fi Direct', 'radio', 'RECORDED_CAPABLE', 'NONE',
    'Direct phone ↔ laptop file/screen sharing without a router.',
    'Daniel initiates on both devices and accepts the connection prompt.',
    'NOT CONNECTED; no session was started. Needs a second capable device.'),
  W('local-discovery', 'Local discovery (mDNS/SSDP/Quick Share)', 'discovery', 'RECORDED_CAPABLE', 'NONE',
    'Find laptop/PC/home host on the same network; quick nearby file moves.',
    'Same Wi-Fi network; Quick Share needs Bluetooth + location permission and receiver acceptance.',
    'NOT USED; no discovery scan was run. Meaningful only once a second device exists.'),
];

export interface DeviceWirelessEvidence {
  /** Daniel authorized this specific connection. */
  ownerAuthorized: boolean;
  /** ISO time of a real measured read — a claim without it is refused. */
  measuredAt: string | null;
  source: string | null;
}

export interface DeviceWirelessRow {
  id: DeviceWirelessId;
  state: 'NOT_CONNECTED' | 'MEASURED_CONNECTED';
  signalDbm: number | null;
  detail: string;
}

/** A seam flips only on owner-authorized, timestamped, sourced
 *  measured evidence handed in. Anything less stays NOT_CONNECTED
 *  with signal UNKNOWN (null) — never assumed, never zero. */
export function deriveDeviceWirelessState(
  seam: DeviceWirelessSeam,
  evidence?: DeviceWirelessEvidence | null,
  measuredSignalDbm?: number | null,
): DeviceWirelessRow {
  if (!evidence?.ownerAuthorized || !evidence.measuredAt || !evidence.source) {
    return { id: seam.id, state: 'NOT_CONNECTED', signalDbm: null,
      detail: `${seam.label}: NOT_CONNECTED — ${seam.ownerStep}` };
  }
  const signal = measuredSignalDbm != null && Number.isFinite(measuredSignalDbm)
    ? measuredSignalDbm : null;
  return { id: seam.id, state: 'MEASURED_CONNECTED', signalDbm: signal,
    detail: `${seam.label}: measured connected at ${evidence.measuredAt} via ${evidence.source}; signal ${signal === null ? 'UNKNOWN' : `${signal} dBm`}.` };
}

/* ---- RPC federation live-prep seams ---- */

export interface RpcFederationSeam {
  id: string;
  chain: string;
  chainId: number | null;
  /** Endpoint ids in rpc-federation.ts / RPC_ADDITIONS — resolved
   *  by rpcSeamViolations(), never copied URLs with keys. */
  endpointIds: string[];
  /** Keyed leg named only (Alchemy/Helius); value never here. */
  keyedLeg: string | null;
  keyValue: null;
  /** No probe ran in this read: NOT_CONNECTED, honestly. */
  state: 'NOT_CONNECTED';
  networkCall: false;
  readOnlyMethods: string[];
  forbiddenMethods: string[];
  note: string;
}

const EVM_READ = ['eth_chainId', 'eth_blockNumber', 'eth_gasPrice', 'eth_call (read)'];
const FORBIDDEN = ['eth_sendRawTransaction', 'eth_sendTransaction', 'personal_sign', 'eth_sign', 'wallet_switchEthereumChain (execution path)'];

const R = (
  id: string, chain: string, chainId: number | null,
  endpointIds: string[], keyedLeg: string | null,
  readOnlyMethods: string[], note: string,
): RpcFederationSeam => ({
  id, chain, chainId, endpointIds, keyedLeg, keyValue: null,
  state: 'NOT_CONNECTED', networkCall: false,
  readOnlyMethods, forbiddenMethods: FORBIDDEN, note,
});

export const RPC_FEDERATION_SEAMS: RpcFederationSeam[] = [
  R('seam-ethereum', 'Ethereum', 1,
    ['ethereum-publicnode', 'ethereum-drpc', 'ethereum-1rpc'], 'alchemy-keyed', EVM_READ,
    'Core leg. 1RPC rate-limited on 2026-12-15 probe — recorded, not a live fallback.'),
  R('seam-base', 'Base', 8453,
    ['base-official', 'base-drpc', 'base-publicnode'], 'alchemy-keyed', EVM_READ,
    'Core leg: official primary, dRPC + PublicNode fallbacks (historical probes, not current liveness).'),
  R('seam-solana', 'Solana', null,
    ['solana-official', 'solana-publicnode'], 'helius-keyed',
    ['getHealth', 'getSlot', 'getAccountInfo (read)'],
    'Keyless public legs are rate-limited fallbacks behind the keyed Helius leg (server env only).'),
  R('seam-polygon', 'Polygon PoS', 137,
    ['polygon-publicnode', 'polygon-drpc'], null, EVM_READ,
    'polygon-rpc.com answered 401 keyless on probe day — not wired.'),
  R('seam-arbitrum', 'Arbitrum One', 42161, ['arbitrum-official'], null, EVM_READ, 'Tier 1 core, single recorded leg — fallback gap named, not hidden.'),
  R('seam-optimism', 'Optimism', 10, ['optimism-official'], null, EVM_READ, 'Tier 1 core, single recorded leg — fallback gap named, not hidden.'),
  R('seam-bnb', 'BNB Chain', 56, ['bnb-official', 'bnb-publicnode'], null, EVM_READ, 'Tier 1 core with fallback.'),
  R('seam-avalanche', 'Avalanche C-Chain', 43114, ['avalanche-official', 'avalanche-publicnode'], null, EVM_READ, 'Tier 1 core with fallback.'),
  R('seam-bitcoin', 'Bitcoin', null, ['bitcoin-esplora', 'bitcoin-mempool'], null,
    ['esplora tip-height GET', 'mempool.space REST (observation)'],
    'REST indexers, not Bitcoin Core RPC. Observation only, never broadcast.'),
  R('seam-near', 'NEAR', null, ['near-official'], null, ['status (JSON-RPC read)'],
    'Height from sync_info when present, else UNKNOWN.'),
  R('seam-polkadot', 'Polkadot', null, ['polkadot-official'], null, ['system_chain (JSON-RPC read)'],
    'system_chain carries no height: blockHeight stays UNKNOWN (null), never zero.'),
  R('seam-self-hosted', 'Daniel VPS nodes', null, ['vps-self-hosted'], null, [],
    'PLANNED_NOT_CONNECTED — no server/node exists; renting a VPS needs Daniel\'s go-ahead.'),
];

export interface RpcSeamProbe {
  ok: boolean;
  chainIdSeen?: number | null;
  latencyMs?: number | null;
  blockHeight?: number | null;
  error?: string;
}

export interface RpcSeamRow {
  id: string;
  state: 'NOT_CONNECTED' | 'LIVE_MEASURED' | 'UNREACHABLE' | 'CHAIN_MISMATCH';
  latencyMs: number | null;
  blockHeight: number | null;
  detail: string;
}

/** Seam state only from a measured probe handed in (the gateway
 *  rpc.federation action is the future caller). No probe =
 *  NOT_CONNECTED with nulls; a failed probe is UNREACHABLE /
 *  UNKNOWN, never zero; wrong chainId is CHAIN_MISMATCH. */
export function deriveRpcSeamState(seam: RpcFederationSeam, probe?: RpcSeamProbe | null): RpcSeamRow {
  const base = { id: seam.id };
  if (!probe) return { ...base, state: 'NOT_CONNECTED', latencyMs: null, blockHeight: null,
    detail: `${seam.chain}: NOT_CONNECTED in this read — no probe ran, latency/height UNKNOWN, never zero.` };
  if (!probe.ok) return { ...base, state: 'UNREACHABLE', latencyMs: probe.latencyMs ?? null, blockHeight: null,
    detail: `${seam.chain}: probe failed (${probe.error ?? 'no answer'}) — UNKNOWN, never zero.` };
  if (seam.chainId !== null && probe.chainIdSeen != null && probe.chainIdSeen !== seam.chainId) {
    return { ...base, state: 'CHAIN_MISMATCH', latencyMs: probe.latencyMs ?? null, blockHeight: probe.blockHeight ?? null,
      detail: `${seam.chain}: answered chainId ${probe.chainIdSeen}, expected ${seam.chainId} — do not trust reads.` };
  }
  return { ...base, state: 'LIVE_MEASURED', latencyMs: probe.latencyMs ?? null, blockHeight: probe.blockHeight ?? null,
    detail: `${seam.chain}: measured this read (read-only probe). A probe is a moment, not a promise.` };
}

export function wirelessDeviceRpcSummary() {
  return {
    deviceSeams: DEVICE_WIRELESS_SEAMS.length,
    deviceNotConnected: DEVICE_WIRELESS_SEAMS.filter((s) => s.state === 'NOT_CONNECTED').length,
    rpcSeams: RPC_FEDERATION_SEAMS.length,
    rpcNotConnected: RPC_FEDERATION_SEAMS.filter((s) => s.state === 'NOT_CONNECTED').length,
    rpcEndpointRefs: RPC_FEDERATION_SEAMS.reduce((n, s) => n + s.endpointIds.length, 0),
    keyedLegsNamed: RPC_FEDERATION_SEAMS.filter((s) => s.keyedLeg !== null).length,
    networkCalls: 0,
    keysHeld: 0,
  };
}

export function wirelessDeviceRpcViolations(): string[] {
  const bad: string[] = [];
  const ids = new Set<string>();
  for (const s of DEVICE_WIRELESS_SEAMS) {
    if (ids.has(s.id)) bad.push(`dup-${s.id}`); ids.add(s.id);
    if (s.state !== 'NOT_CONNECTED') bad.push(`device-not-honest-${s.id}`);
    if (s.networkCall !== false) bad.push(`device-network-${s.id}`);
    if (s.signalDbm !== null || s.throughputMbps !== null) bad.push(`device-invented-metric-${s.id}`);
    if (!s.ownerStep || !s.risk) bad.push(`device-unlabelled-${s.id}`);
  }
  const known = new Set<string>([
    ...RPC_FEDERATION.map((e) => e.id),
    ...RPC_ADDITIONS.map((r) => r.id),
  ]);
  for (const s of RPC_FEDERATION_SEAMS) {
    if (ids.has(s.id)) bad.push(`dup-${s.id}`); ids.add(s.id);
    if (s.state !== 'NOT_CONNECTED') bad.push(`rpc-not-honest-${s.id}`);
    if (s.networkCall !== false) bad.push(`rpc-network-${s.id}`);
    if (s.keyValue !== null) bad.push(`rpc-key-held-${s.id}`);
    if (s.endpointIds.length === 0) bad.push(`rpc-no-endpoints-${s.id}`);
    for (const ref of s.endpointIds) if (!known.has(ref)) bad.push(`rpc-dangling-${s.id}-${ref}`);
    if (s.keyedLeg !== null && !known.has(s.keyedLeg)) bad.push(`rpc-dangling-keyed-${s.id}`);
    if (!s.forbiddenMethods.some((m) => m.includes('sendRawTransaction'))) bad.push(`rpc-send-not-forbidden-${s.id}`);
    if (s.readOnlyMethods.some((m) => /send|sign/i.test(m))) bad.push(`rpc-write-in-readonly-${s.id}`);
  }
  return bad;
}

/** STAR line — seams only; live counts only from handed probes. */
export function wirelessDeviceRpcStarLine(): string {
  const s = wirelessDeviceRpcSummary();
  return `Wireless/RPC live-prep seams: ${s.deviceSeams} device wireless seams (Wi-Fi, cellular, hotspot, Bluetooth, NFC, Tailscale, GPS, Wi-Fi Direct, discovery) all NOT_CONNECTED — nothing paired, enabled, or credential-collected; ${s.rpcSeams} RPC federation seams (Ethereum, Base, Solana + core chains) NOT_CONNECTED in this read, ${s.rpcEndpointRefs} recorded endpoint refs, ${s.keyedLegsNamed} keyed legs named with no key held, read-only methods only, no signing or broadcast.`;
}
