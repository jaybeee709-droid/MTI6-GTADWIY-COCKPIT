/* REPLAY 2027-01-01 onto c27e294: c27 provider sweeps1-12 (1430) + profiles3065 supersede seed999/shortfall1101 pins; historical. */
/* Bot21/30 inventory fill: providers hunt plan + rows (2026-12-30).
 * Owner: full up provider inventory to 2,100 unique, keyless first.
 * Repo-first: seed is DERIVED from provider-registry-2100 (999
 * unique, shortfall 1,101 at write time); every row below is
 * deduped against that seed by the registry's own normalized id
 * (validator-enforced, test-pinned). Candidates are
 * KEYLESS_CANDIDATE_UNTESTED only: listing connects nothing, no
 * signup, no key fetch, no wallet, no execution. Faded/inert
 * until a dated probe passes; licence UNKNOWN = gap, never wired;
 * keyed = tap queue, owner tap only. Hunt quotas are gross
 * targets before dedupe/triage attrition, never claims.
 * CAN_EXECUTE=false, UNKNOWN never zero. Shared seed/panel rows
 * are integrator-only; seed-ready rows exported below. */
import {
  PROVIDER_REGISTRY_SEED, PROVIDER_IMPORT_LANES, providerRegistryCounts,
} from './provider-registry-2100.ts';

export const INVENTORY_FILL_DATE = '2026-12-30' as const;
export const INVENTORY_FILL_CAN_EXECUTE = false as const;
export const INVENTORY_FILL_STATE = 'KEYLESS_CANDIDATE_UNTESTED' as const;

/* Same normalization as provider-registry-2100 dedupe key. */
export const inventoryFillNorm = (s: string): string =>
  s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

export interface InventoryFillCandidate {
  name: string; id: string;
  /** Exactly one sentence, seed-row shape. */
  function: string;
  connectionMethod: string; lane: string;
  relation: 'FALLBACK' | 'COMPLEMENT'; fallbackGroup: string;
  /** Official docs URL; auth/licence evidence read 2026-12-30. */
  evidence: string; licenceNote: string;
  state: typeof INVENTORY_FILL_STATE;
  faded: true; inert: true; canExecute: false;
  probeOwed: string;
}

/* [name, function, method, lane, relation, group, evidence, licence]
 * Keyless = public read with no key/account/token in official docs.
 * Per-record/per-dataset licences stay per-record, never blanket. */
