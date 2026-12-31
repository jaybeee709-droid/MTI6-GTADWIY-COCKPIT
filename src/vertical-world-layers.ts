/* Vertical world layers (Lane A, owner Dec 30, 2026) — repo-first
 * gap module ONLY. One selectable registry for the world stacked
 * vertically: SKY / GROUND / UNDERGROUND / UNDERWATER, the public
 * cave sources + published show-cave registry, and the Free-Roam /
 * Story swim+dive character model. Pure data + helpers: no React,
 * no fetching, no storage, no CSS, no keys, CAN_EXECUTE=false.
 *
 * Already in (cited, NOT duplicated):
 *  - 17 PCC globe toggle groups (weather/air/rail/water/maritime…):
 *    packages/knowledge-data/src/globe-layers.ts:35. This module
 *    is the VERTICAL axis over that same Earth, not a second copy
 *    of those toggles; layers below name the PCC group they ride.
 *  - 13 globe modes incl. aviation/maritime/gtadwiy:
 *    src/world-engine-modes.ts:65. Bathymetry slots (Cesium ion /
 *    GEBCO, both NO_DATA): src/cesium-yahawah.ts:146-147; GIBS
 *    bathymetry paint: src/freeroam-drone-realism.ts:80.
 *  - Swim/dive existed ONLY as health damage events + effects text
 *    ('dive' -8, 'drown-risk' -30, breath meter): src/freeroam-
 *    health.ts:26-27,38. The state machine below drives those ids;
 *    it does not restate health numbers.
 *  - Characters (STAR+12 Tribes+7 Angels) + walk/run/ride/fly:
 *    src/freeroam-depth.ts:9-23. Swim/dive extends that movement
 *    set in the water; identity stays there.
 *  - OSM/Overpass seam + ODbL licence: src/openstreetmap-seam.ts:60.
 *    MTA subway GTFS-RT keyless NOT_CONNECTED:
 *    src/earth-provider-registry.ts:34.
 *
 * Missing until now: any underground registry (subway/tunnels/
 * caves/mines/public utilities), any underwater registry beyond a
 * bathymetry slot name (reefs/wrecks), cave sources with licence
 * flags, and a swim/dive mode model. That is all this adds.
 *
 * Honesty + safety law:
 *  - Status WIRED = an existing seam renders/queries today (gaps
 *    named); CATALOG = public keyless source recorded, not wired;
 *    FADED_TAP = needs the owner's sign-up/key tap, inert until
 *    then; GAP = no lawful public source recorded yet; AVOID =
 *    do not ingest (restricted/proprietary/sensitive). No status
 *    claims LIVE. FADED_TAP/GAP/AVOID layers are inert: toggling
 *    one returns the tap explanation, never fake data.
 *  - PUBLIC + AUTHORIZED ONLY. Caves: published show caves and
 *    OSM-published entrances only; no sensitive wild-cave precise
 *    locations beyond what is already published, bat hibernacula
 *    and archaeological sites excluded/generalized. Utilities:
 *    public published networks only — precise critical-
 *    infrastructure detail is AVOID, never mapped here.
 *  - Licence flags are per source; UNKNOWN means verify before
 *    any use, never assumed free. UNKNOWN is never zero/fine.
 *  - Swim/dive is a GAME model for fictional Free-Roam/Story
 *    characters. Oxygen/depth numbers are game balance, NOT a
 *    dive computer and NOT real diving guidance.
 */

export const VERTICAL_WORLD_DATE = '2026-12-30';
export const VERTICAL_CAN_EXECUTE = false as const;

/* ---------------- bands: the vertical stack ---------------- */

export type VerticalBandId = 'sky' | 'ground' | 'underground' | 'underwater';

export interface VerticalBand {
  id: VerticalBandId;
  label: string;
  icon: string;
  /** Plain-words vertical extent; a label, not a measurement feed. */
  extent: string;
  /** Sign convention for the character model: +up / -down metres. */
  sign: 'ABOVE_SURFACE' | 'AT_SURFACE' | 'BELOW_SURFACE';
  defaultOn: boolean;
  blurb: string;
}

/** Top to bottom, the order the owner stacks the world. */
export const VERTICAL_BANDS: VerticalBand[] = [
  { id: 'sky', label: 'Sky', icon: '☁️', extent: 'Above the rooftops to orbit edge', sign: 'ABOVE_SURFACE', defaultOn: true, blurb: 'Weather, aircraft, airspace and sky paint over the same Earth.' },
  { id: 'ground', label: 'Ground', icon: '🌍', extent: 'The surface: land, streets, buildings, water surface', sign: 'AT_SURFACE', defaultOn: true, blurb: 'The existing map/globe surface everything else stacks on.' },
  { id: 'underground', label: 'Underground', icon: '🚇', extent: 'Below the surface: subways, tunnels, caves, mines, public utilities', sign: 'BELOW_SURFACE', defaultOn: false, blurb: 'Public published below-ground networks only; sensitive detail never mapped.' },
  { id: 'underwater', label: 'Underwater', icon: '🤿', extent: 'Below the water surface: seabed, reefs, wrecks', sign: 'BELOW_SURFACE', defaultOn: false, blurb: 'Bathymetry, reefs and published wrecks; swim/dive happens here in Free Roam.' },
];

