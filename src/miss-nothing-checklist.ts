/* MTI6 Miss-Nothing Checklist — Lane N, 2026-12-30, base 5c00fee.
 * Disposition for every category / method / provider enumerated in
 * the three Dec 30 pasted specs as implemented by Lanes A-J
 * (World Engine, Global Database, Universal Connector) plus the
 * owner's every-hookup / all-databases directive.
 *
 * Scope honesty: the pasted spec texts are not in the repo; this
 * checklist enumerates what Lanes A-J recorded from them at base
 * (each row cites its module/doc) plus the pre-existing hookup,
 * wallet, device and tap-queue surfaces. A spec item no lane
 * recorded cannot appear here — that residual is named OWED in
 * the doc, never silently claimed covered.
 *
 * Dispositions (exactly one per row):
 *  WIRED     evidenced working leg / built+tested model at base
 *  CATALOG   catalog / link-out / recognized / model only, inert
 *  TAP_QUEUE faded until an owner tap (key/OAuth/paid ruling/
 *            phone/device) — Muse never signs up, never fetches
 *            or holds a key; owner pastes into the secure box,
 *            value lands in Netlify by env NAME only, then a
 *            dated TEST LIVE probe. Stored != connected.
 *  AVOID     do-not-get trap / refused class; never queued
 *  OWED      gap, research, probe or wiring still owed (no owner
 *            key step identified yet)
 * Rows are checklist rows, NOT unique providers: a provider can
 * appear in its category section and again in the tap queue, and
 * census denominators (207 gateway actions, 179 matrix rows,
 * 999/2,100 seed, 47 connectors...) stay separate, never summed
 * into a provider total. Categories are counted separately;
 * disposition counts sum to the row total.
 * Execution DISABLED; CAN_EXECUTE=false. Nothing here fetches,
 * signs up, connects a wallet/device, or executes. */
export const MISS_NOTHING_DATE = '2026-12-30' as const;
export const MISS_NOTHING_BASE = '5c00fee' as const;
export const MISS_NOTHING_CAN_EXECUTE = false as const;

export type ChecklistDisposition =
  | 'WIRED' | 'CATALOG' | 'TAP_QUEUE' | 'AVOID' | 'OWED';
export const CHECKLIST_DISPOSITIONS: readonly ChecklistDisposition[] =
  ['WIRED', 'CATALOG', 'TAP_QUEUE', 'AVOID', 'OWED'];

export interface ChecklistSection {
  id: string; spec: string; label: string;
}
export interface ChecklistItem {
  section: string; id: string; label: string;
  disposition: ChecklistDisposition;
  evidence: string; // repo module/doc at base
  note: string;
  faded: boolean;   // non-WIRED renders faded+inert (availability law)
  canExecute: false;
}

export const SECURE_DESTINATION =
  'Owner secure box (Secure Credentials) -> Netlify environment ' +
  'variable by env NAME only (MTI6_...); value never in chat, ' +
  'GitHub, client JS, IndexedDB or logs. OAuth tokens server-side ' +
  'in Netlify only. Then Muse wires the leg and runs a dated ' +
  'TEST LIVE probe; bright only after it passes.';
export const TAP_QUEUE_RULES = [
  'One by one, in sequence; Muse prepares the screen, owner taps Register/Copy/paste/authorize.',
  'Muse never signs up as the owner, never fetches/holds/copies a key, never enters card/ID/phone.',
  'Free only; card/phone on an account only where already ruled; anything that charges or requires ID is skipped pending an owner ruling naming provider + ceiling.',
  'Hard API / captcha wall = skip to next, never route around.',
  'Every tap-queue row stays faded + inert until its dated TEST LIVE passes; stored is not connected.',
  '429 is a hard stop for that provider in the run; move once to a distinct fallback.',
] as const;
export const WALLET_SEAM_RULE =
  'Wallet seam only: NOT_CONNECTED. No wallet connection, no ' +
  'wallet creation, no signing, no execution. Connecting any ' +
  'wallet is a reserved gate needing an owner ruling naming ' +
  'wallet + scope; connection never implies execution authority.';
export const DEVICE_SEAM_RULE =
  'Authorized owner devices only: NOT_CONNECTED seams. Chooser/' +
  'permission tap per session by the owner; selection is not ' +
  'connection; no scanning/tracking other people, no transmitting.';

export const CHECKLIST_SECTIONS: readonly ChecklistSection[] = [
  { id: 'world-engine-modes', spec: 'World Engine spec', label: 'Globe modes (Lane A)' },
  { id: 'world-engine-render', spec: 'World Engine spec', label: 'Render options + boundary rule (Lane A)' },
  { id: 'world-engine-engines', spec: 'World Engine spec', label: 'Engines (Lane A)' },
  { id: 'world-engine-assignments', spec: 'World Engine spec', label: 'Bot assignments (Lane A)' },
  { id: 'world-engine-currency', spec: 'World Engine spec', label: 'Currency classes (Lane A)' },
  { id: 'geo-entity-kinds', spec: 'World Engine spec', label: 'GeoEntity kinds (Lane C)' },
  { id: 'geo-pipeline', spec: 'World Engine spec', label: 'Geo pipeline + PocketWorld policy (Lane C)' },
  { id: 'camera-categories', spec: 'World Engine spec', label: 'Camera subject categories + engine (Lane B)' },
  { id: 'camera-region-discovery', spec: 'World Engine spec', label: 'Camera region discovery (Lane G)' },
  { id: 'media-library-kinds', spec: 'World Engine spec', label: 'Photography/media library (Lane G)' },
  { id: 'camera-refused', spec: 'World Engine spec', label: 'Refused camera access (Lane G)' },
  { id: 'dex-cex-areas', spec: 'World Engine / Global Database', label: 'DEX/CEX operational areas (Lane D)' },
  { id: 'dexdb-entity-types', spec: 'Global Database spec', label: 'DEX/CEX database entity types (Lane H)' },
  { id: 'global-news-modules', spec: 'Global Database spec', label: 'Global news modules (Lane H)' },
  { id: 'global-news-subjects', spec: 'Global Database spec', label: 'News subjects (Lane H)' },
  { id: 'global-news-claims', spec: 'Global Database spec', label: 'News claim statuses (Lane H)' },
  { id: 'global-news-licence', spec: 'Global Database spec', label: 'News licence modes (Lane H)' },
  { id: 'global-db-categories', spec: 'Global Database spec', label: 'Database categories (Lane F)' },
  { id: 'global-db-providers', spec: 'Global Database spec', label: 'Candidate providers/sources (Lane F)' },
  { id: 'global-db-priorities', spec: 'Global Database spec', label: 'Priorities (Lane F)' },
  { id: 'permanent-capabilities', spec: 'Global Database spec', label: 'Permanent capabilities (Lane F)' },
  { id: 'source-hierarchy', spec: 'Global Database spec', label: 'Source hierarchy + schema (Lane E)' },
  { id: 'source-states', spec: 'Global Database spec', label: 'Source states (Lane E)' },
  { id: 'discovery-pipeline', spec: 'Global Database spec', label: 'Universal data discovery pipeline (Lane E)' },
  { id: 'every-hookup-census', spec: 'Owner: every hookup / all databases', label: 'Hookup + database census (denominators separate)' },
  { id: 'connector-families', spec: 'Universal Connector spec', label: 'Connection families + rules (Lane I)' },
  { id: 'connector-auth-classes', spec: 'Universal Connector spec', label: 'Auth classes A-G (Lane I)' },
  { id: 'connector-provider-categories', spec: 'Universal Connector spec', label: 'Provider categories (Lane I)' },
  { id: 'connector-no-api-paths', spec: 'Universal Connector spec', label: 'No-API paths (Lane I)' },
  { id: 'connector-seed-profiles', spec: 'Universal Connector spec', label: 'Seed profiles (Lane I)' },
  { id: 'fallback-factors', spec: 'Universal Connector spec', label: 'Fallback factors + laws (Lane J)' },
  { id: 'routers', spec: 'Universal Connector spec', label: 'API/File/Device routers (Lane J)' },
  { id: 'methods', spec: 'Universal Connector spec', label: 'Methods registry (Lane J)' },
  { id: 'protected-list', spec: 'Universal Connector spec', label: 'Protected list (Lane J)' },
  { id: 'avoid-traps', spec: 'Owner: every hookup', label: 'Avoid / do-not-get traps' },
  { id: 'wallet-seam', spec: 'Owner: every hookup', label: 'Wallet seam only (no connection/creation/execution)' },
  { id: 'device-seams', spec: 'Owner: every hookup', label: 'Device/LAN/Bluetooth/USB authorized-owner-device seams' },
  { id: 'owner-tap-queue', spec: 'Owner: every hookup', label: 'Consolidated owner tap queue (sequenced, faded)' },
];

const I = (section: string, id: string, label: string,
  disposition: ChecklistDisposition, evidence: string,
  note = ''): ChecklistItem => ({
  section, id, label, disposition, evidence, note,
  faded: disposition !== 'WIRED', canExecute: false,
});

