/* DEX58 count derivation hardening (Wave2 Lane D3, 2026-12-15).
 *
 * One audit over every way the DEX58 counts are derived, so the
 * partition cannot drift silently between surfaces: registry ids,
 * render-derived seat lists, partition numbers, immersive counts,
 * the quoted counts line, structured-panel ids, and live-mount
 * ids must all agree. Denominators stay distinct: live-leg +
 * structured + gated/no-feed + no-live-leg partition the registry;
 * modes and bots are separate denominators, never added into
 * live (never collapsed into "58 live"; STRUCTURED is not LIVE;
 * a recorded-but-unmounted gated/no-feed mount is not live-leg).
 *
 * The snapshot is injectable so regression tests can mutate one
 * field at a time and prove the audit flags it — a checker that
 * cannot fail is not evidence. Code state only: fetches nothing,
 * flips nothing, execution DISABLED. */
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import {
  dex58Partition, STRUCTURED_PANEL_IDS, LIVE_ELSEWHERE_IDS,
  type Dex58SeatClass,
} from './workspace-structured-panels';
import { WORKSPACE_LIVE_MOUNTS } from './workspace-live-panels';
import { dex58Counts, dex58CountsLine } from './dex58-immersive';
import { DEX58_PARKED_FLIP_IDS } from './dex58-parked-flips';

export interface Dex58CountSnapshot {
  registryIds: string[];
  seats: Record<Dex58SeatClass, string[]>;
  partition: {
    total: number; liveLeg: number; structured: number;
    gated: number; noFeed: number; gatedOrNoFeed: number; noLiveLeg: number;
  };
  counts: {
    total: number; live: number; structured: number;
    gatedOrNoFeed: number; noLiveLeg: number; modes: number; bots: number;
  };
  countsLine: string;
  structuredIds: string[];
  /** Mount records + LIVE_ELSEWHERE_IDS (incl. recorded-but-
   *  unmounted gated/no-feed seams, which are NOT live-leg). */
  liveMountIds: string[];
}

export function dex58CountSnapshot(): Dex58CountSnapshot {
  const part = dex58Partition();
  const counts = dex58Counts();
  return {
    registryIds: CRYPTO_WORKSPACES.map((w) => w.id),
    seats: part.seats,
    partition: {
      total: part.total, liveLeg: part.liveLeg, structured: part.structured,
      gated: part.gated, noFeed: part.noFeed,
      gatedOrNoFeed: part.gatedOrNoFeed, noLiveLeg: part.noLiveLeg,
    },
    counts,
    countsLine: dex58CountsLine(),
    structuredIds: [...STRUCTURED_PANEL_IDS],
    liveMountIds: [...Object.keys(WORKSPACE_LIVE_MOUNTS), ...LIVE_ELSEWHERE_IDS],
  };
}

export interface Dex58ParsedCountsLine {
  live: number; total: number; structured: number;
  gatedOrNoFeed: number; noLiveLeg: number; modes: number;
  bots: number; botsTotal: number;
}

/** Parse the canonical counts line; null when it does not carry
 *  every distinct denominator (a collapsed line never parses). */
export function parseDex58CountsLine(line: string): Dex58ParsedCountsLine | null {
  const m = /^(\d+)\/(\d+) LIVE-LEG \+ (\d+) STRUCTURED \+ (\d+) GATED\/NO-FEED \+ (\d+) NO LIVE LEG · MODES (\d+) · BOTS (\d+)\/(\d+)$/
    .exec(line.trim());
  if (!m) return null;
  const [, live, total, structured, gatedOrNoFeed, noLiveLeg, modes, bots, botsTotal] =
    m.map(Number);
  return { live, total, structured, gatedOrNoFeed, noLiveLeg, modes, bots, botsTotal };
}

const CLASSES: Dex58SeatClass[] = [
  'LIVE_LEG', 'STRUCTURED', 'GATED', 'NO_FEED', 'NO_LIVE_LEG', 'UNKNOWN',
];

