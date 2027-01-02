/* Lane B scaleup (2027-01-02, base cycle8 integrate, read-only):
 * transit decode status + Union Sq arrivals-board MODEL.
 * Fixture/model only: no keys, no signup, no fetch, no live claim.
 *
 * WHERE THIS SITS (repo-first, nothing rebuilt):
 * - MTA: netlify mti6-proxy-universal.mjs `mta.gtfsRt` is wired
 *   keyless and measures protobuf BYTES only (state PREDICTED,
 *   "arrivals are predicted, not live positions"). It returns no
 *   decoded entities. So MTA decode+join is NOT done at gateway;
 *   this board consumes caller-decoded trip-update rows (fixture
 *   today) and must never present a position.
 * - MBTA: src/cycle4-mbta-decode-20270102.ts decode+join is
 *   fixture-verified; paint BLOCKED (dated gateway Deploy
 *   Preview probe owed, preview 401 wall). Not re-derived here.
 * - BART: src/cycle2-20270102.ts + cycle4: PREDICTED_ONLY_
 *   PERMANENT, no vehicle-positions feed exists.
 * - No Union Sq stop_id exists in base src (searched): stop ids
 *   are caller-supplied from a future provenanced static GTFS
 *   join, never invented/hard-coded here.
 *
 * BOARD LAW:
 * - Predicted != scheduled != observed != live. A GTFS-RT
 *   TripUpdate arrival is PREDICTED_ARRIVAL; a static timetable
 *   row is SCHEDULED; neither is a train position, and no row
 *   here can paint observed (canPaintObserved:false always).
 * - A row carrying lat/lon is stripped of it and counted, never
 *   upgraded: MTA/BART positions do not exist on this surface.
 * - Absent = NO_DATA with minutes:null, never 0, never "no
 *   service". Feed answered empty = EMPTY_ANSWERED (measured 0
 *   rows), distinct from NO_DATA. Stale/future-skewed feed =
 *   rows withheld as NO_DATA, counted, not shown as current.
 * - Canceled, wrong-line, wrong-feed-group, past-due-beyond-
 *   grace, and duplicate rows are refused/deduped and counted;
 *   counts sum to input. Direction unknown stays UNKNOWN,
 *   never guessed from line or terminus.
 */
export const TRANSIT_DECODE_DATE = '2027-01-02' as const;
export const TRANSIT_DECODE_CAN_EXECUTE = false as const;
export const BOARD_MAX_FEED_AGE_SEC = 120;
export const BOARD_CLOCK_SKEW_SEC = 60;
export const BOARD_PAST_GRACE_SEC = 60;
export const BOARD_DEFAULT_PER_LINE = 4;

export type AgencyId = 'mta' | 'mbta' | 'bart';
export interface AgencyDecodeJoinStatus {
  id: AgencyId;
  truth: 'PREDICTED_ARRIVAL' | 'OBSERVED_CANDIDATE_PLUS_PREDICTED';
  decode: 'GATEWAY_BYTES_ONLY_DECODE_OWED' | 'FIXTURE_VERIFIED';
  join: 'STATIC_GTFS_JOIN_OWED' | 'FIXTURE_VERIFIED_MODEL';
  gatewayProbe: 'DATED_PROBE_OWED' | 'DATED_DIRECT_ONLY_GATEWAY_OWED';
  canPaintObserved: false;
  positions: 'NEVER_ON_THIS_SURFACE' | 'CANDIDATE_PAINT_BLOCKED';
  note: string;
}
export const AGENCY_DECODE_JOIN_STATUS: readonly AgencyDecodeJoinStatus[] = [
  { id: 'mta', truth: 'PREDICTED_ARRIVAL',
    decode: 'GATEWAY_BYTES_ONLY_DECODE_OWED', join: 'STATIC_GTFS_JOIN_OWED',
    gatewayProbe: 'DATED_PROBE_OWED', canPaintObserved: false,
    positions: 'NEVER_ON_THIS_SURFACE',
    note: 'mta.gtfsRt wired keyless, bytes measured only; predicted arrivals only, never positions, not live.' },
  { id: 'mbta', truth: 'OBSERVED_CANDIDATE_PLUS_PREDICTED',
    decode: 'FIXTURE_VERIFIED', join: 'FIXTURE_VERIFIED_MODEL',
    gatewayProbe: 'DATED_DIRECT_ONLY_GATEWAY_OWED', canPaintObserved: false,
    positions: 'CANDIDATE_PAINT_BLOCKED',
    note: 'Cycle4 decode+join fixture done; paint BLOCKED until dated gateway preview probe + integrator wiring.' },
  { id: 'bart', truth: 'PREDICTED_ARRIVAL',
    decode: 'FIXTURE_VERIFIED', join: 'FIXTURE_VERIFIED_MODEL',
    gatewayProbe: 'DATED_DIRECT_ONLY_GATEWAY_OWED', canPaintObserved: false,
    positions: 'NEVER_ON_THIS_SURFACE',
    note: 'Predicted-only permanently: no BART vehicle-positions feed exists; no probe can unblock observed paint.' },
] as const;

