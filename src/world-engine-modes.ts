/* World Engine modes (Lane A, owner Dec 30, 2026) — repo-first
 * gap module ONLY. It does not rebuild navigation, the globe, or
 * any foundation: it names the owner's 13 globe modes, the 3
 * render options over the SAME geographic data, the 3 engines
 * over the SAME globe, the 10 World Engine assignments, and the
 * 6-way currency separation, each with an honest status derived
 * from evidence already in this repo (file:line in `evidence`).
 *
 * Already in (not duplicated here, only cited):
 *  - 28 globe view modes + colour law:
 *    packages/knowledge-data/src/globe-view-modes.ts:71
 *    (default electric-blue :69).
 *  - 17 PCC layer groups w/ per-layer state:
 *    packages/knowledge-data/src/globe-layers.ts:35.
 *  - Full-screen map views/layers: src/world-map-fullscreen.ts:30.
 *  - Quality/photoreal ladder: src/map-quality-modes.ts:29.
 *  - Three presets, one master Earth: src/world-engine-
 *    blueprint.ts:237. STAR + 12 Tribes identity + role labels
 *    as assignments: packages/knowledge-data/src/principal-
 *    registry.ts:46,119. FX reference: src/fx-rates.ts:1.
 *    Display-currency catalogue: src/currencies.ts:13.
 *    Faded/inert asset law: src/asset-availability.ts:5.
 *
 * Missing until now: the owner's named 13-mode list as one
 * registry, render options tied to one geo dataset, the three
 * engines named together, 10 World Engine assignments, and the
 * currency-class separation. That is all this module adds.
 *
 * Honesty law: status is WIRED (an existing seam renders/queries
 * today, gaps named), CATALOG (recorded/catalogued, no globe
 * feed for the mode's core layer), or FADED (not connected,
 * inert, tap explains what turns it on). No status here claims
 * LIVE; query-on-tap and dated/still data say so. Boundaries are
 * electric blue; red is only for a genuine verified active
 * alert, never decoration. Real and simulated never mix:
 * GTADWIY is fictional and separate. Reference currency rates
 * are never executable quotes. CAN_EXECUTE stays false.
 * Pure data + helpers: no React, no fetching, no storage, no CSS.
 */

export const WORLD_ENGINE_MODES_DATE = '2026-12-30';
export const WORLD_ENGINE_CAN_EXECUTE = false as const;

export type WorldEngineStatus = 'WIRED' | 'CATALOG' | 'FADED';
export type WorldEngineReality = 'REAL' | 'FICTIONAL';

export interface WorldEngineMode {
  id: string;
  label: string;
  status: WorldEngineStatus;
  reality: WorldEngineReality;
  /** What the owner sees / does not see, in plain words. */
  blurb: string;
  /** Existing seam this mode rides; never a new feed claim. */
  seam: string;
  /** Named gaps inside the mode — NOT_CONNECTED, never zero. */
  gaps: string[];
  /** Repo evidence for the status, file:line. */
  evidence: string[];
  /** FADED modes are fully inert; WIRED/CATALOG may open. */
  inert: boolean;
}

