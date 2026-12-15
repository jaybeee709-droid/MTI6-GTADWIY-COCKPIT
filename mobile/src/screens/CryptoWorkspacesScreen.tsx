import React from 'react';
import { Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import { sectionById } from '../data/sections';
import { CAPABILITY_LADDER, readWorkspaceCoverage } from '../data/registry';

/**
 * Crypto Workspaces — dedicated mobile route (Wave 4 mobile parity;
 * was EMBEDDED_ONLY as a coverage summary inside Crypto World).
 * Same readWorkspaceCoverage facade over the shared
 * crypto-workspaces-data registry — one registry, no copy, no new
 * store. Records are UNVERIFIED / FROZEN coverage, not live
 * activity: a workspace row existing never means it is running,
 * and EXECUTE appears in no row and stays DISABLED.
 */
export default function CryptoWorkspacesScreen() {
  const section = sectionById('crypto-workspaces');
  const coverage = readWorkspaceCoverage();
  const data = coverage.ok ? coverage.data : null;
  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state={section.state}>
      {!data ? (
        <TruthBlock state="UNAVAILABLE" note={coverage.refusal ?? 'Registry read refused by the gate.'} />
      ) : (
        <>
          <TruthBlock
            state="UNVERIFIED"
            note={`Coverage record only (${coverage.provenance}; freshness ${coverage.freshness}). ${data.total} workspaces recorded, ${data.gated} expansion-gated with no canonical activity invented. No workspace activity is measured on this device — activity is UNMEASURED, never zero and never LIVE. Capability ladder tops out below EXECUTE, which stays DISABLED.`}
          />
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading} accessibilityRole="header">By group</Text>
            {data.byGroup.map((g) => (
              <View key={g.id} style={shellStyles.rowBetween}>
                <Text style={shellStyles.rowLabel}>{g.label}</Text>
                <Text style={shellStyles.rowValue}>{g.count}</Text>
              </View>
            ))}
            <Text style={shellStyles.heading} accessibilityRole="header">By recorded status</Text>
            {data.byStatus.map((s) => (
              <View key={s.status} style={shellStyles.rowBetween}>
                <Text style={shellStyles.rowLabel}>{s.status}</Text>
                <Text style={shellStyles.rowValue}>{s.count}</Text>
              </View>
            ))}
            <Text style={shellStyles.heading} accessibilityRole="header">Capability ladder tops</Text>
            {data.ladderTops.map((l) => (
              <View key={l.rung} style={shellStyles.rowBetween}>
                <Text style={shellStyles.rowLabel}>{l.rung}</Text>
                <Text style={shellStyles.rowValue}>{l.count}</Text>
              </View>
            ))}
            <Text style={shellStyles.caption}>
              Ladder: {CAPABILITY_LADDER.join(' → ')}. EXECUTE is in no row.
            </Text>
          </View>
          {data.byGroup.map((g) => (
            <View key={g.id} style={shellStyles.card}>
              <Text style={shellStyles.heading} accessibilityRole="header">{g.label} ({g.count})</Text>
              {data.rows
                .filter((r) => r.group === g.id)
                .map((r) => (
                  <View key={r.id} style={shellStyles.rowBetween}>
                    <Text style={[shellStyles.rowLabel, { flex: 1 }]}>{r.title}</Text>
                    <Text style={shellStyles.caption}>
                      {r.status} · top {r.ladderTop}{r.gated ? ' · GATED' : ''}
                    </Text>
                  </View>
                ))}
            </View>
          ))}
        </>
      )}
    </SectionShell>
  );
}
