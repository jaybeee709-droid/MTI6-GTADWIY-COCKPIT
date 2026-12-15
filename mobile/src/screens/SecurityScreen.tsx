import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import { sectionById } from '../data/sections';
import { readAngels, readSecurityModel } from '../data/registry';
import { colors, radius, spacing } from '../theme/tokens';
import { angelOversightAudit } from '../../../packages/knowledge-data/src/angel-oversight-detectors';

/** Security — Angel registry + shared Angel security model
 *  (Lane W2-6 parity with web). Alerts stay UNAVAILABLE: no
 *  detector/alert store is mirrored to mobile, so the register
 *  reads QUIET / NOT_CONNECTED — a recorded absence, never a
 *  measured all-clear and never an invented alarm. All 7 Angels
 *  approved Dec 14, 2026; tap a row for its role (44px target,
 *  violet = Angel identity, never a status colour). */
export default function SecurityScreen() {
  const section = sectionById('security');
  const angels = readAngels();
  const model = readSecurityModel();
  const oversight = angelOversightAudit();
  const [openAngel, setOpenAngel] = useState<string | null>(null);
  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state={section.state}>
      <TruthBlock state="UNAVAILABLE" note="No security detector is connected to mobile, so alert state could not be checked. No alarm is shown because none is confirmed." />
      {!angels.ok || !angels.data ? (
        <TruthBlock state="UNAVAILABLE" note={angels.refusal ?? 'Registry read refused by the gate.'} />
      ) : (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading}>Angel registry — {angels.data.angels.length} Angels</Text>
          <Text style={shellStyles.caption}>{angels.data.angels.length} approved · live status unmeasured on mobile (alert store NOT_CONNECTED — ACTIVE/STANDBY derives from recorded alerts on web, never asserted here)</Text>
          {angels.data.angels.map((a) => (
            <View key={a.id}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${a.name}, ${a.approval}, live status not connected on mobile. Tap for role.`}
                accessibilityState={{ expanded: openAngel === a.id }}
                onPress={() => setOpenAngel(openAngel === a.id ? null : a.id)}
                style={[shellStyles.rowBetween, styles.angelRow]}
              >
                <Text style={[shellStyles.rowLabel, { flex: 1 }]}>
                  {openAngel === a.id ? '▾ ' : '▸ '}{a.name} · {a.source}
                </Text>
                <Text style={shellStyles.caption}>{a.approval} · status NOT_CONNECTED</Text>
              </Pressable>
              {openAngel === a.id ? (
                <Text style={shellStyles.caption}>
                  {a.name} — {a.role} Provenance: {a.sourceTier} · {a.sourceReference ?? 'source book UNKNOWN — approval never invents a source'}
                  {a.alsoReferencedIn.length ? ` · also ${a.alsoReferencedIn.join(', ')}` : ''}. Assignment: NOT_CONNECTED on
                  mobile — no alert store is mirrored here, so no Angel can be assigned from this screen; assignment
                  happens on the web Angel Security register and never moves alert state.
                </Text>
              ) : null}
            </View>
          ))}
          <Text style={shellStyles.caption}>The Angels are a separate registry — never Tribe members. All are approved and assignable to alert work on the web register; mobile assignment is NOT_CONNECTED.</Text>
          <Text style={shellStyles.caption}>
            Oversight detectors (design/record only): {oversight.designs} designs recorded, {oversight.detectorsConnected} connected,
            authority {oversight.authority}. {oversight.angelsApproved} APPROVED is registry approval, not activity — ACTIVE derives
            only from open recorded alert work on web; mobile live status stays NOT_CONNECTED.
          </Text>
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

const styles = StyleSheet.create({
  angelRow: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: colors.purpleAi,
    borderRadius: radius.card,
    backgroundColor: colors.panelRaised,
    paddingHorizontal: spacing.s3,
    marginTop: spacing.s2,
  },
});
