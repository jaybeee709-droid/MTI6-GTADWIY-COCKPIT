/* Cameras / Pics / Live Feeds — one shared section registry for
 * Settings AND Bot Operations (owner, Dec 30 2026). Same registry,
 * same panel component, both places; `variant` only changes the
 * mounting label, never the data.
 *
 * Repo-first audit — ALREADY IN, linked not duplicated, and every
 * row below is derived 1:1 from its home registry (no new data
 * lists invented here):
 * - src/world-camera-engine.ts CAMERA_CATEGORIES (12 subject
 *   categories + honest coverage) and WORLD_TRAFFIC_COVERAGE_179
 *   (179 = 12 wired + 28 catalog + 10 faded + 129 gap countries,
 *   whole-world NOT done).
 * - src/world-camera-registry.ts WORLD_CAMERA_REGISTRY (map legs +
 *   world candidates; media/state/access/licence per source).
 * - src/town-cameras.ts (town hierarchy, streamsForTown,
 *   wildlifeStreams, FISH_CAMS) over LIVE_STREAMS in
 *   src/worlds/WorldGlobe-streams-data.ts (catalog streams are
 *   UNMEASURED until the player shows).
 * - src/LiveFeedsPanel.tsx + src/live-feeds-keyless.ts KEYLESS_FEEDS
 *   (keyless feeds; LIVE only after a measured fetch there).
 * - src/world-feeds-registry.ts WORLD_FEED_PROVIDERS / gaps
 *   (place providers; registry alone renders zero frames).
 * - src/live-video.ts (HLS/embed/still/link-out playback legs,
 *   still is never live video) + src/components/LiveVideoPlayer.tsx
 *   (OfficialYouTubeEmbed / AuthorizedHlsPlayer, click-to-load).
 * - src/social-live-feeds.ts SOCIAL_PLATFORMS (official embeds).
 * - src/world-landmarks-feeds.ts PUBLIC_FEED_ENTRIES / FEED_GAPS /
 *   WORLD_LANDMARK_GAPS; src/landmark-windows.ts renders them.
 * - src/world-camera-network.ts MEDIA_KINDS (8 media-library
 *   kinds; dated photograph, never LIVE; licence UNKNOWN = faded)
 *   and its zero-new-rows law.
 * - src/real-photo-pack.ts REAL_PHOTO_PACK (credited real photos),
 *   src/town-media.ts (town photo/video source templates),
 *   src/satellite-live-feed-census.ts SAT_PROVIDERS (dated/near-live
 *   stills, no live satellite video).
 * This module only groups those rows into Live Feeds / Videos /
 * Pics tabs with wired/catalog/faded/gap counts per category.
 * A still photo is NEVER live video. Catalog = UNMEASURED.
 * Faded = inert; tapping it only explains what turns it on.
 * UNKNOWN is never zero coverage. Pure module: fetches nothing.
 * Execution DISABLED. */
import { CAMERA_CATEGORIES, WORLD_TRAFFIC_COVERAGE_179, type CameraCategoryId } from './world-camera-engine';
import { WORLD_CAMERA_REGISTRY, type WorldCameraSource } from './world-camera-registry';
import { KEYLESS_FEEDS } from './live-feeds-keyless';
import { WORLD_FEED_PROVIDERS, WORLD_FEED_GAPS } from './world-feeds-registry';
import { LIVE_STREAMS } from './worlds/WorldGlobe-streams-data';
import { FISH_CAMS, parsePlace, wildlifeStreams } from './town-cameras';
import { SOCIAL_PLATFORMS } from './social-live-feeds';
import { youtubeWatchUrl } from './live-video';
import { PUBLIC_FEED_ENTRIES, FEED_GAPS, WORLD_LANDMARK_GAPS } from './world-landmarks-feeds';
import { MEDIA_KINDS, type MediaKind } from './world-camera-network';
import { REAL_PHOTO_PACK } from './real-photo-pack';
import { SAT_PROVIDERS, type SatProvider } from './satellite-live-feed-census';

