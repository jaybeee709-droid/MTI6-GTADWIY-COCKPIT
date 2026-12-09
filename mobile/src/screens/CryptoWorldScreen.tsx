import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import { sectionById } from '../data/sections';
import { readLifecycle, readWorkspaceCoverage } from '../data/registry';
import { fetchPrices, type MoneyRadarRead } from '../data/moneyRadar';

/** Crypto World — Money Radar L3 Slice A price strip (observation
 *  only, proxy prices with freshness) above Registry Layer 2
 *  canonical workspace coverage. Coverage is frozen/UNVERIFIED;
 *  prices are LIVE/CACHED/STALE/NO_DATA as labelled. */
export default function CryptoWorldScreen() {
  const section = sectionById('crypto-world');
  const coverage = readWorkspaceCoverage();
  const lifecycle = readLifecycle();
  const [radar, setRadar] = useState<MoneyRadarRead | null>(null);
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
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading}>Workspaces</Text>
            {coverage.data.rows.map((r) => (
              <View key={r.id} style={shellStyles.rowBetween}>
                <Text style={[shellStyles.rowLabel, { flex: 1 }]}>{r.title}</Text>
                <Text style={shellStyles.caption}>{r.status} · {r.ladderTop}</Text>
              </View>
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
