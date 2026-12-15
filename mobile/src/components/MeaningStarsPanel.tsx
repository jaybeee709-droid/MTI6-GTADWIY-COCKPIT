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
  type MeaningStarState,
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
  constellationOverlaps, parseStarQuery, recordedConstellationsFromGroups,
  resolveStarView, starFreshness, starMemberships,
  starRelationshipGraph, starRelationshipLines, summarizeStarUniverse,
  POSITIONAL_HUB_LABEL,
  type RecordedStarGroup, type StarQuery,
} from '../../../packages/knowledge-data/src/meaning-stars-depth';

/**
 * Recorded-registry wiring point (web parity, Dec 14). No recorded
 * star/group registry is connected on mobile yet, so both lists are
 * honestly empty and every quest count below reads UNKNOWN — never
 * a measured zero, never a padded sky. When a registry lands, hand
 * its recorded states/groups in here and the map, trace, pop-up
 * detail and quest counts light up from recorded data only.
 */
const REGISTRY_CONNECTED = false;
const RECORDED_STARS: readonly MeaningStarState[] = [];
const RECORDED_GROUPS: readonly RecordedStarGroup[] = [];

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
 *
 * Web parity (Dec 14): star map plotting recorded stars only
 * (display-only golden-angle layout, never geography), violet
 * trace lines for RECORDED constellations only, tap-a-star pop-up
 * detail with recorded relationship lines, trace-focus dimming
 * non-neighbours, constellation quest counts from recorded
 * memberships/overlaps. With no registry connected the map is an
 * honest empty sky (NO_DATA) and quest counts read UNKNOWN.
 */
