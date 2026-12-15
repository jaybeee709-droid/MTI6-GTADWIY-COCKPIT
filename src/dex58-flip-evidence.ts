/* DEX58 flip evidence packet (Lane 02, 2026-12-15).
 *
 * Observation/quote-only evidence, derived from CODE STATE ONLY:
 * the render-derived seat partition, live-panel mount records,
 * structured-panel dossiers, gated/no-feed seat shells, and
 * weakest-live notes already in the repo. This module fetches
 * nothing, mounts nothing, flips nothing, and connects nothing.
 * A stored key is not a connection (KEY STORED != CONNECTED);
 * no key is read here at all. Execution is DISABLED on every
 * row: no wallet, no signing, no trading, no order surface, and
 * no numeric return claim of any kind. UNKNOWN is never zero.
 *
 * Counts are DERIVED from dex58Partition() at call time. A
 * claimed partition may be passed in for comparison; it is
 * reported as a claim and flagged when it disagrees with the
 * derived counts — it is never copied into the derived fields.
 * Flip readiness is qualitative only (no score): a non-live
 * seat is never "ready" in code, because every flip also needs
 * Daniel's explicit ruling, which code cannot record for him.
 */
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import {
  dex58Partition, dex58SeatClass, structuredPanelFor,
  LIVE_ELSEWHERE_IDS, type Dex58SeatClass,
} from './workspace-structured-panels';
import { WORKSPACE_LIVE_MOUNTS } from './workspace-live-panels';
import { DEX58_SEAT_SHELLS } from './dex58-seat-shells';
import { WEAKEST_LIVE_NOTES } from './dex58-immersive';
import { structuredSeatDossier } from '../packages/knowledge-data/src/structured-two-depth';

export type Dex58FlipReadiness =
  | 'ALREADY_LIVE_LEG'
  | 'STRUCTURED_OWNER_RULING_OWED'
  | 'GATED_OWNER_RULING_OWED'
  | 'NO_FEED_OWNER_RULING_OWED'
  | 'NO_LIVE_LEG_NOT_READY'
  | 'UNKNOWN';

export interface Dex58FlipRow {
  workspaceId: string;
  title: string;
  group: string;
  seatClass: Dex58SeatClass;
  readiness: Dex58FlipReadiness;
  /** Always DISABLED — this packet authorises no execution. */
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  /** True when a weakest-live note bounds what the leg observes. */
  thinLegNote: boolean;
  evidence: string[];
  blockers: string[];
  /** Next step, naming Daniel where a ruling is owed. */
  nextStep: string;
}

export interface Dex58ClaimedPartition {
  liveLeg: number;
  structured: number;
  gatedOrNoFeed: number;
  noLiveLeg: number;
}

export interface Dex58FlipEvidencePacket {
  generatedFrom: 'CODE_STATE_ONLY';
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  keyStoredIsNotConnected: true;
  numericReturnClaims: 'NONE';
  derived: Dex58ClaimedPartition & { total: number; gated: number; noFeed: number };
  claimed: Dex58ClaimedPartition;
  claimedMatchesDerived: boolean;
  /** Present only when the claim disagrees with derived counts. */
  claimFlag: string | null;
  readinessCounts: Record<Dex58FlipReadiness, number>;
  rows: Dex58FlipRow[];
}

