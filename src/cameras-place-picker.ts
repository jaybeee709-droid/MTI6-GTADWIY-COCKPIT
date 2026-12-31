/* Cameras place picker (owner, Dec 30 2026): "Video/pics/live
 * cameras divided into different countries, select country states
 * pull up, choose state cities/towns pop up, fix that right."
 *
 * One picker for Videos | Pics | Live Cameras:
 *   Country -> State/Province -> City/Town -> that town's items,
 * categorized, with wired/catalog/faded/gap counts at every level.
 *
 * Repo-first derivation, nothing invented here:
 * - Places: src/town-cameras.ts buildTowns()/countriesOf() over the
 *   vendored geo spine (src/world-data.ts getWorldGeo) + catalog
 *   stream towns + exchange towns. Counts are derived at runtime
 *   from those rows, never hardcoded as a completeness claim.
 * - Country camera coverage: src/research2928-worldcams.ts
 *   WORLD_CAM_ROWS (179 = 177 spine + Hong Kong + Singapore) and
 *   src/world-camera-engine.ts WORLD_TRAFFIC_COVERAGE_179
 *   (12 wired + 28 catalog + 10 faded + 129 gap, whole-world NOT done).
 *   A country known only at coverage level keeps a named
 *   NO_DATA state/town gap — no state or town is fabricated.
 * - Town items: catalog streams (streamsForTown, UNMEASURED),
 *   FISH_CAMS, camera sources covering the town
 *   (sourcesCovering + src/world-camera-registry.ts states),
 *   credited REAL_PHOTO_PACK photos near the town, and per-town
 *   source routes from src/town-media.ts (routes are NOT results:
 *   a keyless route is wired-but-unfetched, and a town with no
 *   catalogued item for the media stays NO_DATA even though
 *   routes exist). Country-level sources are shown at town level
 *   only as scope:'country' rows labelled not town-assigned, and
 *   never enter town/state/country item counts (no double count).
 * - Media registry: src/cameras-pics-livefeeds.ts categories are
 *   the shared Cameras/Pics/Live Feeds registry; this picker maps
 *   Videos->videos, Pics->pics, Live Cameras->live-feeds there.
 * - Place completeness: src/place-completeness.ts spine/gaps
 *   (non-US admin-1 absent, town totals UNKNOWN) name the gaps
 *   this picker surfaces instead of filling.
 * A still photo is NEVER live video. Catalog = UNMEASURED.
 * Faded = inert, explains what turns it on. UNKNOWN/NO_DATA is
 * never zero coverage and never an invented place or item.
 * Pure module: fetches nothing. Execution DISABLED. */
import {
  buildTowns, canonCountry, countriesOf, distKm, FISH_CAMS,
  parsePlace, slug, sourcesCovering, streamsForTown, type TownPlace,
} from './town-cameras';
import type { WorldGeoData } from './world-data';
import { WORLD_CAM_ROWS, type WorldCamRow } from './research2928-worldcams';
import { WORLD_TRAFFIC_COVERAGE_179 } from './world-camera-engine';
import { WORLD_CAMERA_REGISTRY, type WorldCameraSource } from './world-camera-registry';
import { cameraSubjectOf, type MediaTabId } from './cameras-pics-livefeeds';
import { REAL_PHOTO_PACK } from './real-photo-pack';
import { townMedia } from './town-media';
import { PLACE_SPINE, placeNamedGaps } from './place-completeness';

export const CAMERAS_PLACE_PICKER_CAN_EXECUTE = false as const;
export const CAMERAS_PLACE_PICKER_TITLE = 'Videos / Pics / Live Cameras by Place' as const;

/* Owner order: Videos | Pics | Live Cameras. */
export type PickerMedia = 'videos' | 'pics' | 'live-cameras';
export const PICKER_MEDIA_TABS: { id: PickerMedia; label: string; registryTab: MediaTabId }[] = [
  { id: 'videos', label: 'Videos', registryTab: 'videos' },
  { id: 'pics', label: 'Pics', registryTab: 'pics' },
  { id: 'live-cameras', label: 'Live Cameras', registryTab: 'live-feeds' },
];
export const registryTabFor = (media: PickerMedia): MediaTabId =>
  PICKER_MEDIA_TABS.find((t) => t.id === media)?.registryTab ?? 'live-feeds';

