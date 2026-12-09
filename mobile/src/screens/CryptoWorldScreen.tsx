import React from 'react';
import { Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import { sectionById } from '../data/sections';
import { readLifecycle, readWorkspaceCoverage } from '../data/registry';

/** Crypto World — Registry Layer 2: canonical workspace coverage
 *  read through the gate. Frozen/UNVERIFIED, never live. */
export default function CryptoWorldScreen() {
  const section = sectionById('crypto-world');
  const coverage = readWorkspaceCoverage();
  const lifecycle = readLifecycle();
  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state={section.state}>
      {!coverage.ok || !coverage.data ? (
        <TruthBlock state="UNAVAILABLE" note={coverage.refusal ?? 'Registry read refused by the gate.'} />
      ) : (
        <>
          <TruthBlock
            state="UNVERIFIED"
            note={`${coverage.data.total} canonical workspaces, coverage as recorded — frozen registry data, not live status. ${coverage.data.gated} owner-gated seats. Execution DISABLED on every row.`}
          />
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading}>Coverage by group</Text>
            {coverage.data.byGroup.map((g) => (
              <View key={g.id} style={shellStyles.rowBetween}>
                <Text style={shellStyles.rowLabel}>{g.label}</Text>
                <Text style={shellStyles.rowValue}>{g.count}</Text>
              </View>
            ))}
          </View>
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading}>Coverage by status</Text>
            {coverage.data.byStatus.map((s) => (
              <View key={s.status} style={shellStyles.rowBetween}>
                <Text style={shellStyles.rowLabel}>{s.status}</Text>
                <Text style={shellStyles.rowValue}>{s.count}</Text>
              </View>
            ))}
            <Text style={shellStyles.caption}>Source: {coverage.provenance}. Freshness FROZEN · truth UNVERIFIED.</Text>
          </View>
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading}>Workspaces</Text>
            {coverage.data.rows.map((r) => (
              <View key={r.id} style={shellStyles.rowBetween}>
                <Text style={[shellStyles.rowLabel, { flex: 1 }]}>{r.title}</Text>
                <Text style={shellStyles.caption}>{r.status} · {r.ladderTop}</Text>
              </View>
            ))}
          </View>
        </>
      )}
      {lifecycle.ok && lifecycle.data ? (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading}>Lifecycle</Text>
          <View style={shellStyles.chipRow}>
            {lifecycle.data.stages.map((s) => (
              <View key={s.id} style={shellStyles.chip}>
                <Text style={shellStyles.chipText}>{s.label}{s.disabled ? ' · DISABLED' : ''}</Text>
              </View>
            ))}
          </View>
          <Text style={shellStyles.caption}>
            {lifecycle.data.counts.mappedMajors} Major-Activity links resolve; {lifecycle.data.counts.unmappedWorkspaces.length} workspace(s) map to none and say so. The lifecycle records position — it runs nothing.
          </Text>
        </View>
      ) : null}
    </SectionShell>
  );
}