export const CAMERAS_PICS_LIVEFEEDS_CAN_EXECUTE = false as const;
export const CAMERAS_PICS_LIVEFEEDS_TITLE = 'Cameras / Pics / Live Feeds' as const;
export type CamerasPicsLiveFeedsVariant = 'settings' | 'botops';
export const CAMERAS_PICS_LIVEFEEDS_VARIANTS: Record<CamerasPicsLiveFeedsVariant, string> = {
  settings: 'Settings',
  botops: 'Bot Operations',
};

export type MediaTabId = 'live-feeds' | 'videos' | 'pics';
export const MEDIA_TABS: { id: MediaTabId; label: string }[] = [
  { id: 'live-feeds', label: 'Live Feeds' },
  { id: 'videos', label: 'Videos' },
  { id: 'pics', label: 'Pics' },
];

/* wired = a consumer/fetch/player leg exists in repo today (still
 * not "live" until measured playing/fetching); catalog = listed,
 * view at source or UNMEASURED; faded = blocked/key/approval/
 * not-connected, inert; gap = named missing coverage. */
export type MediaBucket = 'wired' | 'catalog' | 'faded' | 'gap';
export interface MediaCounts { wired: number; catalog: number; faded: number; gap: number; total: number }
export interface MediaItem {
  id: string; label: string; bucket: MediaBucket;
  statusLabel: string; detail: string; link: string | null;
}
export interface MediaCategory {
  id: string; tab: MediaTabId; group: string; label: string;
  note: string; source: string; items: MediaItem[]; counts: MediaCounts;
}

export const countItems = (items: MediaItem[]): MediaCounts => ({
  wired: items.filter((i) => i.bucket === 'wired').length,
  catalog: items.filter((i) => i.bucket === 'catalog').length,
  faded: items.filter((i) => i.bucket === 'faded').length,
  gap: items.filter((i) => i.bucket === 'gap').length,
  total: items.length,
});
const category = (
  tab: MediaTabId, group: string, id: string, label: string,
  note: string, source: string, items: MediaItem[],
): MediaCategory => ({ id, tab, group, label, note, source, items, counts: countItems(items) });

/* ---- bucket derivations, one mapping per home registry ---- */
const cameraBucket = (s: WorldCameraSource): MediaBucket =>
  s.state === 'WIRED_MAP' || s.state === 'WIRED_GATEWAY'
    || s.state === 'RECORDED_LIVE_DATED' || s.state === 'CONNECTION_TESTED_DATED' ? 'wired'
    : s.state === 'CANDIDATE_FREE' || s.state === 'LINK_OUT' ? 'catalog' : 'faded';
const cameraItem = (s: WorldCameraSource, idPrefix = ''): MediaItem => ({
  id: `${idPrefix}${s.id}`,
  label: s.label,
  bucket: cameraBucket(s),
  statusLabel: s.media === 'STILL' ? `${s.state} · STILL — not live video`
    : s.media === 'LIVE_VIDEO' ? `${s.state} · LIVE_VIDEO catalog — UNMEASURED until playing`
      : `${s.state} · ${s.media}`,
  detail: `${s.country} · ${s.consumer} · ${s.attribution} · ${s.licence} · refresh: ${s.refresh}. ${s.note}`,
  link: s.docsUrl,
});
const satBucket = (p: SatProvider): MediaBucket =>
  p.state === 'WIRED_FREE' ? 'wired' : p.state === 'NOT_CONNECTED' ? 'catalog' : 'faded';
const satItem = (p: SatProvider): MediaItem => ({
  id: `sat-${p.id}`, label: p.name, bucket: satBucket(p),
  statusLabel: `${p.state} · ${p.category}${p.datedNotLive ? ' · dated/near-live stills — not live video' : ''}`,
  detail: `${p.coverage} · ${p.cadence} · ${p.attribution}. ${p.note}`,
  link: null,
});

/* Presentation grouping of registry sources into the engine's 12
 * subject categories, by source id/label/consumer only — the home
 * registry rows are unchanged and each source lands exactly once.
 * Everything not named below is a DOT/511 road source, so the
 * fallback is highway-traffic. Transit/airport/construction have
 * no source rows today, matching the engine UNKNOWN_GAP ruling. */
