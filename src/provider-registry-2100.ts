/* MTI6 2,100-provider master registry (owner Dec 26 22:41 EST).
 * Daniel standard: 2,100 UNIQUE real providers — not categories,
 * functions, endpoints or repeated names — each with name, one
 * sentence of function, connection method, free-access class,
 * build lane, and complement-vs-genuine-fallback relation.
 *
 * TRUTH: this module seeds the registry from every provider
 * already named in-repo (420 keyless catalog deduped, master
 * registry chains, proper census, world cameras, social/live
 * photo platforms, wireless connectors) and records the exact
 * catalog-import queue that fills the rest. Seed count is
 * computed, never restated by hand. Until an import row is
 * triaged (licence/quota/cost/auth/coverage verified per
 * provider), its free status is UNKNOWN_TRIAGE — never claimed
 * free, never claimed connected. Listing connects nothing,
 * creates no account, spends no credit. Execution DISABLED.
 * DeepSeek REVOKED/absent. Main FROZEN, PR #1 HOLD. */
import { KEYLESS_420 } from './keyless-420-registry.ts';
import { MASTER_API_DOMAINS } from './master-universal-api-registry.ts';
import { PROPER_CONNECTION_CENSUS } from './proper-connection-census.ts';
import { WORLD_CAMERA_REGISTRY } from './world-camera-registry.ts';
import { LIVE_PHOTO_SOURCES, SOCIAL_PLATFORMS } from './social-live-feeds.ts';
import { WIRELESS_CONNECTORS } from './wireless-connectors.ts';

export const PROVIDER_TARGET = 2100;

export type FreeAccessClass =
  | 'KEYLESS_VERIFIED' | 'KEYLESS_CANDIDATE' | 'SELF_HOSTED_FREE'
  | 'FREE_REGISTRATION_KEY_STORED' | 'FREE_REGISTRATION_CANDIDATE'
  | 'FREE_ACCOUNT_EMBED' | 'LOCAL_DEVICE' | 'NEEDS_BRIDGE_OR_HUB'
  | 'APPROVAL_GATED' | 'UNKNOWN_TRIAGE' | 'DEAD_OR_SKIP' | 'OWNER_RULING';

export interface Provider2100 {
  /** Dedupe key: normalized provider name. One row per provider. */
  id: string;
  name: string;
  /** Exactly one sentence. */
  function: string;
  connectionMethod: string;
  freeAccess: FreeAccessClass;
  /** Build lane: World Globe, Crypto World, Earnings, Bots, Angels, Guardian, ... */
  lane: string;
  /** Genuine fallback alternative vs complementary provider. */
  relation: 'FALLBACK' | 'COMPLEMENT';
  /** Group inside which FALLBACK rows substitute for each other. */
  fallbackGroup: string;
  /** Provider directly behind this one, when a chain names it. */
  nextProvider: string | null;
  source: string;
  execution: 'DISABLED';
}

const norm = (s: string): string =>
  s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

const oneSentence = (s: string): string => {
  const t = s.replace(/\s+/g, ' ').replace(/\./g, '').trim();
  return `${t.charAt(0).toUpperCase()}${t.slice(1)}.`;
};

const LANE_BY_CATEGORY: Record<string, string> = {
  'World Globe, Maps and Geography': 'World Globe',
  'Satellite Imagery and Earth Observation': 'World Globe',
  'Terrain, Elevation and Landscapes': 'World Globe',
  'Oceans, Rivers and Water': 'World Globe',
  'Weather, Radar and Atmosphere': 'World Globe',
  'Aircraft and Aviation': 'World Globe',
  'Trains, Subways and Transit': 'World Globe',
  'Traffic, Roads and Transportation': 'World Globe',
  'Public Cameras and Media': 'World Globe',
  'Earthquakes, Volcanoes and Disasters': 'Guardian',
  'Environment, Forests and Wildlife': 'World Globe',
  'Crypto World: Keyless Market Intelligence': 'Crypto World',
  'Blockchain Networks and RPC': 'Crypto World',
  'Economic, Financial and Business Intelligence': 'Earnings',
  'Earnings World and Opportunities': 'Earnings',
  'Universal Search and Knowledge': 'Bots',
  'STAR, Tribes, Workers and Angels: Local AI': 'Angels',
  'Expressive Avatars and Character Animation': 'Bots',
  'Guardian, Security and Monitoring': 'Guardian',
  'Mission Control and Automation': 'Bots',
  'Databases and Storage': 'Guardian',
  'Device, Wireless and Future Robotics': 'Bots',
  "Yahawah's World Free-Roam and Drone": "Yahawah's World Game",
  'Universal Connection Infrastructure': 'Guardian',
};

