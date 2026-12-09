import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import { sectionById } from '../data/sections';
import {
  L4A_CAP,
  L4A_STAGES,
  STAGE_CLAIMS,
  advanceOpportunity,
  readOpportunities,
  recordCandidate,
  type OpportunitiesState,
} from '../data/opportunities';

/**
 * Opportunities Layer 4-A — session pipeline records.
 *
 * Candidates come from the B1 Money Radar scan; a candidate is
 * not an opportunity until Daniel taps to record it. Records
 * advance by hand to at most FRESHNESS_CHECKED and stay
 * UNVERIFIED beside every stage. No return/APY figures, no
 * score, no execution affordance — observation only. Records
 * and history are SESSION_ONLY_NOT_PERSISTED today.
 */
export default function OpportunitiesScreen() {
  const section = sectionById('opportunities');
  const [state, setState] = useState<OpportunitiesState>(() => readOpportunities());
  const [notice, setNotice] = useState<string | null>(null);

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
                No session records yet — not a measured zero. Records live only in this session.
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
                      onPress={() => {
                        const result = advanceOpportunity(r.id);
                        setState(result.state);
                        setNotice(
                          result.ok
                            ? `${r.radar.asset} advanced to ${result.record?.pipelineState} / UNVERIFIED.`
                            : result.refusal,
                        );
                      }}
                      style={shellStyles.chip}
                      accessibilityRole="button"
                    >
                      <Text style={shellStyles.chipText}>
                        {r.pipelineState === L4A_CAP ? 'AT CAP' : 'ADVANCE'}
                      </Text>
                    </Pressable>
                  </View>
                  <View style={shellStyles.chipRow}>
                    {L4A_STAGES.map((stage) => (
                      <View key={stage} style={shellStyles.chip}>
                        <Text style={shellStyles.chipText}>
                          {stage === r.pipelineState ? `● ${stage}` : stage}
                        </Text>
                      </View>
                    ))}
                  </View>
                  <Text style={shellStyles.caption}>{STAGE_CLAIMS[r.pipelineState]}</Text>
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
              Stage counts from session records only:{' '}
              {L4A_STAGES.map((s) => `${s} ${state.counts[s]}`).join(' · ')}. Records/history{' '}
              {state.storageState} — restart clears them. Dispatch 0, execution DISABLED, no
              return/APY figures ever.
            </Text>
          </View>
        </>
      )}
      {notice ? (
        <View style={shellStyles.card}>
          <Text style={shellStyles.bodyText}>{notice}</Text>
        </View>
      ) : null}
      <View style={shellStyles.card}>
        <Text style={shellStyles.heading}>Pipeline cap</Text>
        <Text style={shellStyles.caption}>
          Manual advance caps at FRESHNESS_CHECKED in this slice. The next canonical step is
          reachable only by running a simulation, which is a separate later decision. Nothing
          here executes a financial action.
        </Text>
      </View>
    </SectionShell>
  );
}
