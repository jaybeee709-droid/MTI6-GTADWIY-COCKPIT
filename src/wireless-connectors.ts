/* MTI6 Wireless Connectors — every wireless technology, one honest
 * registry (owner Dec 26 2026: "make sure all the wireless
 * connectors are in").
 *
 * Truth rules:
 * - A browser PWA can only touch radios the browser exposes.
 *   Presence of an API is a SEAM, not a connection.
 * - Chooser/scan/GPS run only on Daniel's tap; selection is
 *   SELECTED_NOT_CONNECTED, never "connected".
 * - LoRa/Zigbee/Z-Wave/Thread/Matter/UWB/UHF-RFID/SDR have NO radio
 *   in the Galaxy A14 5G and NO web API: BRIDGE_REQUIRED through a
 *   hub, stick, or server. Never faked as direct.
 * - Satellite messaging + cellular detail + Wi-Fi scan/join are
 *   NATIVE_OR_CARRIER gated. effectiveType caps at "4g" even on 5G
 *   and is a quality estimate, never the real generation.
 * - GPS is one-shot owner-tap only; no watchPosition, no tracking.
 * - NFC write stays DISABLED in MTI6 even though Web NFC can.
 * - CAN_EXECUTE=false. No device control, no transmitting. */
import {
  detectWirelessCapabilities, readNetworkInformation,
  type NetworkSnapshot, type WirelessNavigatorLike,
} from './hooks-lane-b-wireless.ts';

export const WIRELESS_CONNECTORS_CAN_EXECUTE = false as const;

export type WirelessAccess =
  | 'LOCAL_READ'            // browser exposes a local read, no permission
  | 'OWNER_TAP_CHOOSER'     // browser chooser on Daniel's tap, selection only
  | 'OWNER_TAP_SCAN'        // scan starts on Daniel's tap
  | 'PERMISSION_ONE_SHOT'   // per-origin permission, one shot
  | 'BRIDGE_REQUIRED'       // hub/stick/server bridge; no direct radio
  | 'NATIVE_OR_CARRIER';    // native app / carrier plan only

export type WirelessState =
  | 'LOCAL_READY'                     // local read works in this browser
  | 'SEAM_READY_NOT_CONNECTED'        // API present, nothing selected/connected
  | 'UNSUPPORTED_IN_BROWSER'          // API absent here
  | 'BRIDGE_REQUIRED_NOT_CONNECTED'   // needs hub/stick/server, none wired
  | 'DEVICE_GATED'                    // native/carrier gate, not a web leg
  | 'UNMEASURED';                     // presence not probed on this device

export interface WirelessConnector {
  id: string;
  name: string;
  band: string;
  access: WirelessAccess;
  webApi: string;
  gate: string;          // what Daniel/the device must do
  bridge: string;        // bridge path when direct is impossible
  fallback: string;
  seam: string;          // existing code seam, or 'this registry'
  truth: string;         // honest limit, plain words
}

