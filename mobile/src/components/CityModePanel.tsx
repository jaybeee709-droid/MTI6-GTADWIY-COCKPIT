import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors, touch } from '../theme/tokens';
import { shellStyles } from './SectionShell';
import {
  CITY_SECTIONS, CITY_SHELLS, SCRAPE_GLOBAL_STATE, SOURCE_LADDER, cityModeSummary,
} from '../../../packages/knowledge-data/src/city-mode';

/** Mobile parity: City Mode + scraping readiness, same registry,
 *  no new section/tab/count. Interiors NOT_CONNECTED. */
export default function CityModePanel() {
  const s = cityModeSummary();
  const [cityId, setCityId] = useState('new-york');
  const city = CITY_SHELLS.find((c) => c.id === cityId) ?? CITY_SHELLS[0];
  return (
    <View style={shellStyles.card}>
      <Text style={{ color: colors.gold, fontWeight: '700' }}>🏙 City Mode · Mini-Worlds</Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
        {s.cities} city shells · {s.recordedPlaces} recorded places · interiors {s.interiors} ·
        businesses NONE_RECORDED until sourced.
      </Text>
      <View style={shellStyles.chipRow}>
        {CITY_SHELLS.map((c) => (
          <Pressable key={c.id} onPress={() => setCityId(c.id)}
            style={{ minHeight: touch.min, justifyContent: 'center', paddingHorizontal: 12 }}>
            <Text style={{ color: c.id === cityId ? colors.blueElectric : colors.textSecondary, fontSize: 12 }}>{c.name}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{city.name} — {city.note}</Text>
      {city.recordedPlaces.map((p) => (
        <Text key={p} style={{ color: colors.textSecondary, fontSize: 12 }}>
          {p} · INTERIOR NOT_CONNECTED
        </Text>
      ))}
      {CITY_SECTIONS.map((sec) => (
        <Text key={sec.id} style={{ color: colors.textSecondary, fontSize: 12 }}>
          <Text style={{ color: colors.textPrimary, fontWeight: '600' }}>{sec.label}</Text> · {sec.state} — {sec.detail}
        </Text>
      ))}
      <Text style={{ color: colors.blueElectric, fontSize: 12 }}>
        Scraping readiness · global switch {SCRAPE_GLOBAL_STATE}
      </Text>
      {SOURCE_LADDER.map((r) => (
        <Text key={r.rung} style={{ color: colors.textSecondary, fontSize: 12 }}>{r.label} — {r.rule}</Text>
      ))}
    </View>
  );
}