const rows = new Map<string, Provider2100>();
function add(p: Omit<Provider2100, 'id' | 'execution'>): void {
  const id = norm(p.name);
  if (!id || /deepseek/.test(id)) return;
  const existing = rows.get(id);
  if (!existing) {
    rows.set(id, { ...p, id, function: oneSentence(p.function), execution: 'DISABLED' });
    return;
  }
  /* Merge, never duplicate: a genuine fallback chain position and
   * a named next provider win over a complement listing. */
  if (existing.relation !== 'FALLBACK' && p.relation === 'FALLBACK') {
    existing.relation = 'FALLBACK';
    existing.fallbackGroup = p.fallbackGroup;
    existing.nextProvider = p.nextProvider;
    existing.lane = p.lane;
  }
  if (!existing.source.includes(p.source)) existing.source += ` + ${p.source}`;
}

/* 1 — 420 keyless catalog, deduped to unique providers. */
for (const e of KEYLESS_420) {
  add({
    name: e.name,
    function: `Provides ${e.category.toLowerCase()} capability for the platform`,
    connectionMethod: e.keyless === 'SELF_HOSTED_FREE'
      ? 'Self-hosted install (no external API key)'
      : 'Public API / download (anonymous endpoint per catalog status)',
    freeAccess: e.keyless === 'NEEDS_KEY_OR_ACCOUNT'
      ? 'FREE_REGISTRATION_CANDIDATE' : e.keyless,
    lane: LANE_BY_CATEGORY[e.category] ?? 'Bots',
    relation: 'COMPLEMENT',
    fallbackGroup: e.category,
    nextProvider: null,
    source: 'keyless-420',
  });
}

/* 2 — Master registry chains: genuine fallbacks, ordered. */
for (const d of MASTER_API_DOMAINS) {
  d.chain.forEach((leg, i) => {
    add({
      name: leg.provider,
      function: `Serves the ${d.label} capability in its ordered fallback chain`,
      connectionMethod: d.connectionMethods.join(' / ') || 'API via gateway',
      freeAccess: leg.state === 'DEAD_DO_NOT_GET' || leg.state === 'SKIP_DELIBERATE'
        ? 'DEAD_OR_SKIP'
        : leg.state === 'GATED_OWNER_RULING' ? 'OWNER_RULING'
        : leg.state === 'KEY_STORED' ? 'FREE_REGISTRATION_KEY_STORED'
        : leg.state === 'LOCAL_ONLY' ? 'LOCAL_DEVICE'
        : 'UNKNOWN_TRIAGE',
      lane: d.label,
      relation: 'FALLBACK',
      fallbackGroup: d.id,
      nextProvider: d.chain[i + 1]?.provider ?? null,
      source: 'master-registry',
    });
  });
}

/* 3 — Proper connection census (key homes, transports, fallbacks). */
for (const r of PROPER_CONNECTION_CENSUS) {
  add({
    name: r.provider,
    function: 'Census-tracked provider connection with a named proper-connection path',
    connectionMethod: r.transports.join(' / ') || 'API via gateway',
    freeAccess: r.keyEnvNames.length
      ? 'FREE_REGISTRATION_KEY_STORED' : 'UNKNOWN_TRIAGE',
    lane: 'Universal Connectors',
    relation: 'COMPLEMENT',
    fallbackGroup: 'proper-census',
    nextProvider: null,
    source: 'proper-census',
  });
}