export const WIRELESS_CONNECTORS: WirelessConnector[] = [
  { id: 'wifi', name: 'Wi-Fi', band: '2.4/5 GHz 802.11',
    access: 'LOCAL_READ', webApi: 'navigator.connection (Network Information)',
    gate: 'None. No prompt, no tap.',
    bridge: 'Router/hub admin API for network detail (not wired).',
    fallback: 'navigator.onLine coarse online/offline.',
    seam: 'hooks-lane-b-wireless readNetworkInformation',
    truth: 'Browser shows connection type/quality estimate only. No SSID, no signal strength, no scan, no join/forget, no hotspot control — that is native-only.' },
  { id: 'bluetooth', name: 'Bluetooth BLE', band: '2.4 GHz BLE 5.2',
    access: 'OWNER_TAP_CHOOSER', webApi: 'Web Bluetooth requestDevice (GATT client)',
    gate: 'Daniel taps, browser chooser picks ONE device.',
    bridge: 'BLE is itself the bridge to Meshtastic nodes, RFID readers, sensors.',
    fallback: 'No silent scan exists; chooser again after reload.',
    seam: 'hooks-lane-b-wireless requestBluetoothDevice',
    truth: 'Selection only in MTI6 today: SELECTED_NOT_CONNECTED, GATT not connected, nothing read/written. No Classic audio profiles, no advertising, no background.' },
  { id: 'nfc', name: 'NFC', band: '13.56 MHz HF',
    access: 'OWNER_TAP_SCAN', webApi: 'Web NFC NDEFReader (Chrome/Android only)',
    gate: 'Daniel taps, NFC permission prompt, NFC on in Settings, page visible.',
    bridge: 'External reader via BLE/USB for non-NDEF tags.',
    fallback: 'QR code / manual entry.',
    seam: 'hooks-lane-b-wireless startNfcScan (read only)',
    truth: 'NDEF tags only. No payment cards, no badge emulation, no raw MIFARE. NFC write DISABLED in MTI6 by design.' },
  { id: 'cellular', name: 'Cellular 4G/5G', band: 'LTE / 5G sub-6',
    access: 'LOCAL_READ', webApi: 'navigator.connection type/effectiveType',
    gate: 'None for the estimate. Carrier detail needs carrier account/native.',
    bridge: 'Carrier account portal (T-Mobile check still owner-gated).',
    fallback: 'tel:/sms: links open the native app; MTI6 never sends.',
    seam: 'hooks-lane-b-wireless readNetworkInformation',
    truth: 'effectiveType caps at "4g" even on 5G — quality estimate, not generation. No carrier name, bars, tower, band, SIM, or usage in a browser.' },
  { id: 'satellite', name: 'Satellite messaging', band: 'LEO direct-to-cell',
    access: 'NATIVE_OR_CARRIER', webApi: 'None — no web API exists',
    gate: 'Carrier plan + native Messages app + sky view. T-Satellite lists Galaxy A14 5G eligible; verify in T-Life, plan may cost.',
    bridge: 'Carrier-whitelisted native apps only.',
    fallback: 'Cellular/Wi-Fi when in coverage; satellite data imagery stays dated stills.',
    seam: 'this registry (DEVICE_GATED)',
    truth: 'A PWA cannot send/receive satellite messages or force satellite data. Never claimed as an MTI6 connection.' },
  { id: 'lora', name: 'LoRa / LoRaWAN', band: '915 MHz US ISM',
    access: 'BRIDGE_REQUIRED', webApi: 'None — no LoRa radio in phone',
    gate: 'External node/gateway hardware first.',
    bridge: 'Meshtastic node via BLE/USB-serial, or gateway network server (ChirpStack/TTN) via HTTPS/MQTT.',
    fallback: 'Meshtastic hardware catalog leg already in wireless-live feeds.',
    seam: 'wireless-live meshtastic catalog; bridge not wired',
    truth: 'MTI6 talks to a node/gateway, never to LoRa air directly. No node paired = NOT_CONNECTED.' },
  { id: 'zigbee', name: 'Zigbee', band: '2.4 GHz 802.15.4',
    access: 'BRIDGE_REQUIRED', webApi: 'None — no 802.15.4 radio in phone',
    gate: 'Coordinator/hub in the home first.',
    bridge: 'Home Assistant (ZHA/Zigbee2MQTT) or vendor hub API via HTTP/WebSocket/MQTT.',
    fallback: 'Matter-over-Wi-Fi hub API where a hub exposes one.',
    seam: 'this registry (bridge not wired)',
    truth: 'PWA is a dashboard to the hub, never the radio. No hub = NOT_CONNECTED.' },
  { id: 'zwave', name: 'Z-Wave', band: '908 MHz US',
    access: 'BRIDGE_REQUIRED', webApi: 'None — no Z-Wave radio in phone',
    gate: 'Z-Wave controller/hub first.',
    bridge: 'Home Assistant Z-Wave JS / Homey hub API.',
    fallback: 'Zigbee/Matter hub leg for the same devices where dual-radio.',
    seam: 'this registry (bridge not wired)',
    truth: 'Hub API only. No hub = NOT_CONNECTED.' },
  { id: 'thread', name: 'Thread', band: '2.4 GHz 802.15.4 IPv6 mesh',
    access: 'BRIDGE_REQUIRED', webApi: 'None — no Thread radio in Galaxy A14',
    gate: 'Thread border router first (Nest Hub / HomePod / HA Connect).',
    bridge: 'Border-router/controller API (Home Assistant).',
    fallback: 'Matter-over-Wi-Fi devices through the same controller.',
    seam: 'this registry (bridge not wired)',
    truth: 'Devices are IP through the border router; a browser page cannot commission or join the mesh.' },
  { id: 'matter', name: 'Matter', band: 'App layer over Thread/Wi-Fi/Ethernet',
    access: 'BRIDGE_REQUIRED', webApi: 'No direct web API; commissioning is native + Play services',
    gate: 'Controller/hub (Google Home / Home Assistant) commissions; Daniel taps there.',
    bridge: 'Home Assistant Matter Server WebSocket / vendor cloud API.',
    fallback: 'Vendor app link-out.',
    seam: 'this registry (bridge not wired)',
    truth: 'MTI6 cannot commission, join a fabric, or hold fabric keys. Control only through a controller API, none wired.' },
  { id: 'uwb', name: 'UWB', band: '6–8 GHz precise ranging',
    access: 'BRIDGE_REQUIRED', webApi: 'None — no UWB chip in Galaxy A14, no web API anywhere',
    gate: 'UWB hardware (flagship phone / anchors) first.',
    bridge: 'External UWB anchors feeding MTI6 via BLE/USB/server.',
    fallback: 'BLE proximity / GPS accuracy radius, labelled coarse.',
    seam: 'this registry (bridge not wired)',
    truth: 'No precise ranging or digital keys from this phone/browser. Never simulated as measured.' },
  { id: 'rfid', name: 'RFID', band: 'HF 13.56 MHz via NFC; UHF 860–960 MHz external',
    access: 'OWNER_TAP_SCAN', webApi: 'Web NFC for HF NDEF tags only',
    gate: 'Daniel taps + NFC permission for HF tags.',
    bridge: 'UHF reader via BLE (Web Bluetooth), USB (WebUSB/Web Serial), or network API.',
    fallback: 'Barcode/QR scan.',
    seam: 'hooks-lane-b-wireless startNfcScan; UHF bridge not wired',
    truth: 'No UHF inventory, no long-range read, no raw tag protocols from the phone alone.' },
  { id: 'gps', name: 'GPS / GNSS', band: 'L1 satellite positioning',
    access: 'PERMISSION_ONE_SHOT', webApi: 'Geolocation getCurrentPosition (one-shot)',
    gate: 'Daniel taps + per-origin location permission; approximate-only possible.',
    bridge: 'External GNSS receiver via BLE/USB for raw/RTK (not wired).',
    fallback: 'Manual map pin; IP area labelled coarse.',
    seam: 'gps/ + OneMapGps one-shot; panel button here',
    truth: 'OS-fused fix with accuracy radius. No satellite list, no raw GNSS, no background tracking, no watchPosition by design.' },
  { id: 'radio', name: 'Radio / SDR', band: 'FM/AM/shortwave receive; SDR wideband',
    access: 'BRIDGE_REQUIRED', webApi: 'No tuner API; Galaxy A14 has no FM hardware',
    gate: 'RTL-SDR dongle + USB-C OTG (powered hub may be needed).',
    bridge: 'WebUSB to RTL-SDR, receive-only, demodulation in JS (driver not built).',
    fallback: 'Internet radio streams (Radio Browser/SomaFM legs in wireless-live).',
    seam: 'wireless-live radio feeds; SDR bridge not wired',
    truth: 'Internet radio is a stream, not RF reception. No transmitting, ever.' },
  { id: 'usb-serial-bridge', name: 'USB / Serial bridge', band: 'USB-C OTG wired bridge to wireless sticks',
    access: 'OWNER_TAP_CHOOSER', webApi: 'WebUSB + Web Serial (Chrome/Android)',
    gate: 'Daniel taps, chooser per device/port. Web Serial needs recent Chrome — verify on device.',
    bridge: 'This IS the bridge: Zigbee/Z-Wave/LoRa sticks, RFID readers, SDR, ESP32/Arduino.',
    fallback: 'BLE bridge where the stick supports it.',
    seam: 'hooks-lane-b-wireless requestUsbDevice/requestSerialPort',
    truth: 'Selection only in MTI6 today: picked device is not opened, no driver runs. No WebHID on Android.' },
];