/* ---------------- layer registry ---------------- */

export type VerticalStatus = 'WIRED' | 'CATALOG' | 'FADED_TAP' | 'GAP' | 'AVOID';
export type LicenceFlag = 'OK_ATTRIBUTION' | 'OK_PUBLIC_DOMAIN' | 'CHECK_BEFORE_USE' | 'UNKNOWN' | 'DO_NOT_INGEST';
export type AccessKind = 'KEYLESS' | 'KEYED_OWNER_TAP' | 'LINK_OUT_ONLY' | 'NONE';

export interface VerticalLayer {
  id: string;
  band: VerticalBandId;
  label: string;
  status: VerticalStatus;
  /** Public source name; '—' only for GAP rows with none recorded. */
  source: string;
  access: AccessKind;
  licence: string;
  licenceFlag: LicenceFlag;
  /** PCC globe group this rides (globe-layers.ts), or null = new axis only. */
  pccGroup: string | null;
  /** Existing seam / evidence, file:line where in-repo. */
  seam: string;
  /** Named gaps — NOT_CONNECTED/UNKNOWN, never zero. */
  gaps: string[];
  /** Sensitivity note; public-authorized boundary for this layer. */
  sensitivity: string;
  /** Derived: FADED_TAP/GAP/AVOID are fully inert. */
  inert: boolean;
}

const L = (l: Omit<VerticalLayer, 'inert'>): VerticalLayer => ({
  ...l, inert: l.status === 'FADED_TAP' || l.status === 'GAP' || l.status === 'AVOID',
});