function rowFor(id: string): Dex58FlipRow {
  const w = CRYPTO_WORKSPACES.find((x) => x.id === id);
  const seatClass = dex58SeatClass(id);
  const base = {
    workspaceId: id,
    title: w?.title ?? 'UNKNOWN',
    group: w?.group ?? 'UNKNOWN',
    seatClass,
    execution: 'DISABLED' as const,
    canExecute: false as const,
    observationOnly: true as const,
    thinLegNote: id in WEAKEST_LIVE_NOTES,
  };
  const note = WEAKEST_LIVE_NOTES[id];
  const noteEvidence = note
    ? [`Thin-leg bound: observes ${note.observes}`, `Not observed: ${note.notObserved}`]
    : [];

  if (seatClass === 'LIVE_LEG') {
    const mount = WORKSPACE_LIVE_MOUNTS[id];
    const evidence = mount
      ? [`Live mount recorded: ${mount.panels.map((p) => p.kind).join(', ') || 'UNKNOWN'}`]
      : LIVE_ELSEWHERE_IDS.includes(id)
        ? ['Live panel mounted outside workspace-live-panels (LIVE_ELSEWHERE_IDS).']
        : ['Seat class LIVE_LEG derived, but no mount record found — evidence gap.'];
    const blockers = (mount?.notConnectedLegs ?? []).map(
      (l) => `Remainder leg NOT_CONNECTED: ${l.title} — ${l.reason}`,
    );
    return {
      ...base, readiness: 'ALREADY_LIVE_LEG',
      evidence: [...evidence, ...noteEvidence], blockers,
      nextStep: blockers.length
        ? 'No flip owed (already live-leg). Deepening a remainder leg needs its own governed source, probe-first.'
        : 'No flip owed (already live-leg).',
    };
  }

  if (seatClass === 'STRUCTURED') {
    const panel = structuredPanelFor(id);
    const dossier = id === 'globe' || id === 'encyclopedia'
      ? structuredSeatDossier(id) : null;
    return {
      ...base, readiness: 'STRUCTURED_OWNER_RULING_OWED',
      evidence: [
        ...(panel ? [`Structured state ${panel.state}: ${panel.gap}`] : []),
        ...(dossier ? dossier.criteria.map((c) => `${c.state}: ${c.criterion} — ${c.evidence}`) : []),
        ...noteEvidence,
      ],
      blockers: [
        ...(dossier
          ? dossier.criteria.filter((c) => c.state !== 'MET')
            .map((c) => `${c.state}: ${c.criterion} — satisfied by: ${c.satisfiedBy}`)
          : ['No flip-criteria dossier recorded for this structured seat.']),
        'Owner flip ruling owed: code cannot flip this seat.',
      ],
      nextStep: 'Daniel rules only after every non-MET criterion carries recorded evidence.',
    };
  }

  if (seatClass === 'GATED' || seatClass === 'NO_FEED') {
    const shell = DEX58_SEAT_SHELLS[id];
    return {
      ...base,
      readiness: seatClass === 'GATED'
        ? 'GATED_OWNER_RULING_OWED' : 'NO_FEED_OWNER_RULING_OWED',
      evidence: shell
        ? [shell.headline, `Recorded seam: ${shell.recordedSeam}`, ...noteEvidence]
        : ['No seat shell recorded — evidence gap.', ...noteEvidence],
      blockers: shell
        ? [`Gap: ${shell.gap}`, ...shell.flipEvidence.map((f) => `Flip evidence owed: ${f}`)]
        : ['Seat shell missing; flip criteria unrecorded.'],
      nextStep: 'Daniel ruling owed before any classification flip; rendered in-shell evidence is not the flip.',
    };
  }

  if (seatClass === 'NO_LIVE_LEG') {
    return {
      ...base, readiness: 'NO_LIVE_LEG_NOT_READY',
      evidence: [...noteEvidence],
      blockers: ['No governed live leg is render-reachable for this seat.'],
      nextStep: 'Probe-first governed source recorded in the registry, then Daniel ruling.',
    };
  }

  return {
    ...base, readiness: 'UNKNOWN',
    evidence: [],
    blockers: ['Seat class UNKNOWN — workspace not in the registry derivation.'],
    nextStep: 'Resolve registry identity before any readiness claim.',
  };
}

/** Build the packet. `claimed` defaults to the partition quoted
 *  in the lane brief; it is compared, never trusted. */
