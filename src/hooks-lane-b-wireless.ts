/* MTI6 Hooks Lane B — wireless capability hooks (2026-12-23).
 * Web Bluetooth / NFC (NDEFReader) / WebUSB / WebSerial capability
 * + owner-tap choosers, and NetworkInformation reads.
 * Audit rows: wireless.bluetooth-nfc-usb (was MISSING),
 * wireless.online-state (was PARTIAL: onLine only).
 *
 * Honesty: detection calls NO permission API. Choosers run only
 * behind { ownerTap: true } and stop at selection — this lane
 * never connects GATT, never opens USB/Serial, never writes NFC.
 * Selected is SELECTED_NOT_CONNECTED, never "connected".
 * NetworkInformation is a LOCAL read; unknown fields stay null
 * (UNKNOWN is not 0). No Wi-Fi scan exists in browsers — not faked.
 * Erasable TS only. */
import {
  chooserErrorState, defaultNavigator, errName, hasOwnerTap, result,
  OWNER_TAP_NOTE,
  type Capability, type HookResult, type OwnerTap,
} from './hooks-lane-b-core.ts';

/* ---- structural browser surfaces (injectable for tests) ---- */
export interface BluetoothDeviceLike {
  name?: string | null;
  gatt?: { connected?: boolean } | null;
}
export interface BluetoothLike {
  requestDevice: (options: unknown) => Promise<BluetoothDeviceLike>;
  getAvailability?: () => Promise<boolean>;
}
export interface NfcReaderLike {
  scan: (options?: unknown) => Promise<void>;
  addEventListener?: (type: string, cb: (ev: unknown) => void) => void;
}
export type NfcReaderCtor = new () => NfcReaderLike;
export interface UsbDeviceLike {
  vendorId?: number; productId?: number;
  manufacturerName?: string | null; productName?: string | null;
}
export interface UsbLike {
  requestDevice: (options: unknown) => Promise<UsbDeviceLike>;
}
export interface SerialPortLike {
  getInfo?: () => { usbVendorId?: number; usbProductId?: number };
}
export interface SerialLike {
  requestPort: (options?: unknown) => Promise<SerialPortLike>;
}
export interface NetworkInformationLike {
  effectiveType?: string; type?: string;
  downlink?: number; rtt?: number; saveData?: boolean;
  addEventListener?: (type: string, cb: () => void) => void;
  removeEventListener?: (type: string, cb: () => void) => void;
}
export interface WirelessNavigatorLike {
  bluetooth?: BluetoothLike;
  usb?: UsbLike;
  serial?: SerialLike;
  connection?: NetworkInformationLike;
  onLine?: boolean;
}

function navOrDefault(
  nav?: WirelessNavigatorLike | null,
): WirelessNavigatorLike | null {
  return nav === undefined ? defaultNavigator<WirelessNavigatorLike>() : nav;
}
function nfcCtorOrDefault(
  ctor?: NfcReaderCtor | null,
): NfcReaderCtor | null {
  if (ctor !== undefined) return ctor;
  const c = (globalThis as { NDEFReader?: unknown }).NDEFReader;
  return typeof c === 'function' ? (c as NfcReaderCtor) : null;
}

const cap = (
  id: string, present: boolean, local: boolean, note: string,
): Capability => ({
  id, auditId: id.startsWith('wireless.network')
    ? 'wireless.online-state' : 'wireless.bluetooth-nfc-usb',
  present,
  state: present ? (local ? 'LOCAL' : 'NOT_CONNECTED') : 'UNSUPPORTED',
  connection: local && present ? 'LOCAL_ONLY' : 'NOT_CONNECTED',
  permission: 'NOT_REQUESTED', execution: 'DISABLED', note,
});

/** Capability census. Calls NO permission/chooser API, ever. */
export function detectWirelessCapabilities(
  nav?: WirelessNavigatorLike | null, nfcCtor?: NfcReaderCtor | null,
): Capability[] {
  const n = navOrDefault(nav);
  const bt = typeof n?.bluetooth?.requestDevice === 'function';
  const nfc = nfcCtorOrDefault(nfcCtor) !== null;
  const usb = typeof n?.usb?.requestDevice === 'function';
  const serial = typeof n?.serial?.requestPort === 'function';
  const net = !!n?.connection && typeof n.connection === 'object';
  return [
    cap('wireless.bluetooth', bt, false, bt
      ? 'Web Bluetooth present; no device selected or connected. Chooser needs owner tap.'
      : 'No Web Bluetooth in this browser (e.g. Firefox/Safari/iOS).'),
    cap('wireless.nfc', nfc, false, nfc
      ? 'NDEFReader present; no scan running. Scan needs owner tap; NFC write is not exposed.'
      : 'No Web NFC in this browser (Chrome/Android only).'),
    cap('wireless.usb', usb, false, usb
      ? 'WebUSB present; no device selected or opened. Chooser needs owner tap.'
      : 'No WebUSB in this browser.'),
    cap('wireless.serial', serial, false, serial
      ? 'WebSerial present; no port selected or opened. Chooser needs owner tap.'
      : 'No WebSerial in this browser.'),
    cap('wireless.network-information', net, true, net
      ? 'NetworkInformation present; local read only, no permission, no remote leg.'
      : 'No NetworkInformation in this browser; navigator.onLine is the coarse fallback.'),
  ];
}