export const VERTICAL_LAYERS: VerticalLayer[] = [
  /* SKY */
  L({ id: 'sky-weather', band: 'sky', label: 'Weather & sky paint', status: 'WIRED', source: 'Open-Meteo / Met Norway (existing)', access: 'KEYLESS', licence: 'CC BY 4.0 (Open-Meteo) / NLOD (Met Norway)', licenceFlag: 'OK_ATTRIBUTION', pccGroup: 'weather', seam: 'packages/knowledge-data/src/globe-layers.ts:37 weather PARTIAL; src/weather-sky-paint.ts', gaps: ['Point queries, not a global raster'], sensitivity: 'Public weather only.' }),
  L({ id: 'sky-aircraft', band: 'sky', label: 'Live aircraft', status: 'WIRED', source: 'adsb.lol (existing query)', access: 'KEYLESS', licence: 'ODbL (adsb.lol community data)', licenceFlag: 'OK_ATTRIBUTION', pccGroup: 'air', seam: 'packages/knowledge-data/src/globe-layers.ts:45 air PARTIAL', gaps: ['Airports/flight routes NOT_CONNECTED'], sensitivity: 'Public ADS-B broadcasts only; no tracking of people.' }),
  L({ id: 'sky-airspace', band: 'sky', label: 'Airspace & flight restrictions', status: 'CATALOG', source: 'FAA / national AIP published airspace', access: 'KEYLESS', licence: 'Varies by country AIP', licenceFlag: 'CHECK_BEFORE_USE', pccGroup: 'air', seam: 'No in-repo seam; catalogued Dec 30', gaps: ['Per-country licence check owed', 'NOT_CONNECTED'], sensitivity: 'Published airspace only; display, never flight guidance.' }),
  L({ id: 'sky-satellites', band: 'sky', label: 'Satellites & orbit objects', status: 'CATALOG', source: 'CelesTrak TLE / Space-Track', access: 'KEYLESS', licence: 'CelesTrak free with attribution; Space-Track account terms', licenceFlag: 'CHECK_BEFORE_USE', pccGroup: null, seam: 'Space mode CATALOG src/world-engine-modes.ts:65', gaps: ['Space-Track leg is owner-tap if chosen', 'NOT_CONNECTED'], sensitivity: 'Published orbital elements only.' }),
  L({ id: 'sky-astronomy', band: 'sky', label: 'Stars, moon & planets', status: 'CATALOG', source: 'Computed ephemeris / public star catalogues', access: 'KEYLESS', licence: 'Catalogue-dependent', licenceFlag: 'CHECK_BEFORE_USE', pccGroup: null, seam: 'No in-repo seam; catalogued Dec 30', gaps: ['Catalogue licence pick owed', 'NOT_CONNECTED'], sensitivity: 'Public astronomy.' }),

  /* GROUND (rides existing surface; named for the stack) */
  L({ id: 'ground-base-map', band: 'ground', label: 'Base map & terrain surface', status: 'WIRED', source: 'Existing base map / OSM', access: 'KEYLESS', licence: 'ODbL 1.0; attribution required', licenceFlag: 'OK_ATTRIBUTION', pccGroup: 'roads', seam: 'src/openstreetmap-seam.ts:60; globe-layers.ts roads LIVE/terrain PARTIAL', gaps: ['Elevation dataset NOT_CONNECTED'], sensitivity: 'Public map data.' }),
  L({ id: 'ground-buildings', band: 'ground', label: 'Buildings & places', status: 'WIRED', source: 'Base map footprints + Nominatim POI (existing)', access: 'KEYLESS', licence: 'ODbL 1.0; attribution required', licenceFlag: 'OK_ATTRIBUTION', pccGroup: 'buildings', seam: 'packages/knowledge-data/src/globe-layers.ts buildings/business PARTIAL', gaps: ['Parcel/zoning NOT_CONNECTED'], sensitivity: 'Public POIs only; no people tracking.' }),
  L({ id: 'ground-water-surface', band: 'ground', label: 'Rivers, lakes & coastlines', status: 'WIRED', source: 'Base map water rendering (existing)', access: 'KEYLESS', licence: 'ODbL 1.0; attribution required', licenceFlag: 'OK_ATTRIBUTION', pccGroup: 'water', seam: 'packages/knowledge-data/src/globe-layers.ts water PARTIAL', gaps: ['No hydrological dataset connected'], sensitivity: 'Public water bodies.' }),

  /* UNDERGROUND */
  L({ id: 'ug-subway-geometry', band: 'underground', label: 'Subway / metro lines & stations', status: 'CATALOG', source: 'OpenStreetMap (railway=subway, station=subway) via Overpass', access: 'KEYLESS', licence: 'ODbL 1.0; attribution required', licenceFlag: 'OK_ATTRIBUTION', pccGroup: 'rail', seam: 'OSM seam src/openstreetmap-seam.ts:60; rail PARTIAL globe-layers.ts', gaps: ['Below-ground geometry only where OSM mappers published it', 'NOT_CONNECTED as a vertical layer'], sensitivity: 'Published public transit only.' }),
  L({ id: 'ug-subway-live', band: 'underground', label: 'Subway live arrivals (NYC first)', status: 'CATALOG', source: 'MTA GTFS-RT keyless feeds', access: 'KEYLESS', licence: 'MTA terms', licenceFlag: 'CHECK_BEFORE_USE', pccGroup: 'rail', seam: 'src/earth-provider-registry.ts:34 NOT_CONNECTED', gaps: ['Dated probe owed before any LIVE label'], sensitivity: 'Public transit positions; label predicted vs live.' }),
  L({ id: 'ug-tunnels', band: 'underground', label: 'Road / rail tunnels & underpasses', status: 'CATALOG', source: 'OpenStreetMap (tunnel=yes) via Overpass', access: 'KEYLESS', licence: 'ODbL 1.0; attribution required', licenceFlag: 'OK_ATTRIBUTION', pccGroup: 'roads', seam: 'OSM seam src/openstreetmap-seam.ts:60', gaps: ['Depth/level tags sparse in OSM — UNKNOWN where absent', 'NOT_CONNECTED'], sensitivity: 'Published public tunnels only.' }),
  L({ id: 'ug-caves-osm', band: 'underground', label: 'Cave entrances (published)', status: 'CATALOG', source: 'OpenStreetMap (natural=cave_entrance) via Overpass', access: 'KEYLESS', licence: 'ODbL 1.0; attribution required', licenceFlag: 'OK_ATTRIBUTION', pccGroup: null, seam: 'OSM seam src/openstreetmap-seam.ts:60; cave policy below', gaps: ['Coverage uneven by country', 'NOT_CONNECTED'], sensitivity: 'Only entrances already published in OSM; sensitive sites generalized/excluded per cave policy.' }),
  L({ id: 'ug-mines', band: 'underground', label: 'Mines & quarries (public records)', status: 'CATALOG', source: 'USGS MRDS + OSM (man_made=mineshaft/adit)', access: 'KEYLESS', licence: 'USGS public domain; OSM ODbL', licenceFlag: 'OK_PUBLIC_DOMAIN', pccGroup: null, seam: 'No in-repo seam; catalogued Dec 30', gaps: ['MRDS is US-centric; global coverage GAP', 'NOT_CONNECTED'], sensitivity: 'Published records only; abandoned-mine hazard label, never entry guidance.' }),
  L({ id: 'ug-utilities-public', band: 'underground', label: 'Public utilities (published networks)', status: 'CATALOG', source: 'OpenStreetMap power/water/telecom published lines', access: 'KEYLESS', licence: 'ODbL 1.0; attribution required', licenceFlag: 'OK_ATTRIBUTION', pccGroup: null, seam: 'OSM seam src/openstreetmap-seam.ts:60', gaps: ['Buried utility geometry mostly unpublished — UNKNOWN, never invented', 'NOT_CONNECTED'], sensitivity: 'Only what OSM already publishes; no precise buried critical-infrastructure mapping.' }),
  L({ id: 'ug-geology', band: 'underground', label: 'Geology & subsurface strata', status: 'CATALOG', source: 'USGS / national geological surveys (published maps)', access: 'KEYLESS', licence: 'USGS public domain; others vary', licenceFlag: 'CHECK_BEFORE_USE', pccGroup: 'terrain', seam: 'No in-repo seam; catalogued Dec 30', gaps: ['Per-survey licence check owed', 'NOT_CONNECTED'], sensitivity: 'Published geological maps only.' }),
  L({ id: 'ug-pipelines-precise', band: 'underground', label: 'Precise pipeline / critical-infrastructure locations', status: 'AVOID', source: 'NPMS and similar restricted registries', access: 'NONE', licence: 'Restricted access terms', licenceFlag: 'DO_NOT_INGEST', pccGroup: null, seam: 'Recorded as AVOID Dec 30', gaps: ['Never connected by design'], sensitivity: 'Sensitive critical infrastructure — do not ingest or map precise locations.' }),
  L({ id: 'ug-bunkers-private', band: 'underground', label: 'Private bunkers / non-public underground sites', status: 'AVOID', source: '—', access: 'NONE', licence: '—', licenceFlag: 'DO_NOT_INGEST', pccGroup: null, seam: 'Recorded as AVOID Dec 30', gaps: ['Never connected by design'], sensitivity: 'Private/non-public sites are out of scope entirely.' }),

  /* UNDERWATER */
  L({ id: 'uw-bathymetry-gebco', band: 'underwater', label: 'Seabed depth (bathymetry)', status: 'CATALOG', source: 'GEBCO global bathymetric grid', access: 'KEYLESS', licence: 'Free use with attribution (GEBCO terms)', licenceFlag: 'CHECK_BEFORE_USE', pccGroup: 'water', seam: 'Slot named src/cesium-yahawah.ts:147 NO_DATA; keyless-420 registry GEBCO', gaps: ['Download/tiling leg not built', 'Terms re-check owed before ingest'], sensitivity: 'Published seabed grid.' }),
  L({ id: 'uw-bathymetry-emodnet', band: 'underwater', label: 'European seas bathymetry', status: 'CATALOG', source: 'EMODnet Bathymetry', access: 'KEYLESS', licence: 'EMODnet data policy: free with attribution', licenceFlag: 'CHECK_BEFORE_USE', pccGroup: 'water', seam: 'keyless-420 registry EMODnet; master registry EMODnet', gaps: ['Europe-only coverage', 'NOT_CONNECTED'], sensitivity: 'Published seabed grid.' }),
  L({ id: 'uw-reefs', band: 'underwater', label: 'Coral reefs', status: 'CATALOG', source: 'Allen Coral Atlas / UNEP-WCMC reef layers', access: 'KEYLESS', licence: 'Allen Coral Atlas CC BY 4.0; WCMC terms vary', licenceFlag: 'CHECK_BEFORE_USE', pccGroup: 'nature', seam: 'No in-repo seam; catalogued Dec 30', gaps: ['Per-source licence confirmation owed', 'NOT_CONNECTED'], sensitivity: 'Published reef extent; conservation areas labelled.' }),
  L({ id: 'uw-wrecks', band: 'underwater', label: 'Shipwrecks (published charts)', status: 'CATALOG', source: 'NOAA ENC / NCEI wreck records + OSM historic=wreck', access: 'KEYLESS', licence: 'NOAA public domain; OSM ODbL', licenceFlag: 'OK_PUBLIC_DOMAIN', pccGroup: 'maritime', seam: 'Maritime NOT_CONNECTED globe-layers.ts', gaps: ['War graves / protected wrecks: label, never dive guidance', 'NOT_CONNECTED'], sensitivity: 'Chart-published wrecks only; protected sites flagged.' }),
  L({ id: 'uw-marine-protected', band: 'underwater', label: 'Marine protected areas', status: 'FADED_TAP', source: 'Protected Planet (WDPA) marine', access: 'KEYED_OWNER_TAP', licence: 'WDPA terms; API key required', licenceFlag: 'CHECK_BEFORE_USE', pccGroup: 'nature', seam: 'No in-repo seam; faded tap Dec 30', gaps: ['Owner sign-up/key tap owed; inert until then'], sensitivity: 'Published protected-area boundaries.' }),
  L({ id: 'uw-currents-tides', band: 'underwater', label: 'Tides & currents', status: 'CATALOG', source: 'NOAA CO-OPS tides/currents (US) + national equivalents', access: 'KEYLESS', licence: 'NOAA public domain; others vary', licenceFlag: 'CHECK_BEFORE_USE', pccGroup: 'water', seam: 'No in-repo seam; catalogued Dec 30', gaps: ['Global coverage GAP outside US/EU gauges', 'NOT_CONNECTED'], sensitivity: 'Published gauge data; display only, never navigation guidance.' }),
  L({ id: 'uw-vents-seeps', band: 'underwater', label: 'Hydrothermal vents & seeps', status: 'GAP', source: '—', access: 'NONE', licence: 'UNKNOWN', licenceFlag: 'UNKNOWN', pccGroup: null, seam: 'No lawful keyless source recorded yet', gaps: ['Source hunt owed (InterRidge etc. licence check)'], sensitivity: 'Published science sites only once sourced.' }),
  L({ id: 'uw-submarine-cables', band: 'underwater', label: 'Submarine cables (published routes)', status: 'CATALOG', source: 'TeleGeography cable map (published routes)', access: 'LINK_OUT_ONLY', licence: 'Proprietary map; link-out only', licenceFlag: 'CHECK_BEFORE_USE', pccGroup: null, seam: 'No in-repo seam; catalogued Dec 30', gaps: ['No ingest without a licence; generalized published routes only'], sensitivity: 'Generalized published routes only; no precise landing detail beyond published.' }),
];

