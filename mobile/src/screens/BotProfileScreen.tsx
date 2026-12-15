import React from 'react';
import { Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import { sectionById } from '../data/sections';
import { readAssignments } from '../data/registry';

/**
 * Bot Profile — dedicated mobile route (Wave 4 mobile parity; was
 * a GAP). Web subtitle: "Bot identities, roles & assignments".
 * Same readAssignments facade Bot Operations reads — canonical
 * Tribe principals from the shared roster, no copy, no new store.
 * Assignment records live in the web cockpit store and are NOT
 * mirrored to mobile, so roles/assignments read NOT_CONNECTED and
 * worker counts are UNMEASURED ("—"), never zero-as-measured and
 * never activity. Roles are assignments, never identity
 * replacements; no worker executes from mobile.
 */
export default function BotProfileScreen() {
  const section = sectionById('bot-profile');
  const assignments = readAssignments();
  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state={section.state}>
      {!assignments.ok || !assignments.data ? (
        <TruthBlock state="UNAVAILABLE" note={assignments.refusal ?? 'Registry read refused by the gate.'} />
      ) : (
        <>
          <TruthBlock state="NOT_CONNECTED" note={assignments.data.note}>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Assignments</Text><Text style={shellStyles.rowValue}>NOT_CONNECTED</Text></View>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Workers active</Text><Text style={shellStyles.rowValue}>{assignments.data.workersActive}</Text></View>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Workers recorded</Text><Text style={shellStyles.rowValue}>{assignments.data.workersRecorded}</Text></View>
          </TruthBlock>
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading} accessibilityRole="header">Tribe principals</Text>
            <Text style={shellStyles.caption}>
              The {assignments.data.principals.length} persistent principals — permanent identities from the canonical roster ({assignments.provenance}; UNVERIFIED / {assignments.freshness}). A listed identity is not a running bot: profile activity is UNMEASURED on this device.
            </Text>
            {assignments.data.principals.map((p) => (
              <View key={p.id} style={shellStyles.rowBetween}>
                <Text style={shellStyles.rowLabel}>{p.order}. {p.displayName}</Text>
                <Text style={shellStyles.caption}>role NOT_CONNECTED</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </SectionShell>
  );
}
