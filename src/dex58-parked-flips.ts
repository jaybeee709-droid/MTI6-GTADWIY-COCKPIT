/* DEX58 parked flips — evidence only, NO flip (Wave2 Lane D1,
 * 2026-12-15). The three parked seats (ai-compute, modular,
 * cex-intelligence) each render a governed observation leg inside
 * their gated/no-feed shell. Rendered evidence is NOT a
 * classification flip: seat class, partition (53 live-leg + 2
 * structured + 3 gated/no-feed + 0 no-live-leg = 58) and counts
 * line are unchanged by this module, and stay unchanged until
 * Daniel rules a flip in his own words.
 *
 * This module fetches nothing, mounts nothing, flips nothing,
 * connects nothing, and reads no key (KEY STORED != CONNECTED).
 * Execution is DISABLED on every row: no wallet, no signing, no
 * broadcast, no order surface, no numeric return claim. Evidence
 * is derived from code state only: seat shells
 * (dex58-seat-shells.ts), weakest-live notes (dex58-immersive.ts),
 * and the render-derived partition (workspace-structured-panels).
 * UNKNOWN is never zero; a missing note is an evidence gap stated
 * as such, never an invented label. */
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import {
  dex58Partition, dex58SeatClass, type Dex58SeatClass,
} from './workspace-structured-panels';
import { DEX58_SEAT_SHELLS } from './dex58-seat-shells';
import { WEAKEST_LIVE_NOTES } from './dex58-immersive';

export const DEX58_PARKED_FLIP_IDS = [
  'ai-compute', 'modular', 'cex-intelligence',
] as const;
export type Dex58ParkedFlipId = (typeof DEX58_PARKED_FLIP_IDS)[number];

export interface Dex58ParkedFlipRow {
  workspaceId: Dex58ParkedFlipId;
  title: string;
  /** Derived at call time; GATED / NO_FEED today, never LIVE_LEG. */
  seatClass: Dex58SeatClass;
  /** Parked: evidence rendered, classification NOT flipped. */
  flipState: 'PARKED_NO_FLIP';
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  /** What renders in-shell today (shell recordedSeam, verbatim). */
  renderedLeg: string;
  /** What the leg observes / does not observe (note or shell gap). */
  observes: string;
  notObserved: string;
  /** Why the seat is not live-leg today (shell gap, verbatim). */
  gap: string;
  /** Evidence owed before any flip (shell flipEvidence, verbatim). */
  flipEvidenceOwed: string[];
  /** The exact ruling Daniel owes; silence is not approval. */
  rulingOwed: string;
  /** What a flip ruling would and would not change. */
  flipWouldChange: string;
  flipWouldNotChange: string;
  nextStep: string;
}

export interface Dex58ParkedFlipPacket {
  generatedFrom: 'CODE_STATE_ONLY';
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  keyStoredIsNotConnected: true;
  numericReturnClaims: 'NONE';
  /** No row in this packet flips a classification. */
  flipsApplied: 0;
  derivedPartition: {
    total: number; liveLeg: number; structured: number;
    gated: number; noFeed: number; gatedOrNoFeed: number; noLiveLeg: number;
  };
  rows: Dex58ParkedFlipRow[];
}

/* Exact ruling text per seat. Each ruling offers the two routes
 * the shell flipEvidence already records; neither route is taken
 * by code, and choosing neither (stay parked) is a valid state. */
const RULING_OWED: Record<Dex58ParkedFlipId, string> = {
  'ai-compute':
    'Daniel ruling owed (ai-compute): (a) flip classification to live-leg on the rendered OpenRouter inference-pricing leg, labelled inference pricing only (not GPU lease price); or (b) rule a proxy for Akash/Vast-class GPU data before any GPU figure renders; or (c) stay parked GATED. No flip without his explicit ruling.',
  modular:
    'Daniel ruling owed (modular): (a) flip classification to live-leg on the rendered Celestia DA leg, labelled DA layer only; or (b) record sequencing/settlement sources per layer before those figures render, never one blended figure; or (c) stay parked GATED. No flip without his explicit ruling.',
  'cex-intelligence':
    'Daniel ruling owed (cex-intelligence): (a) flip classification to live-leg on the rendered observation tickers, labelled observation-only (tickers are not CEX intelligence); or (b) record a governed canonical CEX source with per-venue provenance; or (c) stay parked NO_FEED. No flip without his explicit ruling.',
};

const FLIP_WOULD_CHANGE =
  'Classification and counts only: this seat would move from gated/no-feed to live-leg in dex58Partition(), the counts line, and every derived surface, in the same change that records Daniel\'s ruling.';
const FLIP_WOULD_NOT_CHANGE =
  'Execution stays DISABLED (canExecute=false): no wallet, signing, broadcast, order, or financial execution; the leg stays quote/observation-only with its observes/not-observed bounds intact; no key is connected by a flip.';

