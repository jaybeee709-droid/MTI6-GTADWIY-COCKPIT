/* MTI6 world landmarks + live PUBLIC feeds seed
 * (wave-3 lane 7, 2026-12-18).
 *
 * Daniel: world landmarks in the app + live video feeds for
 * streets — PUBLIC / authorized sources only.
 *
 * Landmarks: NYC entries reference photo ids in the lane-2/6
 * real-photo pack (src/real-photo-pack.ts, 25 verified Wikimedia
 * Commons photos, credits in docs/REAL-PHOTO-CREDITS.md). This
 * file holds NO image URLs and NO credits of its own — the pack
 * is the single home for photo + attribution, so credit can
 * never drift from image. World landmarks with no verified
 * photo+credit yet are GAP entries: named, honest, pictureless.
 * A GAP is never filled with AI/fake imagery or a guessed pin.
 *
 * Feeds: entries exist ONLY for gateway actions verified in the
 * repo checkout @960fc1a (netlify/functions/mti6-proxy.mjs
 * action allowlist + mti6-proxy-cameras.mjs /
 * mti6-proxy-windy-twitch.mjs handlers). No endpoint is invented
 * here. Truth: NYCDOT BLOCKED_AGREEMENT (request sent
 * 2026-12-18, no ingest until signed) + 511NY BLOCKED
 * (submitted, awaiting approval); Utah etc seeded
 * PUBLIC_TERMS/UNMEASURED, runtime label from fetch
 * timestamp only; the other camera actions below also exist in the
 * checkout text and are seeded with their exact action names.
 * streams.twitch exists too but is NOT a street feed, so it is
 * deliberately excluded from this layer.
 *
 * Hard rules (data, below): no private cameras, no face
 * recognition, no people tracking, no scraping. Streets without
 * a verified public feed read GAP — never fake.
 *
 * Pure data + helpers. No fetch, no renderer, no secrets.
 * No execution in this module (PAPER only; real execution gated elsewhere).
 */

/* ---------------- Landmarks layer ---------------- */

export type LandmarkKind =
  | 'LANDMARK' | 'BRIDGE' | 'WATER' | 'STREET' | 'PARK' | 'TRANSIT' | 'STRUCTURE';

export interface LandmarkEntry {
  id: string;
  label: string;
  kind: LandmarkKind;
  area: string;
  country: string;
  /** Photo ids in src/real-photo-pack.ts. Empty = no verified
   *  photo yet. Ids are references, never images. */
  photoIds: string[];
  photoState: 'RECORDED_IN_PHOTO_PACK' | 'GAP_AWAITING_VERIFIED_PHOTO';
  /** Visual-truth label a renderer must show (blueprint file). */
  visualTruth: 'REAL_PHOTO' | 'NONE_GAP';
  coverage: 'REAL_ONLY' | 'PARTIAL' | 'NONE';
  /** Always true: a photo without attribution never renders. */
  attributionRequired: true;
  note: string;
}

const nyc = (
  id: string, label: string, kind: LandmarkKind, area: string, photoIds: string[],
): LandmarkEntry => ({
  id, label, kind, area, country: 'United States',
  photoIds,
  photoState: 'RECORDED_IN_PHOTO_PACK',
  visualTruth: 'REAL_PHOTO',
  coverage: 'REAL_ONLY',
  attributionRequired: true,
  note: 'Verified real photo(s) in the lane-2/6 pack; render pack attribution + source link with the image. Coordinates, where recorded, live in the pack (null there = UNKNOWN, never guessed).',
});

/** NYC all-at-once first (Daniel decision): every lane-2/6 photo
 *  pin, grouped by place. 25 pack photos across these entries. */
