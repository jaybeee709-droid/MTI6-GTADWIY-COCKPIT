import React, { useState } from 'react';
import WorldEngineMapPanel from '../components/WorldEngineMapPanel';
import BotExpansionPanel from '../components/BotExpansionPanel';
import StarCommandPanel from '../components/StarCommandPanel';
import AcquisitionQueuePanel from '../components/AcquisitionQueuePanel';
import BotOpsDepthPanel from '../components/BotOpsDepthPanel';
import { Pressable, Text, View } from 'react-native';
import SectionShell, { shellStyles } from '../components/SectionShell';
import TruthBlock from '../components/TruthBlock';
import StatusPill from '../components/StatusPill';
import { sectionById } from '../data/sections';
import { readApiRegistry, readAssignments } from '../data/registry';
import { boardStateAt, dismissSignal, readScanState, runManualScan, type ScanState } from '../data/moneyRadarScan';

/** Bot Operations — Registry Layer 2: canonical principals and
 *  API registry counts. Assignments NOT mirrored, workers "—". */
export default function BotOperationsScreen() {
  const section = sectionById('bot-ops');
  const assignments = readAssignments();
  const api = readApiRegistry();
  const [scan, setScan] = useState<ScanState>(() => readScanState());
  const [scanning, setScanning] = useState(false);
  const runScan = () => {
    setScanning(true);
    runManualScan().then(setScan).finally(() => setScanning(false));
  };
  return (
    <SectionShell glyph={section.glyph} title={section.title} subtitle={section.subtitle} state={section.state}>
      <View style={shellStyles.card}>
        <View style={shellStyles.rowBetween}>
          <Text style={shellStyles.heading}>✨ STAR</Text>
          <StatusPill state="DEMO" />
        </View>
        <Text style={shellStyles.bodyText}>Local brain on this device (DEMO). Gateway NOT_CONNECTED. Runtime gate OPEN (owner ruling Dec 14); heartbeat NOT_CONNECTED until core evidence.</Text>
      </View>
      <StarCommandPanel />
      {!assignments.ok || !assignments.data ? (
        <TruthBlock state="UNAVAILABLE" note={assignments.refusal ?? 'Registry read refused by the gate.'} />
      ) : (
        <>
          <View style={shellStyles.card}>
            <Text style={shellStyles.heading}>Tribe principals</Text>
            <Text style={shellStyles.caption}>The 12 persistent principals — permanent identities from the canonical roster.</Text>
            <View style={shellStyles.chipRow}>
              {assignments.data.principals.map((p) => (
                <View key={p.id} style={shellStyles.chip}><Text style={shellStyles.chipText}>{p.displayName}</Text></View>
              ))}
            </View>
          </View>
          <TruthBlock state="NOT_CONNECTED" note={assignments.data.note}>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Workers active</Text><Text style={shellStyles.rowValue}>—</Text></View>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Assignments</Text><Text style={shellStyles.rowValue}>NOT_CONNECTED</Text></View>
            <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Workers recorded</Text><Text style={shellStyles.rowValue}>{assignments.data.workersRecorded}</Text></View>
          </TruthBlock>
        </>
      )}

      <View style={shellStyles.card}>
        <Text style={shellStyles.heading}>★ STAR COMMAND — WORKERS</Text>
        <Text style={shellStyles.caption}>Owner → STAR → Tribes → Departments → Workers → Micro Workers. Runtime gate OPEN (owner ruling Dec 14, 2026).</Text>
        <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Roster</Text><Text style={shellStyles.rowValue}>1 STAR + 12 Tribes + 7 Angels</Text></View>
        <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Workers active</Text><Text style={shellStyles.rowValue}>0 · NOT_CONNECTED</Text></View>
        <Text style={shellStyles.caption}>Spawn / assign / archive are prepare flows on web — owner approves, runtime core executes. No heartbeat evidence on this device; no activity claimed. Tribe names JUDAH..BENJAMIN stay; ATHENA/TITAN-style names are role assignments only (name ruling pending).</Text>
      </View>
      <View style={shellStyles.card}>
        <View style={shellStyles.rowBetween}>
          <Text style={shellStyles.heading}>Money Radar scan</Text>
          <Text style={shellStyles.caption}>{scan.lastScan ? scan.lastScan.freshness : 'NO SCAN YET'}</Text>
        </View>
        <Text style={shellStyles.bodyText}>
          {scan.lastScan
            ? `${scan.lastScan.note} Signals ${scan.signals.length}, candidates ${scan.candidates.length} (DISCOVERED / UNVERIFIED), dispatched 0.`
            : 'No scan run yet — no results claimed. One tap runs one manual BTC/ETH/SOL price-signal scan.'}
        </Text>
        {scan.signals.map((sig) => (
          <View key={sig.id} style={shellStyles.rowBetween}>
            <Text style={[shellStyles.rowLabel, { flex: 1 }]}>{sig.asset} {sig.signalType} · {boardStateAt(sig, Date.now())} · {sig.freshness}</Text>
            <Pressable onPress={() => setScan(dismissSignal(sig.id))} style={shellStyles.chip} accessibilityRole="button">
              <Text style={shellStyles.chipText}>DISMISS</Text>
            </Pressable>
          </View>
        ))}
        <Text style={shellStyles.caption}>
          {scan.attribution}. Signals/history {scan.storageState}. Observation only, execution DISABLED.
        </Text>
        <Pressable onPress={runScan} disabled={scanning} style={shellStyles.chip} accessibilityRole="button">
          <Text style={shellStyles.chipText}>{scanning ? 'SCANNING…' : 'RUN MANUAL SCAN'}</Text>
        </Pressable>
      </View>
      {api.ok && api.data ? (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading}>API registry</Text>
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Catalog entries</Text><Text style={shellStyles.rowValue}>{api.data.total}</Text></View>
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Wired</Text><Text style={shellStyles.rowValue}>{api.data.wired}</Text></View>
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Wired fallback / no fallback</Text><Text style={shellStyles.rowValue}>{api.data.wiredFallback} / {api.data.noFallback}</Text></View>
          <View style={shellStyles.rowBetween}><Text style={shellStyles.rowLabel}>Usage</Text><Text style={shellStyles.rowValue}>UNKNOWN</Text></View>
          <Text style={shellStyles.caption}>Catalog record only — key names, never values; no provider is called from mobile. UNVERIFIED.</Text>
        </View>
      ) : null}
          <AcquisitionQueuePanel />
      <BotOpsDepthPanel />
          <WorldEngineMapPanel surface="bot-ops" />
          <BotExpansionPanel surface="bot-ops" />
    </SectionShell>
  );
}
