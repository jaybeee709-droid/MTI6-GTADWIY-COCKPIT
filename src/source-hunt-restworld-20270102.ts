/* Jan2 2027 scaleup Lane D: world source hunt Asia /
 * Africa / Oceania / Middle East + camera gap48 +
 * property faded1/gap2 (Kiribati, North Korea).
 * Base cycle8 read-only (integrate/src/cycle8-gaps-
 * 20270102.ts + gap-fill-20270101 buckets); this file
 * imports nothing, integrator folds. DISCOVERED only:
 * lawful public sources, official/operator link-out,
 * NO scraping/signup/key/fetch/probe, no listings/
 * photos/plans copied, no personal contacts held,
 * execution DISABLED, connected/live 0, stills and
 * directory claims never LIVE. URLs verbatim from
 * Jan2 2027 search results. Wired = 0 honest: nothing
 * was probed or wired this lane; keyless-looking rows
 * are CATALOG candidates for a dated probe, keyed
 * rows are FADED_INERT owner-tap queue. Enforcement/
 * facial-recognition/unsecured-camera sources refused. */

export const RESTWORLD_DATE = '2027-01-02' as const;
export const RESTWORLD_EXECUTION = 'DISABLED' as const;
export function restworldCanExecute(): false { return false; }

export type RestworldState =
  | 'WIRED' | 'CATALOG_LINK_OUT' | 'FADED_INERT' | 'GAP' | 'NO_FIND';
export type EvidenceLabel =
  | 'SEARCH_SNIPPET_2027-01-02' | 'DATED_ZERO_INDEX'
  | 'DIRECTORY_CLAIM_UNVERIFIED' | 'OFFICIAL_PORTAL_CLAIM'
  | 'THIRD_PARTY_CHECK_DATED' | 'CARRIED_CYCLE8';

export interface RestworldRow {
  region: 'Asia' | 'Africa' | 'Oceania' | 'Middle East';
  country: string; name: string; kind: string;
  state: RestworldState; evidence: EvidenceLabel;
  url: string; note: string;
}

/* Regional lawful source hunt. Counts by state are
 * computed below; no row is WIRED and none is LIVE. */