const SUBJECT_BY_ID: Record<string, CameraCategoryId> = {
  'nps-webcams': 'national-park',
  'usgs-ashcam': 'mountain', 'usgs-volcano-youtube': 'mountain', 'feratel-partner': 'mountain',
  'explore-org': 'wildlife', 'cornell-birdcams': 'wildlife', 'monterey-aquarium-cams': 'wildlife',
  'surfline-cams': 'beach',
  'panomax-partner': 'harbor-marina',
  earthcam: 'tourist', skylinewebcams: 'tourist', webcamtaxi: 'tourist',
  'youtube-official': 'tourist', 'nasa-iss-youtube': 'tourist', windy: 'tourist',
  'finland-digitraffic': 'weather',
  nycdot: 'city', tfl: 'city', atd: 'city', toronto: 'city',
  'seattle-sdot': 'city', 'kingcounty-cams': 'city', 'houston-transtar': 'city',
};
export const cameraSubjectOf = (s: WorldCameraSource): CameraCategoryId =>
  SUBJECT_BY_ID[s.id] ?? 'highway-traffic';

/* ================= Live Feeds tab ================= */
const liveCategories: MediaCategory[] = [
  ...CAMERA_CATEGORIES.map((c) => {
    const items = WORLD_CAMERA_REGISTRY
      .filter((s) => cameraSubjectOf(s) === c.id).map((s) => cameraItem(s));
    if (c.coverage === 'UNKNOWN_GAP') {
      items.push({
        id: `gap-${c.id}`, label: `${c.label} cameras — UNKNOWN_GAP`, bucket: 'gap',
        statusLabel: 'UNKNOWN_GAP — no dedicated source catalogued',
        detail: `${c.note} Evidence: ${c.evidence.join(' · ')}`, link: null,
      });
    }
    return category('live-feeds', 'camera-subject', `live-subject-${c.id}`, c.label,
      `${c.coverage}. ${c.note} Whole-world traffic coverage: ${WORLD_TRAFFIC_COVERAGE_179.wired} wired + ${WORLD_TRAFFIC_COVERAGE_179.catalog} catalog + ${WORLD_TRAFFIC_COVERAGE_179.faded} faded + ${WORLD_TRAFFIC_COVERAGE_179.gap} gap of ${WORLD_TRAFFIC_COVERAGE_179.total} countries — whole-world NOT done.`,
      'src/world-camera-engine.ts CAMERA_CATEGORIES + src/world-camera-registry.ts WORLD_CAMERA_REGISTRY',
      items);
  }),
  ...[...new Set(KEYLESS_FEEDS.map((f) => f.category))].map((name) =>
    category('live-feeds', 'keyless-feeds', `live-keyless-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      `Keyless live feeds — ${name}`,
      'Wired in the existing LiveFeedsPanel; a feed is LIVE only after a measured fetch there, never from this list.',
      'src/live-feeds-keyless.ts KEYLESS_FEEDS via src/LiveFeedsPanel.tsx',
      KEYLESS_FEEDS.filter((f) => f.category === name).map((f) => ({
        id: f.id, label: f.label, bucket: 'wired' as MediaBucket,
        statusLabel: 'WIRED keyless — UNMEASURED until fetched',
        detail: f.attribution, link: null,
      })))),
  category('live-feeds', 'place-providers', 'live-place-providers',
    'Place feed providers (city / town / park / street / waterway)',
    'Registry alone renders zero frames; inline needs a measured fetch timestamp + credit. Blocked/not-connected stays faded inert.',
    'src/world-feeds-registry.ts WORLD_FEED_PROVIDERS + WORLD_FEED_GAPS',
    [
      ...WORLD_FEED_PROVIDERS.map((p) => ({
        id: p.id, label: p.label,
        bucket: (p.truth === 'BLOCKED' || p.truth === 'NOT_CONNECTED' ? 'faded' : 'catalog') as MediaBucket,
        statusLabel: `${p.truth} · ${p.kinds.join('/')}`,
        detail: `${p.region} · ${p.source} · ${p.attribution}. ${p.termsNote} ${p.coverageNote}`,
        link: null,
      })),
      ...WORLD_FEED_GAPS.map((g) => ({
        id: g.id, label: g.label, bucket: 'gap' as MediaBucket,
        statusLabel: `${g.truth} — GAP`, detail: g.reason, link: null,
      })),
    ]),
];

/* ================= Videos tab ================= */
const streamsByCountry = new Map<string, typeof LIVE_STREAMS>();
for (const s of LIVE_STREAMS) {
  const country = parsePlace(s.place).country;
  streamsByCountry.set(country, [...(streamsByCountry.get(country) ?? []), s]);
}
const videoCategories: MediaCategory[] = [
  ...[...streamsByCountry.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([country, streams]) =>
    category('videos', 'place-streams',
      `videos-streams-${country.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      `Place live streams — ${country}`,
      `Catalog streams are UNMEASURED until the official player shows; play them in the existing Town Cameras / World Globe surfaces, not duplicated here. Wildlife subset today: ${wildlifeStreams().length} of ${LIVE_STREAMS.length} catalog streams (src/town-cameras.ts wildlifeStreams).`,
      'src/worlds/WorldGlobe-streams-data.ts LIVE_STREAMS via src/town-cameras.ts',
      streams.map((s) => ({
        id: s.id, label: s.title, bucket: 'catalog' as MediaBucket,
        statusLabel: 'CATALOG · UNMEASURED until player shows',
        detail: `${s.place} · ${s.channel} · official YouTube embed, click-to-load`,
        link: youtubeWatchUrl(s.videoId),
      })))),
  category('videos', 'platform-embeds', 'videos-platform-embeds',
    'Official platform embeds (YouTube / Twitch / Kick / social)',
    'Official embeds only, click-to-load, public live pages only. A platform with no live embed is faded: live opens at source, never a scraped player.',
    'src/social-live-feeds.ts SOCIAL_PLATFORMS',
    SOCIAL_PLATFORMS.map((p) => ({
      id: `platform-${p.id}`, label: p.name,
      bucket: (p.state === 'OFFICIAL_EMBED' ? 'catalog' : 'faded') as MediaBucket,
      statusLabel: `${p.state} — UNMEASURED until player shows`,
      detail: `${p.liveNote} ${p.addHint}`, link: null,
    }))),
  category('videos', 'playback-legs', 'videos-playback-legs',
    'Playback routes — HLS / embed / still / link-out',
    'Fallback order is rights-first: authorized HLS, then official embed, then dated still, then link out, then marker. Blocked or link-out-only never falls through to inline playback.',
    'src/live-video.ts PlaybackLeg/planPlayback + src/components/LiveVideoPlayer.tsx',
    ([
      ['HLS', 'Authorized HLS player', 'Native HLS where supported, hls.js elsewhere, loaded only on tap; LIVE only while actually playing.'],
      ['EMBED', 'Official embed player', 'YouTube nocookie / official platform embeds, click-to-load; catalog state UNMEASURED.'],
      ['STILL', 'Dated still fallback', 'A still photo with timestamp + age — NEAR-LIVE at best, never live video.'],
      ['LINK_OUT', 'Link out to source', 'Commercial or rights-gated cams open at the operator; no embed, no scraping.'],
      ['MARKER', 'Marker / unavailable', 'Place marker with honest NO_FEED/GAP wording; never a fake frame.'],
    ] as const).map(([id, label, detail]) => ({
      id: `playback-${id.toLowerCase()}`, label, bucket: 'wired' as MediaBucket,
      statusLabel: `WIRED route · ${id}`, detail, link: null,
    }))),
  category('videos', 'landmark-feeds', 'videos-landmark-feeds',
    'Landmark live feeds + past-video gaps',
    'Present public feeds resolve through their named gateway actions in the existing Landmark windows; past-video archive is NOT_CONNECTED (src/landmark-windows.ts), so past rows stay gap.',
    'src/world-landmarks-feeds.ts PUBLIC_FEED_ENTRIES + FEED_GAPS',
    [
      ...PUBLIC_FEED_ENTRIES.map((f) => ({
        id: f.id, label: f.label,
        bucket: (f.rightsGate === 'PUBLIC_TERMS' ? 'wired' : 'faded') as MediaBucket,
        statusLabel: `${f.rightsGate} · ${f.feedKind} · UNMEASURED until fetched`,
        detail: `${f.area} · gateway ${f.gatewayAction} · ${f.source}. ${f.coverageNote}`,
        link: null,
      })),
      ...FEED_GAPS.map((g) => ({
        id: g.id, label: g.label, bucket: 'gap' as MediaBucket,
        statusLabel: 'GAP — no verified public feed wired', detail: g.reason, link: null,
      })),
    ]),
  category('videos', 'fish-cams', 'videos-fish-cams',
    'Aquarium / fish cams (link-out)',
    'Official aquarium/reef cam pages, link-out only; never invented embeds.',
    'src/town-cameras.ts FISH_CAMS',
    FISH_CAMS.map((f) => ({
      id: f.id, label: f.label, bucket: 'catalog' as MediaBucket,
      statusLabel: 'LINK_OUT — view at source', detail: f.place, link: f.url,
    }))),
  category('videos', 'satellite-live', 'videos-satellite-live',
    'Satellite tracking + moving live feeds',
    'Positions/planes/ships/radar can be live where receivers exist; satellite imagery itself is dated stills (see Pics), never live video.',
    'src/satellite-live-feed-census.ts SAT_PROVIDERS (LIVE_FEED/TRACKING)',
    SAT_PROVIDERS.filter((p) => p.category === 'LIVE_FEED' || p.category === 'TRACKING').map(satItem)),
];

/* ================= Pics tab ================= */
const MEDIA_KIND_LABELS: Record<MediaKind, string> = {
  SATELLITE: 'Satellite pics (dated)',
  STREET_LEVEL: 'Street-level pics',
  HISTORICAL: 'Historical pics',
  LANDMARK: 'Landmark real photos',
  WEBCAM_STILL: 'Webcam still pics',
  TERRAIN: 'Terrain / aerial pics',
  USER_AUTHORIZED: 'Your authorized pics',
  PANORAMA_360: '360 panorama pics',
};
const picsItems = (kind: MediaKind): { note: string; source: string; items: MediaItem[] } => {
  switch (kind) {
    case 'SATELLITE': return {
      note: 'Dated or near-live stills only — no live satellite video of a place exists in MTI6; frame date shown or age UNKNOWN.',
      source: 'src/satellite-live-feed-census.ts SAT_PROVIDERS (imagery categories)',
      items: SAT_PROVIDERS
        .filter((p) => p.category !== 'LIVE_FEED' && p.category !== 'TRACKING' && p.category !== 'GNSS')
        .map(satItem),
    };
    case 'STREET_LEVEL': return {
      note: 'Dated street photos with creator + licence + capture date; old photo is STALE, never live. Town photo source templates live in src/town-media.ts.',
      source: 'src/world-feeds-registry.ts street-photo providers + src/town-media.ts',
      items: WORLD_FEED_PROVIDERS
        .filter((p) => ['mapillary-street-photos', 'kartaview-street-photos', 'panoramax-street-photos'].includes(p.id))
        .map((p) => ({
          id: p.id, label: p.label,
          bucket: (p.truth === 'NOT_CONNECTED' ? 'faded' : 'catalog') as MediaBucket,
          statusLabel: `${p.truth} · dated photo — not live`,
          detail: `${p.region} · ${p.attribution}. ${p.termsNote} ${p.coverageNote}`, link: null,
        })),
    };
    case 'HISTORICAL': return {
      note: 'UNKNOWN: the media-library kind exists (src/world-camera-network.ts) but zero historical rows are catalogued today — an empty list is not zero history, and no row is invented.',
      source: 'src/world-camera-network.ts MEDIA_KINDS (newMediaRowsCatalogued: 0)',
      items: [],
    };
    case 'LANDMARK': return {
      note: 'Real credited photographs only, attribution + source link always rendered; world landmarks without a verified photo stay GAP, never AI/fake imagery.',
      source: 'src/real-photo-pack.ts REAL_PHOTO_PACK + src/world-landmarks-feeds.ts WORLD_LANDMARK_GAPS',
      items: [
        ...REAL_PHOTO_PACK.map((p) => ({
          id: p.id, label: p.title, bucket: 'wired' as MediaBucket,
          statusLabel: 'REAL PHOTO credited — dated, not live',
          detail: `${p.area} · ${p.attribution} · ${p.license}${p.note ? ` · ${p.note}` : ''}`,
          link: p.sourceUrl,
        })),
        ...WORLD_LANDMARK_GAPS.map((g) => ({
          id: g.id, label: g.label, bucket: 'gap' as MediaBucket,
          statusLabel: 'GAP — no verified real photo + credit yet',
          detail: `${g.area}, ${g.country}. ${g.note}`, link: null,
        })),
      ],
    };
    case 'WEBCAM_STILL': return {
      note: 'Camera still sources from the world registry; a fresh still is NEAR-LIVE with its timestamp, never live video.',
      source: 'src/world-camera-registry.ts WORLD_CAMERA_REGISTRY (STILL media)',
      items: WORLD_CAMERA_REGISTRY
        .filter((s) => s.media === 'STILL' || s.media === 'STILL_OR_VIDEO_LINK')
        .map((s) => cameraItem(s)),
    };
    case 'TERRAIN': return {
      note: 'Dated aerial/terrain tile legs cross-listed from the satellite census; dated mosaic, not live.',
      source: 'src/satellite-live-feed-census.ts SAT_PROVIDERS (cesium-ion/esri-imagery/eox-sentinel2)',
      items: SAT_PROVIDERS
        .filter((p) => ['cesium-ion', 'esri-imagery', 'eox-sentinel2'].includes(p.id))
        .map((p) => ({ ...satItem(p), id: `terrain-${p.id}` })),
    };
    case 'USER_AUTHORIZED': return {
      note: 'UNKNOWN: no user-authorized media rows are catalogued; this kind needs recorded authorization (who + scope) or the record is refused. Owner cameras stay separate, never in the public network.',
      source: 'src/world-camera-network.ts USER_AUTHORIZED rule (newMediaRowsCatalogued: 0)',
      items: [],
    };
    case 'PANORAMA_360': return {
      note: '360/panorama sources are partner-gated or per-picture licensed; faded/catalog until approval + licence are recorded, never scraped players.',
      source: 'src/world-camera-registry.ts panomax-partner + src/world-feeds-registry.ts panoramax-street-photos',
      items: [
        ...WORLD_CAMERA_REGISTRY.filter((s) => s.id === 'panomax-partner')
          .map((s) => cameraItem(s, 'panorama-')),
        ...WORLD_FEED_PROVIDERS.filter((p) => p.id === 'panoramax-street-photos')
          .map((p) => ({
            id: `panorama-${p.id}`, label: p.label, bucket: 'catalog' as MediaBucket,
            statusLabel: `${p.truth} · dated panorama — not live`,
            detail: `${p.region} · ${p.attribution}. ${p.termsNote}`, link: null,
          })),
      ],
    };
  }
};
const picsCategories: MediaCategory[] = MEDIA_KINDS.map((kind) => {
  const { note, source, items } = picsItems(kind);
  return category('pics', 'media-library', `pics-${kind.toLowerCase().replace(/_/g, '-')}`,
    MEDIA_KIND_LABELS[kind], note, source, items);
});

export const CAMERAS_PICS_LIVEFEEDS_CATEGORIES: MediaCategory[] = [
  ...liveCategories, ...videoCategories, ...picsCategories,
];
export const categoriesForTab = (tab: MediaTabId): MediaCategory[] =>
  CAMERAS_PICS_LIVEFEEDS_CATEGORIES.filter((c) => c.tab === tab);

/* Existing surfaces stay the homes for playing/fetching; this
 * section links to them by id for the integrator to route, and
 * never re-renders their players or fetchers. */
export const CAMERAS_PICS_LIVEFEEDS_LINKED_SURFACES = [
  { id: 'live-feeds-panel', label: 'Live Feeds panel (keyless fetch)', home: 'src/LiveFeedsPanel.tsx' },
  { id: 'town-cameras', label: 'Town Cameras (country → town → cameras)', home: 'src/worlds/TownCamerasPanel.tsx' },
  { id: 'world-camera-registry', label: 'World Camera Registry (Settings)', home: 'src/components/settings/WorldCameraRegistryPanel.tsx' },
  { id: 'world-feeds', label: 'World Feeds (place providers)', home: 'src/worlds/WorldFeedsPanel.tsx' },
  { id: 'landmark-windows', label: 'Landmark windows (photos + live selector)', home: 'src/LandmarkWindows.tsx' },
  { id: 'live-video-player', label: 'Live video player (HLS / official embeds)', home: 'src/components/LiveVideoPlayer.tsx' },
  { id: 'live-video-settings', label: 'Live Video (Settings)', home: 'src/components/settings/LiveVideoPanel.tsx' },
  { id: 'social-live-feeds', label: 'Social Live Feeds (Settings)', home: 'src/components/settings/SocialLiveFeedsPanel.tsx' },
  { id: 'world-globe-cameras', label: 'World Globe cameras + streams', home: 'src/worlds/WorldGlobe.tsx' },
] as const;

export function camerasPicsLiveFeedsCounts() {
  const perTab = Object.fromEntries(MEDIA_TABS.map((t) => {
    const cats = categoriesForTab(t.id);
    const items = cats.flatMap((c) => c.items);
    return [t.id, { categories: cats.length, ...countItems(items) }];
  })) as Record<MediaTabId, { categories: number } & MediaCounts>;
  return {
    perTab,
    /* Per-tab listing counts: the same home row can appear under
     * more than one tab (a webcam still is a live feed and a pic),
     * so tab totals are listings, not unique sources. */
    cameraSubjectCategories: CAMERA_CATEGORIES.length,
    cameraSourcesListed: liveCategories
      .filter((c) => c.group === 'camera-subject')
      .flatMap((c) => c.items).filter((i) => !i.id.startsWith('gap-')).length,
    keylessFeedsListed: KEYLESS_FEEDS.length,
    placeStreamsListed: LIVE_STREAMS.length,
    realPhotosListed: REAL_PHOTO_PACK.length,
    mediaKinds: MEDIA_KINDS.length,
    coverage179: { ...WORLD_TRAFFIC_COVERAGE_179 },
    linkedSurfaces: CAMERAS_PICS_LIVEFEEDS_LINKED_SURFACES.length,
  };
}

export function camerasPicsLiveFeedsProblems(): string[] {
  const p: string[] = [];
  if (MEDIA_TABS.map((t) => t.id).join(',') !== 'live-feeds,videos,pics')
    p.push('tabs must be Live Feeds | Videos | Pics');
  const subject = liveCategories.filter((c) => c.group === 'camera-subject');
  if (subject.length !== 12) p.push(`camera subject categories ${subject.length} != 12`);
  if (picsCategories.length !== MEDIA_KINDS.length)
    p.push(`pics categories ${picsCategories.length} != media kinds ${MEDIA_KINDS.length}`);
  const subjectItems = subject.flatMap((c) => c.items).filter((i) => !i.id.startsWith('gap-'));
  if (subjectItems.length !== WORLD_CAMERA_REGISTRY.length)
    p.push(`camera sources listed ${subjectItems.length} != registry ${WORLD_CAMERA_REGISTRY.length}`);
  if (new Set(subjectItems.map((i) => i.id)).size !== subjectItems.length)
    p.push('camera source listed more than once under subject categories');
  for (const c of CAMERA_CATEGORIES.filter((x) => x.coverage === 'UNKNOWN_GAP')) {
    const cat = subject.find((x) => x.id === `live-subject-${c.id}`);
    if (!cat || cat.counts.gap < 1) p.push(`${c.id} UNKNOWN_GAP category has no gap row`);
  }
  const counts = camerasPicsLiveFeedsCounts();
  if (counts.keylessFeedsListed !== KEYLESS_FEEDS.length) p.push('keyless feed count drift');
  const streamItems = videoCategories.filter((c) => c.group === 'place-streams')
    .flatMap((c) => c.items);
  if (streamItems.length !== LIVE_STREAMS.length)
    p.push(`place streams listed ${streamItems.length} != catalog ${LIVE_STREAMS.length}`);
  const landmark = picsCategories.find((c) => c.id === 'pics-landmark');
  if (!landmark || landmark.counts.wired !== REAL_PHOTO_PACK.length
    || landmark.counts.gap !== WORLD_LANDMARK_GAPS.length)
    p.push('landmark pics counts do not match photo pack + gaps');
  for (const tab of MEDIA_TABS) {
    const cats = categoriesForTab(tab.id);
    if (!cats.length) p.push(`${tab.id} has no categories`);
    if (new Set(cats.map((c) => c.id)).size !== cats.length)
      p.push(`${tab.id} duplicate category id`);
    const ids = cats.flatMap((c) => c.items.map((i) => i.id));
    if (new Set(ids).size !== ids.length) p.push(`${tab.id} duplicate item id`);
    for (const c of cats) {
      const recomputed = countItems(c.items);
      if (JSON.stringify(recomputed) !== JSON.stringify(c.counts))
        p.push(`${c.id} counts do not match items`);
      if (c.counts.wired + c.counts.catalog + c.counts.faded + c.counts.gap !== c.counts.total)
        p.push(`${c.id} bucket counts do not sum`);
      if (!c.note.trim() || !c.source.trim()) p.push(`${c.id} missing note/source citation`);
      if (!c.items.length && !/UNKNOWN/.test(c.note))
        p.push(`${c.id} empty without UNKNOWN note`);
      for (const i of c.items) {
        if (!i.label.trim() || !i.statusLabel.trim() || !i.detail.trim())
          p.push(`${c.id}/${i.id} missing label/status/detail`);
        if (/LIVE VIDEO — playing/.test(i.statusLabel))
          p.push(`${c.id}/${i.id} claims playing live video from a catalog list`);
        if (/STILL/.test(i.statusLabel) && /^LIVE/.test(i.statusLabel))
          p.push(`${c.id}/${i.id} still labelled LIVE`);
        if (i.link && !/^https:\/\//.test(i.link))
          p.push(`${c.id}/${i.id} link is not https`);
      }
    }
  }
  const cov = WORLD_TRAFFIC_COVERAGE_179;
  if (cov.wired + cov.catalog + cov.faded + cov.gap !== cov.total)
    p.push('179 coverage parts do not sum');
  if (cov.wholeWorldDone) p.push('whole-world claimed done with gap countries owed');
  const surfaceIds = CAMERAS_PICS_LIVEFEEDS_LINKED_SURFACES.map((s) => s.id);
  if (new Set(surfaceIds).size !== surfaceIds.length) p.push('duplicate linked surface id');
  return p;
}

export const CAMERAS_PICS_LIVEFEEDS_RULES = [
  'ONE SECTION, BOTH PLACES: Settings and Bot Operations render this same registry through the same panel; variant changes the label only.',
  'STILL PHOTO IS NEVER LIVE VIDEO: fresh stills are NEAR-LIVE/dated with timestamp; LIVE only while a real stream is measured playing or a feed just answered.',
  'CATALOG = UNMEASURED: listed streams/feeds prove nothing about this minute until the player or fetch shows.',
  'FADED = INERT: blocked/key/approval/not-connected rows explain what turns them on; they do not fetch, play, or analyse.',
  'GAP AND UNKNOWN STAY NAMED: whole-world traffic cameras are 12 wired + 28 catalog + 10 faded + 129 gap of 179 — NOT done; UNKNOWN is never zero.',
  'EXISTING SURFACES LINKED, NOT DUPLICATED: playing/fetching stays in LiveFeedsPanel, Town Cameras, World Globe, Landmark windows and the live-video player.',
] as const;