const CANDIDATE_ROWS: Array<[string, string, string, string,
  'FALLBACK' | 'COMPLEMENT', string, string, string]> = [
  ['DataCite', 'Research DOI metadata registry and resolution for datasets and other outputs.', 'REST API (api.datacite.org)', 'Universal Search and knowledge', 'COMPLEMENT', 'scholarly-metadata', 'https://support.datacite.org/docs/api', 'Metadata CC0; linked content licence per record'],
  ['ListenBrainz', 'Open listening-history and music recommendation data from MetaBrainz.', 'REST API (api.listenbrainz.org)', 'Universal Connectors', 'COMPLEMENT', 'music-data', 'https://listenbrainz.readthedocs.io/', 'Public data dumps/API per MetaBrainz terms; user data stays user-owned'],
  ['Open Products Facts', 'Crowdsourced database of general consumer products and ingredients.', 'REST API / bulk download', 'World Globe', 'COMPLEMENT', 'product-databases', 'https://world.openproductsfacts.org/data', 'Database ODbL, contents DbCL, images per-file'],
  ['Open Beauty Facts', 'Crowdsourced database of cosmetics and beauty products and ingredients.', 'REST API / bulk download', 'World Globe', 'COMPLEMENT', 'product-databases', 'https://world.openbeautyfacts.org/data', 'Database ODbL, contents DbCL, images per-file'],
  ['Open Pet Food Facts', 'Crowdsourced database of pet food products and ingredients.', 'REST API / bulk download', 'World Globe', 'COMPLEMENT', 'product-databases', 'https://world.openpetfoodfacts.org/data', 'Database ODbL, contents DbCL, images per-file'],
  ['Integrated Taxonomic Information System', 'Authoritative taxonomic names and classification hierarchy for species.', 'REST/SOAP web service (itis.gov)', 'World Globe', 'FALLBACK', 'taxonomy', 'https://www.itis.gov/web_service.html', 'US-gov public data with credit; check per-record notes'],
  ['Sensor.Community', 'Citizen air-quality sensor network publishing particulate and climate readings.', 'REST API / archive download (data.sensor.community)', 'Guardian', 'FALLBACK', 'air-quality', 'https://github.com/opendata-stuttgart/meta/wiki/EN-APIs', 'Open data per project terms; readings are citizen sensors, quality-flagged'],
  ['UK Carbon Intensity API', 'Great Britain grid carbon intensity and generation mix by half-hour and region.', 'REST API (api.carbonintensity.org.uk)', 'Earnings', 'COMPLEMENT', 'grid-carbon', 'https://api.carbonintensity.org.uk/', 'CC BY 4.0 (NESO); forecast vs actual labelled, GB only'],
  ['PVGIS', 'European Commission photovoltaic and solar radiation estimation service.', 'REST API (re.jrc.ec.europa.eu)', 'Earnings', 'COMPLEMENT', 'solar-resource', 'https://joint-research-centre.ec.europa.eu/pvgis-photovoltaic-geographical-information-system_en', 'EU open data with attribution; modelled estimates, not metered output'],
  ['Our World in Data', 'Curated global development, health, energy and environment indicator datasets.', 'Grapher CSV / catalog download', 'Earnings', 'FALLBACK', 'global-indicators', 'https://docs.owid.io/projects/etl/api/', 'CC BY 4.0 for OWID material; upstream source licence per dataset'],
  ['DBnomics', 'Aggregator of public economic time series from national and international providers.', 'REST API (api.db.nomics.world)', 'Earnings', 'FALLBACK', 'economic-series', 'https://docs.db.nomics.world/web-api/', 'Per-provider licence preserved; aggregator adds no rights'],
  ['Zenodo', 'Open research repository for datasets, software and publications with DOIs.', 'REST API read (zenodo.org/api)', 'Universal Search and knowledge', 'COMPLEMENT', 'research-repositories', 'https://developers.zenodo.org/', 'Per-record licence; metadata open, files per record'],
  ['Figshare', 'Open research repository for datasets, figures and supplemental files.', 'REST API read (api.figshare.com)', 'Universal Search and knowledge', 'COMPLEMENT', 'research-repositories', 'https://docs.figshare.com/', 'Per-item licence, commonly CC BY; never blanket'],
  ['Open Science Framework', 'Open research project, registration and preprint metadata platform.', 'REST API read (api.osf.io)', 'Universal Search and knowledge', 'COMPLEMENT', 'research-repositories', 'https://developer.osf.io/', 'Per-project licence; public metadata only'],
  ['OpenCitations', 'Open scholarly citation links between publications and datasets.', 'REST API (opencitations.net)', 'Universal Search and knowledge', 'COMPLEMENT', 'scholarly-metadata', 'https://opencitations.net/index/api', 'CC0 citation data with attribution requested'],
  ['re3data', 'Registry of research data repositories with subjects and access policies.', 'REST API (re3data.org/api)', 'Universal Search and knowledge', 'COMPLEMENT', 'research-repositories', 'https://www.re3data.org/api/doc', 'Registry metadata open with credit; repositories keep own terms'],
  ['Photon geocoder', 'OpenStreetMap-based geocoding and reverse geocoding search service by komoot.', 'REST API (photon.komoot.io)', 'World Globe', 'FALLBACK', 'geocoding', 'https://photon.komoot.io/', 'Data ODbL (OSM); public instance fair-use, self-host for volume'],
  ['CityBikes', 'Aggregated bike-share network and station availability across operators.', 'REST API (api.citybik.es)', 'World Globe', 'FALLBACK', 'bikeshare', 'https://docs.citybik.es/api/', 'Per-operator feed licence; aggregator terms apply'],
  ['crates.io', 'Rust package registry index and crate metadata.', 'REST API (crates.io/api)', 'Bots', 'COMPLEMENT', 'package-registries', 'https://doc.rust-lang.org/cargo/reference/registry-web-api.html', 'Registry data per crates.io policies; crate licence per crate; descriptive User-Agent required'],
  ['RubyGems', 'Ruby package registry gem metadata and version data.', 'REST API (rubygems.org/api)', 'Bots', 'COMPLEMENT', 'package-registries', 'https://guides.rubygems.org/rubygems-org-api/', 'Gem licence per gem; registry API terms apply'],
  ['Packagist', 'PHP Composer package registry metadata.', 'REST API (packagist.org)', 'Bots', 'COMPLEMENT', 'package-registries', 'https://packagist.org/apidoc', 'Package licence per package; registry terms apply'],
  ['Maven Central', 'Java and JVM artifact repository search and metadata.', 'REST search API (search.maven.org)', 'Bots', 'COMPLEMENT', 'package-registries', 'https://central.sonatype.org/search/rest-api-guide/', 'Artifact licence per artifact; repository terms apply'],
  ['NuGet', 'Dotnet package registry metadata and version data.', 'REST API (api.nuget.org)', 'Bots', 'COMPLEMENT', 'package-registries', 'https://learn.microsoft.com/en-us/nuget/api/overview', 'Package licence per package; registry terms apply'],
  ['Docker Hub', 'Container image registry repository and tag metadata.', 'REST API read (hub.docker.com)', 'Bots', 'COMPLEMENT', 'package-registries', 'https://docs.docker.com/reference/api/hub/latest/', 'Image licence per image; anonymous rate limits apply'],
  ['Homebrew Formulae', 'Homebrew package formula and cask metadata for macOS and Linux.', 'Static JSON API (formulae.brew.sh)', 'Bots', 'COMPLEMENT', 'package-registries', 'https://formulae.brew.sh/docs/api/', 'Homebrew BSD-2-Clause; package licence per formula'],
  ['Flathub', 'Flatpak application store catalog and app metadata.', 'REST API (flathub.org/api)', 'Bots', 'COMPLEMENT', 'package-registries', 'https://docs.flathub.org/', 'App licence per app; catalog metadata per Flathub terms'],
  ['F-Droid', 'Free and open-source Android app repository index and metadata.', 'Repository index download (f-droid.org)', 'Bots', 'COMPLEMENT', 'package-registries', 'https://f-droid.org/docs/All_our_APIs/', 'App licence per app, all FOSS; index open'],
  ['GitLab', 'Public project, group and release metadata from the GitLab forge.', 'REST API read (gitlab.com/api/v4)', 'Bots', 'FALLBACK', 'code-forges', 'https://docs.gitlab.com/ee/api/rest/', 'Project licence per project; anonymous rate limits apply'],
  ['Codeberg', 'Public project and release metadata from the Codeberg Forgejo forge.', 'REST API read (codeberg.org/api/v1)', 'Bots', 'FALLBACK', 'code-forges', 'https://codeberg.org/api/swagger', 'Project licence per project; instance terms apply'],
  ['OpenML', 'Machine-learning datasets, tasks, flows and runs catalog.', 'REST API (openml.org/api)', 'Bots', 'COMPLEMENT', 'ml-datasets', 'https://www.openml.org/apis', 'Dataset licence per dataset; catalog CC BY'],
  ['UCI Machine Learning Repository', 'Curated machine-learning datasets for research and teaching.', 'Dataset download / API (archive.ics.uci.edu)', 'Bots', 'COMPLEMENT', 'ml-datasets', 'https://archive.ics.uci.edu/', 'Mostly CC BY 4.0; licence recorded per dataset'],
  ['Earth Search STAC', 'SpatioTemporal Asset Catalog search over AWS open Earth-observation data.', 'STAC API (earth-search.aws.element84.com)', 'World Globe', 'FALLBACK', 'earth-observation-catalogs', 'https://earth-search.aws.element84.com/v1', 'Per-collection licence (Sentinel/Landsat terms); requester-pays assets excluded'],
  ['Microsoft Planetary Computer', 'SpatioTemporal Asset Catalog of open geospatial datasets on Azure.', 'STAC API catalog read', 'World Globe', 'FALLBACK', 'earth-observation-catalogs', 'https://planetarycomputer.microsoft.com/docs/concepts/stac/', 'Per-dataset licence; asset signing is a separate step, catalog read keyless'],
  ['Registry of Open Data on AWS', 'Catalog of public datasets hosted on AWS with access instructions.', 'Static catalog (registry.opendata.aws)', 'Universal Connectors', 'COMPLEMENT', 'dataset-catalogs', 'https://registry.opendata.aws/', 'Per-dataset licence; catalog listing grants no rights'],
  ['ArcGIS Hub', 'Search across public ArcGIS open-data sites and their datasets.', 'REST API (hub.arcgis.com)', 'World Globe', 'COMPLEMENT', 'dataset-catalogs', 'https://hub.arcgis.com/pages/open-data-api', 'Per-dataset licence from publishing agency; record before display'],
  ['SMHI Open Data', 'Swedish meteorological and hydrological observations, forecasts and warnings.', 'REST API (opendata-download-metobs.smhi.se)', 'World Globe', 'FALLBACK', 'national-met-services', 'https://opendata.smhi.se/metobs/introduction', 'CC BY 4.0 with SMHI attribution; Sweden coverage only'],
  ['GeoSphere Austria Data Hub', 'Austrian weather station observations, forecasts and warnings.', 'REST API (dataset.api.hub.geosphere.at)', 'World Globe', 'FALLBACK', 'national-met-services', 'https://data.hub.geosphere.at/en/showcase/api-grundlagen', 'CC BY 4.0 per GeoSphere; official docs: no API key, 5 req/s and 240 req/h limits'],
  ['ECCC GeoMet', 'Environment and Climate Change Canada weather and climate geospatial services.', 'OGC WMS/WFS/GeoJSON (geo.weather.gc.ca)', 'World Globe', 'FALLBACK', 'national-met-services', 'https://eccc-msc.github.io/open-data/msc-geomet/readme_en/', 'Open Government Licence Canada; attribution required'],
  ['Ember', 'Global electricity generation, demand and emissions datasets and analysis.', 'Dataset download (ember-energy.org)', 'Earnings', 'COMPLEMENT', 'energy-data', 'https://ember-energy.org/data/', 'CC BY 4.0 with Ember attribution; release-dated, not live'],
  ['Humanitarian Data Exchange', 'Humanitarian datasets from UN agencies and NGOs by country and theme.', 'CKAN API read (data.humdata.org)', 'Guardian', 'COMPLEMENT', 'dataset-catalogs', 'https://data.humdata.org/faqs/devs', 'Per-dataset licence; sensitive datasets excluded, aggregate only'],
  ['OpenAIRE', 'European open-science research products, projects and organizations graph.', 'REST API (api.openaire.eu)', 'Universal Search and knowledge', 'COMPLEMENT', 'scholarly-metadata', 'https://graph.openaire.eu/develop/api.html', 'Metadata open with credit; full text per source licence'],
  ['ICIJ Offshore Leaks Database', 'Investigative database of offshore entities from leaked records.', 'Database download / search (offshoreleaks.icij.org)', 'Guardian', 'COMPLEMENT', 'public-records', 'https://offshoreleaks.icij.org/pages/database', 'CC BY-SA 4.0 database; naming people needs care, link-out first'],
];