/* ---- owner-tap choosers: selection only, never opened ---- */
export interface BluetoothPick extends HookResult {
  deviceName: string | null; connected: false;
}
export async function requestBluetoothDevice(
  tap: OwnerTap | null | undefined,
  options: { filters?: unknown[]; acceptAllDevices?: boolean;
    optionalServices?: string[] },
  nav?: WirelessNavigatorLike | null,
): Promise<BluetoothPick> {
  const base = { deviceName: null, connected: false as const };
  if (!hasOwnerTap(tap)) {
    return { ...result('OWNER_TAP_REQUIRED', 'NOT_CONNECTED', OWNER_TAP_NOTE), ...base };
  }
  const bt = navOrDefault(nav)?.bluetooth;
  if (typeof bt?.requestDevice !== 'function') {
    return { ...result('UNSUPPORTED', 'NOT_CONNECTED',
      'Web Bluetooth absent in this browser.'), ...base };
  }
  const hasFilters = Array.isArray(options?.filters) && options.filters.length > 0;
  if (!hasFilters && options?.acceptAllDevices !== true) {
    return { ...result('REJECTED', 'NOT_CONNECTED',
      'Chooser needs explicit filters or acceptAllDevices:true; nothing requested.'), ...base };
  }
  try {
    const device = await bt.requestDevice(hasFilters
      ? { filters: options.filters, optionalServices: options.optionalServices }
      : { acceptAllDevices: true, optionalServices: options.optionalServices });
    return {
      ...result('SELECTED_NOT_CONNECTED', 'NOT_CONNECTED',
        'Owner picked a Bluetooth device. GATT was not connected; no data read or written.'),
      deviceName: device?.name ?? null, connected: false,
    };
  } catch (e) {
    return { ...result(chooserErrorState(e), 'NOT_CONNECTED',
      'Bluetooth chooser did not return a device; nothing connected.', errName(e)), ...base };
  }
}

export interface UsbPick extends HookResult {
  vendorId: number | null; productId: number | null;
  productName: string | null; opened: false;
}
export async function requestUsbDevice(
  tap: OwnerTap | null | undefined,
  options: { filters: unknown[] },
  nav?: WirelessNavigatorLike | null,
): Promise<UsbPick> {
  const base = { vendorId: null, productId: null, productName: null,
    opened: false as const };
  if (!hasOwnerTap(tap)) {
    return { ...result('OWNER_TAP_REQUIRED', 'NOT_CONNECTED', OWNER_TAP_NOTE), ...base };
  }
  const usb = navOrDefault(nav)?.usb;
  if (typeof usb?.requestDevice !== 'function') {
    return { ...result('UNSUPPORTED', 'NOT_CONNECTED',
      'WebUSB absent in this browser.'), ...base };
  }
  if (!Array.isArray(options?.filters)) {
    return { ...result('REJECTED', 'NOT_CONNECTED',
      'Chooser needs an explicit filters array (may be empty = any); nothing requested.'), ...base };
  }
  try {
    const d = await usb.requestDevice({ filters: options.filters });
    return {
      ...result('SELECTED_NOT_CONNECTED', 'NOT_CONNECTED',
        'Owner picked a USB device. It was not opened or claimed; serial number not read.'),
      vendorId: d?.vendorId ?? null, productId: d?.productId ?? null,
      productName: d?.productName ?? null, opened: false,
    };
  } catch (e) {
    return { ...result(chooserErrorState(e), 'NOT_CONNECTED',
      'USB chooser did not return a device; nothing opened.', errName(e)), ...base };
  }
}

