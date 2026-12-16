import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import { sectionById } from '../data/sections';
import { readDataAnalytics } from '../data/registry';
import {
  fetchPrices,
  WATCHED_ASSETS,
  type MoneyRadarRead,
} from '../data/moneyRadar';

/**
 * Data Analytics — dedicated mobile route (Wave 6 mobile parity;
 * was a GAP, last two with Web — Bot Work). Web subtitle:
 * "Charts & analysis".
 *
 * Read-only facade over readDataAnalytics (registry.ts panel
 * census mirroring web) plus the existing L3 price read
 * (fetchPrices — the same gated server-proxy read Crypto
 * Market uses; no key on device, no new store, no second
 * transport) for the one mobile-measurable series, 24h change.
 * One read on open, refresh by owner tap only; no polling.
 * Until a read lands every change is NO_DATA — never a zero
 * bar — and every other panel stays NO_DATA / NOT_CONNECTED /
 * UNKNOWN / UNMEASURED exactly as the facade states: no line,
 * bar, APY figure, earnings, or count is invented. Prices are
 * observations, not balances or advice; execution DISABLED.
 */
export default function DataAnalyticsScreen() {
  const section = sectionById('data-analytics');
  const analytics = readDataAnalytics();
  const [read, setRead] = useState<MoneyRadarRead | null>(null);
  const [loading, setLoading] = useState(false);
  const load = (forceRefresh: boolean) => {
    setLoading(true);
    fetchPrices({ forceRefresh })
      .then(setRead)
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    load(false);
    // Manual/visible-screen only: one read on open, refresh by tap.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const priceFor = (symbol: string) => read?.prices.find((p) => p.symbol === symbol);
  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state={section.state}>
      {!analytics.ok || !analytics.data ? (
        <TruthBlock state="UNAVAILABLE" note={analytics.refusal ?? 'Registry read refused by the gate.'} />
      ) : (
        <>
          <TruthBlock
            state={read && read.prices.length > 0 ? 'UNVERIFIED' : 'NOT_CONNECTED'}
            note={
              read
                ? `${analytics.data.note} ${read.note}${read.code ? ` (${read.code})` : ''} Freshness ${read.freshness}${read.fetchedAt ? `, fetched ${new Date(read.fetchedAt).toLocaleTimeString()}` : ', never fetched'}.`
                : `${analytics.data.note} Feeds are NOT_CONNECTED until the first price read lands through the server proxy.`
            }
          >
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Freshness</Text><Text style={shellStyles.rowValue}>{read ? read.freshness : 'NO_DATA'}</Text></View>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Source</Text><Text style={shellStyles.rowValue}>{read?.source ?? 'UNKNOWN'}</Text></View>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Execution</Text><Text style={shellStyles.rowValue}>{analytics.data.execution}</Text></View>
          </TruthBlock>
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading} accessibilityRole="header">Crypto — 24h change</Text>
            <Text style={shellStyles.caption}>
              Per-asset change from the L3 price read only. A missing change reads NO_DATA with no bar; UNKNOWN change is never shown as 0%.
            </Text>
            {WATCHED_ASSETS.map((a) => {
              const p = priceFor(a.symbol);
              return (
                <View key={a.id} style={shellStyles.rowBetween}>
                  <Text style={shellStyles.rowLabel}>{a.symbol}</Text>
                  <Text style={shellStyles.rowValue}>
                    {p
                      ? p.change24h !== null
                        ? `${p.change24h >= 0 ? '+' : ''}${p.change24h.toFixed(2)}%`
                        : 'change UNKNOWN'
                      : loading
                        ? 'reading…'
                        : 'NO_DATA'}
                  </Text>
                </View>
              );
            })}
            <Pressable
              onPress={() => load(true)}
              accessibilityRole="button"
              accessibilityLabel="Refresh analytics prices"
              style={[shellStyles.chip, { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }]}
            >
              <Text style={shellStyles.chipText}>{loading ? 'READING…' : 'REFRESH PRICES'}</Text>
            </Pressable>
            <Text style={shellStyles.caption}>
              {read ? `${read.attribution}. Cache ${read.storageState}.` : 'Attribution and cache state appear with the first read.'}{' '}
              Manual refresh only — no polling, no projection, no execution. Read-only; not trading advice.
            </Text>
          </View>
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading} accessibilityRole="header">Panels — honest states</Text>
            <Text style={shellStyles.caption}>
              The web panel census ({analytics.provenance}; UNVERIFIED / {analytics.freshness}). NO_DATA draws no line and no bar; absence is never zero.
            </Text>
            {analytics.data.panels.map((panel) => (
              <View key={panel.id}>
                <View style={shellStyles.rowBetween}>
                  <Text style={shellStyles.rowLabel}>{panel.label}</Text>
                  <Text style={shellStyles.rowValue}>{panel.state}</Text>
                </View>
                <Text style={shellStyles.caption}>{panel.note}</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </SectionShell>
  );
}
