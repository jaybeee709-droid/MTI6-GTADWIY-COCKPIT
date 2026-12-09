import React from 'react';
import { Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import StatusPill from '../components/StatusPill';
import { sectionById } from '../data/sections';
import { readApiRegistry, readAssignments } from '../data/registry';

/** Bot Operations — Registry Layer 2: canonical principals and
 *  API registry counts. Assignments NOT mirrored, workers "—". */
export default function BotOperationsScreen() {
  const section = sectionById('bot-ops');
  const assignments = readAssignments();
  const api = readApiRegistry();
  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state={section.state}>
      <View style={shellStyles.card}>
        <View style={shellStyles.rowBetween}>
          <Text style={shellStyles.heading}>✨ STAR</Text>
          <StatusPill state="DEMO" />
        </View>
        <Text style={shellStyles.bodyText}>Local brain on this device (DEMO). Gateway NOT_CONNECTED, Runtime HOLD.</Text>
      </View>
      {!assignments.ok || !assignments.data ? (
        <TruthBlock state="UNAVAILABLE" note={assignments.refusal ?? 'Registry read refused by the gate.'} />
      ) : (
        <>
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading}>Tribe principals</Text>
            <Text style={shellStyles.caption}>The 12 persistent principals — permanent identities from the canonical roster.</Text>
            <View style={shellStyles.chipRow}>
              {assignments.data.principals.map((p) => (
                <View key={p.id} style={shellStyles.chip}><Text style={shellStyles.chipText}>{p.displayName}</Text></View>
              ))}
            </View>
          </View>
          <TruthBlock state="NOT_CONNECTED" note={assignments.data.note}>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Workers active</Text><Text style={shellStyles.rowValue}>—</Text></View>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Assignments</Text><Text style={shellStyles.rowValue}>NOT_CONNECTED</Text></View>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Workers recorded</Text><Text style={shellStyles.rowValue}>{assignments.data.workersRecorded}</Text></View>
          </TruthBlock>
        </>
      )}
      {api.ok && api.data ? (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading}>API registry</Text>
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Catalog entries</Text><Text style={shellStyles.rowValue}>{api.data.total}</Text></View>
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Wired</Text><Text style={shellStyles.rowValue}>{api.data.wired}</Text></View>
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Wired fallback / no fallback</Text><Text style={shellStyles.rowValue}>{api.data.wiredFallback} / {api.data.noFallback}</Text></View>
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Usage</Text><Text style={shellStyles.rowValue}>UNKNOWN</Text></View>
          <Text style={shellStyles.caption}>Catalog record only — key names, never values; no provider is called from mobile. UNVERIFIED.</Text>
        </View>
      ) : null}
    </SectionShell>
  );
}