export default function MeaningStarsPanel() {
  const layout = useResponsive();
  const [settings, setSettings] = useState<MeaningStarsSettings>(
    MEANING_STARS_SETTINGS_DEFAULT,
  );
  const [command, setCommand] = useState('');
  const [reply, setReply] = useState<string | null>(null);
  const [query, setQuery] = useState<StarQuery | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [trace, setTrace] = useState(true);
  const [viewedIds, setViewedIds] = useState<ReadonlySet<string>>(new Set());
  const [mapSize, setMapSize] = useState({ width: 0, height: 0 });
  const selectStar = (id: string | null) => {
    setSelectedId(id);
    if (id) setViewedIds((v) => new Set(v).add(id));
  };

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

  /* Recorded-only derivations (same shared contract as web). */
  const view = resolveStarView({
    states: RECORDED_STARS, density: settings.density,
    filter: settings.filter, query,
  });
  const visible = view.visible;
  const byId = new Map(RECORDED_STARS.map((s) => [s.starId, s]));
  const recorded = recordedConstellationsFromGroups(RECORDED_GROUPS);
  const memberships = starMemberships(recorded.constellations);
  const overlaps = constellationOverlaps(recorded.constellations);
  /* Recorded relationship graph (shared contract): edges only
   * from RECORDED constellations; unconnected registry reads
   * UNKNOWN in the quest tile below, never a measured zero. */
  const relationshipGraph = starRelationshipGraph(
    recorded.constellations, RECORDED_STARS);
  const selected = selectedId ? byId.get(selectedId) ?? null : null;
  const selectedRelations = selected
    ? starRelationshipLines(selected.starId, recorded.constellations, RECORDED_STARS)
    : null;
  /* Recorded neighbours only — same RECORDED constellation, never
   * a suggested relationship. */
  const relatedIds = new Set<string>();
  if (selected) {
    for (const c of recorded.constellations) {
      const ids = [c.hubStarId, ...c.memberStarIds];
      if (ids.includes(selected.starId)) ids.forEach((i) => relatedIds.add(i));
    }
  }
  /* Display layout only: deterministic golden-angle placement, so
   * the map is stable between opens. Position is NOT geography and
   * distance is NOT relationship strength — violet lines alone
   * carry the recorded relationship. */
  const starPos = new Map(visible.map((s, i) => {
    const angle = i * 2.399963;
    const radiusFrac = visible.length <= 1
      ? 0 : 0.14 + 0.34 * Math.sqrt((i + 0.5) / visible.length);
    return [s.starId, {
      x: 0.5 + radiusFrac * Math.cos(angle),
      y: 0.5 + radiusFrac * 0.82 * Math.sin(angle),
    }];
  }));
  /* Quest counts: measured only when a registry is connected;
   * until then UNKNOWN (amber caution), never a claimed zero. */
  const questValue = (n: number) => (REGISTRY_CONNECTED ? String(n) : 'UNKNOWN');
  const questTiles = [
    { id: 'constellations', label: 'Recorded constellations', value: questValue(recorded.constellations.length) },
    { id: 'memberships', label: 'Star memberships', value: questValue(memberships.length) },
    { id: 'overlaps', label: 'Recorded overlaps', value: questValue(overlaps.length) },
    { id: 'edges', label: 'Recorded relationship edges', value: questValue(relationshipGraph.edges.length) },
    { id: 'viewed', label: 'Viewed this session', value: String(viewedIds.size) },
  ];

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
            if (parsed.understood) {
              setQuery(parsed);
              update({ filter: parsed.filter });
            }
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
            settings.filter === f && !query,
            // Colour tap clears any STAR compound query (web parity:
            // a stale query never silently overrides a colour tap).
            () => { setQuery(null); update({ filter: f }); },
          ))}
      </View>
      {reply ? <Text style={styles.caption}>STAR: {reply}</Text> : null}
      <Text style={styles.caption}>
        Recorded stars shown: none wired on mobile yet (NOT_CONNECTED),
        so every colour filter honestly matches an empty recorded set.
      </Text>

      {/* Star map — recorded stars only. Violet lines join RECORDED
          constellations; layout is display-only, never geography. */}
      <View style={styles.rowBetween}>
        <Text style={styles.subhead}>★ Star Map — Recorded Relationships</Text>
        <View style={styles.chipRow}>
          {chip('trace', trace ? 'Trace ON' : 'Trace OFF', trace,
            () => setTrace((t) => !t))}
          {selected ? chip('clear-focus', 'Clear focus', false,
            () => selectStar(null)) : null}
        </View>
      </View>
      <View
        style={styles.starMap}
        accessibilityLabel="Meaning Stars map of recorded stars"
        onLayout={(e) => setMapSize({
          width: e.nativeEvent.layout.width,
          height: e.nativeEvent.layout.height,
        })}
      >
        <View style={[styles.mapRing, styles.mapRingOuter]} />
        <View style={[styles.mapRing, styles.mapRingInner]} />
        {mapSize.width > 0 ? recorded.constellations.flatMap((c) => {
          const hub = starPos.get(c.hubStarId);
          if (!hub) return [];
          const dim = trace && selected !== null
            && ![c.hubStarId, ...c.memberStarIds].includes(selected.starId);
          return c.memberStarIds.flatMap((m) => {
            const p = starPos.get(m);
            if (!p) return [];
            const x1 = hub.x * mapSize.width;
            const y1 = hub.y * mapSize.height;
            const dx = p.x * mapSize.width - x1;
            const dy = p.y * mapSize.height - y1;
            const length = Math.hypot(dx, dy);
            return [(
              <View
                key={`${c.id}-${m}`}
                style={[styles.traceLine, {
                  left: x1, top: y1, width: length,
                  opacity: dim ? 0.15 : 0.75,
                  transform: [
                    { translateX: -length / 2 },
                    { rotate: `${Math.atan2(dy, dx)}rad` },
                    { translateX: length / 2 },
                  ],
                }]}
              />
            )];
          });
        }) : null}
        {visible.length === 0 ? (
          <View style={styles.mapEmpty}>
            <Text style={styles.mapEmptyStar}>✦</Text>
            <Text style={styles.mapEmptyText}>
              NO_DATA — no recorded stars to plot on mobile yet.
              The sky stays honestly empty; nothing is invented
              to fill it.
            </Text>
          </View>
        ) : visible.map((s) => {
          const p = starPos.get(s.starId);
          if (!p) return null;
          const isSel = selectedId === s.starId;
          const dim = trace && selected !== null && !relatedIds.has(s.starId);
          return (
            <Pressable
              key={s.starId}
              accessibilityRole="button"
              accessibilityState={{ selected: isSel }}
              accessibilityLabel={`Star ${s.starId}, ${meaningStarColour(s.meaning).label}. Tap for recorded detail.`}
              onPress={() => selectStar(isSel ? null : s.starId)}
              style={[styles.mapStar, isSel && styles.mapStarSelected, {
                left: `${p.x * 100}%`, top: `${p.y * 100}%`,
                opacity: dim ? 0.3 : 1,
              }]}
            >
              <Text style={[styles.mapStarGlyph, { color: s.fill }]}>★</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.caption}>
        Layout is display-only (stable placement, not geography;
        distance is not strength). Violet lines join RECORDED
        constellations only — EXAMPLE_STRUCTURE is never drawn as
        fact. Tap a recorded star for its detail and relationships.
      </Text>

      {/* Constellation quest — recorded counts only, no XP/level. */}
      <Text style={styles.subhead}>✦ Constellation Quest</Text>
      <View style={styles.questRow}>
        {questTiles.map((t) => (
          <View key={t.id} style={styles.questTile}>
            <Text style={[
              styles.questValue,
              t.value === 'UNKNOWN' && styles.questValueUnknown,
            ]}>
              {t.value}
            </Text>
            <Text style={styles.questLabel}>{t.label}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.caption}>
        {REGISTRY_CONNECTED
          ? `${recorded.rejected.length} group(s) not yet drawable `
            + '(need positional hub + 2 recorded members — never padded). '
          : 'Quest counts UNKNOWN until a recorded registry connects '
            + 'on mobile — never 0, never padded. '}
        Viewed counts this session only and resets — no XP, level
        or streak. Recorded sky charted:{' '}
        {REGISTRY_CONNECTED && RECORDED_STARS.length > 0
          ? `${memberships.length}/${RECORDED_STARS.length} recorded `
            + 'star(s) in a recorded constellation.'
          : 'UNKNOWN — no recorded stars on this device yet (never 0%).'}
      </Text>
      <View
        style={styles.progressTrack}
        accessibilityRole="progressbar"
        accessibilityLabel={REGISTRY_CONNECTED && RECORDED_STARS.length > 0
          ? 'Recorded stars in a recorded constellation'
          : 'Recorded sky charted UNKNOWN — no recorded registry on mobile'}
      >
        {REGISTRY_CONNECTED && RECORDED_STARS.length > 0 ? (
          <View style={[styles.progressFill, {
            width: `${Math.min(100, (memberships.length / RECORDED_STARS.length) * 100)}%`,
          }]}
          />
        ) : null}
      </View>
      {recorded.constellations.length > 0 ? (
        <View style={styles.chipRow}>
          {recorded.constellations.map((c) => chip(
            c.id,
            `✦ ${c.label} · ${c.memberStarIds.length + 1} stars`,
            selectedId !== null
              && [c.hubStarId, ...c.memberStarIds].includes(selectedId),
            () => selectStar(c.hubStarId),
          ))}
        </View>
      ) : null}
      {overlaps.map((o) => (
        <Text key={`${o.aId}-${o.bId}`} style={styles.relationLine}>
          ✦ {o.line}
        </Text>
      ))}

      {/* Pop-up detail — recorded fields only, UNKNOWN where absent. */}
      {selected && selectedRelations ? (
        <View
          style={styles.detailCard}
          accessibilityLabel={`Recorded detail for ${selected.starId}`}
        >
          <View style={styles.rowBetween}>
            <Text style={styles.detailTitle}>
              <Text style={{ color: selected.fill }}>★</Text>
              {' '}{selected.starId}
            </Text>
            {chip('close-detail', '✕ Close', false, () => selectStar(null))}
          </View>
          <Text style={styles.caption}>
            {meaningStarColour(selected.meaning).label.toUpperCase()}
            {'\n'}RECORDED STATUS: {selected.status}
            {'\n'}CATEGORY: {selected.category} · PRIORITY: {selected.priority}
            {'\n'}FOUND BY: {selected.foundBy} · SOURCE: {selected.source}
            {'\n'}TIMESTAMP: {selected.timestamp} · FRESHNESS:{' '}
            {starFreshness(selected.timestamp, today).freshness} —{' '}
            {starFreshness(selected.timestamp, today).label}
          </Text>
          {selected.recordedAmount ? (
            <Text style={styles.yieldLine}>
              YIELD: {selected.recordedAmount.amount}{' '}
              {selected.recordedAmount.unit} (recorded,{' '}
              {selected.recordedAmount.source})
            </Text>
          ) : (
            <Text style={styles.caption}>
              YIELD: UNKNOWN — no sourced recorded amount.
            </Text>
          )}
          <Text style={styles.subhead}>
            Recorded Relationships · {selectedRelations.state}
          </Text>
          {selectedRelations.lines.map((l) => (
            <Text key={l} style={styles.relationLine}>✦ {l}</Text>
          ))}
          {relatedIds.size > 1 ? (
            <View style={styles.chipRow}>
              {[...relatedIds].filter((i) => i !== selected.starId).map((i) => {
                const n = byId.get(i);
                return chip(
                  `neighbour-${i}`,
                  n ? `★ ${n.starId}` : `★ ${i} (UNKNOWN)`,
                  false,
                  () => { if (n) selectStar(i); },
                );
              })}
            </View>
          ) : null}
        </View>
      ) : null}

      {showConstellations ? (
        <>
          <Text style={styles.subhead}>Constellations</Text>
          <Text style={styles.caption}>
            {example.label}: {example.hubStarId} (positional hub) · {example.memberStarIds.join(', ')}.
            State EXAMPLE_STRUCTURE ({constellationDrawState(example)}) —{' '}
            {example.provenance} {POSITIONAL_HUB_LABEL} Recorded constellations: NOT_CONNECTED.
          </Text>
          <Text style={styles.caption}>
            Recorded relationships on mobile: UNKNOWN (registry
            NOT_CONNECTED) — overlaps and memberships are never
            measured from the example shape, and an unconnected
            registry is never reported as a measured zero.{' '}
            {starRelationshipLines(example.hubStarId, [example], []).lines[0]}
          </Text>
        </>
      ) : null}

      <Text style={styles.subhead}>Recorded universe</Text>
      <Text style={styles.caption}>
        Recorded stars on this surface: UNKNOWN (registry
        NOT_CONNECTED — an unmeasured sky is never a claimed zero).{' '}
        {summarizeStarUniverse(RECORDED_STARS).note} Freshness/history
        display joins when a recorded registry is wired — UNKNOWN
        until then, never zero history claimed.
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
    minWidth: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.panel,
  },
  chipActive: {
    borderColor: colors.blueElectric,
    backgroundColor: colors.panelHigh,
  },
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
  /* Star map: black/navy sky, violet recorded-relationship trace,
   * cyan focus. Green/red never appear here as decoration — a
   * star glyph takes its recorded meaning colour only. */
  starMap: {
    height: 224,
    borderWidth: 1,
    borderColor: colors.purpleAi,
    borderRadius: radius.sheet,
    backgroundColor: '#050d21',
    overflow: 'hidden',
  },
  mapRing: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: 'rgba(0, 183, 255, 0.18)',
    borderRadius: 999,
    alignSelf: 'center',
  },
  mapRingOuter: { width: 300, height: 300, top: -38 },
  mapRingInner: { width: 180, height: 180, top: 22 },
  traceLine: {
    position: 'absolute',
    height: 1.5,
    backgroundColor: colors.purpleAi,
  },
  mapEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.s5,
    gap: spacing.s2,
  },
  mapEmptyStar: { color: colors.purpleAi, fontSize: 28 },
  mapEmptyText: {
    color: colors.textSecondary,
    fontSize: fontSize.caption,
    lineHeight: 17,
    textAlign: 'center',
  },
  mapStar: {
    position: 'absolute',
    width: 44,
    height: 44,
    marginLeft: -22,
    marginTop: -22,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapStarSelected: {
    borderWidth: 2,
    borderColor: colors.blueElectric,
    backgroundColor: 'rgba(0, 183, 255, 0.15)',
  },
  mapStarGlyph: { fontSize: 20 },
  questRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s2 },
  questTile: {
    flexGrow: 1,
    flexBasis: '22%',
    minHeight: 64,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    backgroundColor: colors.panel,
    padding: spacing.s3,
    gap: spacing.s1,
    justifyContent: 'center',
  },
  /* Gold = value: recorded quest counts. Amber = caution: UNKNOWN. */
  questValue: { color: colors.gold, fontSize: fontSize.title, fontWeight: '800' },
  questValueUnknown: { color: colors.yellowCaution, fontSize: fontSize.body },
  questLabel: { color: colors.textMuted, fontSize: fontSize.floor, lineHeight: 13 },
  progressTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.blueElectric,
  },
  relationLine: {
    color: '#e6dcff',
    fontSize: fontSize.caption,
    lineHeight: 17,
  },
  detailCard: {
    borderWidth: 1,
    borderColor: colors.blueElectric,
    borderRadius: radius.sheet,
    backgroundColor: '#0a1428',
    padding: spacing.s4,
    gap: spacing.s3,
  },
  detailTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.title,
    fontWeight: '800',
    flexShrink: 1,
  },
  yieldLine: { color: colors.gold, fontSize: fontSize.caption, lineHeight: 17 },
});