/** The owner's 13 globe modes, in owner order. */
export const WORLD_ENGINE_MODES: WorldEngineMode[] = [
  {
    id: 'realistic', label: 'Realistic', status: 'WIRED', reality: 'REAL',
    blurb: 'Satellite/street/terrain bases over the real Earth; satellite picture is dated, never live video.',
    seam: 'Existing map bases + globe view modes (political/satellite/terrain).',
    gaps: ['Photoreal mesh is a gated render option, not the default base'],
    evidence: ['src/world-map-fullscreen.ts:33', 'packages/knowledge-data/src/globe-view-modes.ts:74'],
    inert: false,
  },
  {
    id: 'cities', label: 'Cities', status: 'WIRED', reality: 'REAL',
    blurb: 'City labels and recorded city shells on the base map; unrecorded interiors stay NOT_CONNECTED.',
    seam: 'Base-map labels (always on) + City Mode shells/sections.',
    gaps: ['Businesses/stores/services registries NOT_CONNECTED', 'Interiors NOT_CONNECTED until recorded'],
    evidence: ['src/world-map-fullscreen.ts:68', 'packages/knowledge-data/src/city-mode.ts:30'],
    inert: false,
  },
  {
    id: 'cameras', label: 'Cameras', status: 'WIRED', reality: 'REAL',
    blurb: 'Public/authorized cameras only, stills dated and labelled; no private cams, no tracking.',
    seam: 'World camera registry wired legs + map camera layer (query on tap).',
    gaps: ['Whole-world coverage NOT done — catalog/gap legs stay named', 'Streaming only where an official record supplies it'],
    evidence: ['src/world-camera-registry.ts:35', 'src/world-map-fullscreen.ts:76'],
    inert: false,
  },
  {
    id: 'transport', label: 'Transport', status: 'WIRED', reality: 'REAL',
    blurb: 'Roads render from the base; rail/transit stops and departures query on tap.',
    seam: 'Base-map roads + Transitland transit hook.',
    gaps: ['Road traffic feed NOT_CONNECTED', 'Transit needs its server key; unconfigured reads NOT_CONFIGURED, never fake stops'],
    evidence: ['packages/knowledge-data/src/globe-layers.ts:42', 'src/worlds/useGlobeTransit.ts:8', 'src/world-map-fullscreen.ts:75'],
    inert: false,
  },
  {
    id: 'aviation', label: 'Aviation', status: 'WIRED', reality: 'REAL',
    blurb: 'Aircraft snapshot on explicit query; nothing is polled in the background.',
    seam: 'adsb.lol aircraft query through the gateway.',
    gaps: ['Airports/flight routes NOT_CONNECTED', 'Empty answer reads NO_DATA, never zero aircraft forever'],
    evidence: ['src/worlds/useGlobeFlights.ts:2', 'packages/knowledge-data/src/globe-layers.ts:44'],
    inert: false,
  },
  {
    id: 'maritime', label: 'Maritime', status: 'FADED', reality: 'REAL',
    blurb: 'Faded and inert: no AIS/shipping dataset is connected, so no ships are shown or faked.',
    seam: 'None wired — ships layer is NOT_CONNECTED by name.',
    gaps: ['AIS feed NOT_CONNECTED', 'Shipping lanes/ports/harbors catalog only'],
    evidence: ['packages/knowledge-data/src/globe-layers.ts:45', 'src/world-map-fullscreen.ts:72'],
    inert: true,
  },
  {
    id: 'weather', label: 'Weather', status: 'WIRED', reality: 'REAL',
    blurb: 'Point weather on query (top bar + globe), not a global raster.',
    seam: 'Open-Meteo / Met Norway point queries.',
    gaps: ['Global weather raster NOT_CONNECTED', 'Storm alerts are query-on-tap at map centre'],
    evidence: ['packages/knowledge-data/src/globe-layers.ts:36', 'src/worlds/useGlobeWeather.ts:2'],
    inert: false,
  },
  {
    id: 'earth-activity', label: 'Earth Activity', status: 'WIRED', reality: 'REAL',
    blurb: 'Earthquakes and disaster events on explicit query; measured-empty reads NO_DATA.',
    seam: 'USGS quake feed + GDACS events + NWS severe alerts via gateway/direct.',
    gaps: ['NASA FIRMS fire layer keyed seam NOT_CONNECTED until key placed and tested'],
    evidence: ['src/worlds/useGlobeQuakes.ts:2', 'src/worlds/useGlobeDisasters.ts:2', 'packages/knowledge-data/src/globe-layers.ts:38'],
    inert: false,
  },
  {
    id: 'space', label: 'Space', status: 'CATALOG', reality: 'REAL',
    blurb: 'Catalogued space legs (e.g. launch schedules) are configured-untested; no orbital layer renders on the globe.',
    seam: 'Gateway catalog legs only; dated probe owed per leg.',
    gaps: ['Satellite/orbital tracking NOT_CONNECTED', 'Space-weather globe layer NOT_CONNECTED'],
    evidence: ['src/api-get3-c-keyless.ts:36'],
    inert: false,
  },
  {
    id: 'economy', label: 'Economy', status: 'CATALOG', reality: 'REAL',
    blurb: 'Markets lens and FX reference exist; no geographic economic dataset is wired to the globe.',
    seam: 'Markets lens (sphere, no map pins) + FX reference rates.',
    gaps: ['Population/economic geo datasets NOT_CONNECTED', 'Opportunities UNVERIFIED, recorded counts only'],
    evidence: ['src/world-map-fullscreen.ts:39', 'src/fx-rates.ts:1', 'packages/knowledge-data/src/globe-layers.ts:52'],
    inert: false,
  },
  {
    id: 'dex-cex-world', label: 'DEX and CEX World', status: 'CATALOG', reality: 'REAL',
    blurb: 'The DEX and CEX World catalog over the same globe; unwired assets are faded and fully inert, execution DISABLED.',
    seam: 'Existing DEX and CEX World screen + asset-availability faded law.',
    gaps: ['No exchange hooked up = no asset works', 'No paper/alerts/bots/analysis on faded assets'],
    evidence: ['src/app-types.tsx:138', 'src/asset-availability.ts:5', 'src/app-worlds.tsx:98'],
    inert: false,
  },
  {
    id: 'bot-ops', label: 'Bot Ops', status: 'WIRED', reality: 'REAL',
    blurb: 'STAR + 12 Tribes presence recorded; WORKERS ACTIVE only from fresh heartbeats, otherwise 0/NOT_CONNECTED.',
    seam: 'Bot Operations + STAR Command worker surface.',
    gaps: ['Spawned workers NOT_CONNECTED until heartbeat evidence', 'Bot positions on globe NOT_CONNECTED'],
    evidence: ['packages/knowledge-data/src/globe-layers.ts:51', 'src/star-command-workers.ts:13', 'src/app-worlds.tsx:102'],
    inert: false,
  },
  {
    id: 'gtadwiy', label: 'GTADWIY', status: 'WIRED', reality: 'FICTIONAL',
    blurb: 'Fictional Free Roam world, kept separate from every real mode; conceptual content labelled, never real data.',
    seam: 'Existing GTADWIY world screen; exits back to the real globe.',
    gaps: ['Interiors/shopping NOT_CONNECTED', 'Checkpoints local-only'],
    evidence: ['src/gtadwiy-master.ts:1', 'src/app-worlds.tsx:174'],
    inert: false,
  },
];