export interface WirelessProbeRow {
  id: string;
  state: WirelessState;
  detail: string;
}

export interface WirelessProbe {
  rows: WirelessProbeRow[];
  network: NetworkSnapshot;
  counts: Record<WirelessState, number> & { total: number };
  probedAt: string;
}

/** Presence probe only. Calls NO permission/chooser/scan API. */
export function probeWirelessConnectors(
  nav?: WirelessNavigatorLike | null,
  nfcPresent?: boolean,
  now: () => Date = () => new Date(),
): WirelessProbe {
  const caps = detectWirelessCapabilities(nav,
    nfcPresent === undefined ? undefined : (nfcPresent ? (class {} as never) : null));
  const present = new Map(caps.map((c) => [c.id, c.present]));
  const network = readNetworkInformation(nav);
  const geoPresent = nav === undefined
    ? typeof (globalThis as { navigator?: { geolocation?: unknown } })
        .navigator?.geolocation === 'object'
    : typeof (nav as { geolocation?: unknown })?.geolocation === 'object';

  const stateFor = (c: WirelessConnector): WirelessProbeRow => {
    switch (c.id) {
      case 'wifi':
      case 'cellular': {
        const ok = present.get('wireless.network-information') === true;
        return { id: c.id, state: ok ? 'LOCAL_READY' : 'UNSUPPORTED_IN_BROWSER',
          detail: ok
            ? `Local read: online=${network.online ?? 'UNKNOWN'} type=${network.type ?? 'UNKNOWN'} effective=${network.effectiveType ?? 'UNKNOWN'} (estimate, caps at 4g).`
            : 'Network Information absent here; onLine only.' };
      }
      case 'bluetooth': {
        const ok = present.get('wireless.bluetooth') === true;
        return { id: c.id, state: ok ? 'SEAM_READY_NOT_CONNECTED' : 'UNSUPPORTED_IN_BROWSER',
          detail: ok ? 'Web Bluetooth present. Nothing selected or connected.' : 'No Web Bluetooth in this browser.' };
      }
      case 'nfc':
      case 'rfid': {
        const ok = present.get('wireless.nfc') === true;
        return { id: c.id, state: ok ? 'SEAM_READY_NOT_CONNECTED' : 'UNSUPPORTED_IN_BROWSER',
          detail: ok ? 'Web NFC present. No scan running.' : 'No Web NFC in this browser (Chrome/Android only).' };
      }
      case 'gps':
        return { id: c.id, state: geoPresent ? 'SEAM_READY_NOT_CONNECTED' : 'UNSUPPORTED_IN_BROWSER',
          detail: geoPresent ? 'Geolocation present. No fix taken; tap + permission for one shot.' : 'No Geolocation in this browser.' };
      case 'usb-serial-bridge': {
        const usb = present.get('wireless.usb') === true;
        const serial = present.get('wireless.serial') === true;
        return { id: c.id,
          state: usb || serial ? 'SEAM_READY_NOT_CONNECTED' : 'UNSUPPORTED_IN_BROWSER',
          detail: `WebUSB ${usb ? 'present' : 'absent'} · Web Serial ${serial ? 'present' : 'absent'}. Nothing selected or opened.` };
      }
      case 'satellite':
        return { id: c.id, state: 'DEVICE_GATED',
          detail: 'Native/carrier only. No web leg exists to connect.' };
      default:
        return { id: c.id, state: 'BRIDGE_REQUIRED_NOT_CONNECTED',
          detail: 'No radio/API in this phone+browser. Needs hub/stick/server bridge; none wired.' };
    }
  };

  const rows = WIRELESS_CONNECTORS.map(stateFor);
  const counts = {
    LOCAL_READY: 0, SEAM_READY_NOT_CONNECTED: 0, UNSUPPORTED_IN_BROWSER: 0,
    BRIDGE_REQUIRED_NOT_CONNECTED: 0, DEVICE_GATED: 0, UNMEASURED: 0,
    total: rows.length,
  } as WirelessProbe['counts'];
  for (const r of rows) counts[r.state] += 1;
  return { rows, network, counts, probedAt: now().toISOString() };
}

export const WIRELESS_PLAIN_STATE: Record<WirelessState, string> = {
  LOCAL_READY: 'LOCAL READ READY',
  SEAM_READY_NOT_CONNECTED: 'SEAM READY — NOT CONNECTED',
  UNSUPPORTED_IN_BROWSER: 'NOT IN THIS BROWSER',
  BRIDGE_REQUIRED_NOT_CONNECTED: 'NEEDS HUB/BRIDGE — NOT CONNECTED',
  DEVICE_GATED: 'PHONE/CARRIER GATE',
  UNMEASURED: 'UNMEASURED',
};
