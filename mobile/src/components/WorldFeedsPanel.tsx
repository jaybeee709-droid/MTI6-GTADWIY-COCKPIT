import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors, touch } from '../theme/tokens';
import { shellStyles } from './SectionShell';
import {
  WORLD_FEED_GAPS, WORLD_FEED_PROVIDERS, WORLD_FEED_RULES, worldFeedsCoverage,
  type FeedPlaceKind,
} from '../../../packages/knowledge-data/src/world-feeds-registry';
import {
  intelOpportunities, rankIntel,
} from '../../../packages/knowledge-data/src/intel-fabric';

/** Mobile parity (2026-12-19): World Feeds, same single-home
 *  registry web reads (packages/knowledge-data world-feeds-registry)
 *  — no copy, no drift, no new section (25/25 preserved).
 *  Public/authorized only: no private cams, no face recognition, no
 *  people tracking, no scraping. BLOCKED stays blocked (no ingest),
 *  LINK_OUT stays link-out, old = STALE, none = NO_FEED/GAP — no
 *  place is claimed LIVE without a measured fetch timestamp, and
 *  this panel fetches nothing. Intel line is prepare-only context:
 *  the top-ranked DEX/EARNING intel never turns a feed on. */
const KINDS: ('ALL' | FeedPlaceKind)[] = [
  'ALL', 'CITY', 'TOWN', 'PARK', 'STREET', 'WATERWAY', 'BRIDGE', 'PORT', 'LANDMARK',
];

export default function WorldFeedsPanel() {
  const cov = worldFeedsCoverage();
  const [kind, setKind] = useState<'ALL' | FeedPlaceKind>('ALL');
  const shown = WORLD_FEED_PROVIDERS.filter(
    (f) => kind === 'ALL' || f.kinds.includes(kind),
  );
  const intelTop = useMemo(() => rankIntel(intelOpportunities())[0], []);
  return (
    <View style={shellStyles.card}>
      <Text style={{ color: colors.gold, fontWeight: '700', fontSize: 16 }}>
        🌍 WORLD FEEDS — PUBLIC ONLY
      </Text>
      <Text style={shellStyles.caption}>
        Every city, town, park, street and waterway. NYC first, then world.{' '}
        {cov.providers} providers · {cov.blocked} BLOCKED · {cov.gaps} named gaps.{' '}
        {cov.note} NO FEED means no verified public camera there yet — never fake.
      </Text>
      <Text style={{ color: colors.yellowCaution, fontSize: 12, fontWeight: '600' }}>
        {WORLD_FEED_RULES.join(' · ')}
      </Text>
      {intelTop ? (
        <Text style={{ color: colors.purpleAi, fontSize: 12 }}>
          🧠 Intel context (prepare-only): top ranked {intelTop.title} ·{' '}
          {intelTop.lane} · {intelTop.truth} — intel never enables a feed,
          camera or execution.
        </Text>
      ) : null}
      <View style={shellStyles.chipRow}>
        {KINDS.map((k) => (
          <Pressable key={k} accessibilityRole="button"
            accessibilityLabel={`World feeds ${k}`}
            accessibilityState={{ selected: kind === k }}
            onPress={() => setKind(k)}
            style={[shellStyles.chip, { minHeight: touch.min },
              kind === k && { borderColor: colors.borderActive }]}>
            <Text style={shellStyles.chipText}>{k}</Text>
          </Pressable>
        ))}
      </View>
      {shown.length === 0 ? (
        <Text style={shellStyles.caption}>
          NO_FEED — no provider covers {kind} in the registry yet.
        </Text>
      ) : null}
      {shown.map((f) => (
        <View key={f.id}>
          <Text style={{ color: colors.textPrimary, fontWeight: '700', fontSize: 13 }}>
            {f.label} — {f.truth}
          </Text>
          <Text style={shellStyles.caption}>
            {f.region} · {f.kinds.join(' · ')} · {f.coverageNote}
          </Text>
          <Text style={shellStyles.caption}>
            Credit: {f.attribution}. {f.termsNote}
          </Text>
        </View>
      ))}
      {WORLD_FEED_GAPS.map((g) => (
        <View key={g.id}>
          <Text style={{ color: colors.yellowCaution, fontWeight: '700', fontSize: 13 }}>
            {g.label} — {g.truth}
          </Text>
          <Text style={shellStyles.caption}>{g.reason}</Text>
        </View>
      ))}
    </View>
  );
}