export const INVENTORY_FILL_CANDIDATES: InventoryFillCandidate[] =
  CANDIDATE_ROWS.map(([name, fn, connectionMethod, lane, relation,
    fallbackGroup, evidence, licenceNote]) => ({
    name, id: inventoryFillNorm(name), function: fn, connectionMethod,
    lane, relation, fallbackGroup, evidence, licenceNote,
    state: INVENTORY_FILL_STATE, faded: true, inert: true,
    canExecute: false,
    probeOwed: 'Dated probe: one bounded keyless read, record status, rate headers, licence/attribution fields; 429 = hard stop, no retry hop',
  }));

/* ---- Hunt plan: quotas sum to the seed shortfall ------------ */
export interface InventoryFillHuntLane {
  id: string; catalog: string; unit: string; quota: number;
  keylessFilter: string; dedupeKey: string; batch: string;
  evidenceFields: string; stopRule: string;
}
const STOP = 'Skip to next on key/account/captcha/charge/ID demand, 429, or UNKNOWN licence; never evade, never duplicate-account around quota';
const EVIDENCE = 'name, one-sentence function, method, auth class, licence + attribution, quota/limits, coverage, evidence URL, probe date/result';
export const INVENTORY_FILL_HUNT_PLAN: InventoryFillHuntLane[] = [
  { id: 'hunt-mobility-database', catalog: 'Mobility Database', unit: 'distinct transit agency / feed provider', quota: 243, /* Jan2 cycle7 integrator: seed 1014->1016, shortfall 1086->1084, largest quota -2 */
    keylessFilter: 'authentication_type = none only; GTFS/GTFS-RT/GBFS feed URL public', dedupeKey: 'normalized agency name + country (feed ids are not providers)',
    batch: '50 agencies per batch, one country at a time', evidenceFields: EVIDENCE, stopRule: STOP },
  { id: 'hunt-apis-guru', catalog: 'APIs.guru OpenAPI Directory', unit: 'distinct provider domain', quota: 180,
    keylessFilter: 'OpenAPI security empty/absent on read operations, confirmed on provider docs', dedupeKey: 'provider domain, then normalized name vs seed',
    batch: '40 domains per batch', evidenceFields: EVIDENCE, stopRule: STOP },
  { id: 'hunt-public-apis-noauth', catalog: 'public-apis community list (Auth = No subset)', unit: 'distinct API provider', quota: 140,
    keylessFilter: 'Auth column No + HTTPS Yes, re-verified on provider site (list alone never suffices)', dedupeKey: 'normalized provider name vs seed + candidate rows',
    batch: '40 providers per batch', evidenceFields: EVIDENCE, stopRule: STOP },
  { id: 'hunt-open-data-publishers', catalog: 'data.gov / data.europa.eu / national open-data portals', unit: 'distinct publishing agency', quota: 150,
    keylessFilter: 'open licence recorded + keyless API/download (api.data.gov keyed catalog stays tap)', dedupeKey: 'normalized agency name + jurisdiction',
    batch: '30 agencies per portal', evidenceFields: EVIDENCE, stopRule: STOP },
  { id: 'hunt-camera-operators', catalog: 'World camera agency registries', unit: 'distinct DOT / city / business camera operator', quota: 120,
    keylessFilter: 'official public still/HLS/embed with licence; private cameras excluded always', dedupeKey: 'normalized operator name + country; gap countries first (Africa/Asia)',
    batch: '20 operators per batch, stills dated never live video', evidenceFields: EVIDENCE, stopRule: STOP },
  { id: 'hunt-socrata-ckan-publishers', catalog: 'Socrata / CKAN portal federation', unit: 'distinct publishing agency per portal, deduped across portals', quota: 90,
    keylessFilter: 'anonymous SODA/CKAN read; allowlisted dataset ids only, app token never fetched', dedupeKey: 'normalized agency name (same agency on two portals = one provider)',
    batch: '15 portals per batch', evidenceFields: EVIDENCE, stopRule: STOP },
  { id: 'hunt-gbfs-operators', catalog: 'GBFS systems catalog (MobilityData)', unit: 'distinct bike/scooter-share operator', quota: 45,
    keylessFilter: 'public gbfs.json discovery with no auth; operator licence recorded', dedupeKey: 'normalized operator name + city (systems are not providers)',
    batch: '25 operators per batch', evidenceFields: EVIDENCE, stopRule: STOP },
  { id: 'hunt-national-met-hydro', catalog: 'National met/hydro open-data services (WMO members)', unit: 'distinct national service', quota: 40,
    keylessFilter: 'documented keyless API/download + open licence (keyed services to tap queue)', dedupeKey: 'normalized service name + country',
    batch: '10 services per batch', evidenceFields: EVIDENCE, stopRule: STOP },
  { id: 'hunt-stac-publishers', catalog: 'STAC catalog index / EO data publishers', unit: 'distinct catalog publisher', quota: 40,
    keylessFilter: 'keyless STAC catalog read; per-collection licence; requester-pays/signed assets excluded', dedupeKey: 'normalized publisher name (collections are not providers)',
    batch: '10 catalogs per batch', evidenceFields: EVIDENCE, stopRule: STOP },
  { id: 'hunt-biodiversity-publishers', catalog: 'GBIF / ChecklistBank dataset publishers', unit: 'distinct dataset publisher', quota: 36,
    keylessFilter: 'CC0/CC BY datasets with keyless download/API; sensitive-species rules honoured', dedupeKey: 'normalized publisher name (datasets are not providers)',
    batch: '20 publishers per batch', evidenceFields: EVIDENCE, stopRule: STOP },
];