export function dex58FlipEvidencePacket(
  claimed: Dex58ClaimedPartition = { liveLeg: 53, structured: 2, gatedOrNoFeed: 3, noLiveLeg: 0 },
): Dex58FlipEvidencePacket {
  const part = dex58Partition();
  const derived = {
    total: part.total, liveLeg: part.liveLeg, structured: part.structured,
    gated: part.gated, noFeed: part.noFeed,
    gatedOrNoFeed: part.gatedOrNoFeed, noLiveLeg: part.noLiveLeg,
  };
  const claimedMatchesDerived =
    claimed.liveLeg === derived.liveLeg &&
    claimed.structured === derived.structured &&
    claimed.gatedOrNoFeed === derived.gatedOrNoFeed &&
    claimed.noLiveLeg === derived.noLiveLeg;
  const rows = CRYPTO_WORKSPACES.map((w) => rowFor(w.id));
  const readinessCounts: Record<Dex58FlipReadiness, number> = {
    ALREADY_LIVE_LEG: 0, STRUCTURED_OWNER_RULING_OWED: 0,
    GATED_OWNER_RULING_OWED: 0, NO_FEED_OWNER_RULING_OWED: 0,
    NO_LIVE_LEG_NOT_READY: 0, UNKNOWN: 0,
  };
  for (const r of rows) readinessCounts[r.readiness] += 1;
  return {
    generatedFrom: 'CODE_STATE_ONLY',
    execution: 'DISABLED', canExecute: false, observationOnly: true,
    keyStoredIsNotConnected: true, numericReturnClaims: 'NONE',
    derived, claimed, claimedMatchesDerived,
    claimFlag: claimedMatchesDerived ? null
      : `CLAIM_MISMATCH: claimed ${claimed.liveLeg}+${claimed.structured}+${claimed.gatedOrNoFeed}+${claimed.noLiveLeg} != derived ${derived.liveLeg}+${derived.structured}+${derived.gatedOrNoFeed}+${derived.noLiveLeg} (total ${derived.total})`,
    readinessCounts, rows,
  };
}

export function dex58FlipEvidenceViolations(
  packet: Dex58FlipEvidencePacket = dex58FlipEvidencePacket(),
): string[] {
  const bad: string[] = [];
  const d = packet.derived;
  if (d.liveLeg + d.structured + d.gatedOrNoFeed + d.noLiveLeg !== d.total)
    bad.push(`derived-partition-sum:${d.liveLeg}+${d.structured}+${d.gatedOrNoFeed}+${d.noLiveLeg}!=${d.total}`);
  if (packet.rows.length !== d.total)
    bad.push(`rows:${packet.rows.length}!=total:${d.total}`);
  if (packet.execution !== 'DISABLED' || packet.canExecute !== false)
    bad.push('execution-not-disabled');
  const readinessSum = Object.values(packet.readinessCounts).reduce((a, b) => a + b, 0);
  if (readinessSum !== d.total) bad.push(`readiness-sum:${readinessSum}!=${d.total}`);
  if (packet.readinessCounts.ALREADY_LIVE_LEG !== d.liveLeg)
    bad.push('readiness-liveleg-drift');
  for (const r of packet.rows) {
    if (r.execution !== 'DISABLED' || r.canExecute !== false || !r.observationOnly)
      bad.push(`${r.workspaceId}:execution-surface`);
    if (r.seatClass !== 'LIVE_LEG' && r.readiness === 'ALREADY_LIVE_LEG')
      bad.push(`${r.workspaceId}:non-live-reads-live`);
    if (r.seatClass !== 'LIVE_LEG' && r.blockers.length === 0)
      bad.push(`${r.workspaceId}:non-live-without-blocker`);
    if ((r.seatClass === 'STRUCTURED' || r.seatClass === 'GATED' || r.seatClass === 'NO_FEED') &&
        !/Daniel|Owner/i.test(`${r.nextStep} ${r.blockers.join(' ')}`))
      bad.push(`${r.workspaceId}:ruling-owed-unstated`);
    if (!r.nextStep.trim()) bad.push(`${r.workspaceId}:next-step-missing`);
  }
  const text = JSON.stringify(packet.rows);
  if (/guaranteed|win ?rate|confidence score|risk score|expected return/i.test(text))
    bad.push('claim-text');
  return bad;
}