/* 4 — World cameras (81 sources) + social/live-photo platforms. */
for (const c of WORLD_CAMERA_REGISTRY) {
  add({
    name: c.label,
    function: `Public camera source for ${c.region} (${c.country}), ${c.media.toLowerCase().replace(/_/g, ' ')} media`,
    connectionMethod: 'Official still/video feed or link-out per registry licence',
    freeAccess: c.access === 'KEYLESS' ? 'KEYLESS_CANDIDATE'
      : c.access === 'APPROVAL' ? 'APPROVAL_GATED'
      : c.access === 'NONE' ? 'UNKNOWN_TRIAGE'
      : 'FREE_REGISTRATION_CANDIDATE',
    lane: 'World Globe',
    relation: 'COMPLEMENT',
    fallbackGroup: `cameras:${c.country}`,
    nextProvider: null,
    source: 'world-cameras',
  });
}
for (const p of SOCIAL_PLATFORMS) {
  add({
    name: p.name,
    function: 'Social live/post platform reachable only through its official embed or link-out',
    connectionMethod: p.frameHost ? `Official embed (${p.frameHost})` : 'Link-out only, no official embed',
    freeAccess: 'FREE_ACCOUNT_EMBED',
    lane: 'World Globe',
    relation: 'COMPLEMENT',
    fallbackGroup: 'social-live',
    nextProvider: null,
    source: 'social-live',
  });
}
for (const s of LIVE_PHOTO_SOURCES) {
  add({
    name: s.name,
    function: `Live-photo source (${s.kind.toLowerCase().replace(/_/g, ' ')}), dated stills never live video`,
    connectionMethod: 'Official still image feed with timestamp and age',
    freeAccess: 'UNKNOWN_TRIAGE',
    lane: 'World Globe',
    relation: 'COMPLEMENT',
    fallbackGroup: 'live-photos',
    nextProvider: null,
    source: 'live-photos',
  });
}

/* 5 — Wireless connectors (device radios and bridges). */
for (const w of WIRELESS_CONNECTORS) {
  add({
    name: w.name,
    function: `Wireless connector on ${w.band} with an honest device or bridge gate`,
    connectionMethod: w.webApi,
    freeAccess: /HUB|BRIDGE|NEEDS/i.test(w.access + w.gate)
      ? 'NEEDS_BRIDGE_OR_HUB' : 'LOCAL_DEVICE',
    lane: 'Bots',
    relation: 'COMPLEMENT',
    fallbackGroup: 'wireless',
    nextProvider: null,
    source: 'wireless',
  });
}


/* 6 — Lane D next verified additions (checked 2026-12-27
 * against official docs/repos only; deduped vs the 763 seed
 * by normalized id in add()). Free class is evidence-based:
 * KEYLESS_VERIFIED = official docs state no key/auth for
 * reads (quota/terms noted); REST Countries is the one
 * FREE_REGISTRATION_CANDIDATE (official docs: free plan
 * 1,000 requests/month, key required). Listing connects
 * nothing and creates no account. */
