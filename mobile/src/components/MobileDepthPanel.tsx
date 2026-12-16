import React from 'react';
import { Text, View } from 'react-native';
import { colors } from '../theme/tokens';
import { shellStyles } from './SectionShell';
import { mobileDepthCensus } from '../data/depthBeyondParity';

/** Mobile depth beyond parity (Wave 10): parity 25/25 is
 *  structure, not live depth. This panel derives the honest
 *  shell-state census from the section registry, names the
 *  NOT_CONNECTED/UNAVAILABLE depth gaps, and keeps Galaxy
 *  device proof UNMEASURED and execution DISABLED. No new
 *  section/tab; mounted inside Cockpit Status. */
export default function MobileDepthPanel() {
  const census = mobileDepthCensus();
  return (
    <View style={shellStyles.card}>
      <Text style={{ color: colors.gold, fontWeight: '700' }}>
        🧭 Depth beyond parity — structure is not live depth
      </Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
        {census.note} Sections {census.sectionsTotal} derived ({census.tabSections} tab +{' '}
        {census.stackSections} stack); depth-gap sections {census.depthGapSections.length};
        execution {census.execution} · canExecute false.
      </Text>
      {census.byState.map((row) => (
        <View key={row.state} style={shellStyles.rowBetween}>
          <Text style={shellStyles.rowLabel}>{row.state}</Text>
          <Text style={shellStyles.rowValue}>{row.sections}</Text>
        </View>
      ))}
      <Text style={{ color: colors.textPrimary, fontWeight: '600', fontSize: 12 }}>
        Depth-gap sections (present, not live)
      </Text>
      {census.depthGapSections.map((s) => (
        <Text key={s.id} style={{ color: colors.yellowCaution, fontSize: 12 }}>
          ⚠ {s.title} ({s.id}) — {s.state}
        </Text>
      ))}
      <Text style={{ color: colors.textPrimary, fontWeight: '600', fontSize: 12 }}>
        Depth dimensions
      </Text>
      {census.dimensions.map((d) => (
        <Text key={d.id} style={{ color: colors.textSecondary, fontSize: 12 }}>
          <Text style={{ color: colors.textPrimary, fontWeight: '600' }}>
            {d.title} — {d.state}{d.ownerGated ? ' · owner-gated' : ''}
          </Text>{' '}
          {d.detail}
        </Text>
      ))}
      <Text style={{ color: colors.textPrimary, fontWeight: '600', fontSize: 12 }}>
        Next depth steps
      </Text>
      {census.nextDepthSteps.map((s, i) => (
        <Text key={s.id} style={{ color: colors.textSecondary, fontSize: 12 }}>
          {i + 1}. {s.step}{s.ownerGated ? ' (Daniel\'s step)' : ''}
        </Text>
      ))}
    </View>
  );
}
