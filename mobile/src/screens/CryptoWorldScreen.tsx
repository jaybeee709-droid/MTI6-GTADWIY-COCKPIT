import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import { sectionById } from '../data/sections';
import { readLifecycle, readWorkspaceCoverage } from '../data/registry';
import { fetchPrices, type MoneyRadarRead } from '../data/moneyRadar';
import { createSessionStore } from '../storage/adapter';
import {
  WORKSPACE_MODES,
  assignedMode,
  botAssistPlan,
  modeRationale,
  modeSuitable,
  type ModeStore,
  type WorkspaceMode,
} from '../../../packages/knowledge-data/src/workspace-modes';

/** Operating modes — same shared contract as web: Automatic /
 *  Manual / Manual + Bot Assist on the 31 suitable screens,
 *  intelligently assigned, owner override persisted on device.
 *  Automatic never trades/signs; assist stops at OWNER APPROVAL. */
const modeStore = createSessionStore<ModeStore>({}, { persistKey: 'workspace-modes-mobile-v1' });

/** Crypto World — Money Radar L3 Slice A price strip (observation
 *  only, proxy prices with freshness) above Registry Layer 2
 *  canonical workspace coverage. Coverage is frozen/UNVERIFIED;
 *  prices are LIVE/CACHED/STALE/NO_DATA as labelled. */
