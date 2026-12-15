import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { shellStyles } from './SectionShell';
import { colors, fontSize, radius, spacing } from '../theme/tokens';
import { createSessionStore } from '../storage/adapter';
import PersistenceCaption from './PersistenceCaption';
import {
  EARNINGS_SCREENS,
  EARNINGS_SCREEN_GROUPS,
  earningsScreenProgress,
  earningsScreensCensus,
  type EarningsScreen,
} from '../../../packages/knowledge-data/src/earnings-screens';

/** Earnings named screens on mobile/tablet — parity with web
 *  EarningsScreensPanel, same single-home contract
 *  (packages/knowledge-data earnings-screens; phone = tablet,
 *  no copy, no drift). Classy gamified deck in the colour law:
 *  gold = value lanes, violet = presenter assignment, electric
 *  blue = focus, amber = UNVERIFIED caution, green is never
 *  used here (nothing is verified or earned). Every screen is
 *  STRUCTURED with NO_DATA / NOT_CONNECTED data — tap opens a
 *  pop-up detail sheet with provenance, zones, requirements,
 *  risks and bot research tasks. Progress counts recorded
 *  visits on this device only, never sales or earnings. */
const visitsStore = createSessionStore<Record<string, number>>(
  {},
  { persistKey: 'earnings-screens-mobile-visits-v1' },
);

export default function EarningsScreensPanel() {
  const [visits, setVisits] = useState<Record<string, number>>(visitsStore.get());
  const [open, setOpen] = useState<EarningsScreen | null>(null);
  useEffect(() => visitsStore.subscribe(setVisits), []);
  const census = useMemo(() => earningsScreensCensus(), []);
  const progress = earningsScreenProgress(visits);

  const openScreen = (screen: EarningsScreen) => {
    const cur = visitsStore.get();
    visitsStore.set({ ...cur, [screen.id]: (cur[screen.id] ?? 0) + 1 });
    setOpen(screen);
  };

  return (
    <View style={shellStyles.card}>
      <Text style={shellStyles.heading}>Earnings screens — {census.total} named lanes</Text>
      <Text style={shellStyles.caption}>
        {census.platforms} platforms · {census.hardAssetLanes} hard-asset lanes ·{' '}
        {census.rentals} rentals · {census.sublayers} sublayers · {census.zones} zones.
        All STRUCTURED, data NO_DATA / NOT_CONNECTED — nothing LIVE is claimed.
      </Text>
      <Text style={shellStyles.caption}>
        Quest progress: {progress.visited}/{progress.total} screens visited ({progress.state}).{' '}
        {progress.note}
      </Text>
      <PersistenceCaption subject="Screen-visit counts" state={visitsStore.state} />
      {EARNINGS_SCREEN_GROUPS.map((group) => (
        <View key={group} style={styles.group}>
          <Text style={styles.groupLabel}>{group}</Text>
          <View style={shellStyles.chipRow}>
            {EARNINGS_SCREENS.filter((s) => s.group === group).map((s) => (
              <Pressable
                key={s.id}
                accessibilityRole="button"
                accessibilityLabel={`Open ${s.label} earnings screen`}
                onPress={() => openScreen(s)}
                style={[shellStyles.chip, styles.screenChip, { borderColor: s.theme.accent }]}
              >
                <Text style={shellStyles.chipText}>
                  {(visits[s.id] ?? 0) > 0 ? '✓ ' : '○ '}{s.label} · {s.state}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
      <View style={styles.miningCard}>
        <Text style={styles.miningTitle}>Mining &amp; gift discovery — catalogue seam</Text>
        <Text style={shellStyles.caption}>
          NOT_CONNECTED on mobile: the mining/gift catalogue is being built on web first
          (DEX mining workspace seam exists; no catalogue entries are mirrored yet).
          No app is downloaded, joined, or mined from here — bots catalogue and prepare,
          the owner installs or joins himself. No hashrate or earnings are claimed.
        </Text>
      </View>

      <Modal visible={open !== null} transparent animationType="slide" onRequestClose={() => setOpen(null)}>
        <View style={styles.scrim}>
          <View style={[styles.sheet, open ? { borderColor: open.theme.accent } : null]}>
            {open ? (
              <ScrollView contentContainerStyle={styles.sheetBody}>
                <Text style={styles.sheetTitle}>{open.label}</Text>
                <Text style={shellStyles.caption}>
                  {open.group} · {open.state} · {open.truthState} · band {open.band} ·
                  presenter {open.presenter} (assignment only)
                </Text>
                <Text style={shellStyles.bodyText}>{open.summary}</Text>
                <Text style={shellStyles.caption}>{open.theme.motif}</Text>
                <Text style={styles.sheetHeading}>Zones</Text>
                {open.theme.zones.map((z) => (
                  <Text key={z.label} style={shellStyles.caption}>• {z.label} ({z.state}) — {z.note}</Text>
                ))}
                <Text style={styles.sheetHeading}>Sublayers</Text>
                {open.sublayers.map((z) => (
                  <Text key={z.id} style={shellStyles.caption}>• {z.label} ({z.state}) — {z.note}</Text>
                ))}
                <Text style={styles.sheetHeading}>Mission</Text>
                <Text style={shellStyles.caption}>{open.mission.label}. {open.mission.progressRule}</Text>
                <Text style={styles.sheetHeading}>Requirements</Text>
                {open.requirements.map((r) => (
                  <Text key={r} style={shellStyles.caption}>• {r}</Text>
                ))}
                <Text style={styles.sheetHeading}>Risks</Text>
                {open.risks.map((r) => (
                  <Text key={r} style={shellStyles.caption}>• {r}</Text>
                ))}
                <Text style={styles.sheetHeading}>Bot research — prepare only</Text>
                {open.botResearchTasks.map((r) => (
                  <Text key={r} style={shellStyles.caption}>• {r}</Text>
                ))}
                <Text style={shellStyles.caption}>
                  {open.relationNote} Listings {open.listings} · price {open.price} ·
                  booking {open.booking} · account {open.account} · partnership{' '}
                  {open.partnership} · pins {open.pins} · execution {open.execution}.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close earnings screen detail"
                  onPress={() => setOpen(null)}
                  style={[shellStyles.chip, styles.closeBtn]}
                >
                  <Text style={shellStyles.chipText}>CLOSE</Text>
                </Pressable>
              </ScrollView>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.s2, marginTop: spacing.s2 },
  groupLabel: {
    color: colors.gold,
    fontSize: fontSize.caption,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  screenChip: { minHeight: 44 },
  miningCard: {
    borderWidth: 1,
    borderColor: colors.yellowCaution,
    borderRadius: radius.card,
    backgroundColor: colors.panelRaised,
    padding: spacing.s3,
    gap: spacing.s2,
    marginTop: spacing.s3,
  },
  miningTitle: { color: colors.textPrimary, fontSize: fontSize.body, fontWeight: '700' },
  scrim: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '88%',
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.borderActive,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
  },
  sheetBody: { padding: spacing.s4, gap: spacing.s2, paddingBottom: spacing.s6 },
  sheetTitle: { color: colors.textPrimary, fontSize: fontSize.display, fontWeight: '800' },
  sheetHeading: {
    color: colors.blueElectric,
    fontSize: fontSize.body,
    fontWeight: '700',
    marginTop: spacing.s2,
  },
  closeBtn: { minHeight: 44, alignItems: 'center', marginTop: spacing.s3 },
});
