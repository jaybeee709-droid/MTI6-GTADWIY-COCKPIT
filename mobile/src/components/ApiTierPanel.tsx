import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { shellStyles } from './SectionShell';
import TruthBlock from './TruthBlock';
import {
  API_TIER_KEYED_COUNT,
  API_TIER_KEYLESS_COUNT,
  API_TIER_PROVIDERS,
  KEYED_SEAMS,
} from '../../../packages/knowledge-data/src/api-tier-metadata';

/**
 * Mobile API-tier panel (census gap closed Dec 15, 2026) over the
 * shared metadata home (packages/knowledge-data
 * api-tier-metadata — same registry web ApiTierPanel reads).
 * Metadata only on mobile: fetchers stay web-side, so provider
 * health here is UNKNOWN, never claimed live. Keyed seams show
 * env var NAMES only; owner places keys himself in Netlify.
 */
export default function ApiTierPanel() {
  const [openTier, setOpenTier] = useState<number | null>(null);
  return (
    <View>
      <Text style={shellStyles.heading}>API tiers</Text>
      <Text style={shellStyles.bodyText}>
        {API_TIER_KEYLESS_COUNT} keyless providers (Tiers 1–13) + {API_TIER_KEYED_COUNT} keyed
        seams. Probe evidence recorded per provider; mobile does not fetch them, so live
        health is UNKNOWN here.
      </Text>
      <View style={shellStyles.card}>
        {API_TIER_PROVIDERS.map(({ tier, providers }) => (
          <View key={tier}>
            <Pressable
              onPress={() => setOpenTier(openTier === tier ? null : tier)}
              accessibilityRole="button"
              accessibilityState={{ expanded: openTier === tier }}
              accessibilityLabel={`API Tier ${tier}, ${providers.length} providers`}
              style={{ minHeight: 44, justifyContent: 'center' }}
            >
              <View style={shellStyles.rowBetween}>
                <Text style={shellStyles.rowLabel}>Tier {tier}</Text>
                <Text style={shellStyles.rowValue}>{providers.length} keyless {openTier === tier ? '▾' : '▸'}</Text>
              </View>
            </Pressable>
            {openTier === tier
              ? providers.map((p) => (
                  <View key={p.id} style={{ minHeight: 44, justifyContent: 'center' }}>
                    <Text style={shellStyles.bodyText}>{p.name}</Text>
                    <Text style={shellStyles.caption}>
                      {p.provider} · {p.costClass} · probed {p.probedAt}
                    </Text>
                  </View>
                ))
              : null}
          </View>
        ))}
      </View>
      <Text style={shellStyles.heading}>Keyed seams (owner places keys)</Text>
      <View style={shellStyles.card}>
        {KEYED_SEAMS.map((s) => (
          <View key={s.id} style={{ minHeight: 44, justifyContent: 'center' }}>
            <Text style={shellStyles.bodyText}>{s.name}</Text>
            <Text style={shellStyles.caption}>
              {s.envVar} · {s.costClass}{s.quoteOnly ? ' · quote-only' : ''} · NOT_CONFIGURED until placed
            </Text>
          </View>
        ))}
      </View>
      <TruthBlock
        state="UNKNOWN"
        note="Provider limits are UNKNOWN where probe headers showed none — never assumed unlimited. No key is fetched, shown, or stored by this panel."
      />
    </View>
  );
}
