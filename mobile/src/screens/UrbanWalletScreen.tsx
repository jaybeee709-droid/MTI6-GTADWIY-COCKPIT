import React from 'react';
import { Pressable, Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import { sectionById, sections } from '../data/sections';
import { useOpenSection } from '../navigation/useOpenSection';

/**
 * Urban Wallet mobile counterpart (census gap closed Dec 15, 2026 —
 * previously split between Positions and Accounts with no wallet
 * surface). Mirrors the web Urban Wallet section names only.
 * READ-ONLY / DISABLED by design: no bank, custodian, wallet, or
 * ledger feed is connected, so every balance is UNAVAILABLE,
 * never zero; no settlement rail is claimed or execute-ready;
 * CAN_EXECUTE=false. Watch-only until the owner connects a
 * public address himself.
 */
const WALLET_SECTIONS = [
  'Overview',
  'Cash',
  'Black Cards',
  'Accounts',
  'Rewards',
  'Gift Cards',
  'Transactions',
  'Transfers / Settlement Rails',
  'Budgeting',
  'Financial Intelligence',
] as const;

export default function UrbanWalletScreen() {
  const section = sectionById('urban-wallet');
  const openSection = useOpenSection();
  const jump = (id: string) => {
    const target = sections.find((s) => s.id === id);
    if (target) openSection(target);
  };
  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state={section.state}>
      <TruthBlock
        state="NOT_CONNECTED"
        note="No account feed is connected, so no balance was checked. UNAVAILABLE means not connected — never a zero balance. Execution is disabled; bots prepare, owner signs."
      />
      <View style={shellStyles.card}>
        <View style={shellStyles.rowBetween}>
          <Text style={shellStyles.rowLabel}>Total liquid balance</Text>
          <Text style={shellStyles.rowValue}>UNAVAILABLE</Text>
        </View>
        <View style={shellStyles.rowBetween}>
          <Text style={shellStyles.rowLabel}>Wallets connected</Text>
          <Text style={shellStyles.rowValue}>—</Text>
        </View>
        <View style={shellStyles.rowBetween}>
          <Text style={shellStyles.rowLabel}>Settlement rails</Text>
          <Text style={shellStyles.rowValue}>READ-ONLY / DISABLED</Text>
        </View>
      </View>
      <Text style={shellStyles.heading}>Wallet sections</Text>
      <View style={shellStyles.card}>
        {WALLET_SECTIONS.map((name) => (
          <View key={name} style={[shellStyles.rowBetween, { minHeight: 44 }]}>
            <Text style={shellStyles.rowLabel}>{name}</Text>
            <Text style={shellStyles.rowValue}>NOT_CONNECTED</Text>
          </View>
        ))}
      </View>
      <Pressable
        onPress={() => jump('positions')}
        accessibilityRole="button"
        accessibilityLabel="Open Positions and Assets"
        style={{ minHeight: 44, justifyContent: 'center' }}
      >
        <Text style={shellStyles.bodyText}>Positions & Assets →</Text>
      </Pressable>
      <Pressable
        onPress={() => jump('accounts')}
        accessibilityRole="button"
        accessibilityLabel="Open Accounts and Finance"
        style={{ minHeight: 44, justifyContent: 'center' }}
      >
        <Text style={shellStyles.bodyText}>Accounts & Finance →</Text>
      </Pressable>
    </SectionShell>
  );
}
