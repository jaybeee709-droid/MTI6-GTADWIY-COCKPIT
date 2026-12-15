import React, { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import { colors } from '../theme/tokens';
import TruthBlock from '../components/TruthBlock';
import { sectionById } from '../data/sections';
import { ENCYCLOPEDIA_COUNTS } from '../../../packages/knowledge-data/src/encyclopedia-core';
import {
  ENCYCLOPEDIA_LEVELS,
  ancestryOf,
  citationOf,
  descendantCensus,
  encyclopediaChildrenOf,
  provenanceOf,
  relatedOf,
  searchEncyclopedia,
  searchFacets,
  verificationChecklist,
  type EncyclopediaLevel,
} from '../../../packages/knowledge-data/src/encyclopedia-explorer';
import { depthHeadline } from '../../../packages/knowledge-data/src/encyclopedia-evidence-depth';
import { WORLD_ENGINE_STATS } from '../../../packages/knowledge-data/src/world-engine-data';
import {
  STAR_ACTOR,
  checkAccess,
  denialNote,
} from '../../../packages/knowledge-data/src/knowledge-gate';

const PAGE = 50;
type LevelFilter = EncyclopediaLevel | 'ALL';
const LEVEL_LABEL: Record<LevelFilter, string> = {
  ALL: 'All',
  FAMILY: 'Families',
  MAJOR_ACTIVITY: 'Majors',
  TYPE: 'Types',
  STRATEGY: 'Strategies',
  ACTION: 'Actions',
  SUB_ACTION: 'Sub-Actions',
};

/**
 * Encyclopedia depth (read-only, phone + tablet parity with web):
 * ranked multi-token search + level facets, tap-to-detail with
 * hierarchy breadcrumbs (Family › Major › Type › Strategy ›
 * Action › Sub-Action), provenance, descendant census, children
 * drill, related records, verification checklist and citation —
 * all derived by the shared explorer in packages/knowledge-data,
 * never copied into mobile. Every record stays UNVERIFIED until
 * evidence promotes it; a parent that does not resolve is shown
 * unresolved, never guessed. Reads pass the shared Knowledge
 * Layer gate first; a denied verdict shows the denial note,
 * never records.
 */
export default function EncyclopediaScreen() {
  const section = sectionById('encyclopedia');
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState<LevelFilter>('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const verdict = checkAccess(
    { actor: STAR_ACTOR, domain: 'encyclopedia', query: { kind: 'counts' }, by: 'owner' },
    {},
  );
  const allowed = verdict.verdict === 'ALLOWED';
  const search = useMemo(
    () => (allowed ? searchEncyclopedia(query, { level, limit: PAGE }) : null),
    [allowed, query, level],
  );
  const facets = useMemo(
    () => (allowed && query.trim() ? searchFacets(query) : null),
    [allowed, query],
  );
  const detail = useMemo(() => {
    if (!allowed || !selectedId) return null;
    const ancestry = ancestryOf(selectedId);
    const entry = ancestry.chain[ancestry.chain.length - 1];
    if (!entry) return null;
    const childrenAll = encyclopediaChildrenOf(entry.id);
    return {
      entry,
      ancestry,
      provenance: provenanceOf(entry),
      census: descendantCensus(entry.id),
      children: childrenAll.slice(0, 24),
      childTotal: childrenAll.length,
      related: relatedOf(entry.id),
      checklist: verificationChecklist(entry.id),
      citation: citationOf(entry.id),
    };
  }, [allowed, selectedId]);

  const chip = (id: LevelFilter) => (
    <Pressable
      key={id}
      onPress={() => setLevel(id)}
      accessibilityRole="button"
      accessibilityLabel={`Filter ${LEVEL_LABEL[id]}`}
      accessibilityState={{ selected: level === id }}
      style={[shellStyles.chip, level === id && { borderColor: colors.borderActive }]}
    >
      <Text style={shellStyles.chipText}>
        {LEVEL_LABEL[id]}
        {facets && id !== 'ALL' ? ` ${facets[id]}` : ''}
      </Text>
    </Pressable>
  );

  const recordRow = (id: string, title: string, caption: string) => (
    <Pressable
      key={id}
      onPress={() => setSelectedId(id)}
      accessibilityRole="button"
      accessibilityLabel={`Open record ${title}`}
      style={{ minHeight: 44, justifyContent: 'center' }}
    >
      <Text style={shellStyles.bodyText}>{title}</Text>
      <Text style={shellStyles.caption}>{caption}</Text>
    </Pressable>
  );

  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state="UNVERIFIED">
      <TruthBlock
        state="UNVERIFIED"
        note={`${ENCYCLOPEDIA_COUNTS.total} records (${ENCYCLOPEDIA_COUNTS.families} families, ${ENCYCLOPEDIA_COUNTS.majors} majors, ${ENCYCLOPEDIA_COUNTS.types} types, ${ENCYCLOPEDIA_COUNTS.strategies} strategies, ${ENCYCLOPEDIA_COUNTS.actions} actions, ${ENCYCLOPEDIA_COUNTS.subActions} sub-actions). All UNVERIFIED — import is not verification. World Engine frozen snapshot: ${WORLD_ENGINE_STATS.nodeCount} nodes / ${WORLD_ENGINE_STATS.edgeCount} edges (never merged with live counts).`}
      />
      {!allowed ? (
        <TruthBlock
          state="UNKNOWN"
          note={
            verdict.verdict === 'DENIED'
              ? denialNote(verdict.deniedFor, verdict.axis, 'encyclopedia')
              : verdict.reason
          }
        />
      ) : null}
      {allowed && detail ? (
        <View style={shellStyles.card}>
          <Pressable
            onPress={() => setSelectedId(null)}
            accessibilityRole="button"
            accessibilityLabel="Back to encyclopedia search"
            style={{ minHeight: 44, justifyContent: 'center' }}
          >
            <Text style={shellStyles.bodyText}>‹ Back to search</Text>
          </Pressable>
          <Text style={shellStyles.caption}>
            {detail.ancestry.chain.map((a) => a.title).join(' › ')}
            {detail.ancestry.unresolvedParent
              ? ` (parent ${detail.ancestry.unresolvedParent} unresolved — never guessed)`
              : ''}
          </Text>
          <Text style={shellStyles.bodyText}>{detail.entry.title}</Text>
          <Text style={shellStyles.caption}>
            {detail.entry.level} · UNVERIFIED · id {detail.entry.id}
          </Text>
          {detail.entry.definition ? (
            <Text style={shellStyles.bodyText}>{detail.entry.definition}</Text>
          ) : (
            <Text style={shellStyles.caption}>NO_DATA — no definition recorded for this record.</Text>
          )}
          {detail.provenance ? (
            <Text style={shellStyles.caption}>
              Source: {detail.provenance.batch} · {detail.provenance.sourceFile}
              {detail.provenance.artifactSha256
                ? ` · artifact SHA-256 ${detail.provenance.artifactSha256}`
                : ' · artifact hash not on record'}
              {'\n'}
              {detail.provenance.importNote} Identity anchor: UNKNOWN.
            </Text>
          ) : (
            <Text style={shellStyles.caption}>Provenance UNKNOWN for this level.</Text>
          )}
          <Text style={shellStyles.caption}>
            Descendants recorded: {detail.census.total}
            {Object.keys(detail.census.byLevel)
              .map((l) => ` · ${l} ${detail.census.byLevel[l]}`)
              .join('')}
          </Text>
          {detail.childTotal > 0 ? (
            <>
              <Text style={shellStyles.bodyText}>Children ({detail.childTotal})</Text>
              {detail.children.map((c) =>
                recordRow(c.id, c.title, `${c.level} - UNVERIFIED`),
              )}
              {detail.childTotal > detail.children.length ? (
                <Text style={shellStyles.caption}>
                  Showing {detail.children.length} of {detail.childTotal} — search to narrow.
                </Text>
              ) : null}
            </>
          ) : null}
          {detail.related.siblingTotal + detail.related.cousinTotal > 0 ? (
            <>
              <Text style={shellStyles.bodyText}>
                Related ({detail.related.siblingTotal} siblings, {detail.related.cousinTotal} cousins)
              </Text>
              {[...detail.related.siblings, ...detail.related.cousins]
                .slice(0, 12)
                .map((r) => recordRow(r.id, r.title, `${r.level} - UNVERIFIED`))}
            </>
          ) : null}
          <Text style={shellStyles.bodyText}>Verification checklist</Text>
          {detail.checklist.map((item) => (
            <Text key={item.key} style={shellStyles.caption}>
              {item.state} — {item.label}: {item.note}
            </Text>
          ))}
          {detail.citation ? (
            <Text style={shellStyles.caption}>{detail.citation}</Text>
          ) : null}
        </View>
      ) : null}
      {allowed && !detail && search ? (
        <View style={shellStyles.card}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search title, definition, id, ancestor..."
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Search Encyclopedia titles"
            returnKeyType="search"
            style={shellStyles.input}
          />
          <View style={shellStyles.chipRow}>
            {chip('ALL')}
            {ENCYCLOPEDIA_LEVELS.map((l) => chip(l))}
          </View>
          <Text style={shellStyles.caption}>
            {search.total} matching, showing {search.shown} — ranked, no score stored
          </Text>
          {search.results.map((r) =>
            recordRow(
              r.entry.id,
              r.entry.title,
              `${r.ancestorTitles.length ? r.ancestorTitles.join(' › ') + ' › ' : ''}${r.entry.level} - UNVERIFIED · ${r.childCount} children · ${r.descendantTotal} descendants${r.matchedIn.length ? ` · matched ${r.matchedIn.join('/')}` : ''}`,
            ),
          )}
          {search.total === 0 ? (
            <Text style={shellStyles.bodyText}>NO_DATA - no record matches.</Text>
          ) : null}
        </View>
      ) : null}
      {allowed ? (
        <View style={shellStyles.card}>
          <Text style={shellStyles.bodyText}>Evidence depth — class evidence only, nothing promoted</Text>
          <Text style={shellStyles.caption}>
            {(() => { const h = depthHeadline(null); return `${h.majorBearingWithEvidence}/${h.majorBearingTotal} major-bearing + ${h.stubsWithEvidence}/${h.stubsTotal} stub families carry mapping candidates (64 rows); NO_EVIDENCE: ${h.noEvidence.join(', ')}. Every record UNVERIFIED; promotion needs an owner ruling per record class.`; })()}
          </Text>
        </View>
      ) : null}
    </SectionShell>
  );
}