/* Union Sq (14 St) complex: 8 lines across 3 MTA feed groups,
 * feed ids exactly as in mti6-proxy-universal.mjs mta.gtfsRt. */
export const UNION_SQ_LINES = ['L', 'N', 'Q', 'R', 'W', '4', '5', '6'] as const;
export type UnionSqLine = (typeof UNION_SQ_LINES)[number];
export const UNION_SQ_FEED_BY_LINE: Record<UnionSqLine, string> = {
  L: 'subway-l', N: 'subway-nqrw', Q: 'subway-nqrw', R: 'subway-nqrw',
  W: 'subway-nqrw', '4': 'subway-1234567', '5': 'subway-1234567',
  '6': 'subway-1234567',
};
export const UNION_SQ_FEEDS = ['subway-l', 'subway-nqrw', 'subway-1234567'] as const;

export type ArrivalTruth = 'PREDICTED_ARRIVAL' | 'SCHEDULED';
export type BoardDirection = 'NORTHBOUND' | 'SOUTHBOUND' | 'UNKNOWN';
export interface ArrivalInputRow {
  line: string;
  feed: string;               // MTA feed id the row came from
  truth: ArrivalTruth;
  arrivalEpochSec: number | null; // null = absent, never 0
  direction?: BoardDirection;
  tripId?: string | null;
  stopId?: string | null;     // caller/static-join supplied only
  scheduleRelationship?: 'SCHEDULED' | 'CANCELED' | 'ADDED' | 'UNSCHEDULED';
  // Hostile/accidental extras are stripped, never painted:
  latitude?: unknown; longitude?: unknown;
}
export interface BoardArrival {
  line: UnionSqLine; feed: string; truth: ArrivalTruth;
  label: 'Predicted' | 'Scheduled';
  arrivalEpochSec: number; minutesAway: number; // computed, >=0
  direction: BoardDirection; tripId: string | null;
  stopId: string | null; canPaintObserved: false; isLive: false;
}
export type LineBoardState = 'ROWS' | 'NO_DATA' | 'EMPTY_ANSWERED' | 'STALE_NO_DATA';
export interface LineBoard {
  line: UnionSqLine; feed: string; state: LineBoardState;
  arrivals: BoardArrival[]; minutesAway: number | null; // next, or null
  note: string;
}
export interface UnionSqBoard {
  station: '14 St-Union Sq'; date: typeof TRANSIT_DECODE_DATE;
  state: 'ROWS' | 'NO_DATA' | 'EMPTY_ANSWERED' | 'STALE_NO_DATA';
  lines: LineBoard[]; canPaintObserved: false; isLive: false;
  counts: { input: number; shown: number; refused: number;
    deduped: number; truncated: number; staleWithheld: number;
    positionsStripped: number; predicted: number; scheduled: number };
  note: string;
}

const isLine = (s: string): s is UnionSqLine =>
  (UNION_SQ_LINES as readonly string[]).includes(s);