export const REGIONAL_SOURCE_ROWS: RestworldRow[] = [
  { region: 'Africa', country: 'Africa (regional)', name: 'openAFRICA / open.africa CKAN catalogue',
    kind: 'open-data-catalogue', state: 'CATALOG_LINK_OUT', evidence: 'THIRD_PARTY_CHECK_DATED',
    url: 'https://greatapis.com/api/openafrica/',
    note: 'Jan2 search: CKAN Action API, public read/package_search keyless, write needs key (refused); third-party check Dec23 2026 says moved to open.africa, old domain redirects, no CORS header seen so server-side only; licence per dataset UNKNOWN until read; dated probe owed before any wiring' },
  { region: 'Africa', country: 'Somaliland', name: 'OpenSomaliland Open Data Portal',
    kind: 'open-data-portal', state: 'CATALOG_LINK_OUT', evidence: 'SEARCH_SNIPPET_2027-01-02',
    url: 'https://opensomaliland.org/',
    note: 'Jan2 search (crawled 2d ago): catalogue last updated Jan1 2027, 63 datasets/624 resources claimed, documented REST API "No key is needed"; foundation-run not proven official; licence terms to read on portal; link-out only' },
  { region: 'Africa', country: 'Africa (regional)', name: 'PollsAfrica public data (open files + keyed API)',
    kind: 'gov/elections/indicators', state: 'FADED_INERT', evidence: 'SEARCH_SNIPPET_2027-01-02',
    url: 'https://pollsafrica.com/developers',
    note: 'Jan2 search (crawled 4h ago): CC BY 4.0, CSV/open JSON downloads keyless but API needs a free key by email request (owner-tap queue, none requested); endpoint list alone answers keyless; faded/inert until owner ruling' },
  { region: 'Africa', country: 'Africa (regional)', name: 'Africa API indicators/markets',
    kind: 'indicators-api', state: 'FADED_INERT', evidence: 'SEARCH_SNIPPET_2027-01-02',
    url: 'https://africa-api.com/docs/coverage',
    note: 'Jan2 search (crawled 18h ago): 54-country historical catalog claimed, data routes need Bearer key (owner-tap queue, none requested); much republished World Bank/UN series, prefer originals; faded/inert' },
  { region: 'Oceania', country: 'Pacific Islands (regional)', name: 'Pacific Data Hub portals (SPC)',
    kind: 'open-data-portal', state: 'CATALOG_LINK_OUT', evidence: 'SEARCH_SNIPPET_2027-01-02',
    url: 'https://pacificdata.org/portals',
    note: 'Jan2 search (crawled 3d ago): SPC hub for 22 Pacific Island nations, CKAN catalogue + Digital Earth Pacific/Ocean/Environment portals; per-dataset licence to read; link-out only, microdata access-by-application refused' },
  { region: 'Oceania', country: 'Pacific Islands (regional)', name: 'PDH.stat / Pacific Data Hub statistical API',
    kind: 'statistics-api', state: 'FADED_INERT', evidence: 'SEARCH_SNIPPET_2027-01-02',
    url: 'https://dlthub.com/context/source/pacific-data-hub',
    note: 'Jan2 search: sources conflict - one says all requests need Bearer token, same page says PDH.stat generally public; auth UNKNOWN, no token sought; faded/inert until official docs read + dated probe; paid reseller wrappers refused' },
  { region: 'Asia', country: 'ASEAN (regional)', name: 'ASEAN in Data API + MCP',
    kind: 'indicators-api', state: 'CATALOG_LINK_OUT', evidence: 'SEARCH_SNIPPET_2027-01-02',
    url: 'https://asean.bettergov.ph/api',
    note: 'Jan2 search (crawled 2d ago): 56 published tables, JSON API + read-only MCP, no account/key, public CORS; explicitly an archived research collection, NOT a live upstream feed; licence per table to read; link-out only' },
  { region: 'Asia', country: 'ASEAN (regional)', name: 'AgentDataHub ASEAN tables (World Bank republication)',
    kind: 'indicators-tables', state: 'FADED_INERT', evidence: 'SEARCH_SNIPPET_2027-01-02',
    url: 'https://api.agentdatahub.de/tables/wb.NY.GNP.MKTP.CD/ASEAN',
    note: 'Jan2 search: keyless limited calls claimed, source World Bank WDI CC-BY 4.0 as of Dec25 2026; duplicate of an original MTI6 should use direct; faded/inert, never sole provider' },
  { region: 'Middle East', country: 'Saudi Arabia', name: 'Saudi Open Data Platform (SDAIA)',
    kind: 'open-data-portal', state: 'CATALOG_LINK_OUT', evidence: 'OFFICIAL_PORTAL_CLAIM',
    url: 'https://en.wikipedia.org/wiki/Open.data.gov.sa',
    note: 'Jan2 search: official portal open.data.gov.sa (URL as stated in snippet, not fetched), datasets downloadable without registration, CSV/JSON/XML + APIs, Open Data Commons Attribution licence claimed; counts in snippet dated Jun2025, not current; link-out only' },
  { region: 'Middle East', country: 'United Arab Emirates', name: 'Bayanat.ae UAE Open Data Portal',
    kind: 'open-data-portal', state: 'CATALOG_LINK_OUT', evidence: 'OFFICIAL_PORTAL_CLAIM',
    url: 'https://assets.u.ae/api/public/content/12dc6e1577d64e6183100b8cbc93340c?v=49406366',
    note: 'Jan2 search: official user guide (crawled 20h ago) documents dataset browse/download + Developers API guide; dataset counts in other snippets dated 2022/May2025 conflict, quoted as neither; API key need UNKNOWN; link-out only' },
  { region: 'Middle East', country: 'United Arab Emirates', name: 'Open Emirates Intelligence (independent MCP/REST)',
    kind: 'indicators-api', state: 'FADED_INERT', evidence: 'SEARCH_SNIPPET_2027-01-02',
    url: 'https://glama.ai/mcp/servers/zadstack/uaemcp',
    note: 'Jan2 search: independent, explicitly not UAE-government affiliated; hosted MCP needs X-API-Key (owner-tap queue, none requested), public REST rate-limited claimed; source-cited design noted; faded/inert, official Bayanat preferred' },
  { region: 'Middle East', country: 'Kuwait', name: 'Kuwait centralised open-data portal',
    kind: 'open-data-portal', state: 'NO_FIND', evidence: 'SEARCH_SNIPPET_2027-01-02',
    url: 'https://orfme.org/research/gulf-digital-transformation-open-data/',
    note: 'Jan2 search: Gulf survey (data as of May6 2025) says barring Kuwait, which has no centralised portal, Gulf states publish via portals; no Kuwait portal found this hunt; stays GAP for this kind, UNKNOWN never zero for other kinds' },
];

/* Camera gap48 (cycle8 base): 53 buckets minus
 * Madagascar/Lesotho/Angola/Qatar/Mongolia closed in
 * cycles 4-6. List embedded so this lane validates
 * standalone; integrator dedupes against cycle6. */
