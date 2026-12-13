import React, { useMemo, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import { colors } from '../theme/tokens';
import TruthBlock from '../components/TruthBlock';
import { sectionById } from '../data/sections';
import {
  ENCYCLOPEDIA_COUNTS,
  ENCYCLOPEDIA_INDEX,
} from '../../../packages/knowledge-data/src/encyclopedia-data';
import { WORLD_ENGINE_STATS } from '../../../packages/knowledge-data/src/world-engine-data';
import {
  STAR_ACTOR,
  checkAccess,
  denialNote,
} from '../../../packages/knowledge-data/src/knowledge-gate';

const PAGE = 50;

/**
 * Encyclopedia Layer 1 (read-only): canonical records from the
 * shared @mti6/knowledge-data home — never copied into mobile.
 * Every record is UNVERIFIED until evidence promotes it.
 * Reads pass the shared 7-step Knowledge Layer gate first
 * (same checkAccess core as web; mobile passes no registry
 * rows, so defaults apply, and no Angel hooks are wired).
 * A denied verdict shows the denial note, never records.
 */
export default function EncyclopediaScreen() {
  const section = sectionById('encyclopedia');
  const [query, setQuery] = useState('');
  const verdict = checkAccess(
    { actor: STAR_ACTOR, domain: 'encyclopedia', query: { kind: 'counts' }, by: 'owner' },
    {},
  );
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all = q
      ? ENCYCLOPEDIA_INDEX.filter((e) => e.title.toLowerCase().includes(q))
      : ENCYCLOPEDIA_INDEX;
    return { total: all.length, page: all.slice(0, PAGE) };
  }, [query]);
  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state="UNVERIFIED">
      <TruthBlock
        state="UNVERIFIED"
        note={`${ENCYCLOPEDIA_COUNTS.total} records (${ENCYCLOPEDIA_COUNTS.families} families, ${ENCYCLOPEDIA_COUNTS.majors} majors, ${ENCYCLOPEDIA_COUNTS.types} types, ${ENCYCLOPEDIA_COUNTS.strategies} strategies, ${ENCYCLOPEDIA_COUNTS.actions} actions). All UNVERIFIED. World Engine frozen snapshot: ${WORLD_ENGINE_STATS.nodeCount} nodes / ${WORLD_ENGINE_STATS.edgeCount} edges (never merged with live counts).`}
      />
      {verdict.verdict !== 'ALLOWED' ? (
        <TruthBlock
          state="UNKNOWN"
          note={
            verdict.verdict === 'DENIED'
              ? denialNote(verdict.deniedFor, verdict.axis, 'encyclopedia')
              : verdict.reason
          }
        />
      ) : null}
      {verdict.verdict === 'ALLOWED' ? (
      <View style={shellStyles.card}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search titles..."
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Search Encyclopedia titles"
          returnKeyType="search"
          style={shellStyles.input}
        />
        <Text style={shellStyles.caption}>
          {results.total} matching, showing {results.page.length}
        </Text>
        {results.page.map((e) => (
          <View key={e.id}>
            <Text style={shellStyles.bodyText}>{e.title}</Text>
            <Text style={shellStyles.caption}>{e.level} - UNVERIFIED</Text>
          </View>
        ))}
        {results.total === 0 ? <Text style={shellStyles.bodyText}>NO_DATA - no title matches.</Text> : null}
      </View>
      ) : null}
    </SectionShell>
  );
}
