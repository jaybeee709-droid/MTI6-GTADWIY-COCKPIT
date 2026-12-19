import React from 'react';
import { Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import GtadwiyCard from '../components/GtadwiyCard';
import WorldFeedsPanel from '../components/WorldFeedsPanel';
import { sectionById } from '../data/sections';
import {
  GTADWIY_BUILDINGS,
  GTADWIY_HONESTY,
  GTADWIY_MOVEMENT_MODES,
  GTADWIY_PLACES,
  GTADWIY_PRESENCE_LABEL,
} from '../../../packages/knowledge-data/src/gtadwiy';

/**
 * GTADWIY dedicated mobile route (census gap closed Dec 15, 2026 —
 * previously embedded in the Globe X panel only). Free-roam layer
 * over the World Engine reality layer, from the shared registry
 * (packages/knowledge-data gtadwiy, same home web reads).
 * Interiors/shopping NOT_CONNECTED, checkpoints are web
 * local-recorded state (empty = empty), no fake avatars, no
 * purchasing. Conceptual shell, labelled conceptual.
 */
export default function GtadwiyScreen() {
  const section = sectionById('gtadwiy');
  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state={section.state}>
      <GtadwiyCard />
      <WorldFeedsPanel />
      <Text style={shellStyles.heading}>Places (recorded names only)</Text>
      <View style={shellStyles.card}>
        {GTADWIY_PLACES.map((p) => (
          <View key={p.id} style={shellStyles.rowBetween}>
            <Text style={shellStyles.rowLabel}>{p.label}</Text>
            <Text style={shellStyles.rowValue}>{p.kind} · interior {p.interior}</Text>
          </View>
        ))}
      </View>
      <Text style={shellStyles.heading}>Buildings</Text>
      <View style={shellStyles.card}>
        {GTADWIY_BUILDINGS.map((b) => (
          <View key={b.id} style={shellStyles.rowBetween}>
            <Text style={shellStyles.rowLabel}>{b.label}</Text>
            <Text style={shellStyles.rowValue}>{b.access} · {b.interior}</Text>
          </View>
        ))}
      </View>
      <Text style={shellStyles.heading}>Movement modes</Text>
      <Text style={shellStyles.bodyText}>
        {GTADWIY_MOVEMENT_MODES.map((m) => m.label).join(' · ')} — navigation modes over
        recorded places, not simulated travel.
      </Text>
      <TruthBlock
        state="NOT_CONNECTED"
        note={`${GTADWIY_HONESTY.art}. ${GTADWIY_HONESTY.interiors}. ${GTADWIY_HONESTY.shopping}. Checkpoints: ${GTADWIY_HONESTY.checkpoints} (web local state; none claimed on mobile). ${GTADWIY_PRESENCE_LABEL}.`}
      />
    </SectionShell>
  );
}