/* ---- Found but NOT keyless: tap / gap, faded inert ---------- */
export interface InventoryFillRow {
  id: string; name: string; disposition: 'TAP' | 'GAP';
  truth: string; nextStep: string;
  faded: true; inert: true; canExecute: false;
}
const R = (r: Omit<InventoryFillRow, 'faded' | 'inert' | 'canExecute'>): InventoryFillRow =>
  ({ ...r, faded: true, inert: true, canExecute: false });

export const INVENTORY_FILL_TAP: InventoryFillRow[] = [
  ['tap-aemet', 'AEMET OpenData', 'Free API key required for Spanish weather data.'],
  ['tap-knmi', 'KNMI Data Platform', 'API key required for Dutch weather datasets.'],
  ['tap-dmi', 'DMI Open Data', 'API key required for Danish weather data.'],
  ['tap-met-office-datahub', 'UK Met Office DataHub', 'Free account/API key required; SMHI/GeoSphere/ECCC keyless legs carry meanwhile.'],
  ['tap-electricity-maps', 'Electricity Maps', 'API key required for grid carbon data; UK Carbon Intensity keyless leg covers GB.'],
  ['tap-acled', 'ACLED', 'Account/API key required for conflict event data; never scrape around it.'],
  ['tap-meteostat', 'Meteostat', 'Key via RapidAPI/account for station weather history.'],
  ['tap-bhl', 'Biodiversity Heritage Library', 'API key required for BHL API v3.'],
].map(([id, name, truth]) => R({ id, name, disposition: 'TAP', truth,
  nextStep: 'Owner tap only: official signup prepared, secure paste to Netlify env name only, dated TEST LIVE; skip on hard captcha/charge/ID beyond ruling.' }));

