import React from 'react';
import { Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import { sectionById } from '../data/sections';
import DailyVictoryPanel from '../components/DailyVictoryPanel';
import { layerStatus, type StorageNamespace } from '../storage/adapter';

/**
 * Settings shell. Informational rows only — no working preference
 * switches, because a switch that does nothing would be a dishonest
 * control. Each row states what is actually true. Storage rows are
 * the Lane B adapter's MEASURED state at render time
 * (PERSISTED_NATIVE only after a native probe opened on this device;
 * SESSION_ONLY_NOT_PERSISTED / UNAVAILABLE_NATIVE_MODULE otherwise) —
 * never assumed from installed packages. Galaxy restart persistence
 * proof is Daniel's and is not claimed here.
 */
const STORAGE_ROWS: Array<[string, StorageNamespace]> = [
  ['Storage · kv (MMKV encrypted)', 'kv'],
  ['Storage · records (expo-sqlite)', 'records'],
  ['Storage · secrets (expo-secure-store)', 'secrets'],
];

const ROWS: Array<[string, string]> = [
  ['Appearance', 'Dark command deck (locked)'],
  ['Sound & Voice', 'Preferences only — voice input is not implemented'],
  ['Camera', 'Not implemented — stays off'],
  ['About', 'MTI6 Mobile Cockpit · Expo SDK 58'],
];

export default function SettingsScreen() {
  const section = sectionById('settings');
  return (
    <SectionShell
      glyph={section.glyph}
      title={section.title}
      subtitle={section.subtitle}
      state={section.state}
    >
      <View style={shellStyles.card}>
        {ROWS.map(([label, value]) => (
          <View key={label} style={shellStyles.rowBetween}>
            <Text style={shellStyles.rowLabel}>{label}</Text>
            <Text style={[shellStyles.rowValue, { flexShrink: 1, textAlign: 'right' }]}>
              {value}
            </Text>
          </View>
        ))}
        {STORAGE_ROWS.map(([label, ns]) => (
          <View key={ns} style={shellStyles.rowBetween}>
            <Text style={shellStyles.rowLabel}>{label}</Text>
            <Text style={[shellStyles.rowValue, { flexShrink: 1, textAlign: 'right' }]}>
              {layerStatus(ns).state}
            </Text>
          </View>
        ))}
        <Text style={shellStyles.caption}>
          Storage states are measured on this device, not assumed:
          SESSION_ONLY_NOT_PERSISTED means values live in memory for this session
          only. No fake toggles: the Victory System controls below are wired to
          the shared truthful-gains engine and adjust this session's derivation
          instantly; their on-device persistence is PLANNED, not claimed.
        </Text>
      </View>
      <DailyVictoryPanel />
    </SectionShell>
  );
}