/* ---------------- Render options: one geo dataset ---------------- */

export interface WorldRenderOption {
  id: 'photoreal' | '3d' | 'electric-blue';
  label: string;
  status: WorldEngineStatus;
  /** All three render the SAME geographic data; only the
   *  presentation changes. A render switch never changes a
   *  record, a boundary, or a truth state. */
  geoData: 'ONE_MASTER_EARTH';
  blurb: string;
  seam: string;
  evidence: string[];
}

export const WORLD_RENDER_OPTIONS: WorldRenderOption[] = [
  {
    id: 'photoreal', label: 'Photoreal', status: 'CATALOG', geoData: 'ONE_MASTER_EARTH',
    blurb: 'Photoreal mesh only on explicit tap under the token/quota guard; a failed gate steps down honestly, never silently.',
    seam: 'Map quality ladder photoreal tiers (KEY_STORED) + Cesium ULTRA tap.',
    evidence: ['src/map-quality-modes.ts:40', 'src/all-lane-c-photoreal3d.ts:25', 'src/world-map-fullscreen.ts:38'],
  },
  {
    id: '3d', label: '3D', status: 'WIRED', geoData: 'ONE_MASTER_EARTH',
    blurb: '3D globe/city presentation of the same Earth data.',
    seam: 'Cesium Earth overlay (3D Globe / 3D City views).',
    evidence: ['src/world-map-fullscreen.ts:37'],
  },
  {
    id: 'electric-blue', label: 'Electric Blue', status: 'WIRED', geoData: 'ONE_MASTER_EARTH',
    blurb: 'Electric-blue land edges and country/state lines on dark; the default command look.',
    seam: 'Landmask + Command views; default globe mode is Electric Blue Command.',
    evidence: ['src/world-map-fullscreen.ts:32', 'packages/knowledge-data/src/globe-view-modes.ts:69'],
  },
];

/** Boundary/alert colour law for every mode and render option. */
export const WORLD_BOUNDARY_RULE = {
  boundaryColour: 'electric-blue',
  boundaryNote: 'Land edges + country lines (worldwide) + US state lines render electric blue on dark.',
  redRule: 'Red only for a genuine verified active alert (CONFIRMED+ACTIVE); never decoration, never a mode accent.',
  evidence: ['src/world-map-fullscreen.ts:32', 'packages/knowledge-data/src/globe-view-modes.ts:14'],
} as const;

/* ---------------- Three engines, same globe ---------------- */

export interface WorldEngine {
  id: 'world' | 'dex-cex' | 'star-command';
  label: string;
  status: WorldEngineStatus;
  reality: WorldEngineReality;
  /** One globe for all three; an engine is a lens/workflow,
   *  never a separate planet or dataset. */
  globe: 'ONE_MASTER_EARTH';
  blurb: string;
  /** Mode ids this engine primarily drives. */
  modeIds: string[];
  canExecute: false;
  evidence: string[];
}