export const CAMERA_GAP48_RESTWORLD = [
  'Mozambique', 'Uganda', 'Bangladesh', 'Cuba', 'Haiti', 'Kuwait',
  'North Korea', 'Yemen', 'Algeria', 'Bhutan', 'Brunei', 'Suriname',
  'Turkmenistan', 'Afghanistan', 'Benin', 'Burkina Faso', 'Burundi',
  'Cameroon', 'Central African Rep.', 'Chad', 'Congo', "Côte d'Ivoire",
  'Djibouti', 'Eq. Guinea', 'Eritrea', 'Fr. S. Antarctic Lands',
  'Gabon', 'Gambia', 'Guinea', 'Guinea-Bissau', 'Liberia', 'Libya',
  'Mali', 'Mauritania', 'Myanmar', 'Niger', 'Papua New Guinea',
  'S. Sudan', 'Sierra Leone', 'Solomon Is.', 'Somalia', 'Somaliland',
  'Sudan', 'Syria', 'Timor-Leste', 'Togo', 'W. Sahara', 'eSwatini',
] as const;

/* Fresh Jan2 hunt of gap48 countries not hunted in
 * cycles 4-8. NO catalog-grade find: directory/guide
 * claims with unnamed operators are FADED candidates
 * inside the gap; dated zero-indexes are NO_FIND.
 * Gap stays 48; nothing closes, nothing is LIVE. */
export const CAMERA_HUNT_RESTWORLD: RestworldRow[] = [
  { region: 'Africa', country: 'Benin', name: 'Discover Our Globe Benin city guides claiming live webcams',
    kind: 'aggregator-guide', state: 'FADED_INERT', evidence: 'DIRECTORY_CLAIM_UNVERIFIED',
    url: 'https://www.discoverourglobe.com/city-guides',
    note: 'Jan2 search (crawled <1h ago): 4 Benin guides (Abomey-Calavi/Porto-Novo/Ouidah/Grand-Popo) with "Live webcams in Benin" claim, no named operator/location in snippet; candidate only, does NOT close gap' },
  { region: 'Africa', country: 'Chad', name: 'Discover Our Globe Chad city guides claiming live webcams',
    kind: 'aggregator-guide', state: 'FADED_INERT', evidence: 'DIRECTORY_CLAIM_UNVERIFIED',
    url: 'https://www.discoverourglobe.com/city-guides',
    note: 'Jan2 search (crawled <1h ago): 3 Chad guides (Abeche/Bongor/Mao) with live-webcam claim, capital absent, no named operator; candidate only, does NOT close gap' },
  { region: 'Africa', country: 'Central African Rep.', name: 'Discover Our Globe CAR city guides claiming live webcams',
    kind: 'aggregator-guide', state: 'FADED_INERT', evidence: 'DIRECTORY_CLAIM_UNVERIFIED',
    url: 'https://www.discoverourglobe.com/city-guides',
    note: 'Jan2 search (crawled <1h ago): 2 CAR guides with live-webcam claim, cities/operators unnamed in snippet; candidate only, does NOT close gap' },
  { region: 'Africa', country: 'Togo', name: 'WebcamExplore country directory listing Togo',
    kind: 'aggregator-directory', state: 'FADED_INERT', evidence: 'DIRECTORY_CLAIM_UNVERIFIED',
    url: 'https://www.webcamexplore.com/countries',
    note: 'Jan2 search (crawled <1h ago): directory lists Togo among webcam countries, no named Lome operator/location in snippet; same directory lists zero-index countries (Guinea/Libya/Mali/Niger) so listing alone proves nothing; candidate only, does NOT close gap' },
  { region: 'Africa', country: 'Guinea-Bissau', name: 'WebcamExplore country directory listing Guinea-Bissau (camera)',
    kind: 'aggregator-directory', state: 'FADED_INERT', evidence: 'DIRECTORY_CLAIM_UNVERIFIED',
    url: 'https://www.webcamexplore.com/countries',
    note: 'Jan2 search (crawled <1h ago): directory lists Guinea-Bissau, no named Bissau operator; separate from property faded row below, categories never summed; candidate only, does NOT close camera gap' },
];
export const CAMERA_NO_FIND_RESTWORLD = [
  { country: 'Djibouti', evidence: 'DATED_ZERO_INDEX' as EvidenceLabel,
    reason: 'GodsView updated Dec6 2026: no public cameras indexed within 30km of Djibouti, 0 operators; stays GAP' },
  { country: 'Libya', evidence: 'DATED_ZERO_INDEX' as EvidenceLabel,
    reason: 'GodsView updated Jan1 2027: no public cameras indexed in Libya, 0 operators/cities; stays GAP' },
  { country: 'Mali', evidence: 'DATED_ZERO_INDEX' as EvidenceLabel,
    reason: 'GodsView updated Dec27 2026: 0 indexed; ARGOS Nov18 2026: zero public traffic/city cameras as of Sep2026 count; stays GAP' },
  { country: 'Niger', evidence: 'DATED_ZERO_INDEX' as EvidenceLabel,
    reason: 'GodsView updated Jan1 2027: no public cameras indexed in Niger, 0 operators/cities; stays GAP' },
  { country: 'Guinea', evidence: 'DATED_ZERO_INDEX' as EvidenceLabel,
    reason: 'GodsView updated Dec28 2026: no public cameras indexed in Guinea, 0 operators/cities; directory listing conflicts and loses; stays GAP' },
] as const;

