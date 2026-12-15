/**
 * Bot Ops depth parity card (Overnight Lane 37, 2026-12-15).
 * Same derivation contract as web (packages/knowledge-data
 * bot-ops-depth). The governed worker store (mti6_workers_v1)
 * lives on web and is NOT mirrored to this device, so every
 * count here reads UNKNOWN / NOT_CONNECTED — never a faked 0
 * scan. Departments are attributes, never principals.
 */
import React from 'react';
import { Text, View } from 'react-native';
import { shellStyles } from './SectionShell';
import {
  BOT_OPS_CANONICAL_PARENTS,
  BOT_OPS_HEARTBEAT_FRESH_MS,
} from '../../../packages/knowledge-data/src/bot-ops-depth';

export default function BotOpsDepthPanel() {
  return (
    <View style={shellStyles.card}>
      <Text style={shellStyles.heading}>BOT OPS DEPTH — DEPARTMENTS · ORPHANS · HEARTBEAT</Text>
      <View style={shellStyles.rowBetween}>
        <Text style={shellStyles.rowLabel}>Workers active</Text>
        <Text style={shellStyles.rowValue}>UNKNOWN · NOT_CONNECTED</Text>
      </View>
      <View style={shellStyles.rowBetween}>
        <Text style={shellStyles.rowLabel}>Orphan workers</Text>
        <Text style={shellStyles.rowValue}>UNKNOWN · NOT_MIRRORED</Text>
      </View>
      <View style={shellStyles.rowBetween}>
        <Text style={shellStyles.rowLabel}>Departments</Text>
        <Text style={shellStyles.rowValue}>REGISTERED ON WEB · UNKNOWN HERE</Text>
      </View>
      <Text style={shellStyles.caption}>
        Worker store mti6_workers_v1 is not mirrored to this device. On web, WORKERS ACTIVE counts
        fresh heartbeat evidence only (&lt;={BOT_OPS_HEARTBEAT_FRESH_MS / 1000}s), orphan workers
        (unknown parent, missionless, dangling mission) are named in a bucket — never silently
        filtered — and department assignment reads NOT RECORDED (UNKNOWN) until persisted.
        Canonical parents: STAR + {BOT_OPS_CANONICAL_PARENTS.length - 1} Tribes; divisions are
        attributes, never principals (roster stays 1+12+7=20). No activity claimed here.
      </Text>
    </View>
  );
}
