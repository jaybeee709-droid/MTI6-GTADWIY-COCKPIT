import React from 'react';
import { Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import { sectionById } from '../data/sections';
import { PIPELINE_STAGES, readOpportunities } from '../data/opportunities';

/**
 * Opportunity Dashboard — dedicated mobile route (Wave 5 mobile
 * parity; was a GAP). Web subtitle: "Pipeline ends at PREPARED —
 * costs UNKNOWN, no return figures, nothing executes".
 *
 * Read-only dashboard over the existing L4 pipeline facade
 * (readOpportunities — same Lane B records the Opportunities tab
 * reads, no copy, no new store, and no advance/record/simulate
 * affordance here: stage moves stay owner taps on Opportunities).
 * Per-stage counts are measured from stored records only; no scan
 * input yet is named as such, never a measured zero pipeline.
 * Every record stays UNVERIFIED beside its stage, costs UNKNOWN,
 * no return/APY/score exists to show, dispatch 0, execution
 * DISABLED. A gate refusal is shown and counts withheld.
 */
export default function OpportunityDashboardScreen() {
  const section = sectionById('opportunity-dashboard');
  const state = readOpportunities();
  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state={section.state}>
      {state.gateRefusal ? (
        <TruthBlock state="UNAVAILABLE" note={state.gateRefusal} />
      ) : (
        <>
          <TruthBlock
            state={state.hasScanInput ? 'UNVERIFIED' : 'NOT_CONNECTED'}
            note={
              state.hasScanInput
                ? 'Counts below are measured from pipeline records stored on this device. Stage words are process states, not verification: every record is UNVERIFIED, costs UNKNOWN, and no return figure exists.'
                : 'No scan input yet on this device — the pipeline has no candidates to record. That is NOT_CONNECTED / NO_DATA, not a measured zero, and nothing is invented here.'
            }
          >
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Records</Text><Text style={shellStyles.rowValue}>{state.hasScanInput ? state.records.length : 'NO_DATA'}</Text></View>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Candidates</Text><Text style={shellStyles.rowValue}>{state.hasScanInput ? state.candidates.length : 'NO_DATA'}</Text></View>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Costs</Text><Text style={shellStyles.rowValue}>UNKNOWN</Text></View>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Returns / APY</Text><Text style={shellStyles.rowValue}>UNKNOWN</Text></View>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Execution</Text><Text style={shellStyles.rowValue}>{state.execution}</Text></View>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Dispatched</Text><Text style={shellStyles.rowValue}>{state.dispatched}</Text></View>
          </TruthBlock>
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading} accessibilityRole="header">Pipeline — ends at PREPARED</Text>
            <Text style={shellStyles.caption}>
              There is no stage beyond PREPARED in this system and no execution affordance on this dashboard. Counts are UNMEASURED (—) until scan input exists.
            </Text>
            {PIPELINE_STAGES.map((stage) => (
              <View key={stage} style={shellStyles.rowBetween}>
                <Text style={shellStyles.rowLabel}>{stage}</Text>
                <Text style={shellStyles.rowValue}>{state.hasScanInput ? state.counts[stage] : '—'}</Text>
              </View>
            ))}
          </View>
          {state.ranked.length > 0 && (
            <View style={shellStyles.card}>
              <Text style={shellStyles.heading} accessibilityRole="header">Ranked and beyond — UNVERIFIED</Text>
              <Text style={shellStyles.caption}>{state.rankingRule}</Text>
              {state.ranked.map((r) => (
                <View key={r.id} style={shellStyles.rowBetween}>
                  <Text style={shellStyles.rowLabel}>{r.radar.asset}</Text>
                  <Text style={shellStyles.caption}>{r.pipelineState} · UNVERIFIED · costs UNKNOWN</Text>
                </View>
              ))}
            </View>
          )}
          <Text style={shellStyles.caption}>
            Storage {state.storageState}. Simulations recorded: {state.hasScanInput ? state.simulations.length : '—'} (UNMEASURED until scan input). Nothing executes from this screen.
          </Text>
        </>
      )}
    </SectionShell>
  );
}