/* ---------------- caves: sources + published registry ---------------- */

export const CAVE_POLICY =
  'Public published only: show caves open to the public and cave entrances already published in OpenStreetMap. ' +
  'No sensitive wild-cave precise locations beyond what is already published; bat hibernacula, archaeological ' +
  'and otherwise sensitive sites are excluded or generalized to region. Restricted cave databases are never ' +
  'ingested. A cave pin is information, never entry guidance.';

export interface CaveSource {
  id: string;
  label: string;
  status: VerticalStatus;
  access: AccessKind;
  licence: string;
  licenceFlag: LicenceFlag;
  note: string;
}

export const CAVE_SOURCES: CaveSource[] = [
  { id: 'osm-cave-entrances', label: 'OpenStreetMap cave entrances', status: 'CATALOG', access: 'KEYLESS', licence: 'ODbL 1.0; attribution required', licenceFlag: 'OK_ATTRIBUTION', note: 'natural=cave_entrance via Overpass on the existing OSM seam; published entrances only.' },
  { id: 'wikidata-show-caves', label: 'Wikidata / Wikipedia show caves', status: 'CATALOG', access: 'KEYLESS', licence: 'Wikidata CC0; Wikipedia text CC BY-SA', licenceFlag: 'OK_ATTRIBUTION', note: 'Facts/names of public show caves; article text needs share-alike care.' },
  { id: 'grottocenter', label: 'GrottoCenter (Wikicaves)', status: 'FADED_TAP', access: 'KEYED_OWNER_TAP', licence: 'UNKNOWN — verify before any use', licenceFlag: 'UNKNOWN', note: 'Community cave database; licence + sensitive-location policy must be verified first; inert until ruled.' },
  { id: 'showcaves-com', label: 'ShowCaves.com', status: 'CATALOG', access: 'LINK_OUT_ONLY', licence: 'Proprietary site content', licenceFlag: 'CHECK_BEFORE_USE', note: 'Link out to the public page; never scrape/ingest its database.' },
  { id: 'nss-cave-files', label: 'National Speleological Society cave files', status: 'AVOID', access: 'NONE', licence: 'Restricted / member access', licenceFlag: 'DO_NOT_INGEST', note: 'Restricted precisely to protect caves; never ingest or reproduce locations.' },
  { id: 'national-park-caves', label: 'National park / agency show-cave pages', status: 'CATALOG', access: 'LINK_OUT_ONLY', licence: 'Agency terms vary; US NPS public domain text', licenceFlag: 'CHECK_BEFORE_USE', note: 'Official visitor info link-out per cave; tour/closure status stays on the official page.' },
];

