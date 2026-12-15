import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, fontSize, spacing, touch } from '../theme/tokens';
import BubbleRail, { shellLayers } from './BubbleRail';
import { sections, sectionById, type SectionDef } from '../data/sections';
import { searchGate } from '../../../packages/knowledge-data/src/parity-surface';
import {
  deepSearch,
  mobileSectionForSearchHit,
  type DeepSearchResult,
  type SearchHit as DeepHit,
} from '../../../packages/knowledge-data/src/global-search';

interface Props {
  title: string;
  onAccounts: () => void;
  onOpenSection?: (section: SectionDef) => void;
}

const SECTION_IDS = sections.map((s) => s.id);
/* Section accents for the screen kind (colour law; search
 * grants no green — a hit is a record, not a verification). */
const SECTION_ACCENT: Record<string, string> = {
  globe: '#00B7FF', 'crypto-world': '#00B7FF', 'bot-ops': '#8B5CFF',
  opportunities: '#D4AF37', earnings: '#D4AF37', positions: '#D4AF37',
  encyclopedia: '#8B5CFF', operations: '#C8CFD8', accounts: '#D4AF37',
  security: '#8B5CFF', settings: '#C8CFD8',
};

/** Local Universal Search over recorded canonical records only:
 *  deck sections, the 58 Crypto workspaces, canonical-60
 *  Encyclopedia (UNVERIFIED imports). No web/bot research is
 *  wired on mobile — that stays honestly labelled, never
 *  simulated. STAR mic: voice NOT_CONNECTED, disabled. */
