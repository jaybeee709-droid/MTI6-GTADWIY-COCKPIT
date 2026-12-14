import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, Pressable, Text, View } from 'react-native';
import { shellStyles } from './SectionShell';
import { colors, touch } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import {
  CANONICAL_TRIBE, EARNINGS_STARS, missionTodoSummary, pinStateLabel,
  type MissionTodo,
} from '../data/earningsImmersive';

interface CategoryRow {
  category: string; rule: string; state: string;
  records: number; pins: number; visits: number;
}
interface Props {
  categories: readonly CategoryRow[];
  missions: readonly MissionTodo[];
  selected: string;
  onVisit: (category: string) => void;
}

/**
 * Earnings Immersive (Expo, phone = tablet same setup): a smaller
 * World Engine Map representation in the centre — Earnings is a
 * category filter over the ONE master map, never a second map and
 * never the Crypto Globe — with grouped earnings stars around it
 * (two above, two below, metals branch). Every star/category is a
 * 44px target; tap opens the immersive detail below. Honest
 * NO_PINS / UNKNOWN / NO_DATA, colour law (blue = selected/focus,
 * violet = STAR identity, absence = steel/muted, green only for
 * verified profits — none claimed here, red never), no animation
 * at all so reduced-motion is honoured by construction and the
 * measured OS setting is shown. STAR is he/him; Tribe identities
 * are the canonical 12, assignment UNKNOWN until Daniel assigns.
 */