export const INVENTORY_FILL_GAP: InventoryFillRow[] = [
  ['gap-open-notify', 'Open Notify', 'Keyless ISS endpoints but licence UNKNOWN/unverified; link-out only until terms proven.'],
  ['gap-lorem-picsum', 'Lorem Picsum', 'Keyless placeholder images but per-photo Unsplash licence; never display as ours.'],
  ['gap-stooq', 'Stooq', 'Keyless CSV quotes but reuse terms unclear for display/redistribution; observation link-out only.'],
  ['gap-unpaywall', 'Unpaywall', 'API requires a contact email parameter; no personal email is ever sent by a leg.'],
].map(([id, name, truth]) => R({ id, name, disposition: 'GAP', truth,
  nextStep: 'Licence/terms audit from primary source first; only then propose wiring or tap queue.' }));

/* ---- Integrator seed-ready rows (seed file NOT edited here) - */
export const INVENTORY_FILL_SEED_ROWS = INVENTORY_FILL_CANDIDATES.map((c) => ({
  id: c.id, name: c.name, function: c.function,
  connectionMethod: c.connectionMethod, freeAccess: 'KEYLESS_CANDIDATE',
  lane: c.lane, relation: c.relation, fallbackGroup: c.fallbackGroup,
  nextProvider: null, source: `inventory-fill-2026-12-30 ${c.evidence}`,
  execution: 'DISABLED',
}));

