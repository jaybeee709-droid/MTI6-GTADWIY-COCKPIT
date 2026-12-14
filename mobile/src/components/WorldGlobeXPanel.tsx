import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, radius, spacing } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import {
  GLOBEX_CHECKPOINT_KINDS,
  GLOBEX_COMMAND_ACTIONS,
  GLOBEX_COMPANIONS,
  GLOBEX_ENGINE_TREE,
  GLOBEX_LAYERS,
  GLOBEX_MODES,
  GLOBEX_NEVER_FAKE_WORK,
  GLOBEX_SELECTOR,
  GLOBEX_SPAWN_KINDS,
  GLOBEX_VERBS,
} from '../../../packages/knowledge-data/src/world-globe-x';
import { exploreSelector } from '../../../packages/knowledge-data/src/globe-explore-selector';
import {
  GLOBEX_CHECKPOINT_PLACES, GLOBEX_CITY_SYSTEMS, GLOBEX_LIVE_MODES,
  GLOBEX_MAIN_SELECTOR, GLOBEX_SLICE_COMMANDS, GLOBEX_TRAVEL_VERBS,
  GLOBEX_VEHICLES, relationshipChain,
} from '../../../packages/knowledge-data/src/world-globe-x-slices';

/**
 * World Globe X on phone + tablet — same setup as mobile
 * everywhere (tablet parity): the Living World Engine contract
 * read-only from the shared home in packages/knowledge-data.
 * Layers / modes / selector / GTADWIY states render exactly as
 * recorded there — PLANNED and NOT_CONNECTED stay labelled,
 * nothing here is LIVE by declaration, UNKNOWN is never zero,
 * execution is DISABLED. Selection below only inspects the
 * contract; it connects nothing and claims no pin, route, feed
 * or bot activity. No Expo/EAS/device proof is claimed by this
 * panel existing.
 */