export default function CryptoWorldScreen() {
  const section = sectionById('crypto-world');
  const coverage = readWorkspaceCoverage();
  const lifecycle = readLifecycle();
  const [radar, setRadar] = useState<MoneyRadarRead | null>(null);
  const [modes, setModes] = useState<ModeStore>(modeStore.get());
  const [selectedId, setSelectedId] = useState<string>('swap');
  useEffect(() => modeStore.subscribe(setModes), []);
  const [loading, setLoading] = useState(false);
  const loadPrices = (forceRefresh: boolean) => {
    setLoading(true);
    fetchPrices({ forceRefresh })
      .then(setRadar)
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    loadPrices(false);
    // Manual/visible-screen only: one read on open, refresh by tap.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state={section.state}>
      <View style={shellStyles.card}>
        <View style={shellStyles.rowBetween}>
          <Text style={shellStyles.heading}>Money Radar prices</Text>
          <Text style={shellStyles.caption}>{radar ? radar.freshness : 'NO_DATA'}</Text>
        </View>
        {radar && radar.prices.length > 0 ? (
          radar.prices.map((p) => (
            <View key={p.symbol} style={shellStyles.rowBetween}>
              <Text style={shellStyles.rowLabel}>{p.symbol}</Text>
              <Text style={shellStyles.rowValue}>
                ${p.priceUsd.toLocaleString('en-US', { maximumFractionDigits: p.priceUsd < 1 ? 4 : 2 })}
                {p.change24h !== null ? `  ${p.change24h >= 0 ? '+' : ''}${p.change24h.toFixed(2)}%` : ''}
              </Text>
            </View>
          ))
        ) : (
          <Text style={shellStyles.bodyText}>
            {loading ? 'Reading prices through the preview proxy…' : 'NO_DATA — no price observation yet.'}
          </Text>
        )}
        <Text style={shellStyles.caption}>
          {radar
            ? `${radar.note}${radar.fetchedAt ? ` Fetched ${new Date(radar.fetchedAt).toLocaleTimeString()}.` : ''} ${radar.attribution}. Cache ${radar.storageState}. Observation only — execution DISABLED.`
            : 'Observation only — execution DISABLED.'}
        </Text>
        <Pressable
          onPress={() => loadPrices(true)}
          disabled={loading}
          style={shellStyles.chip}
          accessibilityRole="button"
        >
          <Text style={shellStyles.chipText}>{loading ? 'READING…' : 'REFRESH PRICES'}</Text>
        </Pressable>
      </View>
      {!coverage.ok || !coverage.data ? (
        <TruthBlock state="UNAVAILABLE" note={coverage.refusal ?? 'Registry read refused by the gate.'} />
      ) : (
        <>
          <TruthBlock
            state="UNVERIFIED"
            note={`${coverage.data.total} canonical workspaces, coverage as recorded — frozen registry data, not live status. ${coverage.data.gated} owner-gated seats. Execution DISABLED on every row.`}
          />
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading}>Coverage by group</Text>
            {coverage.data.byGroup.map((g) => (
              <View key={g.id} style={shellStyles.rowBetween}>
                <Text style={shellStyles.rowLabel}>{g.label}</Text>
                <Text style={shellStyles.rowValue}>{g.count}</Text>
              </View>
            ))}
          </View>
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading}>Coverage by status</Text>
            {coverage.data.byStatus.map((s) => (
              <View key={s.status} style={shellStyles.rowBetween}>
                <Text style={shellStyles.rowLabel}>{s.status}</Text>
                <Text style={shellStyles.rowValue}>{s.count}</Text>
              </View>
            ))}
            <Text style={shellStyles.caption}>Source: {coverage.provenance}. Freshness FROZEN · truth UNVERIFIED.</Text>
          </View>
          {(() => {
            const row = coverage.data.rows.find((r) => r.id === selectedId);
            if (!row) return null;
            const suitable = modeSuitable(row.id);
            const mode: WorkspaceMode = modes[row.id] ?? assignedMode(row.id);
            return (
              <View style={shellStyles.card}>
                <Text style={shellStyles.heading}>{row.title}</Text>
                <Text style={shellStyles.caption}>
                  {row.status} · ladder top {row.ladderTop} · execution DISABLED
                </Text>
                {suitable ? (
                  <>
                    <View style={shellStyles.chipRow}>
                      {WORKSPACE_MODES.map((m) => (
                        <Pressable
                          key={m.id}
                          onPress={() => modeStore.set({ ...modeStore.get(), [row.id]: m.id })}
                          accessibilityRole="button"
                          accessibilityLabel={`${row.title} mode ${m.label}`}
                          style={[shellStyles.chip, mode === m.id && { borderColor: '#00d4ff' }]}
                        >
                          <Text style={shellStyles.chipText}>{m.label}</Text>
                        </Pressable>
                      ))}
                      <Pressable
                        onPress={() => {
                          const next = { ...modeStore.get() };
                          delete next[row.id];
                          modeStore.set(next);
                        }}
                        accessibilityRole="button"
                        style={shellStyles.chip}
                      >
                        <Text style={shellStyles.chipText}>RESET TO RECOMMENDED</Text>
                      </Pressable>
                    </View>
                    <Text style={shellStyles.caption}>
                      {WORKSPACE_MODES.find((m) => m.id === mode)?.blurb} Recommended:{' '}
                      {assignedMode(row.id)} — {modeRationale(row.id)}
                    </Text>
                    {botAssistPlan(row.id, mode).map((step) => (
                      <Text key={step} style={shellStyles.bodyText}>• {step}</Text>
                    ))}
                  </>
                ) : (
                  <Text style={shellStyles.bodyText}>
                    No operating-mode buttons on this screen — knowledge, gated and pure-record
                    screens deliberately get none, same as web.
                  </Text>
                )}
              </View>
            );
          })()}
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading}>Workspaces — tap one of the 58</Text>
            {coverage.data.rows.map((r) => (
              <Pressable
                key={r.id}
                onPress={() => setSelectedId(r.id)}
                accessibilityRole="button"
                accessibilityLabel={`Open workspace ${r.title}`}
                style={[shellStyles.rowBetween, { minHeight: 44 }]}
              >
                <Text style={[shellStyles.rowLabel, { flex: 1 }]}>
                  {selectedId === r.id ? '▸ ' : ''}{r.title}
                </Text>
                <Text style={shellStyles.caption}>
                  {r.status} · {r.ladderTop}
                  {modeSuitable(r.id) ? ` · ${modes[r.id] ?? assignedMode(r.id)}` : ''}
                </Text>
              </Pressable>
            ))}
          </View>
        </>
      )}
      {lifecycle.ok && lifecycle.data ? (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading}>Lifecycle</Text>
          <View style={shellStyles.chipRow}>
            {lifecycle.data.stages.map((s) => (
              <View key={s.id} style={shellStyles.chip}>
                <Text style={shellStyles.chipText}>{s.label}{s.disabled ? ' · DISABLED' : ''}</Text>
              </View>
            ))}
          </View>
          <Text style={shellStyles.caption}>
            {lifecycle.data.counts.mappedMajors} Major-Activity links resolve; {lifecycle.data.counts.unmappedWorkspaces.length} workspace(s) map to none and say so. The lifecycle records position — it runs nothing.
          </Text>
        </View>
      ) : null}
    </SectionShell>
  );
}
