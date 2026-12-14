import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, fontSize, radius, spacing } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import {
  MEANING_STAR_COLOURS,
  MEANING_STAR_CONSTELLATION_EXAMPLE,
  MEANING_STAR_DENSITIES,
  constellationDrawState,
  meaningStarColour,
  type MeaningStarDensity,
  type MeaningStarFilter,
} from '../../../packages/knowledge-data/src/meaning-stars';
import {
  CELEBRATION_LEVELS,
  MEANING_STARS_SETTINGS_DEFAULT,
  botGreenVictoryBadges,
  computeDailyVictory,
  normalizeMeaningStarsSettings,
  starEvolution,
  type CelebrationLevel,
  type MeaningStarsSettings,
} from '../../../packages/knowledge-data/src/meaning-stars-victory';
import {
  constellationOverlaps, parseStarQuery, starMemberships,
  starRelationshipLines, summarizeStarUniverse,
} from '../../../packages/knowledge-data/src/meaning-stars-depth';

/**
 * Intelligent Meaning Stars on phone + tablet (same setup, tablet
 * parity) — shared contract from packages/knowledge-data, never
 * copied. No recorded star/outcome registry is wired on mobile
 * yet, so this panel honestly shows: neutral/UNKNOWN resting
 * state, density + STAR colour-filter controls over an empty
 * recorded set, EXAMPLE_STRUCTURE constellation labelled
 * shape-only, Daily Victory NO_BASELINE at the configured time
 * (default 9 PM), celebrations Off/Minimal/Standard/Premium/
 * Cinematic, no Green Victory Badge earned, evolution UNKNOWN.
 * Selecting a control connects nothing and claims no live star,
 * win, badge or bot activity. Settings here are session state
 * normalized through the shared contract; durable mobile settings
 * storage is PLANNED (no fake persistence claim).
 */