/* wired = a consumer/route leg exists in repo today (still not
 * "live" until measured); catalog = listed, view at source or
 * UNMEASURED; faded = key/agreement/not-connected, inert;
 * gap = named NO_DATA/UNKNOWN missing coverage. */
export type PickerBucket = 'wired' | 'catalog' | 'faded' | 'gap';
export interface PickerCounts {
  wired: number; catalog: number; faded: number; gap: number; total: number;
}
export const emptyCounts = (): PickerCounts =>
  ({ wired: 0, catalog: 0, faded: 0, gap: 0, total: 0 });
export const addCounts = (a: PickerCounts, b: PickerCounts): PickerCounts => ({
  wired: a.wired + b.wired, catalog: a.catalog + b.catalog,
  faded: a.faded + b.faded, gap: a.gap + b.gap, total: a.total + b.total,
});
export const countPickerItems = (items: PickerItem[]): PickerCounts => ({
  wired: items.filter((i) => i.bucket === 'wired').length,
  catalog: items.filter((i) => i.bucket === 'catalog').length,
  faded: items.filter((i) => i.bucket === 'faded').length,
  gap: items.filter((i) => i.bucket === 'gap').length,
  total: items.length,
});

export interface PickerItem {
  id: string; media: PickerMedia; category: string;
  /* town = catalogued/covering this town (enters counts);
   * country = country-level source shown for context, NOT
   * town-assigned and excluded from item counts;
   * route = per-town source route, not a fetched result. */
  scope: 'town' | 'country' | 'route';
  label: string; bucket: PickerBucket;
  statusLabel: string; detail: string;
  link: string | null; source: string;
}
export interface PickerCategory {
  id: string; label: string; scope: PickerItem['scope'];
  items: PickerItem[]; counts: PickerCounts;
}

export interface TownNode {
  id: string; town: TownPlace;
  countsByMedia: Record<PickerMedia, PickerCounts>;
  /* Catalogued town-scope items per media (routes excluded):
   * 0 here = the town is NO_DATA for that media, honestly. */
  cataloguedByMedia: Record<PickerMedia, number>;
}
export interface StateNode {
  id: string; name: string; country: string;
  /* true only for the named NO_DATA gap node used where the repo
   * has no state/province layer for the country (place-
   * completeness: non-US admin-1 absent). It is a gap label,
   * never a fabricated province. */
  isNoDataGap: boolean;
  towns: TownNode[];
  countsByMedia: Record<PickerMedia, PickerCounts>;
  noDataTownsByMedia: Record<PickerMedia, number>;
}
export interface CountryNode {
  id: string; name: string;
  coverageBucket: PickerBucket;
  coverage: WorldCamRow | null;
  coverageNote: string;
  states: StateNode[];
  townCount: number;
  countsByMedia: Record<PickerMedia, PickerCounts>;
  noDataTownsByMedia: Record<PickerMedia, number>;
}
export interface CamerasPlacePickerModel {
  countries: CountryNode[];
  towns: TownPlace[];
  counts: {
    countries: number; states: number; noDataStates: number;
    towns: number; countriesWithTowns: number;
    countriesNoDataTowns: number;
    coverageByBucket: PickerCounts;
    coverage179: typeof WORLD_TRAFFIC_COVERAGE_179;
    spine: typeof PLACE_SPINE;
  };
  namedGaps: string[];
}

const coverageBucketOf = (row: WorldCamRow | null): PickerBucket =>
  !row ? 'gap'
    : row.cls === 'WIRED_KEYLESS' ? 'wired'
      : row.cls === 'CATALOG_OFFICIAL_LINK' ? 'catalog'
        : row.cls === 'KEYED_OR_AGREEMENT_FADED' ? 'faded' : 'gap';

