import React from 'react';
import { Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import { sectionById } from '../data/sections';
import { boardStateAt, readScanState, SCAN_SYMBOLS } from '../data/moneyRadarScan';

/**
 * Money Radar — dedicated mobile route (Wave 5 mobile parity; was
 * EMBEDDED_ONLY inside Crypto World / Bot Operations). Web subtitle:
 * "Scan surface — signals vs the stored baseline, feeds
 * NOT_CONNECTED until a scan runs".
 *
 * Read-only facade over the existing B1 scan store
 * (readScanState — same records Bot Operations and Opportunities
 * read, no copy, no new store). This screen runs no scan and
 * fetches nothing: running a scan stays the owner's manual tap on
 * the existing surfaces. No scan yet reads NO_DATA / NOT_CONNECTED,
 * never a measured zero; signal counts below are measured from the
 * stored records only. Signals are UNVERIFIED observations, dispatch
 * is structurally 0, execution DISABLED.
 */
export default function MoneyRadarScreen() {
  const section = sectionById('money-radar');
  const scan = readScanState();
  const now = Date.now();
  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state={section.state}>
      {scan.lastScan === null ? (
        <TruthBlock
          state="NOT_CONNECTED"
          note="No scan has run on this device yet — feeds are NOT_CONNECTED until a manual scan runs on Bot Operations. This is NO_DATA, not a measured zero, and no signal is invented here."
        >
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Last scan</Text><Text style={shellStyles.rowValue}>NO_DATA</Text></View>
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Scan symbols</Text><Text style={shellStyles.rowValue}>{SCAN_SYMBOLS.join(' · ')}</Text></View>
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Execution</Text><Text style={shellStyles.rowValue}>{scan.execution}</Text></View>
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Dispatched</Text><Text style={shellStyles.rowValue}>{scan.dispatched}</Text></View>
        </TruthBlock>
      ) : (
        <TruthBlock
          state="UNVERIFIED"
          note={`Last manual scan ${new Date(scan.lastScan.at).toLocaleString()} — freshness ${scan.lastScan.freshness}${scan.lastScan.code ? ` (${scan.lastScan.code})` : ''}. ${scan.lastScan.note} Signals are UNVERIFIED observations vs the stored baseline, never advice and never activity.`}
        >
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Stored signals</Text><Text style={shellStyles.rowValue}>{scan.signals.length}</Text></View>
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Candidates</Text><Text style={shellStyles.rowValue}>{scan.candidates.length}</Text></View>
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Scan history</Text><Text style={shellStyles.rowValue}>{scan.history.length}</Text></View>
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Execution</Text><Text style={shellStyles.rowValue}>{scan.execution}</Text></View>
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Dispatched</Text><Text style={shellStyles.rowValue}>{scan.dispatched}</Text></View>
        </TruthBlock>
      )}
      {scan.candidates.length > 0 && (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading} accessibilityRole="header">Candidates — UNVERIFIED</Text>
          <Text style={shellStyles.caption}>
            Derived from stored signals only. A candidate is not an opportunity until Daniel records it on Opportunities; nothing here advances, dispatches, or executes.
          </Text>
          {scan.candidates.map((c) => (
            <View key={c.asset} style={shellStyles.rowBetween}>
              <Text style={shellStyles.rowLabel}>{c.asset}</Text>
              <Text style={shellStyles.caption}>{c.boardState} · {c.freshness} · {c.verification}</Text>
            </View>
          ))}
        </View>
      )}
      {scan.signals.length > 0 && (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading} accessibilityRole="header">Stored signals</Text>
          {scan.signals.map((s) => (
            <View key={s.id} style={shellStyles.rowBetween}>
              <Text style={shellStyles.rowLabel}>{s.asset} {s.signalType}</Text>
              <Text style={shellStyles.caption}>{boardStateAt(s, now)} · {s.freshness} · UNVERIFIED</Text>
            </View>
          ))}
        </View>
      )}
      <Text style={shellStyles.caption}>
        Storage {scan.storageState}. {scan.attribution}. Observation only — prices are not balances, no returns/APY, execution DISABLED.
        {scan.quarantinedRecords > 0
          ? ` ${scan.quarantinedRecords} stored record(s) failed read-time validation and are quarantined — excluded above, never shown as observations.`
          : ''}
      </Text>
    </SectionShell>
  );
}
