import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, radius, spacing } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import { createSessionStore } from '../storage/adapter';
import PersistenceCaption from './PersistenceCaption';
import {
  BOT_FORMS,
  TWIN_LAYERS,
  WORLD_THEMES,
  defaultPrefs,
  voiceIdentityStatus,
  type Living2Prefs,
} from '../../../packages/knowledge-data/src/living-world-2';

/**
 * Living World on phone + tablet — same setup as the web Globe:
 * named edge tabs inside the map (left Layers/Intelligence/
 * Earnings/Bot Activity/Alerts, right Data Sources/Filters/View
 * Modes/Analytics/Missions), adaptive themes, bot forms and
 * Digital Twin layers from the shared contract (single home in
 * packages/knowledge-data). Presentation preferences only —
 * recorded state is never invented; deliveries stay
 * NOT_CONNECTED, voice mimic stays consent-gated NOT_CONNECTED.
 */
export const EDGE_TABS_LEFT = [
  { id: 'layers', icon: '🌐', label: 'Layers', note: 'Digital Twin layers below — toggle what the Globe shows.' },
  { id: 'intelligence', icon: '📊', label: 'Intelligence', note: 'Place intelligence from recorded sources; UNKNOWN stays UNKNOWN.' },
  { id: 'earnings', icon: '💰', label: 'Earnings', note: 'Recorded earning places only — 0 pins until a real location is recorded.' },
  { id: 'bots', icon: '🤖', label: 'Bot Activity', note: 'STAR + 12 canonical Tribe; recorded assignments only, workers — (Runtime held).' },
  { id: 'alerts', icon: '⚠️', label: 'Alerts', note: 'Red only for CONFIRMED + ACTIVE alerts. None recorded on this device.' },
] as const;

export const EDGE_TABS_RIGHT = [
  { id: 'sources', icon: '🛰', label: 'Data Sources', note: 'Provider contracts with cost class + state; never CONNECTED because a site exists.' },
  { id: 'filters', icon: '🔍', label: 'Filters', note: 'Filter recorded records; absence reads NO_DATA, never zero.' },
  { id: 'views', icon: '🗺', label: 'View Modes', note: 'MINIMAL / ACTIVITY / IMMERSIVE living layers, same as web.' },
  { id: 'analytics', icon: '📈', label: 'Analytics', note: 'Coverage, provenance and health of recorded data — no single score.' },
  { id: 'missions', icon: '🎯', label: 'Missions', note: 'Recorded missions and progress from real activity only.' },
] as const;

const prefsStore = createSessionStore<Living2Prefs>(defaultPrefs(), {
  persistKey: 'living-world-2-mobile-v1',
});
const livingModeStore = createSessionStore<'minimal' | 'activity' | 'immersive'>('activity', {
  persistKey: 'living-mode-mobile-v1',
});