export interface SerialPick extends HookResult {
  usbVendorId: number | null; usbProductId: number | null; opened: false;
}
export async function requestSerialPort(
  tap: OwnerTap | null | undefined,
  options: { filters?: unknown[] } = {},
  nav?: WirelessNavigatorLike | null,
): Promise<SerialPick> {
  const base = { usbVendorId: null, usbProductId: null, opened: false as const };
  if (!hasOwnerTap(tap)) {
    return { ...result('OWNER_TAP_REQUIRED', 'NOT_CONNECTED', OWNER_TAP_NOTE), ...base };
  }
  const serial = navOrDefault(nav)?.serial;
  if (typeof serial?.requestPort !== 'function') {
    return { ...result('UNSUPPORTED', 'NOT_CONNECTED',
      'WebSerial absent in this browser.'), ...base };
  }
  try {
    const port = await serial.requestPort(
      options.filters ? { filters: options.filters } : undefined);
    const info = typeof port?.getInfo === 'function' ? port.getInfo() : {};
    return {
      ...result('SELECTED_NOT_CONNECTED', 'NOT_CONNECTED',
        'Owner picked a serial port. It was not opened; nothing read or written.'),
      usbVendorId: info.usbVendorId ?? null,
      usbProductId: info.usbProductId ?? null, opened: false,
    };
  } catch (e) {
    return { ...result(chooserErrorState(e), 'NOT_CONNECTED',
      'Serial chooser did not return a port; nothing opened.', errName(e)), ...base };
  }
}

export interface NfcScan extends HookResult { writing: 'DISABLED' }
/** Start an NFC read scan on owner tap. No write path exists here. */
export async function startNfcScan(
  tap: OwnerTap | null | undefined,
  options: { signal?: unknown; onReading?: (ev: unknown) => void } = {},
  nfcCtor?: NfcReaderCtor | null,
): Promise<NfcScan> {
  const base = { writing: 'DISABLED' as const };
  if (!hasOwnerTap(tap)) {
    return { ...result('OWNER_TAP_REQUIRED', 'NOT_CONNECTED', OWNER_TAP_NOTE), ...base };
  }
  const Ctor = nfcCtorOrDefault(nfcCtor);
  if (!Ctor) {
    return { ...result('UNSUPPORTED', 'NOT_CONNECTED',
      'Web NFC absent in this browser (Chrome/Android only).'), ...base };
  }
  try {
    const reader = new Ctor();
    if (options.onReading && typeof reader.addEventListener === 'function') {
      reader.addEventListener('reading', options.onReading);
    }
    await reader.scan(options.signal ? { signal: options.signal } : undefined);
    return { ...result('SCANNING_LOCAL', 'LOCAL_ONLY',
      'NFC read scan running on-device. NFC write is DISABLED and not exposed.'), ...base };
  } catch (e) {
    return { ...result(chooserErrorState(e), 'NOT_CONNECTED',
      'NFC scan did not start.', errName(e)), ...base };
  }
}

/* ---- NetworkInformation: local read, unknown stays null ---- */
export interface NetworkSnapshot extends HookResult {
  online: boolean | null;
  effectiveType: string | null;   // slow-2g|2g|3g|4g, null = UNKNOWN
  type: string | null;            // wifi|cellular|... often absent
  downlinkMbps: number | null;    // estimate; null = UNKNOWN, never 0-faked
  rttMs: number | null;
  saveData: boolean | null;
}
export function readNetworkInformation(
  nav?: WirelessNavigatorLike | null,
): NetworkSnapshot {
  const n = navOrDefault(nav);
  const c = n?.connection;
  const online = typeof n?.onLine === 'boolean' ? n.onLine : null;
  if (!c || typeof c !== 'object') {
    return {
      ...result('UNSUPPORTED', 'LOCAL_ONLY',
        'NetworkInformation absent; only coarse onLine is known.'),
      online, effectiveType: null, type: null,
      downlinkMbps: null, rttMs: null, saveData: null,
    };
  }
  return {
    ...result('LOCAL', 'LOCAL_ONLY',
      'Local NetworkInformation read; estimates, no permission, no remote leg.'),
    online,
    effectiveType: typeof c.effectiveType === 'string' ? c.effectiveType : null,
    type: typeof c.type === 'string' ? c.type : null,
    downlinkMbps: typeof c.downlink === 'number' ? c.downlink : null,
    rttMs: typeof c.rtt === 'number' ? c.rtt : null,
    saveData: typeof c.saveData === 'boolean' ? c.saveData : null,
  };
}

/** Subscribe to connection changes. Returns an unsubscribe fn. */
export function subscribeNetworkInformation(
  cb: (snap: NetworkSnapshot) => void,
  nav?: WirelessNavigatorLike | null,
): () => void {
  const n = navOrDefault(nav);
  const c = n?.connection;
  if (!c || typeof c.addEventListener !== 'function') return () => {};
  const handler = () => cb(readNetworkInformation(n));
  c.addEventListener('change', handler);
  return () => {
    if (typeof c.removeEventListener === 'function') {
      c.removeEventListener('change', handler);
    }
  };
}