function rowFor(id: Dex58ParkedFlipId): Dex58ParkedFlipRow {
  const w = CRYPTO_WORKSPACES.find((x) => x.id === id);
  const shell = DEX58_SEAT_SHELLS[id];
  const note = WEAKEST_LIVE_NOTES[id];
  return {
    workspaceId: id,
    title: w?.title ?? 'UNKNOWN',
    seatClass: dex58SeatClass(id),
    flipState: 'PARKED_NO_FLIP',
    execution: 'DISABLED',
    canExecute: false,
    observationOnly: true,
    renderedLeg: shell?.recordedSeam ?? 'UNKNOWN — no seat shell recorded (evidence gap).',
    /* cex-intelligence has no weakest-live note (asymmetry noted
     * in the Lane 02 packet); its bound is the shell gap/headline.
     * State that, never invent a note. */
    observes: note?.observes
      ?? 'No weakest-live note recorded for this seat; bound is the shell record below (evidence asymmetry, not coverage).',
    notObserved: note?.notObserved ?? shell?.gap ?? 'UNKNOWN — no bound recorded.',
    gap: shell?.gap ?? 'UNKNOWN — no seat shell recorded (evidence gap).',
    flipEvidenceOwed: shell ? [...shell.flipEvidence] : [],
    rulingOwed: RULING_OWED[id],
    flipWouldChange: FLIP_WOULD_CHANGE,
    flipWouldNotChange: FLIP_WOULD_NOT_CHANGE,
    nextStep: 'Parked. Evidence only — Daniel ruling owed before any classification flip; rendered in-shell evidence is not the flip.',
  };
}

export function dex58ParkedFlipPacket(): Dex58ParkedFlipPacket {
  const part = dex58Partition();
  return {
    generatedFrom: 'CODE_STATE_ONLY',
    execution: 'DISABLED', canExecute: false, observationOnly: true,
    keyStoredIsNotConnected: true, numericReturnClaims: 'NONE',
    flipsApplied: 0,
    derivedPartition: {
      total: part.total, liveLeg: part.liveLeg, structured: part.structured,
      gated: part.gated, noFeed: part.noFeed,
      gatedOrNoFeed: part.gatedOrNoFeed, noLiveLeg: part.noLiveLeg,
    },
    rows: DEX58_PARKED_FLIP_IDS.map(rowFor),
  };
}

/** The exact parked rulings, for handoff/report quoting. */
export function dex58ParkedFlipRulings(): string[] {
  return DEX58_PARKED_FLIP_IDS.map((id) => RULING_OWED[id]);
}

export function dex58ParkedFlipViolations(
  packet: Dex58ParkedFlipPacket = dex58ParkedFlipPacket(),
): string[] {
  const bad: string[] = [];
  if (packet.execution !== 'DISABLED' || packet.canExecute !== false ||
      !packet.observationOnly || packet.flipsApplied !== 0)
    bad.push('execution-or-flip-surface');
  if (packet.rows.length !== DEX58_PARKED_FLIP_IDS.length)
    bad.push(`rows:${packet.rows.length}`);
  const part = dex58Partition();
  for (const [i, id] of DEX58_PARKED_FLIP_IDS.entries()) {
    const r = packet.rows[i];
    if (!r || r.workspaceId !== id) { bad.push(`${id}:row-missing-or-reordered`); continue; }
    if (r.seatClass !== dex58SeatClass(id)) bad.push(`${id}:class-drift:${r.seatClass}`);
    if (r.seatClass === 'LIVE_LEG') bad.push(`${id}:parked-seat-reads-live`);
    if (!part.seats.GATED.includes(id) && !part.seats.NO_FEED.includes(id))
      bad.push(`${id}:not-in-gated-or-no-feed-partition`);
    if (part.seats.LIVE_LEG.includes(id)) bad.push(`${id}:in-live-leg-partition`);
    if (r.flipState !== 'PARKED_NO_FLIP') bad.push(`${id}:flip-state`);
    if (r.execution !== 'DISABLED' || r.canExecute !== false || !r.observationOnly)
      bad.push(`${id}:execution-surface`);
    if (!r.renderedLeg.trim() || !r.gap.trim() || r.flipEvidenceOwed.length === 0)
      bad.push(`${id}:evidence-incomplete`);
    if (!/Daniel ruling owed/.test(r.rulingOwed) ||
        !/stay parked/.test(r.rulingOwed) ||
        !/No flip without his explicit ruling/.test(r.rulingOwed))
      bad.push(`${id}:ruling-wording`);
    if (!/canExecute=false/.test(r.flipWouldNotChange))
      bad.push(`${id}:flip-boundary-unstated`);
  }
  const d = packet.derivedPartition;
  if (d.liveLeg + d.structured + d.gatedOrNoFeed + d.noLiveLeg !== d.total)
    bad.push('derived-partition-sum');
  if (d.gatedOrNoFeed !== packet.rows.length)
    bad.push(`gated-or-no-feed:${d.gatedOrNoFeed}!=parked-rows:${packet.rows.length}`);
  const text = JSON.stringify(packet.rows);
  if (/guaranteed|win ?rate|confidence score|risk score|expected return/i.test(text))
    bad.push('claim-text');
  return bad;
}
