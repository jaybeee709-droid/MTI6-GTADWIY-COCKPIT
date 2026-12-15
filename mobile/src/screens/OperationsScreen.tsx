import React from 'react';
import { Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import { sectionById } from '../data/sections';
import { readBuildRecord } from '../data/registry';
import FederationPanel from '../components/FederationPanel';
import MissionControlPanel from '../components/MissionControlPanel';
import ApiTierPanel from '../components/ApiTierPanel';
import WirelessRpcPanel from '../components/WirelessRpcPanel';

/** Operations — Registry Layer 2 build record from canonical
 *  counts, plus the Sovereign Data Federation panel consuming the shared federation/acquisition/RPC contracts. Web head/cache and live provider health UNKNOWN from mobile, never guessed. */
export default function OperationsScreen() {
  const section = sectionById('operations');
  const record = readBuildRecord();
  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state={section.state}>
      {!record.ok || !record.data ? (
        <TruthBlock state="UNAVAILABLE" note={record.refusal ?? 'Registry read refused by the gate.'} />
      ) : (
        <>
          <TruthBlock state="UNVERIFIED" note="Build record from canonical shared data. Nothing here polls the web cockpit, so web head/cache stay UNKNOWN — not stale values presented as current." />
          <View style={shellStyles.card}>
            {record.data.rows.map(([label, value]) => (
              <View key={label} style={shellStyles.rowBetween}>
                <Text style={shellStyles.rowLabel}>{label}</Text>
                <Text style={[shellStyles.rowValue, { flex: 1, textAlign: 'right' }]}>{value}</Text>
              </View>
            ))}
          </View>
        </>
      )}
      <FederationPanel />
      <MissionControlPanel />
      <ApiTierPanel />
      <WirelessRpcPanel />
    </SectionShell>
  );
}