const cameraBucketOf = (s: WorldCameraSource): PickerBucket =>
  s.state === 'WIRED_MAP' || s.state === 'WIRED_GATEWAY'
    || s.state === 'RECORDED_LIVE_DATED' || s.state === 'CONNECTION_TESTED_DATED' ? 'wired'
    : s.state === 'CANDIDATE_FREE' || s.state === 'LINK_OUT' ? 'catalog' : 'faded';

/* Registry country fields look like "USA — California" /
 * "UK — London" / "Finland" / "Worldwide ...": the base before
 * the dash is the country; worldwide/orbit rows belong to no
 * country and are never assigned to a town. */
export const registryCountryOf = (s: WorldCameraSource): string | null => {
  const base = s.country.split('—')[0].trim();
  if (/^(worldwide|orbit|europe ski)/i.test(base)) return null;
  return canonCountry(base === 'UK' ? 'United Kingdom' : base);
};

const gapItem = (media: PickerMedia, town: TownPlace, what: string): PickerItem => ({
  id: `gap-${media}-${town.id}`, media, category: 'Catalogued in this town',
  scope: 'town', label: `${town.town} ${what} — NO_DATA`, bucket: 'gap',
  statusLabel: 'NO_DATA — nothing catalogued for this town yet',
  detail: `No ${what} row in repo is assigned to ${town.town}, ${town.country}. `
    + 'Empty here is NO_DATA, never zero in the real world and never an invented item. '
    + 'Source routes below may deepen this town when fetched.',
  link: null, source: 'src/town-cameras.ts (unknown town = NO_DATA, never invented)',
});

const routeItems = (media: PickerMedia, town: TownPlace): PickerItem[] => {
  const wanted = media === 'pics' ? 'PHOTOS' : 'VIDEOS';
  return townMedia({
    name: town.town, admin1: town.state, country: town.country,
    lat: town.lat, lon: town.lon,
  } as Parameters<typeof townMedia>[0])
    .filter((r) => r.category === wanted)
    .map((r) => ({
      id: `route-${media}-${r.id}-${town.id}`, media,
      category: media === 'pics' ? 'Photo source routes for this town' : 'Video source routes for this town',
      scope: 'route' as const, label: r.label,
      bucket: (r.truth === 'KEYLESS' ? 'wired'
        : r.truth === 'LINK_OUT' ? 'catalog' : 'faded') as PickerBucket,
      statusLabel: r.truth === 'KEYLESS'
        ? 'WIRED route — UNMEASURED until fetched; a route is not a result'
        : r.truth === 'LINK_OUT' ? 'CATALOG link-out — view at source'
          : 'FADED — free key is an owner tap; inert until then',
      detail: `${r.attribution} · source route for ${town.town}; may return NO_DATA for this town.`,
      link: r.truth === 'KEY_REQUIRED' ? null : r.url,
      source: 'src/town-media.ts townMedia (links out, no scraping/rehosting)',
    }));
};

const coveringSources = (town: TownPlace): WorldCameraSource[] => {
  const ids = new Set<string>(sourcesCovering(town).map((s) => s.id));
  return WORLD_CAMERA_REGISTRY.filter((s) => ids.has(s.id));
};
const sourceItem = (
  media: PickerMedia, s: WorldCameraSource, scope: 'town' | 'country',
): PickerItem => ({
  id: `${scope}-${media}-${s.id}`, media,
  category: scope === 'town'
    ? `Camera sources covering this town — ${cameraSubjectOf(s)}`
    : `Country sources — ${cameraSubjectOf(s)} (not town-assigned)`,
  scope, label: s.label, bucket: cameraBucketOf(s),
  statusLabel: s.media === 'STILL'
    ? `${s.state} · STILL — NEAR-LIVE at best, not live video`
    : s.media === 'LIVE_VIDEO'
      ? `${s.state} · LIVE_VIDEO catalog — UNMEASURED until playing`
      : `${s.state} · ${s.media}`,
  detail: `${s.country} · ${s.consumer} · ${s.attribution} · ${s.licence} · refresh: ${s.refresh}. ${s.note}`,
  link: cameraBucketOf(s) === 'faded' ? null : s.docsUrl,
  source: 'src/world-camera-registry.ts WORLD_CAMERA_REGISTRY',
});

