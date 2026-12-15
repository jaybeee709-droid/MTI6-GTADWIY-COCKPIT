import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { shellStyles } from './SectionShell';
import { colors } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import {
  STRUCTURED_BRIDGES, structuredBridgeReadiness,
} from '../../../packages/knowledge-data/src/structured-bridges';

/**
 * DEX58 immersive parity panel (Track D, 2026-12-13).
 * Intended home: mobile/src/components/Dex58ImmersivePanel.tsx
 * Doctrine: docs/DEX58-IMMERSIVE.md
 *
 * Phone and tablet get the SAME setup (owner ruling 2026-12-12):
 * selected screen large in the centre, sub-layers pin / resize /
 * dock in-session only, STAR as guide. Only the shared layout
 * band changes pane geometry — wording, floors and honest states
 * never change with screen size.
 *
 * Truth law: counts are carried exactly (53/58 live + 2
 * structured, modes on 31, bots present 58/58) and never
 * collapsed into "all live". This panel holds no prices,
 * balances, earnings or telemetry; unmeasured reads UNKNOWN,
 * never zero. Immersiveness is a qualitative band — there is
 * deliberately no score field anywhere in this file.
 * Execution DISABLED; bots prepare, Daniel signs.
 */

export type ImmersiveBand = 'STAGE' | 'STAGE+LAYERS' | 'LEDGER' | 'GATED';
export type DockEdge = 'left' | 'right' | 'bottom';
export type LayerSize = 'compact' | 'standard' | 'tall';

export interface Dex58CategoryRating {
  id: string;
  label: string;
  band: ImmersiveBand;
  note: string;
}

/** The 8 rail categories mapping the canonical 58 exactly once
 *  (src/crypto-categories.ts). Bands describe presentation only. */
export const DEX58_CATEGORY_RATINGS: readonly Dex58CategoryRating[] = [
  { id: 'command', label: 'Command Center', band: 'STAGE', note: 'Globe and command surfaces already carry the centre stage.' },
  { id: 'core', label: 'Core Intelligence', band: 'STAGE+LAYERS', note: 'Deep panels; dockable dependency and risk sub-layers are the lift.' },
  { id: 'trading', label: 'Trading', band: 'STAGE+LAYERS', note: 'Swap desk is the stage; quote, cost and risk dock beside it, ending at OWNER APPROVAL.' },
  { id: 'routing', label: 'Routing / Bridges', band: 'LEDGER', note: 'Route comparison wants a stage; NO_DATA when unquoted, never an invented path.' },
  { id: 'yield', label: 'Yield / Capital', band: 'LEDGER', note: 'Evidence checklists; UNKNOWN never zero, no APY promise.' },
  { id: 'derivatives', label: 'Derivatives', band: 'LEDGER', note: 'Risk-first records; no single score.' },
  { id: 'infrastructure', label: 'Infrastructure / Network Earning', band: 'STAGE+LAYERS', note: 'Network presence suits the globe; NOT_CONNECTED stays labelled.' },
  { id: 'specialized', label: 'Specialized Economies', band: 'STAGE+LAYERS', note: 'GameFi and SocialFi opened by owner ruling 2026-12-14 — honest-live surfaces, execution DISABLED, never a fake room.' },
] as const;

export const DEX58_COUNTS = {
  total: 58,
  livePanels: 53,
  gatedOrNoFeed: 3,
  noLiveLeg: 0,
  structured: 2,
  gatedNoFeed: 3,
  noLiveLeg: 0,
  modeScreens: 31,
  botsPresent: 58,
} as const;

const DOCKS: readonly DockEdge[] = ['left', 'right', 'bottom'];
const SIZES: readonly LayerSize[] = ['compact', 'standard', 'tall'];
const SIZE_HEIGHT: Record<LayerSize, number> = { compact: 120, standard: 200, tall: 320 };

