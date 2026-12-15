import React, { useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import { shellStyles } from './SectionShell';
import { colors } from '../theme/tokens';
import {
  CLOUD_MINING_STANCE, MINING_DISCOVERY_PIPELINE, MINING_GIFT_ENTRIES,
  MINING_GIFT_TYPE_LABELS, miningGiftSummary,
  type MiningGiftEntry, type MiningGiftType,
} from '../../../packages/knowledge-data/src/mining-gift-discovery';

/**
 * Mining + Gift Quest Board — phone = tablet, same shared
 * contract as web (packages/knowledge-data
 * mining-gift-discovery). Catalogue ONLY: nothing installed,
 * joined or connected; official links open outside MTI6 and
 * Daniel installs/joins himself. All DISCOVERED, none VERIFIED
 * — green never renders here; gold = value/gifts, amber =
 * caution, violet = bot pipeline. Tap a card for the brief.
 */
export default function MiningGiftPanel() {
  const summary = miningGiftSummary();
  const [filter, setFilter] = useState<MiningGiftType | 'ALL'>('ALL');
  const [selected, setSelected] = useState<MiningGiftEntry | null>(null);
  const types = (Object.keys(MINING_GIFT_TYPE_LABELS) as MiningGiftType[])
    .filter((t) => summary.byType[t] > 0);
  const visible = MINING_GIFT_ENTRIES.filter((x) => filter === 'ALL' || x.type === filter);

  return (
    <View style={shellStyles.card}>
      <Text style={shellStyles.heading}>⛏ Mining + Gift Quest Board 🎁</Text>
      <Text style={shellStyles.caption}>
        Bots searched first. {summary.display}. Honest labels separate real mining from
        compute rental, bandwidth, social claims, faucets and gift apps. Tap a card for
        the brief; official links open outside MTI6.
      </Text>
      <Text style={[shellStyles.caption, { color: colors.yellowCaution }]}>
        Cloud-mining contracts catalogued: {CLOUD_MINING_STANCE.catalogued} — guaranteed
        returns are the documented scam shape.
      </Text>
      <View style={shellStyles.chipRow}>
        {(['ALL', ...types] as const).map((t) => (
          <Pressable key={t} onPress={() => setFilter(t)} style={shellStyles.chip}
            accessibilityRole="button" accessibilityState={{ selected: filter === t }}>
            <Text style={shellStyles.chipText}>
              {t === 'ALL' ? `ALL ${summary.total}` : `${t} ${summary.byType[t]}`}
            </Text>
          </Pressable>
        ))}
      </View>
      {visible.map((entry) => (
        <Pressable key={entry.id} onPress={() => setSelected(entry)}
          accessibilityRole="button"
          style={{
            borderWidth: 1, borderRadius: 14, padding: 12, gap: 4, minHeight: 44,
            borderColor: entry.type === 'CLOSED_DO_NOT_JOIN'
              ? colors.yellowCaution : colors.border,
            backgroundColor: colors.panel,
          }}>
          <Text style={{ color: colors.gold, fontSize: 10, fontWeight: '700' }}>
            {entry.type} · PREPARED · DISCOVERED
          </Text>
          <Text style={{ color: colors.textPrimary, fontSize: 15, fontWeight: '700' }}>
            {entry.name}
          </Text>
          <Text style={shellStyles.caption}>{entry.truth}</Text>
          <Text style={{ color: colors.gold, fontSize: 11 }}>
            {[...entry.currencies, ...entry.gifts].slice(0, 4).join(' · ') || 'Gift cards / cash'}
          </Text>
        </Pressable>
      ))}
      {selected ? (
        <View style={{
          borderWidth: 1, borderColor: colors.gold, borderRadius: 14,
          padding: 12, gap: 6,
        }}>
          <Text style={{ color: colors.textPrimary, fontSize: 16, fontWeight: '700' }}>
            {selected.name} — brief
          </Text>
          <Text style={shellStyles.caption}>{MINING_GIFT_TYPE_LABELS[selected.type]}</Text>
          <Text style={shellStyles.caption}>{selected.truth}</Text>
          <Text style={{ color: colors.gold, fontSize: 12 }}>
            Collects: {[...selected.currencies, ...selected.gifts].join(' · ') || 'UNKNOWN'}
          </Text>
          <Text style={shellStyles.caption}>Platforms: {selected.platforms.join(' · ')}</Text>
          <Text style={shellStyles.caption}>
            Payout evidence (DISCOVERED, not VERIFIED): {selected.payoutNote}
          </Text>
          <Text style={shellStyles.caption}>Real cost: {selected.costNote}</Text>
          {selected.riskNotes.map((r) => (
            <Text key={r} style={[shellStyles.caption, { color: colors.yellowCaution }]}>
              ⚠ {r}
            </Text>
          ))}
          <Text style={shellStyles.caption}>
            {selected.state} · {selected.joinState} · checked {selected.lastChecked}
          </Text>
          {selected.officialUrl ? (
            <Pressable onPress={() => { void Linking.openURL(selected.officialUrl as string); }}
              accessibilityRole="link"
              style={{
                minHeight: 44, borderRadius: 12, borderWidth: 1,
                borderColor: colors.blueDim, alignItems: 'center', justifyContent: 'center',
              }}>
              <Text style={{ color: colors.textPrimary, fontWeight: '700', fontSize: 12 }}>
                OFFICIAL SOURCE — OPENS OUTSIDE MTI6
              </Text>
            </Pressable>
          ) : (
            <Text style={{ color: colors.yellowCaution, fontWeight: '700', fontSize: 12 }}>
              NO JOIN LINK — CLOSED SERVICE, DO NOT DEPOSIT
            </Text>
          )}
          <Pressable onPress={() => setSelected(null)} accessibilityRole="button"
            style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={shellStyles.caption}>Close brief</Text>
          </Pressable>
        </View>
      ) : null}
      <Text style={[shellStyles.caption, { color: colors.purpleAi }]}>
        Bot pipeline: {MINING_DISCOVERY_PIPELINE.map((s) => s.stage).join(' → ')}.
        Bots prepare; Daniel alone installs or joins, outside MTI6.
      </Text>
    </View>
  );
}