export const VERIFIED_ADDITIONS_2026_12_27 = [
  ['PokeAPI', 'Serves Pokemon game data such as species, moves, abilities and items', 'Public REST API, GET only, no authentication', 'KEYLESS_VERIFIED', "Yahawah's World Game", 'COMPLEMENT', 'game-data', null, 'https://pokeapi.co/v2'],
  ['MusicBrainz', 'Serves open music metadata for artists, releases and recordings', 'Public REST API, no key for reads, meaningful User-Agent, max one call per second', 'KEYLESS_VERIFIED', 'Bots', 'COMPLEMENT', 'music-metadata', null, 'https://wiki.musicbrainz.org/MusicBrainz_API'],
  ['The Metropolitan Museum of Art', 'Serves Open Access artwork records and public-domain images', 'Public REST API, no registration or key, limit 80 requests per second', 'KEYLESS_VERIFIED', 'World Globe', 'COMPLEMENT', 'museum-collections', null, 'https://metmuseum.github.io/'],
  ['Art Institute of Chicago', 'Serves museum artwork, artist and exhibition records with IIIF images', 'Public REST API, open-data service, anonymous throttling applies', 'KEYLESS_VERIFIED', 'World Globe', 'COMPLEMENT', 'museum-collections', null, 'https://api.artic.edu/docs/'],
  ['openFDA', 'Serves FDA drug, device and food enforcement and adverse-event data', 'Public REST API, key optional for light use and free for higher limits', 'KEYLESS_VERIFIED', 'Guardian', 'COMPLEMENT', 'health-safety-data', null, 'https://open.fda.gov/apis/device/510k/how-to-use-the-endpoint'],
  ['Open Food Facts', 'Serves crowd-sourced food product ingredients and nutrition by barcode', 'Public REST API, reads need no authentication, custom User-Agent and read rate limits apply', 'KEYLESS_VERIFIED', 'World Globe', 'COMPLEMENT', 'food-products', null, 'https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/'],
  ['REST Countries', 'Serves country reference data such as capitals, currencies, languages and borders', 'REST API with bearer key, official free plan 1000 requests per month', 'FREE_REGISTRATION_CANDIDATE', 'World Globe', 'COMPLEMENT', 'country-reference', null, 'https://restcountries.com/docs'],
  ['Openverse', 'Searches openly licensed images and audio with licence and attribution fields', 'Public REST API, anonymous tier rate-limited, optional free registration for higher limits', 'KEYLESS_VERIFIED', 'World Globe', 'COMPLEMENT', 'open-media-search', null, 'https://docs.openverse.org/terms_of_service.html'],
  ['ClinicalTrials.gov', 'Serves public clinical study records searchable by condition and status', 'Public REST API for publicly available study records', 'KEYLESS_VERIFIED', 'Guardian', 'COMPLEMENT', 'health-research-data', null, 'https://clinicaltrials.gov/data-api/api'],
  ['Federal Register', 'Serves United States rules, notices and presidential documents since 1994', 'Public REST API, official docs state no API keys are needed', 'KEYLESS_VERIFIED', 'Guardian', 'COMPLEMENT', 'civic-records', null, 'https://www.federalregister.gov/reader-aids/developer-resources/rest-api'],
  ['UniProt', 'Serves protein sequence and function knowledge across UniProt databases', 'Public REST API, freely available open access with no login requirement', 'KEYLESS_VERIFIED', 'Bots', 'COMPLEMENT', 'life-science-data', null, 'https://www.uniprot.org/api-documentation'],
  ['Ensembl', 'Serves genome annotation, sequence and variant data across species', 'Public REST API with published rate limits, no key for public server', 'KEYLESS_VERIFIED', 'Bots', 'COMPLEMENT', 'life-science-data', null, 'https://github.com/Ensembl/ensembl-rest/wiki'],
  ['Eurostat', 'Serves European Union statistics datasets and metadata', 'Public REST API, official docs state free of charge programmatic access', 'KEYLESS_VERIFIED', 'Earnings', 'COMPLEMENT', 'official-statistics', null, 'https://ec.europa.eu/eurostat/web/user-guides/data-browser/api-data-access/api-introduction'],
  ['GeoNet', 'Serves New Zealand earthquake, volcano and hazard monitoring data', 'Public API and downloads, official docs state data and images freely available', 'KEYLESS_VERIFIED', 'Guardian', 'FALLBACK', 'earthquake-feeds', 'USGS', 'https://data.geonet.org.nz/'],
  ['Hacker News', 'Serves public Hacker News stories, comments, jobs and polls in near real time', 'Official public API via Firebase, currently no rate limit stated', 'KEYLESS_VERIFIED', 'Bots', 'COMPLEMENT', 'tech-news', null, 'https://github.com/HackerNews/API'],
  ['Stack Exchange', 'Serves questions and answers across Stack Exchange sites including Stack Overflow', 'Public REST API, keyless quota 300 per day per IP, free key raises quota', 'KEYLESS_VERIFIED', 'Bots', 'COMPLEMENT', 'qa-knowledge', null, 'https://api.stackexchange.com/docs'],
  ['npm Registry', 'Serves JavaScript package metadata, versions and search for the public registry', 'Public registry REST API for package reads, token only for publishing or private packages', 'KEYLESS_VERIFIED', 'Bots', 'COMPLEMENT', 'package-registries', null, 'https://github.com/npm/registry/blob/main/docs/REGISTRY-API.md'],
  ['PyPI', 'Serves Python project and release metadata for published packages', 'Public JSON and index APIs for project metadata reads', 'KEYLESS_VERIFIED', 'Bots', 'COMPLEMENT', 'package-registries', null, 'https://docs.pypi.org/api/json/'],
  ['TVmaze', 'Serves television show, episode, cast and schedule metadata', 'Public REST API, free public access at least 20 calls per 10 seconds per IP', 'KEYLESS_VERIFIED', 'World Globe', 'COMPLEMENT', 'tv-metadata', null, 'https://www.tvmaze.com/api/plans'],
  ['Datamuse', 'Finds words by meaning, sound, spelling pattern and association', 'Public REST API free up to 100000 requests per day, key required from early 2027 per official notice', 'KEYLESS_VERIFIED', 'Bots', 'COMPLEMENT', 'word-tools', null, 'https://www.datamuse.com/api/'],
  ['Open Brewery DB', 'Serves brewery, cidery, brewpub and bottle shop records with locations', 'Public REST API, no sign-ups or API keys per official site', 'KEYLESS_VERIFIED', 'World Globe', 'COMPLEMENT', 'places-directory', null, 'https://www.openbrewerydb.org/documentation'],
  ['NHTSA vPIC', 'Decodes vehicle identification numbers and serves manufacturer and model data', 'Public vehicle API, data freely used by the public per official catalog', 'KEYLESS_VERIFIED', 'World Globe', 'COMPLEMENT', 'vehicle-data', null, 'https://catalog.data.gov/dataset/nhtsa-product-information-catalog-and-vehicle-listing-vpic-vehicle-api-json'],
  ['MET Norway', 'Serves global point weather forecasts and related meteorological products', 'Public REST API free including commercial use under CC BY 4.0, identifying User-Agent and terms acceptance required', 'KEYLESS_VERIFIED', 'World Globe', 'FALLBACK', 'weather-forecast', 'Open-Meteo', 'https://api.met.no/doc/FAQ'],
  ['Bright Sky', 'Serves German Weather Service open weather observations, forecasts, radar and alerts as JSON', 'Public REST API free for all purposes, no API key required, DWD terms apply', 'KEYLESS_VERIFIED', 'World Globe', 'FALLBACK', 'weather-forecast', 'MET Norway', 'https://brightsky.dev/'],
] as const;
for (const [name, fn, conn, free, lane, relation, group, next, evidence]
  of VERIFIED_ADDITIONS_2026_12_27) {
  add({
    name, function: fn, connectionMethod: conn,
    freeAccess: free as FreeAccessClass, lane,
    relation: relation as 'FALLBACK' | 'COMPLEMENT',
    fallbackGroup: group, nextProvider: next,
    source: `next-d-verified-2026-12-27 ${evidence}`,
  });
}


