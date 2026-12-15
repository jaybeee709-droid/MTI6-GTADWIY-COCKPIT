import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { shellStyles } from './SectionShell';
import TruthBlock from './TruthBlock';
import { colors, touch } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import {
  ACQUISITION_WORKFLOW,
  BOT_GUARDRAILS,
  CAMPUS_PHASES,
  CAMPUS_TRIGGER_STATE,
  EQUIPMENT_STATES,
  LAND_REQUIREMENTS,
  MANUFACTURING_STAGES,
  MISSION_CATEGORIES,
  MISSION_CONTROL_SECTIONS,
  MISSION_SECTION_STATE,
  MISSION_STATUSES,
  MISSION_STATUS_OWNER,
  PROPERTY_BANDS,
  TARGET_REGIONS,
  type MissionControlSection,
} from '../data/missionControl';
import EarningsVenturesPanel from './EarningsVenturesPanel';

/**
 * Mission Control — Master Spec V2 panel (docs/MISSION-CONTROL.md).
 * Phone and tablet share the same setup: same five sections, same
 * statuses/categories, same LOCKED $3M campus trigger, same phases
 * 1–9, 44px targets; the shared parity layout only caps/centres
 * content on tablet (SectionShell) and widens grids here.
 * UNKNOWN / NO_DATA / NOT_CONNECTED throughout — no missions,
 * balances, property records, equipment or progress are seeded.
 * Bots never spend, sign, or complete; Daniel approves and acts.
 * No on-device render proof is claimed.
 */
