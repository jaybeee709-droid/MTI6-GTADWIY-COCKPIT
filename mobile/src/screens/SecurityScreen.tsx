import React from 'react';
import { Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import { sectionById } from '../data/sections';
import { readAngels } from '../data/registry';

const LIFECYCLE = ['DETECTED','VERIFYING','CONFIRMED','ACTIVE','MITIGATING','RESOLVED','POST_INCIDENT_REVIEW'];

/** Security — Registry Layer 2 Angel registry. Alerts stay
 *  UNAVAILABLE: no detector/alert store is mirrored to mobile. */
export default function SecurityScreen() {
  const section = sectionById('security');
  const angels = readAngels();
  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state={section.state}>
      <TruthBlock state="UNAVAILABLE" note="No security detector is connected to mobile, so alert state could not be checked. No alarm is shown because none is confirmed." />
      {!angels.ok || !angels.data ? (
        <TruthBlock state="UNAVAILABLE" note={angels.refusal ?? 'Registry read refused by the gate.'} />
      ) : (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading}>Angel registry</Text>
          <Text style={shellStyles.caption}>{angels.data.standby} standby · {angels.data.notActivated} not activated · active {angels.data.active} (no alert store mirrored)</Text>
          {angels.data.angels.map((a) => (
            <View key={a.id} style={shellStyles.rowBetween}>
              <Text style={[shellStyles.rowLabel, { flex: 1 }]}>{a.name} · {a.source}</Text>
              <Text style={shellStyles.caption}>{a.approval} · {a.status}</Text>
            </View>
          ))}
          <Text style={shellStyles.caption}>Angels are a separate registry — never Tribe members. UNVERIFIED Angels cannot be assigned work.</Text>
        </View>
      )}
      <View style={shellStyles.card}>
        <Text style={shellStyles.heading}>Alert lifecycle</Text>
        <View style={shellStyles.chipRow}>
          {LIFECYCLE.map((s) => (<View key={s} style={shellStyles.chip}><Text style={shellStyles.chipText}>{s}</Text></View>))}
        </View>
      </View>
    </SectionShell>
  );
}