export default function MeaningStarsPanel() {
  const layout = useResponsive();
  const [settings, setSettings] = useState<MeaningStarsSettings>(
    MEANING_STARS_SETTINGS_DEFAULT,
  );
  const [command, setCommand] = useState('');
  const [reply, setReply] = useState<string | null>(null);

  const update = (patch: Partial<MeaningStarsSettings>) =>
    setSettings((s) => normalizeMeaningStarsSettings({ ...s, ...patch }).settings);

  const today = new Date();
  const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
    + `-${String(today.getDate()).padStart(2, '0')}`;
  const victory = computeDailyVictory({
    date, outcomes: [], baseline: null, settings,
  });
  const badges = botGreenVictoryBadges([]);
  const evolution = starEvolution({ recordedEventCount: null, verifiedWinCount: null });
  const example = MEANING_STAR_CONSTELLATION_EXAMPLE;
  const showConstellations = settings.density === 'advanced'
    || settings.density === 'intelligence-universe';

  const chip = (id: string, label: string, selected: boolean, onPress: () => void) => (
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
        <Text style={styles.heading}>★ Meaning Stars</Text>
        <Text style={styles.caption}>{layout.band} · tablet parity</Text>
      </View>
      <Text style={styles.caption}>
        Neutral white/electric-blue until a recorded event shifts a star.
        Red only CONFIRMED + ACTIVE. Green only verified recorded
        net-positive. UNKNOWN never zero. Recorded star registry on
        mobile: NOT_CONNECTED — no star is invented to fill the sky.
      </Text>

      <Text style={styles.subhead}>Density</Text>
      <View style={styles.chipRow}>
        {MEANING_STAR_DENSITIES.map((d) => chip(
          d.id,
          d.state === 'PLANNED' ? `${d.label} · PLANNED` : d.label,
          settings.density === d.id,
          () => update({ density: d.id as MeaningStarDensity }),
        ))}
      </View>

      <Text style={styles.subhead}>Ask STAR</Text>
      <View style={styles.commandRow}>
        <TextInput
          value={command}
          onChangeText={setCommand}
          accessibilityLabel="Ask STAR to filter stars, for example show only green stars"
          placeholder='show only green stars'
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Apply STAR star filter"
          onPress={() => {
            // STAR compound filtering (Lane W2-5 parity): colour
            // AND priority AND found-by, same shared parse as web.
            const parsed = parseStarQuery(command);
            setReply(parsed.reply);
            if (parsed.understood) update({ filter: parsed.filter });
          }}
          style={styles.chip}
        >
          <Text style={styles.chipText}>Ask STAR</Text>
        </Pressable>
      </View>
      <View style={styles.chipRow}>
        {(['all', 'earnings', 'alert', 'opportunity', 'intelligence', 'attention'] as MeaningStarFilter[])
          .map((f) => chip(
            f,
            f === 'all' ? 'All' : meaningStarColour(f).label.split(' — ')[0],
            settings.filter === f,
            () => update({ filter: f }),
          ))}
      </View>
      {reply ? <Text style={styles.caption}>STAR: {reply}</Text> : null}
      <Text style={styles.caption}>
        Recorded stars shown: none wired on mobile yet (NOT_CONNECTED),
        so every colour filter honestly matches an empty recorded set.
      </Text>

      {showConstellations ? (
        <>
          <Text style={styles.subhead}>Constellations</Text>
          <Text style={styles.caption}>
            {example.label}: {example.hubStarId} → {example.memberStarIds.join(', ')}.
            State EXAMPLE_STRUCTURE ({constellationDrawState(example)}) —{' '}
            {example.provenance} Recorded constellations: NOT_CONNECTED.
          </Text>
          <Text style={styles.caption}>
            Recorded relationships on mobile: {constellationOverlaps([]).length} overlaps,{' '}
            {starMemberships([]).length} memberships — measured from the empty recorded
            set handed in, never from the example shape.{' '}
            {starRelationshipLines(example.hubStarId, [example], []).lines[0]}
          </Text>
        </>
      ) : null}

      <Text style={styles.subhead}>Recorded universe</Text>
      <Text style={styles.caption}>
        {summarizeStarUniverse([]).totalRecordedStars} recorded stars measured on this
        surface. {summarizeStarUniverse([]).note} Freshness/history display joins when a
        recorded registry is wired — UNKNOWN until then, never zero history claimed.
      </Text>

      <Text style={styles.subhead}>
        Daily Victory · {victory.scheduledTime} · {victory.state}
      </Text>
      <Text style={styles.caption}>
        {victory.message} Configurable time and celebration level are
        session settings here; durable mobile storage is PLANNED.
        Unrealized, projected, simulated and practice outcomes are
        never celebrated.
      </Text>
      <View style={styles.chipRow}>
        {[20, 21, 22].map((h) => chip(
          `hour-${h}`,
          `${h}:00`,
          settings.dailyVictory.hour === h,
          () => update({
            dailyVictory: { ...settings.dailyVictory, hour: h, minute: 0 },
          }),
        ))}
        {chip(
          'dv-toggle',
          settings.dailyVictory.enabled ? 'Daily Victory ON' : 'Daily Victory OFF',
          settings.dailyVictory.enabled,
          () => update({
            dailyVictory: {
              ...settings.dailyVictory,
              enabled: !settings.dailyVictory.enabled,
            },
          }),
        )}
      </View>
      <Text style={styles.subhead}>Celebrations</Text>
      <View style={styles.chipRow}>
        {CELEBRATION_LEVELS.map((c) => chip(
          c.id, c.label, settings.celebration === c.id,
          () => update({ celebration: c.id as CelebrationLevel }),
        ))}
      </View>
      <Text style={styles.caption}>
        Bot Green Victory Badges:{' '}
        {badges.some((b) => b.badge)
          ? badges.filter((b) => b.badge).map((b) => `${b.foundBy} ${b.badge}`).join(' · ')
          : 'none earned — a badge needs a verified recorded net-positive win found by STAR (he/him, above the principals) or a canonical Tribe principal.'}
        {' '}Star evolution: {evolution.label} — {evolution.basis}
      </Text>

      <View style={styles.chipRow}>
        {MEANING_STAR_COLOURS.map((c) => (
          <Text key={c.meaning} style={[styles.legend, { color: c.fill }]}>
            ★ {c.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.panelRaised,
    borderWidth: 1,
    borderColor: colors.border,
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
  subhead: { color: colors.textPrimary, fontSize: fontSize.body, fontWeight: '700' },
  caption: { color: colors.textMuted, fontSize: fontSize.caption, lineHeight: 17 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s2 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: spacing.s3,
    minHeight: 44,
    justifyContent: 'center',
    backgroundColor: colors.panel,
  },
  chipActive: { borderColor: colors.blueElectric },
  chipText: { color: colors.textSecondary, fontSize: fontSize.caption, fontWeight: '700' },
  commandRow: { flexDirection: 'row', gap: spacing.s2, alignItems: 'center' },
  input: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1,
    borderColor: colors.purpleAi,
    borderRadius: radius.card,
    paddingHorizontal: spacing.s3,
    color: colors.textPrimary,
    fontSize: fontSize.body,
    backgroundColor: colors.panel,
  },
  legend: { fontSize: fontSize.caption, fontWeight: '700' },
});