export default function EarningsImmersivePanel({ categories, missions, selected, onVisit }: Props) {
  const layout = useResponsive();
  const [starId, setStarId] = useState<string>('rentals-local');
  const [reduceMotion, setReduceMotion] = useState<boolean | null>(null);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => { if (live) setReduceMotion(v); });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { live = false; sub.remove(); };
  }, []);

  const star = EARNINGS_STARS.find((s) => s.id === starId) ?? EARNINGS_STARS[0];
  const row = categories.find((c) => c.category === selected);
  const todos = missionTodoSummary(missions);
  const totalPins = categories.reduce((n, c) => n + c.pins, 0);
  const mapSize = Math.round(Math.min(layout.globeSize * 0.55, layout.isTablet ? 300 : 220));

  const starChip = (id: string, label: string) => (
    <Pressable key={id} accessibilityRole="button" accessibilityLabel={`Earnings star ${label}`}
      accessibilityState={{ selected: starId === id }} onPress={() => setStarId(id)}
      style={[shellStyles.chip, { minHeight: touch.min, flexGrow: 1, alignItems: 'center' },
        starId === id && { borderColor: colors.borderActive }]}>
      <Text style={shellStyles.chipText}>{starId === id ? '★ ' : '☆ '}{label}</Text>
    </Pressable>
  );

  return (
    <View style={[shellStyles.card, { gap: 12 }]}>
      <Text style={shellStyles.heading}>Earnings Immersive — stars around the map</Text>
      <Text style={shellStyles.caption}>
        {layout.isTablet ? 'Tablet' : 'Phone'} ({layout.band}) — same setup both. Earnings filters
        the one World Engine Map; it is not a second map and not the Crypto Globe. Totals UNKNOWN
        (—), never zero. Reduced motion: {reduceMotion === null ? 'UNKNOWN (measuring)' : reduceMotion ? 'ON' : 'OFF'}
        {' '}— this panel runs no animation either way.
      </Text>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        {starChip(EARNINGS_STARS[0].id, EARNINGS_STARS[0].label)}
        {starChip(EARNINGS_STARS[1].id, EARNINGS_STARS[1].label)}
      </View>

      {/* Smaller World Engine Map representation, centre. Representation
          only: engine NOT_CONNECTED on mobile, zero invented places. */}
      <View accessible accessibilityLabel={`World Engine Map representation. ${pinStateLabel(totalPins)}. Engine not connected.`}
        style={{ alignSelf: 'center', width: mapSize, height: mapSize, borderRadius: mapSize / 2,
          borderWidth: 2, borderColor: colors.border, backgroundColor: colors.panelRaised,
          alignItems: 'center', justifyContent: 'center', padding: 16, gap: 4 }}>
        <Text style={[shellStyles.rowLabel, { textAlign: 'center', fontWeight: '700' }]}>
          World Engine Map
        </Text>
        <Text style={[shellStyles.caption, { textAlign: 'center' }]}>
          Earnings filter · engine NOT_CONNECTED
        </Text>
        <Text style={[shellStyles.caption, { textAlign: 'center', color: colors.steel }]}>
          {pinStateLabel(totalPins)}
        </Text>
        <Text style={[shellStyles.caption, { textAlign: 'center' }]}>Earnings total: UNKNOWN (—)</Text>
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        {starChip(EARNINGS_STARS[2].id, EARNINGS_STARS[2].label)}
        {starChip(EARNINGS_STARS[3].id, EARNINGS_STARS[3].label)}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {starChip(EARNINGS_STARS[4].id, EARNINGS_STARS[4].label)}
      </View>

      {/* Immersive detail for the tapped star */}
      <View style={[shellStyles.card, { borderColor: colors.borderActive }]}>
        <Text style={shellStyles.heading}>★ {star.label}</Text>
        <Text style={shellStyles.caption}>{star.blurb}</Text>
        {star.categories.length === 0 ? (
          <Text style={shellStyles.caption}>
            NO_DATA — no holdings recorded. Metals/gems/dealers/tokenized/vault detail is in the
            Hard Assets panel below on this same screen. A token is a claim, never the asset;
            physical in hand is the preferred end state.
          </Text>
        ) : star.categories.map((name) => {
          const c = categories.find((x) => x.category === name);
          return (
            <Pressable key={name} accessibilityRole="button"
              accessibilityLabel={`Open ${name} immersive detail`}
              accessibilityState={{ selected: selected === name }}
              onPress={() => onVisit(name)}
              style={[shellStyles.rowBetween, { minHeight: touch.min },
                selected === name && { borderLeftWidth: 3, borderLeftColor: colors.borderActive, paddingLeft: 8 }]}>
              <Text style={[shellStyles.rowLabel, { flex: 1 }]}>{selected === name ? '▸ ' : ''}{name}</Text>
              <Text style={shellStyles.caption}>
                {c ? `${c.rule} · ${c.state} · ${c.records} rec · ${c.pins} pin` : 'UNKNOWN'}
              </Text>
            </Pressable>
          );
        })}
        {row && star.categories.includes(row.category) ? (
          <Text style={shellStyles.caption}>
            Detail — {row.category}: {row.visits} recorded visit(s), {row.records} recorded
            opportunit{row.records === 1 ? 'y' : 'ies'} (UNVERIFIED), {pinStateLabel(row.pins)}.
            Amount UNKNOWN (—): no connected financial authority, so no figure is shown or implied.
            Record one with provenance in the form below; bots prepare, Daniel decides and signs.
          </Text>
        ) : null}
        <Text style={[shellStyles.caption, { color: colors.purpleAi }]}>
          STAR (he/him) guides this star; a Tribe principal assignment is UNKNOWN until Daniel
          assigns one of the canonical 12 ({CANONICAL_TRIBE.join(', ')}). No bot is shown working
          here, because none is connected to this panel.
        </Text>
      </View>

      {/* Mission to-dos summary — recorded activity only */}
      <View style={shellStyles.card}>
        <Text style={shellStyles.heading}>Mission to-dos — summary</Text>
        {todos.state === 'NO_DATA' ? (
          <Text style={shellStyles.caption}>NO_DATA — no missions recorded yet; none are invented.</Text>
        ) : (
          <>
            <Text style={shellStyles.caption}>
              {todos.done}/{todos.total} recorded done · {todos.open} open. Progress is recorded
              activity only — unmeasured progress is UNKNOWN, never a percentage.
            </Text>
            {missions.map((m) => (
              <View key={m.id} style={[shellStyles.rowBetween, { minHeight: touch.min }]}>
                <Text style={[shellStyles.rowLabel, { flex: 1 }]}>{m.done ? '✓ ' : '○ '}{m.label}</Text>
                <Text style={shellStyles.caption}>{m.progress}</Text>
              </View>
            ))}
            {todos.next ? (
              <Text style={shellStyles.caption}>Next open to-do: {todos.next.label} — Daniel completes it; a bot never marks one done.</Text>
            ) : null}
          </>
        )}
      </View>
    </View>
  );
}