/** Every categorized item for one town + media. Pure derivation. */
export function itemsForTown(town: TownPlace, media: PickerMedia): PickerItem[] {
  const items: PickerItem[] = [];
  if (media === 'videos' || media === 'live-cameras') {
    for (const s of streamsForTown(town)) items.push({
      id: `stream-${media}-${s.id}`, media,
      category: media === 'videos' ? 'Place live streams' : 'Place live cameras (streams)',
      scope: 'town', label: s.title, bucket: 'catalog',
      statusLabel: 'CATALOG · UNMEASURED until player shows',
      detail: `${s.place} · ${s.channel} · official embed, click-to-load in Town Cameras / World Globe`,
      link: `https://www.youtube.com/watch?v=${s.videoId}`,
      source: 'src/worlds/WorldGlobe-streams-data.ts LIVE_STREAMS via src/town-cameras.ts streamsForTown',
    });
  }
  if (media === 'videos') {
    for (const f of FISH_CAMS) {
      if (parsePlace(f.place).town !== town.town) continue;
      items.push({
        id: `fish-${f.id}-${town.id}`, media, category: 'Aquarium / fish cams',
        scope: 'town', label: f.label, bucket: 'catalog',
        statusLabel: 'LINK_OUT — view at source, UNMEASURED here',
        detail: f.place, link: f.url, source: 'src/town-cameras.ts FISH_CAMS',
      });
    }
  }
  if (media === 'pics') {
    for (const p of REAL_PHOTO_PACK) {
      const near = p.lat != null && p.lng != null
        && distKm(town, { lat: p.lat, lon: p.lng }) <= 40;
      if (!near && !p.area.toLowerCase().includes(town.town.toLowerCase())) continue;
      items.push({
        id: `photo-${p.id}-${town.id}`, media, category: 'Landmark real photos',
        scope: 'town', label: p.title, bucket: 'wired',
        statusLabel: 'REAL PHOTO credited — dated, not live',
        detail: `${p.area} · ${p.attribution} · ${p.license}${p.note ? ` · ${p.note}` : ''}`,
        link: p.sourceUrl, source: 'src/real-photo-pack.ts REAL_PHOTO_PACK',
      });
    }
    for (const s of coveringSources(town)) {
      if (s.media !== 'STILL' && s.media !== 'STILL_OR_VIDEO_LINK') continue;
      items.push({ ...sourceItem(media, s, 'town'), category: 'Webcam still pics covering this town' });
    }
  }
  if (media === 'live-cameras') {
    for (const s of coveringSources(town)) items.push(sourceItem(media, s, 'town'));
    const row = WORLD_CAM_ROWS.find((r) => canonCountry(r.country) === town.country) ?? null;
    const bucket = coverageBucketOf(row);
    items.push({
      id: `coverage-${slug(town.country)}`, media,
      category: 'Country traffic-camera coverage (not town-assigned)',
      scope: 'country',
      label: row ? `${town.country} coverage — ${row.provider}` : `${town.country} coverage — NO_DATA`,
      bucket,
      statusLabel: row ? `${row.cls} · ${row.label}` : 'NO_DATA_GAP — no coverage row for this country',
      detail: row
        ? `${row.note} Licence: ${row.licence}. Country-level only: this row does not prove a camera in ${town.town}.`
        : `No verified public camera source is catalogued for ${town.country}; owed, never invented.`,
      link: row && row.url !== 'UNKNOWN' && bucket !== 'faded' && bucket !== 'gap' ? row.url : null,
      source: 'src/research2928-worldcams.ts WORLD_CAM_ROWS (179-country coverage)',
    });
    const coveringIds = new Set(coveringSources(town).map((s) => s.id));
    for (const s of WORLD_CAMERA_REGISTRY) {
      if (registryCountryOf(s) !== town.country || coveringIds.has(s.id)) continue;
      items.push(sourceItem(media, s, 'country'));
    }
  }
  if (media !== 'live-cameras') items.push(...routeItems(media, town));
  const catalogued = items.filter((i) => i.scope === 'town').length;
  if (catalogued === 0) {
    items.unshift(gapItem(media, town,
      media === 'videos' ? 'videos' : media === 'pics' ? 'pics' : 'live cameras'));
  }
  return items;
}

