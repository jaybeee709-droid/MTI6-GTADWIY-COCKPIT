import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { shellStyles } from './SectionShell';
import { colors } from '../theme/tokens';
import {
  EARNINGS_VIEW_CATEGORIES, EARNINGS_MAP_STYLES, EARNINGS_MAP_FILTERS,
  EARNINGS_BEACON_CLASSES, EARNINGS_SPECIAL_MODES, deriveBeacons, deriveCityBeacons,
} from '../../../packages/knowledge-data/src/earnings-map-modes';
import type { EarningsOpportunity } from '../../../packages/knowledge-data/src/earnings-world';

/**
 * Earnings World map modes — mobile parity card (Lane AA).
 * Same single-home registry as web; phone = tablet. Recorded
 * data only: beacons derive from recorded opportunities passed
 * by the screen (recorded opportunities; NONE_RECORDED named). Unavailable layers NOT_CONNECTED, never faked.
 * No new section/tab/count. 44px targets.
 */
export default function EarningsMapModesPanel({ records = [] }: { records?: EarningsOpportunity[] }) {
  const [style, setStyle] = useState('earnings-command');
  const beacons = deriveBeacons(records);
  const city = deriveCityBeacons(records);
  const active = EARNINGS_MAP_STYLES.find((s) => s.id === style);
  return (
    <View style={shellStyles.card}>
      <Text style={shellStyles.heading}>💰 Earnings World — Planet Opportunities</Text>
      <Text style={shellStyles.caption}>
        VIEW orb categories: {EARNINGS_VIEW_CATEGORIES.map((c) => `${c.label} ${c.state}`).join(' · ')}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {EARNINGS_MAP_STYLES.map((s) => (
          <Pressable key={s.id} onPress={() => setStyle(s.id)}
            accessibilityRole="button" accessibilityState={{ selected: style === s.id }}
            style={{
              minHeight: 44, justifyContent: 'center', borderRadius: 999, borderWidth: 1,
              borderColor: style === s.id ? colors.blueElectric : colors.border,
              paddingHorizontal: 12,
            }}>
            <Text style={{ color: colors.textPrimary, fontSize: 11 }}>
              {s.label}{s.isDefault ? ' ★' : ''} · {s.state}
            </Text>
          </Pressable>
        ))}
      </View>
      <Text style={shellStyles.caption}>{active?.note}</Text>
      <Text style={shellStyles.caption}>
        Filters: {EARNINGS_MAP_FILTERS.map((f) => `${f.label} ${f.state}`).join(' · ')}
      </Text>
      <Text style={shellStyles.caption}>
        Beacons: {EARNINGS_BEACON_CLASSES.map((b) =>
          `${b.label} ${beacons.byClass[b.id] === 0 ? 'NONE_RECORDED' : beacons.byClass[b.id]}`).join(' · ')}
      </Text>
      <Text style={shellStyles.caption}>
        City Mode: {city.clusters.length === 0
          ? 'NO_DATA — no city mini-world until recorded pins cluster'
          : city.clusters.map((c) => `${c.label} ${c.total}`).join(' · ')}
      </Text>
      <Text style={shellStyles.caption}>
        Modes: {EARNINGS_SPECIAL_MODES.map((m) => `${m.label} ${m.state}`).join(' · ')}
      </Text>
      <Text style={shellStyles.caption}>
        🎮 Free Roam lives on the World Map Engine section (web) → Yahawah's World exploration layer.
        Same Earth, different lens; unavailable layers named, never filled.
      </Text>
    </View>
  );
}
