import React, { useState } from 'react';
import {
  RPC_ADDITIONS, WIRELESS_SOURCES, deriveLatency, wirelessRpcSummary,
  type WirelessState,
} from '../wireless-rpc';
import {
  DEVICE_WIRELESS_SEAMS, RPC_FEDERATION_SEAMS, deriveDeviceWirelessState,
  deriveRpcSeamState, wirelessDeviceRpcSummary,
} from '../wireless-device-rpc-seams';
import {
  GALAXY_A14_CAPABILITY_RECORD, HOME_INTERNET_RECORD,
  PERMISSION_GATED_FEATURES, TAILSCALE_DEVICE_JOIN_FLOW,
  TAILSCALE_PERSONAL_SEAM, WIRELESS_CONNECT_ORDER, wirelessAdoptionSummary,
} from '../wireless-tailscale-adoption';

/* Wireless APIs + RPC federation depth (owner Dec 15, 2026).
 * Meshtastic/LoRa/sensor catalogue honest UNVERIFIED; TCP/MQTT
 * NOT_CONNECTED until relay; keyed seams named, no keys.
 * Latency measured-only, NOT_MEASURED default. Colour law:
 * cyan data, amber caution, violet STAR; green/red absent
 * (nothing verified-safe, no critical alert). 44px, 360px. */
const chip: React.CSSProperties = { border: '1px solid #1E3A6E', borderRadius: 999, padding: '4px 10px', fontSize: 11, color: '#B9D6FF' };
const card: React.CSSProperties = { background: '#0A1B3D', border: '1px solid #1E3A6E', borderRadius: 14, padding: 12 };
const STATES: WirelessState[] = ['PROBE_MEASURED_2026_12_15', 'DISCOVERED_UNVERIFIED', 'NOT_BROWSER_READY', 'KEYED_SEAM', 'AVOID_STALE'];