export default function WorldGlobeXPanel() {
  const layout = useResponsive();
  const [layerId, setLayerId] = useState<string | null>(null);
  const [modeId, setModeId] = useState<string | null>(null);
  const [exploreId, setExploreId] = useState<string | null>(null);
  // No recorded map focus is handed to this panel on mobile, so
  // Explore honestly reads NO_FOCUS_RECORDED / NOT_CONNECTED —
  // the same shared selector model as web, no pins invented.
  const explore = exploreSelector({
    focusLabel: null, level: 'UNKNOWN', zoom: 0,
    nearbyStopCount: 0, nearbyPoiCount: 0, cameraCount: null,
  });
  const exploreMode = explore.modes.find((m) => m.id === exploreId);
  const layer = GLOBEX_LAYERS.find((l) => l.id === layerId);
  const mode = GLOBEX_MODES.find((m) => m.id === modeId);

  const chip = (
    id: string,
    label: string,
    selected: boolean,
    onPress: () => void,
  ) => (
    <Pressable
      key={id}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={[styles.chip, selected && styles.chipActive]}
    >
      <Text style={styles.chipText}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.heading}>World Globe X</Text>
        <Text style={styles.caption}>Living World Engine · {layout.band}</Text>
      </View>
      <Text style={styles.bodyText}>
        Not a places map — a World Operating System:{' '}
        {GLOBEX_VERBS.map((v) => v.label).join(' / ')}.
      </Text>

      <Text style={styles.subhead}>Layers ({GLOBEX_LAYERS.length})</Text>
      <View style={styles.chipRow}>
        {GLOBEX_LAYERS.map((l) =>
          chip(l.id, `${l.icon} ${l.label} · ${l.state}`, layerId === l.id, () =>
            setLayerId(layerId === l.id ? null : l.id),
          ),
        )}
      </View>
      {layer ? (
        <Text style={styles.caption}>
          {layer.label}: {layer.shows}. Source: {layer.source}. State: {layer.state}
          {layer.flatMapPins === 'never' ? ' · sphere-only, no flat-map pins (D6)' : ''}.
        </Text>
      ) : null}

      <Text style={styles.subhead}>Modes</Text>
      <View style={styles.chipRow}>
        {GLOBEX_MODES.map((m) =>
          chip(m.id, `${m.label} · ${m.state}`, modeId === m.id, () =>
            setModeId(modeId === m.id ? null : m.id),
          ),
        )}
      </View>
      {mode ? (
        <Text style={styles.caption}>
          {mode.label}: {mode.purpose}. {mode.evidence}
        </Text>
      ) : null}

      <Text style={styles.subhead}>Selector</Text>
      <Text style={styles.caption}>
        {GLOBEX_SELECTOR.map((s) => `${s.label} (${s.state})`).join(' · ')}
      </Text>
      <Text style={styles.caption}>
        Routing / traffic / live cam stay NOT_CONNECTED until a provider connects — no
        route line, travel time or feed is claimed.
      </Text>

      <Text style={styles.subhead}>Command Mode</Text>
      <Text style={styles.caption}>
        {GLOBEX_COMMAND_ACTIONS.map(
          (a) => `${a.label} [${a.execution}${a.requiresOwnerApproval ? ' · owner approval' : ''}]`,
        ).join(' · ')}
      </Text>

      <Text style={styles.subhead}>GTADWIY Free Roam / Story</Text>
      <Text style={styles.caption}>
        Spawn: {GLOBEX_SPAWN_KINDS.map((s) => `${s.label} (${s.state})`).join(' · ')}
      </Text>
      <Text style={styles.caption}>
        Checkpoints: {GLOBEX_CHECKPOINT_KINDS.map((c) => c.label).join(' · ')} — earned by
        real activity only, no fake XP.
      </Text>
      <Text style={styles.caption}>
        Companions: {GLOBEX_COMPANIONS.map((c) => c.displayName).join(', ')}. STAR leads
        Command Mode — he is guide and orchestrator.
      </Text>

      <Text style={styles.subhead}>Main selector</Text>
      <Text style={styles.caption}>
        {GLOBEX_MAIN_SELECTOR.map((e) => `${e.label} (${e.state})`).join(' · ')}
      </Text>
      <Text style={styles.subhead}>Live modes + Command verbs</Text>
      <Text style={styles.caption}>
        {GLOBEX_LIVE_MODES.map((m) => `${m.label} (${m.state})`).join(' · ')}
        {' — reality class per value; Live NOT_CONNECTED until measured.'}
      </Text>
      <Text style={styles.caption}>
        Assign / Track / Monitor / Research / Investigate / Save / Alert
        {' ('}{GLOBEX_SLICE_COMMANDS.map((c) => c.label).join(' · ')}{')'}
        {' — recorded only, consequential await Daniel, Execute DISABLED.'}
      </Text>
      <Text style={styles.caption}>
        Travel (SIMULATION): {GLOBEX_TRAVEL_VERBS.map((t) => t.label).join(' / ')}
        {' — fictional archetypes only; living real individuals never targets.'}
      </Text>
      <Text style={styles.subhead}>Relationship View — UNKNOWN focus (no recorded root handed in)</Text>
      <Text style={styles.caption}>
        {relationshipChain(null).map((s) => `${s.step}: ${s.state}`).join(' → ')}
        {' '}— provenance-gated, UNKNOWN where unrecorded.
      </Text>
      <Text style={styles.subhead}>GTADWIY vehicles + checkpoints (SIMULATION)</Text>
      <Text style={styles.caption}>
        Spawn: {GLOBEX_VEHICLES.map((v) => v.label).join(' · ')} — fictional only.
      </Text>
      <Text style={styles.caption}>
        Places: {GLOBEX_CHECKPOINT_PLACES.map((p) => p.label).join(' · ')} — session-recorded.
      </Text>
      <Text style={styles.caption}>
        City: {GLOBEX_CITY_SYSTEMS.map((s) => `${s.label} (${s.state})`).join(' · ')}.
      </Text>

      <Text style={styles.subhead}>Explore selector — NO_FOCUS_RECORDED</Text>
      <View style={styles.chipRow}>
        {explore.modes.map((m) =>
          chip(m.id, `${m.icon} ${m.label}`, exploreId === m.id, () =>
            setExploreId(exploreId === m.id ? null : m.id),
          ),
        )}
      </View>
      {exploreMode ? (
        <Text style={styles.caption}>
          {exploreMode.label} — {exploreMode.state}: {exploreMode.basis}
        </Text>
      ) : (
        <Text style={styles.caption}>
          Traffic / Business / City / Town / Live Cam / Pics answer from a recorded
          focus only; live flow, routing and photo media stay NOT_CONNECTED until
          a provider connects — nothing drawn to fill a mode.
        </Text>
      )}
      <Text style={styles.caption}>
        Routes: {explore.routes.map((r) => `${r.icon} ${r.label} (${r.state})`).join(' · ')}
      </Text>

      <Text style={styles.subhead}>World Engine</Text>
      <Text style={styles.caption}>
        {GLOBEX_ENGINE_TREE.map((n) => `${n.label} (${n.state})`).join(' → ')}
      </Text>
      <Text style={styles.caption}>{GLOBEX_NEVER_FAKE_WORK} Execution DISABLED.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.purpleAi,
    borderRadius: radius.card,
    padding: spacing.s4,
    gap: spacing.s3,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s3,
    minHeight: 44,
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
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s2 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: spacing.s3,
    minHeight: 44,
    minWidth: 44,
    justifyContent: 'center',
    backgroundColor: colors.panelRaised,
  },
  chipActive: { borderColor: colors.purpleAi },
  chipText: { color: colors.textSecondary, fontSize: fontSize.caption, fontWeight: '700' },
});
