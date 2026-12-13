import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { colors, fontSize, radius, spacing, touch } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import {
  AGI_DOCTRINE,
  NEVER_FAKE_WORK_RULE,
  agiDistrictsViolations,
  agiPanelLayout,
  allDistrictSummaries,
  districtSummary,
  parseShowMeTeamQuery,
  starShowMeTeamLine,
  type DistrictId,
} from '../../../packages/knowledge-data/src/agi-districts';

/**
 * AGI districts on phone + tablet — the SAME shared contract
 * as the web Globe headquarters overlay (single home in
 * packages/knowledge-data/src/agi-districts.ts), so district,
 * facility, team and doctrine truth cannot drift between
 * form factors. Tablet gets the same setup as mobile with a
 * two-pane headquarters detail (shared agiPanelLayout bands).
 *
 * Honesty on this surface: mobile has no mirrored principal-
 * assignment store and no measured presence feed, so team and
 * presence read UNKNOWN (never zero, never an invented
 * roster). Districts/facilities are headquarters identity
 * only — no geographic pins. Delivery + Real Estate stay
 * NOT_CONNECTED. STAR is he/him and supervises; execution
 * DISABLED. "STAR, show me the X team" parses via the shared
 * summon contract and answers recorded state only.
 */
export default function AgiDistrictsPanel() {
  const layout = useResponsive();
  const { width, height } = useWindowDimensions();
  const panel = agiPanelLayout(width, height);
  const [selected, setSelected] = useState<DistrictId>('research');
  const [query, setQuery] = useState('');
  const [starLine, setStarLine] = useState<string | null>(null);
  const [showDoctrine, setShowDoctrine] = useState(false);

  /* Unmeasured on mobile by design: assignments/presence are
   * NOT mirrored here, so the shared derivation reads UNKNOWN. */
  const inputs = useMemo(
    () => ({ assignments: null, tasks: null, presence: null, openTasks: null }),
    [],
  );
  const summaries = useMemo(() => allDistrictSummaries(inputs), [inputs]);
  const summary = useMemo(() => districtSummary(selected, inputs), [selected, inputs]);
  const violations = agiDistrictsViolations();
  const d = summary.district;
  const cardWidth = panel.columns >= 4 ? '23%' : '48%';

  const summon = () => {
    const id = parseShowMeTeamQuery(query);
    if (!id) {
      setStarLine(
        'STAR: I did not match that to a district team — try “STAR, show me the research team”. Nothing was guessed.',
      );
      return;
    }
    setSelected(id);
    setStarLine(starShowMeTeamLine(districtSummary(id, inputs)));
  };

  const detail = (
    <View style={styles.detail} accessibilityLabel={`${d.label} headquarters detail`}>
      <Text style={styles.detailTitle}>
        {d.icon} {d.label.toUpperCase()} HEADQUARTERS · {d.state} · OVERLAY ONLY · NO PIN
      </Text>
      <Text style={styles.bodyText}>{d.purpose}</Text>
      {summary.lines.map((line, i) => (
        <Text key={i} style={styles.caption}>· {line}</Text>
      ))}
      {summary.facilities.length > 0 ? (
        <>
          <Text style={styles.subhead}>Facilities — virtual headquarters rooms</Text>
          {summary.facilities.map((f) => (
            <Text key={f.id} style={styles.caption}>
              {f.icon} {f.label} · {f.state} — {f.purpose} {f.stateBasis}
            </Text>
          ))}
        </>
      ) : null}
      <Text style={styles.subhead}>Team — recorded state only · supervisor STAR (he/him)</Text>
      <Text style={styles.caption}>
        {summary.teamState === 'UNKNOWN'
          ? 'UNKNOWN — recorded assignments are not mirrored/measured on mobile; count is not zero and no roster is invented. Web Globe headquarters shows the recorded team.'
          : summary.teamState === 'NO_TEAM_RECORDED'
            ? 'NO_TEAM_RECORDED — no recorded assignment seats this district yet.'
            : summary.team.map((m) => `${m.name} (${m.assignment}; presence ${m.presenceState})`).join(', ')}
      </Text>
    </View>
  );

  return (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.heading}>🏛️ AGI Districts</Text>
        <Text style={styles.caption}>
          {panel.band} · {panel.panes} · {layout.globeDeck}
        </Text>
      </View>
      <Text style={styles.caption}>
        STAR (he/him) supervises every district. Headquarters identity over the Globe —
        no geographic pins, no fake activity. Execution DISABLED.
        {violations.length > 0 ? ` HONESTY VIOLATIONS: ${violations.join(', ')}` : ''}
      </Text>

      <View style={styles.summonRow}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={summon}
          placeholder="STAR, show me the research team"
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Ask STAR to show a district team"
          style={styles.input}
        />
        <Pressable
          onPress={summon}
          accessibilityRole="button"
          accessibilityLabel="Summon district team via STAR"
          style={styles.summonBtn}
        >
          <Text style={styles.summonText}>SHOW TEAM</Text>
        </Pressable>
      </View>
      {starLine ? (
        <Text style={styles.starLine}>{starLine}</Text>
      ) : null}

      <View style={panel.panes === 'two-pane' ? styles.twoPane : undefined}>
        <View style={[styles.grid, panel.panes === 'two-pane' && styles.pane]}>
          {summaries.map((s) => (
            <Pressable
              key={s.district.id}
              onPress={() => {
                setSelected(s.district.id);
                setStarLine(starShowMeTeamLine(s));
              }}
              accessibilityRole="button"
              accessibilityLabel={`${s.district.label} district — ${s.district.state}, team ${s.teamState}`}
              accessibilityState={{ selected: selected === s.district.id }}
              style={[
                styles.districtCard,
                { width: panel.panes === 'two-pane' ? '48%' : cardWidth },
                selected === s.district.id && styles.districtCardActive,
              ]}
            >
              <Text style={styles.districtName}>
                {s.district.icon} {s.district.label.toUpperCase()}
              </Text>
              <Text style={s.district.state === 'RECORDED' ? styles.stateRecorded : styles.statePlanned}>
                {s.district.state} · TEAM {s.teamState === 'UNKNOWN' ? 'UNKNOWN' : s.teamCount}
              </Text>
            </Pressable>
          ))}
        </View>
        {panel.panes === 'two-pane' ? <View style={styles.pane}>{detail}</View> : detail}
      </View>

      <Pressable
        onPress={() => setShowDoctrine((v) => !v)}
        accessibilityRole="button"
        accessibilityLabel="Toggle AGI doctrine — Traditional AI versus MTI6 AGI World"
        accessibilityState={{ expanded: showDoctrine }}
        style={styles.doctrineBtn}
      >
        <Text style={styles.doctrineBtnText}>
          AGI DOCTRINE — TRADITIONAL AI vs MTI6 AGI WORLD {showDoctrine ? '▾' : '▸'}
        </Text>
      </Pressable>
      {showDoctrine ? (
        <View style={styles.doctrine}>
          <Text style={styles.neverFake}>{NEVER_FAKE_WORK_RULE}</Text>
          {AGI_DOCTRINE.map((row) => (
            <View key={row.id} style={styles.doctrineRow}>
              <Text style={styles.doctrineTopic}>
                {row.topic.toUpperCase()} · {row.state}
              </Text>
              <Text style={styles.caption}>Traditional AI: {row.traditionalAi}</Text>
              <Text style={styles.bodyText}>MTI6 AGI World: {row.mti6AgiWorld}</Text>
              <Text style={styles.caption}>{row.basis}</Text>
            </View>
          ))}
          <Text style={styles.caption}>
            Full doctrine: docs/AGI-OPERATING-MODEL.md · UNKNOWN never zero · no single
            score · execution DISABLED.
          </Text>
        </View>
      ) : null}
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
  },
  heading: { color: colors.textPrimary, fontSize: fontSize.title, fontWeight: '700' },
  subhead: {
    color: colors.textSecondary,
    fontSize: fontSize.caption,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginTop: spacing.s2,
  },
  bodyText: { color: colors.textSecondary, fontSize: fontSize.body, lineHeight: 20 },
  caption: { color: colors.textMuted, fontSize: fontSize.caption, lineHeight: 17 },
  summonRow: { flexDirection: 'row', gap: spacing.s2 },
  input: {
    flex: 1,
    minHeight: touch.min,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    paddingHorizontal: spacing.s3,
    color: colors.textPrimary,
    fontSize: fontSize.body,
    backgroundColor: colors.panelRaised,
  },
  summonBtn: {
    minHeight: touch.min,
    minWidth: touch.min,
    justifyContent: 'center',
    paddingHorizontal: spacing.s3,
    borderWidth: 1,
    borderColor: colors.purpleAi,
    borderRadius: radius.card,
    backgroundColor: colors.panelRaised,
  },
  summonText: { color: colors.textPrimary, fontSize: fontSize.caption, fontWeight: '800' },
  starLine: {
    color: colors.textSecondary,
    fontSize: fontSize.caption,
    lineHeight: 17,
    borderWidth: 1,
    borderColor: colors.purpleAi,
    borderRadius: radius.card,
    padding: spacing.s3,
    backgroundColor: colors.panelRaised,
  },
  twoPane: { flexDirection: 'row', gap: spacing.s3, alignItems: 'flex-start' },
  pane: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s2 },
  districtCard: {
    minHeight: touch.min,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: spacing.s3,
    gap: spacing.s1,
    backgroundColor: colors.panelRaised,
    justifyContent: 'center',
  },
  districtCardActive: { borderColor: colors.blueElectric },
  districtName: { color: colors.textPrimary, fontSize: fontSize.caption, fontWeight: '800' },
  stateRecorded: { color: colors.blueElectric, fontSize: fontSize.floor, fontWeight: '700' },
  statePlanned: { color: colors.yellowCaution, fontSize: fontSize.floor, fontWeight: '700' },
  detail: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: spacing.s3,
    gap: spacing.s2,
    backgroundColor: colors.panelRaised,
    marginTop: spacing.s2,
  },
  detailTitle: { color: colors.textPrimary, fontSize: fontSize.caption, fontWeight: '800' },
  doctrineBtn: {
    minHeight: touch.min,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    paddingHorizontal: spacing.s3,
    backgroundColor: colors.panelRaised,
  },
  doctrineBtnText: { color: colors.textPrimary, fontSize: fontSize.caption, fontWeight: '800' },
  doctrine: { gap: spacing.s2 },
  neverFake: {
    color: colors.yellowCaution,
    fontSize: fontSize.caption,
    lineHeight: 17,
    borderWidth: 1,
    borderColor: colors.yellowCaution,
    borderRadius: radius.card,
    padding: spacing.s3,
  },
  doctrineRow: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: spacing.s3,
    gap: spacing.s1,
    backgroundColor: colors.panelRaised,
  },
  doctrineTopic: { color: colors.textPrimary, fontSize: fontSize.caption, fontWeight: '800' },
});