export const WirelessRpcPanel: React.FC = () => {
  const s = wirelessRpcSummary();
  const seams = wirelessDeviceRpcSummary();
  const [state, setState] = useState<WirelessState>('PROBE_MEASURED_2026_12_15');
  const rows = WIRELESS_SOURCES.filter((w) => w.state === state);
  return (
    <section aria-label="Wireless APIs and RPC federation depth" style={{ ...card, display: 'grid', gap: 12 }}>
      <header>
        <h3 style={{ margin: 0, color: '#00B7FF' }}>📡 Wireless APIs · RPC Federation Depth</h3>
        <p style={{ margin: '4px 0 0', color: '#B9D6FF', fontSize: 13 }}>
          {s.wireless} wireless sources · {s.probeMeasured} probe-measured keyless · {s.notBrowserReady} relay-required NOT_CONNECTED ·
          {' '}{s.keyedSeams} keyed seams (owner key, server-side) · {s.avoidStale} stale avoided ·
          {' '}RPC additions {s.rpcAdditions} ({s.rpcMeasured} measured). UNVERIFIED until probed; latency measured-only.
        </p>
      </header>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }} role="tablist" aria-label="Wireless source states">
        {STATES.map((st) => (
          <button key={st} role="tab" aria-selected={state === st} onClick={() => setState(st)}
            style={{ minHeight: 44, borderRadius: 999, padding: '8px 14px', cursor: 'pointer',
              border: `1px solid ${state === st ? '#00B7FF' : '#1E3A6E'}`,
              background: state === st ? '#12305F' : '#060B1E', color: '#EAF4FF', fontSize: 12 }}>{st}</button>
        ))}
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        {rows.map((w) => (
          <div key={w.id} style={{ display: 'grid', gap: 2 }}>
            <span style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'baseline' }}>
              <strong style={{ color: '#EAF4FF', fontSize: 13 }}>{w.label}</strong>
              <span style={chip}>{w.kind}</span><span style={chip}>{w.state}</span>
              <a href={w.official} target="_blank" rel="noreferrer" style={{ color: '#00B7FF', fontSize: 12, minHeight: 44, display: 'inline-flex', alignItems: 'center' }}>official ↗</a>
            </span>
            <span style={{ color: '#8FB4E8', fontSize: 12 }}>{w.data}</span>
            <span style={{ color: '#FFB020', fontSize: 12 }}>{w.risk}</span>
            {w.endpoint && <span style={{ color: '#B9D6FF', fontSize: 11, wordBreak: 'break-all' }}>{w.endpoint}</span>}
          </div>
        ))}
      </div>
      <div>
        <h4 style={{ margin: '4px 0', color: '#00B7FF', fontSize: 13 }}>RPC fallback legs — latency NOT_MEASURED until probed</h4>
        {RPC_ADDITIONS.map((r) => (
          <p key={r.id} style={{ margin: '2px 0', fontSize: 12, color: '#B9D6FF' }}>
            <strong>{r.chain}</strong> · {r.operator} · {r.state} · {deriveLatency(r.id).label} — {r.note}</p>
        ))}
      </div>
      <div>
        <h4 style={{ margin: '4px 0', color: '#00B7FF', fontSize: 13 }}>
          Device wireless seams — {seams.deviceNotConnected}/{seams.deviceSeams} NOT_CONNECTED
        </h4>
        <p style={{ margin: '2px 0', fontSize: 12, color: '#B9D6FF' }}>
          Wi-Fi, cellular, hotspot, Bluetooth, NFC, Tailscale, GPS, Wi-Fi Direct, discovery:
          nothing paired, enabled, or credential-collected; signal UNKNOWN, never zero.
          Each connection is Daniel's step on the handset, after the build.
        </p>
        {DEVICE_WIRELESS_SEAMS.map((d) => (
          <p key={d.id} style={{ margin: '2px 0', fontSize: 12, color: '#B9D6FF' }}>
            <strong>{d.label}</strong> · {deriveDeviceWirelessState(d).state} · {d.capability}
            {' '}— <span style={{ color: '#FFB020' }}>{d.risk}</span></p>
        ))}
      </div>
      <div>
        <h4 style={{ margin: '4px 0', color: '#00B7FF', fontSize: 13 }}>
          RPC federation seams — {seams.rpcNotConnected}/{seams.rpcSeams} NOT_CONNECTED in this read
        </h4>
        {RPC_FEDERATION_SEAMS.map((r) => (
          <p key={r.id} style={{ margin: '2px 0', fontSize: 12, color: '#B9D6FF' }}>
            <strong>{r.chain}</strong> · {deriveRpcSeamState(r).state} · {r.endpointIds.length} recorded legs
            {r.keyedLeg ? ' · keyed leg named, no key held' : ''} · read-only, no signing/broadcast — {r.note}</p>
        ))}
      </div>
      <div>
        <h4 style={{ margin: '4px 0', color: '#00B7FF', fontSize: 13 }}>
          Tailscale adoption — {wirelessAdoptionSummary().freeSeams} free seams, all NOT_CONNECTED
        </h4>
        <p style={{ margin: '2px 0', fontSize: 12, color: '#B9D6FF' }}>
          {TAILSCALE_PERSONAL_SEAM.provider} {TAILSCALE_PERSONAL_SEAM.plan} · account scope{' '}
          {TAILSCALE_PERSONAL_SEAM.accountScope} · {TAILSCALE_PERSONAL_SEAM.signupState} ·{' '}
          {TAILSCALE_PERSONAL_SEAM.status} until Daniel approves the join. No key held.
        </p>
        <p style={{ margin: '2px 0', fontSize: 12, color: '#B9D6FF' }}>
          Connect order: {WIRELESS_CONNECT_ORDER.map((c) => `${c.rank}. ${c.label}`).join(' → ')}
        </p>
        {WIRELESS_CONNECT_ORDER.map((c) => (
          <p key={c.id} style={{ margin: '2px 0', fontSize: 12, color: '#B9D6FF' }}>
            <strong>{c.rank}. {c.label}</strong> · {c.status}
            {c.permissionGated ? ' · permission-gated, never silent' : ''} — {c.ownerStep}</p>
        ))}
        <p style={{ margin: '6px 0 2px', fontSize: 12, color: '#B9D6FF' }}>
          Device join flow — every step Daniel's explicit approval, none started:
        </p>
        {TAILSCALE_DEVICE_JOIN_FLOW.map((s) => (
          <p key={s.id} style={{ margin: '2px 0', fontSize: 12, color: '#B9D6FF' }}>
            {s.step}. {s.label} · <span style={{ color: '#FFB020' }}>{s.state}</span></p>
        ))}
        <p style={{ margin: '6px 0 2px', fontSize: 12, color: '#B9D6FF' }}>
          {GALAXY_A14_CAPABILITY_RECORD.device} capability record — capability ≠ connected:
        </p>
        {GALAXY_A14_CAPABILITY_RECORD.capabilities.map((cap) => (
          <p key={cap.id} style={{ margin: '2px 0', fontSize: 12, color: '#B9D6FF' }}>
            <strong>{cap.label}</strong> · {cap.capabilityState} · {cap.status} — {cap.note}</p>
        ))}
        <p style={{ margin: '6px 0 2px', fontSize: 12, color: '#FFB020' }}>
          Permission-gated sensitive features ({PERMISSION_GATED_FEATURES.length}):{' '}
          {PERMISSION_GATED_FEATURES.map((f) => f.label).join(' · ')} — never silently activated.
        </p>
        <p style={{ margin: '2px 0', fontSize: 12, color: '#B9D6FF' }}>
          House internet: {HOME_INTERNET_RECORD.provider} {HOME_INTERNET_RECORD.service}{' '}
          {HOME_INTERNET_RECORD.plan} · {HOME_INTERNET_RECORD.status} · gateway{' '}
          {HOME_INTERNET_RECORD.gatewayState} · no account/phone digits recorded.
        </p>
      </div>
      <p style={{ margin: 0, color: '#8B5CFF', fontSize: 12 }}>
        ⭐ STAR: wireless data is citizen/relay-grade until verified; RPC reads only, no signing or broadcast.
      </p>
    </section>
  );
};