export default function LivingWorldPanel() {
  const layout = useResponsive();
  const [prefs, setPrefs] = useState<Living2Prefs>(prefsStore.get());
  const [mode, setMode] = useState(livingModeStore.get());
  const [openTab, setOpenTab] = useState<string | null>(null);

  useEffect(() => prefsStore.subscribe(setPrefs), []);
  useEffect(() => livingModeStore.subscribe(setMode), []);

  const update = (next: Living2Prefs) => prefsStore.set(next);
  const theme = WORLD_THEMES.find((t) => t.id === prefs.theme) ?? WORLD_THEMES[0];
  const allTabs = [...EDGE_TABS_LEFT, ...EDGE_TABS_RIGHT];
  const open = allTabs.find((t) => t.id === openTab);

  const tabButton = (tab: (typeof allTabs)[number]) => (
    <Pressable
      key={tab.id}
      onPress={() => setOpenTab(openTab === tab.id ? null : tab.id)}
      accessibilityRole="button"
      accessibilityLabel={`Globe edge tab ${tab.label}`}
      style={[
        styles.edgeTab,
        layout.edgeTabs === 'rails' && styles.edgeTabRail,
        openTab === tab.id && { borderColor: theme.accent },
      ]}
    >
      <Text style={styles.edgeTabText}>
        {tab.icon} {tab.label}
      </Text>
    </Pressable>
  );

  return (
    <View style={[styles.card, { borderColor: theme.accent }]}>
      <View style={styles.rowBetween}>
        <Text style={styles.heading}>Living World</Text>
        <Text style={[styles.caption, { color: theme.accent }]}>
          {theme.icon} {theme.label} · {layout.band}
        </Text>
      </View>

      {layout.edgeTabs === 'rails' ? (
        <View style={styles.rails}>
          <View style={styles.rail}>{EDGE_TABS_LEFT.map(tabButton)}</View>
          <View style={styles.rail}>{EDGE_TABS_RIGHT.map(tabButton)}</View>
        </View>
      ) : (
        <View style={styles.strip}>{allTabs.map(tabButton)}</View>
      )}
      {open ? <Text style={styles.bodyText}>{open.note}</Text> : null}

      <PersistenceCaption subject="Living World preferences and mode" state={prefsStore.state} />
      <Text style={styles.subhead}>Living layer</Text>
      <View style={styles.chipRow}>
        {(['minimal', 'activity', 'immersive'] as const).map((m) => (
          <Pressable
            key={m}
            onPress={() => livingModeStore.set(m)}
            accessibilityRole="button"
            style={[styles.chip, mode === m && { borderColor: theme.accent }]}
          >
            <Text style={styles.chipText}>{m.toUpperCase()}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.caption}>
        {mode === 'minimal'
          ? 'Globe clean — presence + summon only.'
          : mode === 'activity'
            ? 'Visible bot work + living workspaces (recorded state only).'
            : 'Cinematic + bubbles; reality rules: recorded/measured only, UNKNOWN never zero, simulation labelled, execution DISABLED.'}
      </Text>

      <Text style={styles.subhead}>World theme</Text>
      <View style={styles.chipRow}>
        {WORLD_THEMES.map((t) => (
          <Pressable
            key={t.id}
            onPress={() => update({ ...prefs, theme: t.id })}
            accessibilityRole="button"
            style={[styles.chip, prefs.theme === t.id && { borderColor: t.accent }]}
          >
            <Text style={styles.chipText}>
              {t.icon} {t.label}
            </Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.caption}>
        {theme.visuals}. Best for: {theme.bestFor}.
      </Text>

      <Text style={styles.subhead}>Bot form</Text>
      <View style={styles.chipRow}>
        {BOT_FORMS.map((f) => (
          <Pressable
            key={f.id}
            onPress={() => update({ ...prefs, form: f.id })}
            accessibilityRole="button"
            style={[styles.chip, prefs.form === f.id && { borderColor: theme.accent }]}
          >
            <Text style={styles.chipText}>{f.label}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.subhead}>Digital Twin layers</Text>
      <View style={styles.chipRow}>
        {TWIN_LAYERS.map((layer) => {
          const on = prefs.twinLayers[layer.id];
          return (
            <Pressable
              key={layer.id}
              onPress={() =>
                update({ ...prefs, twinLayers: { ...prefs.twinLayers, [layer.id]: !on } })
              }
              accessibilityRole="button"
              accessibilityLabel={`Toggle ${layer.label} layer`}
              style={[styles.chip, on && { borderColor: theme.accent }, !on && styles.chipOff]}
            >
              <Text style={styles.chipText}>
                {layer.icon} {layer.label} {on ? 'ON' : 'OFF'}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.caption}>
        {TWIN_LAYERS.filter((l) => prefs.twinLayers[l.id])
          .map((l) => `${l.label}: ${l.source}`)
          .join(' · ')}
      </Text>
      <Text style={styles.caption}>
        Voice identity: {voiceIdentityStatus(prefs.identity).mimic}.{' '}
        {voiceIdentityStatus(prefs.identity).speakerId}.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.s4,
    gap: spacing.s3,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s3,
  },
  heading: { color: colors.textPrimary, fontSize: fontSize.title, fontWeight: '700' },
  subhead: {
    color: colors.textSecondary,
    fontSize: fontSize.caption,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  bodyText: { color: colors.textSecondary, fontSize: fontSize.body, lineHeight: 20 },
  caption: { color: colors.textMuted, fontSize: fontSize.caption, lineHeight: 17 },
  rails: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.s4 },
  rail: { gap: spacing.s2, flex: 1 },
  strip: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s2 },
  edgeTab: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: spacing.s3,
    minHeight: 44,
    justifyContent: 'center',
    backgroundColor: colors.panelRaised,
  },
  edgeTabRail: { borderRadius: radius.card },
  edgeTabText: { color: colors.textPrimary, fontSize: fontSize.caption, fontWeight: '700' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s2 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: spacing.s3,
    minHeight: 44,
    justifyContent: 'center',
    backgroundColor: colors.panelRaised,
  },
  chipOff: { opacity: 0.45 },
  chipText: { color: colors.textSecondary, fontSize: fontSize.caption, fontWeight: '700' },
});
