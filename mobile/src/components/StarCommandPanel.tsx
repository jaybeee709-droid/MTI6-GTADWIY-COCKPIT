import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { shellStyles } from './SectionShell';
import { colors } from '../theme/tokens';
import { derivePresence } from '../../../packages/knowledge-data/src/bot-presence-v4';
import {
  starCommandHonestyViolations, starCommandSummary,
} from '../../../packages/knowledge-data/src/star-command';
import {
  heartbeatSummary, hierarchyDepth, tribeAssignmentBoard,
} from '../../../packages/knowledge-data/src/star-command-depth2';

/** STAR Command on Expo (Lane H mobile parity, 2026-12-14).
 *  Same single-home contract as web
 *  (packages/knowledge-data/src/star-command.ts) — phone =
 *  tablet, never a copy. Recorded state only: DEX counts
 *  derived from CRYPTO_COUNTS_PRESERVED via starCommandSummary,
 *  approved Angels derived from APPROVED_ANGELS,
 *  Earnings seams + wallet NOT_CONNECTED, measured presence
 *  (this screen open; no server tick read on mobile).
 *  Assignments/missions live in the web store and are not
 *  mirrored here, so boards read UNASSIGNED / NO_DATA rather
 *  than inventing records. WORKERS ACTIVE = 0 ·
 *  NOT_CONNECTED — no worker runtime, no fabricated activity.
 *  Violet = STAR identity, green = verified/recorded-complete
 *  only, amber = caution, red never appears here. */
const BAND_COLOR: Record<string, string> = {
  COMPLETE_RECORDED: colors.greenVerified,
  IN_PROGRESS: colors.blueElectric,
  NOT_STARTED: colors.yellowCaution,
  NOT_CONNECTED: colors.steel,
};

export default function StarCommandPanel() {
  const summary = useMemo(() => starCommandSummary({
    presence: derivePresence({
      pageOpen: true, runningBotIds: [], speakingBotId: null, joinedBotIds: [],
      server: { state: null, tickCount: null, lastRunAt: null, latestPrincipals: [] },
    }),
    assignments: {},
    missions: [],
  }), []);
  const violations = starCommandHonestyViolations();
  // Depth 2 (Lane 16): same single-home board; mobile has no worker
  // store mirror, so heartbeat reads NOT_CONNECTED honestly.
  const depth2Board = tribeAssignmentBoard({}, [], [], Date.now());
  const depth2Heartbeat = heartbeatSummary([], Date.now());
  const depth2Hierarchy = hierarchyDepth([], null);

  return (
    <View style={[shellStyles.card, { borderColor: colors.purpleAi }]}>
      <Text style={[shellStyles.heading, { color: colors.purpleAi }]}>★ STAR COMMAND</Text>
      <Text style={shellStyles.bodyText}>{summary.star.display}</Text>
      <Text style={[shellStyles.bodyText, { color: colors.yellowCaution, fontWeight: '700' }]}>
        {summary.workers.display}
      </Text>
      <Text style={shellStyles.caption}>{summary.workers.reason}</Text>

      {([
        ['DEX WORLD', summary.dex.display],
        ['ANGELS', summary.angels.display],
        ['EARNINGS DISCOVERY', summary.earnings.display],
        ['WALLET', summary.wallet.display],
        ['PRESENCE', summary.presence.display],
        ['MISSIONS', summary.missions.display],
      ] as const).map(([label, line]) => (
        <View key={label}>
          <Text style={[shellStyles.caption, { color: colors.purpleAi, letterSpacing: 1.2 }]}>{label}</Text>
          <Text style={shellStyles.bodyText}>{line}</Text>
        </View>
      ))}

      <Text style={[shellStyles.heading, { color: colors.purpleAi }]}>
        Command quests · recorded counts only
      </Text>
      {summary.quests.map((q) => (
        <View key={q.id} style={{ gap: 4 }}>
          <View style={shellStyles.rowBetween}>
            <Text style={[shellStyles.rowLabel, { flex: 1 }]}>{q.title}</Text>
            <Text style={shellStyles.caption}>{q.recorded}/{q.total} · {q.band}</Text>
          </View>
          <View style={{ height: 8, borderRadius: 999, backgroundColor: colors.panelRaised, overflow: 'hidden' }}>
            <View style={{
              height: 8, borderRadius: 999, backgroundColor: BAND_COLOR[q.band],
              width: `${q.total > 0 ? Math.min(100, (q.recorded / q.total) * 100) : 0}%`,
            }} />
          </View>
        </View>
      ))}

      <Text style={[shellStyles.heading, { color: colors.purpleAi }]}>Tribe principal boards</Text>
      {summary.tribe.map((t) => (
        <View key={t.id} style={shellStyles.rowBetween}>
          <Text style={[shellStyles.rowLabel, { flex: 1 }]}>{t.name}</Text>
          <Text style={[shellStyles.caption, {
            color: t.assignment === 'UNASSIGNED' ? colors.yellowCaution : colors.blueElectric,
          }]}>
            {t.assignment} · {t.missionsRecorded} mission(s) recorded
          </Text>
        </View>
      ))}
      <Text style={shellStyles.caption}>
        Assignment/mission records live in the web cockpit store and are not mirrored on
        mobile — UNASSIGNED / NO_DATA here is absence of a mirror, not a claim about the
        web record. Identity is permanent; role labels never rename a principal.
      </Text>
      <Text style={[shellStyles.heading, { color: colors.purpleAi }]}>Solomon — first governed worker · JUDAH</Text>
      <Text style={shellStyles.bodyText}>
        MANUAL · deterministic · archive-only · maxWorkers 0 · no tool grants · no AI prose.
        Worker records live in the web cockpit store (mti6_workers_v1) and are not mirrored
        on mobile — spawn and archive runs are owner-triggered on web; WORKERS ACTIVE counts
        fresh heartbeat (≤60s) only, never assumed alive.
      </Text>
      <Text style={[shellStyles.heading, { color: colors.purpleAi }]}>STAR Command depth 2</Text>
      <Text style={shellStyles.bodyText}>{depth2Heartbeat.display}</Text>
      <Text style={shellStyles.caption}>
        {depth2Hierarchy.map((h) => `${h.level} ${h.count ?? 'UNKNOWN'}`).join(' · ')}
      </Text>
      {depth2Board.map((r) => (
        <View key={r.id} style={shellStyles.rowBetween}>
          <Text style={[shellStyles.rowLabel, { flex: 1 }]}>{r.name}</Text>
          <Text style={[shellStyles.caption, { color: colors.yellowCaution }]}>
            {r.recordedAssignment} · proposed {r.proposedRole} (not assigned)
          </Text>
        </View>
      ))}
      <Text style={shellStyles.caption}>
        Mission dispatch is prepare-only on web; owner approves, runtime core executes.
        Solomon under JUDAH is the first-worker spec — no record until spawned through a mission.
      </Text>
      <Text style={shellStyles.caption}>{summary.law}</Text>
      {violations.length > 0 ? (
        <Text style={[shellStyles.caption, { color: colors.yellowCaution, fontWeight: '700' }]}>
          Honesty audit flags: {violations.join(' · ')}
        </Text>
      ) : null}
    </View>
  );
}