export function inventoryFillCounts() {
  const seed = providerRegistryCounts();
  const quotaTotal = INVENTORY_FILL_HUNT_PLAN.reduce((s, l) => s + l.quota, 0);
  return {
    seedUnique: seed.seedUnique, target: seed.target,
    shortfall: seed.shortfall, importLanes: PROVIDER_IMPORT_LANES.length,
    candidates: INVENTORY_FILL_CANDIDATES.length,
    huntLanes: INVENTORY_FILL_HUNT_PLAN.length, quotaTotal,
    tap: INVENTORY_FILL_TAP.length, gap: INVENTORY_FILL_GAP.length,
    projectedIfAllCandidatesPass: seed.seedUnique + INVENTORY_FILL_CANDIDATES.length,
    remainingAfterCandidates: seed.shortfall - INVENTORY_FILL_CANDIDATES.length,
    canExecute: INVENTORY_FILL_CAN_EXECUTE,
  };
}

export function inventoryFillProblems(): string[] {
  const p: string[] = [];
  const seedIds = new Set(PROVIDER_REGISTRY_SEED.map((s) => s.id));
  const seen = new Set<string>();
  for (const c of INVENTORY_FILL_CANDIDATES) {
    if (seen.has(c.id)) p.push(`duplicate candidate ${c.id}`); seen.add(c.id);
    if (seedIds.has(c.id)) p.push(`candidate already in seed: ${c.name}`);
    if (c.id !== inventoryFillNorm(c.name)) p.push(`${c.name} id not normalized`);
    if ((c.function.match(/\./g) ?? []).length !== 1 || !c.function.endsWith('.'))
      p.push(`${c.name} function not one sentence`);
    if (!c.evidence.startsWith('https://')) p.push(`${c.name} evidence not https`);
    if (/api[_-]?key=|token=|secret|password/i.test(c.evidence))
      p.push(`${c.name} secret-shaped evidence url`);
    if (!c.licenceNote || /^UNKNOWN/i.test(c.licenceNote))
      p.push(`${c.name} licence UNKNOWN must be gap, not candidate`);
    if (c.state !== 'KEYLESS_CANDIDATE_UNTESTED' || !c.faded || !c.inert
      || c.canExecute !== false) p.push(`${c.name} state promoted`);
    if (/deepseek/i.test(c.name)) p.push('excluded provider present');
  }
  const counts = inventoryFillCounts();
  if (counts.quotaTotal !== counts.shortfall)
    p.push(`hunt quotas ${counts.quotaTotal} != shortfall ${counts.shortfall}`);
  if (counts.seedUnique + counts.shortfall !== counts.target)
    p.push('seed + shortfall != target');
  const laneIds = new Set<string>();
  for (const l of INVENTORY_FILL_HUNT_PLAN) {
    if (laneIds.has(l.id)) p.push(`duplicate hunt lane ${l.id}`); laneIds.add(l.id);
    if (!Number.isInteger(l.quota) || l.quota <= 0) p.push(`${l.id} quota`);
    if (!l.keylessFilter || !l.dedupeKey || !l.batch || !l.evidenceFields
      || !/429/.test(l.stopRule)) p.push(`${l.id} incomplete plan row`);
  }
  for (const row of [...INVENTORY_FILL_TAP, ...INVENTORY_FILL_GAP]) {
    if (seen.has(inventoryFillNorm(row.name)))
      p.push(`tap/gap duplicates candidate: ${row.name}`);
    if (seedIds.has(inventoryFillNorm(row.name)))
      p.push(`tap/gap already in seed: ${row.name}`);
    if (!row.faded || !row.inert || row.canExecute !== false)
      p.push(`${row.id} must stay faded/inert`);
  }
  if (INVENTORY_FILL_SEED_ROWS.length !== INVENTORY_FILL_CANDIDATES.length)
    p.push('seed rows != candidates');
  if (INVENTORY_FILL_CAN_EXECUTE !== false) p.push('CAN_EXECUTE promoted');
  return p;
}