export const WORLD_ENGINES: WorldEngine[] = [
  {
    id: 'world', label: 'World Engine', status: 'WIRED', reality: 'REAL',
    globe: 'ONE_MASTER_EARTH',
    blurb: 'Real geography and real feeds: realistic/cities/cameras/transport/aviation/weather/earth activity, gaps named.',
    modeIds: ['realistic', 'cities', 'cameras', 'transport', 'aviation', 'maritime', 'weather', 'earth-activity', 'space', 'economy'],
    canExecute: false,
    evidence: ['src/world-engine-blueprint.ts:237', 'src/app-worlds.tsx:96'],
  },
  {
    id: 'dex-cex', label: 'DEX and CEX World Engine', status: 'CATALOG', reality: 'REAL',
    globe: 'ONE_MASTER_EARTH',
    blurb: 'DEX/CEX catalog and prepare-only research over the same globe; faded assets inert, owner approves/signs, execution DISABLED.',
    modeIds: ['dex-cex-world', 'economy'],
    canExecute: false,
    evidence: ['src/asset-availability.ts:5', 'packages/knowledge-data/src/worlds-data.ts:76'],
  },
  {
    id: 'star-command', label: 'STAR Command Engine', status: 'WIRED', reality: 'REAL',
    globe: 'ONE_MASTER_EARTH',
    blurb: 'STAR commands the 12 Tribes and any spawned workers over the same globe; prepares only, owner approves/signs.',
    modeIds: ['bot-ops', 'realistic', 'cameras', 'earth-activity'],
    canExecute: false,
    evidence: ['src/star-command-workers.ts:26', 'packages/knowledge-data/src/principal-registry.ts:46'],
  },
];

/** Real is never simulated and simulated is never real: GTADWIY
 *  rides no engine above; it is the separate fictional world. */
export const WORLD_REALITY_RULE =
  'REAL modes/engines render only sourced real data; GTADWIY is FICTIONAL and separate. A simulated/reconstruction view is always labelled as such and never presented as observation.';

/* ---------------- 10 World Engine assignments ----------------
 * Assignments, not identities: STAR + the 12 Tribes keep their
 * canonical identities (principal-registry); an assignment is
 * work a principal/worker can be given, and giving it never
 * renames anyone. Universal workforce: any bot, any authorized
 * assignment; prepare-only, owner approves. */

export interface WorldEngineAssignment {
  id: string;
  label: string;
  /** Feed status of the underlying mode(s), from evidence. */
  status: WorldEngineStatus;
  modeIds: string[];
  assignableTo: 'STAR_OR_TRIBE_OR_WORKER';
  identityPreserved: true;
  prepareOnly: true;
  blurb: string;
}

