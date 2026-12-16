import React, { useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import { shellStyles } from './SectionShell';
import { colors, touch } from '../theme/tokens';
import {
  EARNING_CATEGORY_LABELS, EARNING_SOURCES, FLAGGED_SCAM_SHAPES,
  earningSourcesSummary, type EarningCategory,
} from '../../../packages/knowledge-data/src/earning-sources';
import { earningCatalogueDepth } from '../../../packages/knowledge-data/src/earning-catalogue-depth';

/**
 * Every Earning Source — phone = tablet, same shared contract as
 * web (packages/knowledge-data earning-sources). Every entry
 * DISCOVERED, none verified; bots catalogue/prepare, owner joins
 * himself via official links. No new section/tab/count. 44px.
 */
export default function EarningSourcesPanel() {
  const summary = earningSourcesSummary();
  const depth = earningCatalogueDepth();
  const categories = (Object.keys(EARNING_CATEGORY_LABELS) as EarningCategory[])
    .filter((c) => (summary.byCategory[c] ?? 0) > 0);
  const [filter, setFilter] = useState<EarningCategory | 'ALL'>('ALL');
  const shown = filter === 'ALL'
    ? EARNING_SOURCES
    : EARNING_SOURCES.filter((s) => s.category === filter);

  return (
    <View style={shellStyles.card}>
      <Text style={shellStyles.heading}>
        Every Earning Source — {summary.total} catalogued
      </Text>
      <Text style={shellStyles.bodyText}>
        {summary.joinableByOwner} joinable by you · {summary.closedDoNotJoin} closed
        do-not-join · 0 verified. Bots prepare; you join yourself. No amounts promised.
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {(['ALL', ...categories] as const).map((c) => (
          <Pressable key={c} onPress={() => setFilter(c)}
            style={{
              minHeight: touch.min, justifyContent: 'center',
              borderWidth: 1, borderRadius: 999, paddingHorizontal: 12,
              borderColor: filter === c ? colors.gold : colors.border,
            }}>
            <Text style={{ color: filter === c ? colors.gold : colors.textMuted, fontSize: 11, fontWeight: '600' }}>
              {c === 'ALL' ? `All · ${summary.total}` : `${EARNING_CATEGORY_LABELS[c]} · ${summary.byCategory[c]}`}
            </Text>
          </Pressable>
        ))}
      </View>
      {/* Catalogue depth beyond #9: same shared preparation
          queue as web, after Fetch parked as #10 elsewhere.
          Preparation order only, profitability UNKNOWN. */}
      <Text style={{ ...shellStyles.heading, marginTop: 16 }}>
        Next members after Fetch — preparation queue
      </Text>
      <Text style={shellStyles.bodyText}>
        Walkthroughs #1–#9 built; Fetch parked as #10 in its own lane, not
        queued here. {depth.queueEligible} of {depth.total} catalogued members
        are eligible for preparation after it. Every member below is
        DISCOVERED, none verified, profitability UNKNOWN, no amounts
        promised. Observation-only, NOT_CONNECTED; you join yourself only
        after verifying current terms on the official site. Never deposit,
        never gamble, never spend to earn faster.
      </Text>
      {depth.queue.map((q) => (
        <View key={q.id} style={{ marginTop: 10, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8 }}>
          <Text style={{ color: colors.textPrimary, fontSize: 13, fontWeight: '600' }}>
            #{q.prepOrder} {q.name} · {EARNING_CATEGORY_LABELS[q.category]}
          </Text>
          <Text style={{ color: colors.yellowCaution, fontSize: 11, fontWeight: '600' }}>
            DISCOVERED · profitability UNKNOWN · {q.phoneRunnableRecorded ? 'Android recorded' : 'Web recorded — phone use UNVERIFIED'}{q.spendRequiredRecorded ? ' · spend-required shape' : ' · no spend recorded'}
          </Text>
          <Text style={{ color: colors.gold, fontSize: 11 }}>
            Recorded payout route: {q.payoutRouteRecorded}
          </Text>
          <Text style={shellStyles.bodyText}>
            {q.whyNext[0]} Eligibility recorded: {q.eligibilityRecorded}.
          </Text>
          {q.riskFlags.map((r) => (
            <Text key={r} style={{ color: colors.yellowCaution, fontSize: 11 }}>⚠ {r}</Text>
          ))}
        </View>
      ))}
      {shown.map((s) => (
        <View key={s.id} style={{ marginTop: 12, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10 }}>
          <Text style={{ color: colors.textPrimary, fontSize: 13, fontWeight: '600' }}>
            {s.name} · {EARNING_CATEGORY_LABELS[s.category]}
          </Text>
          <Text style={{ color: s.state === 'CLOSED_DO_NOT_JOIN' ? colors.yellowCaution : colors.yellowCaution, fontSize: 11, fontWeight: '600' }}>
            {s.state === 'CLOSED_DO_NOT_JOIN' ? 'CLOSED — DO NOT JOIN' : s.state}
          </Text>
          <Text style={shellStyles.bodyText}>{s.description}</Text>
          <Text style={{ color: colors.gold, fontSize: 11 }}>Payouts: {s.payouts}</Text>
          <Text style={shellStyles.bodyText}>{s.platform} · {s.eligibility}</Text>
          {s.riskFlags.map((r) => (
            <Text key={r} style={{ color: colors.yellowCaution, fontSize: 11 }}>⚠ {r}</Text>
          ))}
          {s.state !== 'CLOSED_DO_NOT_JOIN' && s.officialUrl ? (
            <Pressable onPress={() => Linking.openURL(s.officialUrl)}
              style={{ minHeight: touch.min, justifyContent: 'center' }}>
              <Text style={{ color: colors.blueElectric, fontSize: 12, fontWeight: '600' }}>
                Official site ↗
              </Text>
            </Pressable>
          ) : null}
        </View>
      ))}
      <Text style={{ ...shellStyles.heading, marginTop: 16 }}>
        Flagged scam shapes — never catalogued
      </Text>
      {FLAGGED_SCAM_SHAPES.map((f) => (
        <Text key={f.shape} style={shellStyles.bodyText}>
          {f.shape}. {f.why}
        </Text>
      ))}
    </View>
  );
}