/* 7 — Get-C triage import (2026-12-27): 43 awesome-selfhosted
 * candidates already recorded in src/awesome-selfhosted-triage.ts,
 * licence-checked 2026-12-27 against project repos/licence
 * listings (web verification), deduped vs the 794 seed by
 * normalized id in add(). Evidence per row: licence name +
 * official repo URL in source. Cost: no licence fee to
 * self-host (owner hardware/host cost is separate and NOT
 * authorized); auth: own-instance accounts; quota: set by the
 * owner host, no vendor quota. Listing installs/connects
 * nothing; every row still needs a host decision by Daniel
 * before any install. Remaining self-hosted candidates stay
 * UNKNOWN_TRIAGE. Seed 794 + 43 = 837 at get-C; integrated
 * with get-B's 7 new census rows seeding via source 3, the
 * derived seed is 844, shortfall 1,256. */
/* name|function|licence|lane|relation|group|next|evidence */
export const VERIFIED_SELFHOSTED_GET_C_2026_12_27: string[] = [
  'Nextcloud|Self-hosted files, calendar and contacts sync for owner data|AGPL-3.0|Bots|COMPLEMENT|files||https://github.com/nextcloud/server',
  'Immich|Self-hosted photo backup and timeline for owner pictures|AGPL-3.0|World Globe|COMPLEMENT|photos||https://github.com/immich-app/immich',
  'Jellyfin|Self-hosted media server for owner-owned video and music|GPL-2.0|World Globe|COMPLEMENT|media-server||https://github.com/jellyfin/jellyfin',
  'Navidrome|Self-hosted music streaming server for an owner library|GPL-3.0|World Globe|COMPLEMENT|music-server||https://github.com/navidrome/navidrome',
  'Audiobookshelf|Self-hosted audiobook and podcast server|GPL-3.0|World Globe|COMPLEMENT|audiobooks||https://github.com/advplyr/audiobookshelf',
  'Kavita|Self-hosted ebook and comic reader server|GPL-3.0|World Globe|COMPLEMENT|ebooks|Komga|https://github.com/Kareadita/Kavita',
  'Paperless-ngx|Self-hosted document archive with OCR search|GPL-3.0|Bots|COMPLEMENT|documents||https://github.com/paperless-ngx/paperless-ngx',
  'Vaultwarden|Self-hosted password vault server compatible with Bitwarden clients|AGPL-3.0|Guardian|COMPLEMENT|passwords||https://github.com/dani-garcia/vaultwarden',
  'Forgejo|Self-hosted git forge for code and issues|GPL-3.0-or-later|Bots|FALLBACK|git-hosting|Gitea|https://codeberg.org/forgejo/forgejo',
  'Gitea|Lightweight self-hosted git service|MIT|Bots|FALLBACK|git-hosting||https://github.com/go-gitea/gitea',
  'Frigate|Self-hosted network video recorder for owner cameras only|MIT|Guardian|COMPLEMENT|camera-nvr||https://github.com/blakeblackshear/frigate',
  'Syncthing|Peer-to-peer file sync between owner devices|MPL-2.0|Bots|COMPLEMENT|sync||https://github.com/syncthing/syncthing',
  'Headscale|Self-hosted coordination server for WireGuard mesh clients|BSD-3-Clause|Guardian|COMPLEMENT|vpn||https://github.com/juanfont/headscale',
  'Pi-hole|Self-hosted DNS sinkhole for ad and tracker blocking|EUPL-1.2|Guardian|FALLBACK|dns-filter|AdGuard Home|https://github.com/pi-hole/pi-hole',
  'AdGuard Home|Self-hosted DNS filtering and DHCP server|GPL-3.0|Guardian|FALLBACK|dns-filter||https://github.com/AdguardTeam/AdGuardHome',
  'Zulip|Self-hosted threaded team chat server|Apache-2.0|Bots|FALLBACK|chat||https://github.com/zulip/zulip',
  'Mastodon|Self-hosted federated microblogging server|AGPL-3.0|World Globe|COMPLEMENT|fediverse||https://github.com/mastodon/mastodon',
  'Lemmy|Self-hosted federated link aggregator|AGPL-3.0|World Globe|COMPLEMENT|fediverse||https://github.com/LemmyNet/lemmy',
  'PeerTube|Self-hosted federated video hosting|AGPL-3.0|World Globe|COMPLEMENT|video-hosting||https://framagit.org/framasoft/peertube/peertube',
  'Owncast|Self-hosted live stream server for owner broadcasts|MIT|World Globe|COMPLEMENT|live-stream||https://github.com/owncast/owncast',
  'BookStack|Self-hosted documentation wiki|MIT|Bots|FALLBACK|wiki|Wiki.js|https://github.com/BookStackApp/BookStack',
  'Wiki.js|Self-hosted wiki with git storage|AGPL-3.0|Bots|FALLBACK|wiki||https://github.com/requarks/wiki',
  'HedgeDoc|Self-hosted collaborative markdown notes|AGPL-3.0|Bots|FALLBACK|notes||https://github.com/hedgedoc/hedgedoc',
  'Vikunja|Self-hosted task and project manager|AGPL-3.0|Bots|FALLBACK|tasks||https://github.com/go-vikunja/vikunja',
  'Ghost|Self-hosted publishing and newsletter platform|MIT|World Globe|FALLBACK|blog|WordPress|https://github.com/TryGhost/Ghost',
  'WordPress|Self-hosted website and blog platform|GPL-2.0-or-later|World Globe|FALLBACK|blog||https://github.com/WordPress/WordPress',
  'Discourse|Self-hosted discussion forum platform|GPL-2.0|World Globe|FALLBACK|forum||https://github.com/discourse/discourse',
  'Nginx Proxy Manager|Self-hosted reverse proxy admin panel|MIT|Guardian|FALLBACK|proxy||https://github.com/NginxProxyManager/nginx-proxy-manager',
  'Uptime Kuma|Self-hosted uptime monitor with status pages|MIT|Guardian|FALLBACK|uptime||https://github.com/louislam/uptime-kuma',
  'CrowdSec|Self-hosted intrusion detection with shared blocklists|MIT|Guardian|COMPLEMENT|intrusion||https://github.com/crowdsecurity/crowdsec',
  'Garage|Self-hosted geo-distributed S3-compatible storage|AGPL-3.0|Guardian|FALLBACK|object-storage||https://garagehq.deuxfleurs.fr',
  'MariaDB|Self-hosted relational database server|GPL-2.0|Bots|FALLBACK|sql-db||https://github.com/MariaDB/server',
  'LibreChat|Self-hosted multi-provider AI chat interface|MIT|Angels|FALLBACK|ai-chat-ui||https://github.com/danny-avila/LibreChat',
  'SearXNG|Self-hosted privacy-respecting metasearch engine|AGPL-3.0|Bots|COMPLEMENT|metasearch||https://github.com/searxng/searxng',
  'FreshRSS|Self-hosted RSS feed aggregator|AGPL-3.0|Bots|FALLBACK|rss|Miniflux|https://github.com/FreshRSS/FreshRSS',
  'Miniflux|Minimal self-hosted RSS reader|Apache-2.0|Bots|FALLBACK|rss||https://github.com/miniflux/v2',
  'Wallabag|Self-hosted read-it-later article archive|MIT|Bots|FALLBACK|read-later||https://github.com/wallabag/wallabag',
  'LibreTranslate|Self-hosted machine translation API|AGPL-3.0|Bots|COMPLEMENT|translation||https://github.com/LibreTranslate/LibreTranslate',
  'Penpot|Self-hosted design and prototyping platform|MPL-2.0|Bots|COMPLEMENT|design||https://github.com/penpot/penpot',
  'Excalidraw|Self-hosted collaborative whiteboard|MIT|Bots|COMPLEMENT|whiteboard||https://github.com/excalidraw/excalidraw',
  'Traccar|Self-hosted GPS tracking server for owner devices only|Apache-2.0|World Globe|COMPLEMENT|gps-tracking||https://github.com/traccar/traccar',
  'Komga|Self-hosted comics and manga server|MIT|World Globe|FALLBACK|ebooks|Calibre-Web|https://github.com/gotson/komga',
  'Calibre-Web|Self-hosted ebook library web interface|GPL-3.0|World Globe|FALLBACK|ebooks||https://github.com/janeczku/calibre-web',
];
for (const row of VERIFIED_SELFHOSTED_GET_C_2026_12_27) {
  const [name, fn, licence, lane, relation, group, next, evidence] =
    row.split('|');
  add({
    name, function: fn,
    connectionMethod: `Self-hosted install (${licence}), not installed, `
      + 'host decision owed; own-instance auth, quota set by owner '
      + 'host, no licence fee',
    freeAccess: 'SELF_HOSTED_FREE', lane,
    relation: relation as 'FALLBACK' | 'COMPLEMENT',
    fallbackGroup: group, nextProvider: next || null,
    source: `get-c-awesome-selfhosted-verified-2026-12-27 ${evidence}`,
  });
}