/* Property faded1 + gap2 rechecked Jan2: nothing
 * upgrades. No listings/photos/contacts held. */
export const PROPERTY_ROWS_RESTWORLD: RestworldRow[] = [
  { region: 'Africa', country: 'Guinea-Bissau', name: 'Afrirentals Guinea-Bissau listings page (carried faded)',
    kind: 'property-portal', state: 'FADED_INERT', evidence: 'CARRIED_CYCLE8',
    url: 'https://afrirentals.com/page/real-estate-listings-in-guinea-bissau',
    note: 'Carried cycle8: alternatives were SEO/advisory pages, no verified local listings/agency; stays faded/inert, link-out only' },
];
export const PROPERTY_GAP_RESTWORLD = [
  { country: 'Kiribati', evidence: 'SEARCH_SNIPPET_2027-01-02' as EvidenceLabel,
    reason: 'Jan2 recheck: only Facebook buy/sell group posts (social, contacts not held), Econarca Naidu Homes still demo pilot test-USDC only (crawled 7d ago), Realwing/360Nations SEO guides with no verifiable listings shown; no portal/agency; stays GAP' },
  { country: 'North Korea', evidence: 'CARRIED_CYCLE8' as EvidenceLabel,
    reason: 'Carried cycle4-8: state/collective land only, no lawful public property market, UN sanctions; no DPRK service contacted; stays GAP' },
] as const;

/* Torrent/Tor lawful categories only (base:
 * lawful-torrent-onion-catalog-20261231). No magnet
 * links, no onion addresses, nothing fetched. */
export const TORRENT_LAW_RESTWORLD =
  'Lawful content only: public domain, Creative Commons, open source, official datasets, Linux ISOs, Archive.org, academic datasets. No pirated media/software, no infringing trackers, no magnet links here. Bots never download/execute; owner decides, verifies checksum/signature at official source. Seed/peer counts UNKNOWN, never invented.';
export const TOR_LAW_RESTWORLD =
  'NEVER_FETCH: bots never fetch/resolve/probe any onion service and no onion addresses are listed. Name/purpose categories only, from clearnet official pages; owner takes any address only from the operator own clearnet page, in Tor Browser himself. No darknet markets/forums/contraband.';
export const LAWFUL_TORRENT_CATEGORIES_RESTWORLD = [
  'LINUX_ISO', 'PUBLIC_DOMAIN', 'CREATIVE_COMMONS', 'OPEN_SOURCE',
  'OFFICIAL_DATASET', 'ACADEMIC_DATASET', 'ARCHIVE',
] as const;
export const LAWFUL_TOR_CATEGORIES_RESTWORLD = [
  'NEWS_MIRROR', 'SEARCH', 'WHISTLEBLOWER_TIPS', 'SOFTWARE_PROJECT',
  'CIVIL_LIBERTIES',
] as const;

const countState = (rows: RestworldRow[], s: RestworldState) =>
  rows.filter((r) => r.state === s).length;

