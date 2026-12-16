import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import { sectionById } from '../data/sections';
import {
  fetchPrices,
  WATCHED_ASSETS,
  type MoneyRadarRead,
} from '../data/moneyRadar';

/**
 * Crypto Market — dedicated mobile route (Wave 5 mobile parity;
 * was a GAP). Web subtitle: "Market screens — feeds NOT_CONNECTED".
 *
 * Observation-only facade over the existing L3 price read
 * (fetchPrices — the same gated, server-proxy read Crypto World's
 * price strip uses; no key on device, no new store, no second
 * transport). One read on open, refresh by owner tap only; no
 * background polling. Until a read lands every watched asset is
 * NO_DATA — never a fabricated or zero price — and an unconfigured
 * proxy reads AUTH_REQUIRED / NO_DATA exactly as the facade
 * reports it. Prices are not balances; no returns/APY, no
 * buy/sell/sign affordance, execution DISABLED.
 */
export default function CryptoMarketScreen() {
  const section = sectionById('crypto-market');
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
      <TruthBlock
        state={read && read.prices.length > 0 ? 'UNVERIFIED' : 'NOT_CONNECTED'}
        note={
          read
            ? `${read.note}${read.code ? ` (${read.code})` : ''} Freshness ${read.freshness}${read.fetchedAt ? `, fetched ${new Date(read.fetchedAt).toLocaleTimeString()}` : ', never fetched'}. Observation only — a price is not a balance and nothing trades from here.`
            : 'Feeds are NOT_CONNECTED until the first price read lands through the server proxy. NO_DATA below is honest absence, never a zero price.'
        }
      >
        <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Freshness</Text><Text style={shellStyles.rowValue}>{read ? read.freshness : 'NO_DATA'}</Text></View>
        <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Source</Text><Text style={shellStyles.rowValue}>{read?.source ?? 'UNKNOWN'}</Text></View>
        <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Execution</Text><Text style={shellStyles.rowValue}>{read ? read.execution : 'DISABLED'}</Text></View>
      </TruthBlock>
      <View style={shellStyles.card}>
        <Text style={shellStyles.heading} accessibilityRole="header">Watched assets</Text>
        {WATCHED_ASSETS.map((a) => {
          const p = priceFor(a.symbol);
          return (
            <View key={a.id} style={shellStyles.rowBetween}>
              <Text style={shellStyles.rowLabel}>{a.symbol}</Text>
              <Text style={shellStyles.rowValue}>
                {p
                  ? `$${p.priceUsd.toLocaleString('en-US', { maximumFractionDigits: p.priceUsd < 1 ? 4 : 2 })}${p.change24h !== null ? `  ${p.change24h >= 0 ? '+' : ''}${p.change24h.toFixed(2)}%` : '  change UNKNOWN'}`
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
          accessibilityLabel="Refresh market prices"
          style={[shellStyles.chip, { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }]}
        >
          <Text style={shellStyles.chipText}>{loading ? 'READING…' : 'REFRESH PRICES'}</Text>
        </Pressable>
        <Text style={shellStyles.caption}>
          {read ? `${read.attribution}. Cache ${read.storageState}.` : 'Attribution and cache state appear with the first read.'}{' '}
          Manual refresh only — no polling, no signals, no execution.
        </Text>
      </View>
    </SectionShell>
  );
}
