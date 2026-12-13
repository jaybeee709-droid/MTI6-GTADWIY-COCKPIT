import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { shellStyles } from './SectionShell';
import { useResponsive } from '../theme/useResponsive';
import {
  BUSINESS_RELATIONSHIPS, BUSINESS_ROOMS, CATEGORY_SECTIONS,
  FREE_ROAM_LEVELS, ROOM_BLURBS, SPECIALIZED_STORES,
  freeRoamBreadcrumb, mapSummary, surfaceRule,
  type BusinessRelationship, type FreeRoamLevel, type WorldEngineSurface,
} from '../../../packages/knowledge-data/src/world-engine-map';

/** World Engine Map + Immersive Business Template on Expo.
 * Same shared contract as web; phone = tablet setup (columns
 * from the parity layout), 44px targets, honest NO_DATA /
 * NOT_CONNECTED, zero fake pins. Crypto stays separate. */
export default function WorldEngineMapPanel({ surface }: { surface: WorldEngineSurface }) {
  const layout = useResponsive();
  const rule = surfaceRule(surface);
  const [rels, setRels] = useState<BusinessRelationship[]>([]);
  const [earningsOnly, setEarningsOnly] = useState(surface === 'earnings');
  const [level, setLevel] = useState<FreeRoamLevel>('World');
  const [storeId, setStoreId] = useState(SPECIALIZED_STORES[0].id);
  const [room, setRoom] = useState<(typeof BUSINESS_ROOMS)[number]>('Lobby');
  const summary = useMemo(
    () => mapSummary([], { relationships: rels, earningsOnly }),
    [rels, earningsOnly]);
  const store = SPECIALIZED_STORES.find((s) => s.id === storeId) ?? SPECIALIZED_STORES[0];

  if (rule.mapKind === 'crypto-globe-ball') {
    return (
      <View style={shellStyles.card}>
        <Text style={shellStyles.heading}>Crypto Globe — separate, crypto-only</Text>
        <Text style={shellStyles.caption}>{rule.note}</Text>
      </View>
    );
  }

  const chip = (label: string, on: boolean, onPress: () => void) => (
    <Pressable key={label} accessibilityRole="button" accessibilityLabel={label}
      accessibilityState={{ selected: on }} onPress={onPress}
      style={[shellStyles.chip, { minHeight: 44 }]}>
      <Text style={shellStyles.chipText}>{on ? '▸ ' : ''}{label}</Text>
    </Pressable>
  );

  return (
    <View style={shellStyles.card}>
      <Text style={shellStyles.heading}>World Engine Map — {rule.label}</Text>
      <Text style={shellStyles.caption}>
        {summary.state} · engine {summary.engine} · {summary.pins} pins · {summary.recorded} recorded ·
        {' '}{layout.isTablet ? 'tablet' : 'phone'} layout, {layout.columns} column(s), same setup both.
        One master map everywhere; pins only from recorded businesses with recorded coordinates +
        provenance. {rule.note}
      </Text>
      <View style={shellStyles.chipRow}>
        {BUSINESS_RELATIONSHIPS.map((r) => chip(r.label, rels.includes(r.id), () =>
          setRels(rels.includes(r.id) ? rels.filter((x) => x !== r.id) : [...rels, r.id])))}
        {chip(`Earnings filter ${earningsOnly ? 'ON' : 'OFF'}`, earningsOnly,
          () => setEarningsOnly(!earningsOnly))}
      </View>
      <Text style={shellStyles.caption}>Free Roam: {freeRoamBreadcrumb({ level, labels: {} })}</Text>
      <View style={shellStyles.chipRow}>
        {FREE_ROAM_LEVELS.map((l) => chip(l, level === l, () => setLevel(l)))}
      </View>
      <Text style={shellStyles.caption}>
        NO_DATA — no recorded businesses yet, so zero pins. Nothing is invented to fill the map.
      </Text>
      <Text style={shellStyles.heading}>Immersive Business Template</Text>
      <Text style={shellStyles.caption}>Category &gt; {'{'} {CATEGORY_SECTIONS.join(' · ')} {'}'}</Text>
      <View style={shellStyles.chipRow}>
        {SPECIALIZED_STORES.map((s) => chip(s.label, storeId === s.id, () => setStoreId(s.id)))}
      </View>
      <View style={shellStyles.chipRow}>
        {BUSINESS_ROOMS.map((r) => chip(`${r} Room`, room === r, () => setRoom(r)))}
      </View>
      <Text style={shellStyles.caption}>
        {store.label} — {room}: {ROOM_BLURBS[room]} {store.guardrail} Bot-designed store shells
        land as DRAFT_OWNER_REVIEW with provenance, 0 inventory, 0 prices; bots prepare, Daniel decides.
      </Text>
    </View>
  );
}