export const MISS_NOTHING_CHECKLIST: readonly ChecklistItem[] = [
  /* world-engine-modes */
  I('world-engine-modes', 'realistic', 'Globe mode: realistic', 'WIRED', 'src/world-engine-modes.ts', '9 WIRED / 3 CATALOG / 1 FADED at base'),
  I('world-engine-modes', 'cities', 'Globe mode: cities', 'WIRED', 'src/world-engine-modes.ts', '9 WIRED / 3 CATALOG / 1 FADED at base'),
  I('world-engine-modes', 'cameras', 'Globe mode: cameras', 'WIRED', 'src/world-engine-modes.ts', '9 WIRED / 3 CATALOG / 1 FADED at base'),
  I('world-engine-modes', 'transport', 'Globe mode: transport', 'WIRED', 'src/world-engine-modes.ts', '9 WIRED / 3 CATALOG / 1 FADED at base'),
  I('world-engine-modes', 'aviation', 'Globe mode: aviation', 'WIRED', 'src/world-engine-modes.ts', '9 WIRED / 3 CATALOG / 1 FADED at base'),
  I('world-engine-modes', 'maritime', 'Globe mode: maritime', 'OWED', 'src/world-engine-modes.ts', 'Maritime faded/inert, AIS NOT_CONNECTED'),
  I('world-engine-modes', 'weather', 'Globe mode: weather', 'WIRED', 'src/world-engine-modes.ts', '9 WIRED / 3 CATALOG / 1 FADED at base'),
  I('world-engine-modes', 'earth-activity', 'Globe mode: earth-activity', 'WIRED', 'src/world-engine-modes.ts', '9 WIRED / 3 CATALOG / 1 FADED at base'),
  I('world-engine-modes', 'space', 'Globe mode: space', 'CATALOG', 'src/world-engine-modes.ts', '9 WIRED / 3 CATALOG / 1 FADED at base'),
  I('world-engine-modes', 'economy', 'Globe mode: economy', 'CATALOG', 'src/world-engine-modes.ts', '9 WIRED / 3 CATALOG / 1 FADED at base'),
  I('world-engine-modes', 'dex-cex-world', 'Globe mode: dex-cex-world', 'CATALOG', 'src/world-engine-modes.ts', '9 WIRED / 3 CATALOG / 1 FADED at base'),
  I('world-engine-modes', 'bot-ops', 'Globe mode: bot-ops', 'WIRED', 'src/world-engine-modes.ts', '9 WIRED / 3 CATALOG / 1 FADED at base'),
  I('world-engine-modes', 'gtadwiy', 'Globe mode: gtadwiy', 'WIRED', 'src/world-engine-modes.ts', '9 WIRED / 3 CATALOG / 1 FADED at base'),
  /* world-engine-render */
  I('world-engine-render', 'photoreal', 'Render option: photoreal', 'CATALOG', 'src/world-engine-modes.ts', 'one master Earth, presentation only; photoreal gated tap/quota'),
  I('world-engine-render', '3d', 'Render option: 3d', 'WIRED', 'src/world-engine-modes.ts', 'one master Earth, presentation only; photoreal gated tap/quota'),
  I('world-engine-render', 'electric-blue', 'Render option: electric-blue', 'WIRED', 'src/world-engine-modes.ts', 'one master Earth, presentation only; photoreal gated tap/quota'),
  I('world-engine-render', 'boundary-rule', 'Electric-blue boundaries; red only verified active alert', 'WIRED', 'src/world-engine-modes.ts', ''),
  /* world-engine-engines */
  I('world-engine-engines', 'world', 'Engine: world', 'WIRED', 'src/world-engine-modes.ts', 'same globe; real != simulated; canExecute false'),
  I('world-engine-engines', 'dex-cex', 'Engine: dex-cex', 'CATALOG', 'src/world-engine-modes.ts', 'same globe; real != simulated; canExecute false'),
  I('world-engine-engines', 'star-command', 'Engine: star-command', 'WIRED', 'src/world-engine-modes.ts', 'same globe; real != simulated; canExecute false'),
  /* world-engine-assignments */
  I('world-engine-assignments', 'globe-data', 'Assignment (not identity): globe-data', 'CATALOG', 'src/world-engine-modes.ts', 'STAR + 12 Tribes preserved; any bot, authorized assignment, prepare-only'),
  I('world-engine-assignments', 'cameras', 'Assignment (not identity): cameras', 'CATALOG', 'src/world-engine-modes.ts', 'STAR + 12 Tribes preserved; any bot, authorized assignment, prepare-only'),
  I('world-engine-assignments', 'transport', 'Assignment (not identity): transport', 'CATALOG', 'src/world-engine-modes.ts', 'STAR + 12 Tribes preserved; any bot, authorized assignment, prepare-only'),
  I('world-engine-assignments', 'aviation', 'Assignment (not identity): aviation', 'CATALOG', 'src/world-engine-modes.ts', 'STAR + 12 Tribes preserved; any bot, authorized assignment, prepare-only'),
  I('world-engine-assignments', 'maritime', 'Assignment (not identity): maritime', 'CATALOG', 'src/world-engine-modes.ts', 'STAR + 12 Tribes preserved; any bot, authorized assignment, prepare-only'),
  I('world-engine-assignments', 'weather-earth', 'Assignment (not identity): weather-earth', 'CATALOG', 'src/world-engine-modes.ts', 'STAR + 12 Tribes preserved; any bot, authorized assignment, prepare-only'),
  I('world-engine-assignments', 'space', 'Assignment (not identity): space', 'CATALOG', 'src/world-engine-modes.ts', 'STAR + 12 Tribes preserved; any bot, authorized assignment, prepare-only'),
  I('world-engine-assignments', 'economy-currency', 'Assignment (not identity): economy-currency', 'CATALOG', 'src/world-engine-modes.ts', 'STAR + 12 Tribes preserved; any bot, authorized assignment, prepare-only'),
  I('world-engine-assignments', 'dex-cex-research', 'Assignment (not identity): dex-cex-research', 'CATALOG', 'src/world-engine-modes.ts', 'STAR + 12 Tribes preserved; any bot, authorized assignment, prepare-only'),
  I('world-engine-assignments', 'bot-ops-safety', 'Assignment (not identity): bot-ops-safety', 'CATALOG', 'src/world-engine-modes.ts', 'STAR + 12 Tribes preserved; any bot, authorized assignment, prepare-only'),
  /* world-engine-currency */
  I('world-engine-currency', 'reference', 'Currency class: reference', 'WIRED', 'src/world-engine-modes.ts', 'executable false; reference/display never a tradable quote'),
  I('world-engine-currency', 'live-market', 'Currency class: live-market', 'CATALOG', 'src/world-engine-modes.ts', 'executable false; reference/display never a tradable quote'),
  I('world-engine-currency', 'historical', 'Currency class: historical', 'CATALOG', 'src/world-engine-modes.ts', 'executable false; reference/display never a tradable quote'),
  I('world-engine-currency', 'central-bank', 'Currency class: central-bank', 'CATALOG', 'src/world-engine-modes.ts', 'executable false; reference/display never a tradable quote'),
  I('world-engine-currency', 'crypto', 'Currency class: crypto', 'CATALOG', 'src/world-engine-modes.ts', 'executable false; reference/display never a tradable quote'),
  I('world-engine-currency', 'gtadwiy-fictional', 'Currency class: gtadwiy-fictional', 'CATALOG', 'src/world-engine-modes.ts', 'executable false; reference/display never a tradable quote'),
  /* world-engine-modes */
  I('world-engine-modes', 'ui-wiring', 'World Engine mode selector UI wiring + 360px check', 'OWED', 'docs/WORLD-ENGINE-2026-12-30.md', 'integrator owed; module unimported at base'),
  /* geo-entity-kinds */
  I('geo-entity-kinds', 'region', 'GeoEntity kind: region', 'CATALOG', 'src/world-geo-entity.ts', 'model + per-kind freshness thresholds; producers not yet normalized'),
  I('geo-entity-kinds', 'country', 'GeoEntity kind: country', 'CATALOG', 'src/world-geo-entity.ts', 'model + per-kind freshness thresholds; producers not yet normalized'),
  I('geo-entity-kinds', 'state', 'GeoEntity kind: state', 'CATALOG', 'src/world-geo-entity.ts', 'model + per-kind freshness thresholds; producers not yet normalized'),
  I('geo-entity-kinds', 'city', 'GeoEntity kind: city', 'CATALOG', 'src/world-geo-entity.ts', 'model + per-kind freshness thresholds; producers not yet normalized'),
  I('geo-entity-kinds', 'neighborhood', 'GeoEntity kind: neighborhood', 'CATALOG', 'src/world-geo-entity.ts', 'model + per-kind freshness thresholds; producers not yet normalized'),
  I('geo-entity-kinds', 'place', 'GeoEntity kind: place', 'CATALOG', 'src/world-geo-entity.ts', 'model + per-kind freshness thresholds; producers not yet normalized'),
  I('geo-entity-kinds', 'landmark', 'GeoEntity kind: landmark', 'CATALOG', 'src/world-geo-entity.ts', 'model + per-kind freshness thresholds; producers not yet normalized'),
  I('geo-entity-kinds', 'business', 'GeoEntity kind: business', 'CATALOG', 'src/world-geo-entity.ts', 'model + per-kind freshness thresholds; producers not yet normalized'),
  I('geo-entity-kinds', 'exchange', 'GeoEntity kind: exchange', 'CATALOG', 'src/world-geo-entity.ts', 'model + per-kind freshness thresholds; producers not yet normalized'),
  I('geo-entity-kinds', 'camera', 'GeoEntity kind: camera', 'CATALOG', 'src/world-geo-entity.ts', 'model + per-kind freshness thresholds; producers not yet normalized'),
  I('geo-entity-kinds', 'sensor', 'GeoEntity kind: sensor', 'CATALOG', 'src/world-geo-entity.ts', 'model + per-kind freshness thresholds; producers not yet normalized'),
  I('geo-entity-kinds', 'hazard', 'GeoEntity kind: hazard', 'CATALOG', 'src/world-geo-entity.ts', 'model + per-kind freshness thresholds; producers not yet normalized'),
  /* geo-pipeline */
  I('geo-pipeline', 'source', 'Pipeline stage: SOURCE', 'CATALOG', 'src/world-geo-entity.ts', 'validator derives GLOBE_CURRENT/STALE_LABELLED/CATALOG_ONLY/REFUSED'),
  I('geo-pipeline', 'verification', 'Pipeline stage: VERIFICATION', 'CATALOG', 'src/world-geo-entity.ts', 'validator derives GLOBE_CURRENT/STALE_LABELLED/CATALOG_ONLY/REFUSED'),
  I('geo-pipeline', 'timestamp', 'Pipeline stage: TIMESTAMP', 'CATALOG', 'src/world-geo-entity.ts', 'validator derives GLOBE_CURRENT/STALE_LABELLED/CATALOG_ONLY/REFUSED'),
  I('geo-pipeline', 'normalization', 'Pipeline stage: NORMALIZATION', 'CATALOG', 'src/world-geo-entity.ts', 'validator derives GLOBE_CURRENT/STALE_LABELLED/CATALOG_ONLY/REFUSED'),
  I('geo-pipeline', 'world_engine', 'Pipeline stage: WORLD_ENGINE', 'CATALOG', 'src/world-geo-entity.ts', 'validator derives GLOBE_CURRENT/STALE_LABELLED/CATALOG_ONLY/REFUSED'),
  I('geo-pipeline', 'globe', 'Pipeline stage: GLOBE', 'CATALOG', 'src/world-geo-entity.ts', 'validator derives GLOBE_CURRENT/STALE_LABELLED/CATALOG_ONLY/REFUSED'),
  I('geo-pipeline', 'pocketworld-policy', 'PocketWorld supplementary-not-foundation policy', 'CATALOG', 'src/world-geo-entity.ts', 'aggregator never verifies; simulated/stale verbatim; Windy leg catalog-only'),
  I('geo-pipeline', 'producer-normalization', 'Normalize producers (world-data, one-map, cameras, PocketWorld) into GeoEntity', 'OWED', 'docs/WORLD-GEO-FRESHNESS-2026-12-30.md', ''),
  I('geo-pipeline', 'globe-gate-wiring', 'Globe pin rendering gated on pipeline presentation', 'OWED', 'docs/WORLD-GEO-FRESHNESS-2026-12-30.md', ''),
  /* camera-categories */
  I('camera-categories', 'highway-traffic', 'Camera subject: highway-traffic', 'WIRED', 'src/world-camera-engine.ts', ''),
  I('camera-categories', 'city', 'Camera subject: city', 'WIRED', 'src/world-camera-engine.ts', ''),
  I('camera-categories', 'transit', 'Camera subject: transit', 'OWED', 'src/world-camera-engine.ts', ''),
  I('camera-categories', 'airport', 'Camera subject: airport', 'OWED', 'src/world-camera-engine.ts', ''),
  I('camera-categories', 'harbor-marina', 'Camera subject: harbor-marina', 'CATALOG', 'src/world-camera-engine.ts', ''),
  I('camera-categories', 'beach', 'Camera subject: beach', 'CATALOG', 'src/world-camera-engine.ts', ''),
  I('camera-categories', 'mountain', 'Camera subject: mountain', 'WIRED', 'src/world-camera-engine.ts', 'mountain/weather WIRED_PARTIAL'),
  I('camera-categories', 'national-park', 'Camera subject: national-park', 'TAP_QUEUE', 'src/world-camera-engine.ts', 'national-park: NPS key stored, dated probe owed'),
  I('camera-categories', 'weather', 'Camera subject: weather', 'WIRED', 'src/world-camera-engine.ts', 'mountain/weather WIRED_PARTIAL'),
  I('camera-categories', 'wildlife', 'Camera subject: wildlife', 'CATALOG', 'src/world-camera-engine.ts', ''),
  I('camera-categories', 'construction', 'Camera subject: construction', 'OWED', 'src/world-camera-engine.ts', ''),
  I('camera-categories', 'tourist', 'Camera subject: tourist', 'CATALOG', 'src/world-camera-engine.ts', ''),
  I('camera-categories', 'info-window', 'Camera info window model + validator', 'CATALOG', 'src/world-camera-engine.ts', 'location/country/state/city/feed/source/status + expand/zoom/fullscreen/nearby/return'),
  I('camera-categories', 'status-derivation', 'Status derivation LIVE/NEAR_LIVE/STALE/OFFLINE/UNKNOWN', 'CATALOG', 'src/world-camera-engine.ts', 'still photo NEVER live video'),
  I('camera-categories', 'broken-link', 'Broken-link handling (permanent/transient/gate/signed-expiry)', 'CATALOG', 'src/world-camera-engine.ts', '401/403 gate never routed around'),
  I('camera-categories', 'coverage-179', 'Whole-world traffic coverage 179 = 12 wired + 28 catalog + 10 faded + 129 gap', 'OWED', 'src/gateway-action-census.ts', 'whole-world NOT done; reconcile split into one derived home'),
  /* camera-region-discovery */
  I('camera-region-discovery', 'na', 'Region discovery hunt list: NA', 'OWED', 'src/world-camera-network.ts', 'hunt targets, not coverage'),
  I('camera-region-discovery', 'sa', 'Region discovery hunt list: SA', 'OWED', 'src/world-camera-network.ts', 'hunt targets, not coverage'),
  I('camera-region-discovery', 'eu', 'Region discovery hunt list: EU', 'OWED', 'src/world-camera-network.ts', 'hunt targets, not coverage'),
  I('camera-region-discovery', 'af', 'Region discovery hunt list: AF', 'OWED', 'src/world-camera-network.ts', 'hunt targets, not coverage'),
  I('camera-region-discovery', 'as', 'Region discovery hunt list: AS', 'OWED', 'src/world-camera-network.ts', 'hunt targets, not coverage'),
  I('camera-region-discovery', 'oc', 'Region discovery hunt list: OC', 'OWED', 'src/world-camera-network.ts', 'hunt targets, not coverage'),
  I('camera-region-discovery', 'an', 'Region discovery hunt list: AN', 'OWED', 'src/world-camera-network.ts', 'hunt targets, not coverage'),
  /* media-library-kinds */
  I('media-library-kinds', 'satellite', 'Media kind: SATELLITE', 'CATALOG', 'src/world-camera-network.ts', 'dated, never LIVE; licence UNKNOWN = faded/inert'),
  I('media-library-kinds', 'street_level', 'Media kind: STREET_LEVEL', 'CATALOG', 'src/world-camera-network.ts', 'dated, never LIVE; licence UNKNOWN = faded/inert'),
  I('media-library-kinds', 'historical', 'Media kind: HISTORICAL', 'CATALOG', 'src/world-camera-network.ts', 'dated, never LIVE; licence UNKNOWN = faded/inert'),
  I('media-library-kinds', 'landmark', 'Media kind: LANDMARK', 'CATALOG', 'src/world-camera-network.ts', 'dated, never LIVE; licence UNKNOWN = faded/inert'),
  I('media-library-kinds', 'webcam_still', 'Media kind: WEBCAM_STILL', 'CATALOG', 'src/world-camera-network.ts', 'dated, never LIVE; licence UNKNOWN = faded/inert'),
  I('media-library-kinds', 'terrain', 'Media kind: TERRAIN', 'CATALOG', 'src/world-camera-network.ts', 'dated, never LIVE; licence UNKNOWN = faded/inert'),
  I('media-library-kinds', 'user_authorized', 'Media kind: USER_AUTHORIZED', 'CATALOG', 'src/world-camera-network.ts', 'dated, never LIVE; licence UNKNOWN = faded/inert'),
  I('media-library-kinds', 'panorama_360', 'Media kind: PANORAMA_360', 'CATALOG', 'src/world-camera-network.ts', 'dated, never LIVE; licence UNKNOWN = faded/inert'),
  I('media-library-kinds', 'per-camera-record', 'Per-camera record + public-authorized-only validator', 'CATALOG', 'src/world-camera-network.ts', 'zero new rows catalogued; schema + validator only'),
  /* camera-refused */
  I('camera-refused', 'private_cctv', 'Refused camera access: PRIVATE_CCTV', 'AVOID', 'src/world-camera-network.ts', 'REFUSED, never catalogued; credential URLs refused'),
  I('camera-refused', 'private_residential', 'Refused camera access: PRIVATE_RESIDENTIAL', 'AVOID', 'src/world-camera-network.ts', 'REFUSED, never catalogued; credential URLs refused'),
  I('camera-refused', 'enforcement', 'Refused camera access: ENFORCEMENT', 'AVOID', 'src/world-camera-network.ts', 'REFUSED, never catalogued; credential URLs refused'),
  I('camera-refused', 'credential_gated', 'Refused camera access: CREDENTIAL_GATED', 'AVOID', 'src/world-camera-network.ts', 'REFUSED, never catalogued; credential URLs refused'),
  I('camera-refused', 'unknown_access', 'Refused camera access: UNKNOWN_ACCESS', 'AVOID', 'src/world-camera-network.ts', 'REFUSED, never catalogued; credential URLs refused'),
  /* media-library-kinds */
  I('media-library-kinds', 'media-wiring', 'Normalize registry/town rows + 25-photo pack into records; UI wiring', 'OWED', 'docs/WORLD-CAMERA-NETWORK-MEDIA-2026-12-30.md', ''),
  /* dex-cex-areas */
  I('dex-cex-areas', 'networks', 'DEX/CEX area: Networks / Chains', 'OWED', 'src/dex-cex-operational-areas.ts', 'WORKSPACE_ONLY_GAP: promotion needs owner ruling, never invented taxonomy'),
  I('dex-cex-areas', 'tokens', 'DEX/CEX area: Tokens / Assets', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'exchanges', 'DEX/CEX area: Exchanges (DEX + CEX venues)', 'OWED', 'src/dex-cex-operational-areas.ts', 'WORKSPACE_ONLY_GAP: promotion needs owner ruling, never invented taxonomy'),
  I('dex-cex-areas', 'trading', 'DEX/CEX area: Trading', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'swapping', 'DEX/CEX area: Swapping', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'arbitrage', 'DEX/CEX area: Arbitrage', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'lp', 'DEX/CEX area: Liquidity Provision (LP)', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'yield', 'DEX/CEX area: Yield / Farming', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'staking', 'DEX/CEX area: Staking', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'restaking', 'DEX/CEX area: Restaking', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'lending', 'DEX/CEX area: Lending', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'borrowing', 'DEX/CEX area: Borrowing', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'derivatives', 'DEX/CEX area: Derivatives', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'structured', 'DEX/CEX area: Structured Products / Credit', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'yield-trading', 'DEX/CEX area: Yield Trading', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'vaults', 'DEX/CEX area: Vaults', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'routing', 'DEX/CEX area: Routing / Bridges / Aggregation', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'mining', 'DEX/CEX area: Mining', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'validators', 'DEX/CEX area: Validators / Nodes', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'infra', 'DEX/CEX area: Infrastructure (MEV / Modular / ZK / RPC)', 'OWED', 'src/dex-cex-operational-areas.ts', 'FAMILY_ONLY_GAP: promotion needs owner ruling, never invented taxonomy'),
  I('dex-cex-areas', 'rwa', 'DEX/CEX area: RWA', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'nft', 'DEX/CEX area: NFT / NFT-Fi', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'insurance', 'DEX/CEX area: Insurance', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'governance', 'DEX/CEX area: Governance / DAO', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'depin', 'DEX/CEX area: DePIN', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'deai', 'DEX/CEX area: DeAI', 'OWED', 'src/dex-cex-operational-areas.ts', 'WORKSPACE_ONLY_GAP: promotion needs owner ruling, never invented taxonomy'),
  I('dex-cex-areas', 'prediction', 'DEX/CEX area: Prediction Markets', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'oracles', 'DEX/CEX area: Oracles', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'gamefi', 'DEX/CEX area: GameFi', 'OWED', 'src/dex-cex-operational-areas.ts', 'FAMILY_ONLY_GAP: promotion needs owner ruling, never invented taxonomy'),
  I('dex-cex-areas', 'socialfi', 'DEX/CEX area: SocialFi', 'OWED', 'src/dex-cex-operational-areas.ts', 'FAMILY_ONLY_GAP: promotion needs owner ruling, never invented taxonomy'),
  I('dex-cex-areas', 'btcfi', 'DEX/CEX area: BTCFi', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'faded/inert NOT_CONNECTED, canExecute false'),
  I('dex-cex-areas', 'identity', 'DEX/CEX area: Identity / Privacy', 'OWED', 'src/dex-cex-operational-areas.ts', 'FAMILY_ONLY_GAP: promotion needs owner ruling, never invented taxonomy'),
  I('dex-cex-areas', 'security', 'DEX/CEX area: Security', 'OWED', 'src/dex-cex-operational-areas.ts', 'WORKSPACE_ONLY_GAP: promotion needs owner ruling, never invented taxonomy'),
  I('dex-cex-areas', 'risk', 'DEX/CEX area: Risk', 'OWED', 'src/dex-cex-operational-areas.ts', 'WORKSPACE_ONLY_GAP: promotion needs owner ruling, never invented taxonomy'),
  I('dex-cex-areas', 'portfolio', 'DEX/CEX area: Portfolio / Positions', 'OWED', 'src/dex-cex-operational-areas.ts', 'WORKSPACE_ONLY_GAP: promotion needs owner ruling, never invented taxonomy'),
  I('dex-cex-areas', 'canonical-28-60', 'Canonical 28 families / 60 majors (UNVERIFIED import)', 'CATALOG', 'src/encyclopedia-core.ts', ''),
  I('dex-cex-areas', 'screen-wiring', 'Wire 35-area navigation into DEX and CEX World screen', 'OWED', 'docs/DEX-CEX-AREAS-2026-12-30.md', ''),
  /* dexdb-entity-types */
  I('dexdb-entity-types', 'network', 'DEX/CEX entity type: network', 'CATALOG', 'src/global-news-dexdb.ts', 'faded/inert NOT_CONNECTED; decentralized location null (no-false-location law)'),
  I('dexdb-entity-types', 'token', 'DEX/CEX entity type: token', 'CATALOG', 'src/global-news-dexdb.ts', 'faded/inert NOT_CONNECTED; decentralized location null (no-false-location law)'),
  I('dexdb-entity-types', 'exchange', 'DEX/CEX entity type: exchange', 'CATALOG', 'src/global-news-dexdb.ts', 'faded/inert NOT_CONNECTED; decentralized location null (no-false-location law)'),
  I('dexdb-entity-types', 'dex-venue', 'DEX/CEX entity type: dex-venue', 'CATALOG', 'src/global-news-dexdb.ts', 'faded/inert NOT_CONNECTED; decentralized location null (no-false-location law)'),
  I('dexdb-entity-types', 'pool', 'DEX/CEX entity type: pool', 'CATALOG', 'src/global-news-dexdb.ts', 'faded/inert NOT_CONNECTED; decentralized location null (no-false-location law)'),
  I('dexdb-entity-types', 'pair', 'DEX/CEX entity type: pair', 'CATALOG', 'src/global-news-dexdb.ts', 'faded/inert NOT_CONNECTED; decentralized location null (no-false-location law)'),
  I('dexdb-entity-types', 'strategy', 'DEX/CEX entity type: strategy', 'CATALOG', 'src/global-news-dexdb.ts', 'faded/inert NOT_CONNECTED; decentralized location null (no-false-location law)'),
  I('dexdb-entity-types', 'bot', 'DEX/CEX entity type: bot', 'CATALOG', 'src/global-news-dexdb.ts', 'faded/inert NOT_CONNECTED; decentralized location null (no-false-location law)'),
  I('dexdb-entity-types', 'risk', 'DEX/CEX entity type: risk', 'CATALOG', 'src/global-news-dexdb.ts', 'faded/inert NOT_CONNECTED; decentralized location null (no-false-location law)'),
  I('dexdb-entity-types', 'incident', 'DEX/CEX entity type: incident', 'CATALOG', 'src/global-news-dexdb.ts', 'faded/inert NOT_CONNECTED; decentralized location null (no-false-location law)'),
  I('dexdb-entity-types', 'oracle', 'DEX/CEX entity type: oracle', 'CATALOG', 'src/global-news-dexdb.ts', 'faded/inert NOT_CONNECTED; decentralized location null (no-false-location law)'),
  I('dexdb-entity-types', 'bridge', 'DEX/CEX entity type: bridge', 'CATALOG', 'src/global-news-dexdb.ts', 'faded/inert NOT_CONNECTED; decentralized location null (no-false-location law)'),
  I('dexdb-entity-types', 'validator', 'DEX/CEX entity type: validator', 'CATALOG', 'src/global-news-dexdb.ts', 'faded/inert NOT_CONNECTED; decentralized location null (no-false-location law)'),
  I('dexdb-entity-types', 'miner', 'DEX/CEX entity type: miner', 'CATALOG', 'src/global-news-dexdb.ts', 'faded/inert NOT_CONNECTED; decentralized location null (no-false-location law)'),
  I('dexdb-entity-types', 'governance', 'DEX/CEX entity type: governance', 'CATALOG', 'src/global-news-dexdb.ts', 'faded/inert NOT_CONNECTED; decentralized location null (no-false-location law)'),
  I('dexdb-entity-types', 'insurance', 'DEX/CEX entity type: insurance', 'CATALOG', 'src/global-news-dexdb.ts', 'faded/inert NOT_CONNECTED; decentralized location null (no-false-location law)'),
  I('dexdb-entity-types', 'rwa', 'DEX/CEX entity type: rwa', 'CATALOG', 'src/global-news-dexdb.ts', 'faded/inert NOT_CONNECTED; decentralized location null (no-false-location law)'),
  I('dexdb-entity-types', 'nft', 'DEX/CEX entity type: nft', 'CATALOG', 'src/global-news-dexdb.ts', 'faded/inert NOT_CONNECTED; decentralized location null (no-false-location law)'),
  I('dexdb-entity-types', 'identity', 'DEX/CEX entity type: identity', 'CATALOG', 'src/global-news-dexdb.ts', 'faded/inert NOT_CONNECTED; decentralized location null (no-false-location law)'),
  I('dexdb-entity-types', 'portfolio', 'DEX/CEX entity type: portfolio', 'CATALOG', 'src/global-news-dexdb.ts', 'faded/inert NOT_CONNECTED; decentralized location null (no-false-location law)'),
  I('dexdb-entity-types', 'relations-83', '83 typed relations graph (connected, no self-relations)', 'CATALOG', 'src/global-news-dexdb.ts', ''),
  I('dexdb-entity-types', 'seed-empty', 'DEXDB entity seed records (empty = NO_DATA)', 'OWED', 'src/global-news-dexdb.ts', 'records arrive via discovery gates, never hand-seeded'),
  /* global-news-modules */
  I('global-news-modules', 'local-news-chain', 'News module: local-news-chain', 'WIRED', 'src/local-news.ts', ''),
  I('global-news-modules', 'town-media', 'News module: town-media', 'WIRED', 'src/town-media.ts', ''),
  I('global-news-modules', 'guardian', 'News module: guardian', 'TAP_QUEUE', 'src/api-fallback-lanes/lane-06-guardian.ts', 'key stored untested, probe owed'),
  I('global-news-modules', 'gnews', 'News module: gnews', 'TAP_QUEUE', 'src/api-fallback-lanes/lane-07-gnews.ts', ''),
  I('global-news-modules', 'mediastack', 'News module: mediastack', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', ''),
  I('global-news-modules', 'nyt', 'News module: nyt', 'TAP_QUEUE', 'src/api-fallback-lanes/lane-08-nyt.ts', ''),
  I('global-news-modules', 'patch-local', 'News module: patch-local', 'CATALOG', 'src/local-news.ts', ''),
  I('global-news-modules', 'newsapi', 'News module: newsapi', 'AVOID', 'src/api-acquisition-registry.ts', 'dev-only terms, never queue'),
  /* global-news-subjects */
  I('global-news-subjects', 'politics', 'News subject: politics', 'CATALOG', 'src/global-news-dexdb.ts', ''),
  I('global-news-subjects', 'economy', 'News subject: economy', 'CATALOG', 'src/global-news-dexdb.ts', ''),
  I('global-news-subjects', 'markets-crypto', 'News subject: markets-crypto', 'CATALOG', 'src/global-news-dexdb.ts', ''),
  I('global-news-subjects', 'weather-climate', 'News subject: weather-climate', 'CATALOG', 'src/global-news-dexdb.ts', ''),
  I('global-news-subjects', 'disaster', 'News subject: disaster', 'CATALOG', 'src/global-news-dexdb.ts', ''),
  I('global-news-subjects', 'health', 'News subject: health', 'CATALOG', 'src/global-news-dexdb.ts', ''),
  I('global-news-subjects', 'science-tech', 'News subject: science-tech', 'CATALOG', 'src/global-news-dexdb.ts', ''),
  I('global-news-subjects', 'transport', 'News subject: transport', 'CATALOG', 'src/global-news-dexdb.ts', ''),
  I('global-news-subjects', 'energy', 'News subject: energy', 'CATALOG', 'src/global-news-dexdb.ts', ''),
  I('global-news-subjects', 'conflict-security', 'News subject: conflict-security', 'CATALOG', 'src/global-news-dexdb.ts', ''),
  I('global-news-subjects', 'crime-justice', 'News subject: crime-justice', 'CATALOG', 'src/global-news-dexdb.ts', ''),
  I('global-news-subjects', 'education', 'News subject: education', 'CATALOG', 'src/global-news-dexdb.ts', ''),
  I('global-news-subjects', 'culture-sport', 'News subject: culture-sport', 'CATALOG', 'src/global-news-dexdb.ts', ''),
  I('global-news-subjects', 'environment', 'News subject: environment', 'CATALOG', 'src/global-news-dexdb.ts', ''),
  I('global-news-subjects', 'local-government', 'News subject: local-government', 'CATALOG', 'src/global-news-dexdb.ts', ''),
  I('global-news-subjects', 'other', 'News subject: other', 'CATALOG', 'src/global-news-dexdb.ts', ''),
  /* global-news-claims */
  I('global-news-claims', 'unverified', 'Claim status: UNVERIFIED', 'CATALOG', 'src/global-news-dexdb.ts', 'news is not a verified fact; no VERIFIED state exists'),
  I('global-news-claims', 'corroborated', 'Claim status: CORROBORATED', 'CATALOG', 'src/global-news-dexdb.ts', 'news is not a verified fact; no VERIFIED state exists'),
  I('global-news-claims', 'disputed', 'Claim status: DISPUTED', 'CATALOG', 'src/global-news-dexdb.ts', 'news is not a verified fact; no VERIFIED state exists'),
  /* global-news-licence */
  I('global-news-licence', 'link_out_headline', 'News licence mode: LINK_OUT_HEADLINE', 'CATALOG', 'src/global-news-dexdb.ts', 'default link-out; full text only licensed/public-domain'),
  I('global-news-licence', 'licensed_full_text', 'News licence mode: LICENSED_FULL_TEXT', 'CATALOG', 'src/global-news-dexdb.ts', 'default link-out; full text only licensed/public-domain'),
  I('global-news-licence', 'public_domain', 'News licence mode: PUBLIC_DOMAIN', 'CATALOG', 'src/global-news-dexdb.ts', 'default link-out; full text only licensed/public-domain'),
  I('global-news-licence', 'unknown_link_out_only', 'News licence mode: UNKNOWN_LINK_OUT_ONLY', 'CATALOG', 'src/global-news-dexdb.ts', 'default link-out; full text only licensed/public-domain'),
  /* global-news-modules */
  I('global-news-modules', 'record-filter-model', 'Geo-linked news record + filter (country/city/subject/source/language/time)', 'CATALOG', 'src/global-news-dexdb.ts', ''),
  I('global-news-modules', 'seed-and-normalizers', 'News seed empty NO_DATA; GDELT/RSS/Guardian normalizers + screen wiring', 'OWED', 'docs/GLOBAL-NEWS-DEXDB-2026-12-30.md', ''),
  /* global-db-categories */
  I('global-db-categories', 'geographic', 'Database category: Geographic', 'WIRED', 'src/global-database-categories.ts', 'No single geo hierarchy join across categories yet (capability 2).'),
  /* global-db-providers */
  I('global-db-providers', 'geographic--openstreetmap-nominatim-overpass', 'Geographic: OpenStreetMap + Nominatim + Overpass', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless, tile/usage policy; licence: ODbL, © OpenStreetMap contributors'),
  I('global-db-providers', 'geographic--natural-earth-vendored', 'Geographic: Natural Earth (vendored)', 'WIRED', 'src/global-database-categories.ts', 'auth: none, in-repo; licence: public domain'),
  I('global-db-providers', 'geographic--geonames', 'Geographic: GeoNames', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: free account/username; licence: UNKNOWN in repo (verify before use)'),
  I('global-db-providers', 'geographic--overture-maps-places', 'Geographic: Overture Maps places', 'OWED', 'src/global-database-categories.ts', 'auth: keyless bulk; licence: UNKNOWN in repo'),
  /* global-db-categories */
  I('global-db-categories', 'camera', 'Database category: Camera', 'WIRED', 'src/global-database-categories.ts', '129/179 traffic gap countries; whole-world NOT done.'),
  /* global-db-providers */
  I('global-db-providers', 'camera--gov-dot-511-still-feeds-drivebc-nycdot-caltrans-udot', 'Camera: Gov DOT / 511 still feeds (DriveBC, NYCDOT, Caltrans, UDOT…)', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless mostly; licence: per-agency terms; UNKNOWN where unrecorded'),
  I('global-db-providers', 'camera--windy-webcams', 'Camera: Windy Webcams', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: free key (keyed); licence: Windy Webcams free-tier terms: link-back, visible credit, no cache/archive, stills never live video; trap: Keyed = faded/inert until key leg proven in current build; Pro tier trap (provider-hookups).'),
  I('global-db-providers', 'camera--skyline-webcams', 'Camera: Skyline Webcams', 'CATALOG', 'src/global-database-categories.ts', 'auth: UNKNOWN; licence: UNKNOWN — licence unverified; trap: Licence unverified: link-out/catalog only, never embed-as-ours.'),
  I('global-db-providers', 'camera--earthcam', 'Camera: EarthCam', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: paid licence; licence: UNKNOWN — licence unverified; repo: no API, embed needs paid licence; trap: Licence unverified: faded until licensed path ruled.'),
  /* global-db-categories */
  I('global-db-categories', 'photography', 'Database category: Photography', 'WIRED', 'src/global-database-categories.ts', 'No media library with per-item licence ledger yet (capability 4).'),
  /* global-db-providers */
  I('global-db-providers', 'photography--wikimedia-commons', 'Photography: Wikimedia Commons', 'OWED', 'src/global-database-categories.ts', 'auth: keyless MediaWiki; licence: per-file licence + author; null = UNKNOWN'),
  I('global-db-providers', 'photography--openverse', 'Photography: Openverse', 'WIRED', 'src/global-database-categories.ts', 'auth: anonymous/keyless; licence: per-work CC as reported; Openverse does not verify licence'),
  I('global-db-providers', 'photography--flickr', 'Photography: Flickr', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: API key; licence: per-photo licence — check every photo, never blanket; trap: Licence is per-photo; some photos all-rights-reserved.'),
  I('global-db-providers', 'photography--panoramax', 'Photography: Panoramax', 'OWED', 'src/global-database-categories.ts', 'auth: keyless; licence: UNKNOWN in repo'),
  /* global-db-categories */
  I('global-db-categories', 'satellite', 'Database category: Satellite', 'WIRED', 'src/global-database-categories.ts', 'No free live satellite; still = NEAR-LIVE/dated, never LIVE VIDEO.'),
  /* global-db-providers */
  I('global-db-providers', 'satellite--nasa-gibs-goes-geocolor', 'Satellite: NASA GIBS / GOES GeoColor', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless; licence: NASA public'),
  I('global-db-providers', 'satellite--esri-world-imagery', 'Satellite: Esri World Imagery', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless tiles; licence: Esri/Maxar/Earthstar attribution, display only'),
  I('global-db-providers', 'satellite--cesium-ion', 'Satellite: Cesium ion', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: owner token; licence: Cesium ion terms, Community quota step-down never charge'),
  I('global-db-providers', 'satellite--copernicus-sentinel-stac', 'Satellite: Copernicus / Sentinel STAC', 'OWED', 'src/global-database-categories.ts', 'auth: UNKNOWN; licence: UNKNOWN in repo'),
  /* global-db-categories */
  I('global-db-categories', 'weather', 'Database category: Weather', 'WIRED', 'src/global-database-categories.ts', 'Official alerts strongest US/EU; gaps elsewhere named, not filled.'),
  /* global-db-providers */
  I('global-db-providers', 'weather--open-meteo', 'Weather: Open-Meteo', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless; licence: noncommercial licence label (repo)'),
  I('global-db-providers', 'weather--nws-api-weather-gov', 'Weather: NWS api.weather.gov', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless, User-Agent; licence: public domain'),
  I('global-db-providers', 'weather--rainviewer-radar', 'Weather: RainViewer radar', 'CATALOG', 'src/global-database-categories.ts', 'auth: keyless; licence: UNKNOWN in repo'),
  I('global-db-providers', 'weather--windy-weather', 'Weather: Windy weather', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: keyed; licence: UNKNOWN in repo for weather API (webcam terms separate); trap: Keyed = faded; do not confuse with Windy Webcams terms.'),
  /* global-db-categories */
  I('global-db-categories', 'aviation', 'Database category: Aviation', 'WIRED', 'src/global-database-categories.ts', 'Receiver coverage holes = NO_DATA, never invented aircraft.'),
  /* global-db-providers */
  I('global-db-providers', 'aviation--adsb-lol', 'Aviation: adsb.lol', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless, ~500/day/IP; licence: personal use (repo)'),
  I('global-db-providers', 'aviation--opensky-network', 'Aviation: OpenSky Network', 'OWED', 'src/global-database-categories.ts', 'auth: anonymous limited / account; licence: research/personal terms (repo)'),
  I('global-db-providers', 'aviation--ads-b-exchange', 'Aviation: ADS-B Exchange', 'OWED', 'src/global-database-categories.ts', 'auth: UNKNOWN; licence: UNKNOWN in repo — terms must be checked before any use; trap: Terms trap: commercial/licence terms unverified — DISCOVERED only, never foundation.'),
  /* global-db-categories */
  I('global-db-categories', 'maritime', 'Database category: Maritime', 'WIRED', 'src/global-database-categories.ts', 'Global keyless AIS does not exist in repo evidence; Baltic wired, rest NO_DATA.'),
  /* global-db-providers */
  I('global-db-providers', 'maritime--digitraffic-ais-fintraffic', 'Maritime: Digitraffic AIS (Fintraffic)', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless; licence: CC BY 4.0 Fintraffic'),
  I('global-db-providers', 'maritime--aisstream', 'Maritime: AISStream', 'AVOID', 'src/global-database-categories.ts', 'auth: API key; licence: provider terms; trap: Ends Dec 31 2026 — DO NOT GET, never foundation/fallback. Pre-2027 AIS counts stale after shrink.'),
  I('global-db-providers', 'maritime--marinetraffic', 'Maritime: MarineTraffic', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: keyed/paid tiers; licence: UNKNOWN in repo; trap: Keyed = faded; no key fetch without owner ruling.'),
  I('global-db-providers', 'maritime--aishub-open-waters', 'Maritime: AISHub / Open Waters', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: keyed; licence: UNKNOWN in repo'),
  /* global-db-categories */
  I('global-db-categories', 'transport', 'Database category: Transport', 'WIRED', 'src/global-database-categories.ts', 'No global transit truth; per-city feeds or NO_DATA.'),
  /* global-db-providers */
  I('global-db-providers', 'transport--mobility-database-gtfs-agency-gtfs-rt-mta-tfl-sncf', 'Transport: Mobility Database GTFS / agency GTFS-RT (MTA, TfL, SNCF…)', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless mostly, some keys; licence: per-agency terms'),
  I('global-db-providers', 'transport--digitraffic-trains-roads-finland', 'Transport: Digitraffic trains/roads (Finland)', 'CATALOG', 'src/global-database-categories.ts', 'auth: keyless; licence: CC BY 4.0 Fintraffic (AIS row evidence; rail licence UNKNOWN in repo)'),
  I('global-db-providers', 'transport--511-dot-incident-feeds', 'Transport: 511 / DOT incident feeds', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: mixed; licence: per-state terms; 511NY approval-required'),
  /* global-db-categories */
  I('global-db-categories', 'news', 'Database category: News', 'WIRED', 'src/global-database-categories.ts', 'Local chains incomplete per country; GDELT/world fallback named as fallback.'),
  /* global-db-providers */
  I('global-db-providers', 'news--gdelt', 'News: GDELT', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless; licence: UNKNOWN licence detail in repo; keyless leg in use'),
  I('global-db-providers', 'news--official-rss-papers-tv-gov', 'News: Official RSS (papers/TV/gov)', 'CATALOG', 'src/global-database-categories.ts', 'auth: keyless; licence: publisher terms; headline/link-out'),
  I('global-db-providers', 'news--guardian-api', 'News: Guardian API', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: free key, owner tap; licence: UNKNOWN in repo until key leg tested'),
  I('global-db-providers', 'news--newsapi-org', 'News: NewsAPI.org', 'AVOID', 'src/global-database-categories.ts', 'auth: free key; licence: dev-only terms, no production (repo); trap: DO-NOT-GET: free tier is a dev-only trap; never queue.'),
  /* global-db-categories */
  I('global-db-categories', 'business', 'Database category: Business', 'WIRED', 'src/global-database-categories.ts', 'Company-level global registry is a gap; macro legs wired only.'),
  /* global-db-providers */
  I('global-db-providers', 'business--fred-fred-csv-keyless-fred-series-keyed', 'Business: FRED (fred.csv keyless / fred.series keyed)', 'WIRED', 'src/global-database-categories.ts', 'auth: csv keyless; series key stored; licence: UNKNOWN licence detail in repo'),
  I('global-db-providers', 'business--bls-series', 'Business: BLS series', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless leg; licence: UNKNOWN in repo'),
  I('global-db-providers', 'business--sec-edgar-company-filings', 'Business: SEC EDGAR / company filings', 'OWED', 'src/global-database-categories.ts', 'auth: keyless, UA rules; licence: UNKNOWN in repo'),
  I('global-db-providers', 'business--opencorporates', 'Business: OpenCorporates', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: keyed; licence: UNKNOWN in repo'),
  /* global-db-categories */
  I('global-db-categories', 'government', 'Database category: Government', 'CATALOG', 'src/global-database-categories.ts', 'Non-US government data mostly catalog/gap, not wired.'),
  /* global-db-providers */
  I('global-db-providers', 'government--congress-gov', 'Government: Congress.gov', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: key stored, untested; licence: UNKNOWN in repo'),
  I('global-db-providers', 'government--census-acs', 'Government: Census ACS', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: key stored, untested; licence: UNKNOWN in repo'),
  I('global-db-providers', 'government--data-gov-socrata-city-portals-nyc-open-data', 'Government: data.gov / Socrata city portals (NYC Open Data)', 'CATALOG', 'src/global-database-categories.ts', 'auth: keyless / optional token; licence: NYC open data terms (repo); others per-portal UNKNOWN'),
  I('global-db-providers', 'government--courtlistener', 'Government: CourtListener', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: free account; licence: UNKNOWN in repo'),
  /* global-db-categories */
  I('global-db-categories', 'environment', 'Database category: Environment', 'WIRED', 'src/global-database-categories.ts', 'Air-quality leg faded until dated probe; station gaps = NO_DATA.'),
  /* global-db-providers */
  I('global-db-providers', 'environment--openaq', 'Environment: OpenAQ', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: key stored, untested; licence: UNKNOWN in repo'),
  I('global-db-providers', 'environment--usgs-water-volcano-hans', 'Environment: USGS water / volcano HANS', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless; licence: UNKNOWN licence detail in repo; US gov source'),
  I('global-db-providers', 'environment--nasa-firms-fires', 'Environment: NASA FIRMS fires', 'WIRED', 'src/global-database-categories.ts', 'auth: keyed leg recorded-live; licence: UNKNOWN licence detail in repo'),
  I('global-db-providers', 'environment--copernicus-atmosphere-cams', 'Environment: Copernicus Atmosphere / CAMS', 'OWED', 'src/global-database-categories.ts', 'auth: UNKNOWN; licence: UNKNOWN in repo'),
  /* global-db-categories */
  I('global-db-categories', 'disaster', 'Database category: Disaster', 'WIRED', 'src/global-database-categories.ts', 'Local emergency feeds vary; official only, gaps named.'),
  /* global-db-providers */
  I('global-db-providers', 'disaster--gdacs', 'Disaster: GDACS', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless; licence: UNKNOWN licence detail in repo'),
  I('global-db-providers', 'disaster--usgs-earthquakes', 'Disaster: USGS earthquakes', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless; licence: UNKNOWN licence detail in repo; US gov source'),
  I('global-db-providers', 'disaster--nasa-eonet', 'Disaster: NASA EONET', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless; licence: UNKNOWN in repo'),
  I('global-db-providers', 'disaster--reliefweb', 'Disaster: ReliefWeb', 'OWED', 'src/global-database-categories.ts', 'auth: keyless/appname; licence: UNKNOWN in repo'),
  /* global-db-categories */
  I('global-db-categories', 'energy', 'Database category: Energy', 'TAP_QUEUE', 'src/global-database-categories.ts', 'No live grid truth wired; keyed legs faded until probes.'),
  /* global-db-providers */
  I('global-db-providers', 'energy--eia', 'Energy: EIA', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: key stored, untested; licence: UNKNOWN in repo'),
  I('global-db-providers', 'energy--nrel', 'Energy: NREL', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: key stored, untested; licence: UNKNOWN in repo'),
  I('global-db-providers', 'energy--openchargemap', 'Energy: OpenChargeMap', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: free key queue; licence: UNKNOWN in repo'),
  I('global-db-providers', 'energy--entso-e-grid-operators', 'Energy: ENTSO-E / grid operators', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: keyed/token; licence: UNKNOWN in repo'),
  /* global-db-categories */
  I('global-db-categories', 'health', 'Database category: Health', 'WIRED', 'src/global-database-categories.ts', 'No personal health data ever; public stats only, mostly gap.'),
  /* global-db-providers */
  I('global-db-providers', 'health--openfda-enforcement', 'Health: openFDA enforcement', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless; licence: UNKNOWN in repo'),
  I('global-db-providers', 'health--pubmed-e-utilities', 'Health: PubMed E-utilities', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless; licence: UNKNOWN in repo'),
  I('global-db-providers', 'health--who-data-gho', 'Health: WHO data / GHO', 'OWED', 'src/global-database-categories.ts', 'auth: keyless claimed, unverified; licence: UNKNOWN in repo'),
  I('global-db-providers', 'health--cdc-wonder-data-cdc-gov', 'Health: CDC WONDER / data.cdc.gov', 'OWED', 'src/global-database-categories.ts', 'auth: keyless Socrata claimed, unverified; licence: UNKNOWN in repo'),
  /* global-db-categories */
  I('global-db-categories', 'education', 'Database category: Education', 'WIRED', 'src/global-database-categories.ts', 'Education stats are a discovered gap, not wired.'),
  /* global-db-providers */
  I('global-db-providers', 'education--open-library', 'Education: Open Library', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless; licence: catalogue metadata; licence UNKNOWN in repo'),
  I('global-db-providers', 'education--unesco-uis', 'Education: UNESCO UIS', 'OWED', 'src/global-database-categories.ts', 'auth: UNKNOWN; licence: UNKNOWN in repo'),
  I('global-db-providers', 'education--world-bank-edstats-wdi', 'Education: World Bank EdStats / WDI', 'OWED', 'src/global-database-categories.ts', 'auth: keyless claimed, unverified; licence: UNKNOWN in repo'),
  I('global-db-providers', 'education--internet-archive', 'Education: Internet Archive', 'CATALOG', 'src/global-database-categories.ts', 'auth: keyless search leg named; licence: per-item licence UNKNOWN'),
  /* global-db-categories */
  I('global-db-categories', 'tourism', 'Database category: Tourism', 'TAP_QUEUE', 'src/global-database-categories.ts', 'Tourism cams link-out only; no global POI truth wired.'),
  /* global-db-providers */
  I('global-db-providers', 'tourism--nps-parks-api', 'Tourism: NPS parks API', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: key stored, untested; licence: UNKNOWN in repo'),
  I('global-db-providers', 'tourism--ridb-recreation-gov', 'Tourism: RIDB recreation.gov', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: phone-required signup, blocked; licence: UNKNOWN in repo'),
  I('global-db-providers', 'tourism--wikivoyage', 'Tourism: Wikivoyage', 'OWED', 'src/global-database-categories.ts', 'auth: keyless; licence: CC licence claimed generally; UNKNOWN in repo'),
  I('global-db-providers', 'tourism--opentripmap', 'Tourism: OpenTripMap', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: keyed; licence: UNKNOWN in repo'),
  /* global-db-categories */
  I('global-db-categories', 'sports', 'Database category: Sports', 'CATALOG', 'src/global-database-categories.ts', 'No dated sports probe yet; scores never invented.'),
  /* global-db-providers */
  I('global-db-providers', 'sports--openf1', 'Sports: OpenF1', 'OWED', 'src/global-database-categories.ts', 'auth: keyless leg configured; licence: UNKNOWN in repo'),
  I('global-db-providers', 'sports--jolpica-f1', 'Sports: Jolpica F1', 'OWED', 'src/global-database-categories.ts', 'auth: keyless leg configured; licence: UNKNOWN in repo'),
  I('global-db-providers', 'sports--thesportsdb', 'Sports: TheSportsDB', 'CATALOG', 'src/global-database-categories.ts', 'auth: keyless/free key; licence: UNKNOWN in repo'),
  I('global-db-providers', 'sports--nhl-mlb-official-stats-apis', 'Sports: NHL / MLB official stats APIs', 'CATALOG', 'src/global-database-categories.ts', 'auth: keyless claimed, unverified; licence: UNKNOWN in repo'),
  /* global-db-categories */
  I('global-db-categories', 'science', 'Database category: Science', 'WIRED', 'src/global-database-categories.ts', '429 = hard stop; no fallback hop invented.'),
  /* global-db-providers */
  I('global-db-providers', 'science--crossref', 'Science: Crossref', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless; licence: metadata; licence UNKNOWN in repo'),
  I('global-db-providers', 'science--openalex', 'Science: OpenAlex', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless; licence: UNKNOWN in repo'),
  I('global-db-providers', 'science--arxiv', 'Science: arXiv', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless Atom; licence: per-paper licence; metadata leg only'),
  I('global-db-providers', 'science--semantic-scholar', 'Science: Semantic Scholar', 'OWED', 'src/global-database-categories.ts', 'auth: unauthenticated shared pool; licence: UNKNOWN in repo'),
  /* global-db-categories */
  I('global-db-categories', 'space', 'Database category: Space', 'WIRED', 'src/global-database-categories.ts', 'Propagated TLE position labelled predicted, never live-measured.'),
  /* global-db-providers */
  I('global-db-providers', 'space--wheretheiss', 'Space: WhereTheISS', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless; licence: free API (repo)'),
  I('global-db-providers', 'space--celestrak-tle', 'Space: CelesTrak TLE', 'CATALOG', 'src/global-database-categories.ts', 'auth: keyless; licence: UNKNOWN in repo'),
  I('global-db-providers', 'space--launch-library-2', 'Space: Launch Library 2', 'OWED', 'src/global-database-categories.ts', 'auth: keyless leg configured; licence: UNKNOWN in repo'),
  I('global-db-providers', 'space--nasa-apod-api-nasa-gov', 'Space: NASA APOD / api.nasa.gov', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: key stored, no leg wired; licence: UNKNOWN in repo'),
  /* global-db-categories */
  I('global-db-categories', 'crypto-dex-cex', 'Database category: Crypto / DEX-CEX', 'WIRED', 'src/global-database-categories.ts', 'Prepare-only, CAN_EXECUTE=false; no signing/trades ever from catalog.'),
  /* global-db-providers */
  I('global-db-providers', 'crypto-dex-cex--coingecko', 'Crypto / DEX-CEX: CoinGecko', 'WIRED', 'src/global-database-categories.ts', 'auth: keyed leg recorded; licence: UNKNOWN licence detail in repo'),
  I('global-db-providers', 'crypto-dex-cex--defillama', 'Crypto / DEX-CEX: DefiLlama', 'WIRED', 'src/global-database-categories.ts', 'auth: keyless; licence: UNKNOWN in repo'),
  I('global-db-providers', 'crypto-dex-cex--dexscreener-geckoterminal', 'Crypto / DEX-CEX: DexScreener / GeckoTerminal', 'CATALOG', 'src/global-database-categories.ts', 'auth: keyless rows; licence: UNKNOWN in repo'),
  I('global-db-providers', 'crypto-dex-cex--exchange-public-apis-coinbase-kraken-binance-us', 'Crypto / DEX-CEX: Exchange public APIs (Coinbase/Kraken/Binance US)', 'CATALOG', 'src/global-database-categories.ts', 'auth: keyless public; licence: per-exchange terms UNKNOWN in repo'),
  /* global-db-categories */
  I('global-db-categories', 'bot-ops', 'Database category: Bot Ops', 'CATALOG', 'src/global-database-categories.ts', 'No fabricated worker counts; spawn needs owner approval + real mission.'),
  /* global-db-providers */
  I('global-db-providers', 'bot-ops--internal-worker-heartbeat-registry', 'Bot Ops: Internal worker heartbeat registry', 'CATALOG', 'src/global-database-categories.ts', 'auth: internal; licence: internal; WORKERS ACTIVE = fresh heartbeats only (60s)'),
  I('global-db-providers', 'bot-ops--tool-router-registry', 'Bot Ops: Tool Router registry', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: internal; licence: internal; grants disabled/grant-null until owner confirms'),
  I('global-db-providers', 'bot-ops--bot-dna-principal-registry', 'Bot Ops: Bot DNA / principal registry', 'CATALOG', 'src/global-database-categories.ts', 'auth: internal; licence: internal; unknown ids denied'),
  I('global-db-providers', 'bot-ops--external-bot-agent-apis', 'Bot Ops: External bot/agent APIs', 'TAP_QUEUE', 'src/global-database-categories.ts', 'auth: keyed mostly; licence: UNKNOWN per provider'),
  /* global-db-priorities */
  I('global-db-priorities', 'p1', 'Priority 1: Dated probes for KEY_STORED legs: EIA, Congress, Census, NPS, OpenAQ', 'OWED', 'src/global-database-categories.ts', 'Keys already stored; probe lifts faded honestly, no new signup.'),
  I('global-db-priorities', 'p2', 'Priority 2: Geo hierarchy join (country>state>city>place) over world-geo-entity', 'OWED', 'src/global-database-categories.ts', 'Every other category hangs off place identity.'),
  I('global-db-priorities', 'p3', 'Priority 3: Global source registry consolidation (this catalog as index, not copy)', 'OWED', 'src/global-database-categories.ts', 'One truth for licence/auth/status; duplicates hunted.'),
  I('global-db-priorities', 'p4', 'Priority 4: Camera gap audit next tranche of 129 gap countries', 'OWED', 'src/global-database-categories.ts', 'Whole-world claim owed; official feeds first.'),
  I('global-db-priorities', 'p5', 'Priority 5: Maritime post-AISStream plan: Digitraffic + per-region official AIS', 'OWED', 'src/global-database-categories.ts', 'AISStream ends Dec 31 2026; never foundation.'),
  I('global-db-priorities', 'p6', 'Priority 6: Photography media library with per-item licence ledger (Openverse/Commons)', 'OWED', 'src/global-database-categories.ts', 'Per-photo licence or UNKNOWN; Flickr only per-photo checked.'),
  I('global-db-priorities', 'p7', 'Priority 7: News local-chain gaps per country (RSS/GDELT), NewsAPI stays DO_NOT_GET', 'OWED', 'src/global-database-categories.ts', 'Free lawful chain; dev-only trap excluded.'),
  I('global-db-priorities', 'p8', 'Priority 8: Sports dated probes: OpenF1, Jolpica, TheSportsDB', 'OWED', 'src/global-database-categories.ts', 'Configured untested; one probe each, 429 hard stop.'),
  I('global-db-priorities', 'p9', 'Priority 9: Space: Launch Library probe + CelesTrak TLE labelled predicted', 'OWED', 'src/global-database-categories.ts', 'Cheap keyless wins, honest labels.'),
  I('global-db-priorities', 'p10', 'Priority 10: Aviation: OpenSky single-bbox recheck; ADS-B Exchange terms review only', 'OWED', 'src/global-database-categories.ts', 'adsb.lol carries; terms before any new leg.'),
  I('global-db-priorities', 'p11', 'Priority 11: Satellite STAC discovery (Copernicus) licence/auth verification', 'OWED', 'src/global-database-categories.ts', 'DISCOVERED until terms proven.'),
  I('global-db-priorities', 'p12', 'Priority 12: Business: SEC EDGAR keyless leg design', 'OWED', 'src/global-database-categories.ts', 'Company data gap; official source.'),
  I('global-db-priorities', 'p13', 'Priority 13: Health/education stats: WHO + World Bank licence/auth check', 'OWED', 'src/global-database-categories.ts', 'DISCOVERED gaps; verify before catalog promotion.'),
  I('global-db-priorities', 'p14', 'Priority 14: Tourism: NPS probe; RIDB stays owner phone-tap blocked', 'OWED', 'src/global-database-categories.ts', 'No bypass of phone gate.'),
  I('global-db-priorities', 'p15', 'Priority 15: Bot Ops: heartbeat truth surface (0/NOT_CONNECTED until fresh)', 'OWED', 'src/global-database-categories.ts', 'Never fabricated worker counts.'),
  /* permanent-capabilities */
  I('permanent-capabilities', 'global-source-registry', 'Permanent capability: Global Source Registry', 'CATALOG', 'src/global-database-categories.ts', ''),
  I('permanent-capabilities', 'geo-hierarchy', 'Permanent capability: Geo Hierarchy', 'OWED', 'src/global-database-categories.ts', ''),
  I('permanent-capabilities', 'camera-network', 'Permanent capability: Camera Network', 'CATALOG', 'src/global-database-categories.ts', ''),
  I('permanent-capabilities', 'media-library', 'Permanent capability: Media Library', 'OWED', 'src/global-database-categories.ts', ''),
  I('permanent-capabilities', 'discovery-pipeline', 'Permanent capability: Discovery Pipeline', 'CATALOG', 'src/global-database-categories.ts', ''),
  /* source-hierarchy */
  I('source-hierarchy', 'continent', 'Hierarchy level: continent', 'CATALOG', 'src/global-source-registry.ts', 'continent/street/building hierarchy-only until Lane C ruling'),
  I('source-hierarchy', 'country', 'Hierarchy level: country', 'CATALOG', 'src/global-source-registry.ts', 'continent/street/building hierarchy-only until Lane C ruling'),
  I('source-hierarchy', 'state', 'Hierarchy level: state', 'CATALOG', 'src/global-source-registry.ts', 'continent/street/building hierarchy-only until Lane C ruling'),
  I('source-hierarchy', 'city', 'Hierarchy level: city', 'CATALOG', 'src/global-source-registry.ts', 'continent/street/building hierarchy-only until Lane C ruling'),
  I('source-hierarchy', 'neighborhood', 'Hierarchy level: neighborhood', 'CATALOG', 'src/global-source-registry.ts', 'continent/street/building hierarchy-only until Lane C ruling'),
  I('source-hierarchy', 'street', 'Hierarchy level: street', 'CATALOG', 'src/global-source-registry.ts', 'continent/street/building hierarchy-only until Lane C ruling'),
  I('source-hierarchy', 'building', 'Hierarchy level: building', 'CATALOG', 'src/global-source-registry.ts', 'continent/street/building hierarchy-only until Lane C ruling'),
  I('source-hierarchy', 'data', 'Hierarchy level: data', 'CATALOG', 'src/global-source-registry.ts', 'continent/street/building hierarchy-only until Lane C ruling'),
  /* source-states */
  I('source-states', 'live', 'Source state: LIVE', 'CATALOG', 'src/global-source-registry.ts', 'no hookup status maps to LIVE; FRESH is not LIVE'),
  I('source-states', 'reference', 'Source state: REFERENCE', 'CATALOG', 'src/global-source-registry.ts', 'no hookup status maps to LIVE; FRESH is not LIVE'),
  I('source-states', 'stale', 'Source state: STALE', 'CATALOG', 'src/global-source-registry.ts', 'no hookup status maps to LIVE; FRESH is not LIVE'),
  I('source-states', 'unverified', 'Source state: UNVERIFIED', 'CATALOG', 'src/global-source-registry.ts', 'no hookup status maps to LIVE; FRESH is not LIVE'),
  I('source-states', 'offline', 'Source state: OFFLINE', 'CATALOG', 'src/global-source-registry.ts', 'no hookup status maps to LIVE; FRESH is not LIVE'),
  I('source-states', 'not_connected', 'Source state: NOT_CONNECTED', 'CATALOG', 'src/global-source-registry.ts', 'no hookup status maps to LIVE; FRESH is not LIVE'),
  I('source-states', 'simulated', 'Source state: SIMULATED', 'CATALOG', 'src/global-source-registry.ts', 'no hookup status maps to LIVE; FRESH is not LIVE'),
  /* discovery-pipeline */
  I('discovery-pipeline', 'discover', 'Discovery step: discover', 'CATALOG', 'src/global-source-registry.ts', 'prepare-only; autoSignup/autoKey/autoPay literal false'),
  I('discovery-pipeline', 'identify-owner', 'Discovery step: identify-owner', 'CATALOG', 'src/global-source-registry.ts', 'prepare-only; autoSignup/autoKey/autoPay literal false'),
  I('discovery-pipeline', 'read-docs', 'Discovery step: read-docs', 'CATALOG', 'src/global-source-registry.ts', 'prepare-only; autoSignup/autoKey/autoPay literal false'),
  I('discovery-pipeline', 'check-licence', 'Discovery step: check-licence', 'CATALOG', 'src/global-source-registry.ts', 'prepare-only; autoSignup/autoKey/autoPay literal false'),
  I('discovery-pipeline', 'check-auth', 'Discovery step: check-auth', 'CATALOG', 'src/global-source-registry.ts', 'prepare-only; autoSignup/autoKey/autoPay literal false'),
  I('discovery-pipeline', 'check-cost', 'Discovery step: check-cost', 'CATALOG', 'src/global-source-registry.ts', 'prepare-only; autoSignup/autoKey/autoPay literal false'),
  I('discovery-pipeline', 'check-coverage', 'Discovery step: check-coverage', 'CATALOG', 'src/global-source-registry.ts', 'prepare-only; autoSignup/autoKey/autoPay literal false'),
  I('discovery-pipeline', 'check-freshness', 'Discovery step: check-freshness', 'CATALOG', 'src/global-source-registry.ts', 'prepare-only; autoSignup/autoKey/autoPay literal false'),
  I('discovery-pipeline', 'propose', 'Discovery step: propose', 'CATALOG', 'src/global-source-registry.ts', 'prepare-only; autoSignup/autoKey/autoPay literal false'),
  I('discovery-pipeline', 'owner-approval', 'Discovery step: owner-approval (tap)', 'TAP_QUEUE', 'src/global-source-registry.ts', 'silence is never approval, incl. keyless'),
  I('discovery-pipeline', 'post-integrate', 'Post-approval stage: integrate', 'OWED', 'src/global-source-registry.ts', 'dated probe = CONNECTION_TESTED/REFERENCE at best; 429 hard stop'),
  I('discovery-pipeline', 'post-test', 'Post-approval stage: test', 'OWED', 'src/global-source-registry.ts', 'dated probe = CONNECTION_TESTED/REFERENCE at best; 429 hard stop'),
  I('discovery-pipeline', 'post-monitor', 'Post-approval stage: monitor', 'OWED', 'src/global-source-registry.ts', 'dated probe = CONNECTION_TESTED/REFERENCE at best; 429 hard stop'),
  /* source-hierarchy */
  I('source-hierarchy', 'record-schema', 'GlobalSourceRecord schema + anti-duplication validator', 'CATALOG', 'src/global-source-registry.ts', 'must reference existing row or be in-pipeline candidate'),
  I('source-hierarchy', 'arch-vs-observation', 'Architecture vs observation separation', 'CATALOG', 'src/global-source-registry.ts', ''),
  I('source-hierarchy', 'populate-records', 'Populate records via adapters + licence/coverage/freshness evidence; surface wiring', 'OWED', 'docs/GLOBAL-SOURCE-REGISTRY-2026-12-30.md', ''),
  /* every-hookup-census */
  I('every-hookup-census', 'gateway-census', 'Gateway 207 actions / 140 families', 'WIRED', 'src/gateway-action-census.ts', 'own denominator'),
  I('every-hookup-census', 'hookup-matrix', 'Hookup matrix 179 rows (KEY_STORED 25 / RECORDED_LIVE 19 / NOT_CONNECTED 38)', 'CATALOG', 'src/api-full-hookup-matrix.ts', 'own denominator'),
  I('every-hookup-census', 'provider-seed', 'Provider seed 999 / 2,100 (shortfall 1,101)', 'OWED', 'src/provider-registry-2100.ts', 'all-databases hunt owed; DISCOVERED != VERIFIED'),
  I('every-hookup-census', 'master-registry', 'Master universal registry 24 domains / 212 legs / 109 candidates', 'CATALOG', 'src/master-universal-api-registry.ts', ''),
  I('every-hookup-census', 'api-registry', 'API registry 91 entries (key NAME/status only)', 'CATALOG', 'packages/knowledge-data/src/api-registry-types.ts', ''),
  I('every-hookup-census', 'discovery-catalogs', 'Discovery/STAC 42 catalogs (38 NOT_CONNECTED)', 'CATALOG', 'src/discovery-stac-registry.ts', ''),
  I('every-hookup-census', 'country-sources', 'Country sources 67 countries / 10 legs / 6 keyless', 'CATALOG', 'src/country-sources-data.ts', 'named gaps per country'),
  I('every-hookup-census', 'source-registry-v1', 'Source registry v1: 21 sources', 'CATALOG', 'src/source-registry-data.ts', ''),
  I('every-hookup-census', 'connector-catalog-47', 'Connector catalog 47 = 1 keyless-live GitHub + 46 NOT_CONNECTED', 'CATALOG', 'src/hookups-full.ts', ''),
  I('every-hookup-census', 'public-sockets-20', 'Public sockets 20 (tap-connect)', 'CATALOG', 'src/live-connections.ts', 'LIVE only after real timestamped message'),
  I('every-hookup-census', 'mqtt-feeds-5', 'MQTT-over-WSS feeds 5 (subscribe-only)', 'CATALOG', 'src/hookups-full.ts', 'sandbox = transport test, never real data'),
  I('every-hookup-census', 'rpc-catalog-15', 'RPC catalog 15 chains / 21 endpoints (read-only)', 'CATALOG', 'src/rpc-api-catalog.ts', ''),
  I('every-hookup-census', 'rpc-wireless-legs', 'Wireless-live RPC legs 14 chains / 35 legs', 'CATALOG', 'src/wireless-live.ts', 'separate denominator, never double-counted'),
  I('every-hookup-census', 'https-keyless-32', 'HTTPS keyless feeds 32', 'WIRED', 'src/live-feeds-keyless.ts', ''),
  I('every-hookup-census', 'https-wireless-26', 'HTTPS wireless tap feeds 26', 'CATALOG', 'src/wireless-live.ts', 'owner tap, dated probe record'),
  I('every-hookup-census', 'wireless-plan-19', 'Wireless/socket/RPC/HTTPS plan 19 rows NOT_CONNECTED/UNMEASURED', 'OWED', 'src/wireless-socket-rpc-https-plan.ts', ''),
  I('every-hookup-census', 'research30-keyless', 'Dec 30 keyless legs 6 CONFIGURED_UNTESTED (AllRatesToday/PocketWorld/EnvStreams/Dryscout/AlterLab/PhishFeed)', 'OWED', 'src/research30-legs.ts', 'dated probes owed; never blanket LIVE'),
  I('every-hookup-census', 'research30-catalog', 'Dec 30 catalog 18 faded/inert DISCOVERED', 'CATALOG', 'src/research30-catalog.ts', ''),
  I('every-hookup-census', 'research30-warnings', 'Dec 30 warnings 14 + AVOID catalog (not-us lead)', 'CATALOG', 'src/research30-warnings.ts', ''),
  I('every-hookup-census', 'dated-probes', 'Dated gateway probes (14 UPSTREAM_OK / 4 FAIL / 0 CONNECTION_TESTED, Dec 29)', 'OWED', 'src/dated-probes-lane-a-2026-12-29.ts', 'preview 401 deploy-verify owed'),
  /* connector-families */
  I('connector-families', 'public-api-feed', 'Connection family: PUBLIC_API_FEED', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-families', 'streaming-socket', 'Connection family: STREAMING_SOCKET', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-families', 'file-dataset', 'Connection family: FILE_DATASET', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-families', 'repository-code', 'Connection family: REPOSITORY_CODE', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-families', 'device-local', 'Connection family: DEVICE_LOCAL', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-families', 'manual-import', 'Connection family: MANUAL_IMPORT', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  /* connector-auth-classes */
  I('connector-auth-classes', 'auth-a', 'Auth class A: Public, no key', 'WIRED', 'src/universal-connector-registry.ts', 'B/C/D faded until dated TEST LIVE; stored != connected'),
  I('connector-auth-classes', 'auth-b', 'Auth class B: Free key, owner tap', 'TAP_QUEUE', 'src/universal-connector-registry.ts', 'B/C/D faded until dated TEST LIVE; stored != connected'),
  I('connector-auth-classes', 'auth-c', 'Auth class C: OAuth, owner authorize', 'TAP_QUEUE', 'src/universal-connector-registry.ts', 'B/C/D faded until dated TEST LIVE; stored != connected'),
  I('connector-auth-classes', 'auth-d', 'Auth class D: Paid, owner ruling', 'TAP_QUEUE', 'src/universal-connector-registry.ts', 'B/C/D faded until dated TEST LIVE; stored != connected'),
  I('connector-auth-classes', 'auth-e', 'Auth class E: Local device', 'TAP_QUEUE', 'src/universal-connector-registry.ts', 'B/C/D faded until dated TEST LIVE; stored != connected'),
  I('connector-auth-classes', 'auth-f', 'Auth class F: Repository', 'CATALOG', 'src/universal-connector-registry.ts', 'B/C/D faded until dated TEST LIVE; stored != connected'),
  I('connector-auth-classes', 'auth-g', 'Auth class G: Manual import', 'CATALOG', 'src/universal-connector-registry.ts', 'B/C/D faded until dated TEST LIVE; stored != connected'),
  /* connector-provider-categories */
  I('connector-provider-categories', 'weather-climate', 'Provider category: Weather & climate', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-provider-categories', 'maps-geo', 'Provider category: Maps & geodata', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-provider-categories', 'transport-mobility', 'Provider category: Transport & mobility', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-provider-categories', 'maritime-aviation', 'Provider category: Maritime & aviation', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-provider-categories', 'space-earth', 'Provider category: Space & Earth observation', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-provider-categories', 'news-media', 'Provider category: News & media', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-provider-categories', 'finance-markets', 'Provider category: Finance & markets', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-provider-categories', 'crypto-chain', 'Provider category: Crypto & chain', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-provider-categories', 'government-open-data', 'Provider category: Government & open data', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-provider-categories', 'health', 'Provider category: Health', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-provider-categories', 'energy-environment', 'Provider category: Energy & environment', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-provider-categories', 'commerce-selling', 'Provider category: Commerce & selling', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-provider-categories', 'communication-social', 'Provider category: Communication & social', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-provider-categories', 'productivity-files', 'Provider category: Productivity & files', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-provider-categories', 'ai-ml', 'Provider category: AI & ML', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-provider-categories', 'code-dev', 'Provider category: Code & developer', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-provider-categories', 'security-identity', 'Provider category: Security & identity', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-provider-categories', 'iot-device-wireless', 'Provider category: IoT, device & wireless', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-provider-categories', 'sports-entertainment', 'Provider category: Sports & entertainment', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-provider-categories', 'knowledge-education', 'Provider category: Knowledge & education', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  /* connector-no-api-paths */
  I('connector-no-api-paths', 'link-out', 'No-API path: LINK_OUT', 'CATALOG', 'src/universal-connector-registry.ts', 'no API != rejected; never scrape past login/paywall/captcha'),
  I('connector-no-api-paths', 'manual-import', 'No-API path: MANUAL_IMPORT', 'CATALOG', 'src/universal-connector-registry.ts', 'no API != rejected; never scrape past login/paywall/captcha'),
  I('connector-no-api-paths', 'catalog-only', 'No-API path: CATALOG_ONLY', 'CATALOG', 'src/universal-connector-registry.ts', 'no API != rejected; never scrape past login/paywall/captcha'),
  I('connector-no-api-paths', 'official-embed', 'No-API path: OFFICIAL_EMBED', 'CATALOG', 'src/universal-connector-registry.ts', 'no API != rejected; never scrape past login/paywall/captcha'),
  /* connector-seed-profiles */
  I('connector-seed-profiles', 'github-api', 'Seed profile: github-api (CONNECTED_MEASURED)', 'WIRED', 'src/universal-connector-registry.ts', 'bright = CONNECTED_MEASURED with dated health only'),
  I('connector-seed-profiles', 'github-repo-discovery', 'Seed profile: github-repo-discovery (CATALOG_ONLY)', 'CATALOG', 'src/universal-connector-registry.ts', 'bright = CONNECTED_MEASURED with dated health only'),
  I('connector-seed-profiles', 'open-meteo', 'Seed profile: open-meteo (CONNECTED_MEASURED)', 'WIRED', 'src/universal-connector-registry.ts', 'bright = CONNECTED_MEASURED with dated health only'),
  I('connector-seed-profiles', 'ethereum-public-rpc', 'Seed profile: ethereum-public-rpc (CONNECTED_MEASURED)', 'WIRED', 'src/universal-connector-registry.ts', 'bright = CONNECTED_MEASURED with dated health only'),
  I('connector-seed-profiles', 'kraken-ws', 'Seed profile: kraken-ws (KEYLESS_WIRED_UNMEASURED)', 'OWED', 'src/universal-connector-registry.ts', 'bright = CONNECTED_MEASURED with dated health only'),
  I('connector-seed-profiles', 'digitraffic-ais-mqtt', 'Seed profile: digitraffic-ais-mqtt (CONNECTED_MEASURED)', 'WIRED', 'src/universal-connector-registry.ts', 'bright = CONNECTED_MEASURED with dated health only'),
  I('connector-seed-profiles', 'windy-webcams', 'Seed profile: windy-webcams (WAITING_OWNER_TAP)', 'TAP_QUEUE', 'src/universal-connector-registry.ts', 'bright = CONNECTED_MEASURED with dated health only'),
  I('connector-seed-profiles', 'newsapi-org', 'Seed profile: newsapi-org (DO_NOT_GET)', 'AVOID', 'src/universal-connector-registry.ts', 'bright = CONNECTED_MEASURED with dated health only'),
  I('connector-seed-profiles', 'aisstream', 'Seed profile: aisstream (DEAD_ENDING)', 'AVOID', 'src/universal-connector-registry.ts', 'bright = CONNECTED_MEASURED with dated health only'),
  I('connector-seed-profiles', 'spotify-oauth', 'Seed profile: spotify-oauth (LINK_OUT_ONLY)', 'CATALOG', 'src/universal-connector-registry.ts', 'bright = CONNECTED_MEASURED with dated health only'),
  I('connector-seed-profiles', 'paid-market-data', 'Seed profile: paid-market-data (CATALOG_ONLY)', 'CATALOG', 'src/universal-connector-registry.ts', 'bright = CONNECTED_MEASURED with dated health only'),
  I('connector-seed-profiles', 'bluetooth-ble', 'Seed profile: bluetooth-ble (WAITING_OWNER_TAP)', 'TAP_QUEUE', 'src/universal-connector-registry.ts', 'bright = CONNECTED_MEASURED with dated health only'),
  I('connector-seed-profiles', 'nyc-open-data', 'Seed profile: nyc-open-data (CATALOG_ONLY)', 'CATALOG', 'src/universal-connector-registry.ts', 'bright = CONNECTED_MEASURED with dated health only'),
  I('connector-seed-profiles', 'manual-csv-import', 'Seed profile: manual-csv-import (MANUAL_IMPORT_ONLY)', 'CATALOG', 'src/universal-connector-registry.ts', 'bright = CONNECTED_MEASURED with dated health only'),
  /* connector-families */
  I('connector-families', 'network-vs-application', 'Network layer vs application layer separation', 'CATALOG', 'src/universal-connector-registry.ts', 'Wi-Fi up + provider 401 = network-ok/application-blocked'),
  I('connector-families', 'github-repo-rule', 'GitHub repo = discovery/code, never a live-API substitute', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-families', 'profile-validator', 'Profile validator (secret values refused, env NAME only)', 'CATALOG', 'src/universal-connector-registry.ts', ''),
  I('connector-families', 'panel-wiring', 'Wire registry into a connector surface', 'OWED', 'docs/UNIVERSAL-CONNECTOR-2026-12-30.md', ''),
  /* fallback-factors */
  I('fallback-factors', 'capability', 'Selection factor: capability (weight 0.16)', 'CATALOG', 'src/master-fallback-engine.ts', 'hard gates: capability/coverage/licence/freshness; UNKNOWN renormalizes, never zero'),
  I('fallback-factors', 'coverage', 'Selection factor: coverage (weight 0.14)', 'CATALOG', 'src/master-fallback-engine.ts', 'hard gates: capability/coverage/licence/freshness; UNKNOWN renormalizes, never zero'),
  I('fallback-factors', 'licence', 'Selection factor: licence (weight 0.12)', 'CATALOG', 'src/master-fallback-engine.ts', 'hard gates: capability/coverage/licence/freshness; UNKNOWN renormalizes, never zero'),
  I('fallback-factors', 'freshness', 'Selection factor: freshness (weight 0.12)', 'CATALOG', 'src/master-fallback-engine.ts', 'hard gates: capability/coverage/licence/freshness; UNKNOWN renormalizes, never zero'),
  I('fallback-factors', 'reliability', 'Selection factor: reliability (weight 0.12)', 'CATALOG', 'src/master-fallback-engine.ts', 'hard gates: capability/coverage/licence/freshness; UNKNOWN renormalizes, never zero'),
  I('fallback-factors', 'latency', 'Selection factor: latency (weight 0.08)', 'CATALOG', 'src/master-fallback-engine.ts', 'hard gates: capability/coverage/licence/freshness; UNKNOWN renormalizes, never zero'),
  I('fallback-factors', 'costQuota', 'Selection factor: costQuota (weight 0.1)', 'CATALOG', 'src/master-fallback-engine.ts', 'hard gates: capability/coverage/licence/freshness; UNKNOWN renormalizes, never zero'),
  I('fallback-factors', 'authReadiness', 'Selection factor: authReadiness (weight 0.06)', 'CATALOG', 'src/master-fallback-engine.ts', 'hard gates: capability/coverage/licence/freshness; UNKNOWN renormalizes, never zero'),
  I('fallback-factors', 'security', 'Selection factor: security (weight 0.06)', 'CATALOG', 'src/master-fallback-engine.ts', 'hard gates: capability/coverage/licence/freshness; UNKNOWN renormalizes, never zero'),
  I('fallback-factors', 'attribution', 'Selection factor: attribution (weight 0.04)', 'CATALOG', 'src/master-fallback-engine.ts', 'hard gates: capability/coverage/licence/freshness; UNKNOWN renormalizes, never zero'),
  I('fallback-factors', 'compatibility-law', 'Capability-compatible-only fallback law', 'CATALOG', 'src/master-fallback-engine.ts', 'camera never substitutes a different location'),
  I('fallback-factors', 'snapshot-law', 'Last authorized snapshot STALE+timestamp, else NO_DATA', 'CATALOG', 'src/master-fallback-engine.ts', ''),
  /* routers */
  I('routers', 'api-router', 'Router seam: API_ROUTER (12 methods)', 'OWED', 'src/master-fallback-engine.ts', 'SEAM_ONLY_NOT_CONNECTED; grants DISABLED_OWNER_GATED; canExecute false'),
  I('routers', 'file-router', 'Router seam: FILE_ROUTER (11 methods)', 'OWED', 'src/master-fallback-engine.ts', 'SEAM_ONLY_NOT_CONNECTED; grants DISABLED_OWNER_GATED; canExecute false'),
  I('routers', 'device-router', 'Router seam: DEVICE_ROUTER (6 methods)', 'OWED', 'src/master-fallback-engine.ts', 'SEAM_ONLY_NOT_CONNECTED; grants DISABLED_OWNER_GATED; canExecute false'),
  /* methods */
  I('methods', 'rss', 'Method: RSS [WIRED_EVIDENCED, P1, API_ROUTER]', 'WIRED', 'src/master-fallback-engine.ts', 'official feeds only; per-feed licence/ToS check'),
  I('methods', 'atom', 'Method: Atom [SEAM_PARTIAL, P1, API_ROUTER]', 'CATALOG', 'src/master-fallback-engine.ts', 'measure an Atom leg on the shared feed seam'),
  I('methods', 'geojson', 'Method: GeoJSON [WIRED_EVIDENCED, P1, API_ROUTER]', 'WIRED', 'src/master-fallback-engine.ts', 'per-source licence + freshness class declared'),
  I('methods', 'geotiff', 'Method: GeoTIFF (incl. COG) [SEAM_PARTIAL, P2, FILE_ROUTER]', 'CATALOG', 'src/master-fallback-engine.ts', 'server raster step; browser-direct too heavy'),
  I('methods', 'stac', 'Method: STAC [SEAM_PARTIAL, P2, API_ROUTER]', 'CATALOG', 'src/master-fallback-engine.ts', 'measured catalog search leg (CDSE / Planetary Computer / Earth Search)'),
  I('methods', 'ogc-wfs', 'Method: OGC WFS [SEAM_PARTIAL, P2, API_ROUTER]', 'CATALOG', 'src/master-fallback-engine.ts', 'gateway leg + measured provider; heavy files server-side'),
  I('methods', 'ogc-wms', 'Method: OGC WMS [SEAM_PARTIAL, P2, API_ROUTER]', 'CATALOG', 'src/master-fallback-engine.ts', 'measured leg in viewer; licence by product age'),
  I('methods', 'mbtiles', 'Method: MBTiles [NOT_CONNECTED, P2, FILE_ROUTER]', 'OWED', 'src/master-fallback-engine.ts', 'SQLite tile reader seam + licensed tile pack; IndexedDB stays v3'),
  I('methods', 'pmtiles', 'Method: PMTiles [NOT_CONNECTED, P2, FILE_ROUTER]', 'OWED', 'src/master-fallback-engine.ts', 'range-request tile reader seam + licensed archive'),
  I('methods', 'vector-tiles', 'Method: Vector tiles (MVT) [RECOGNIZED_ONLY, P2, FILE_ROUTER]', 'CATALOG', 'src/master-fallback-engine.ts', 'tile source with licence + renderer leg measured'),
  I('methods', 'dash', 'Method: DASH [SEAM_PARTIAL, P2, API_ROUTER]', 'CATALOG', 'src/master-fallback-engine.ts', 'official stream + licence allows embedding; measured leg'),
  I('methods', 'rtsp', 'Method: RTSP [NOT_CONNECTED, P4, DEVICE_ROUTER]', 'OWED', 'src/master-fallback-engine.ts', 'gateway transcode to HLS + owner ruling; browsers cannot play RTSP'),
  I('methods', 'mjpeg', 'Method: MJPEG [SEAM_PARTIAL, P2, API_ROUTER]', 'CATALOG', 'src/master-fallback-engine.ts', 'per-camera licence + freshness; stills labelled stills'),
  I('methods', 'git', 'Method: Git [RECOGNIZED_ONLY, P3, FILE_ROUTER]', 'CATALOG', 'src/master-fallback-engine.ts', 'read-only tree/blob seam; no credentials in frontend; owner ruling for private repos'),
  I('methods', 'github-actions', 'Method: GitHub Actions [RECOGNIZED_ONLY, P3, FILE_ROUTER]', 'CATALOG', 'src/master-fallback-engine.ts', 'read-only run-status leg; triggering workflows is owner-gated, never automatic'),
  I('methods', 'ssh', 'Method: SSH / SFTP [NOT_CONNECTED, P4, FILE_ROUTER]', 'OWED', 'src/master-fallback-engine.ts', 'server job only; keys in Netlify/Secure Vault, never chat/frontend'),
  I('methods', 's3', 'Method: S3 / object storage [SEAM_PARTIAL, P2, API_ROUTER]', 'CATALOG', 'src/master-fallback-engine.ts', 'public buckets only; refuse requester-pays; signed URLs server-side'),
  I('methods', 'postgis', 'Method: PostGIS [RECOGNIZED_ONLY, P3, FILE_ROUTER]', 'CATALOG', 'src/master-fallback-engine.ts', 'server-side spatial queries; no DB credentials in frontend'),
  I('methods', 'spatialite', 'Method: SpatiaLite [NOT_CONNECTED, P3, FILE_ROUTER]', 'OWED', 'src/master-fallback-engine.ts', 'SQLite spatial reader seam; IndexedDB stays v3'),
  I('methods', 'parquet', 'Method: Parquet / GeoParquet [RECOGNIZED_ONLY, P2, FILE_ROUTER]', 'CATALOG', 'src/master-fallback-engine.ts', 'columnar reader seam (server or WASM) + measured dataset'),
  I('methods', 'arrow', 'Method: Apache Arrow [RECOGNIZED_ONLY, P3, FILE_ROUTER]', 'CATALOG', 'src/master-fallback-engine.ts', 'Arrow IPC reader seam behind a measured dataset'),
  I('methods', 'kafka', 'Method: Kafka [NOT_CONNECTED, P4, API_ROUTER]', 'OWED', 'src/master-fallback-engine.ts', 'server consumer + backend ruling; never browser-direct'),
  I('methods', 'nats', 'Method: NATS [RECOGNIZED_ONLY, P4, API_ROUTER]', 'CATALOG', 'src/master-fallback-engine.ts', 'server consumer + backend ruling'),
  I('methods', 'amqp', 'Method: AMQP [NOT_CONNECTED, P4, API_ROUTER]', 'OWED', 'src/master-fallback-engine.ts', 'server consumer + backend ruling; never browser-direct'),
  I('methods', 'usb-serial', 'Method: USB-serial [RECOGNIZED_ONLY, P3, DEVICE_ROUTER]', 'CATALOG', 'src/master-fallback-engine.ts', 'owner device + per-session owner tap + ruling to open a port'),
  I('methods', 'modbus', 'Method: Modbus [RECOGNIZED_ONLY, P4, DEVICE_ROUTER]', 'CATALOG', 'src/master-fallback-engine.ts', 'owner industrial hardware + gateway + explicit ruling'),
  I('methods', 'opc-ua', 'Method: OPC-UA [RECOGNIZED_ONLY, P4, DEVICE_ROUTER]', 'CATALOG', 'src/master-fallback-engine.ts', 'owner industrial hardware + gateway + explicit ruling'),
  I('methods', 'zigbee', 'Method: Zigbee [RECOGNIZED_ONLY, P4, DEVICE_ROUTER]', 'CATALOG', 'src/master-fallback-engine.ts', 'compatible hub/devices (none recorded) + owner ruling; no purchase authorized'),
  I('methods', 'matter', 'Method: Matter [RECOGNIZED_ONLY, P4, DEVICE_ROUTER]', 'CATALOG', 'src/master-fallback-engine.ts', 'compatible hub/devices (none recorded) + owner ruling; no purchase authorized'),
  I('methods', 'tier-p1', 'Build priority tier P1', 'CATALOG', 'src/master-fallback-engine.ts', ''),
  I('methods', 'tier-p2', 'Build priority tier P2', 'CATALOG', 'src/master-fallback-engine.ts', ''),
  I('methods', 'tier-p3', 'Build priority tier P3', 'CATALOG', 'src/master-fallback-engine.ts', ''),
  I('methods', 'tier-p4', 'Build priority tier P4', 'CATALOG', 'src/master-fallback-engine.ts', ''),
  /* protected-list */
  I('protected-list', 'protected-1', 'locked-foundations', 'CATALOG', 'src/master-fallback-engine.ts', 'fallback never touches'),
  I('protected-list', 'protected-2', 'canonical-taxonomy', 'CATALOG', 'src/master-fallback-engine.ts', 'fallback never touches'),
  I('protected-list', 'protected-3', 'secret-wall', 'CATALOG', 'src/master-fallback-engine.ts', 'fallback never touches'),
  I('protected-list', 'protected-4', 'indexeddb-v3', 'CATALOG', 'src/master-fallback-engine.ts', 'fallback never touches'),
  I('protected-list', 'protected-5', 'execution-disabled', 'CATALOG', 'src/master-fallback-engine.ts', 'fallback never touches'),
  I('protected-list', 'protected-6', 'dex-and-cex-world-naming', 'CATALOG', 'src/master-fallback-engine.ts', 'fallback never touches'),
  I('protected-list', 'protected-7', 'tool-router-grants', 'CATALOG', 'src/master-fallback-engine.ts', 'fallback never touches'),
  I('protected-list', 'protected-8', 'honesty-labels', 'CATALOG', 'src/master-fallback-engine.ts', 'fallback never touches'),
  /* routers */
  I('routers', 'consumer-wiring', 'Gateway/panel consumers rank legs via selectFallback()', 'OWED', 'docs/MASTER-FALLBACK-ROUTERS-2026-12-30.md', ''),
  /* avoid-traps */
  I('avoid-traps', 'dune-trial', 'Dune free/trial (view-only; trial needs card then charges)', 'AVOID', 'src/free-signup-queue.ts', 'faded/inert; fallback = keyless/catalog/NO_DATA, never a workaround'),
  I('avoid-traps', 'google-maps', 'Google Maps/Places (billing/card gate)', 'AVOID', 'src/api-acquisition-registry.ts', 'faded/inert; fallback = keyless/catalog/NO_DATA, never a workaround'),
  I('avoid-traps', 'google-translate', 'Google Translate (billing/card gate)', 'AVOID', 'src/api-acquisition-registry.ts', 'faded/inert; fallback = keyless/catalog/NO_DATA, never a workaround'),
  I('avoid-traps', 'planet', 'Planet/SkyWatch (paid)', 'AVOID', 'src/api-acquisition-registry.ts', 'faded/inert; fallback = keyless/catalog/NO_DATA, never a workaround'),
  I('avoid-traps', 'quicknode-trial', 'QuickNode free (1-month trial then paid)', 'AVOID', 'src/api-acquisition-registry.ts', 'faded/inert; fallback = keyless/catalog/NO_DATA, never a workaround'),
  I('avoid-traps', 'cryptocompare', 'CryptoCompare free (retired May 2026)', 'AVOID', 'src/api-acquisition-registry.ts', 'faded/inert; fallback = keyless/catalog/NO_DATA, never a workaround'),
  I('avoid-traps', 'iex-cloud', 'IEX Cloud (shut down Aug 2024)', 'AVOID', 'src/api-acquisition-registry.ts', 'faded/inert; fallback = keyless/catalog/NO_DATA, never a workaround'),
  I('avoid-traps', 'amadeus', 'Amadeus self-service (closed)', 'AVOID', 'src/api-acquisition-registry.ts', 'faded/inert; fallback = keyless/catalog/NO_DATA, never a workaround'),
  I('avoid-traps', 'deepl-free', 'DeepL API Free (closed to new signups)', 'AVOID', 'src/api-acquisition-registry.ts', 'faded/inert; fallback = keyless/catalog/NO_DATA, never a workaround'),
  I('avoid-traps', 'ankr-public', 'Ankr public RPC (now key-required)', 'AVOID', 'src/api-acquisition-registry.ts', 'faded/inert; fallback = keyless/catalog/NO_DATA, never a workaround'),
  I('avoid-traps', 'yellow-pages', 'Yellow Pages API (discontinued)', 'AVOID', 'src/api-acquisition-registry.ts', 'faded/inert; fallback = keyless/catalog/NO_DATA, never a workaround'),
  I('avoid-traps', 'gasbuddy', 'GasBuddy/HERE Fuel (no public API / paid)', 'AVOID', 'src/api-acquisition-registry.ts', 'faded/inert; fallback = keyless/catalog/NO_DATA, never a workaround'),
  I('avoid-traps', 'nyc-dot-cams', 'NYC DOT cameras (data-sharing agreement blocked)', 'AVOID', 'src/api-acquisition-registry.ts', 'faded/inert; fallback = keyless/catalog/NO_DATA, never a workaround'),
  I('avoid-traps', '511ny-reapply', '511NY re-apply (already submitted)', 'AVOID', 'src/api-acquisition-registry.ts', 'faded/inert; fallback = keyless/catalog/NO_DATA, never a workaround'),
  I('avoid-traps', 'alltick', 'AllTick (AVOID, terms verified Dec 29)', 'AVOID', 'src/research30-warnings.ts', 'faded/inert; fallback = keyless/catalog/NO_DATA, never a workaround'),
  I('avoid-traps', 'pocket-option', 'Pocket Option (owner rejected, offshore/no-US)', 'AVOID', 'docs/GLOBAL-DATABASE-CATEGORIES-2026-12-30.md', 'faded/inert; fallback = keyless/catalog/NO_DATA, never a workaround'),
  I('avoid-traps', 'scraping-gated', 'Scraping past login/paywall/captcha (never)', 'AVOID', 'src/universal-connector-registry.ts', 'faded/inert; fallback = keyless/catalog/NO_DATA, never a workaround'),
  I('avoid-traps', 'duplicate-accounts', 'Duplicate/family accounts around a free quota (never)', 'AVOID', 'src/global-source-registry.ts', 'faded/inert; fallback = keyless/catalog/NO_DATA, never a workaround'),
  /* wallet-seam */
  I('wallet-seam', 'injected-wallets', 'Injected wallet seam (detect only)', 'CATALOG', 'src/injected-wallets.ts', 'SEAM ONLY: NOT_CONNECTED; no connection, no creation, no signing, no execution; CAN_EXECUTE=false'),
  I('wallet-seam', 'walletconnect', 'WalletConnect/Reown seam', 'CATALOG', 'src/walletconnect-entry.ts', 'SEAM ONLY: NOT_CONNECTED; no connection, no creation, no signing, no execution; CAN_EXECUTE=false'),
  I('wallet-seam', 'watch-only', 'Watch-only wallet plan (public address observation design)', 'CATALOG', 'src/wallet-watch-only-plan.ts', 'SEAM ONLY: NOT_CONNECTED; no connection, no creation, no signing, no execution; CAN_EXECUTE=false'),
  I('wallet-seam', 'master-wallet-stack', 'Master wallet stack (prepare-only)', 'CATALOG', 'src/master-wallet-stack.ts', 'SEAM ONLY: NOT_CONNECTED; no connection, no creation, no signing, no execution; CAN_EXECUTE=false'),
  I('wallet-seam', 'cashapp-paypal-chime', 'Cash App / PayPal / Chime pinned tabs NOT_CONNECTED, NO_DATA never $0', 'CATALOG', 'src/payment-money-wallet-summary.ts', 'SEAM ONLY: NOT_CONNECTED; no connection, no creation, no signing, no execution; CAN_EXECUTE=false'),
  I('wallet-seam', 'venue-hookup', 'DEX/CEX venue hookup (no venue hooked up = no asset works)', 'CATALOG', 'src/dex-cex-operational-areas.ts', 'SEAM ONLY: NOT_CONNECTED; no connection, no creation, no signing, no execution; CAN_EXECUTE=false'),
  I('wallet-seam', 'rpc-reads', 'Chain RPC reads (read-only heads/balances design)', 'CATALOG', 'src/rpc-api-catalog.ts', 'SEAM ONLY: NOT_CONNECTED; no connection, no creation, no signing, no execution; CAN_EXECUTE=false'),
  I('wallet-seam', 'wallet-connection-ruling', 'Any wallet connection itself', 'TAP_QUEUE', 'src/master-wallet-stack.ts', 'reserved gate: owner ruling naming wallet+scope first; connection never implies execution authority'),
  /* device-seams */
  I('device-seams', 'wifi', 'Wi-Fi (Network Information local read)', 'WIRED', 'src/wireless-connectors.ts', 'authorized owner device only; NOT_CONNECTED until owner tap/session; no tracking, no transmitting'),
  I('device-seams', 'cellular', 'Cellular 4G/5G estimate (local read)', 'WIRED', 'src/wireless-connectors.ts', 'authorized owner device only; NOT_CONNECTED until owner tap/session; no tracking, no transmitting'),
  I('device-seams', 'gps', 'GPS/GNSS one-shot owner tap', 'WIRED', 'src/wireless-connectors.ts', 'authorized owner device only; NOT_CONNECTED until owner tap/session; no tracking, no transmitting'),
  I('device-seams', 'bluetooth', 'Bluetooth BLE chooser (selection only)', 'TAP_QUEUE', 'src/wireless-connectors.ts', 'authorized owner device only; NOT_CONNECTED until owner tap/session; no tracking, no transmitting'),
  I('device-seams', 'nfc', 'NFC NDEF read scan (write DISABLED)', 'TAP_QUEUE', 'src/wireless-connectors.ts', 'authorized owner device only; NOT_CONNECTED until owner tap/session; no tracking, no transmitting'),
  I('device-seams', 'rfid', 'RFID HF via NFC / UHF bridge', 'TAP_QUEUE', 'src/wireless-connectors.ts', 'authorized owner device only; NOT_CONNECTED until owner tap/session; no tracking, no transmitting'),
  I('device-seams', 'usb-serial-bridge', 'USB / Serial bridge chooser (not opened)', 'TAP_QUEUE', 'src/wireless-connectors.ts', 'authorized owner device only; NOT_CONNECTED until owner tap/session; no tracking, no transmitting'),
  I('device-seams', 'satellite', 'Satellite messaging (native/carrier)', 'OWED', 'src/wireless-connectors.ts', 'authorized owner device only; NOT_CONNECTED until owner tap/session; no tracking, no transmitting'),
  I('device-seams', 'lora', 'LoRa/LoRaWAN via node/gateway bridge', 'OWED', 'src/wireless-connectors.ts', 'authorized owner device only; NOT_CONNECTED until owner tap/session; no tracking, no transmitting'),
  I('device-seams', 'zigbee', 'Zigbee via hub bridge', 'OWED', 'src/wireless-connectors.ts', 'authorized owner device only; NOT_CONNECTED until owner tap/session; no tracking, no transmitting'),
  I('device-seams', 'zwave', 'Z-Wave via hub bridge', 'OWED', 'src/wireless-connectors.ts', 'authorized owner device only; NOT_CONNECTED until owner tap/session; no tracking, no transmitting'),
  I('device-seams', 'thread', 'Thread via border router', 'OWED', 'src/wireless-connectors.ts', 'authorized owner device only; NOT_CONNECTED until owner tap/session; no tracking, no transmitting'),
  I('device-seams', 'matter', 'Matter via controller/hub', 'OWED', 'src/wireless-connectors.ts', 'authorized owner device only; NOT_CONNECTED until owner tap/session; no tracking, no transmitting'),
  I('device-seams', 'uwb', 'UWB via external anchors', 'OWED', 'src/wireless-connectors.ts', 'authorized owner device only; NOT_CONNECTED until owner tap/session; no tracking, no transmitting'),
  I('device-seams', 'radio', 'Radio/SDR via WebUSB dongle (receive-only)', 'OWED', 'src/wireless-connectors.ts', 'authorized owner device only; NOT_CONNECTED until owner tap/session; no tracking, no transmitting'),
  I('device-seams', 'lan-mdns', 'LAN / mDNS discovery seam', 'OWED', 'src/free-signup-queue.ts', 'authorized owner device only; NOT_CONNECTED; selection is not connection'),
  I('device-seams', 'webusb', 'WebUSB device seam (chooser only)', 'TAP_QUEUE', 'src/hooks-lane-b-wireless.ts', 'authorized owner device only; NOT_CONNECTED; selection is not connection'),
  I('device-seams', 'webserial', 'Web Serial port seam (chooser only, I/O refused)', 'TAP_QUEUE', 'src/hooks-lane-b-wireless.ts', 'authorized owner device only; NOT_CONNECTED; selection is not connection'),
  I('device-seams', 'home-hub', 'Home hub API seam (Home Assistant/vendor hub)', 'OWED', 'src/wireless-connectors.ts', 'authorized owner device only; NOT_CONNECTED; selection is not connection'),
  I('device-seams', 'tailscale', 'Tailscale owner-device mesh (join = owner approval tap)', 'TAP_QUEUE', 'src/free-signup-queue.ts', 'authorized owner device only; NOT_CONNECTED; selection is not connection'),
  I('device-seams', 'owner-cameras', 'Owner\'s own cameras (separate from public network)', 'CATALOG', 'src/camera-safety.ts', 'authorized owner device only; NOT_CONNECTED; selection is not connection'),
  /* owner-tap-queue */
  I('owner-tap-queue', 'guardian', 'Tap #1: Guardian API [KEY_STORED_PROBE]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'Key already stored in Netlify Dec 24: NO new signup, NO second paste; dated gateway probe only; stored != connected'),
  I('owner-tap-queue', 'nasa', 'Tap #2: NASA api.nasa.gov [API_KEY]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'Signup done by owner tap Dec 28, key emailed: owner pastes from email into secure box; Muse wires + dated TEST LIVE'),
  I('owner-tap-queue', 'nyt', 'Tap #3: NYT developer [API_KEY]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'SKIP FOR NOW: no new registrations + captcha (Dec 28); stays faded, skip to next; hard-API/captcha skip rule'),
  I('owner-tap-queue', 'youtube', 'Tap #4: YouTube Data API [OAUTH]', 'TAP_QUEUE', 'src/api-keys.ts', 'Owner Google account + Cloud project tap; restrict key to this site; no card'),
  I('owner-tap-queue', 'mapricot', 'Tap #5: Mapricot [API_KEY]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'Account + Live server key created Dec 28: owner Copy into secure box (page will not show it again); then wire/test; $50 founder credit recorded; thank-you send/skip unanswered'),
  I('owner-tap-queue', 'sparcero', 'Tap #6: Sparcero EU/UK [API_KEY]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'Owner email-only signup tap, secure paste; 15-min DELAYED never LIVE'),
  I('owner-tap-queue', 'openchargemap', 'Tap #7: OpenChargeMap [API_KEY]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'Owner free-key signup tap, secure paste'),
  I('owner-tap-queue', 'nrel', 'Tap #8: NREL/NLR [KEY_STORED_PROBE]', 'TAP_QUEUE', 'src/global-database-categories.ts', 'Key stored untested: dated probe; if absent, owner signup tap'),
  I('owner-tap-queue', 'geonames', 'Tap #9: GeoNames username [API_KEY]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'Owner free account/username tap; enable free web services; username, not a key'),
  I('owner-tap-queue', 'geoapify', 'Tap #10: Geoapify [API_KEY]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'Owner free-key signup tap, secure paste'),
  I('owner-tap-queue', 'twelvedata', 'Tap #11: TwelveData [API_KEY]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'Owner free-key signup tap, secure paste'),
  I('owner-tap-queue', 'coingecko', 'Tap #12: CoinGecko Demo [KEY_STORED_PROBE]', 'TAP_QUEUE', 'src/api-keys.ts', 'Key in Netlify, re-verified Dec 26: no second paste; re-measure through gateway'),
  I('owner-tap-queue', 'transitland', 'Tap #13: Transitland [API_KEY]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'Owner free-key signup tap, secure paste; non-commercial'),
  I('owner-tap-queue', 'airlabs', 'Tap #14: AirLabs [API_KEY]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'Owner free-key signup tap (waitlist first), secure paste'),
  I('owner-tap-queue', 'windy', 'Tap #15: Windy Webcams [API_KEY]', 'TAP_QUEUE', 'src/universal-connector-registry.ts', 'Owner free-key tap if current key leg not proven; secure paste + dated recheck; stills NEAR-LIVE, link-back, no cache/archive'),
  I('owner-tap-queue', 'eia', 'Tap #16: EIA Open Data [KEY_STORED_PROBE]', 'TAP_QUEUE', 'src/global-database-categories.ts', 'Key stored untested: dated probe only'),
  I('owner-tap-queue', 'nps', 'Tap #17: NPS parks API [KEY_STORED_PROBE]', 'TAP_QUEUE', 'src/global-database-categories.ts', 'Key stored untested: dated probe turns national-park bright'),
  I('owner-tap-queue', 'ridb', 'Tap #18: RIDB recreation.gov [PHONE]', 'TAP_QUEUE', 'src/global-database-categories.ts', 'Phone-required signup blocked: owner phone tap only, or skip; never bypass'),
  I('owner-tap-queue', 'opengeocoding', 'Tap #19: OpenGeocoding [API_KEY]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'Owner free-key signup tap, secure paste; pauses at cap, no overage'),
  I('owner-tap-queue', 'apisports', 'Tap #20: API-SPORTS [API_KEY]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'Owner free-key signup tap, secure paste'),
  I('owner-tap-queue', 'openaq', 'Tap #21: OpenAQ [KEY_STORED_PROBE]', 'TAP_QUEUE', 'src/free-signup-queue.ts', 'Key stored in Netlify Dec 24: dated probe; no second account'),
  I('owner-tap-queue', 'helius', 'Tap #22: Helius Solana [API_KEY]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'Owner free-key signup tap (dashboard only, never CLI), secure paste'),
  I('owner-tap-queue', 'alchemy', 'Tap #23: Alchemy [API_KEY]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'Only if a leg proves thin; owner tap, never upgrade'),
  I('owner-tap-queue', 'n2yo', 'Tap #24: N2YO [API_KEY]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'Owner free-key signup tap, secure paste'),
  I('owner-tap-queue', 'gnews', 'Tap #25: GNews [API_KEY]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'Owner email-only signup tap, secure paste; ~100/day'),
  I('owner-tap-queue', 'mediastack', 'Tap #26: MediaStack [API_KEY]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'Owner email-only signup tap, secure paste; ~100/mo thin garnish'),
  I('owner-tap-queue', 'fred', 'Tap #27: FRED [KEY_STORED_PROBE]', 'TAP_QUEUE', 'src/global-database-categories.ts', 'Series key stored / csv keyless wired: dated probe of keyed leg'),
  I('owner-tap-queue', 'usda-quickstats', 'Tap #28: USDA QuickStats [API_KEY]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'Owner free-key signup tap, secure paste + TEST LIVE'),
  I('owner-tap-queue', 'census-acs', 'Tap #29: Census ACS [KEY_STORED_PROBE]', 'TAP_QUEUE', 'src/global-database-categories.ts', 'Key stored untested: dated probe only'),
  I('owner-tap-queue', 'usajobs', 'Tap #30: USAJobs [API_KEY]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'Owner free-key signup tap, secure paste + TEST LIVE'),
  I('owner-tap-queue', 'courtlistener', 'Tap #31: CourtListener [API_KEY]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'Owner free account/token tap, secure paste; welcome mail Dec 27 suggests activation; still unconfirmed'),
  I('owner-tap-queue', 'congress', 'Tap #32: Congress.gov [KEY_STORED_PROBE]', 'TAP_QUEUE', 'src/global-database-categories.ts', 'Key stored untested: dated probe only'),
  I('owner-tap-queue', 'va-lighthouse', 'Tap #33: VA Lighthouse [API_KEY]', 'TAP_QUEUE', 'src/api-acquisition-registry.ts', 'Owner free-key signup tap, secure paste + TEST LIVE'),
  I('owner-tap-queue', 'anam', 'Tap #34: Anam (avatar) [API_KEY]', 'TAP_QUEUE', 'src/dated-probes-2026-12-27.ts', 'Re-copy key dashboard-to-Netlify by NAME (AUTH_REJECTED Dec 27); never chat; keys queue head per Dec 28-29 record'),
  I('owner-tap-queue', 'geocodio', 'Tap #35: Geocodio [API_KEY]', 'TAP_QUEUE', 'docs/GLOBAL-DATABASE-CATEGORIES-2026-12-30.md', 'Owner free-key signup tap, secure paste; no signup started; added Dec 28-29 tap queue'),
  I('owner-tap-queue', 'counterapi', 'Tap #36: CounterAPI [API_KEY]', 'TAP_QUEUE', 'docs/GLOBAL-DATABASE-CATEGORIES-2026-12-30.md', 'Owner free-key signup tap, secure paste; no signup started; added Dec 28-29 tap queue'),
  I('owner-tap-queue', 'oregon-tripcheck', 'Tap #37: Oregon TripCheck (ODOT) [API_KEY]', 'TAP_QUEUE', 'src/research30-cameras.ts', 'Owner free-key tap for camera expansion; existing partial stays bright'),
  I('owner-tap-queue', 'idaho-511', 'Tap #38: Idaho 511 [API_KEY]', 'TAP_QUEUE', 'src/research30-cameras.ts', 'Owner free-key tap for camera expansion'),
  I('owner-tap-queue', 'utah-udot', 'Tap #39: Utah UDOT [API_KEY]', 'TAP_QUEUE', 'src/research30-cameras.ts', 'Owner free-key tap for camera expansion; existing partial stays bright'),
  I('owner-tap-queue', 'apyhub', 'Tap #40: ApyHub currency [API_KEY]', 'TAP_QUEUE', 'src/research30-cameras.ts', 'Low priority, behind every camera tap; provenance UNKNOWN, never sole FX source'),
  I('owner-tap-queue', 'ipwho-org', 'Tap #41: IPWho.org [API_KEY]', 'TAP_QUEUE', 'src/research30-cameras.ts', 'Server-side only if ever wired; never frontend, never tracking; commercial-restricted; distinct from ipwho.is'),
  I('owner-tap-queue', 'cesium-ion', 'Tap #42: Cesium ion [API_KEY]', 'TAP_QUEUE', 'src/global-database-categories.ts', 'Owner token already pasted Dec 22 (value never recorded): verify stored + quota step-down, no re-paste in chat; Community quota, never charge'),
  I('owner-tap-queue', 'dexpaprika', 'Tap #43: DexPaprika [KEY_STORED_PROBE]', 'TAP_QUEUE', 'src/free-signup-queue.ts', 'Key stored not connected: dated probe; free tiers non-commercial'),
  I('owner-tap-queue', 'lifi', 'Tap #44: LI.FI Partner Portal [KEY_STORED_PROBE]', 'TAP_QUEUE', 'src/free-signup-queue.ts', 'Key stored, quote 502 on record: dated probe; quote observation only; never execute routes'),
  I('owner-tap-queue', 'groq', 'Tap #45: Groq [KEY_STORED_PROBE]', 'TAP_QUEUE', 'src/free-signup-queue.ts', 'Recorded live not remeasured: dated re-probe; no new signup; never auto-upgrade'),
  I('owner-tap-queue', 'openweather', 'Tap #46: OpenWeather [KEY_STORED_PROBE]', 'TAP_QUEUE', 'src/free-signup-queue.ts', 'Recorded live not remeasured: dated re-probe; do NOT enable One Call (card)'),
  I('owner-tap-queue', 'finnhub', 'Tap #47: Finnhub [KEY_STORED_PROBE]', 'TAP_QUEUE', 'src/free-signup-queue.ts', 'Recorded live not remeasured: dated re-probe; personal use only'),
  I('owner-tap-queue', 'alphavantage', 'Tap #48: Alpha Vantage [KEY_STORED_PROBE]', 'TAP_QUEUE', 'src/free-signup-queue.ts', 'Recorded live not remeasured: dated re-probe; 25/day'),
  I('owner-tap-queue', 'serpapi', 'Tap #49: SerpApi [PHONE]', 'TAP_QUEUE', 'src/free-signup-queue.ts', 'Phone verification blocks key: owner phone tap or skip for now; quota hard stop'),
  I('owner-tap-queue', 'relay', 'Tap #50: Relay Protocol [OAUTH]', 'TAP_QUEUE', 'src/free-signup-queue.ts', 'Dashboard human check blocks optional key: owner step; keyless quotes carry; quote observation only'),
  I('owner-tap-queue', 'socket-bungee', 'Tap #51: Socket (Bungee) [OAUTH]', 'TAP_QUEUE', 'src/free-signup-queue.ts', 'Production x-api-key + affiliate approval: owner request-access tap; quote observation only'),
  I('owner-tap-queue', 'tailscale-join', 'Tap #52: Tailscale join [OAUTH]', 'TAP_QUEUE', 'src/free-signup-queue.ts', 'Owner approval tap to join own devices; never silent join'),
  I('owner-tap-queue', 'flickr', 'Tap #53: Flickr [API_KEY]', 'TAP_QUEUE', 'src/global-database-categories.ts', 'Owner API-key tap ONLY with per-photo licence check built first; never blanket licence'),
  I('owner-tap-queue', 'opencorporates', 'Tap #54: OpenCorporates [API_KEY]', 'TAP_QUEUE', 'src/global-database-categories.ts', 'Owner key tap after licence/cost check'),
  I('owner-tap-queue', 'entsoe', 'Tap #55: ENTSO-E / grid operators [API_KEY]', 'TAP_QUEUE', 'src/global-database-categories.ts', 'Owner token tap after licence check'),
  I('owner-tap-queue', 'opentripmap', 'Tap #56: OpenTripMap [API_KEY]', 'TAP_QUEUE', 'src/global-database-categories.ts', 'Owner key tap after licence check'),
  I('owner-tap-queue', 'aishub', 'Tap #57: AISHub / Open Waters [API_KEY]', 'TAP_QUEUE', 'src/global-database-categories.ts', 'Owner key tap only if post-AISStream plan rules it in; shrinking Jan 1 2027'),
  I('owner-tap-queue', 'marinetraffic', 'Tap #58: MarineTraffic [PAID_RULING]', 'TAP_QUEUE', 'src/global-database-categories.ts', 'Keyed/paid tiers: owner ruling naming provider + ceiling before any card/trial; faded until ruled'),
  I('owner-tap-queue', 'earthcam', 'Tap #59: EarthCam embed licence [PAID_RULING]', 'TAP_QUEUE', 'src/global-database-categories.ts', 'Paid licence + licence UNKNOWN: owner ruling before any spend; link-out until then'),
  I('owner-tap-queue', 'spotify-oauth', 'Tap #60: Spotify OAuth profile [OAUTH]', 'TAP_QUEUE', 'src/universal-connector-registry.ts', 'Owner authorize tap; token server-side only; link-out until then; seed profile LINK_OUT_ONLY'),
  I('owner-tap-queue', 'paid-market-data', 'Tap #61: Paid market data (generic D-class) [PAID_RULING]', 'TAP_QUEUE', 'src/universal-connector-registry.ts', 'No spend/card/trial-that-charges without ruling naming provider + ceiling'),
  I('owner-tap-queue', 'tool-router-grants', 'Tap #62: Tool Router grants [OWNER_RULING]', 'TAP_QUEUE', 'src/global-database-categories.ts', 'Owner confirms grants; until then DISABLED/grant-null'),
  I('owner-tap-queue', 'dex-taxonomy-gaps', 'Tap #63: DEX/CEX taxonomy gap promotion (10 areas) [OWNER_RULING]', 'TAP_QUEUE', 'src/dex-cex-operational-areas.ts', 'Owner ruling per gap; never invented taxonomy'),
];

export type TapAuthKind = 'API_KEY' | 'OAUTH' | 'PAID_RULING'
  | 'PHONE' | 'KEY_STORED_PROBE' | 'OWNER_RULING';
export interface TapQueueEntry {
  sequence: number; id: string; label: string;
  authKind: TapAuthKind; ownerAction: string;
  secureDestination: string; evidence: string;
  signupByClaude: false; faded: true; canExecute: false;
}
/** Consolidated owner tap queue, in sequence. Derived from the
 * owner-tap-queue checklist rows so the two can never drift. */
export const OWNER_TAP_QUEUE: readonly TapQueueEntry[] =
  MISS_NOTHING_CHECKLIST
    .filter((i) => i.section === 'owner-tap-queue')
    .map((i, idx) => {
      const kind = (i.label.match(/\[([A-Z_]+)\]/)?.[1]
        ?? 'API_KEY') as TapAuthKind;
      return {
        sequence: idx + 1, id: i.id,
        label: i.label.replace(/^Tap #\d+: /, '').replace(/ \[[A-Z_]+\]$/, ''),
        authKind: kind, ownerAction: i.note,
        secureDestination: SECURE_DESTINATION,
        evidence: i.evidence,
        signupByClaude: false as const,
        faded: true as const, canExecute: false as const,
      };
    });

export function missNothingCensus() {
  const byDisposition = Object.fromEntries(
    CHECKLIST_DISPOSITIONS.map((d) => [d, 0])) as
    Record<ChecklistDisposition, number>;
  const bySection: Record<string, Record<ChecklistDisposition, number>
    & { total: number }> = {};
  for (const s of CHECKLIST_SECTIONS) {
    bySection[s.id] = { WIRED: 0, CATALOG: 0, TAP_QUEUE: 0,
      AVOID: 0, OWED: 0, total: 0 };
  }
  for (const i of MISS_NOTHING_CHECKLIST) {
    byDisposition[i.disposition]++;
    const b = bySection[i.section];
    if (b) { b[i.disposition]++; b.total++; }
  }
  return {
    total: MISS_NOTHING_CHECKLIST.length,
    sections: CHECKLIST_SECTIONS.length,
    byDisposition, bySection,
    tapQueue: OWNER_TAP_QUEUE.length,
    dispositionSum: CHECKLIST_DISPOSITIONS
      .reduce((n, d) => n + byDisposition[d], 0),
    sectionSum: Object.values(bySection)
      .reduce((n, b) => n + b.total, 0),
  };
}

export function missNothingProblems(): string[] {
  const p: string[] = [];
  const sectionIds = new Set(CHECKLIST_SECTIONS.map((s) => s.id));
  const seen = new Set<string>();
  for (const i of MISS_NOTHING_CHECKLIST) {
    const key = `${i.section}/${i.id}`;
    if (seen.has(key)) p.push(`dup ${key}`); seen.add(key);
    if (!sectionIds.has(i.section)) p.push(`unknown section ${key}`);
    if (!CHECKLIST_DISPOSITIONS.includes(i.disposition))
      p.push(`bad disposition ${key}`);
    if (!/^(src|docs|packages)\//.test(i.evidence))
      p.push(`evidence not a repo path ${key}: ${i.evidence}`);
    if (i.canExecute !== false) p.push(`canExecute ${key}`);
    if (i.disposition === 'WIRED' && i.faded)
      p.push(`wired but faded ${key}`);
    if (i.disposition !== 'WIRED' && !i.faded)
      p.push(`non-wired not faded ${key}`);
    if (/sk-[A-Za-z0-9]|api[_-]?key\s*[:=]\s*\S/i.test(i.note))
      p.push(`secret-shaped note ${key}`);
  }
  for (const s of CHECKLIST_SECTIONS) {
    if (!MISS_NOTHING_CHECKLIST.some((i) => i.section === s.id))
      p.push(`empty section ${s.id}`);
  }
  const c = missNothingCensus();
  if (c.dispositionSum !== c.total) p.push('disposition sum != total');
  if (c.sectionSum !== c.total) p.push('section sum != total');
  OWNER_TAP_QUEUE.forEach((t, idx) => {
    if (t.sequence !== idx + 1) p.push(`tap sequence ${t.id}`);
    if (t.signupByClaude !== false) p.push(`signupByClaude ${t.id}`);
    if (!t.secureDestination.includes('Netlify'))
      p.push(`secure destination unnamed ${t.id}`);
    if (!t.ownerAction) p.push(`owner action missing ${t.id}`);
  });
  for (const i of MISS_NOTHING_CHECKLIST) {
    if (i.section === 'wallet-seam'
      && !/NOT_CONNECTED|reserved gate/.test(i.note))
      p.push(`wallet row not seam-only ${i.id}`);
    if (i.section === 'device-seams'
      && !/NOT_CONNECTED|authorized owner/.test(i.note))
      p.push(`device row not owner-seam-only ${i.id}`);
  }
  if (MISS_NOTHING_CAN_EXECUTE !== false) p.push('canExecute');
  return p;
}

