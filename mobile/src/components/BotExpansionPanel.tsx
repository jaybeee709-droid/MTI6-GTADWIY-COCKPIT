import React, { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { shellStyles } from './SectionShell';
import { useResponsive } from '../theme/useResponsive';
import { colors } from '../theme/tokens';
import {
  EXPANSION_BOTS, EXPANSION_SITEMAP, EXPANSION_STAGE_RULES,
  expansionSummary, generateExpansionFramework,
  validateCategoryCandidate, type ExpansionStage,
} from '../../../packages/knowledge-data/src/bot-expansion-engine';

/** Bot Expansion Engine on Expo. Same shared contract as web;
 *  phone = tablet setup (columns from the parity layout),
 *  44px targets, honest NO_DATA / NOT_CONNECTED / UNKNOWN.
 *  Framework generation stays locked until Daniel's approval
 *  is recorded; shells are empty, nothing is seeded. */
export default function BotExpansionPanel({ surface = 'earnings' }: { surface?: string }) {
  const layout = useResponsive();
  const [stage, setStage] = useState<ExpansionStage>('CATEGORY_DISCOVERED');
  const [label, setLabel] = useState('');
  const [provenance, setProvenance] = useState('');
  const [discoveredBy, setDiscoveredBy] = useState<string>('STAR');
  const [msg, setMsg] = useState<string | null>(null);
  const summary = useMemo(() => expansionSummary([]), []);
  const rule = EXPANSION_STAGE_RULES.find((s) => s.stage === stage) ?? EXPANSION_STAGE_RULES[0];

  const chip = (text: string, on: boolean, onPress: () => void) => (
    <Pressable key={text} accessibilityRole="button" accessibilityLabel={text}
      accessibilityState={{ selected: on }} onPress={onPress}
      style={[shellStyles.chip, { minHeight: 44 }]}>
      <Text style={shellStyles.chipText}>{on ? '▸ ' : ''}{text}</Text>
    </Pressable>
  );

  const propose = () => {
    const v = validateCategoryCandidate({ label, provenance, discoveredBy });
    if (!v.candidate) { setMsg(v.errors.join(' ')); return; }
    const fw = generateExpansionFramework(v.candidate);
    setMsg(fw.ok
      ? 'Framework generated as DRAFT_OWNER_REVIEW.'
      : `Candidate "${v.candidate.label}" recorded UNVERIFIED / DRAFT_OWNER_REVIEW. ${fw.errors.join(' ')} ` +
        'No framework, businesses, inventory or prices are created before Daniel approves.');
  };

  return (
    <View style={shellStyles.card}>
      <Text style={shellStyles.heading}>Bot Expansion Engine — {surface}</Text>
      <Text style={shellStyles.caption}>
        {summary.state} · discovery {summary.discoveryFeed} · earnings {summary.earnings} ·{' '}
        {summary.candidates} candidates recorded · {layout.isTablet ? 'tablet' : 'phone'} layout,{' '}
        {layout.columns} column(s), same setup both. New category → business database →
        opportunity engine → World Engine Map layer → knowledge base → immersive store →
        assign bots → present to Daniel. Framework only after recorded Daniel approval, empty
        shell, DRAFT_OWNER_REVIEW. STAR (he/him) coordinates; bots prepare only.
      </Text>
      <View style={shellStyles.chipRow}>
        {EXPANSION_STAGE_RULES.map((s, i) =>
          chip(`${i + 1}. ${s.label} · ${s.readiness}`, stage === s.stage, () => setStage(s.stage)))}
      </View>
      <Text style={shellStyles.caption}>
        {rule.label} — {rule.readiness} · disconnected: {rule.disconnectedState}. Gate: {rule.gate}
      </Text>
      <TextInput value={label} onChangeText={setLabel}
        placeholder="Category candidate" placeholderTextColor={colors.textMuted}
        accessibilityLabel="Category candidate" style={shellStyles.input} />
      <TextInput value={provenance} onChangeText={setProvenance}
        placeholder="Provenance (required)" placeholderTextColor={colors.textMuted}
        accessibilityLabel="Candidate provenance" style={shellStyles.input} />
      <View style={shellStyles.chipRow}>
        {EXPANSION_BOTS.map((b) => chip(b, discoveredBy === b, () => setDiscoveredBy(b)))}
        {chip('Daniel', discoveredBy === 'Daniel', () => setDiscoveredBy('Daniel'))}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Record candidate"
        onPress={propose} style={[shellStyles.chip, { minHeight: 44, justifyContent: 'center' }]}>
        <Text style={shellStyles.chipText}>RECORD CANDIDATE (UNVERIFIED — FRAMEWORK STAYS LOCKED)</Text>
      </Pressable>
      {msg ? <Text style={shellStyles.caption}>{msg}</Text> : null}
      <Text style={shellStyles.heading}>Universal dashboard sitemap — LIVE vs FRAMEWORK vs PLANNED</Text>
      {EXPANSION_SITEMAP.map((s) => (
        <Text key={s.surface} style={shellStyles.caption}>
          [{s.readiness}] {s.surface} — {s.note}
        </Text>
      ))}
    </View>
  );
}