export const categoriesForTown = (town: TownPlace, media: PickerMedia): PickerCategory[] => {
  const byLabel = new Map<string, PickerItem[]>();
  for (const item of itemsForTown(town, media)) {
    byLabel.set(item.category, [...(byLabel.get(item.category) ?? []), item]);
  }
  return [...byLabel.entries()].map(([label, items]) => ({
    id: `${media}-${slug(label)}`, label, scope: items[0].scope,
    items, counts: countPickerItems(items),
  }));
};

const MEDIA_IDS: PickerMedia[] = ['videos', 'pics', 'live-cameras'];
const sumByMedia = (nodes: { countsByMedia: Record<PickerMedia, PickerCounts> }[]) =>
  Object.fromEntries(MEDIA_IDS.map((m) => [
    m, nodes.reduce((acc, n) => addCounts(acc, n.countsByMedia[m]), emptyCounts()),
  ])) as Record<PickerMedia, PickerCounts>;
const noDataByMedia = (towns: TownNode[]) =>
  Object.fromEntries(MEDIA_IDS.map((m) => [
    m, towns.filter((t) => t.cataloguedByMedia[m] === 0).length,
  ])) as Record<PickerMedia, number>;

const townNodeOf = (town: TownPlace): TownNode => {
  const countsByMedia = {} as Record<PickerMedia, PickerCounts>;
  const cataloguedByMedia = {} as Record<PickerMedia, number>;
  for (const media of MEDIA_IDS) {
    const items = itemsForTown(town, media);
    /* Counts = town-scope catalogued/gap rows + source routes.
     * Country-scope context rows are excluded so a country source
     * is never counted once per town. */
    countsByMedia[media] = countPickerItems(items.filter((i) => i.scope !== 'country'));
    cataloguedByMedia[media] = items.filter(
      (i) => i.scope === 'town' && i.bucket !== 'gap').length;
  }
  return { id: town.id, town, countsByMedia, cataloguedByMedia };
};

export const NO_DATA_STATE_LABEL = 'State / Province — NO_DATA (not catalogued)' as const;

/** Build Country -> State/Province -> City/Town. Pass the geo
 * spine (panel: getWorldGeo()) for the full town catalog, or
 * inject towns for tests. Countries = geo/town countries union
 * the 179 coverage rows, so a coverage-only country still pulls
 * up with a named NO_DATA state/town gap. */
