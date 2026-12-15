import React from 'react';
import { Pressable, Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import { sectionById, sections, type SectionDef } from '../data/sections';
import { useOpenSection } from '../navigation/useOpenSection';
import { ENCYCLOPEDIA_COUNTS } from '../../../packages/knowledge-data/src/encyclopedia-data';
import {
  MINING_KNOWLEDGE,
  MINING_KNOWLEDGE_CATEGORIES,
  MINING_KNOWLEDGE_DOMAIN_PROPOSAL,
} from '../../../packages/knowledge-data/src/mining-knowledge';

/**
 * Knowledge dedicated mobile route (census gap closed Dec 15, 2026 —
 * previously merged into Encyclopedia only). One Knowledge Layer,
 * many consumers: this screen is an index over the shared
 * registries, never a second copy. Encyclopedia records stay
 * UNVERIFIED; mining knowledge domain stays PROPOSED_NOT_WIRED
 * until the owner rules — no gate bypass from mobile.
 */
const DOMAINS: { id: string; label: string; state: string; sectionId?: string }[] = [
  { id: 'encyclopedia', label: 'Encyclopedia', state: 'UNVERIFIED records', sectionId: 'encyclopedia' },
  { id: 'worldEngine', label: 'World Engine', state: 'recorded nodes', sectionId: 'globe' },
  { id: 'lendingIntelligence', label: 'Lending Intelligence', state: 'observation only', sectionId: 'crypto-world' },
  { id: 'search', label: 'Search', state: 'manual origin on mobile', sectionId: 'globe' },
  { id: 'resourceEngine', label: 'Resource Engine', state: 'status only', sectionId: 'operations' },
  { id: 'financialExecution', label: 'Financial Execution', state: 'DENIED — no adapter, no read' },
];

export default function KnowledgeScreen() {
  const section = sectionById('knowledge');
  const openSection = useOpenSection();
  const open = (id?: string) => {
    const target: SectionDef | undefined = sections.find((s) => s.id === id);
    if (target) openSection(target);
  };
  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state={section.state}>
      <Text style={shellStyles.heading}>Knowledge Layer domains</Text>
      <View style={shellStyles.card}>
        {DOMAINS.map((d) => (
          <Pressable
            key={d.id}
            disabled={!d.sectionId}
            onPress={() => open(d.sectionId)}
            accessibilityRole="button"
            accessibilityState={{ disabled: !d.sectionId }}
            accessibilityLabel={`Knowledge domain ${d.label}`}
            style={{ minHeight: 44, justifyContent: 'center' }}
          >
            <View style={shellStyles.rowBetween}>
              <Text style={shellStyles.rowLabel}>{d.label}</Text>
              <Text style={shellStyles.rowValue}>{d.state}</Text>
            </View>
          </Pressable>
        ))}
      </View>
      <Text style={shellStyles.heading}>Encyclopedia backbone</Text>
      <View style={shellStyles.card}>
        <View style={shellStyles.rowBetween}>
          <Text style={shellStyles.rowLabel}>Records (UNVERIFIED)</Text>
          <Text style={shellStyles.rowValue}>{ENCYCLOPEDIA_COUNTS.total.toLocaleString()}</Text>
        </View>
        <View style={shellStyles.rowBetween}>
          <Text style={shellStyles.rowLabel}>Families / Majors</Text>
          <Text style={shellStyles.rowValue}>{ENCYCLOPEDIA_COUNTS.families} / {ENCYCLOPEDIA_COUNTS.majors}</Text>
        </View>
        <View style={shellStyles.rowBetween}>
          <Text style={shellStyles.rowLabel}>Types / Strategies / Actions / Sub-Actions</Text>
          <Text style={shellStyles.rowValue}>
            {ENCYCLOPEDIA_COUNTS.types} / {ENCYCLOPEDIA_COUNTS.strategies} / {ENCYCLOPEDIA_COUNTS.actions} / {ENCYCLOPEDIA_COUNTS.subActions}
          </Text>
        </View>
      </View>
      <Text style={shellStyles.heading}>Mining knowledge</Text>
      <Text style={shellStyles.bodyText}>
        {MINING_KNOWLEDGE.length} entries across {MINING_KNOWLEDGE_CATEGORIES.length} categories.
        Domain state: {MINING_KNOWLEDGE_DOMAIN_PROPOSAL.status} — owner ruling owed before STAR
        reads it through the Knowledge Layer gate.
      </Text>
      <TruthBlock
        state="UNVERIFIED"
        note="Knowledge here is recorded reference, not verified fact. DENIED is never shown as NO_DATA, and denials reveal no record identity."
      />
    </SectionShell>
  );
}