function ChoiceRow<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={shellStyles.rowLabel}>{label}</Text>
      <View style={shellStyles.chipRow}>
        {options.map((option) => (
          <Pressable
            key={option}
            onPress={() => onChange(option)}
            accessibilityRole="button"
            accessibilityLabel={`${label}: ${option}`}
            accessibilityState={{ selected: value === option }}
            style={[
              shellStyles.chip,
              { minHeight: 44, minWidth: 44, justifyContent: 'center' },
              value === option && { borderColor: colors.blueElectric },
            ]}
          >
            <Text style={shellStyles.chipText}>{option.toUpperCase()}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function Dex58ImmersivePanel() {
  const layout = useResponsive();
  const insets = useSafeAreaInsets();
  const [dock, setDock] = useState<DockEdge>('bottom');
  const [size, setSize] = useState<LayerSize>('standard');
  const [pinned, setPinned] = useState(false);
  // Reduced motion: read the system setting; until it answers the
  // state is UNKNOWN and every transition is instant anyway —
  // this panel animates nothing, so motion can never lie.
  const [reduceMotion, setReduceMotion] = useState<boolean | null>(null);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled: boolean) => {
        if (mounted) setReduceMotion(enabled);
      })
      .catch(() => {
        if (mounted) setReduceMotion(null);
      });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);

  const twoPane = layout.cryptoPanes === 'two-pane';
  const stage = (
    <View style={[shellStyles.card, { borderColor: colors.purpleAi }]}>
      <Text style={shellStyles.heading}>Selected screen — large in the centre</Text>
      <Text style={shellStyles.bodyText}>
        {DEX58_COUNTS.livePanels}/{DEX58_COUNTS.total} live panels + {DEX58_COUNTS.structured}{' '}
        structured · modes on {DEX58_COUNTS.modeScreens} · bots present {DEX58_COUNTS.botsPresent}/
        {DEX58_COUNTS.total}. Counts stay distinct — never “all live”.
      </Text>
      <Text style={shellStyles.caption}>
        STAR guides this stage: he names what is UNKNOWN instead of filling it, and he stops at
        OWNER APPROVAL. Execution DISABLED.
      </Text>
      <Pressable
        onPress={() => setPinned((v: boolean) => !v)}
        accessibilityRole="button"
        accessibilityLabel={pinned ? 'Unpin sub-layer' : 'Pin sub-layer'}
        accessibilityState={{ selected: pinned }}
        style={[shellStyles.chip, { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }]}
      >
        <Text style={shellStyles.chipText}>{pinned ? 'PINNED THIS SESSION' : 'PIN SUB-LAYER'}</Text>
      </Pressable>
    </View>
  );

  const layer = (
    <View
      style={[
        shellStyles.card,
        { minHeight: SIZE_HEIGHT[size], justifyContent: 'flex-start' },
        pinned && { borderColor: colors.blueElectric },
      ]}
    >
      <Text style={shellStyles.heading}>
        Sub-layer — docked {dock}, {size}
        {pinned ? ', pinned' : ''}
      </Text>
      <Text style={shellStyles.caption}>
        Pin, dock and size live in this session only — not persisted, no XP or mastery claimed.
        Unmeasured values read UNKNOWN / NO_DATA, never zero, never green.
      </Text>
      <ChoiceRow label="Dock edge" options={DOCKS} value={dock} onChange={setDock} />
      <ChoiceRow label="Layer size" options={SIZES} value={size} onChange={setSize} />
    </View>
  );

  return (
    <View
      style={{
        gap: 12,
        paddingLeft: insets.left,
        paddingRight: insets.right,
        paddingBottom: insets.bottom,
      }}
    >
      <View style={shellStyles.card}>
        <Text style={shellStyles.heading}>DEX 58 immersive parity</Text>
        <Text style={shellStyles.bodyText}>
          Same setup on phone and tablet: band {layout.band}
          {layout.isLandscape ? ' (landscape)' : ''}, {twoPane ? 'two-pane' : 'single column'}.
          Targets ≥44px, text ≥10px, safe-area insets honoured on every form factor.
        </Text>
        <Text style={shellStyles.caption}>
          Reduced motion:{' '}
          {reduceMotion === null
            ? 'UNKNOWN — transitions stay instant until the system answers'
            : reduceMotion
              ? 'ON — pop, dock and resize are instant state changes'
              : 'OFF — transitions may move, state wording never changes'}
          .
        </Text>
      </View>

      {twoPane ? (
        <View
          style={{
            flexDirection: dock === 'bottom' ? 'column' : 'row',
            gap: 12,
            alignItems: 'stretch',
          }}
        >
          {dock === 'left' ? <View style={{ flex: 1 }}>{layer}</View> : null}
          <View style={{ flex: 1.2 }}>{stage}</View>
          {dock !== 'left' ? <View style={{ flex: 1 }}>{layer}</View> : null}
        </View>
      ) : (
        <>
          {stage}
          {layer}
        </>
      )}

      <View style={shellStyles.card}>
        <Text style={shellStyles.heading}>Immersiveness by category — qualitative, no scores</Text>
        {DEX58_CATEGORY_RATINGS.map((rating) => (
          <View key={rating.id} style={{ gap: 2, minHeight: 44, justifyContent: 'center' }}>
            <Text style={shellStyles.rowLabel}>
              {rating.label} — {rating.band}
            </Text>
            <Text style={shellStyles.caption}>{rating.note}</Text>
          </View>
        ))}
        <Text style={shellStyles.caption}>
          Bands describe presentation only — never data quality, returns, or readiness to execute.
        </Text>
      </View>

      <View style={shellStyles.card}>
        <Text style={shellStyles.heading}>Structured pipeline bridges — not mounts</Text>
        <Text style={shellStyles.caption}>
          Same shared contract as web: each structured screen names its candidate pipeline,
          provenance and fallback. A named candidate is NOT_CONNECTED on its screen until
          registry-recorded and probed keyless. Identity, GameFi and SocialFi opened by
          owner ruling 2026-12-14 and are no longer gated seats; the remaining structured
          screens stay RECORDED_ONLY, never mounted on a candidate alone. Counts stay{' '}
          {DEX58_COUNTS.livePanels}/{DEX58_COUNTS.total} live + {DEX58_COUNTS.structured}{' '}
          structured.
        </Text>
        {Object.values(STRUCTURED_BRIDGES).map((bridge) => {
          const readiness = structuredBridgeReadiness(bridge.workspaceId);
          return (
            <View
              key={bridge.workspaceId}
              style={{ gap: 2, minHeight: 44, justifyContent: 'center' }}
            >
              <Text style={shellStyles.rowLabel}>
                {bridge.workspaceId} — {bridge.state} ·{' '}
                {readiness ? readiness.band.replace(/_/g, ' ') : 'UNKNOWN'}
              </Text>
              <Text style={shellStyles.caption}>
                {bridge.candidates.map((c) => c.provider).join(' · ')} —{' '}
                {bridge.candidates.map((c) => c.downState).join(' · ')} on this screen.
              </Text>
              {bridge.candidates.map((c) => c.probeRecord ? (
                <Text key={c.provider} style={shellStyles.caption}>
                  Probe evidence recorded {c.probeRecord.probedAt}:{' '}
                  {c.probeRecord.endpoints.map((e) => `${e.label} HTTP ${e.httpStatus}, CORS ${e.cors}`).join('; ')}
                  {' '}· registry {c.probeRecord.registryIds.join(', ')}. Still not mounted:{' '}
                  {c.probeRecord.notLiveBecause}
                </Text>
              ) : null)}
            </View>
          );
        })}
        <Text style={shellStyles.caption}>
          Readiness is qualitative from recorded evidence only — no score. UNKNOWN is never
          zero, execution DISABLED on phone and tablet alike.
        </Text>
      </View>
    </View>
  );
}