export function buildCamerasPlacePicker(
  geo: WorldGeoData | null = null,
  injectedTowns?: TownPlace[],
): CamerasPlacePickerModel {
  const towns = injectedTowns ?? buildTowns(geo);
  const coverageByCountry = new Map<string, WorldCamRow>();
  for (const row of WORLD_CAM_ROWS) coverageByCountry.set(canonCountry(row.country), row);
  const countryNames = new Set<string>([
    ...countriesOf(geo, towns).map((c) => c.name),
    ...coverageByCountry.keys(),
  ]);
  const geoStates = geo ? geo.states.map((s) => s.n) : [];

  const countries: CountryNode[] = [...countryNames].sort((a, b) => a.localeCompare(b))
    .map((name) => {
      const coverage = coverageByCountry.get(name) ?? null;
      const countryTowns = towns.filter((t) => t.country === name);
      const stateNames = new Set<string>([
        ...countryTowns.map((t) => t.state).filter(Boolean),
        ...(name === 'USA' ? geoStates : []),
      ]);
      const states: StateNode[] = [...stateNames].sort((a, b) => a.localeCompare(b))
        .map((stateName) => {
          const nodes = countryTowns.filter((t) => t.state === stateName).map(townNodeOf);
          return {
            id: `${slug(name)}:${slug(stateName)}`, name: stateName, country: name,
            isNoDataGap: false, towns: nodes,
            countsByMedia: sumByMedia(nodes), noDataTownsByMedia: noDataByMedia(nodes),
          };
        });
      const stateless = countryTowns.filter((t) => !t.state).map(townNodeOf);
      if (stateless.length || states.length === 0) {
        states.push({
          id: `${slug(name)}:no-data-state`, name: NO_DATA_STATE_LABEL, country: name,
          isNoDataGap: true, towns: stateless,
          countsByMedia: sumByMedia(stateless),
          noDataTownsByMedia: noDataByMedia(stateless),
        });
      }
      const allTownNodes = states.flatMap((s) => s.towns);
      return {
        id: slug(name), name,
        coverageBucket: coverageBucketOf(coverage), coverage,
        coverageNote: coverage
          ? `${coverage.cls} · ${coverage.provider} · ${coverage.note}`
          : `NO_DATA_GAP — ${name} has place rows but no verified public camera coverage row; owed, never invented.`,
        states, townCount: countryTowns.length,
        countsByMedia: sumByMedia(states),
        noDataTownsByMedia: noDataByMedia(allTownNodes),
      };
    });

  const coverageByBucket = emptyCounts();
  for (const c of countries) {
    coverageByBucket[c.coverageBucket]++;
    coverageByBucket.total++;
  }
  return {
    countries, towns,
    counts: {
      countries: countries.length,
      states: countries.reduce((n, c) => n + c.states.length, 0),
      noDataStates: countries.reduce(
        (n, c) => n + c.states.filter((s) => s.isNoDataGap).length, 0),
      towns: towns.length,
      countriesWithTowns: countries.filter((c) => c.townCount > 0).length,
      countriesNoDataTowns: countries.filter((c) => c.townCount === 0).length,
      coverageByBucket,
      coverage179: WORLD_TRAFFIC_COVERAGE_179,
      spine: PLACE_SPINE,
    },
    namedGaps: [
      ...placeNamedGaps(),
      'state/province layer exists only for USA in the spine; every other country shows the named NO_DATA state gap above its towns',
      'countries with coverage but no catalogued town show NO_DATA towns; no town is invented to fill a country',
    ],
  };
}

/* ---- search + navigation (pure; panel owns the state) ---- */
const norm = (s: string) => s.trim().toLowerCase();
export interface PickerSearchResult {
  countries: CountryNode[]; states: StateNode[]; towns: TownNode[];
}
export function searchPlaces(model: CamerasPlacePickerModel, query: string): PickerSearchResult {
  const q = norm(query);
  if (!q) return { countries: [], states: [], towns: [] };
  const countries = model.countries.filter((c) => norm(c.name).includes(q)).slice(0, 40);
  const states = model.countries.flatMap((c) => c.states)
    .filter((s) => !s.isNoDataGap && norm(`${s.name} ${s.country}`).includes(q)).slice(0, 40);
  const towns = model.countries.flatMap((c) => c.states.flatMap((s) => s.towns))
    .filter((t) => norm(`${t.town.town} ${t.town.state} ${t.town.country}`).includes(q))
    .slice(0, 40);
  return { countries, states, towns };
}

export interface PickerSelection {
  countryId: string | null; stateId: string | null; townId: string | null;
}
export const EMPTY_SELECTION: PickerSelection =
  { countryId: null, stateId: null, townId: null };
export function pickerBreadcrumb(
  model: CamerasPlacePickerModel, sel: PickerSelection,
): { level: 'country' | 'state' | 'town'; id: string; label: string }[] {
  const country = model.countries.find((c) => c.id === sel.countryId);
  if (!country) return [];
  const crumbs: { level: 'country' | 'state' | 'town'; id: string; label: string }[] =
    [{ level: 'country', id: country.id, label: country.name }];
  const state = country.states.find((s) => s.id === sel.stateId);
  if (!state) return crumbs;
  crumbs.push({ level: 'state', id: state.id, label: state.name });
  const town = state.towns.find((t) => t.id === sel.townId);
  if (town) crumbs.push({ level: 'town', id: town.id, label: town.town.town });
  return crumbs;
}
/** Back one level: town -> its towns list, state -> its states
 * list, country -> all countries. */