export function searchLocalRecords(query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: SearchHit[] = [];
  for (const s of sections) {
    if (`${s.title} ${s.subtitle}`.toLowerCase().includes(q)) {
      hits.push({ id: `section:${s.id}`, label: s.title, kind: 'SECTION', detail: s.subtitle, section: s });
    }
  }
  for (const w of CRYPTO_WORKSPACES) {
    if (`${w.title} ${w.id}`.toLowerCase().includes(q)) {
      hits.push({
        id: `workspace:${w.id}`, label: w.title, kind: 'CRYPTO WORKSPACE',
        detail: `${w.status} · execution DISABLED${w.gated ? ' · OWNER_GATED' : ''} · opens Crypto World`,
        section: sections.find((x) => x.id === 'crypto-world'),
      });
    }
  }
  for (const r of encyclopediaSearch(q, 'ALL').rows) {
    hits.push({
      id: `encyclopedia:${r.id}`, label: r.title, kind: 'ENCYCLOPEDIA',
      detail: `UNVERIFIED import · ${r.family} · opens Encyclopedia`,
      section: sections.find((x) => x.id === 'encyclopedia'),
    });
  }
  return hits.slice(0, 8);
/** Mobile deepSearch parity (Lane 10, 2026-12-15): the SAME
 *  shared deepSearch the web runs — sections, 58 DEX
 *  workspaces, 2,784 encyclopedia (UNVERIFIED), 7 Angels, 12
 *  Tribes, Earnings seams/categories, API panel — every hit
 *  with provenance + recorded truth state, grouped with honest
 *  totals. Every hit resolves to the mobile section hosting
 *  its record set (mobileSectionForSearchHit), so workspace
 *  and encyclopedia hits are tappable, never dead rows. No
 *  web/bot research on mobile — labelled, never simulated.
 *  STAR mic: voice NOT_CONNECTED, disabled. */
export function searchLocalRecords(query: string): DeepSearchResult {
  return deepSearch(
    query,
    sections.map((s) => ({ id: s.id, label: s.title, accent: SECTION_ACCENT[s.id] ?? '#C8CFD8' })),
  );
}

/**
 * The mobile command bar — phone/tablet counterpart of the web
 * top bar: title, device clock (real, local), weather honestly
 * NOT_CONNECTED, money box "—" (no financial authority), black
 * card Accounts launcher, wired local Universal Search with a
 * disabled STAR mic, and the status bubble rail.
 */
export default function CommandBar({ title, onAccounts, onOpenSection }: Props) {
  const [query, setQuery] = useState('');
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);
  // Governed Universal Search gate (shared parity contract):
  // manual origin only on mobile; bot:/onion: stay blocked
  // until their phases, bot research NOT_CONNECTED here.
  const gate = useMemo(() => searchGate(query, 'manual'), [query]);
  const deep = useMemo(
    () => (gate.allowed ? searchLocalRecords(query) : null),
    [query, gate.allowed],
  );
  const [targetNotice, setTargetNotice] = useState<string | null>(null);
  const openHit = (hit: DeepHit) => {
    const resolved = mobileSectionForSearchHit(hit, SECTION_IDS);
    setTargetNotice(resolved.notice);
    setQuery('');
    onOpenSection?.(sectionById(resolved.world));
  };
  const clock = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'local';

  return (
    <View style={styles.wrap}>
      <View style={styles.bar}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Pressable
          onPress={onAccounts}
          accessibilityRole="button"
          accessibilityLabel="Open Accounts panel"
          style={({ pressed }) => [styles.accountsBtn, pressed && styles.accountsBtnPressed]}
        >
          <View style={styles.cardGlyph}>
            <View style={styles.cardStripe} />
            <View style={styles.cardChip} />
          </View>
          <Text style={styles.accountsLabel}>Accounts</Text>
        </Pressable>
      </View>
      <View style={styles.metaRow}>
        <Text style={styles.metaChip}>{clock} · {zone}</Text>
        <Text style={styles.metaChip}>Weather NOT_CONNECTED</Text>
        <Pressable onPress={onAccounts} accessibilityRole="button" accessibilityLabel="Money — unavailable, open Accounts" style={styles.metaChipBtn}>
          <Text style={styles.metaChip}>$ — unavailable</Text>
        </Pressable>
      </View>
      <View style={styles.searchShell}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Universal Search — screens, DEX58, Encyclopedia, Angels, Tribes, Earnings, APIs"
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Universal Search local records"
          style={styles.searchInput}
          returnKeyType="search"
        />
        <Pressable
          disabled
          accessibilityRole="button"
          accessibilityState={{ disabled: true }}
          accessibilityLabel="STAR voice search is not connected yet"
          style={styles.micBtn}
        >
          <Text style={styles.micGlyph}>🎙</Text>
        </Pressable>
      </View>
      {targetNotice && !query.trim() ? <Text style={styles.notice}>{targetNotice}</Text> : null}
      {query.trim() ? (
        <View style={styles.results}>
          <Text style={styles.resultDetail}>Origin: MANUAL · {gate.reason}</Text>
          {!gate.allowed ? (
            <Text style={styles.resultDetail}>
              Blocked by the Universal Search gate — bot research and onion phases are
              NOT_CONNECTED on mobile, never fetched normally.
            </Text>
          ) : !deep || deep.state === 'NO_DATA' ? (
            <Text style={styles.resultDetail}>
              NO_DATA — no recorded cockpit record matches
              {deep ? ` (searched ${Object.values(deep.indexed).reduce((n, v) => n + v, 0).toLocaleString()} records)` : ''}.
              Web/bot research is not wired on mobile yet.
            </Text>
          ) : (
            hits.map((hit) => (
              <Pressable
                key={hit.id}
                disabled={!hit.section || !onOpenSection}
                onPress={() => { if (hit.section && onOpenSection) { setQuery(''); onOpenSection(hit.section); } }}
                accessibilityRole="button"
                accessibilityState={{ disabled: !hit.section || !onOpenSection }}
                accessibilityLabel={`${hit.kind} ${hit.label}`}
                style={styles.resultRow}
              >
                <Text style={styles.resultLabel}>{hit.label}</Text>
                <Text style={styles.resultDetail}>{hit.kind} · {hit.detail}</Text>
              </Pressable>
            ))
            <>
              <Text style={styles.resultDetail}>
                {deep.totalHits} recorded match{deep.totalHits === 1 ? '' : 'es'} · truth state as recorded, never upgraded
              </Text>
              {targetNotice ? <Text style={styles.notice}>{targetNotice}</Text> : null}
              {deep.groups.map((group) => (
                <View key={group.kind} style={styles.group}>
                  <Text style={[styles.groupLabel, { color: group.accent }]}>
                    {group.label} · {group.total}
                    {group.total > group.hits.length ? ` (showing ${group.hits.length})` : ''}
                  </Text>
                  {group.hits.map((hit) => (
                    <Pressable
                      key={hit.id}
                      disabled={!onOpenSection}
                      onPress={() => openHit(hit)}
                      accessibilityRole="button"
                      accessibilityState={{ disabled: !onOpenSection }}
                      accessibilityLabel={`${group.label} ${hit.title}, ${hit.truthState}`}
                      style={styles.resultRow}
                    >
                      <Text style={styles.resultLabel}>{hit.title}</Text>
                      <Text style={styles.resultDetail}>
                        {hit.truthState} · {hit.subtitle}
                      </Text>
                      <Text style={styles.resultDetail}>{hit.provenance}</Text>
                    </Pressable>
                  ))}
                </View>
              ))}
            </>
          )}
        </View>
      ) : null}
      <BubbleRail layers={shellLayers} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.panel,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.s4,
    paddingTop: spacing.s3,
    paddingBottom: spacing.s3,
    gap: spacing.s3,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: touch.commandBar - 16,
    gap: spacing.s3,
  },
  title: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: fontSize.display,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  accountsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s2,
    backgroundColor: colors.bgBlack,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: spacing.s3,
    minHeight: touch.min,
    paddingVertical: 6,
  },
  accountsBtnPressed: {
    borderColor: colors.borderActive,
  },
  cardGlyph: {
    width: 26,
    height: 18,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: colors.silverDark,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  cardStripe: {
    position: 'absolute',
    top: 3,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: colors.silverDark,
  },
  cardChip: {
    width: 7,
    height: 5,
    marginLeft: 3,
    marginBottom: 3,
    borderRadius: 1,
    backgroundColor: colors.gold,
  },
  accountsLabel: {
    color: colors.silver,
    fontSize: fontSize.caption,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s2, alignItems: 'center' },
  // Pressable chip wrapper meets the 44px touch floor even
  // though the visual chip inside stays compact.
  metaChipBtn: { minHeight: touch.min, justifyContent: 'center' },
  metaChip: {
    color: colors.textMuted,
    fontSize: fontSize.caption,
    fontWeight: '700',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: spacing.s3,
    paddingVertical: 4,
    overflow: 'hidden',
  },
  searchShell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s2,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.bgVoid,
    paddingHorizontal: spacing.s3,
    paddingVertical: spacing.s2,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: fontSize.body,
    minHeight: 44,
  },
  micBtn: { opacity: 0.45, minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  micGlyph: { fontSize: 16 },
  results: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.bgVoid,
    padding: spacing.s3,
    gap: spacing.s2,
  },
  group: { gap: spacing.s1 },
  groupLabel: { fontSize: fontSize.caption, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase', paddingTop: spacing.s2 },
  notice: { color: colors.yellowCaution, fontSize: fontSize.caption, lineHeight: 17 },
  resultRow: { minHeight: 44, justifyContent: 'center', gap: 2 },
  resultLabel: { color: colors.textPrimary, fontSize: fontSize.body, fontWeight: '700' },
  resultDetail: { color: colors.textMuted, fontSize: fontSize.caption, lineHeight: 17 },
});
