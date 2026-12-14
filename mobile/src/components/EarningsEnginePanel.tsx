import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { shellStyles } from './SectionShell';
import {
  DISCOVERY_LAYERS, DISCOVERY_LAYER_RULES, EARNINGS_ZOOM_LADDER,
  EARNINGS_ZOOM_RULES, OIS_FLOW, OPPORTUNITY_WORKFLOW, VAULT_SECTIONS,
  scannerCounts, type EarningsEngineRecord, type EarningsZoomLevel,
} from '../../../packages/knowledge-data/src/earnings-engine';
import {
  DISCOVERY_SEAMS, starEarningsSummary,
} from '../../../packages/knowledge-data/src/earnings-discovery-seams';

/** Earnings World Engine on Expo (Track E mobile seam). Same
 *  shared contract as web — phone = tablet setup, 44px
 *  targets, honest NO_PINS / NO_DATA / UNKNOWN. Recorded
 *  counts only; worldwide discovery, not owned-only; bots
 *  prepare, Daniel approves and signs. */
export default function EarningsEnginePanel({
  records = [],
}: { records?: EarningsEngineRecord[] }) {
  const [zoom, setZoom] = useState<EarningsZoomLevel>('WORLD');
  const counts = useMemo(() => scannerCounts(records), [records]);
  const rule = EARNINGS_ZOOM_RULES.find((r) => r.level === zoom);
  return (
    <View>
      <Text style={shellStyles.heading}>Earnings World Engine</Text>
      <Text style={shellStyles.bodyText}>
        {counts.state === 'NO_DATA'
          ? 'NO_DATA · NO_PINS — no sourced opportunities recorded yet.'
          : `${counts.total} recorded · ${counts.pins} pins`}
        {' '}· {OIS_FLOW.join(' > ')}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {EARNINGS_ZOOM_LADDER.map((level, i) => (
          <Pressable key={level} accessibilityRole="button"
            accessibilityLabel={EARNINGS_ZOOM_RULES[i].label}
            accessibilityState={{ selected: zoom === level }}
            onPress={() => setZoom(level)}
            style={[shellStyles.chip, { minHeight: 44 }]}>
            <Text style={shellStyles.chipText}>
              {zoom === level ? '▸ ' : ''}{EARNINGS_ZOOM_RULES[i].label}
            </Text>
          </Pressable>
        ))}
      </View>
      <Text style={shellStyles.bodyText}>{rule?.requires} NO_PINS until sourced records exist.</Text>
      {DISCOVERY_LAYERS.map((layer) => (
        <Text key={layer} style={shellStyles.bodyText}>
          {DISCOVERY_LAYER_RULES[layer].label}:{' '}
          {counts.state === 'NO_DATA' ? 'NO_DATA' : counts.byLayer[layer]} —{' '}
          {DISCOVERY_LAYER_RULES[layer].gate}
        </Text>
      ))}
      <Text style={shellStyles.bodyText}>
        Workflow (no jumps): {OPPORTUNITY_WORKFLOW.join(' > ')} — Daniel only approves.
      </Text>
      <Text style={shellStyles.bodyText}>
        Vault: {VAULT_SECTIONS.join(' · ')} — permanent provenance.
      </Text>
      <Text style={shellStyles.bodyText}>
        Discovery seams: {DISCOVERY_SEAMS.length} lawful lanes drafted, NOT CONNECTED —{' '}
        {starEarningsSummary(records, new Date().toISOString().slice(0, 10)).discoverySeams.display}
      </Text>
      <Text style={shellStyles.bodyText}>
        STAR summary: scanner {counts.state === 'NO_DATA' ? 'NO_DATA · NO_PINS' : `${counts.total} recorded`} ·
        ventures progress {starEarningsSummary(records, new Date().toISOString().slice(0, 10)).ventures.progressBand.replace(/_/g, ' ')} ·
        bots prepare, Daniel approves and signs.
      </Text>
    </View>
  );
}