export const pickerBack = (sel: PickerSelection): PickerSelection =>
  sel.townId ? { ...sel, townId: null }
    : sel.stateId ? { ...sel, stateId: null }
      : EMPTY_SELECTION;

/* ---- workforce helpers: gap work, prepare-only ---- */
export interface PickerWorkforceTask {
  id: string; lane: 'cameras-place-picker';
  kind: 'COVERAGE_GAP_COUNTRY' | 'FADED_COUNTRY_TAP_QUEUE'
    | 'NO_DATA_STATE_LAYER' | 'NO_DATA_TOWNS_COUNTRY';
  place: string; action: string;
  prepareOnly: true; ownerApproval: true; canExecute: false;
}
export function pickerWorkforcePlan(model: CamerasPlacePickerModel) {
  const tasks: PickerWorkforceTask[] = [];
  const push = (kind: PickerWorkforceTask['kind'], place: string, action: string) =>
    tasks.push({
      id: `picker-${kind.toLowerCase()}-${slug(place)}`, lane: 'cameras-place-picker',
      kind, place, action, prepareOnly: true, ownerApproval: true, canExecute: false,
    });
  for (const c of model.countries) {
    if (c.coverageBucket === 'gap') push('COVERAGE_GAP_COUNTRY', c.name,
      'Find a verified public camera source (national DOT/511/highway authority) or confirm none public; catalog only with licence + attribution, never scrape.');
    if (c.coverageBucket === 'faded') push('FADED_COUNTRY_TAP_QUEUE', c.name,
      'Prepare the free key/account/agreement step for one owner tap; stays faded inert until he taps and a dated test passes.');
    if (c.states.some((s) => s.isNoDataGap)) push('NO_DATA_STATE_LAYER', c.name,
      'Join a lawful admin-1 (state/province) source for this country; until then towns stay under the named NO_DATA state gap.');
    if (c.townCount === 0) push('NO_DATA_TOWNS_COUNTRY', c.name,
      'Catalog real cities/towns from a named place source; never invent a town to fill the country.');
  }
  const countsByKind = Object.fromEntries(
    [...new Set(tasks.map((t) => t.kind))].map((k) => [
      k, tasks.filter((t) => t.kind === k).length,
    ])) as Record<PickerWorkforceTask['kind'], number>;
  return { tasks, countsByKind, total: tasks.length, canExecute: false as const };
}

