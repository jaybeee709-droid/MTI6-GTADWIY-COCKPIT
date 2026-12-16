import React, { useState } from 'react';
import WorldEngineMapPanel from '../components/WorldEngineMapPanel';
import { Pressable, Text, TextInput, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import { colors } from '../theme/tokens';
import TruthBlock from '../components/TruthBlock';
import { sectionById } from '../data/sections';
import {
  L4A_CAP,
  PIPELINE_STAGES,
  STAGE_CLAIMS,
  advanceOpportunity,
  dimensionsNote,
  prepareOpportunity,
  rankOpportunities,
  readOpportunities,
  recommendOpportunity,
  recordCandidate,
  simulateOpportunity,
  type OpportunitiesState,
  type OpportunityRecord,
} from '../data/opportunities';

/**
 * Opportunities Layer 4-A + L4-B — pipeline records.
 *
 * Candidates come from the B1 Money Radar scan; a candidate is
 * not an opportunity until Daniel taps to record it. Manual
 * advance caps at FRESHNESS_CHECKED; SIMULATED only by running
 * a simulation, RANKED only by evidence-dimension ordering,
 * RECOMMENDED/PREPARED only by Daniel's taps. UNVERIFIED beside
 * every stage. No return/APY figures, no score, no execution
 * affordance — PREPARED is terminal. Records, simulations, and
 * history carry the measured Lane B storage state.
 */
export default function OpportunitiesScreen() {
  const section = sectionById('opportunities');
  const [state, setState] = useState<OpportunitiesState>(() => readOpportunities());
  const [notice, setNotice] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USD');

  const act = (
    result: { ok: boolean; refusal: string | null; state: OpportunitiesState },
    okText: string,
  ) => {
    setState(result.state);
    setNotice(result.ok ? okText : result.refusal);
  };

  const tailButton = (r: OpportunityRecord) => {
    if (r.pipelineState === L4A_CAP) {
      return {
        label: 'SIMULATE',
        onPress: () =>
          act(
            simulateOpportunity(r.id, amount, currency),
            `${r.radar.asset} SIMULATED / UNVERIFIED — SIMULATION_ONLY, NOT EXECUTED, outcome UNKNOWN.`,
          ),
      };
    }
    if (r.pipelineState === 'SIMULATED') {
      return {
        label: 'RANK',
        onPress: () =>
          act(rankOpportunities(), 'Ranked by evidence dimensions only — no score, quality not certified.'),
      };
    }
    if (r.pipelineState === 'RANKED') {
      return {
        label: 'RECOMMEND',
        onPress: () =>
          act(
            recommendOpportunity(r.id),
            `${r.radar.asset} RECOMMENDED / UNVERIFIED by your tap. Dimensions: ${dimensionsNote(r)}.`,
          ),
      };
    }
    if (r.pipelineState === 'RECOMMENDED') {
      return {
        label: 'PREPARE',
        onPress: () =>
          act(
            prepareOpportunity(r.id),
            `${r.radar.asset} PREPARED / UNVERIFIED — terminal summary. Nothing here executes.`,
          ),
      };
    }
    if (r.pipelineState === 'PREPARED') {
      return {
        label: 'PREPARED · TERMINAL',
        onPress: () =>
          act(advanceOpportunity(r.id), ''),
      };
    }
    return {
      label: 'ADVANCE',
      onPress: () => {
        const result = advanceOpportunity(r.id);
        act(
          result,
          `${r.radar.asset} advanced to ${result.record?.pipelineState} / UNVERIFIED.`,
        );
      },
    };
  };

  const recordedKeys = new Set(
    state.records.map((r) => `${r.radar.asset}|${[...r.radar.signalIds].sort().join(',')}`),
  );

  return (
    <SectionShell
      glyph={section.glyph}
      title={section.title}
      subtitle={section.subtitle}
      state={section.state}
    >
      {state.gateRefusal ? (
        <TruthBlock state="UNAVAILABLE" note={state.gateRefusal} />
      ) : (
        <>
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading}>Candidates from Money Radar</Text>
            {state.candidates.length === 0 ? (
              <Text style={shellStyles.bodyText}>
                {state.hasScanInput
                  ? 'No candidates from the last scan — that is the scan result, not a claim that none exist.'
                  : 'No candidates yet — run a Money Radar scan in Bot Operations first. An empty list here means not scanned, not that none exist.'}
              </Text>
            ) : (
              state.candidates.map((c) => {
                const key = `${c.asset}|${[...c.signalIds].sort().join(',')}`;
                const already = recordedKeys.has(key);
                return (
                  <View key={key} style={shellStyles.rowBetween}>
                    <Text style={[shellStyles.rowLabel, { flex: 1 }]}>
                      {c.asset} · {c.boardState} · {c.freshness} · evidence {c.evidenceCount} ·
                      DISCOVERED / UNVERIFIED
                    </Text>
                    <Pressable
                      disabled={already || c.boardState === 'EXPIRED'}
                      onPress={() => {
                        const result = recordCandidate(c);
                        setState(result.state);
                        setNotice(
                          result.ok
                            ? result.created
                              ? `${c.asset} recorded at DISCOVERED / UNVERIFIED.`
                              : `${c.asset} already recorded — showing the existing record.`
                            : result.refusal,
                        );
                      }}
                      style={shellStyles.chip}
                      accessibilityRole="button"
                    >
                      <Text style={shellStyles.chipText}>
                        {already ? 'RECORDED' : c.boardState === 'EXPIRED' ? 'EXPIRED' : 'RECORD'}
                      </Text>
                    </Pressable>
                  </View>
                );
              })
            )}
            <Text style={shellStyles.caption}>
              A candidate is not an opportunity until you record it, and a record is not a
              recommendation. Powered by CoinGecko.
            </Text>
          </View>

          <View style={shellStyles.card}>
            <Text style={shellStyles.heading}>Session records</Text>
            {state.records.length === 0 ? (
              <Text style={shellStyles.bodyText}>
                No records yet — not a measured zero.
              </Text>
            ) : (
              state.records.map((r) => (
                <View key={r.id} style={{ gap: 6 }}>
                  <View style={shellStyles.rowBetween}>
                    <Text style={[shellStyles.rowLabel, { flex: 1 }]}>
                      {r.title} · {r.pipelineState} / UNVERIFIED
                      {r.radar.staleAtRecord ? ' · STALE at record' : ''}
                    </Text>
                    <Pressable
                      onPress={tailButton(r).onPress}
                      style={shellStyles.chip}
                      accessibilityRole="button"
                    >
                      <Text style={shellStyles.chipText}>{tailButton(r).label}</Text>
                    </Pressable>
                  </View>
                  <View style={shellStyles.chipRow}>
                    {PIPELINE_STAGES.map((stage) => (
                      <View key={stage} style={shellStyles.chip}>
                        <Text style={shellStyles.chipText}>
                          {stage === r.pipelineState ? `● ${stage}` : stage}
                        </Text>
                      </View>
                    ))}
                  </View>
                  <Text style={shellStyles.caption}>{STAGE_CLAIMS[r.pipelineState]}</Text>
                  <Text style={shellStyles.caption}>
                    Evidence dimensions: {dimensionsNote(r)}.
                    {r.rankPosition ? ` Attention order ${r.rankPosition}.` : ''}
                  </Text>
                  {r.preparationSummary ? (
                    <Text style={shellStyles.caption}>{r.preparationSummary}</Text>
                  ) : null}
                  {r.lastAdvanceNote ? (
                    <Text style={shellStyles.caption}>{r.lastAdvanceNote}</Text>
                  ) : null}
                  <Text style={shellStyles.caption}>
                    Chain/network/protocol/strategy UNKNOWN. Costs UNKNOWN by name (
                    {r.costs.map((c) => c.label).join(', ')}). Risk dimensions UNKNOWN (
                    {r.risks.length} listed, no score). Dependencies:{' '}
                    {r.dependencies.map((d) => `${d.name} ${d.state}`).join(' · ')}.
                  </Text>
                  {state.history
                    .filter((h) => h.recordId === r.id)
                    .map((h, i) => (
                      <Text key={`${h.at}-${i}`} style={shellStyles.caption}>
                        {h.from ?? '—'} → {h.to} · reason {h.reason}
                      </Text>
                    ))}
                </View>
              ))
            )}
            <Text style={shellStyles.caption}>
              Stage counts from stored records only:{' '}
              {PIPELINE_STAGES.map((s) => `${s} ${state.counts[s]}`).join(' · ')}.
              Records/simulations/history {state.storageState}. Dispatch 0, execution
              DISABLED, no return/APY figures ever, no score.
              {state.quarantinedRecords > 0
                ? ` ${state.quarantinedRecords} stored record(s) failed read-time validation and are quarantined — excluded from counts above.`
                : ''}
            </Text>
          </View>
        </>
      )}
      <View style={shellStyles.card}>
        <Text style={shellStyles.heading}>Simulation assumptions</Text>
        <Text style={shellStyles.caption}>
          Amount and currency below are your ASSUMPTIONS for SIMULATE, not sourced
          figures. Prices, costs, and expected outcome stay UNKNOWN; a simulation
          is SIMULATION_ONLY and NOT EXECUTED, never a forecast.
        </Text>
        <TextInput
          value={amount}
          onChangeText={setAmount}
          placeholder="Amount assumption (optional)"
          keyboardType="numeric"
          placeholderTextColor={colors.textMuted}
          style={shellStyles.input}
          accessibilityLabel="Simulation amount assumption"
        />
        <TextInput
          value={currency}
          onChangeText={setCurrency}
          placeholder="Currency assumption"
          autoCapitalize="characters"
          placeholderTextColor={colors.textMuted}
          style={shellStyles.input}
          accessibilityLabel="Simulation currency assumption"
        />
      </View>
      <View style={shellStyles.card}>
        <Text style={shellStyles.heading}>Ranked — attention order</Text>
        <Text style={shellStyles.caption}>{state.rankingRule}</Text>
        {state.ranked.length === 0 ? (
          <Text style={shellStyles.bodyText}>
            Nothing ranked yet — simulate a record at FRESHNESS_CHECKED, then RANK.
          </Text>
        ) : (
          state.ranked.map((r) => (
            <Text key={r.id} style={shellStyles.caption}>
              {r.rankPosition ?? '—'}. {r.title} · {r.pipelineState} / UNVERIFIED ·{' '}
              {dimensionsNote(r)}
            </Text>
          ))
        )}
        <Pressable
          onPress={() =>
            act(rankOpportunities(), 'Ranked by evidence dimensions only — no score.')
          }
          style={shellStyles.chip}
          accessibilityRole="button"
        >
          <Text style={shellStyles.chipText}>RANK SIMULATED RECORDS</Text>
        </Pressable>
      </View>
      {notice ? (
        <View style={shellStyles.card}>
          <Text style={shellStyles.bodyText}>{notice}</Text>
        </View>
      ) : null}
      <View style={shellStyles.card}>
        <Text style={shellStyles.heading}>Pipeline end</Text>
        <Text style={shellStyles.caption}>
          Manual advance caps at FRESHNESS_CHECKED. SIMULATED only by simulation,
          RANKED only by evidence dimensions, RECOMMENDED and PREPARED only by your
          taps. PREPARED is terminal: execution is your own hand elsewhere, under a
          separate decision. Nothing here executes, signs, or hands off.
        </Text>
      </View>
          <WorldEngineMapPanel surface="opportunities" />
    </SectionShell>
  );
}
