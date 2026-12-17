/* MTI6 Wireless Free Expansion — free wireless seams catalogue.
 *
 * Daniel 2026-12-16: "Get all the wireless connection we need all
 * free ones for now." This module expands the wireless rows already
 * in universal-network-expansion (tiers) and free-signup-queue
 * (Tailscale signup + keyless device capabilities) into one seam
 * per free connection path, each with its owner activation step.
 *
 * Hard rules, every seam, no exceptions:
 *  - status NOT_CONNECTED, health UNMEASURED, verification
 *    UNVERIFIED, execution DISABLED. A phone being online, a radio
 *    existing, or an account existing is NOT an MTI6 connection.
 *  - activation OWNER_ONLY_EXPLICIT and silentActivation FORBIDDEN:
 *    STAR/bots never join a network, pair a device, scan, track
 *    location, open a hotspot, or start a tunnel silently. Daniel
 *    taps/approves each activation, per device, per session where
 *    the platform requires it.
 *  - costUsd 0: free plan / keyless device capability / open-source
 *    only. Never auto-upgrade, never add a card, paid tiers need
 *    Daniel's specific yes (money gate).
 *  - No SSID, Wi-Fi password, hotspot password, pairing code,
 *    WireGuard/Tailscale key, account number, or precise location
 *    is collected or recorded here. Secrets live in the OS/provider
 *    dashboard only, never in code, docs, or chat.
 *  - Hardware capability on Daniel's Galaxy A14 5G is UNVERIFIED
 *    unless already recorded; UNKNOWN is not assumed present.
 */

export type WirelessFreeCategory =
  | 'private-overlay'   // Tailscale/WireGuard/ZeroTier/Headscale/SSH
  | 'local-link'        // Wi-Fi/LAN/mDNS/Wi-Fi Direct/USB/offline sync
  | 'device-radio'      // GPS/Bluetooth/NFC/UWB/cellular/hotspot
  | 'iot-radio'         // Matter/Thread/Zigbee/Z-Wave/LoRa/satellite
  | 'free-tool';        // Syncthing/LocalSend/KDE Connect/scrcpy class

export interface WirelessFreeSeam {
  id: string;
  label: string;
  category: WirelessFreeCategory;
  /** Why this is free: free plan, keyless capability, open source. */
  freeBasis: string;
  costUsd: 0;
  status: 'NOT_CONNECTED';
  healthState: 'UNMEASURED';
  verificationState: 'UNVERIFIED';
  activation: 'OWNER_ONLY_EXPLICIT';
  silentActivation: 'FORBIDDEN';
  sensitive: boolean;
  /** Device the seam would run on; capability not assumed. */
  device: string;
  capabilityState: 'RECORDED' | 'UNVERIFIED';
  /** The exact owner step that would start activation later. */
  ownerStep: string;
  boundary: string;
  execution: 'DISABLED';
}

const GALAXY = 'Galaxy A14 5G';
const NEVER = 'Never silent: no auto-join, auto-pair, background scan, or background tracking by STAR/bots.';

type Row = [string, string, WirelessFreeCategory, string, boolean,
  string, WirelessFreeSeam['capabilityState'], string, string];
const S = (r: Row): WirelessFreeSeam => ({
  id: r[0], label: r[1], category: r[2], freeBasis: r[3], costUsd: 0,
  status: 'NOT_CONNECTED', healthState: 'UNMEASURED',
  verificationState: 'UNVERIFIED', activation: 'OWNER_ONLY_EXPLICIT',
  silentActivation: 'FORBIDDEN', sensitive: r[4], device: r[5],
  capabilityState: r[6], ownerStep: r[7], boundary: r[8],
  execution: 'DISABLED',
});