export const PROVIDER_REGISTRY_SEED: Provider2100[] =
  [...rows.values()].sort((a, b) => a.name.localeCompare(b.name));

/* Catalog-import queue: real catalogs whose distinct providers
 * fill the seed to 2,100. Each import row must pass triage
 * (licence, quota, cost, auth, coverage) and dedupe by id
 * before it counts; free status stays UNKNOWN_TRIAGE until
 * verified per provider. Quotas are targets, not claims. */
export interface ProviderImportLane {
  catalog: string;
  unit: string;
  connectionMethod: string;
  lane: string;
  eligibility: string;
}
export const PROVIDER_IMPORT_LANES: ProviderImportLane[] = [
  { catalog: 'Mobility Database', unit: 'distinct transit agency / feed provider',
    connectionMethod: 'GTFS / GTFS-Realtime / GBFS download or stream',
    lane: 'World Globe',
    eligibility: 'Active feed, authentication_type recorded, agency licence checked; catalog metadata CC0' },
  { catalog: 'APIs.guru OpenAPI Directory', unit: 'distinct provider domain (not API endpoints)',
    connectionMethod: 'REST API described by OpenAPI definition',
    lane: 'Universal Connectors',
    eligibility: 'Provider-level dedupe; free/key status verified per provider, never assumed from listing' },
  { catalog: 'public-apis community list', unit: 'distinct API provider',
    connectionMethod: 'REST API per provider docs',
    lane: 'Universal Connectors',
    eligibility: 'Auth column recorded (none/apiKey/OAuth); free tier verified on provider site' },
  { catalog: 'data.gov / EU open data portals', unit: 'distinct publishing agency',
    connectionMethod: 'Public dataset download / API',
    lane: 'Earnings',
    eligibility: 'Open licence recorded; keyless or free-registration only' },
  { catalog: 'World camera agency registries', unit: 'distinct DOT / city / business camera operator',
    connectionMethod: 'Official still/HLS/embed per operator licence',
    lane: 'World Globe',
    eligibility: 'Public/authorized only; private cameras excluded always; commercial last with Daniel yes' },
];

