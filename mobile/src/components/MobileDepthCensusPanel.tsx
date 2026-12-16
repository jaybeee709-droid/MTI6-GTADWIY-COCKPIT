import React from 'react';
import { Text, View } from 'react-native';
import { colors } from '../theme/tokens';
import { shellStyles } from './SectionShell';
import { mobileDepthCensusWave14 } from '../data/depthCensusWave14';

/** Mobile depth census cross-tab (Wave 14): parity 25/25 is
 *  structure, not live depth. This panel cross-tabulates the
 *  honest shell states by tab/stack target, names gap vs
 *  unproven sections, and keeps Galaxy device proof
 *  UNMEASURED and execution DISABLED. No new section/tab;
 *  mounted inside Cockpit Status. */
export default function MobileDepthCensusPanel() {
  const census = mobileDepthCensusWave14();
  return (
    <View style={shellStyles.card}>
      <Text style={{ color: colors.gold, fontWeight: '700' }}>
        🧮 Depth census cross-tab — parity {census.parityLabel} is structure, not live depth
      </Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
        {census.note} Gap sections {census.gapSections} present not live · unproven{' '}
        {census.unprovenSections} UNKNOWN/UNVERIFIED not live · claim-state{' '}
        {census.claimStateSections} · device proof {census.deviceProofState} ·
        execution {census.execution} · canExecute false.
      </Text>
      {census.crossTab.map((row) => (
        <View key={row.state} style={shellStyles.rowBetween}>
          <Text style={shellStyles.rowLabel}>
            {row.state} — {row.honesty}
          </Text>
          <Text style={shellStyles.rowValue}>
            {row.total} ({row.tab} tab + {row.stack} stack)
          </Text>
        </View>
      ))}
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
        Registry integrity: unique ids {String(census.registryIntegrity.uniqueIds)} ·
        unique titles {String(census.registryIntegrity.uniqueTitles)} · unique targets{' '}
        {String(census.registryIntegrity.uniqueTargets)} · subtitles{' '}
        {String(census.registryIntegrity.subtitlesPresent)}. Depth dimensions{' '}
        {census.dimensionsOwnerGated}/{census.dimensionsTotal} owner-gated; next steps{' '}
        {census.nextStepsOwnerGated}/{census.nextStepsTotal} owner-gated — owner-gated
        steps are Daniel&apos;s, never silently scheduled as code lanes.
      </Text>
    </View>
  );
}