export interface ShowCave {
  id: string;
  label: string;
  country: string;
  /** Public visitor status as published; re-verify before display. */
  visitor: 'PUBLIC_TOURS' | 'VERIFY_BEFORE_DISPLAY';
  /** Coordinates deliberately null here: UNKNOWN until joined from a
   *  licensed published source (OSM/Wikidata) — never invented. */
  coords: null;
  sourceId: string;
}

/** Seed registry of famous published show caves (names/countries are
 *  public facts; no coordinates, no tour data claimed). */
export const SHOW_CAVES: ShowCave[] = [
  ['mammoth-cave', 'Mammoth Cave', 'USA'],
  ['carlsbad-caverns', 'Carlsbad Caverns', 'USA'],
  ['wind-cave', 'Wind Cave', 'USA'],
  ['jewel-cave', 'Jewel Cave', 'USA'],
  ['postojna-cave', 'Postojna Cave', 'Slovenia'],
  ['skocjan-caves', 'Škocjan Caves', 'Slovenia'],
  ['waitomo-caves', 'Waitomo Glowworm Caves', 'New Zealand'],
  ['jenolan-caves', 'Jenolan Caves', 'Australia'],
  ['frasassi-caves', 'Frasassi Caves', 'Italy'],
  ['nerja-cave', 'Nerja Cave', 'Spain'],
  ['altamira-cave', 'Altamira Cave (replica museum; original restricted)', 'Spain'],
  ['lascaux', 'Lascaux (replica; original closed to public)', 'France'],
].map(([id, label, country]) => ({
  id, label, country, visitor: 'VERIFY_BEFORE_DISPLAY' as const, coords: null, sourceId: 'wikidata-show-caves',
}));

