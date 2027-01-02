/* Jan2 2027 cycle3 lane A: BART + MBTA keyless GTFS-RT legs.
 * CONFIGURED_UNTESTED gateway legs. Evidence (src/cycle2-20270102.ts,
 * 2027-01-02 direct probes): BART tripupdate/alerts keyless,
 * PREDICTED only — no vehicle-positions feed exists, so BART can
 * NEVER paint observed. MBTA TripUpdates/VehiclePositions keyless;
 * VehiclePositions is an OBSERVED_CANDIDATE only — paint observed
 * only after protobuf entity decode + static GTFS join + dated
 * gateway probe, none of which this handler does. This handler is
 * surface-only (sofia.gtfs / mta.gtfsRt precedent): one upstream
 * call to a fixed server-owned URL, top-level protobuf wire walk
 * counting field-2 entities and reading the FeedHeader version/
 * timestamp, entities never decoded, positions never returned.
 * canPaintObserved is false for every feed. No signup/key/wallet,
 * execution DISABLED, never LIVE, 429/402 hard stop no retry,
 * absent=null never 0 (a header-only feed is EMPTY_ANSWERED with a
 * measured entityCount 0, not NO_DATA). */
import { envelope, fail, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

export const BART_MBTA_GTFSRT_ACTIONS = ["bart.gtfsRt", "mbta.gtfsRt"];
export const bartMbtaGtfsRtCanExecute = () => false;

const UA = "MTI6-GTADWIY-COCKPIT/1.0 (owner gateway; contact via app)";
const MAX_BYTES = 3_000_000;

const FEEDS = {
  "bart.gtfsRt": {
    source: "bart",
    provider: "BART GTFS Realtime",
    attribution: "BART",
    licence: "BART Developer License Agreement; attribution requested; no logo/map/trademarks",
    defaultFeed: "tripUpdates",
    probeStatus: "KEYLESS_CONNECTION_TESTED_DIRECT_PREDICTED 2027-01-02; gateway CONFIGURED_UNTESTED, dated Deploy Preview probe owed",
    feeds: {
      tripUpdates: {
        url: "https://api.bart.gov/gtfsrt/tripupdate.aspx",
        truth: "PREDICTED_ARRIVAL",
        freshness: "PREDICTED_ARRIVALS_NEVER_OBSERVED_NEVER_LIVE",
        paintBlockedBy: ["no BART vehicle-positions feed exists; predicted arrivals can never paint observed"],
        note: "TripUpdates are predicted arrivals, not observed positions. Entities counted, never decoded.",
      },
      alerts: {
        url: "https://api.bart.gov/gtfsrt/alerts.aspx",
        truth: "SERVICE_ALERTS_AS_REPORTED",
        freshness: "ALERTS_AS_REPORTED_NEVER_LIVE",
        paintBlockedBy: ["alerts are not positions; nothing to paint observed"],
        note: "Header-only alerts feed = no active alerts, not no service. Entities counted, never decoded.",
      },
    },
  },
  "mbta.gtfsRt": {
    source: "mbta",
    provider: "MBTA GTFS Realtime",
    attribution: "MassDOT / MBTA",
    licence: "MassDOT Developers License Agreement; must acknowledge MassDOT; no logos/trademarks",
    defaultFeed: "vehiclePositions",
    probeStatus: "KEYLESS_CONNECTION_TESTED_DIRECT_OBSERVED_CANDIDATE 2027-01-02; gateway CONFIGURED_UNTESTED, dated Deploy Preview probe owed",
    feeds: {
      vehiclePositions: {
        url: "https://cdn.mbta.com/realtime/VehiclePositions.pb",
        truth: "OBSERVED_CANDIDATE",
        freshness: "OBSERVED_CANDIDATE_UNDECODED_NEVER_LIVE",
        paintBlockedBy: ["protobuf entity decode not done", "static GTFS join not done", "dated gateway probe owed"],
        note: "VehiclePositions is an observed candidate only: paint observed only after protobuf decode + static GTFS join + dated gateway probe. Schedule-based positions would be SCHEDULED, never observed. Entities counted, never decoded here.",
      },
      tripUpdates: {
        url: "https://cdn.mbta.com/realtime/TripUpdates.pb",
        truth: "PREDICTED_ARRIVAL",
        freshness: "PREDICTED_ARRIVALS_NEVER_OBSERVED_NEVER_LIVE",
        paintBlockedBy: ["predicted arrivals can never paint observed"],
        note: "TripUpdates are predicted arrivals, not observed positions; schedule-based entries are SCHEDULED. Entities counted, never decoded.",
      },
    },
  },
};

/* Strict top-level protobuf wire walk of a GTFS-RT FeedMessage:
 * field 1 = FeedHeader (required; version field 1, incrementality
 * field 2, timestamp field 3), field 2 = FeedEntity (counted,
 * never decoded). Unknown fields skipped by wire type. Any
 * truncation, overlong varint, bad wire type, or missing header
 * returns null (shape mismatch -> NO_DATA), never a partial count
 * presented as measured. Absent header fields stay null. */
export function parseGtfsRtSurface(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length === 0) return null;
  let i = 0;
  const varint = () => {
    let v = 0n, s = 0n;
    for (let n = 0; n < 10; n++) {
      if (i >= bytes.length) return null;
      const x = bytes[i++];
      v |= BigInt(x & 127) << s;
      if (!(x & 128)) return v;
      s += 7n;
    }
    return null;
  };
  const skip = (wire) => {
    if (wire === 0) return varint() !== null;
    if (wire === 1) { i += 8; return i <= bytes.length; }
    if (wire === 5) { i += 4; return i <= bytes.length; }
    if (wire === 2) {
      const len = varint();
      if (len === null || len > BigInt(bytes.length - i)) return false;
      i += Number(len);
      return true;
    }
    return false;
  };
  let header = null, entityCount = 0;
  while (i < bytes.length) {
    const key = varint();
    if (key === null) return null;
    const field = Number(key >> 3n), wire = Number(key & 7n);
    if (field < 1) return null;
    if (field === 1 && wire === 2) {
      const len = varint();
      if (len === null || len > BigInt(bytes.length - i)) return null;
      const end = i + Number(len);
      header = { version: null, incrementality: null, timestamp: null };
      while (i < end) {
        const hk = varint();
        if (hk === null || i > end) return null;
        const hf = Number(hk >> 3n), hw = Number(hk & 7n);
        if (hf === 1 && hw === 2) {
          const hl = varint();
          if (hl === null || hl > BigInt(end - i)) return null;
          header.version = new TextDecoder().decode(bytes.subarray(i, i + Number(hl))).slice(0, 20) || null;
          i += Number(hl);
        } else if ((hf === 2 || hf === 3) && hw === 0) {
          const v = varint();
          if (v === null || i > end) return null;
          if (hf === 2) header.incrementality = v <= 9007199254740991n ? Number(v) : null;
          else header.timestamp = v <= 9007199254740991n ? Number(v) : null;
        } else if (!skip(hw) || i > end) return null;
      }
      if (i !== end) return null;
    } else if (field === 2 && wire === 2) {
      if (!skip(wire)) return null;
      entityCount++;
    } else if (!skip(wire)) return null;
  }
  if (!header) return null;
  const ts = header.timestamp;
  return {
    entityCount,
    headerVersion: header.version,
    headerIncrementality: header.incrementality,
    headerTimestamp: ts,
    headerTimestampIso: ts !== null && ts > 0 && ts < 4102444800
      ? new Date(ts * 1000).toISOString() : null,
  };
}

