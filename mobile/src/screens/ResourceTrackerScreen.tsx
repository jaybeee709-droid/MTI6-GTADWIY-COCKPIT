import React from 'react';
import { Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import ApiTierPanel from '../components/ApiTierPanel';
import { sectionById } from '../data/sections';
import { readApiRegistry } from '../data/registry';

/**
 * Resource Tracker — dedicated mobile route (Wave 4 mobile parity;
 * was a GAP). Web subtitle: "Provider registry & capability
 * chains". This hosts the same readApiRegistry counts Bot
 * Operations shows plus the same ApiTierPanel Operations hosts —
 * one registry, no second store, nothing fetched or probed from
 * this device. Provider health and usage are UNMEASURED here and
 * read UNKNOWN, never zero and never LIVE; key names only, never
 * values, and no provider is called from mobile.
 */
export default function ResourceTrackerScreen() {
  const section = sectionById('resource-tracker');
  const api = readApiRegistry();
  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state={section.state}>
      <TruthBlock
        state="UNKNOWN"
        note="Resource usage and provider health are UNMEASURED on mobile — no detector is connected, so they read UNKNOWN, never 0 and never LIVE. What follows is the recorded provider registry (UNVERIFIED / FROZEN), not a live resource measurement."
      />
      {!api.ok || !api.data ? (
        <TruthBlock state="UNAVAILABLE" note={api.refusal ?? 'Registry read refused by the gate.'} />
      ) : (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading} accessibilityRole="header">Provider registry</Text>
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Catalog entries</Text><Text style={shellStyles.rowValue}>{api.data.total}</Text></View>
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Wired</Text><Text style={shellStyles.rowValue}>{api.data.wired}</Text></View>
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Wired fallback / no fallback</Text><Text style={shellStyles.rowValue}>{api.data.wiredFallback} / {api.data.noFallback}</Text></View>
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Key configured (recorded)</Text><Text style={shellStyles.rowValue}>{api.data.keyConfigured}</Text></View>
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Usage</Text><Text style={shellStyles.rowValue}>UNKNOWN</Text></View>
          <Text style={shellStyles.caption}>
            {api.provenance}. Catalog record only — a recorded key state is not a connection, and nothing here consumes credits.
          </Text>
        </View>
      )}
      <ApiTierPanel />
    </SectionShell>
  );
}
