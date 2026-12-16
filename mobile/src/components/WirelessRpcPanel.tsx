import React from 'react';
import { Text, View } from 'react-native';
import { colors } from '../theme/tokens';
import { RPC_ADDITIONS, WIRELESS_SOURCES, wirelessRpcSummary } from '../../../packages/knowledge-data/src/wireless-rpc';
import { DEVICE_WIRELESS_SEAMS, RPC_FEDERATION_SEAMS, wirelessDeviceRpcSummary } from '../../../packages/knowledge-data/src/wireless-device-rpc-seams';

/** Mobile parity: Wireless/RPC depth summary, same registry,
 *  no new section/tab/count. Latency NOT_MEASURED on mobile. */
export default function WirelessRpcPanel() {
  const s = wirelessRpcSummary();
  const seams = wirelessDeviceRpcSummary();
  return (
    <View style={{ backgroundColor: '#0A1B3D', borderColor: '#1E3A6E', borderWidth: 1, borderRadius: 14, padding: 12, gap: 8 }}>
      <Text style={{ color: '#00B7FF', fontWeight: '700' }}>📡 Wireless APIs · RPC Depth</Text>
      <Text style={{ color: '#B9D6FF', fontSize: 12 }}>
        {s.wireless} wireless · {s.probeMeasured} probe-measured keyless · {s.notBrowserReady} relay NOT_CONNECTED ·
        {' '}{s.keyedSeams} keyed seams · {s.avoidStale} stale avoided · RPC additions {s.rpcAdditions} ({s.rpcMeasured} measured).
      </Text>
      <Text style={{ color: '#B9D6FF', fontSize: 12 }}>
        {WIRELESS_SOURCES.map((w) => `${w.label} ${w.state}`).join(' · ')}
      </Text>
      <Text style={{ color: colors.yellowCaution, fontSize: 12 }}>
        Meshtastic/APRS are TCP/MQTT — NOT_CONNECTED until relay. Citizen sensor data UNVERIFIED, uncalibrated.
      </Text>
      <Text style={{ color: '#B9D6FF', fontSize: 12 }}>
        RPC: {RPC_ADDITIONS.map((r) => `${r.chain}/${r.operator}`).join(' · ')} — latency NOT_MEASURED, never zero.
      </Text>
      <Text style={{ color: '#B9D6FF', fontSize: 12 }}>
        Device seams {seams.deviceNotConnected}/{seams.deviceSeams} NOT_CONNECTED: {DEVICE_WIRELESS_SEAMS.map((d) => d.label).join(' · ')} — nothing paired/enabled, no credential collected, signal UNKNOWN.
      </Text>
      <Text style={{ color: '#B9D6FF', fontSize: 12 }}>
        RPC seams {seams.rpcNotConnected}/{seams.rpcSeams} NOT_CONNECTED in this read: {RPC_FEDERATION_SEAMS.map((r) => r.chain).join(' · ')} — read-only, keyed legs named, no key held.
      </Text>
    </View>
  );
}
