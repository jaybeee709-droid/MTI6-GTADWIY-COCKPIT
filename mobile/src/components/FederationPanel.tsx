import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { shellStyles } from './SectionShell';
import TruthBlock from './TruthBlock';
import { colors, spacing } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import {
  readFederationCategory,
  readFederationOverview,
} from '../data/federation';

/**
 * Sovereign Data Federation on phone + tablet (2026-12-13).
 *
 * Same setup both form factors: summary cards stack on phone and
 * pair up on tablet (shared responsive layout), category picker
 * and governed route plan below. All figures come from the shared
 * packages/knowledge-data contracts via data/federation — the
 * recorded catalog only. Live health is UNKNOWN on mobile (no
 * probe runs here), RPC live count is UNKNOWN never zero, vault
 * is key names/status only, and EXECUTE/SIGN/BROADCAST remain
 * forbidden for every role: bots prepare, Daniel signs.
 */
export default function FederationPanel() {
  const layout = useResponsive();
  const overview = useMemo(() => readFederationOverview(), []);
  const [world, setWorld] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const detail = useMemo(
    () => (selectedId ? readFederationCategory(selectedId) : null),
    [selectedId],
  );

  if (!overview.ok || !overview.data) {
    return (
      <TruthBlock
        state="UNAVAILABLE"
        note={overview.refusal ?? 'Federation read refused by the gate.'}
      />
    );
  }
  const d = overview.data;
  const activeWorld = world ?? d.worlds[0];
  const categories = d.categories.filter((c) => c.world === activeWorld);
  // Tablet pairs the summary cards; phone stacks them full width.
  const cardBasis = layout.isTablet ? '48%' : '100%';

  const cards: { title: string; rows: [string, string][] }[] = [
    {
      title: 'Federated routes',
      rows: [
        ['Categories × 5 slots', `${d.federated.categories} · ${d.federated.routes} routes`],
        ['WIRED / DOCUMENTED', `${d.federated.wired} / ${d.federated.documented}`],
        ['PLANNED / NOT_CONNECTED', `${d.federated.planned} / ${d.federated.notConnected}`],
        ['Live health on mobile', 'UNKNOWN — not probed here'],
      ],
    },
    {
      title: 'Sovereign routing',
      rows: [
        ['WIRED first-try lanes', `${d.sovereign.withWiredTry} of ${d.sovereign.categories}`],
        ['Emergency-only categories', `${d.sovereign.emergencyOnly.length}`],
        ['Forbidden every role', d.sovereign.forbiddenActions.join(' / ')],
        ['Cache on mobile', 'NO_DATA — no entry claimed'],
      ],
    },
    {
      title: 'Data acquisition',
      rows: [
        ['P0 wired / P1 free-key', `${d.acquisition.p0} / ${d.acquisition.p1}`],
        ['P2 documented / P3 gated', `${d.acquisition.p2} / ${d.acquisition.p3}`],
        [
          'Vault key names',
          `${d.acquisition.vaultKeys} (${d.acquisition.vaultConfigured} configured, ` +
            `${d.acquisition.vaultRejected} rejected, ${d.acquisition.vaultUnknown} unknown)`,
        ],
        ['Harvesters (lawful only)', `${d.acquisition.harvesters}`],
      ],
    },
    {
      title: 'RPC federation',
      rows: [
        ['Endpoints / chains', `${d.rpc.endpoints} / ${d.rpc.chains}`],
        ['Probe-verified 2026-12-13', `${d.rpc.verified}`],
        ['Recorded unverified', `${d.rpc.recordedUnverified}`],
        // liveNow is null without a measured read: UNKNOWN, never 0.
        ['Live now', d.rpc.liveNow === null ? 'UNKNOWN — not probed on mobile' : `${d.rpc.liveNow}`],
      ],
    },
  ];

  return (
    <View style={styles.wrap}>
      <Text style={shellStyles.heading} accessibilityRole="header">
        Sovereign Data Federation
      </Text>
      <TruthBlock
        state="UNVERIFIED"
        note={
          'Recorded shared catalog (same contracts as web). No provider is probed ' +
          'from this device, so live health stays UNKNOWN — never zero, never ' +
          'presented as current. Key values never reach mobile; names/status only.'
        }
      />
      {d.violations.length > 0 ? (
        <TruthBlock
          state="UNAVAILABLE"
          note={`Contract self-check violations: ${d.violations.join(', ')}`}
        />
      ) : null}

      <View style={styles.cardGrid}>
        {cards.map((card) => (
          <View key={card.title} style={[shellStyles.card, { flexBasis: cardBasis, flexGrow: 1 }]}>
            <Text style={shellStyles.heading} accessibilityRole="header">
              {card.title}
            </Text>
            {card.rows.map(([label, value]) => (
              <View key={label} style={shellStyles.rowBetween}>
                <Text style={[shellStyles.rowLabel, { flex: 1 }]}>{label}</Text>
                <Text style={[shellStyles.rowValue, { flex: 1, textAlign: 'right' }]}>
                  {value}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </View>

      <Text style={shellStyles.heading} accessibilityRole="header">
        Category route plans
      </Text>
      <View style={shellStyles.chipRow}>
        {d.worlds.map((w) => (
          <Pressable
            key={w}
            onPress={() => {
              setWorld(w);
              setSelectedId(null);
            }}
            accessibilityRole="button"
            accessibilityLabel={`Federation world ${w}`}
            accessibilityState={{ selected: activeWorld === w }}
            style={[shellStyles.chip, activeWorld === w && styles.chipActive]}
          >
            <Text style={shellStyles.chipText}>{w}</Text>
          </Pressable>
        ))}
      </View>
      <View style={shellStyles.chipRow}>
        {categories.map((c) => (
          <Pressable
            key={c.id}
            onPress={() => setSelectedId(c.id)}
            accessibilityRole="button"
            accessibilityLabel={`Route plan for ${c.title}, owner ${c.owner}`}
            accessibilityState={{ selected: selectedId === c.id }}
            style={[shellStyles.chip, selectedId === c.id && styles.chipActive]}
          >
            <Text style={shellStyles.chipText}>{c.title}</Text>
          </Pressable>
        ))}
      </View>

      {detail?.data ? (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading} accessibilityRole="header">
            {detail.data.category.title}
          </Text>
          <Text style={shellStyles.caption}>
            Owner {detail.data.category.owner} · {detail.data.category.workerRole} · privacy{' '}
            {detail.data.privacy} · priority {detail.data.priority.priority}
          </Text>
          <Text style={shellStyles.caption}>
            First try: {detail.data.plan.firstTry ?? 'none — emergency surface only'} ·
            emergency: {detail.data.plan.emergency}
          </Text>
          {detail.data.plan.attempts.map((a) => (
            <View key={a.slot} style={styles.attempt}>
              <Text style={shellStyles.rowLabel}>
                {a.slot} · {a.provider} · {a.state} · {a.decision}
              </Text>
              <Text style={shellStyles.caption}>{a.reason}</Text>
            </View>
          ))}
          <Text style={shellStyles.caption}>
            Next lawful action: {detail.data.priority.nextAction}
          </Text>
          <Text style={shellStyles.caption}>Cache: {detail.data.cache.label}</Text>
        </View>
      ) : (
        <Text style={shellStyles.caption}>
          Pick a category to see its governed PRIMARY → EMERGENCY plan, with every
          skip explained. Nothing here calls a provider.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.s3 },
  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.s3,
  },
  chipActive: { borderColor: colors.borderActive },
  attempt: { gap: 2 },
});