export const NYC_LANDMARKS: LandmarkEntry[] = [
  nyc('nyc-yankee-stadium', 'Yankee Stadium', 'LANDMARK', 'Bronx — Yankee Stadium / Jerome Ave',
    ['yankee-stadium-real', 'yankee-jerome-facade', 'yankee-jerome-stadium', 'yankee-jerome-exterior']),
  nyc('nyc-kingsbridge-road', 'Kingsbridge Road / Kingsbridge Armory', 'STREET', 'Bronx — Kingsbridge',
    ['kingsbridge-road-real', 'kingsbridge-bd-entrance', 'kingsbridge-4line-jerome', 'kingsbridge-bronx-library']),
  nyc('nyc-times-square', 'Times Square', 'LANDMARK', 'Manhattan — Times Square', ['times-square-real']),
  nyc('nyc-central-park', 'Central Park (Sheep Meadow)', 'PARK', 'Manhattan — Central Park', ['central-park-midtown-real']),
  nyc('nyc-brooklyn-heights-promenade', 'Brooklyn Heights Promenade', 'WATER', 'Brooklyn — Brooklyn Heights', ['brooklyn-heights-real']),
  nyc('nyc-astoria-park-bridges', 'Astoria Park — Triborough & Hell Gate bridges', 'BRIDGE', 'Queens — Astoria', ['astoria-queens-real']),
  nyc('nyc-st-george-ferry-terminal', 'St. George Ferry Terminal', 'TRANSIT', 'Staten Island — St. George', ['st-george-ferry-terminal-real']),
  nyc('nyc-verrazzano-narrows-bridge', 'Verrazzano-Narrows Bridge', 'BRIDGE', 'Staten Island — The Narrows', ['verrazzano-bridge-real']),
  nyc('nyc-snug-harbor', 'Snug Harbor Cultural Center', 'LANDMARK', 'Staten Island — Snug Harbor', ['snug-harbor-greenhouse-real']),
  nyc('nyc-brooklyn-bridge', 'Brooklyn Bridge', 'BRIDGE', 'Brooklyn — Brooklyn Bridge', ['brooklyn-bridge-real']),
  nyc('nyc-george-washington-bridge', 'George Washington Bridge', 'BRIDGE', 'Manhattan — Washington Heights / Hudson River', ['george-washington-bridge-real']),
  nyc('nyc-harlem-river-lift-bridge', 'Harlem River lift span (Triborough complex)', 'BRIDGE', 'Bronx — Harlem River', ['harlem-river-lift-bridge-real']),
  nyc('nyc-grand-concourse', 'Grand Concourse', 'STREET', 'Bronx — Grand Concourse', ['grand-concourse-bronx-real']),
  nyc('nyc-unisphere', 'The Unisphere, Flushing Meadows', 'LANDMARK', 'Queens — Flushing Meadows', ['flushing-meadows-unisphere-real']),
  nyc('nyc-coney-island-wonder-wheel', 'Wonder Wheel, Coney Island', 'LANDMARK', 'Brooklyn — Coney Island', ['coney-island-wonder-wheel-real']),
  nyc('nyc-prospect-park-boathouse', 'Prospect Park boathouse', 'PARK', 'Brooklyn — Prospect Park', ['prospect-park-boathouse-real']),
  nyc('nyc-statue-of-liberty', 'Statue of Liberty (from Battery Park)', 'LANDMARK', 'Manhattan — Battery Park / New York Harbor', ['statue-of-liberty-battery-park-real']),
  nyc('nyc-roosevelt-island-tramway', 'Roosevelt Island Tramway', 'TRANSIT', 'Manhattan — Roosevelt Island Tramway', ['roosevelt-island-tram-real']),
  nyc('nyc-hudson-river-clinton-cove', 'Hudson River from Clinton Cove', 'WATER', 'Manhattan — Hudson River Park', ['hudson-river-clinton-cove-real']),
];

const gap = (id: string, label: string, area: string, country: string): LandmarkEntry => ({
  id, label, kind: 'LANDMARK', area, country,
  photoIds: [],
  photoState: 'GAP_AWAITING_VERIFIED_PHOTO',
  visualTruth: 'NONE_GAP',
  coverage: 'NONE',
  attributionRequired: true,
  note: 'GAP: named world landmark, no verified real photo + credit recorded yet. Stays pictureless until a Commons/open-source photo is credit-verified into the photo pack. Never AI/fake imagery.',
});