export const WIRELESS_FREE_SEAMS: WirelessFreeSeam[] = [
  /* --- Private overlay: Daniel's devices, nobody else's --- */
  S(['wireless.free.tailscale', 'Tailscale (personal free)', 'private-overlay',
    'Personal free plan, no card; signup queued in free-signup-queue under jaybeee709@gmail.com.',
    true, `${GALAXY} + each joined device`, 'UNVERIFIED',
    'Daniel approves account signup, then approves each device join one by one.',
    `First private-network priority. ${NEVER} Auth keys never in chat/code; device list is Daniel's only.`]),
  S(['wireless.free.wireguard', 'WireGuard', 'private-overlay',
    'Open-source protocol, keyless; runs on devices Daniel owns.',
    true, 'Each joined device', 'UNVERIFIED',
    'Daniel generates/approves keys on-device per peer.',
    `Tailscale alternative, not both by default. Private keys owner-generated, never collected here. ${NEVER}`]),
  S(['wireless.free.headscale', 'Headscale (self-hosted Tailscale control)', 'private-overlay',
    'Open-source, free to self-host once a host exists.',
    true, 'Future laptop/PC host (none reachable today)', 'UNVERIFIED',
    'Daniel rules on hosting first; no VPS purchase authorized.',
    `Deferred with device-terminal access until better devices. ${NEVER}`]),
  S(['wireless.free.zerotier', 'ZeroTier (free tier)', 'private-overlay',
    'Free tier for personal networks, no card.',
    true, `${GALAXY} + each joined device`, 'UNVERIFIED',
    'Daniel approves signup and each network join; pick ONE overlay as primary.',
    `Alternative only; running several overlays at once needs Daniel's ruling. ${NEVER}`]),
  S(['wireless.free.ssh', 'SSH / authenticated remote admin', 'private-overlay',
    'Open-source, keyless; rides the overlay once one exists.',
    true, 'Future laptop/PC host', 'UNVERIFIED',
    'Daniel enables per host and approves each key.',
    `Device-terminal access deferred until better devices; no host reachable today. ${NEVER}`]),
  S(['wireless.free.cloudflare-tunnel', 'Cloudflare Tunnel / WARP (free)', 'private-overlay',
    'Free plan candidate; account state UNVERIFIED here.',
    true, 'Future host / Galaxy client', 'UNVERIFIED',
    'Daniel rules before any tunnel exposes a local service.',
    `Nothing is exposed publicly by default; tunnel config is owner-only. ${NEVER}`]),

  /* --- Local link: home network paths --- */
  S(['wireless.free.wifi', 'Wi-Fi (home)', 'local-link',
    'Device capability, keyless; uses Daniel\'s existing home internet.',
    false, GALAXY, 'RECORDED',
    'Daniel joins the network on the handset himself.',
    `Phone online does not make an MTI6 seam connected. SSID/password never collected. ${NEVER}`]),
  S(['wireless.free.ethernet-lan', 'Ethernet / home LAN', 'local-link',
    'Wired path on existing home network, keyless.',
    false, 'Future laptop/built PC (no purchase authorized)', 'UNVERIFIED',
    'Daniel plugs in / approves the device on his LAN.',
    `LAN presence is not MTI6 access. ${NEVER}`]),
  S(['wireless.free.mdns', 'mDNS / LAN discovery', 'local-link',
    'Keyless local discovery protocol on Daniel\'s own network.',
    true, 'Same Wi-Fi network as Galaxy', 'UNVERIFIED',
    'Daniel starts a discovery scan explicitly, per scan.',
    `No scan has been run. Scanning a network is sensitive even at home. ${NEVER}`]),
  S(['wireless.free.ssdp-upnp', 'SSDP / UPnP discovery (observe only)', 'local-link',
    'Keyless local discovery; observe-only seam.',
    true, 'Same Wi-Fi network as Galaxy', 'UNVERIFIED',
    'Daniel starts discovery explicitly; port-mapping changes are never made.',
    `Observe only: no router settings changed, no ports opened. ${NEVER}`]),
  S(['wireless.free.wifi-direct', 'Wi-Fi Direct / Quick Share', 'local-link',
    'Device capability, keyless, peer-to-peer.',
    true, 'Two capable devices', 'UNVERIFIED',
    'Receiver accepts each session on-device.',
    `Needs Bluetooth + location permission for Quick Share; grant per use. ${NEVER}`]),
  S(['wireless.free.usb-tether', 'USB link / tethering', 'local-link',
    'Device capability, keyless, cable link.',
    true, `${GALAXY} / future laptop`, 'UNVERIFIED',
    'Daniel plugs in and enables tethering on the handset.',
    `No MTI6 session started over USB. ${NEVER}`]),
  S(['wireless.free.offline-sync', 'Offline LAN / local-first sync', 'local-link',
    'Local-first design, keyless; syncs when a route returns.',
    false, 'Local devices', 'UNVERIFIED',
    'Daniel approves which devices sync.',
    `Conflicts never silently overwritten. ${NEVER}`]),

  /* --- Device radios on the Galaxy --- */
  S(['wireless.free.gps', 'GPS / GNSS location', 'device-radio',
    'Device capability, keyless.',
    true, GALAXY, 'UNVERIFIED',
    'Daniel grants location permission for a defined use, per use.',
    `Position UNKNOWN (null) until granted; never tracked in background. ${NEVER}`]),
  S(['wireless.free.bluetooth', 'Bluetooth / BLE', 'device-radio',
    'Device capability, keyless.',
    true, `${GALAXY} + accessory`, 'UNVERIFIED',
    'Daniel pairs each accessory on-device, one by one.',
    `No silent scanning or pairing; nearby-device lists are sensitive. ${NEVER}`]),
  S(['wireless.free.nfc', 'NFC', 'device-radio',
    'Device capability if present, keyless.',
    true, `${GALAXY} (hardware UNVERIFIED)`, 'UNVERIFIED',
    'Confirm hardware first; Daniel enables NFC on-device.',
    `Wallet/card setup is Daniel alone; no payment credential touches MTI6. ${NEVER}`]),
  S(['wireless.free.uwb', 'UWB (ultra-wideband)', 'device-radio',
    'Device capability if present, keyless.',
    true, `${GALAXY} (hardware UNVERIFIED)`, 'UNVERIFIED',
    'Confirm hardware first; Daniel enables per use.',
    `Precise ranging is location-sensitive. ${NEVER}`]),
  S(['wireless.free.cellular', 'Cellular 4G/5G/LTE data', 'device-radio',
    'Existing carrier plan on the Galaxy; no new signup.',
    false, `${GALAXY}, carrier plan`, 'RECORDED',
    'Daniel controls mobile data on the handset.',
    `Fallback path; heavy traffic costs carrier data, quota-aware routing applies. Plan details UNVERIFIED here. ${NEVER}`]),
  S(['wireless.free.hotspot', 'Mobile hotspot', 'device-radio',
    'Device capability; plan tethering entitlement UNVERIFIED.',
    true, GALAXY, 'UNVERIFIED',
    'Daniel enables hotspot on the handset, per session, when a second device exists.',
    `Hotspot password never collected. ${NEVER}`]),

  /* --- IoT / long-range radios: hardware-gated, later --- */
  S(['wireless.free.matter-thread', 'Matter / Thread', 'iot-radio',
    'Open standard; free once compatible hardware exists.',
    true, 'Compatible hub/devices (none recorded)', 'UNVERIFIED',
    'Daniel rules on hardware; no purchase authorized.',
    `Smart-home tier, later. ${NEVER}`]),
  S(['wireless.free.zigbee-zwave', 'Zigbee / Z-Wave', 'iot-radio',
    'Free to use with a hub Daniel owns.',
    true, 'Compatible hub/devices (none recorded)', 'UNVERIFIED',
    'Daniel rules on hardware; no purchase authorized.',
    `IoT tier, hardware-gated. ${NEVER}`]),
  S(['wireless.free.lora', 'LoRa / LoRaWAN', 'iot-radio',
    'Free spectrum; gateway hardware required.',
    true, 'Compatible radio/gateway (none recorded)', 'UNVERIFIED',
    'Daniel rules on hardware and regional rules first.',
    `Long-range IoT, later. ${NEVER}`]),
  S(['wireless.free.satellite', 'Satellite location/comms', 'iot-radio',
    'Only if handset + service support it free; UNVERIFIED.',
    true, 'Supported device/service (UNVERIFIED)', 'UNVERIFIED',
    'Verify support first; Daniel enables per use.',
    `Never assumed available. ${NEVER}`]),

  /* --- Free tools that ride the links above --- */
  S(['wireless.free.syncthing', 'Syncthing (device sync)', 'free-tool',
    'Open-source, free, peer-to-peer over LAN/overlay.',
    true, `${GALAXY} + future laptop/PC`, 'UNVERIFIED',
    'Daniel approves each device pairing and each shared folder.',
    `File sync is sensitive: folder list is Daniel's call. ${NEVER}`]),
  S(['wireless.free.localsend', 'LocalSend (LAN file transfer)', 'free-tool',
    'Open-source, free, local network only.',
    true, `${GALAXY} + receiving device`, 'UNVERIFIED',
    'Receiver accepts each transfer.',
    `No cloud relay. ${NEVER}`]),
  S(['wireless.free.kde-connect', 'KDE Connect / phone-PC bridge', 'free-tool',
    'Open-source, free, LAN pairing.',
    true, `${GALAXY} + future laptop/PC`, 'UNVERIFIED',
    'Daniel pairs devices explicitly; notification/clipboard access per permission.',
    `Notification and clipboard access are sensitive, grant narrowly. ${NEVER}`]),
  S(['wireless.free.scrcpy', 'scrcpy (screen mirror/control)', 'free-tool',
    'Open-source, free, USB or Wi-Fi adb.',
    true, `${GALAXY} + future laptop/PC`, 'UNVERIFIED',
    'Daniel enables debugging and approves each session.',
    `Screen control is owner-only, session by session. ${NEVER}`]),
];