/* ---------------- swim / dive character model ----------------
 * Game model for fictional Free-Roam/Story characters (STAR, Tribes,
 * Angels — roster in src/freeroam-depth.ts). Oxygen/depth are game
 * balance, NOT real diving guidance. Health effects stay in
 * src/freeroam-health.ts ('dive', 'drown-risk' damage ids). */

export type SwimState =
  | 'ON_LAND' | 'WADING' | 'SURFACE_SWIM' | 'SNORKEL'
  | 'FREE_DIVE' | 'SCUBA' | 'SURFACING' | 'EXHAUSTED';

export type SwimContext = 'FREE_ROAM' | 'STORY';

export interface SwimModeDef {
  state: SwimState;
  label: string;
  /** Game depth window in metres below surface (0 = surface). */
  depthMin: number;
  depthMax: number;
  /** Relative move speed vs walk=1 (freeroam-depth movement scale). */
  speed: number;
  /** Oxygen drain per game-second at rest in this state. */
  oxygenDrain: number;
  /** Breathing from surface air (oxygen refills) in this state. */
  breathesAir: boolean;
  /** Health damage id in freeroam-health.ts this state can trigger. */
  healthEvent: 'dive' | 'drown-risk' | null;
  blurb: string;
}

export const SWIM_MODES: SwimModeDef[] = [
  { state: 'ON_LAND', label: 'On land', depthMin: 0, depthMax: 0, speed: 1, oxygenDrain: 0, breathesAir: true, healthEvent: null, blurb: 'Walk/run/ride/fly from freeroam-depth; entering water moves to WADING.' },
  { state: 'WADING', label: 'Wading', depthMin: 0, depthMax: 1, speed: 0.5, oxygenDrain: 0, breathesAir: true, healthEvent: null, blurb: 'Shallow water, feet on the bottom, splash effects.' },
  { state: 'SURFACE_SWIM', label: 'Surface swim', depthMin: 0, depthMax: 0.5, speed: 0.7, oxygenDrain: 0, breathesAir: true, healthEvent: null, blurb: 'Swim strokes at the surface; stamina drains, oxygen full.' },
  { state: 'SNORKEL', label: 'Snorkel', depthMin: 0, depthMax: 2, speed: 0.6, oxygenDrain: 0, breathesAir: true, healthEvent: null, blurb: 'Face down, breathing through snorkel; brief duck-dives allowed.' },
  { state: 'FREE_DIVE', label: 'Free dive (breath-hold)', depthMin: 0, depthMax: 20, speed: 0.55, oxygenDrain: 2.2, breathesAir: false, healthEvent: 'dive', blurb: 'Breath meter drains; deeper + faster drains more. Game cap 20 m.' },
  { state: 'SCUBA', label: 'Scuba (game gear)', depthMin: 0, depthMax: 40, speed: 0.5, oxygenDrain: 0.55, breathesAir: false, healthEvent: 'dive', blurb: 'Tank oxygen drains slowly; game cap 40 m. Not real dive training.' },
  { state: 'SURFACING', label: 'Surfacing', depthMin: 0, depthMax: 40, speed: 0.8, oxygenDrain: 1.2, breathesAir: false, healthEvent: null, blurb: 'Rising to air; gasp + oxygen refill on reaching the surface.' },
  { state: 'EXHAUSTED', label: 'Exhausted / rescue', depthMin: 0, depthMax: 40, speed: 0.25, oxygenDrain: 3.5, breathesAir: false, healthEvent: 'drown-risk', blurb: 'Oxygen empty underwater: health event fires, character is rescued to shore/hospital per freeroam-health.' },
];

/** Allowed transitions; anything else is refused, never teleported. */
export const SWIM_TRANSITIONS: Record<SwimState, SwimState[]> = {
  ON_LAND: ['WADING'],
  WADING: ['ON_LAND', 'SURFACE_SWIM'],
  SURFACE_SWIM: ['WADING', 'SNORKEL', 'FREE_DIVE', 'SCUBA'],
  SNORKEL: ['SURFACE_SWIM', 'FREE_DIVE'],
  FREE_DIVE: ['SURFACING', 'EXHAUSTED'],
  SCUBA: ['SURFACING', 'EXHAUSTED'],
  SURFACING: ['SURFACE_SWIM', 'EXHAUSTED'],
  EXHAUSTED: ['SURFACE_SWIM', 'ON_LAND'],
};

export interface SwimCharacter {
  context: SwimContext;
  state: SwimState;
  /** Metres below surface, >= 0. Game value. */
  depth: number;
  /** 0-100 game oxygen/breath meter. */
  oxygen: number;
  /** 0-100 game stamina (surface swim/wading). */
  stamina: number;
  /** Scuba gear equipped (game item); gates SCUBA entry. */
  scubaGear: boolean;
  /** Breath meter visible (freeroam-health dive effect). */
  breathMeter: boolean;
  log: string[];
}