/** World landmark GAP seed — the expansion queue, honestly
 *  pictureless until each photo+credit is verified. */
export const WORLD_LANDMARK_GAPS: LandmarkEntry[] = [
  gap('world-eiffel-tower', 'Eiffel Tower', 'Paris', 'France'),
  gap('world-big-ben', 'Big Ben / Elizabeth Tower', 'London', 'United Kingdom'),
  gap('world-taj-mahal', 'Taj Mahal', 'Agra', 'India'),
  gap('world-sydney-opera-house', 'Sydney Opera House', 'Sydney', 'Australia'),
  gap('world-great-wall', 'Great Wall of China', 'Northern China', 'China'),
  gap('world-pyramids-of-giza', 'Pyramids of Giza', 'Giza', 'Egypt'),
];

export const ALL_LANDMARKS: LandmarkEntry[] = [...NYC_LANDMARKS, ...WORLD_LANDMARK_GAPS];

/* ---------------- Live PUBLIC feeds layer ---------------- */

export type FeedFreshnessLabel = 'LIVE' | 'SNAPSHOT' | 'STALE' | 'UNMEASURED';

export interface PublicFeedEntry {
  id: string;
  label: string;
  area: string;
  /** Exact gateway action name, copied from the checkout
   *  allowlist in netlify/functions/mti6-proxy.mjs. */
  gatewayAction: string;
  source: string;
  /** Public/authorized source only — always true, no exceptions. */
  publicAuthorized: true;
  feedKind: 'SNAPSHOT_IMAGE' | 'VIDEO_LINK' | 'WEBCAM_SNAPSHOT';
  /** What the seed can honestly claim before any runtime fetch:
   *  UNMEASURED. A renderer upgrades to LIVE/SNAPSHOT/STALE only
   *  from a real fetch timestamp via classifyFeedFreshness. */
  seedFreshness: 'UNMEASURED';
  /** Source + timestamp must be shown with every frame. */
  timestampRequired: true;
  /** Keyless public data, or key held server-side in Netlify
   *  (never in the client, never in this file). */
  access: 'KEYLESS_PUBLIC' | 'SERVER_KEY_REQUIRED';
  termsNote: string;
  coverageNote: string;
  /** Rights gate (landmarks/live-feeds design 2026-12-18):
   *  gateway reachability is NOT rights. BLOCKED entries must
   *  render BLOCKED/link-out and must not be ingested. */
  rightsGate: 'PUBLIC_TERMS' | 'BLOCKED_AGREEMENT' | 'BLOCKED_KEY_TAP';
}