export const WIRELESS_FREE_COUNT = WIRELESS_FREE_SEAMS.length;

/* Home internet record — names/states only. The account is referred
 * to by its ending only, and even those digits are NOT recorded in
 * code or docs; Daniel reads them from his own bill/app. No SSID,
 * gateway password, or account number anywhere in MTI6. The service
 * existing does not make any MTI6 seam CONNECTED: gateway state,
 * speed, and LAN layout are UNMEASURED/UNVERIFIED here. The separate
 * account-scoped T-Mobile seam (acct.tmobile.jonesside21, welcome/
 * order 2026-12-07) is a different account scope and is not merged
 * into this record. */
export const HOME_INTERNET_RECORD = {
  id: 'wireless.home-internet.tmobile',
  provider: 'T-Mobile',
  service: 'Home Internet',
  plan: 'Amplified',
  accountReference: 'account ending only — digits not recorded in code/docs',
  status: 'NOT_CONNECTED',
  healthState: 'UNMEASURED',
  verificationState: 'UNVERIFIED',
  activation: 'OWNER_ONLY_EXPLICIT',
  silentActivation: 'FORBIDDEN',
  sensitive: true,
  gatewayState: 'UNVERIFIED',
  boundary:
    'Record only: no gateway login, no SSID/password collection, no plan change, ' +
    'no billing action. Any router/gateway change is Daniel\'s explicit step. ' +
    'Wi-Fi/LAN seams above stay NOT_CONNECTED until Daniel activates and a ' +
    'measured test proves them.',
  execution: 'DISABLED',
} as const;