/* ---- validation ---- */
export function camerasPlacePickerProblems(
  model: CamerasPlacePickerModel = buildCamerasPlacePicker(null),
): string[] {
  const p: string[] = [];
  if (PICKER_MEDIA_TABS.map((t) => t.label).join('|') !== 'Videos|Pics|Live Cameras')
    p.push('media tabs must be Videos | Pics | Live Cameras in owner order');
  const cov = WORLD_TRAFFIC_COVERAGE_179;
  if (cov.wired + cov.catalog + cov.faded + cov.gap !== cov.total || cov.total !== 179)
    p.push('179 coverage parts do not sum');
  if (cov.wholeWorldDone) p.push('whole-world claimed done with gap countries owed');
  if (PLACE_SPINE.countries + PLACE_SPINE.supplemental.length !== 179)
    p.push('place spine + supplemental does not reach 179 coverage universe');
  const countryIds = model.countries.map((c) => c.id);
  if (new Set(countryIds).size !== countryIds.length) p.push('duplicate country id');
  const seenTowns = new Set<string>();
  for (const c of model.countries) {
    if (!c.states.length) p.push(`${c.name} has no state level (NO_DATA gap state owed)`);
    if (c.townCount === 0 && !c.states.some((s) => s.isNoDataGap && s.towns.length === 0))
      p.push(`${c.name} coverage-only country lacks named NO_DATA state/town gap`);
    for (const media of MEDIA_IDS) {
      const summed = sumByMedia(c.states)[media];
      if (JSON.stringify(summed) !== JSON.stringify(c.countsByMedia[media]))
        p.push(`${c.name}/${media} country counts do not sum from states`);
      const counts = c.countsByMedia[media];
      if (counts.wired + counts.catalog + counts.faded + counts.gap !== counts.total)
        p.push(`${c.name}/${media} bucket counts do not sum`);
    }
    for (const s of c.states) {
      if (s.isNoDataGap && s.name !== NO_DATA_STATE_LABEL)
        p.push(`${c.name} gap state is not labelled NO_DATA (fabricated province risk)`);
      if (s.country !== c.name) p.push(`${s.id} state country mismatch`);
      for (const t of s.towns) {
        if (seenTowns.has(t.id)) p.push(`town ${t.id} appears under two states`);
        seenTowns.add(t.id);
        if (t.town.country !== c.name) p.push(`${t.id} town country mismatch`);
        if (!s.isNoDataGap && t.town.state !== s.name)
          p.push(`${t.id} town state mismatch`);
        for (const media of MEDIA_IDS) {
          const items = itemsForTown(t.town, media);
          const counted = countPickerItems(items.filter((i) => i.scope !== 'country'));
          if (JSON.stringify(counted) !== JSON.stringify(t.countsByMedia[media]))
            p.push(`${t.id}/${media} town counts do not match items`);
          if (t.cataloguedByMedia[media] === 0
            && !items.some((i) => i.bucket === 'gap' && /NO_DATA/.test(i.statusLabel)))
            p.push(`${t.id}/${media} NO_DATA town has no named gap row`);
          for (const i of items) {
            if (i.link && !/^https:\/\//.test(i.link))
              p.push(`${t.id}/${media}/${i.id} link is not https`);
            if (i.bucket === 'faded' && i.link)
              p.push(`${t.id}/${media}/${i.id} faded row carries a live link (must stay inert)`);
            if (/STILL/.test(i.statusLabel) && /^LIVE/.test(i.statusLabel))
              p.push(`${t.id}/${media}/${i.id} still labelled LIVE`);
            if (/LIVE VIDEO — playing/.test(i.statusLabel))
              p.push(`${t.id}/${media}/${i.id} claims playing live video from a catalog list`);
            if (!i.source.trim()) p.push(`${t.id}/${media}/${i.id} missing source citation`);
          }
        }
      }
    }
  }
  if (seenTowns.size !== model.towns.length)
    p.push(`towns placed ${seenTowns.size} != town catalog ${model.towns.length}`);
  const plan = pickerWorkforcePlan(model);
  if (plan.tasks.some((t) => !t.prepareOnly || !t.ownerApproval || t.canExecute))
    p.push('workforce task is not prepare-only / owner-approval');
  return p;
}

export const CAMERAS_PLACE_PICKER_RULES = [
  'COUNTRY -> STATE/PROVINCE -> CITY/TOWN -> ITEMS: selecting a country pulls up its states, selecting a state pops up its cities/towns, selecting a town shows that town\'s categorized Videos/Pics/Live Cameras.',
  'NO FABRICATED PLACES OR ITEMS: where only country coverage is known, the state/town level is a named NO_DATA gap; a town with nothing catalogued for the media is NO_DATA, never zero and never filled in.',
  'COUNTS AT EVERY LEVEL: wired/catalog/faded/gap item counts roll town -> state -> country; country-scope sources are context only and never counted once per town.',
  'STILL PHOTO IS NEVER LIVE VIDEO; catalog streams are UNMEASURED until the player shows; source routes are not results.',
  'FADED = INERT: key/agreement rows explain the owner tap that turns them on and carry no live link.',
  'WHOLE-WORLD NOT DONE: traffic-camera coverage is 12 wired + 28 catalog + 10 faded + 129 gap of 179 countries.',
] as const;
