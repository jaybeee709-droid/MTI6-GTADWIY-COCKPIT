import React from 'react';
import { Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import MobileDepthPanel from '../components/MobileDepthPanel';
import MobileDepthCensusPanel from '../components/MobileDepthCensusPanel';
import { sectionById, sections } from '../data/sections';
import { layerStatus, reactiveLayerStatus, type StorageNamespace } from '../storage/adapter';

/**
 * Cockpit Status — dedicated mobile route (wave2 lane E slice 2).
 * Everything here is derived on-device at render time: the section
 * census counts the shell's own honest states, and storage rows
 * are the Lane B adapter's MEASURED layer states. Nothing polls
 * the web cockpit, so web head/cache/deploy state is UNKNOWN from
 * mobile — never a stale value presented as current. Galaxy
 * install + restart persistence proof is Daniel's and is NOT
 * claimed here (docs/GALAXY-PERSISTENCE-PROOF-PREP-2026-12-15.md).
 */
const STORAGE_ROWS: Array<[string, StorageNamespace]> = [
  ['kv (MMKV encrypted)', 'kv'],
  ['records (expo-sqlite)', 'records'],
  ['secrets (expo-secure-store)', 'secrets'],
];

export default function CockpitStatusScreen() {
  const section = sectionById('cockpit-status');
  const byState = new Map<string, number>();
  for (const s of sections) byState.set(s.state, (byState.get(s.state) ?? 0) + 1);
  const reactive = reactiveLayerStatus();
  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state={section.state}>
      <TruthBlock
        state="UNKNOWN"
        note="Shell, data & connection status as measured on this device. Web cockpit head, cache and deploy state are UNKNOWN from mobile — nothing here polls them. A section count is structure, not live data."
      />
      <Text style={shellStyles.heading}>Mobile sections by honest shell state</Text>
      <View style={shellStyles.card}>
        <View style={shellStyles.rowBetween}>
          <Text style={shellStyles.rowLabel}>Sections (derived)</Text>
          <Text style={shellStyles.rowValue}>{sections.length}</Text>
        </View>
        {[...byState.entries()].sort().map(([state, count]) => (
          <View key={state} style={shellStyles.rowBetween}>
            <Text style={shellStyles.rowLabel}>{state}</Text>
            <Text style={shellStyles.rowValue}>{count}</Text>
          </View>
        ))}
        <Text style={shellStyles.caption}>
          Counts derive from the section registry at render time; panels inside a section carry
          their own exact labels. NOT_CONNECTED / UNVERIFIED / UNKNOWN are never rounded up to live.
        </Text>
      </View>
      <Text style={shellStyles.heading}>Storage — measured on this device</Text>
      <View style={shellStyles.card}>
        {STORAGE_ROWS.map(([label, ns]) => (
          <View key={ns} style={shellStyles.rowBetween}>
            <Text style={shellStyles.rowLabel}>{label}</Text>
            <Text style={[shellStyles.rowValue, { flexShrink: 1, textAlign: 'right' }]}>
              {layerStatus(ns).state}
            </Text>
          </View>
        ))}
        <View style={shellStyles.rowBetween}>
          <Text style={shellStyles.rowLabel}>Reactive store (Zustand)</Text>
          <Text style={[shellStyles.rowValue, { flexShrink: 1, textAlign: 'right' }]}>
            {reactive.state}
          </Text>
        </View>
        <Text style={shellStyles.caption}>
          PERSISTED_NATIVE appears only after the native backend opened and probed on this device;
          SESSION_ONLY_NOT_PERSISTED means values live in memory for this session only. The Galaxy
          restart proof is still Daniel&apos;s — see the prep doc; it is not claimed here.
        </Text>
      </View>
      <Text style={shellStyles.heading}>Depth beyond parity</Text>
      <MobileDepthPanel />
      {/* Wave14 depth census cross-tab: parity 25/25 honesty. */}
      <MobileDepthCensusPanel />
      <Text style={shellStyles.heading}>Connections</Text>
      <View style={shellStyles.card}>
        <View style={shellStyles.rowBetween}>
          <Text style={shellStyles.rowLabel}>Web cockpit head / cache</Text>
          <Text style={shellStyles.rowValue}>UNKNOWN</Text>
        </View>
        <View style={shellStyles.rowBetween}>
          <Text style={shellStyles.rowLabel}>Financial authority</Text>
          <Text style={shellStyles.rowValue}>NOT_CONNECTED</Text>
        </View>
        <View style={shellStyles.rowBetween}>
          <Text style={shellStyles.rowLabel}>Worker runtime</Text>
          <Text style={shellStyles.rowValue}>NOT_CONNECTED</Text>
        </View>
        <Text style={shellStyles.caption}>
          No provider health is guessed from mobile; an unmeasured connection is UNKNOWN or
          NOT_CONNECTED, never zero and never live.
        </Text>
      </View>
    </SectionShell>
  );
}
