import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors, touch } from '../theme/tokens';
import { shellStyles } from './SectionShell';
import {
  ALLOWANCE_MODULES, WALLET_DEPTH3_LADDER, historySeries, starDraftReview,
  walletDepth3Summary, makeIntentDraft,
} from '../../../packages/knowledge-data/src/wallet-depth3';

/** Mobile parity: Wallet Depth 3 watch-only, same registry, no new
 *  section/tab/count. Ships NOT_CONNECTED; EXECUTE disabled; address
 *  book / snapshots / drafts are prepared on web (owner-entered
 *  public data) — mobile shows the honest state, never invented
 *  balances. 44px touch.min chips. */
export default function WalletDepth3Panel() {
  const s = walletDepth3Summary();
  const series = historySeries([]);
  const [moduleId, setModuleId] = useState(ALLOWANCE_MODULES[0].id);
  const mod = ALLOWANCE_MODULES.find((m) => m.id === moduleId) ?? ALLOWANCE_MODULES[0];
  const probe = makeIntentDraft({ intentType: 'SEND' }, 0);
  const starLine = 'draft' in probe ? starDraftReview(probe.draft) : '';
  return (
    <View style={shellStyles.card}>
      <Text style={{ color: colors.gold, fontWeight: '700' }}>👛 Wallet Depth 3 — Watch Only</Text>
      <Text style={{ color: colors.yellowCaution, fontSize: 12 }}>
        {s.state} · EXECUTE DISABLED · owner controls money leaving
      </Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
        Address book prepare · recorded-snapshot history ({series.verdict.replace(/_/g, ' ')}) ·
        allowance education · unsigned intent drafts. Value: {s.valueState} — never $0 for missing data.
      </Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{WALLET_DEPTH3_LADDER}</Text>
      <View style={shellStyles.chipRow}>
        {ALLOWANCE_MODULES.map((m) => (
          <Pressable key={m.id} accessibilityRole="button" accessibilityLabel={m.title}
            accessibilityState={{ selected: moduleId === m.id }} onPress={() => setModuleId(m.id)}
            style={[shellStyles.chip, { minHeight: touch.min }, moduleId === m.id && { borderColor: colors.borderActive }]}>
            <Text style={{ color: colors.textPrimary, fontSize: 12 }}>{m.title}</Text>
          </Pressable>
        ))}
      </View>
      {mod.lines.map((line, i) => (
        <Text key={i} style={{ color: colors.textSecondary, fontSize: 12 }}>• {line}</Text>
      ))}
      <Text style={{ color: colors.purpleAi, fontSize: 12 }}>⭐ STAR: {starLine}</Text>
      <Text style={{ color: colors.yellowCaution, fontSize: 12 }}>
        Education only — MTI6 never approves or revokes. Public addresses only; never a seed phrase or private key.
      </Text>
    </View>
  );
}