/** Silent activation is impossible by construction. */
export function canSilentlyActivate(_id: string): false {
  return false;
}

/** Owner activation checklist for one seam; null for unknown id.
 *  A checklist is not activation — every step is Daniel's tap. */
export function activationChecklist(id: string): string[] | null {
  const seam = WIRELESS_FREE_SEAMS.find((s) => s.id === id);
  if (!seam) return null;
  return [
    `Daniel rules: activate ${seam.label} (owner-explicit, sensitive=${seam.sensitive}).`,
    seam.ownerStep,
    'Verify on the device itself; record measured result with date.',
    'Only then may status leave NOT_CONNECTED, in a reviewed change.',
  ];
}

export function wirelessFreeByCategory(
  seams: WirelessFreeSeam[] = WIRELESS_FREE_SEAMS,
): Record<WirelessFreeCategory, number> {
  const out: Record<WirelessFreeCategory, number> = {
    'private-overlay': 0, 'local-link': 0, 'device-radio': 0,
    'iot-radio': 0, 'free-tool': 0,
  };
  for (const s of seams) out[s.category] += 1;
  return out;
}

export function wirelessFreeProblems(
  seams: WirelessFreeSeam[] = WIRELESS_FREE_SEAMS,
): string[] {
  const p: string[] = [];
  const ids = new Set<string>();
  for (const s of seams) {
    if (ids.has(s.id)) p.push(`dup id ${s.id}`); ids.add(s.id);
    if (!s.id.startsWith('wireless.free.')) p.push(`id shape ${s.id}`);
    if (s.status !== 'NOT_CONNECTED') p.push(`status ${s.id}`);
    if (s.healthState !== 'UNMEASURED') p.push(`health ${s.id}`);
    if (s.verificationState !== 'UNVERIFIED') p.push(`verification ${s.id}`);
    if (s.execution !== 'DISABLED') p.push(`execution ${s.id}`);
    if (s.activation !== 'OWNER_ONLY_EXPLICIT') p.push(`activation ${s.id}`);
    if (s.silentActivation !== 'FORBIDDEN') p.push(`silent ${s.id}`);
    if (s.costUsd !== 0) p.push(`not free ${s.id}`);
    if (!s.freeBasis || !s.ownerStep || !s.boundary) p.push(`incomplete ${s.id}`);
    if (/deepseek/i.test(s.id + s.label)) p.push('deepseek excluded');
  }
  const h = HOME_INTERNET_RECORD;
  if (h.status !== 'NOT_CONNECTED' || h.silentActivation !== 'FORBIDDEN'
    || h.activation !== 'OWNER_ONLY_EXPLICIT' || h.execution !== 'DISABLED') {
    p.push('home internet record must stay NOT_CONNECTED/owner-explicit');
  }
  if (/\d{4,}/.test(h.accountReference)) {
    p.push('home internet account digits must not be recorded');
  }
  return p;
}
