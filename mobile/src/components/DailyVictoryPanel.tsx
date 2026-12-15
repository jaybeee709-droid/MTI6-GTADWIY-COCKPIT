import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, radius, spacing } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import {
  ANTI_FAKE_WIN_LAW, BASELINE_WINDOWS, DEFAULT_VICTORY_SETTINGS, VICTORY_TIERS,
  buildStarDailyReport, greenVictoryBadges, switchProfile, weightedVictory,
  type GainRecord, type ThresholdProfile, type VictoryMode, type VictorySettings,
} from '../../../packages/knowledge-data/src/truthful-gains';

/**
 * Daily Victory / Victory System on phone + tablet (tablet
 * parity: same setup as mobile). Recorded-only from the shared
 * truthful-gains contract — no recorded gains handed in means
 * NO_VERIFIED_WIN / NO_BASELINE / NO_DATA, never an invented
 * earning. Only VERIFIED earns full celebration/green; ESTIMATED
 * is moderate, UNREALIZED a small glow. Threshold controls below
 * adjust this session's settings instantly (profiles, mode,
 * baseline, report time preset); persistence is PLANNED, not
 * claimed. No Expo/EAS/device proof is claimed by this panel.
 */
export default function DailyVictoryPanel({ records = [] }: { records?: GainRecord[] }) {
  const layout = useResponsive();
  const [settings, setSettings] = useState<VictorySettings>(DEFAULT_VICTORY_SETTINGS);
  const report = useMemo(
    () => buildStarDailyReport({ dateLabel: 'Today', records, settings }), [records, settings]);
  const weighted = weightedVictory([], settings);
  const badges = greenVictoryBadges([], settings);

  const chip = (id: string, label: string, selected: boolean, onPress: () => void) => (
    <Pressable key={id} onPress={onPress} accessibilityRole="button" accessibilityLabel={label}
      accessibilityState={{ selected }} style={[styles.chip, selected && styles.chipActive]}>
      <Text style={styles.chipText}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.heading}>Daily Victory</Text>
        <Text style={styles.caption}>Victory System · {layout.band}</Text>
      </View>
      <Text style={styles.bodyText}>{ANTI_FAKE_WIN_LAW}</Text>
      <Text style={styles.result}>
        {report.result.replace(/_/g, ' ')} · {report.confidenceLabel}
      </Text>
      <Text style={styles.bodyText}>{report.starLine}</Text>
      {records.length === 0 ? (
        <Text style={styles.caption}>NO_BASELINE / NO_DATA — no recorded gains yet. Nothing is invented to fill the day.</Text>
      ) : null}
      <View style={styles.chipRow}>
        {VICTORY_TIERS.map((t) => (
          <Text key={t.id} style={styles.chipText}>{t.medal} {t.label} ≥ ${t.minNetUsd} net</Text>
        ))}
      </View>

      <Text style={styles.subheading}>Settings → Victory System</Text>
      <View style={styles.chipRow}>
        {(['MONEY', 'POINT', 'HYBRID'] as VictoryMode[]).map((m) =>
          chip(m, `${m} mode`, settings.mode === m,
            () => setSettings({ ...settings, mode: m, profile: 'CUSTOM' })))}
      </View>
      <View style={styles.chipRow}>
        {(['CONSERVATIVE', 'BALANCED', 'AGGRESSIVE', 'CUSTOM'] as ThresholdProfile[]).map((p) =>
          chip(p, p, settings.profile === p, () => setSettings(switchProfile(settings, p))))}
      </View>
      <Text style={styles.caption}>
        Thresholds: net ≥ ${settings.minNetUsd} · points ≥ {settings.minPoints} · +{settings.minPctVsBaseline}% vs baseline ·
        sample ≥ {settings.minSampleSize}. Anti-manipulation floors always hold.
      </Text>
      <View style={styles.chipRow}>
        {BASELINE_WINDOWS.map((w) =>
          chip(w.id, w.label, settings.baselineWindow === w.id,
            () => setSettings({ ...settings, baselineWindow: w.id, profile: 'CUSTOM' })))}
      </View>
      <View style={styles.chipRow}>
        {['20:00', '21:00', '22:00'].map((t) =>
          chip(t, `STAR report ${t}`, settings.dailyReportTime === t,
            () => setSettings({ ...settings, dailyReportTime: t })))}
      </View>

      <Text style={styles.subheading}>Multidimensional Victory</Text>
      <Text style={styles.caption}>{weighted.note}</Text>
      {weighted.rows.map((r) => (
        <View key={r.area} style={styles.rowBetween}>
          <Text style={styles.bodyText}>{r.label} ({r.weightPct}%)</Text>
          <Text style={styles.caption}>{r.pctChange === null ? 'UNKNOWN' : `${r.pctChange}%`} · {r.reality}</Text>
        </View>
      ))}

      <Text style={styles.subheading}>STAR Daily Report — {report.reportTime} · {report.confidenceLabel}</Text>
      {report.sections.map((s) => (
        <View key={s.id} style={styles.rowBetween}>
          <Text style={[styles.bodyText, { flexShrink: 1 }]}>{s.label}: {s.summary}</Text>
          <Text style={styles.caption}>{s.reality}</Text>
        </View>
      ))}
      <Text style={styles.caption}>Celebration permitted: {report.celebrationPermitted}. Only Verified triggers full celebration.</Text>

      <Text style={styles.subheading}>Green Victory Badges (never ranked)</Text>
      <View style={styles.chipRow}>
        {badges.map((b) => (
          <Text key={b.tribeId} style={styles.chipText}>{b.displayName}: {b.state}</Text>
        ))}
      </View>
      <Text style={styles.caption}>
        Earned only on verified equal-period improvement, canonical order, never ranked.
        Settings persistence on device is PLANNED; controls adjust this session instantly.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.panel, borderColor: colors.purpleAi, borderWidth: 1,
    borderRadius: radius.card, padding: spacing.s4, gap: spacing.s3,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.s3 },
  heading: { color: colors.textPrimary, fontSize: fontSize.title, fontWeight: '700' },
  subheading: { color: colors.textPrimary, fontSize: fontSize.body, fontWeight: '700' },
  result: { color: colors.textPrimary, fontSize: fontSize.title, fontWeight: '700' },
  bodyText: { color: colors.textSecondary, fontSize: fontSize.body, lineHeight: 20 },
  caption: { color: colors.textMuted, fontSize: fontSize.caption, lineHeight: 17 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s2 },
  chip: {
    // 44px touch floor (parity): setting chips are Pressables.
    minHeight: 44, justifyContent: 'center',
    borderColor: colors.border, borderWidth: 1, borderRadius: radius.card,
    paddingHorizontal: spacing.s3, paddingVertical: spacing.s2, backgroundColor: colors.panelRaised,
  },
  chipActive: { borderColor: colors.purpleAi },
  chipText: { color: colors.textSecondary, fontSize: fontSize.caption, fontWeight: '700' },
});