export function providerRegistryCounts() {
  const byLane: Record<string, number> = {};
  const byFree: Record<string, number> = {};
  const byRelation: Record<string, number> = {};
  for (const p of PROVIDER_REGISTRY_SEED) {
    byLane[p.lane] = (byLane[p.lane] ?? 0) + 1;
    byFree[p.freeAccess] = (byFree[p.freeAccess] ?? 0) + 1;
    byRelation[p.relation] = (byRelation[p.relation] ?? 0) + 1;
  }
  const unique = new Set(PROVIDER_REGISTRY_SEED.map((p) => p.id)).size;
  return {
    target: PROVIDER_TARGET,
    seedUnique: unique,
    shortfall: Math.max(0, PROVIDER_TARGET - unique),
    importLanes: PROVIDER_IMPORT_LANES.length,
    byLane, byFree, byRelation,
  };
}

export function providerRegistryProblems(): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const p of PROVIDER_REGISTRY_SEED) {
    if (ids.has(p.id)) out.push(`duplicate provider: ${p.name}`);
    ids.add(p.id);
    if (!p.name || !p.connectionMethod || !p.lane || !p.fallbackGroup)
      out.push(`missing field: ${p.name}`);
    if ((p.function.match(/\./g) ?? []).length !== 1 || !p.function.endsWith('.'))
      out.push(`function not one sentence: ${p.name}`);
    if (/deepseek/i.test(p.name)) out.push('excluded provider present');
    if (p.execution !== 'DISABLED') out.push(`execution not disabled: ${p.name}`);
  }
  return out;
}

export function providerRegistryCanExecute(): false { return false; }