export const PUBLIC_FEED_ENTRIES: PublicFeedEntry[] = [
  {
    id: 'feed-nycdot', label: 'NYC traffic cameras (NYCDOT)', area: 'New York City, United States',
    gatewayAction: 'cameras.nyc', source: 'NYCDOT traffic cameras — BLOCKED_AGREEMENT, do not ingest (reachability is not rights)',
    publicAuthorized: true, feedKind: 'SNAPSHOT_IMAGE', seedFreshness: 'UNMEASURED',
    timestampRequired: true, access: 'KEYLESS_PUBLIC',
    termsNote: 'BLOCKED_AGREEMENT: NYC DOT agreement request sent 2026-12-18, awaiting reply/signature. Gateway reachability is NOT rights — do not ingest until signed. 511NY application submitted, manual review, feeds blocked until approved.',
    coverageNote: 'NYC streets with an online NYCDOT camera only; every other street is a GAP, not a guess.', rightsGate: 'BLOCKED_AGREEMENT',
  },
  {
    id: 'feed-utah-udot', label: 'Utah traffic cameras (UDOT)', area: 'Utah, United States',
    gatewayAction: 'cameras.utah', source: 'UDOT Traffic (IBI 511 platform, keyless featured set)',
    publicAuthorized: true, feedKind: 'SNAPSHOT_IMAGE', seedFreshness: 'UNMEASURED',
    timestampRequired: true, access: 'KEYLESS_PUBLIC',
    termsNote: 'Public DOT cameras via the gateway proxy. Wave-2 truth: LIVE via gateway — runtime label still comes from the fetch timestamp.',
    coverageNote: 'Fixed set of 10 featured cameras only (checkout comment); statewide list needs the free UDOT developer key — GAP until then.', rightsGate: 'PUBLIC_TERMS',
  },
  {
    id: 'feed-california-caltrans', label: 'California traffic cameras (Caltrans)', area: 'California, United States',
    gatewayAction: 'cameras.california', source: 'Caltrans CCTV ArcGIS FeatureServer (keyless public data)',
    publicAuthorized: true, feedKind: 'SNAPSHOT_IMAGE', seedFreshness: 'UNMEASURED',
    timestampRequired: true, access: 'KEYLESS_PUBLIC',
    termsNote: 'Public DOT cameras via the gateway proxy, bounding-box query, in-service cameras with a snapshot URL only.',
    coverageNote: 'California highways in the queried box only; no camera = GAP.', rightsGate: 'PUBLIC_TERMS',
  },
  {
    id: 'feed-maryland-chart', label: 'Maryland traffic cameras (MDOT SHA CHART)', area: 'Maryland, United States',
    gatewayAction: 'cameras.maryland', source: 'MDOT SHA CHART Cameras MapServer (public)',
    publicAuthorized: true, feedKind: 'VIDEO_LINK', seedFreshness: 'UNMEASURED',
    timestampRequired: true, access: 'KEYLESS_PUBLIC',
    termsNote: 'Public DOT cameras via the gateway proxy. Maryland serves VIDEO (HLS), not stills — client shows links, never a fake still.',
    coverageNote: 'Maryland roads in the queried box only; no camera = GAP.', rightsGate: 'PUBLIC_TERMS',
  },
  {
    id: 'feed-louisiana-511', label: 'Louisiana 511 traffic cameras', area: 'Louisiana, United States',
    gatewayAction: 'cameras.louisiana', source: '511LA feed via Baton Rouge + St. George ArcGIS views (public)',
    publicAuthorized: true, feedKind: 'SNAPSHOT_IMAGE', seedFreshness: 'UNMEASURED',
    timestampRequired: true, access: 'KEYLESS_PUBLIC',
    termsNote: 'Public 511 traffic cameras via the gateway proxy; image is the 511LA CCTV page image.',
    coverageNote: 'Baton Rouge / St. George views of 511LA only; elsewhere in Louisiana = GAP until a verified public source is wired.', rightsGate: 'PUBLIC_TERMS',
  },
  {
    id: 'feed-windy-webcams', label: 'Windy public webcams (near map centre)', area: 'Where Windy lists a public webcam',
    gatewayAction: 'cameras.windy', source: 'Windy Webcams API v3 (public webcams listed by Windy)',
    publicAuthorized: true, feedKind: 'WEBCAM_SNAPSHOT', seedFreshness: 'UNMEASURED',
    timestampRequired: true, access: 'SERVER_KEY_REQUIRED',
    termsNote: 'Gateway LIVE measured 2026-12-18. Terms wiring shipped: image links to Windy webcam page, visible "Webcams provided by windy.com — add a webcam" credit, API image URLs unmutated (no ?t=), ~10-min free-tier token then re-query, no-store/no cache/archive, SNAPSHOT + age from lastUpdatedOn, TIMELAPSE only on player link, never LIVE video. Terms checked 2026-12-18: api.windy.com/webcams/terms.',
    coverageNote: 'Only webcams Windy publicly lists near the queried point; no listing = GAP. Webcams without a link-back are dropped.', rightsGate: 'PUBLIC_TERMS',
  },
];

/** Streets/areas with NO verified public feed wired — named
 *  GAPs from the checkout comments, never filled by invention. */