export const WORLD_ENGINE_ASSIGNMENTS: WorldEngineAssignment[] = [
  { id: 'globe-data', label: 'Globe Data & Boundaries', status: 'WIRED', modeIds: ['realistic', 'cities'], assignableTo: 'STAR_OR_TRIBE_OR_WORKER', identityPreserved: true, prepareOnly: true, blurb: 'Keep bases, labels and blue boundaries honest; dated imagery labelled dated.' },
  { id: 'cameras', label: 'Cameras', status: 'WIRED', modeIds: ['cameras'], assignableTo: 'STAR_OR_TRIBE_OR_WORKER', identityPreserved: true, prepareOnly: true, blurb: 'Public camera legs, licence/attribution, stills dated; gaps named per country.' },
  { id: 'transport', label: 'Transport', status: 'WIRED', modeIds: ['transport'], assignableTo: 'STAR_OR_TRIBE_OR_WORKER', identityPreserved: true, prepareOnly: true, blurb: 'Roads/rail/transit seams; traffic stays NOT_CONNECTED until a lawful feed.' },
  { id: 'aviation', label: 'Aviation', status: 'WIRED', modeIds: ['aviation'], assignableTo: 'STAR_OR_TRIBE_OR_WORKER', identityPreserved: true, prepareOnly: true, blurb: 'Aircraft query-on-tap; routes/airports catalog until wired.' },
  { id: 'maritime', label: 'Maritime', status: 'FADED', modeIds: ['maritime'], assignableTo: 'STAR_OR_TRIBE_OR_WORKER', identityPreserved: true, prepareOnly: true, blurb: 'Research/catalog only until a lawful AIS source is wired; no fake ships.' },
  { id: 'weather-earth', label: 'Weather & Earth Activity', status: 'WIRED', modeIds: ['weather', 'earth-activity'], assignableTo: 'STAR_OR_TRIBE_OR_WORKER', identityPreserved: true, prepareOnly: true, blurb: 'Weather/quakes/disasters on query; red only on genuine verified alerts.' },
  { id: 'space', label: 'Space', status: 'CATALOG', modeIds: ['space'], assignableTo: 'STAR_OR_TRIBE_OR_WORKER', identityPreserved: true, prepareOnly: true, blurb: 'Catalog space legs, dated probes owed; no orbital layer claimed.' },
  { id: 'economy-currency', label: 'Economy & Currency', status: 'CATALOG', modeIds: ['economy'], assignableTo: 'STAR_OR_TRIBE_OR_WORKER', identityPreserved: true, prepareOnly: true, blurb: 'Reference/catalog currency classes kept separate; reference is never executable.' },
  { id: 'dex-cex-research', label: 'DEX and CEX World Research', status: 'CATALOG', modeIds: ['dex-cex-world'], assignableTo: 'STAR_OR_TRIBE_OR_WORKER', identityPreserved: true, prepareOnly: true, blurb: 'Catalog research and prepare-only analysis; faded assets inert, no execution.' },
  { id: 'bot-ops-safety', label: 'Bot Ops & Safety', status: 'WIRED', modeIds: ['bot-ops'], assignableTo: 'STAR_OR_TRIBE_OR_WORKER', identityPreserved: true, prepareOnly: true, blurb: 'Assignments, heartbeats and audit; WORKERS ACTIVE from fresh heartbeats only.' },
];

/* ---------------- Currency separation ----------------
 * Six classes, never blended. A reference rate is not a quote,
 * a catalog price is not a balance, fictional money never
 * converts to real money, and nothing here is executable. */

export interface CurrencyClass {
  id: 'reference' | 'live-market' | 'historical' | 'central-bank' | 'crypto' | 'gtadwiy-fictional';
  label: string;
  status: WorldEngineStatus;
  reality: WorldEngineReality;
  /** Always false: no class here can be traded/executed. */
  executable: false;
  blurb: string;
  evidence: string[];
}

export const CURRENCY_CLASSES: CurrencyClass[] = [
  {
    id: 'reference', label: 'Reference', status: 'WIRED', reality: 'REAL', executable: false,
    blurb: 'Daily reference rates (Frankfurter/ECB) for display conversion only — not a tradable quote, no bid/ask.',
    evidence: ['src/fx-rates.ts:1'],
  },
  {
    id: 'live-market', label: 'Live Market', status: 'CATALOG', reality: 'REAL', executable: false,
    blurb: 'Market prices only where a lawful feed leg is wired and bright; everything else faded/inert. A shown price is never an executable quote here.',
    evidence: ['src/asset-availability.ts:23'],
  },
  {
    id: 'historical', label: 'Historical', status: 'CATALOG', reality: 'REAL', executable: false,
    blurb: 'Dated historical series catalogued (central-bank/statistical portals); empty cells are null/UNKNOWN, never 0, never presented as current.',
    evidence: ['src/api-get3-c-keyless.ts:24', 'src/api-get3-c-keyless.ts:31'],
  },
  {
    id: 'central-bank', label: 'Central Bank', status: 'CATALOG', reality: 'REAL', executable: false,
    blurb: 'Central-bank published rates/series (ECB, Bank of England) catalogued CONFIGURED_UNTESTED until a dated gateway probe; reference only.',
    evidence: ['src/api-get3-c-keyless.ts:24', 'src/api-get3-c-keyless.ts:31'],
  },
  {
    id: 'crypto', label: 'Crypto', status: 'CATALOG', reality: 'REAL', executable: false,
    blurb: 'Crypto display catalogue; no wallet connected, no holding/balance shown, execution DISABLED.',
    evidence: ['src/currencies.ts:13'],
  },
  {
    id: 'gtadwiy-fictional', label: 'GTADWIY Fictional', status: 'CATALOG', reality: 'FICTIONAL', executable: false,
    blurb: 'In-game fictional money concepts only, on-device game state; never convertible to or blended with real currency, no real balance.',
    evidence: ['src/gtadwiy-master.ts:1', 'src/worlds/GtadwiyWorld.tsx:433'],
  },
];