export const initialSwim = (context: SwimContext = 'FREE_ROAM'): SwimCharacter => ({
  context, state: 'ON_LAND', depth: 0, oxygen: 100, stamina: 100,
  scubaGear: false, breathMeter: false, log: [],
});

const clamp100 = (n: number) => Math.max(0, Math.min(100, Math.round(n * 10) / 10));
export const swimMode = (s: SwimState): SwimModeDef => SWIM_MODES.find((m) => m.state === s)!;

/** Try a state change. Refusals explain themselves; state unchanged. */
export function swimTransition(c: SwimCharacter, to: SwimState): { ok: boolean; character: SwimCharacter; reason: string } {
  if (!SWIM_TRANSITIONS[c.state].includes(to)) {
    return { ok: false, character: c, reason: `Cannot go ${c.state} → ${to} directly` };
  }
  if (to === 'SCUBA' && !c.scubaGear) {
    return { ok: false, character: c, reason: 'Scuba needs game scuba gear equipped first' };
  }
  if ((to === 'FREE_DIVE' || to === 'SCUBA') && c.oxygen < 25) {
    return { ok: false, character: c, reason: 'Oxygen too low to dive — breathe at the surface first' };
  }
  const mode = swimMode(to);
  const depth = to === 'ON_LAND' || to === 'SURFACE_SWIM' ? 0 : Math.min(Math.max(c.depth, mode.depthMin), mode.depthMax);
  const next: SwimCharacter = {
    ...c, state: to, depth,
    breathMeter: !mode.breathesAir,
    log: [`${mode.label}${depth > 0 ? ` at ${depth} m` : ''}`, ...c.log].slice(0, 8),
  };
  return { ok: true, character: next, reason: mode.blurb };
}

/** One game-second tick. Pure: returns the next character plus any
 *  health event id for freeroam-health applyDamage (never applied
 *  here — health stays single-home there). */
export function swimTick(c: SwimCharacter, opts: { exertion?: number; targetDepth?: number } = {}): { character: SwimCharacter; healthEvent: 'dive' | 'drown-risk' | null; warning: string | null } {
  const mode = swimMode(c.state);
  const exertion = Math.max(0.5, Math.min(2, opts.exertion ?? 1));
  let depth = c.depth;
  if (opts.targetDepth !== undefined && !mode.breathesAir) {
    const want = Math.max(mode.depthMin, Math.min(mode.depthMax, opts.targetDepth));
    depth = depth + Math.sign(want - depth) * Math.min(Math.abs(want - depth), mode.speed * 2);
  }
  if (c.state === 'SURFACING') depth = Math.max(0, depth - 2);
  let oxygen = c.oxygen;
  let stamina = c.stamina;
  if (mode.breathesAir) {
    oxygen = clamp100(oxygen + 25);
    stamina = clamp100(stamina + (c.state === 'SURFACE_SWIM' ? -1.5 * exertion : 3));
  } else {
    const depthFactor = 1 + depth / 40; // deeper = faster drain (game)
    oxygen = clamp100(oxygen - mode.oxygenDrain * exertion * depthFactor);
  }
  let state = c.state;
  let healthEvent: 'dive' | 'drown-risk' | null = null;
  let warning: string | null = null;
  if (!mode.breathesAir && oxygen <= 0 && state !== 'EXHAUSTED') {
    state = 'EXHAUSTED'; healthEvent = 'drown-risk';
    warning = 'Oxygen empty — rescue! (game)';
  } else if (!mode.breathesAir && oxygen < 25) {
    warning = 'Breath low — surface now (game)';
    if (oxygen < 10) healthEvent = 'dive';
  }
  if (state === 'SURFACING' && depth === 0) {
    state = 'SURFACE_SWIM'; oxygen = clamp100(oxygen + 40);
    warning = 'Surface gasp — breathing again (game)';
  }
  if (state === 'EXHAUSTED' && depth === 0) state = 'SURFACE_SWIM';
  const next: SwimCharacter = {
    ...c, state, depth: Math.round(depth * 10) / 10, oxygen, stamina,
    breathMeter: !swimMode(state).breathesAir,
  };
  return { character: next, healthEvent, warning };
}

export const SWIM_HONESTY =
  'Game model only: oxygen, depth caps and speeds are Free-Roam/Story balance for fictional characters, ' +
  'not a dive computer, not scuba training and not real-world diving guidance. Story mode uses the same ' +
  'model; checkpoints stay local-only.';

/* ---------------- selectable state + census ---------------- */

export interface VerticalSelection { on: string[] }

export const defaultSelection = (): VerticalSelection => ({
  on: VERTICAL_LAYERS.filter((l) => !l.inert && VERTICAL_BANDS.find((b) => b.id === l.band)!.defaultOn).map((l) => l.id),
});

