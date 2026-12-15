import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { shellStyles } from './SectionShell';
import TruthBlock from './TruthBlock';
import { colors, spacing } from '../theme/tokens';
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
 * Completed Dec 15, 2026 (extra lane): the file was truncated
 * at base 036c1a6 mid-JSX; count/health copy above is preserved
 * verbatim and the component now closes. Nothing fetches here:
 * no network call, no probe, no key value, no LIVE claim.
 */
export default function ApiTierPanel() {
  const [openTier, setOpenTier] = useState<number | null>(null);
  const open = API_TIER_PROVIDERS.find((t) => t.tier === openTier) ?? null;
  return (
    <View style={styles.wrap}>
      <Text style={shellStyles.heading} accessibilityRole="header">
        API tiers
      </Text>
      <Text style={shellStyles.bodyText}>
        {API_TIER_KEYLESS_COUNT} keyless providers (Tiers 1–14) + {API_TIER_KEYED_COUNT} keyed
        seams, kept separate — never cited as one total. Metadata only on mobile: the governed
        fetchers stay web-side, so nothing here is fetched or probed from this device.
      </Text>
      <TruthBlock
        state="UNKNOWN"
        note={
          'Provider health on mobile is UNKNOWN, never claimed live. ' +
          'Probe dates below are the recorded build-environment probes ' +
          'from the shared metadata, not a current health measurement; ' +
          'a missing measurement is UNKNOWN, never zero and never LIVE.'
        }
      />

      <View style={shellStyles.chipRow}>
        {API_TIER_PROVIDERS.map(({ tier, providers }) => (
          <Pressable
            key={tier}
            onPress={() => setOpenTier(openTier === tier ? null : tier)}
            accessibilityRole="button"
            accessibilityLabel={`Tier ${tier}, ${providers.length} keyless providers, health UNKNOWN`}
            accessibilityState={{ expanded: openTier === tier }}
            style={[shellStyles.chip, openTier === tier && styles.chipActive]}
          >
            <Text style={shellStyles.chipText}>
              Tier {tier} · {providers.length}
            </Text>
          </Pressable>
        ))}
      </View>

      {open ? (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading} accessibilityRole="header">
            Tier {open.tier} keyless providers
          </Text>
          {open.providers.map((p) => (
            <View key={p.id} style={styles.providerRow}>
              <Text style={shellStyles.rowLabel}>{p.name}</Text>
              <Text style={shellStyles.caption}>
                {p.provider} · {p.costClass} · probed {p.probedAt} · health UNKNOWN
              </Text>
            </View>
          ))}
          <Text style={shellStyles.caption}>
            Recorded metadata only — endpoints are not called from mobile and no current
            provider value is claimed.
          </Text>
        </View>
      ) : (
        <Text style={shellStyles.caption}>
          Pick a tier to see its {API_TIER_PROVIDERS[0]?.providers.length ?? 0} recorded
          keyless providers. Health stays UNKNOWN until a governed fetch measures it
          web-side.
        </Text>
      )}

      <View style={shellStyles.card}>
        <Text style={shellStyles.heading} accessibilityRole="header">
          Keyed seams ({API_TIER_KEYED_COUNT}, outside the {API_TIER_KEYLESS_COUNT})
        </Text>
        {KEYED_SEAMS.map((s) => (
          <View key={s.id} style={styles.providerRow}>
            <Text style={shellStyles.rowLabel}>
              {s.name}
              {s.quoteOnly ? ' · quote-only' : ''}
            </Text>
            <Text style={shellStyles.caption}>
              {s.provider} · {s.costClass} · env var {s.envVar} (name only) · gateway{' '}
              {s.gatewayActions.join(', ')} · key state UNKNOWN on mobile
            </Text>
          </View>
        ))}
        <Text style={shellStyles.caption}>
          A seam is a prepared pipeline, not a connected provider. Key values never reach
          mobile; the owner places keys himself in Netlify env.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.s3 },
  chipActive: { borderColor: colors.borderActive },
  providerRow: { gap: 2 },
});