export const FEED_GAPS = [
  { id: 'gap-511ny', label: '511NY cameras', reason: 'Lawful NYC launch path: free reviewed access, redistribution allowed, some true live video. Application submitted, manual review; BLOCKED until approved, not wired yet. Labels LIVE/SNAPSHOT+age/STALE/NO FEED with source+timestamp; nearest-feed fallback with real distance.' },
  { id: 'gap-earthcam', label: 'EarthCam (e.g. Times Square)', reason: 'Link-out only; no rebroadcast/embed ingest without permission.' },
  { id: 'gap-german-autobahn', label: 'German Autobahn webcams', reason: 'API answers but returned zero webcams on every road probed; NOT wired.' },
  { id: 'gap-hawaii', label: 'Hawaii traffic cameras', reason: 'ArcGIS service requires a token; NOT wired.' },
  { id: 'gap-dc', label: 'Washington DC cameras', reason: 'Camera inventory with no viewable feed found; NOT wired.' },
  { id: 'gap-new-orleans-enforcement', label: 'New Orleans camera list', reason: 'Red-light / speed enforcement cameras, not public CCTV; excluded on purpose.' },
  { id: 'gap-all-other-streets', label: 'Every other street on Earth', reason: 'No verified public/authorized feed recorded yet = GAP. A street gets a feed only when a public DOT/511-style source is verified and wired through the gateway.' },
] as const;

/** Runtime freshness label from a REAL fetch timestamp. No
 *  timestamp (or a future/invalid one) = UNMEASURED, never LIVE.
 *  Thresholds are renderer policy inputs, not measurements. */
export function classifyFeedFreshness(
  fetchedAtMs: number | null,
  nowMs: number,
  opts: { liveWithinMs?: number; staleAfterMs?: number; kind?: PublicFeedEntry['feedKind'] } = {},
): FeedFreshnessLabel {
  if (fetchedAtMs === null || !Number.isFinite(fetchedAtMs) || !Number.isFinite(nowMs)) {
    return 'UNMEASURED';
  }
  const age = nowMs - fetchedAtMs;
  if (age < 0) return 'UNMEASURED';
  const liveWithin = opts.liveWithinMs ?? 60_000;
  const staleAfter = opts.staleAfterMs ?? 15 * 60_000;
  if (age > staleAfter) return 'STALE';
  if (age <= liveWithin && opts.kind === 'VIDEO_LINK') return 'LIVE';
  return 'SNAPSHOT';
}

/* ---------------- Hard rules (data for renderers) ---------------- */

export const LIVE_FEED_HARD_RULES = [
  'PUBLIC / AUTHORIZED SOURCES ONLY: DOT/511-style public traffic cameras and publicly listed webcams, through existing gateway actions. No private cameras, ever.',
  'NO FACE RECOGNITION. NO PEOPLE TRACKING. NO SCRAPING. Feeds are for looking at streets, bridges and water — never at identifying or following a person.',
  'SOURCE + TIMESTAMP WITH EVERY FRAME: label LIVE / SNAPSHOT / STALE / UNMEASURED from the real fetch time; an old frame is STALE, never dressed as live.',
  'GAP HONESTY: a street without a verified public feed reads GAP. Never a fake feed, never a stock photo standing in for a street.',
  'KEYS STAY SERVER-SIDE: any feed needing a key is called only through the gateway; no key in the client, none in this seed.',
] as const;

export interface LandmarksFeedsCoverage {
  nycLandmarks: number;
  nycPhotoRefs: number;
  worldLandmarkGaps: number;
  publicFeeds: number;
  feedGaps: number;
  note: string;
}

export function landmarksFeedsCoverage(): LandmarksFeedsCoverage {
  return {
    nycLandmarks: NYC_LANDMARKS.length,
    nycPhotoRefs: NYC_LANDMARKS.reduce((n, l) => n + l.photoIds.length, 0),
    worldLandmarkGaps: WORLD_LANDMARK_GAPS.length,
    publicFeeds: PUBLIC_FEED_ENTRIES.length,
    feedGaps: FEED_GAPS.length,
    note: 'Seed only, unwired: landmark photos resolve in the lane-2/6 pack; feeds resolve only through the named gateway actions at runtime.',
  };
}