export function dex58CountDerivationViolations(
  snap: Dex58CountSnapshot = dex58CountSnapshot(),
): string[] {
  const bad: string[] = [];
  const registry = new Set(snap.registryIds);
  if (registry.size !== snap.registryIds.length)
    bad.push(`registry-duplicate-ids:${snap.registryIds.length - registry.size}`);
  if (snap.partition.total !== snap.registryIds.length)
    bad.push(`partition-total:${snap.partition.total}!=registry:${snap.registryIds.length}`);

  /* Seat lists partition the registry exactly: disjoint, complete,
   * no strays, no UNKNOWN. */
  const seen = new Map<string, Dex58SeatClass>();
  for (const cls of CLASSES) {
    for (const id of snap.seats[cls]) {
      if (seen.has(id)) bad.push(`${id}:in-two-seat-classes:${seen.get(id)}+${cls}`);
      seen.set(id, cls);
      if (!registry.has(id)) bad.push(`${id}:seat-not-in-registry:${cls}`);
    }
  }
  for (const id of snap.registryIds)
    if (!seen.has(id)) bad.push(`${id}:registry-id-without-seat-class`);
  if (snap.seats.UNKNOWN.length)
    bad.push(`unknown-seats:${snap.seats.UNKNOWN.join(',')}`);

  /* Partition numbers are the seat-list lengths, and sum. */
  const p = snap.partition;
  const expect: [string, number, number][] = [
    ['liveLeg', p.liveLeg, snap.seats.LIVE_LEG.length],
    ['structured', p.structured, snap.seats.STRUCTURED.length],
    ['gated', p.gated, snap.seats.GATED.length],
    ['noFeed', p.noFeed, snap.seats.NO_FEED.length],
    ['noLiveLeg', p.noLiveLeg, snap.seats.NO_LIVE_LEG.length],
    ['gatedOrNoFeed', p.gatedOrNoFeed,
      snap.seats.GATED.length + snap.seats.NO_FEED.length],
  ];
  for (const [name, claimed, derived] of expect)
    if (claimed !== derived) bad.push(`partition-${name}:${claimed}!=seats:${derived}`);
  if (p.liveLeg + p.structured + p.gatedOrNoFeed + p.noLiveLeg !== p.total)
    bad.push(`partition-sum:${p.liveLeg}+${p.structured}+${p.gatedOrNoFeed}+${p.noLiveLeg}!=${p.total}`);

  /* Immersive counts agree with the partition; modes/bots are
   * distinct denominators bounded by total, never folded in. */
  const c = snap.counts;
  if (c.total !== p.total || c.live !== p.liveLeg ||
      c.structured !== p.structured || c.gatedOrNoFeed !== p.gatedOrNoFeed ||
      c.noLiveLeg !== p.noLiveLeg)
    bad.push('counts-partition-drift');
  if (c.modes < 0 || c.modes > c.total) bad.push(`modes-out-of-range:${c.modes}`);
  if (c.bots < 0 || c.bots > c.total) bad.push(`bots-out-of-range:${c.bots}`);
  if (c.live === c.total && (c.structured > 0 || c.gatedOrNoFeed > 0))
    bad.push('collapsed-live:live==total-with-non-live-seats');

  /* The quoted line parses and matches every denominator. */
  const line = parseDex58CountsLine(snap.countsLine);
  if (!line) bad.push(`counts-line-unparseable:${snap.countsLine}`);
  else if (line.live !== c.live || line.total !== c.total ||
      line.structured !== c.structured ||
      line.gatedOrNoFeed !== c.gatedOrNoFeed ||
      line.noLiveLeg !== c.noLiveLeg || line.modes !== c.modes ||
      line.bots !== c.bots || line.botsTotal !== c.total)
    bad.push('counts-line-drift');

  /* Structured ids are exactly the STRUCTURED seats (not live). */
  const structured = new Set(snap.structuredIds);
  if (structured.size !== snap.seats.STRUCTURED.length ||
      snap.seats.STRUCTURED.some((id) => !structured.has(id)))
    bad.push('structured-ids-drift');
  for (const id of snap.structuredIds)
    if (snap.seats.LIVE_LEG.includes(id)) bad.push(`${id}:structured-also-live`);

  /* Mounts: every live-leg seat is mount-reachable; mounts outside
   * live-leg are only the recorded-but-unmounted gated/no-feed
   * seams; no stray mount ids. */
  const mounts = new Set(snap.liveMountIds);
  for (const id of snap.seats.LIVE_LEG)
    if (!mounts.has(id)) bad.push(`${id}:live-leg-without-mount`);
  for (const id of snap.liveMountIds) {
    if (!registry.has(id)) bad.push(`${id}:mount-not-in-registry`);
    else if (!snap.seats.LIVE_LEG.includes(id) &&
        !snap.seats.GATED.includes(id) && !snap.seats.NO_FEED.includes(id))
      bad.push(`${id}:mount-outside-live-and-gated:${seen.get(id) ?? 'UNKNOWN'}`);
  }

  /* Parked flips stay parked in the derivation (D1 cross-check). */
  for (const id of DEX58_PARKED_FLIP_IDS) {
    if (snap.seats.LIVE_LEG.includes(id)) bad.push(`${id}:parked-seat-live`);
    if (!snap.seats.GATED.includes(id) && !snap.seats.NO_FEED.includes(id))
      bad.push(`${id}:parked-seat-not-gated-or-no-feed`);
  }
  return bad;
}

/** Derived counts + audit verdict in one object for handoffs. */
export function dex58CountDerivation(): {
  execution: 'DISABLED'; canExecute: false; observationOnly: true;
  snapshot: Dex58CountSnapshot; violations: string[];
} {
  const snapshot = dex58CountSnapshot();
  return {
    execution: 'DISABLED', canExecute: false, observationOnly: true,
    snapshot, violations: dex58CountDerivationViolations(snapshot),
  };
}