export function restworldCounts() {
  const camCatalog = countState(CAMERA_HUNT_RESTWORLD, 'CATALOG_LINK_OUT');
  return {
    regional: {
      total: REGIONAL_SOURCE_ROWS.length,
      wired: countState(REGIONAL_SOURCE_ROWS, 'WIRED'),
      catalog: countState(REGIONAL_SOURCE_ROWS, 'CATALOG_LINK_OUT'),
      faded: countState(REGIONAL_SOURCE_ROWS, 'FADED_INERT'),
      gap: countState(REGIONAL_SOURCE_ROWS, 'GAP'),
      noFind: countState(REGIONAL_SOURCE_ROWS, 'NO_FIND'),
      byRegion: {
        Asia: REGIONAL_SOURCE_ROWS.filter((r) => r.region === 'Asia').length,
        Africa: REGIONAL_SOURCE_ROWS.filter((r) => r.region === 'Africa').length,
        Oceania: REGIONAL_SOURCE_ROWS.filter((r) => r.region === 'Oceania').length,
        'Middle East': REGIONAL_SOURCE_ROWS.filter((r) => r.region === 'Middle East').length,
      },
    },
    camera: {
      gapBefore: CAMERA_GAP48_RESTWORLD.length,
      catalogNew: camCatalog,
      fadedCandidates: countState(CAMERA_HUNT_RESTWORLD, 'FADED_INERT'),
      noFind: CAMERA_NO_FIND_RESTWORLD.length,
      hunted: CAMERA_HUNT_RESTWORLD.length + CAMERA_NO_FIND_RESTWORLD.length,
      gapAfter: CAMERA_GAP48_RESTWORLD.length - camCatalog,
    },
    property: {
      total: PROPERTY_ROWS_RESTWORLD.length + PROPERTY_GAP_RESTWORLD.length,
      catalogNew: countState(PROPERTY_ROWS_RESTWORLD, 'CATALOG_LINK_OUT'),
      faded: countState(PROPERTY_ROWS_RESTWORLD, 'FADED_INERT'),
      gap: PROPERTY_GAP_RESTWORLD.length,
    },
    torrentCategories: LAWFUL_TORRENT_CATEGORIES_RESTWORLD.length,
    torCategories: LAWFUL_TOR_CATEGORIES_RESTWORLD.length,
    connected: 0, live: 0, execution: RESTWORLD_EXECUTION,
  };
}

export function restworldProblems(): string[] {
  const p: string[] = [];
  const c = restworldCounts();
  const r = c.regional;
  if (r.total !== r.wired + r.catalog + r.faded + r.gap + r.noFind)
    p.push('regional parts do not sum');
  if (r.wired !== 0) p.push('wired claimed without dated probe');
  if (r.byRegion.Asia + r.byRegion.Africa + r.byRegion.Oceania
      + r.byRegion['Middle East'] !== r.total)
    p.push('regional region parts do not sum');
  if (c.camera.gapBefore !== 48) p.push(`camera gapBefore ${c.camera.gapBefore} != 48`);
  if (c.camera.gapBefore !== c.camera.catalogNew + c.camera.gapAfter)
    p.push('camera parts do not sum');
  if (c.camera.hunted !== c.camera.catalogNew + c.camera.fadedCandidates + c.camera.noFind)
    p.push('camera hunt parts do not sum');
  for (const closed of ['Mongolia', 'Qatar', 'Madagascar', 'Lesotho', 'Angola'])
    if ((CAMERA_GAP48_RESTWORLD as readonly string[]).includes(closed))
      p.push(`${closed} closed but back in gap48`);
  if (new Set(CAMERA_GAP48_RESTWORLD).size !== CAMERA_GAP48_RESTWORLD.length)
    p.push('duplicate country in gap48');
  const hunted = [...CAMERA_HUNT_RESTWORLD.map((x) => x.country),
    ...CAMERA_NO_FIND_RESTWORLD.map((x) => x.country)];
  if (new Set(hunted).size !== hunted.length) p.push('duplicate camera hunt country');
  for (const country of hunted)
    if (!(CAMERA_GAP48_RESTWORLD as readonly string[]).includes(country))
      p.push(`${country} was not in gap48`);
  if (c.property.total !== 3 || c.property.faded !== 1 || c.property.gap !== 2)
    p.push('property must stay faded1+gap2');
  if (PROPERTY_GAP_RESTWORLD.map((x) => x.country).join(',')
      !== 'Kiribati,North Korea')
    p.push('property gap countries changed');
  const allRows = [...REGIONAL_SOURCE_ROWS, ...CAMERA_HUNT_RESTWORLD,
    ...PROPERTY_ROWS_RESTWORLD];
  for (const row of allRows) {
    if (!row.url.startsWith('https://')) p.push(`${row.name} url not https`);
    if (/[?&](api[_-]?key|token|secret|password)=/i.test(row.url))
      p.push(`${row.name} secret-shaped url`);
    if (!row.note || !row.evidence) p.push(`${row.name} missing evidence/note`);
    if (/\b[a-z2-7]{16,56}\.onion\b/i.test(row.url + row.note))
      p.push(`${row.name} onion address listed`);
    if (/magnet:/i.test(row.url + row.note)) p.push(`${row.name} magnet listed`);
  }
  return p;
}