export const CURRENCY_RULE =
  'Reference is not executable, live-market display is not a quote, historical is never current, central-bank is reference only, crypto catalog is not a holding, and GTADWIY fictional money never converts to real money.';

/* ---------------- Derived counts + helpers ---------------- */

export function worldEngineModeById(id: string): WorldEngineMode | null {
  return WORLD_ENGINE_MODES.find((m) => m.id === id) ?? null;
}

export function worldEngineCensus(): {
  modes: number; wired: number; catalog: number; faded: number;
  renderOptions: number; engines: number; assignments: number;
  currencyClasses: number;
} {
  return {
    modes: WORLD_ENGINE_MODES.length,
    wired: WORLD_ENGINE_MODES.filter((m) => m.status === 'WIRED').length,
    catalog: WORLD_ENGINE_MODES.filter((m) => m.status === 'CATALOG').length,
    faded: WORLD_ENGINE_MODES.filter((m) => m.status === 'FADED').length,
    renderOptions: WORLD_RENDER_OPTIONS.length,
    engines: WORLD_ENGINES.length,
    assignments: WORLD_ENGINE_ASSIGNMENTS.length,
    currencyClasses: CURRENCY_CLASSES.length,
  };
}

/** Honesty invariants; empty array = pass. Counts are derived
 *  from the registries above, never hand-asserted elsewhere. */
export function worldEngineModesViolations(): string[] {
  const bad: string[] = [];
  const modeIds = WORLD_ENGINE_MODES.map((m) => m.id);
  if (new Set(modeIds).size !== modeIds.length) bad.push('duplicate-mode-id');
  const dex = worldEngineModeById('dex-cex-world');
  if (!dex || dex.label !== 'DEX and CEX World') bad.push('dex-cex-label');
  const gtadwiy = worldEngineModeById('gtadwiy');
  if (!gtadwiy || gtadwiy.reality !== 'FICTIONAL') bad.push('gtadwiy-not-fictional');
  for (const m of WORLD_ENGINE_MODES) {
    if (m.id !== 'gtadwiy' && m.reality !== 'REAL') bad.push(`${m.id}:real-mode-not-real`);
    if (m.status === 'FADED' && !m.inert) bad.push(`${m.id}:faded-not-inert`);
    if (m.status !== 'FADED' && m.inert) bad.push(`${m.id}:inert-not-faded`);
    if (m.evidence.length === 0) bad.push(`${m.id}:no-evidence`);
    if (m.gaps.length === 0) bad.push(`${m.id}:gaps-unnamed`);
  }
  for (const r of WORLD_RENDER_OPTIONS) {
    if (r.geoData !== 'ONE_MASTER_EARTH') bad.push(`${r.id}:render-geo-drift`);
  }
  if (!WORLD_BOUNDARY_RULE.redRule.includes('verified active')) bad.push('red-rule');
  for (const e of WORLD_ENGINES) {
    if (e.globe !== 'ONE_MASTER_EARTH') bad.push(`${e.id}:engine-globe-drift`);
    if (e.canExecute !== false) bad.push(`${e.id}:engine-can-execute`);
    if (e.reality !== 'REAL') bad.push(`${e.id}:engine-not-real`);
    for (const id of e.modeIds) if (!modeIds.includes(id)) bad.push(`${e.id}:unknown-mode-${id}`);
  }
  const assignmentIds = WORLD_ENGINE_ASSIGNMENTS.map((a) => a.id);
  if (new Set(assignmentIds).size !== assignmentIds.length) bad.push('duplicate-assignment-id');
  for (const a of WORLD_ENGINE_ASSIGNMENTS) {
    if (!a.identityPreserved || !a.prepareOnly) bad.push(`${a.id}:assignment-identity-or-prepare`);
    for (const id of a.modeIds) if (!modeIds.includes(id)) bad.push(`${a.id}:unknown-mode-${id}`);
  }
  for (const c of CURRENCY_CLASSES) {
    if (c.executable !== false) bad.push(`${c.id}:currency-executable`);
    if (c.evidence.length === 0) bad.push(`${c.id}:currency-no-evidence`);
  }
  const fictional = CURRENCY_CLASSES.filter((c) => c.reality === 'FICTIONAL');
  if (fictional.length !== 1 || fictional[0].id !== 'gtadwiy-fictional') bad.push('currency-fictional-separation');
  if (WORLD_ENGINE_CAN_EXECUTE !== false) bad.push('can-execute');
  return bad;
}
