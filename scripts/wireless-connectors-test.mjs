/* Wireless connectors: registry completeness + honest probe states.
 * Imports TS directly (Node type stripping). */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  WIRELESS_CONNECTORS, WIRELESS_CONNECTORS_CAN_EXECUTE, probeWirelessConnectors,
} from '../src/wireless-connectors.ts';

let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

const NEED = ['wifi', 'bluetooth', 'nfc', 'cellular', 'satellite', 'lora',
  'zigbee', 'zwave', 'thread', 'matter', 'uwb', 'rfid', 'gps', 'radio'];
for (const id of NEED) ok(WIRELESS_CONNECTORS.some((w) => w.id === id), `has ${id}`);
ok(new Set(WIRELESS_CONNECTORS.map((w) => w.id)).size === WIRELESS_CONNECTORS.length, 'ids unique');
ok(WIRELESS_CONNECTORS_CAN_EXECUTE === false, 'execution disabled');
for (const w of WIRELESS_CONNECTORS) {
  ok(w.gate && w.bridge && w.fallback && w.truth && w.seam, `${w.id} complete`);
}

// Bridge/native rows can never probe as ready/connected
const fullNav = {
  bluetooth: { requestDevice: async () => ({}) },
  usb: { requestDevice: async () => ({}) },
  serial: { requestPort: async () => ({}) },
  connection: { effectiveType: '4g', type: 'wifi', downlink: 10, rtt: 50 },
  onLine: true, geolocation: {},
};
const p = probeWirelessConnectors(fullNav, true, () => new Date('2026-12-26T21:36:00Z'));
const row = (id) => p.rows.find((r) => r.id === id);
ok(row('wifi').state === 'LOCAL_READY', 'wifi local ready');
ok(row('cellular').state === 'LOCAL_READY', 'cellular local read');
ok(row('bluetooth').state === 'SEAM_READY_NOT_CONNECTED', 'bt seam not connected');
ok(row('nfc').state === 'SEAM_READY_NOT_CONNECTED', 'nfc seam');
ok(row('gps').state === 'SEAM_READY_NOT_CONNECTED', 'gps seam, no fix');
for (const id of ['lora', 'zigbee', 'zwave', 'thread', 'matter', 'uwb', 'radio'])
  ok(row(id).state === 'BRIDGE_REQUIRED_NOT_CONNECTED', `${id} bridge required`);
ok(row('satellite').state === 'DEVICE_GATED', 'satellite device gated');
const sum = Object.entries(p.counts).filter(([k]) => k !== 'total')
  .reduce((a, [, v]) => a + v, 0);
ok(sum === p.counts.total && p.counts.total === WIRELESS_CONNECTORS.length, 'counts sum to total');
ok(p.probedAt === '2026-12-26T21:36:00.000Z', 'probe timestamp');

// Empty browser: browser legs unsupported, bridge/gated unchanged, no fake zero
const e = probeWirelessConnectors({}, false);
const erow = (id) => e.rows.find((r) => r.id === id);
ok(erow('wifi').state === 'UNSUPPORTED_IN_BROWSER', 'wifi unsupported empty');
ok(erow('bluetooth').state === 'UNSUPPORTED_IN_BROWSER', 'bt unsupported empty');
ok(erow('gps').state === 'UNSUPPORTED_IN_BROWSER', 'gps unsupported empty');
ok(erow('zigbee').state === 'BRIDGE_REQUIRED_NOT_CONNECTED', 'zigbee still bridge');
ok(e.network.effectiveType === null && e.network.downlinkMbps === null, 'unknown stays null');

// Panel honesty: tap-only, selection not connected, no watchPosition
const panel = readFileSync(new URL('../src/components/settings/WirelessConnectorsPanel.tsx', import.meta.url), 'utf8');
ok(panel.includes('SELECTED, NOT CONNECTED'), 'panel selection truth');
ok(panel.includes('getCurrentPosition'), 'gps one shot');
ok(!panel.includes('watchPosition('), 'no watchPosition call');
ok(panel.includes('Write stays DISABLED') || panel.includes('write stays DISABLED'), 'nfc write disabled');
const hooks = readFileSync(new URL('../src/components/settings/FunctionHooksPanel.tsx', import.meta.url), 'utf8');
ok(hooks.includes('<WirelessConnectorsPanel />'), 'mounted in Function Hooks');

console.log(`wireless-connectors ${n}/${n} passed`);
