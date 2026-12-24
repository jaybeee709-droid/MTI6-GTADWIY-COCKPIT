/* MTI6 Hooks Lane B — index / registry (2026-12-23).
 * One row per hook this lane built, mapped to the Lane A audit
 * row it answers. Hook PRESENT = code now exists in this repo;
 * it is NOT a connection: device/auth rows stay NOT_CONNECTED,
 * network/OPFS rows are LOCAL_ONLY. The audit file itself is
 * outside this lane's file scope — integration updates its
 * MISSING labels using these rows as evidence.
 * Execution DISABLED everywhere. Erasable TS only. */
import {
  canExecuteTransaction, HOOKS_LANE_B_DATE, HOOKS_LANE_B_EXECUTION,
  type Capability, type HookConnection,
} from './hooks-lane-b-core.ts';
import { detectPasskeyCapability } from './hooks-lane-b-auth.ts';
import { detectOpfsCapability } from './hooks-lane-b-storage.ts';
import { detectWirelessCapabilities } from './hooks-lane-b-wireless.ts';

export {
  canExecuteTransaction, HOOKS_LANE_B_DATE, HOOKS_LANE_B_EXECUTION,
};
export type { Capability, HookConnection, HookResult, HookState,
  OwnerTap } from './hooks-lane-b-core.ts';
export * from './hooks-lane-b-wireless.ts';
export * from './hooks-lane-b-auth.ts';
export * from './hooks-lane-b-storage.ts';

export interface LaneBHookRow {
  id: string;
  auditId: string;
  hook: 'PRESENT';
  connection: HookConnection;
  evidence: string[];
  stillMissing: string;
  execution: 'DISABLED';
}

const R = (r: Omit<LaneBHookRow, 'hook' | 'execution'>): LaneBHookRow =>
  ({ ...r, hook: 'PRESENT', execution: 'DISABLED' });

export const HOOKS_LANE_B: LaneBHookRow[] = [
  R({ id: 'wireless.bluetooth', auditId: 'wireless.bluetooth-nfc-usb',
    connection: 'NOT_CONNECTED',
    evidence: ['src/hooks-lane-b-wireless.ts'],
    stillMissing: 'Capability + owner-tap chooser only; GATT connect/read/write not built, no device connected' }),
  R({ id: 'wireless.nfc', auditId: 'wireless.bluetooth-nfc-usb',
    connection: 'NOT_CONNECTED',
    evidence: ['src/hooks-lane-b-wireless.ts'],
    stillMissing: 'Owner-tap read scan only (Chrome/Android); NFC write DISABLED/not exposed, nothing scanned yet' }),
  R({ id: 'wireless.usb', auditId: 'wireless.bluetooth-nfc-usb',
    connection: 'NOT_CONNECTED',
    evidence: ['src/hooks-lane-b-wireless.ts'],
    stillMissing: 'Capability + owner-tap chooser only; device never opened/claimed, no transfers' }),
  R({ id: 'wireless.serial', auditId: 'wireless.bluetooth-nfc-usb',
    connection: 'NOT_CONNECTED',
    evidence: ['src/hooks-lane-b-wireless.ts'],
    stillMissing: 'Capability + owner-tap chooser only; port never opened, no baud/read/write' }),
  R({ id: 'wireless.network-information', auditId: 'wireless.online-state',
    connection: 'LOCAL_ONLY',
    evidence: ['src/hooks-lane-b-wireless.ts'],
    stillMissing: 'Local effectiveType/downlink/rtt/saveData read + change subscribe; estimates only, no Wi-Fi scan (browsers expose none)' }),
  R({ id: 'auth.passkey-webauthn', auditId: 'auth.passkey-webauthn',
    connection: 'NOT_CONNECTED',
    evidence: ['src/hooks-lane-b-auth.ts'],
    stillMissing: 'Capability seam only; no RP server/challenge, ceremony DISABLED, no passkey enrolled, owner lock still rules' }),
  R({ id: 'storage.opfs', auditId: 'storage.opfs-secure-enclave',
    connection: 'LOCAL_ONLY',
    evidence: ['src/hooks-lane-b-storage.ts'],
    stillMissing: 'OPFS local files only (evictable, no sync/backup); secure-enclave key storage still absent in a PWA, secrets refused' }),
];

/** Live capability census across the lane. Prompts for nothing. */
export function detectLaneBCapabilities(): Capability[] {
  return [
    ...detectWirelessCapabilities(),
    detectPasskeyCapability(),
    detectOpfsCapability(),
  ];
}

/** Honesty validator: returns problems, [] = clean. */
export function hooksLaneBProblems(
  rows: LaneBHookRow[] = HOOKS_LANE_B,
): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const r of rows) {
    if (seen.has(r.id)) problems.push(`duplicate id ${r.id}`);
    seen.add(r.id);
    if (r.execution !== 'DISABLED') problems.push(`${r.id}: execution must be DISABLED`);
    if (!r.evidence.length) problems.push(`${r.id}: no evidence file`);
    if (!r.stillMissing) problems.push(`${r.id}: must name what is still missing`);
    if (r.connection !== 'NOT_CONNECTED' && r.connection !== 'LOCAL_ONLY') {
      problems.push(`${r.id}: lane B claims no remote connection`);
    }
    const blob = JSON.stringify(r);
    if (/sk-[A-Za-z0-9]|Bearer\s+[A-Za-z0-9._-]{12,}/.test(blob)) {
      problems.push(`${r.id}: credential-shaped value in registry`);
    }
  }
  for (const auditId of ['wireless.bluetooth-nfc-usb',
    'wireless.online-state', 'auth.passkey-webauthn',
    'storage.opfs-secure-enclave']) {
    if (!rows.some((r) => r.auditId === auditId)) {
      problems.push(`audit row ${auditId} unanswered`);
    }
  }
  if (canExecuteTransaction() !== false) {
    problems.push('canExecuteTransaction must return false');
  }
  if (HOOKS_LANE_B_EXECUTION !== 'DISABLED') {
    problems.push('HOOKS_LANE_B_EXECUTION must be DISABLED');
  }
  return problems;
}