export default function MissionControlPanel({
  initialSection = 'Missions',
}: {
  /** Dedicated Tasks/Projects routes open on their board; the
   *  panel and its (empty) store are the same one Operations hosts. */
  initialSection?: MissionControlSection;
} = {}) {
  const layout = useResponsive();
  const [section, setSection] = useState<MissionControlSection>(initialSection);
  const sectionState = MISSION_SECTION_STATE[section];

  return (
    <View style={{ gap: 16 }}>
      <View style={shellStyles.card}>
        <Text style={shellStyles.heading}>Mission Control — Life OS</Text>
        <Text style={shellStyles.caption}>
          Goals are missions. Dream Engine holds the long horizon, Discovery World feeds
          candidates with provenance, and STAR (he/him) orchestrates the 12 Tribe principals
          under assignment. Bots prepare only — they never spend, never sign, never complete.
          Daniel approves, Daniel signs, Daniel completes. Band: {layout.band} — same setup on
          phone and tablet.
        </Text>
        <View style={shellStyles.chipRow}>
          {MISSION_CONTROL_SECTIONS.map((s) => (
            <Pressable
              key={s}
              accessibilityRole="button"
              accessibilityLabel={`Mission Control section ${s}`}
              accessibilityState={{ selected: section === s }}
              onPress={() => setSection(s)}
              style={[
                shellStyles.chip,
                { minHeight: touch.min },
                section === s && { borderColor: colors.borderActive },
              ]}
            >
              <Text style={shellStyles.chipText}>{s}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <TruthBlock state={sectionState.state} note={`${section}: ${sectionState.note}`} />

      {section === 'Missions' ? (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading}>Mission board — NO_DATA</Text>
          <Text style={shellStyles.caption}>
            No missions are recorded yet and none are invented. A mission carries Daniel&apos;s
            definition of done, a category, a status, dependencies, assigned workforce and a
            prepared next step. Progress is recorded activity with provenance — unmeasured
            progress is UNKNOWN, never a percentage.
          </Text>
          <View
            style={{ flexDirection: layout.isTablet ? 'row' : 'column', flexWrap: 'wrap', gap: 12 }}
          >
            {MISSION_CATEGORIES.map((c) => (
              <View key={c.id} style={{ flexBasis: layout.isTablet ? '47%' : '100%', gap: 2 }}>
                <Text style={shellStyles.rowLabel}>{c.label}</Text>
                <Text style={shellStyles.caption}>{c.covers}</Text>
                <Text style={shellStyles.caption}>Missions: NO_DATA</Text>
              </View>
            ))}
          </View>
          <Text style={shellStyles.caption}>
            Statuses:{' '}
            {MISSION_STATUSES.map(
              (s) => `${s}${MISSION_STATUS_OWNER[s] === 'DANIEL_ONLY' ? ' (Daniel only)' : ''}`,
            ).join(' · ')}
            . Prepared work ends at PREPARED → OWNER APPROVAL.
          </Text>
          {BOT_GUARDRAILS.map((g) => (
            <Text key={g} style={shellStyles.caption}>
              • {g}
            </Text>
          ))}
          <Text style={shellStyles.caption}>
            AI Help is advisory and preparatory. Auto to-dos are bot proposals Daniel accepts,
            edits or dismisses — a bot never marks one done, and none creates a commitment or
            a spend.
          </Text>
        </View>
      ) : null}

      {section === 'Campus' ? (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading}>Sovereign Campus — {CAMPUS_TRIGGER_STATE}</Text>
          <View style={shellStyles.rowBetween}>
            <Text style={shellStyles.rowLabel}>Unlock trigger (Daniel&apos;s target)</Text>
            <Text style={shellStyles.rowValue}>$3M verified funds</Text>
          </View>
          <View style={shellStyles.rowBetween}>
            <Text style={shellStyles.rowLabel}>Funded amount</Text>
            <Text style={shellStyles.rowValue}>UNKNOWN (—)</Text>
          </View>
          <Text style={shellStyles.caption}>
            LOCKED until evidenced funds meet the trigger and Daniel unlocks it. Until then:
            phases defined, land criteria defined, discovery allowed — no acquisition step, no
            offer, no deposit, no commitment. Regions: {TARGET_REGIONS.join(' · ')}.
          </Text>
          {CAMPUS_PHASES.map((p) => (
            <Text key={p.phase} style={shellStyles.caption}>
              Phase {p.phase} — {p.label}: {p.scope}. State: PLANNED (LOCKED), cost UNKNOWN.
            </Text>
          ))}
          <Text style={shellStyles.caption}>
            The future overlay will show campus phases and candidates on the World Engine Map
            (master map) as a vision-labelled layer, distinct from built reality — PLANNED,
            never rendered as existing. Nothing campus-related goes on the Crypto Globe.
          </Text>
        </View>
      ) : null}

      {section === 'Discovery' ? (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading}>Discovery World — land &amp; property</Text>
          <Text style={shellStyles.caption}>
            NOT_CONNECTED — no property-discovery provider is connected and evidenced, so
            candidates are NO_DATA for {TARGET_REGIONS.join(' and ')}. Lawful sources only,
            provenance on every record; a listing is an UNVERIFIED seller claim, asking price
            is not value, and nothing is pinned on the World Engine Map without recorded
            coordinates.
          </Text>
          <Text style={shellStyles.heading}>Land requirements</Text>
          {LAND_REQUIREMENTS.map((r) => (
            <Text key={r} style={shellStyles.caption}>
              • {r}
            </Text>
          ))}
          <Text style={shellStyles.heading}>Property intelligence — qualitative bands</Text>
          {PROPERTY_BANDS.map((b) => (
            <Text key={b.dimension} style={shellStyles.caption}>
              • {b.dimension}: {b.bands.join(' / ')} — evidence or UNKNOWN, never a numeric
              score, no single overall score.
            </Text>
          ))}
          <Text style={shellStyles.caption}>
            Acquisition workflow: {ACQUISITION_WORKFLOW.join(' → ')} → Daniel decides, Daniel
            signs. There is no bot EXECUTED state; financial execution is DISABLED by design.
          </Text>
          <Text style={shellStyles.caption}>
            Roam mode explores the master map with STAR guiding; Vehicle mode keeps the chosen
            transport as travel context. Routing is NOT_CONNECTED until a provider is
            connected and evidenced.
          </Text>
        </View>
      ) : null}

      {section === 'Equipment' ? (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading}>Equipment — NO_DATA</Text>
          <Text style={shellStyles.caption}>
            Register empty; nothing is seeded. States: {EQUIPMENT_STATES.join(' → ')}. OWNED is
            set only when Daniel confirms. Condition, location and value are UNKNOWN until
            Daniel records them. Bots research and prepare comparisons — they never purchase
            equipment.
          </Text>
        </View>
      ) : null}

      {section === 'Making' ? (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading}>Motor / manufacturing — NO_DATA</Text>
          <Text style={shellStyles.caption}>
            Stages: {MANUFACTURING_STAGES.join(' → ')}. No project is recorded yet. Each stage
            is evidenced before the next is claimed — an unbuilt prototype is not
            production-ready, test results are recorded as measured or UNKNOWN, and no output
            or earnings figure exists until recorded from real activity.
          </Text>
        </View>
      ) : null}
      <EarningsVenturesPanel />
    </View>
  );
}
