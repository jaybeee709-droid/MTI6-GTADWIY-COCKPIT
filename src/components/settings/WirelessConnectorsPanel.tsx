/* Wireless connectors panel: every wireless technology, honest
 * device gates. Probe = presence only, no permission calls.
 * Buttons are Daniel's tap: Bluetooth/USB/Serial chooser (selection
 * only, never opened), NFC read scan (write disabled), GPS one
 * shot (no watch, no tracking). Bridge rows never claim direct. */
import { useMemo, useState } from 'react';
import {
  WIRELESS_CONNECTORS, WIRELESS_PLAIN_STATE, probeWirelessConnectors,
} from '../../wireless-connectors';
import {
  requestBluetoothDevice, requestSerialPort, requestUsbDevice, startNfcScan,
} from '../../hooks-lane-b-wireless';
import { setDeviceOneShotPosition } from '../../gps/store';

const btn: React.CSSProperties = {
  fontSize: 18, fontWeight: 700, padding: '10px 14px', margin: '4px 6px 4px 0',
  borderRadius: 10, cursor: 'pointer',
};

export function WirelessConnectorsPanel() {
  const [probe, setProbe] = useState(() => probeWirelessConnectors());
  const [msg, setMsg] = useState('Probe is presence only — nothing connected, no permission asked.');
  const byId = useMemo(() => new Map(probe.rows.map((r) => [r.id, r])), [probe]);
  const c = probe.counts;

  const pickBluetooth = async () => {
    const r = await requestBluetoothDevice({ ownerTap: true }, { acceptAllDevices: true });
    setMsg(r.deviceName
      ? `Bluetooth picked: ${r.deviceName} — SELECTED, NOT CONNECTED. Nothing read or written.`
      : `Bluetooth: ${r.state}. Nothing connected.`);
  };
  const pickUsb = async () => {
    const r = await requestUsbDevice({ ownerTap: true }, { filters: [] });
    setMsg(r.productName || r.vendorId != null
      ? `USB picked: ${r.productName ?? 'device'} — SELECTED, NOT OPENED.`
      : `USB: ${r.state}. Nothing opened.`);
  };
  const pickSerial = async () => {
    const r = await requestSerialPort({ ownerTap: true });
    setMsg(r.state === 'SELECTED_NOT_CONNECTED'
      ? 'Serial port picked — SELECTED, NOT OPENED.'
      : `Serial: ${r.state}. Nothing opened.`);
  };
  const scanNfc = async () => {
    const r = await startNfcScan({ ownerTap: true }, {
      onReading: () => setMsg('NFC tag read on-device. Write stays DISABLED.'),
    });
    setMsg(r.state === 'SCANNING_LOCAL'
      ? 'NFC scan running — hold a tag to the phone. Read only.'
      : `NFC: ${r.state}. No scan running.`);
  };
  const gpsOnce = () => {
    if (!navigator.geolocation) { setMsg('GPS: no Geolocation in this browser.'); return; }
    setMsg('GPS: asking permission for ONE fix…');
    navigator.geolocation.getCurrentPosition(
      (p) => { setDeviceOneShotPosition(p.coords.latitude, p.coords.longitude, p.coords.accuracy, p.timestamp); setMsg(`GPS one shot (saved to GPS store, in memory only): ${p.coords.latitude.toFixed(5)}, ${p.coords.longitude.toFixed(5)} ±${Math.round(p.coords.accuracy)} m at ${new Date(p.timestamp).toLocaleTimeString()}. No tracking.`); },
      (e) => setMsg(`GPS: ${e.code === 1 ? 'permission denied' : 'no fix'} — position UNKNOWN, not zero.`),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  };

  return (
    <section aria-label="Wireless connectors">
      <h3>📶 Wireless connectors — all of them</h3>
      <p>
        <strong>{c.total} technologies:</strong> {c.LOCAL_READY} local read ready ·{' '}
        {c.SEAM_READY_NOT_CONNECTED} seam ready not connected ·{' '}
        {c.BRIDGE_REQUIRED_NOT_CONNECTED} need hub/bridge not connected ·{' '}
        {c.DEVICE_GATED} phone/carrier gate · {c.UNSUPPORTED_IN_BROWSER} not in
        this browser. Probed {new Date(probe.probedAt).toLocaleTimeString()} —
        presence only, seam ready is not connected.
      </p>
      <p>
        <strong>Network now:</strong> online {String(probe.network.online ?? 'UNKNOWN')} ·
        type {probe.network.type ?? 'UNKNOWN'} · effective{' '}
        {probe.network.effectiveType ?? 'UNKNOWN'} (estimate, caps at 4g even on 5G) ·
        downlink {probe.network.downlinkMbps ?? 'UNKNOWN'} Mbps · RTT{' '}
        {probe.network.rttMs ?? 'UNKNOWN'} ms.
      </p>
      <div>
        <button style={btn} onClick={() => { setProbe(probeWirelessConnectors()); setMsg('Re-probed presence only. Nothing connected.'); }}>↻ Re-probe</button>
        <button style={btn} onClick={pickBluetooth}>Bluetooth pick</button>
        <button style={btn} onClick={scanNfc}>NFC scan</button>
        <button style={btn} onClick={gpsOnce}>GPS one shot</button>
        <button style={btn} onClick={pickUsb}>USB pick</button>
        <button style={btn} onClick={pickSerial}>Serial pick</button>
      </div>
      <p aria-live="polite"><strong>{msg}</strong></p>
      <ul style={{ paddingLeft: 18 }}>
        {WIRELESS_CONNECTORS.map((w) => {
          const row = byId.get(w.id);
          return (
            <li key={w.id} style={{ marginBottom: 8 }}>
              <strong>{w.name}</strong> ({w.band}) —{' '}
              <strong>{row ? WIRELESS_PLAIN_STATE[row.state] : 'UNMEASURED'}</strong>
              <br />{row?.detail}
              <br />Gate: {w.gate} Bridge: {w.bridge}
              <br />Truth: {w.truth}
            </li>
          );
        })}
      </ul>
      <p>
        Galaxy A14 5G truth: Wi-Fi 5, BLE 5.2, NFC, GPS, 5G in the phone;
        no UWB/Thread/Zigbee/Z-Wave/LoRa/FM radio. Those need a hub, stick,
        or server bridge — blocked until bridged, not bad, never faked.
      </p>
    </section>
  );
}