export async function handleBartMbtaGtfsRtLeg(action, payload = {}, fetchImpl) {
  const spec = FEEDS[action];
  if (!spec) return fail("INVALID_REQUEST", "unknown action", 400, "gateway");
  if (!isPlainObject(payload))
    return fail("INVALID_REQUEST", "payload object", 400, spec.source);
  if (unknownKey(payload, new Set(["feed"])))
    return fail("INVALID_REQUEST", "feed only; upstream URL is server-owned", 400, spec.source);
  const feedName = payload.feed === undefined ? spec.defaultFeed : payload.feed;
  const feed = typeof feedName === "string" ? spec.feeds[feedName] : undefined;
  if (!feed)
    return fail("INVALID_REQUEST",
      `feed must be one of: ${Object.keys(spec.feeds).join(", ")}`, 400, spec.source);

  const f = fetchImpl || fetch;
  let res;
  try {
    res = await f(feed.url, {
      headers: { "User-Agent": UA, Accept: "application/octet-stream" },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch {
    return fail("UPSTREAM_ERROR", `${spec.source} unreachable/timeout; NO_DATA, no retry.`, 502, spec.source);
  }
  if (res.status === 429)
    return fail("RATE_LIMITED", `${spec.source} rate limited (429); hard stop, no retry, no fallback.`, 429, spec.source);
  if (res.status === 402)
    return fail("QUOTA", `${spec.source} quota/payment; hard stop, no retry.`, 402, spec.source);
  if (res.status === 404)
    return fail("NOT_FOUND", `${spec.source} found nothing; NO_DATA.`, 404, spec.source);
  if (!res.ok)
    return fail("UPSTREAM_ERROR", `${spec.source} HTTP ${res.status}; NO_DATA.`, 502, spec.source);
  let bytes;
  try {
    bytes = new Uint8Array(await res.arrayBuffer());
  } catch {
    return fail("UPSTREAM_ERROR", `${spec.source} body unreadable; NO_DATA.`, 502, spec.source);
  }
  if (bytes.length === 0 || bytes.length > MAX_BYTES)
    return fail("UPSTREAM_ERROR", `${spec.source} shape mismatch; NO_DATA.`, 502, spec.source);
  const surface = parseGtfsRtSurface(bytes);
  if (!surface)
    return fail("UPSTREAM_ERROR", `${spec.source} shape mismatch; NO_DATA.`, 502, spec.source);

  return envelope(true, spec.source, {
    provider: spec.provider,
    connection: "CONFIGURED_UNTESTED",
    execution: "DISABLED",
    state: surface.entityCount > 0 ? "RESULTS" : "EMPTY_ANSWERED",
    count: surface.entityCount,
    feed: feedName,
    truth: feed.truth,
    canPaintObserved: false,
    paintBlockedBy: feed.paintBlockedBy,
    entitiesDecoded: false,
    positionsDecoded: false,
    rows: [{
      entityCount: surface.entityCount,
      bytes: bytes.length,
      headerVersion: surface.headerVersion,
      headerIncrementality: surface.headerIncrementality,
      headerTimestamp: surface.headerTimestamp,
      headerTimestampIso: surface.headerTimestampIso,
    }],
    attribution: spec.attribution,
    licence: spec.licence,
    freshness: feed.freshness,
    probeStatus: spec.probeStatus,
    note: `${feed.note} Absent=null never 0; measured 0 stays 0. Never LIVE.`,
  }, null, 200);
}
