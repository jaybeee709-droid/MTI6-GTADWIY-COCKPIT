/* Wave34 preservation prep census (2026-12-16, base 5373c23).
 * Prep only, over Wave24 handoff packets: each destination
 * leg is READY_TO_ASK or BLOCKED, never DONE/APPROVED here;
 * approval is Daniel's per-leg tap. Outward verbs/synonyms
 * (upload/push/sync/share/...) are refused by the packet
 * builder and counted here, secret-shaped manifest entries
 * are counted with names withheld, stale/unknown heads are
 * STALE_BACKUP/UNMEASURED, never current. Pure: no fs, no
 * network, no upload/push path exists. Execution DISABLED. */
import {
  buildHandoffPacket, type HandoffPacket,
} from './preservation-handoff-prep';
import type { ManifestEntry } from './preservation-automation-prep';

export interface PreservationPrepPacketInput {
  name: string;
  expectedFiles: string[];
  manifest: ManifestEntry[];
  backupHead?: string | null;
  currentHead?: string | null;
  requestedSteps: string[];
}

const SECRET_NAME_RE =
  /(^|\/)\.env(\.|$)|secret|credential|\.pem$|\.key$|id_rsa/i;

export interface PreservationPrepCensus {
  state: 'PREP_ONLY' | 'REFUSED_OUTWARD_ACTION' | 'NO_INPUT_SUPPLIED';
  packets: { name: string; packet: HandoffPacket }[];
  legsReadyToAsk: number;
  legsBlocked: number;
  legsTotal: number;
  packetsFullyReadyToAsk: number;
  refusedPackets: number;
  stalePackets: number;
  unmeasuredCurrencyPackets: number;
  secretShapedEntriesRefused: number;
  duplicatePacketNames: string[];
  anyLegDoneOrApproved: false;
  execution: 'DISABLED';
  label: string;
}

export function preservationPrepCensus(
  inputs: PreservationPrepPacketInput[] = [],
): PreservationPrepCensus {
  const packets = inputs.map((i) => ({
    name: i.name,
    packet: buildHandoffPacket(i),
  }));
  const legs = packets.flatMap((p) => p.packet.legs);
  const seen = new Map<string, number>();
  for (const p of packets) seen.set(p.name, (seen.get(p.name) ?? 0) + 1);
  const duplicatePacketNames = [...seen.entries()]
    .filter(([, n]) => n > 1).map(([k]) => k).sort();
  const refusedPackets = packets
    .filter((p) => p.packet.state === 'REFUSED_OUTWARD_ACTION').length;
  return {
    state: !inputs.length ? 'NO_INPUT_SUPPLIED'
      : refusedPackets ? 'REFUSED_OUTWARD_ACTION' : 'PREP_ONLY',
    packets,
    legsReadyToAsk: legs.filter((l) => l.state === 'READY_TO_ASK').length,
    legsBlocked: legs.filter((l) => l.state === 'BLOCKED').length,
    legsTotal: legs.length,
    packetsFullyReadyToAsk: packets.filter((p) =>
      p.packet.legs.every((l) => l.state === 'READY_TO_ASK')).length,
    refusedPackets,
    stalePackets: packets
      .filter((p) => p.packet.currency === 'STALE_BACKUP').length,
    unmeasuredCurrencyPackets: packets
      .filter((p) => p.packet.currency === 'UNMEASURED').length,
    secretShapedEntriesRefused: inputs.reduce((n, i) =>
      n + i.manifest.filter((e) => SECRET_NAME_RE.test(e.name)).length, 0),
    duplicatePacketNames,
    anyLegDoneOrApproved: false,
    execution: 'DISABLED',
    label: inputs.length
      ? `Preservation prep census: ${packets.length} packet(s), `
        + `${legs.filter((l) => l.state === 'READY_TO_ASK').length}/${legs.length} `
        + 'legs READY_TO_ASK (per-leg owner tap still owed; prep uploads/'
        + `pushes nothing), ${refusedPackets} refused outward packet(s), `
        + 'no leg DONE/APPROVED, execution DISABLED'
      : 'Preservation prep census: NO_INPUT_SUPPLIED — backup state '
        + 'UNMEASURED, no copy claimed, prep only, execution DISABLED',
  };
}

export function preservationPrepCensusViolations(
  c: PreservationPrepCensus,
): string[] {
  const bad: string[] = [];
  if (c.execution !== 'DISABLED' || c.anyLegDoneOrApproved !== false) {
    bad.push('preservation-surface');
  }
  if (c.legsReadyToAsk + c.legsBlocked !== c.legsTotal) {
    bad.push('leg-partition');
  }
  if (c.packets.some((p) => p.packet.legs.some(
    (l) => l.state !== 'READY_TO_ASK' && l.state !== 'BLOCKED'))) {
    bad.push('leg-state-invented');
  }
  if (c.packetsFullyReadyToAsk > c.packets.length) bad.push('ready-count');
  if (JSON.stringify(c.packets).includes('"DONE"')
    || JSON.stringify(c.packets).includes('"APPROVED"')) {
    bad.push('done-or-approved-claim');
  }
  return bad;
}