export function buildUnionSqBoard(input: {
  rows: readonly ArrivalInputRow[];
  nowEpochSec: number;
  feedTimestampEpochSec?: number | null; // GTFS-RT header ts, if any
  feedAnsweredEmpty?: boolean;          // measured empty answer
  perLine?: number;
}): UnionSqBoard {
  const perLine = Math.max(1, input.perLine ?? BOARD_DEFAULT_PER_LINE);
  const counts = { input: input.rows.length, shown: 0, refused: 0,
    deduped: 0, truncated: 0, staleWithheld: 0, positionsStripped: 0,
    predicted: 0, scheduled: 0 };
  const ts = input.feedTimestampEpochSec ?? null;
  const stale = ts !== null &&
    (input.nowEpochSec - ts > BOARD_MAX_FEED_AGE_SEC ||
     ts - input.nowEpochSec > BOARD_CLOCK_SKEW_SEC);
  const byLine = new Map<UnionSqLine, BoardArrival[]>(
    UNION_SQ_LINES.map((l) => [l, []]));
  const seen = new Set<string>();

  for (const r of input.rows) {
    if (r.latitude !== undefined || r.longitude !== undefined)
      counts.positionsStripped++;
    if (stale && r.truth === 'PREDICTED_ARRIVAL') {
      counts.staleWithheld++; continue; // scheduled rows unaffected
    }
    if (!isLine(r.line) || UNION_SQ_FEED_BY_LINE[r.line] !== r.feed ||
        r.scheduleRelationship === 'CANCELED' ||
        r.arrivalEpochSec === null || !Number.isFinite(r.arrivalEpochSec) ||
        r.arrivalEpochSec < input.nowEpochSec - BOARD_PAST_GRACE_SEC) {
      counts.refused++; continue;
    }
    const key = `${r.line}|${r.truth}|${r.tripId ?? ''}|` +
      `${r.direction ?? 'UNKNOWN'}|${r.arrivalEpochSec}`;
    if (seen.has(key)) { counts.deduped++; continue; }
    seen.add(key);
    byLine.get(r.line)!.push({
      line: r.line, feed: r.feed, truth: r.truth,
      label: r.truth === 'PREDICTED_ARRIVAL' ? 'Predicted' : 'Scheduled',
      arrivalEpochSec: r.arrivalEpochSec,
      minutesAway: Math.max(0,
        Math.round((r.arrivalEpochSec - input.nowEpochSec) / 60)),
      direction: r.direction ?? 'UNKNOWN',
      tripId: r.tripId ?? null, stopId: r.stopId ?? null,
      canPaintObserved: false, isLive: false,
    });
  }

  const lines: LineBoard[] = UNION_SQ_LINES.map((line) => {
    const all = byLine.get(line)!
      .sort((a, b) => a.arrivalEpochSec - b.arrivalEpochSec);
    const arrivals = all.slice(0, perLine);
    counts.truncated += all.length - arrivals.length;
    counts.shown += arrivals.length;
    counts.predicted += arrivals.filter((a) => a.truth === 'PREDICTED_ARRIVAL').length;
    counts.scheduled += arrivals.filter((a) => a.truth === 'SCHEDULED').length;
    const state: LineBoardState = arrivals.length ? 'ROWS'
      : stale ? 'STALE_NO_DATA'
      : input.feedAnsweredEmpty ? 'EMPTY_ANSWERED' : 'NO_DATA';
    return { line, feed: UNION_SQ_FEED_BY_LINE[line], state, arrivals,
      minutesAway: arrivals[0]?.minutesAway ?? null,
      note: state === 'ROWS'
        ? `${line}: ${arrivals[0].label.toLowerCase()} arrival, not a live position.`
        : state === 'EMPTY_ANSWERED'
          ? `${line}: feed answered with no arrivals (measured); not proof of no service.`
          : state === 'STALE_NO_DATA'
            ? `${line}: NO_DATA — feed stale/skewed, predictions withheld.`
            : `${line}: NO_DATA — no predicted or scheduled row supplied; minutes unknown, never 0.` };
  });

  const state = counts.shown ? 'ROWS' as const
    : stale ? 'STALE_NO_DATA' as const
    : input.feedAnsweredEmpty ? 'EMPTY_ANSWERED' as const : 'NO_DATA' as const;
  return { station: '14 St-Union Sq', date: TRANSIT_DECODE_DATE, state,
    lines, canPaintObserved: false, isLive: false, counts,
    note: 'Union Sq board model: predicted/scheduled arrivals only, '
      + 'never positions, not live; MTA decode+static join owed at gateway.' };
}

/** Every input row is exactly one of shown/refused/deduped/
 *  truncated/staleWithheld. positionsStripped overlaps by design. */
export function boardCountsSum(b: UnionSqBoard): boolean {
  const c = b.counts;
  return c.input === c.shown + c.refused + c.deduped +
    c.truncated + c.staleWithheld &&
    c.shown === c.predicted + c.scheduled &&
    b.lines.length === UNION_SQ_LINES.length;
}
export function agencyStatus(id: AgencyId): AgencyDecodeJoinStatus {
  return AGENCY_DECODE_JOIN_STATUS.find((a) => a.id === id)!;
}