/** Toggle a layer. Inert layers refuse with the tap explanation
 *  (faded law); they never turn on with fake data. */
export function toggleLayer(sel: VerticalSelection, layerId: string): { ok: boolean; selection: VerticalSelection; reason: string } {
  const layer = VERTICAL_LAYERS.find((l) => l.id === layerId);
  if (!layer) return { ok: false, selection: sel, reason: `Unknown layer ${layerId}` };
  if (sel.on.includes(layerId)) {
    return { ok: true, selection: { on: sel.on.filter((x) => x !== layerId) }, reason: `${layer.label} off` };
  }
  if (layer.inert) {
    const why = layer.status === 'FADED_TAP'
      ? 'needs your sign-up/key tap first'
      : layer.status === 'AVOID' ? 'never connected by design (restricted/sensitive)' : 'no lawful public source recorded yet';
    return { ok: false, selection: sel, reason: `${layer.label} is ${layer.status}: ${why}. ${layer.gaps.join('; ')}` };
  }
  return { ok: true, selection: { on: [...sel.on, layerId] }, reason: `${layer.label} on (${layer.status}, ${layer.source})` };
}

export function verticalCensus() {
  const by = (s: VerticalStatus) => VERTICAL_LAYERS.filter((l) => l.status === s).length;
  const band = (b: VerticalBandId) => VERTICAL_LAYERS.filter((l) => l.band === b).length;
  return {
    bands: VERTICAL_BANDS.length,
    layers: VERTICAL_LAYERS.length,
    wired: by('WIRED'), catalog: by('CATALOG'), fadedTap: by('FADED_TAP'), gap: by('GAP'), avoid: by('AVOID'),
    sky: band('sky'), ground: band('ground'), underground: band('underground'), underwater: band('underwater'),
    caveSources: CAVE_SOURCES.length,
    showCaves: SHOW_CAVES.length,
    swimStates: SWIM_MODES.length,
  };
}

/** Honesty invariants; empty array = pass. Counts derived, parts sum. */
export function verticalViolations(): string[] {
  const bad: string[] = [];
  const c = verticalCensus();
  if (c.wired + c.catalog + c.fadedTap + c.gap + c.avoid !== c.layers) bad.push('status-parts-sum');
  if (c.sky + c.ground + c.underground + c.underwater !== c.layers) bad.push('band-parts-sum');
  const ids = VERTICAL_LAYERS.map((l) => l.id);
  if (new Set(ids).size !== ids.length) bad.push('duplicate-layer-id');
  for (const b of VERTICAL_BANDS) if (VERTICAL_LAYERS.every((l) => l.band !== b.id)) bad.push(`${b.id}:empty-band`);
  for (const l of VERTICAL_LAYERS) {
    const shouldInert = l.status === 'FADED_TAP' || l.status === 'GAP' || l.status === 'AVOID';
    if (l.inert !== shouldInert) bad.push(`${l.id}:inert-mismatch`);
    if (l.gaps.length === 0) bad.push(`${l.id}:gaps-unnamed`);
    if (!l.licence || !l.sensitivity) bad.push(`${l.id}:licence-or-sensitivity-missing`);
    if (l.status === 'AVOID' && l.licenceFlag !== 'DO_NOT_INGEST') bad.push(`${l.id}:avoid-not-do-not-ingest`);
    if (l.status === 'WIRED' && !/src\/|packages\//.test(l.seam)) bad.push(`${l.id}:wired-without-repo-evidence`);
    if (l.access === 'KEYED_OWNER_TAP' && l.status !== 'FADED_TAP') bad.push(`${l.id}:keyed-not-faded`);
  }
  for (const s of CAVE_SOURCES) {
    if (s.status === 'AVOID' && s.licenceFlag !== 'DO_NOT_INGEST') bad.push(`${s.id}:cave-avoid-flag`);
    if (s.licenceFlag === 'UNKNOWN' && s.status === 'WIRED') bad.push(`${s.id}:unknown-licence-wired`);
  }
  for (const cave of SHOW_CAVES) {
    if (cave.coords !== null) bad.push(`${cave.id}:coords-invented`);
    if (!CAVE_SOURCES.some((s) => s.id === cave.sourceId)) bad.push(`${cave.id}:unknown-source`);
  }
  if (!CAVE_POLICY.includes('Public published only')) bad.push('cave-policy');
  for (const m of SWIM_MODES) {
    if (m.depthMax < m.depthMin) bad.push(`${m.state}:depth-window`);
    for (const to of SWIM_TRANSITIONS[m.state]) {
      if (!SWIM_MODES.some((x) => x.state === to)) bad.push(`${m.state}:transition-to-unknown-${to}`);
    }
  }
  if (SWIM_TRANSITIONS.ON_LAND.includes('FREE_DIVE')) bad.push('land-to-dive-teleport');
  if (!SWIM_HONESTY.includes('not a dive computer')) bad.push('swim-honesty');
  if (VERTICAL_CAN_EXECUTE !== false) bad.push('can-execute');
  return bad;
}
