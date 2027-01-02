/* Jan2 2027 cycle8 Lane A: DISCOVERED provider pool, extracted
 * so provider-registry-2100 can fold it into the seed without a
 * circular import (inventory-seed-fill and inventory-fill-
 * providers both read the registry; neither can feed it).
 *
 * Pool = provider sweeps 1-12 (1,430 rows, via the frozen
 * snapshot in provider-discovered-rows-20270102 — sweeps
 * import profile batches that import the registry, so a
 * direct import would be circular; cycle4 validator checks
 * snapshot drift against the live sweeps) + the 42 keyless
 * candidates formerly in inventory-fill-providers (moved here
 * verbatim, re-exported there), deduped by the registry
 * normalized id against each other only: gross 1,472, 6
 * candidate duplicates of sweep rows dropped, 1,466 unique.
 * Ranked keyless-first (A, F, G, B, C; stable by source order).
 * The registry folds the first (target - base seed) ranked
 * rows as freeAccess DISCOVERED; the rest stay surplus beyond
 * the 2,100, owner-tap only. Every pool row is DISCOVERED
 * only: faded/inert, connected 0, live 0, execution DISABLED;
 * DISCOVERED is not verified, not free-claimed, not connected.
 * No signup, key, wallet or trade is performed or implied. */
import { DISCOVERED_SWEEP_ROWS_SNAPSHOT } from './provider-discovered-rows-20270102.ts';

export const DISCOVERED_POOL_DATE = '2027-01-02' as const;
export const DISCOVERED_POOL_EXECUTION = 'DISABLED' as const;
export function discoveredPoolCanExecute(): false { return false; }

/* Same normalization as provider-registry-2100's dedupe key. */
export const seedFillNorm = (s: string): string =>
  s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
export const inventoryFillNorm = seedFillNorm;

export const INVENTORY_FILL_STATE = 'KEYLESS_CANDIDATE_UNTESTED' as const;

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

export type SeedFillAuth = 'A' | 'B' | 'C' | 'F' | 'G';
/** Keyless first, catalog/manual next, owner-tap last. */
export const AUTH_RANK: Record<SeedFillAuth, number> =
  { A: 0, F: 1, G: 2, B: 3, C: 4 };
export const NEXT_STEP: Record<SeedFillAuth, string> = {
  A: 'Wire keyless, then dated probe; 429 = hard stop, quota steps down never charges',
  F: 'Repository/catalog discovery only, never bright as live data',
  G: 'Manual import / official link-out only; freshness is the import date',
  B: 'Owner tap only: free signup one by one, secure paste to Netlify env NAME only, dated TEST LIVE; skip on hard captcha/charge/ID',
  C: 'Owner tap only: OAuth authorize on the provider screen, dated read probe; stored is not connected',
};

export interface DiscoveredPoolRow {
  id: string; name: string; section: string;
  hookupMethod: string; authClass: SeedFillAuth; costClass: string;
  sourceUrl: string;
  /** Owning in-repo registry file this row was taken from. */
  sourceFile: string;
  origin: 'provider-sweep' | 'inventory-fill-candidates';
  /** One-sentence function where the source recorded one
   *  (candidates); null for sweep rows, never invented. */
  fn: string | null;
  state: 'DISCOVERED';
  nextStep: string;
  faded: true; inert: true; canExecute: false;
}

type PoolRow = DiscoveredPoolRow & { order: number };
const pool: PoolRow[] = [];
const seen = new Set<string>();
let grossPool = 0;
let duplicatesDropped = 0;
let order = 0;
function offer(row: Omit<PoolRow, 'order'>): void {
  grossPool += 1;
  if (seen.has(row.id) || /deepseek/.test(row.id)) {
    duplicatesDropped += 1;
    return;
  }
  seen.add(row.id);
  pool.push({ ...row, order: order++ });
}

/* Sweep rows from the frozen snapshot, already keyless-first
 * ranked within auth class; re-ranking below with candidates
 * (offered after, as before) reproduces the original order. */
const SWEEP_ROWS: Array<Omit<PoolRow, 'order'>> =
  DISCOVERED_SWEEP_ROWS_SNAPSHOT.map((line) => {
    const [name, section, authClass, hookupMethod, costClass,
      sourceUrl, sourceFile] = line.split('|');
    return {
      id: seedFillNorm(name), name, section, hookupMethod,
      authClass: authClass as SeedFillAuth, costClass,
      sourceUrl, sourceFile, origin: 'provider-sweep' as const,
      fn: null, state: 'DISCOVERED' as const,
      nextStep: NEXT_STEP[authClass as SeedFillAuth] ?? NEXT_STEP.G,
      faded: true as const, inert: true as const, canExecute: false as const,
    };
  });

for (const r of SWEEP_ROWS) offer(r);
for (const c of INVENTORY_FILL_CANDIDATES) {
  offer({
    id: c.id, name: c.name, section: c.lane,
    hookupMethod: c.connectionMethod, authClass: 'A',
    costClass: 'FREE_KEYLESS_CANDIDATE_UNTESTED',
    sourceUrl: c.evidence,
    sourceFile: 'src/provider-discovered-pool-20270102.ts',
    origin: 'inventory-fill-candidates', fn: c.function,
    state: 'DISCOVERED', nextStep: NEXT_STEP.A,
    faded: true, inert: true, canExecute: false,
  });
}

/* Keyless-first ranking; stable within an auth class by source
 * order, so the fold selection is reproducible and auditable. */
export const DISCOVERED_POOL_RANKED: DiscoveredPoolRow[] =
  [...pool]
    .sort((a, b) => AUTH_RANK[a.authClass] - AUTH_RANK[b.authClass]
      || a.order - b.order)
    .map(({ order: _order, ...row }) => row);

export function discoveredPoolCounts() {
  return {
    grossPool, duplicatesDropped,
    poolUnique: DISCOVERED_POOL_RANKED.length,
    candidates: INVENTORY_FILL_CANDIDATES.length,
    connected: 0, live: 0, canExecute: false as const,
  };
}

export function discoveredPoolProblems(): string[] {
  const p: string[] = [];
  const c = discoveredPoolCounts();
  if (c.poolUnique + c.duplicatesDropped !== c.grossPool)
    p.push('pool + duplicates != gross pool');
  const ids = new Set<string>();
  let lastRank = -1;
  for (const r of DISCOVERED_POOL_RANKED) {
    if (ids.has(r.id)) p.push(`duplicate pool row ${r.id}`);
    ids.add(r.id);
    if (r.id !== seedFillNorm(r.name)) p.push(`${r.name} id not normalized`);
    if (/deepseek/i.test(r.name)) p.push('excluded provider present');
    if (!r.sourceUrl.startsWith('https://'))
      p.push(`${r.name} source not https`);
    if (/[?&](api[_-]?key|token|secret|password)=/i.test(r.sourceUrl))
      p.push(`${r.name} secret-shaped source url`);
    if (r.state !== 'DISCOVERED' || !r.faded || !r.inert
      || r.canExecute !== false) p.push(`${r.name} state promoted`);
    if (!r.nextStep) p.push(`${r.name} missing next step`);
    if (AUTH_RANK[r.authClass] < lastRank)
      p.push('pool ranking is not keyless-first');
    lastRank = Math.max(lastRank, AUTH_RANK[r.authClass]);
  }
  if (discoveredPoolCanExecute() !== false) p.push('CAN_EXECUTE promoted');
  return p;
}
