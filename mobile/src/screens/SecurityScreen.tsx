import React from 'react';
import { Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import { sectionById } from '../data/sections';
import { readAngels, readSecurityModel } from '../data/registry';

/** Security — Angel registry + shared Angel security model
 *  (Lane W2-6 parity with web). Alerts stay UNAVAILABLE: no
 *  detector/alert store is mirrored to mobile, so the register
 *  reads QUIET / NOT_CONNECTED — a recorded absence, never a
 *  measured all-clear and never an invented alarm. */
export default function SecurityScreen() {
  const section = sectionById('security');
  const angels = readAngels();
  const model = readSecurityModel();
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
          {angels.data.angels
            .filter((a) => a.approval === 'APPROVED')
            .map((a) => (
              <Text key={`role-${a.id}`} style={shellStyles.caption}>{a.name} — {a.role}</Text>
            ))}
          <Text style={shellStyles.caption}>Angels are a separate registry — never Tribe members. RAGUEL, SARIEL and REMIEL are UNVERIFIED / NOT ACTIVATED and cannot be assigned work.</Text>
        </View>
      )}
      {!model.ok || !model.data ? (
        <TruthBlock state="UNAVAILABLE" note={model.refusal ?? 'Security model read refused by the gate.'} />
      ) : (
        <>
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading}>Security posture</Text>
            <Text style={shellStyles.caption}>{model.data.posture.posture} — {model.data.posture.line}</Text>
            <Text style={shellStyles.caption}>
              Evidence gate: an alert without recorded evidence cannot be CONFIRMED or ACTIVE and never paints the
              Globe red. Red is only a verified active alert — confirmed, active, evidence recorded.
            </Text>
          </View>
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading}>Security domains</Text>
            {model.data.domains.map((d) => (
              <View key={d.id}>
                <View style={shellStyles.rowBetween}>
                  <Text style={[shellStyles.rowLabel, { flex: 1 }]}>{d.label}</Text>
                  <Text style={shellStyles.caption}>{d.posture === 'QUIET_NO_ALERTS_RECORDED' ? 'QUIET — NO ALERTS RECORDED' : 'RECORDED ALERTS PRESENT'}</Text>
                </View>
                <Text style={shellStyles.caption}>{d.scope}</Text>
              </View>
            ))}
            <Text style={shellStyles.caption}>Domains are categories, not detectors. Quiet is a recorded absence, not a measured all-clear.</Text>
          </View>
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading}>Alert lifecycle</Text>
            <View style={shellStyles.chipRow}>
              {model.data.states.map((s) => (<View key={s} style={shellStyles.chip}><Text style={shellStyles.chipText}>{s}</Text></View>))}
            </View>
            {model.data.states.map((s) => (
              <Text key={`meaning-${s}`} style={shellStyles.caption}>{s} — {model.data.stateMeanings[s]}</Text>
            ))}
          </View>
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading}>Safe remediations — prepare-only</Text>
            {model.data.remediations.map((r) => (
              <Text key={r.id} style={shellStyles.caption}>{r.label} — {r.note}</Text>
            ))}
            <Text style={shellStyles.caption}>Every step is reversible and owner-approved; nothing executes from the platform. Bots prepare, the owner signs.</Text>
          </View>
        </>
      )}
    </SectionShell>
  );
}
