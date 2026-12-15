import React from 'react';
import { Text, View } from 'react-native';
import { colors } from '../theme/tokens';
import {
  LEDGER_RECON_SOURCES, reconcileEarningsLedgers,
} from '../../../packages/knowledge-data/src/earnings-ledger-recon';

/** Mobile parity: earnings ledger reconciliation summary, same
 *  registry, no new section/tab/count. Mobile holds no payout
 *  records (web store), so recorded payouts read UNKNOWN here —
 *  never $0, never a mirrored balance. */
export default function EarningsLedgerReconPanel() {
  const recon = reconcileEarningsLedgers([], []);
  return (
    <View style={{ backgroundColor: '#0A1B3D', borderColor: '#1E3A6E', borderWidth: 1, borderRadius: 14, padding: 12, gap: 8 }}>
      <Text style={{ color: colors.gold, fontWeight: '700' }}>⚖ Earnings Ledger Reconciliation</Text>
      <Text style={{ color: '#B9D6FF', fontSize: 12 }}>
        One recorded-payout truth, reconciled by reference. Recorded payouts on mobile: UNKNOWN
        (records live in the web ledger) — never $0. Venture revenue UNKNOWN until recorded.
      </Text>
      <Text style={{ color: '#00B7FF', fontSize: 12 }}>
        {LEDGER_RECON_SOURCES.map((s) => `${s.label}: ${s.role.replace(/_/g, ' ')}`).join(' · ')}
      </Text>
      <Text style={{ color: colors.yellowCaution, fontSize: 12 }}>
        Owner-recorded payouts stay UNVERIFIED; green is verified only. {recon.ventureRevenue.length} ventures, revenue UNKNOWN.
      </Text>
    </View>
  );
}
