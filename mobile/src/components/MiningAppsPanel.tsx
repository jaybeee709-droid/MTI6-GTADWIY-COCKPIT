import React, { useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import { shellStyles } from './SectionShell';
import { colors, touch } from '../theme/tokens';
import {
  MINING_APP_CARDS, MINING_QUEST_LADDER, miningAppsSummary,
} from '../../../packages/knowledge-data/src/mining-apps';

/**
 * Mining + gift apps — phone = tablet, same shared contract
 * as web (packages/knowledge-data mining-apps). Catalogue +
 * quest ladder + owner action links out. Bots never sign
 * up, install, mine or connect wallets; owner joins himself.
 * Earnings evidence recording lives on web today — mobile
 * reads UNKNOWN, never $0. 44px targets.
 */
export default function MiningAppsPanel({ surface }: { surface: 'crypto' | 'earnings' }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const summary = miningAppsSummary([]);
  return (
    <View style={shellStyles.card}>
      <Text style={shellStyles.heading}>
        MINING STORE — {surface === 'crypto' ? 'CRYPTO WORLD' : 'EARNINGS WORLD'}
      </Text>
      <Text style={shellStyles.caption}>{summary.display}</Text>
      <Text style={shellStyles.caption}>
        Quest: {MINING_QUEST_LADDER.map((s) => s.stage.replace(/_/g, ' ')).join(' → ')}
      </Text>
      {MINING_APP_CARDS.map((entry) => {
        const closed = entry.joinState === 'DO_NOT_JOIN';
        const open = openId === entry.id;
        return (
          <View key={entry.id} style={{ marginTop: 8 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              onPress={() => setOpenId(open ? null : entry.id)}
              style={{ minHeight: touch.min, justifyContent: 'center' }}>
              <Text style={{ color: closed ? colors.yellowCaution : colors.gold, fontSize: 13 }}>
                {entry.name} · {entry.type.replace(/_/g, ' ')} · DISCOVERED
                {closed ? ' · DO NOT JOIN' : ''}
                {entry.ownerEligibility === 'REPORTED_EXCLUDED_US' ? ' · US EXCLUSION REPORTED' : ''}
              </Text>
            </Pressable>
            {open ? (
              <View>
                <Text style={shellStyles.caption}>{entry.truth}</Text>
                <Text style={shellStyles.caption}>
                  {[...entry.currencies, ...entry.gifts].join(' · ') || 'NO PAYOUT ROUTE RECORDED'}
                </Text>
                <Text style={{ color: colors.yellowCaution, fontSize: 12 }}>{entry.riskHeadline}</Text>
                {entry.officialUrl && !closed ? (
                  <Pressable
                    accessibilityRole="link"
                    onPress={() => Linking.openURL(entry.officialUrl as string)}
                    style={{ minHeight: touch.min, justifyContent: 'center' }}>
                    <Text style={{ color: colors.blueElectric, fontSize: 13 }}>
                      OWNER ACTION — OPEN OFFICIAL SITE, JOIN YOURSELF
                    </Text>
                  </Pressable>
                ) : (
                  <Text style={{ color: colors.yellowCaution, fontSize: 12 }}>NO JOIN LINK — CLOSED WARNING ONLY</Text>
                )}
              </View>
            ) : null}
          </View>
        );
      })}
      <Text style={shellStyles.caption}>
        Recorded earnings: UNKNOWN on mobile — record evidence on web. Absence is never $0.
      </Text>
    </View>
  );
}
