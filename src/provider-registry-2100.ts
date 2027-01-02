/* MTI6 2,100-provider master registry (owner Dec 26 22:41 EST).
 * Daniel standard: 2,100 UNIQUE real providers — not categories,
 * functions, endpoints or repeated names — each with name, one
 * sentence of function, connection method, free-access class,
 * build lane, and complement-vs-genuine-fallback relation.
 *
 * TRUTH: this module seeds the registry from every provider
 * already named in-repo (420 keyless catalog deduped, master
 * registry chains, proper census, world cameras, social/live
 * photo platforms, wireless connectors, verified batches) and,
 * since the Jan2 2027 cycle8 PIN_DELTAS fold, the ranked
 * DISCOVERED pool (sweeps 1-12 snapshot + keyless candidates)
 * filling the seed to the 2,100 target. Seed count is
 * computed, never restated by hand. DISCOVERED rows are
 * faded/inert: not triaged (licence/quota/cost/auth/coverage
 * unverified), never claimed free, never claimed connected,
 * and counted in their own bucket so wired/catalog never
 * inflate. Listing connects nothing, creates no account,
 * spends no credit. Execution DISABLED. DeepSeek
 * REVOKED/absent. Main FROZEN, PR #1 HOLD. */
import { KEYLESS_420 } from './keyless-420-registry.ts';
import { MASTER_API_DOMAINS } from './master-universal-api-registry.ts';
import { PROPER_CONNECTION_CENSUS } from './proper-connection-census.ts';
import { WORLD_CAMERA_REGISTRY } from './world-camera-registry.ts';
import { LIVE_PHOTO_SOURCES, SOCIAL_PLATFORMS } from './social-live-feeds.ts';
import { WIRELESS_CONNECTORS } from './wireless-connectors.ts';
import { DISCOVERED_POOL_RANKED } from './provider-discovered-pool-20270102.ts';

export const PROVIDER_TARGET = 2100;

export type FreeAccessClass =
  | 'KEYLESS_VERIFIED' | 'KEYLESS_CANDIDATE' | 'SELF_HOSTED_FREE'
  | 'FREE_REGISTRATION_KEY_STORED' | 'FREE_REGISTRATION_CANDIDATE'
  | 'FREE_ACCOUNT_EMBED' | 'LOCAL_DEVICE' | 'NEEDS_BRIDGE_OR_HUB'
  | 'APPROVAL_GATED' | 'UNKNOWN_TRIAGE' | 'DEAD_OR_SKIP' | 'OWNER_RULING'
  /* Cycle8 fold: DISCOVERED is its own class, never UNKNOWN_TRIAGE
   * (that would inflate the catalog bucket). Faded/inert, not
   * verified, not free-claimed, not connected; A rows owe a dated
   * probe, B/C rows the owner tap one by one. */
  | 'DISCOVERED';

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
   * a named next provider win over a complement listing. A dated
   * verified row also wins over an UNKNOWN_TRIAGE placeholder
   * (laneD2 2027-01-01: census 'GDELT (keyless)' shadowed the
   * get2-c KEYLESS_VERIFIED row, downgrading it to UNKNOWN). */
  if (existing.relation !== 'FALLBACK' && p.relation === 'FALLBACK') {
    existing.relation = 'FALLBACK';
    existing.fallbackGroup = p.fallbackGroup;
    existing.nextProvider = p.nextProvider;
    existing.lane = p.lane;
  }
  if (existing.freeAccess === 'UNKNOWN_TRIAGE'
    && /-verified-/.test(p.source) && p.freeAccess !== 'UNKNOWN_TRIAGE') {
    existing.name = p.name;
    existing.function = oneSentence(p.function);
    existing.connectionMethod = p.connectionMethod;
    existing.freeAccess = p.freeAccess;
    existing.lane = p.lane;
    existing.fallbackGroup = p.fallbackGroup;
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

/* 8 — Get2-C next batch (2026-12-27): 52 licence/free-access
 * verified unique providers deduped vs the 844 seed by
 * normalized id in add(): 19 remaining awesome-selfhosted
 * candidates with clean open licences (SELF_HOSTED_FREE, not
 * installed, host decision owed) + 27 keyless public APIs
 * (KEYLESS_VERIFIED) + 6 free-registration APIs
 * (FREE_REGISTRATION_CANDIDATE, no account created).
 * Evidence per row: licence or free-access basis in the
 * connection text + official repo/docs URL in source,
 * web-checked 2026-12-27. Skipped honestly and left
 * UNKNOWN_TRIAGE: Mattermost, Rocket.Chat, Outline,
 * Joplin Server, Invoice Ninja, Portainer, Dokploy,
 * Netdata, Stirling PDF, OwnTracks, PhotoPrism (core/
 * enterprise/personal-use/proprietary-folder caveats or
 * licence not verified this pass). Listing connects and
 * installs nothing; execution DISABLED. Seed 844 + 52 =
 * 896, shortfall 1,204. */
/* name|function|connection|freeClass|lane|relation|group|next|evidence */
export const VERIFIED_GET2_C_2026_12_27: string[] = [
  'Matrix Synapse|Self-hosted Matrix homeserver for federated chat|Self-hosted install (AGPL-3.0), not installed, host decision owed, own-instance auth, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|chat|Zulip|https://github.com/element-hq/synapse',
  'BigBlueButton|Self-hosted virtual classroom and webinar server|Self-hosted install (LGPL-3.0), not installed, host decision owed, own-instance auth, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|video-calls|Jitsi Meet|https://github.com/bigbluebutton/bigbluebutton',
  'Standard Notes|Self-hosted encrypted notes sync server|Self-hosted install (AGPL-3.0 app, GPL-3.0 sync server), not installed, host decision owed, premium editors excluded, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|notes|HedgeDoc|https://github.com/standardnotes/app',
  'Plane|Self-hosted project and issue tracker|Self-hosted install (AGPL-3.0 Community Edition), not installed, host decision owed, commercial features excluded, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|tasks|OpenProject|https://github.com/makeplane/plane',
  'OpenProject|Self-hosted project management suite|Self-hosted install (GPL-3.0), not installed, host decision owed, enterprise add-ons excluded, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|tasks|Taiga|https://github.com/opf/openproject',
  'Taiga|Self-hosted agile project management|Self-hosted install (MPL-2.0 backend, AGPL-3.0 frontend), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|tasks||https://github.com/taigaio/taiga-back',
  'ERPNext|Self-hosted ERP for inventory and accounting records|Self-hosted install (GPL-3.0), not installed, host decision owed, records only and no payment execution, no licence fee|SELF_HOSTED_FREE|Earnings|COMPLEMENT|erp||https://github.com/frappe/erpnext',
  'Firefly III|Self-hosted personal finance manager for owner records|Self-hosted install (AGPL-3.0), not installed, host decision owed, records only and no money movement, no licence fee|SELF_HOSTED_FREE|Earnings|FALLBACK|budget|Actual Budget|https://github.com/firefly-iii/firefly-iii',
  'Actual Budget|Local-first budgeting app with optional sync server|Self-hosted install (MIT), not installed, host decision owed, records only and no money movement, no licence fee|SELF_HOSTED_FREE|Earnings|FALLBACK|budget||https://github.com/actualbudget/actual',
  'Flarum|Lightweight self-hosted forum software|Self-hosted install (MIT), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|World Globe|FALLBACK|forum|Discourse|https://github.com/flarum/flarum',
  'Coolify|Self-hosted deployment platform for owner apps|Self-hosted install (Apache-2.0), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|COMPLEMENT|paas||https://github.com/coollabsio/coolify',
  'Zabbix|Self-hosted infrastructure monitoring platform|Self-hosted install (AGPL-3.0), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Guardian|FALLBACK|metrics||https://github.com/zabbix/zabbix',
  'Linkwarden|Self-hosted bookmark and web archive manager|Self-hosted install (AGPL-3.0), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|bookmarks|Karakeep|https://github.com/linkwarden/linkwarden',
  'Karakeep|Self-hosted bookmark manager with AI tagging|Self-hosted install (AGPL-3.0), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|bookmarks||https://github.com/karakeep-app/karakeep',
  'LanguageTool|Self-hosted grammar and style checker|Self-hosted install (LGPL-2.1), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|COMPLEMENT|grammar||https://github.com/languagetool-org/languagetool',
  'Huginn|Self-hosted agent automation for web tasks|Self-hosted install (MIT), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|automation|Node-RED|https://github.com/huginn/huginn',
  'RSSHub|Self-hosted RSS generator for public sources|Self-hosted install (AGPL-3.0), not installed, host decision owed, public sources only, no licence fee|SELF_HOSTED_FREE|Bots|COMPLEMENT|rss-bridge||https://github.com/DIYgod/RSSHub',
  'Dawarich|Self-hosted location history map for owner data|Self-hosted install (AGPL-3.0), not installed, host decision owed, owner data only, no licence fee|SELF_HOSTED_FREE|World Globe|COMPLEMENT|location-history||https://github.com/Freika/dawarich',
  'Piwigo|Self-hosted photo gallery|Self-hosted install (GPL-2.0), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|World Globe|FALLBACK|photos|Immich|https://github.com/Piwigo/Piwigo',
  'DOAJ|Searches open-access journals and articles with metadata|Public REST API, free unauthenticated search, data CC BY-SA, keys only for publisher submissions|KEYLESS_VERIFIED|Bots|COMPLEMENT|scholarly-index||https://doaj.org/docs/api/',
  'DBpedia|Serves structured linked data extracted from Wikipedia|Public Lookup and SPARQL endpoints, no key required for reads|KEYLESS_VERIFIED|Bots|FALLBACK|knowledge-graph|Wikidata|https://www.dbpedia.org/resources/lookup/',
  'UK Police|Serves UK police forces, neighbourhoods and street-level crime data|Public REST API, no key required|KEYLESS_VERIFIED|Guardian|COMPLEMENT|public-safety-data||https://data.police.uk/docs/',
  'Entur|Serves Norway public transport journey planning, stops and geocoding|Public APIs free with no key, ET-Client-Name header required|KEYLESS_VERIFIED|World Globe|COMPLEMENT|transit-norway||https://developer.entur.org/',
  'Chicago Data Portal|Serves City of Chicago open datasets through Socrata queries|Public SODA REST API, anonymous reads throttled, optional free app token raises limits|KEYLESS_VERIFIED|World Globe|COMPLEMENT|city-open-data||https://data.cityofchicago.org/',
  'Treasury Fiscal Data|Serves United States federal debt, cash, receipts and rates data|Public REST API, official docs state no account, registration or token required|KEYLESS_VERIFIED|Earnings|COMPLEMENT|fiscal-data||https://fiscaldata.treasury.gov/api-documentation/',
  'FDIC BankFind|Serves United States insured bank, branch and failure records|Public API queries and bulk files without a key|KEYLESS_VERIFIED|Earnings|COMPLEMENT|bank-directory||https://banks.data.fdic.gov/docs/',
  'CFPB Consumer Complaints|Searches consumer complaints about financial products by company and issue|Public API, keyless reads|KEYLESS_VERIFIED|Guardian|COMPLEMENT|consumer-complaints||https://www.consumerfinance.gov/data-research/consumer-complaints/',
  'GDELT|Serves global news events, mentions and tone extracted from worldwide media|Free public files and DOC API, no key or account, citation required|KEYLESS_VERIFIED|Bots|COMPLEMENT|news-events||https://www.gdeltproject.org/',
  'Common Crawl|Indexes petabytes of public web crawl captures for lookup and research|CDX index API free to access or download for anybody, no key|KEYLESS_VERIFIED|Bots|COMPLEMENT|web-archive-index||https://www.commoncrawl.org/cdxj-index',
  'Chess.com|Serves public chess player, game, club and tournament data|Read-only Published-Data REST API, public data only, no key, serial requests|KEYLESS_VERIFIED|Yahawah\'s World Game|FALLBACK|chess-data|Lichess|https://support.chess.com/en/articles/9650547-what-is-the-pubapi-and-how-do-i-use-it',
  'Lichess|Serves public chess users, games, broadcasts and daily puzzles|Public API, no key for public reads, identifying User-Agent and one request at a time|KEYLESS_VERIFIED|Yahawah\'s World Game|FALLBACK|chess-data||https://lichess.org/api',
  'OpenDota|Serves Dota 2 match, player and hero analytics|Public REST API, keyless tier with published rate limits|KEYLESS_VERIFIED|Yahawah\'s World Game|COMPLEMENT|esports-data||https://docs.opendota.com/',
  'AniList|Serves anime and manga metadata and airing schedules|Public GraphQL API, no key for reads, OAuth only for user lists, rate limited|KEYLESS_VERIFIED|World Globe|FALLBACK|anime-metadata|Kitsu|https://docs.anilist.co/',
  'Kitsu|Serves anime and manga discovery metadata|Public JSON API, no key for public reads, OAuth only for user libraries|KEYLESS_VERIFIED|World Globe|FALLBACK|anime-metadata||https://kitsu.app/',
  'MangaDex|Serves manga metadata, chapters and cover art|Public REST API, no auth for public reads, real User-Agent required, rate limited|KEYLESS_VERIFIED|World Globe|COMPLEMENT|manga-metadata||https://api.mangadex.org/docs/',
  'Open Trivia Database|Serves trivia questions by category and difficulty|Public REST API, free with no key, questions CC BY-SA|KEYLESS_VERIFIED|Yahawah\'s World Game|COMPLEMENT|trivia||https://opentdb.com/api_config.php',
  'JokeAPI|Serves categorised jokes with content filters|Public REST API, free with no key, about 120 requests per minute|KEYLESS_VERIFIED|Bots|COMPLEMENT|jokes||https://sv443.net/jokeapi/v2/',
  'Dog CEO|Serves dog images by breed from an open collection|Public REST API, free and open source, no key|KEYLESS_VERIFIED|World Globe|COMPLEMENT|animal-images||https://dog.ceo/dog-api/',
  'Agify|Estimates age statistically associated with a first name|Public REST API, keyless free tier with daily limit, estimate never fact|KEYLESS_VERIFIED|Bots|COMPLEMENT|name-estimates||https://agify.io/',
  'Genderize|Estimates gender statistically associated with a first name|Public REST API, keyless free tier with daily limit, estimate never fact|KEYLESS_VERIFIED|Bots|COMPLEMENT|name-estimates||https://genderize.io/',
  'Nationalize|Estimates likely nationality statistically associated with a first name|Public REST API, keyless free tier with daily limit, estimate never fact|KEYLESS_VERIFIED|Bots|COMPLEMENT|name-estimates||https://nationalize.io/',
  'CoinLore|Serves cryptocurrency tickers, global stats and exchange data for observation only|Public REST API, free with no key or registration, self-throttle about one request per second|KEYLESS_VERIFIED|Crypto World|FALLBACK|crypto-market-data|CoinPaprika|https://www.coinlore.com/cryptocurrency-data-api',
  'Advice Slip|Serves random one-line advice slips|Public REST API, no key required|KEYLESS_VERIFIED|Bots|COMPLEMENT|advice||https://api.adviceslip.com/',
  'Scryfall|Serves Magic card data, images and search|Public REST API, free with no key, published rate limits|KEYLESS_VERIFIED|Yahawah\'s World Game|COMPLEMENT|card-game-data||https://scryfall.com/docs/api',
  'Free Dictionary API|Serves English word definitions, phonetics and examples|Public REST API, free and open source, no key|KEYLESS_VERIFIED|Bots|FALLBACK|dictionary|Datamuse|https://dictionaryapi.dev/',
  'Tatoeba|Serves example sentences and translations across many languages|Public API, free with no key per provider documentation listing|KEYLESS_VERIFIED|Bots|COMPLEMENT|example-sentences||https://tatoeba.org/en/downloads',
  'Companies House|Serves United Kingdom company register profiles, officers and filings|REST API free of charge with free registration key, 600 requests per five minutes, no account created|FREE_REGISTRATION_CANDIDATE|Earnings|COMPLEMENT|company-register||https://developer.company-information.service.gov.uk/get-started',
  'GovInfo|Serves official United States government publications and metadata|REST API with free api.data.gov registration key, no account created|FREE_REGISTRATION_CANDIDATE|Guardian|COMPLEMENT|civic-records||https://www.govinfo.gov/features/api',
  'Regulations.gov|Serves United States rulemaking documents, dockets and comments|REST API with free api.data.gov registration key, read use only and no commenting, no account created|FREE_REGISTRATION_CANDIDATE|Guardian|COMPLEMENT|civic-records||https://open.gsa.gov/api/regulationsgov',
  'UCDP|Serves organised violence and georeferenced conflict event data since 1989|REST API with free access token issued on request since 2025, 5000 requests per day, no token requested|FREE_REGISTRATION_CANDIDATE|Guardian|COMPLEMENT|conflict-data||https://ucdp.uu.se/apidocs/',
  'RAWG|Serves video game metadata, ratings and screenshots|REST API with free registration key on freemium tier, no account created|FREE_REGISTRATION_CANDIDATE|Yahawah\'s World Game|COMPLEMENT|game-metadata||https://rawg.io/apidocs',
  'OMDb|Serves movie and television metadata by title or identifier|REST API with free registration key, no account created|FREE_REGISTRATION_CANDIDATE|World Globe|FALLBACK|screen-metadata|TVmaze|https://www.omdbapi.com/',
];
for (const row of VERIFIED_GET2_C_2026_12_27) {
  const [name, fn, conn, free, lane, relation, group, next, evidence] =
    row.split('|');
  add({
    name, function: fn, connectionMethod: conn,
    freeAccess: free as FreeAccessClass, lane,
    relation: relation as 'FALLBACK' | 'COMPLEMENT',
    fallbackGroup: group, nextProvider: next || null,
    source: `get2-c-verified-2026-12-27 ${evidence}`,
  });
}

/* 9 — Get3-C next batch (2026-12-27): 56 licence/free-access
 * verified unique providers deduped vs the 904 seed by
 * normalized id in add(): 42 self-hosted open-source
 * (SELF_HOSTED_FREE, not installed, host decision owed,
 * enterprise/proprietary folders and paid features excluded
 * where named) + 14 keyless public APIs (KEYLESS_VERIFIED,
 * quotas/terms in each connection text). Evidence per row:
 * licence or free-access basis in the connection text +
 * official repo/docs URL in source, web-checked 2026-12-27.
 * Skipped honestly: Beszel, Bugzilla, Lychee, Domoticz,
 * ioBroker, Pelias, Tegola, Windmill and Leantime (licence
 * not verified to a clean single basis this pass) and the
 * 11 prior caveat candidates, all left UNKNOWN_TRIAGE and
 * unseeded. Dead/skipped providers never re-added; DeepSeek
 * excluded. Listing connects and installs nothing; no
 * account created; execution DISABLED. Seed 904 + 56 get3-C + 6 census-derived get3-B rows = 966,
 * shortfall 1,134. */
/* name|function|connection|freeClass|lane|relation|group|next|evidence */
export const VERIFIED_GET3_C_2026_12_27: string[] = [
  'Zitadel|Self-hosted identity platform with OpenID Connect and SAML sign-in|Self-hosted install (AGPL-3.0), not installed, host decision owed, own-instance auth, no licence fee|SELF_HOSTED_FREE|Guardian|FALLBACK|identity|Keycloak|https://github.com/zitadel/zitadel',
  'Weaviate|Self-hosted vector database for semantic and hybrid search|Self-hosted install (BSD-3-Clause outside the wl enterprise folder, enterprise features excluded), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|vector-db|Qdrant|https://github.com/weaviate/weaviate',
  'Milvus|Self-hosted vector database for embedding similarity search at scale|Self-hosted install (Apache-2.0), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|vector-db|Weaviate|https://github.com/milvus-io/milvus',
  'AnythingLLM|Self-hosted AI workspace for chatting with owner documents|Self-hosted install (MIT), not installed, host decision owed, model provider keys are separate and none stored here, no licence fee|SELF_HOSTED_FREE|Angels|FALLBACK|ai-chat-ui|LibreChat|https://github.com/Mintplex-Labs/anything-llm',
  'Langflow|Self-hosted visual builder for AI agent and retrieval workflows|Self-hosted install (MIT), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Angels|FALLBACK|ai-workflow-builder|Flowise open-source components|https://github.com/langflow-ai/langflow',
  'Metabase|Self-hosted business intelligence dashboards over owner databases|Self-hosted install (AGPL-3.0 open-source edition, commercial enterprise features excluded), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|bi-dashboards|Redash|https://github.com/metabase/metabase',
  'Redash|Self-hosted SQL query sharing and dashboard server|Self-hosted install (BSD-2-Clause), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|bi-dashboards||https://github.com/getredash/redash',
  'JupyterLab|Self-hosted notebook interface for code, data and documents|Self-hosted install (BSD-3-Clause), not installed, host decision owed, own-instance auth, no licence fee|SELF_HOSTED_FREE|Bots|COMPLEMENT|notebooks||https://github.com/jupyterlab/jupyterlab',
  'Gogs|Lightweight self-hosted git service with issues and pull requests|Self-hosted install (MIT), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|git-hosting|Gitea|https://github.com/gogs/gogs',
  'Woodpecker CI|Self-hosted continuous integration server running container pipelines|Self-hosted install (Apache-2.0), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|ci|Jenkins|https://github.com/woodpecker-ci/woodpecker',
  'Jenkins|Self-hosted automation server for build, test and deployment pipelines|Self-hosted install (MIT), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|ci||https://github.com/jenkinsci/jenkins',
  'Apache APISIX|Self-hosted cloud-native API gateway for routing and traffic control|Self-hosted install (Apache-2.0), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Guardian|FALLBACK|api-gateway|Envoy Proxy|https://github.com/apache/apisix',
  'Falco|Self-hosted runtime security monitor for owner Linux hosts and containers|Self-hosted install (Apache-2.0), not installed, host decision owed, owner hosts only, no licence fee|SELF_HOSTED_FREE|Guardian|COMPLEMENT|runtime-security||https://github.com/falcosecurity/falco',
  'GlitchTip|Self-hosted error, performance and uptime tracking server|Self-hosted install (MIT), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Guardian|FALLBACK|error-tracking|Sentry|https://glitchtip.com/',
  'Gatus|Self-hosted endpoint health monitor with status pages and alerts|Self-hosted install (Apache-2.0), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Guardian|FALLBACK|uptime|Uptime Kuma|https://github.com/TwiN/gatus',
  'Monica|Self-hosted personal relationship manager for owner contacts and notes|Self-hosted install (AGPL-3.0), not installed, host decision owed, owner data only, no licence fee|SELF_HOSTED_FREE|Bots|COMPLEMENT|personal-crm||https://github.com/monicahq/monica',
  'Grocy|Self-hosted household manager for groceries, stock and chores|Self-hosted install (MIT), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|COMPLEMENT|household-erp||https://github.com/grocy/grocy',
  'Mealie|Self-hosted recipe manager and meal planner with shopping lists|Self-hosted install (AGPL-3.0), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|World Globe|COMPLEMENT|recipes||https://github.com/mealie-recipes/mealie',
  'WeKan|Self-hosted kanban boards with swimlanes and work-in-progress limits|Self-hosted install (MIT), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|kanban|Kanboard|https://github.com/wekan/wekan',
  'Kanboard|Minimal self-hosted kanban project board in maintenance mode|Self-hosted install (MIT), not installed, host decision owed, maintenance mode noted, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|kanban||https://github.com/kanboard/kanboard',
  'Redmine|Self-hosted project management and issue tracking server|Self-hosted install (GPL-2.0-or-later), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|tasks|OpenProject|https://github.com/redmine/redmine',
  'Zammad|Self-hosted helpdesk and support ticketing system|Self-hosted install (AGPL-3.0), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|helpdesk|FreeScout|https://github.com/zammad/zammad',
  'FreeScout|Self-hosted shared inbox and lightweight helpdesk|Self-hosted install (AGPL-3.0), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|helpdesk||https://github.com/freescout-help-desk/freescout',
  'Chatwoot|Self-hosted omnichannel customer support inbox|Self-hosted install (MIT core, enterprise folder excluded), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|COMPLEMENT|support-inbox||https://github.com/chatwoot/chatwoot',
  'Mautic|Self-hosted marketing automation for campaigns and segments|Self-hosted install (GPL-3.0), not installed, host decision owed, no sending authorized by listing, no licence fee|SELF_HOSTED_FREE|Earnings|COMPLEMENT|marketing-automation||https://github.com/mautic/mautic',
  'Listmonk|Self-hosted newsletter and mailing list manager|Self-hosted install (AGPL-3.0), not installed, host decision owed, sending provider separate and no sending authorized, no licence fee|SELF_HOSTED_FREE|Bots|COMPLEMENT|newsletter||https://github.com/knadh/listmonk',
  'Stalwart Mail Server|Self-hosted mail server with JMAP, IMAP, SMTP, CalDAV and CardDAV|Self-hosted install (AGPL-3.0), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Guardian|COMPLEMENT|mail-server||https://github.com/stalwartlabs/mail-server',
  'Seafile|Self-hosted file sync and sharing server for owner files|Self-hosted install (AGPL-3.0 server, Apache-2.0 Seahub), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|files|Nextcloud|https://github.com/haiwen/seafile',
  'Shlink|Self-hosted URL shortener with visit statistics on an owner domain|Self-hosted install (MIT), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|link-shortener||https://github.com/shlinkio/shlink',
  'Umami|Self-hosted privacy-focused website analytics without cookies by default|Self-hosted install (MIT), not installed, host decision owed, owner sites only, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|web-analytics|Matomo|https://github.com/umami-software/umami',
  'Matomo|Self-hosted web analytics platform with owner-held visitor data|Self-hosted install (GPL-3.0, paid plugins excluded), not installed, host decision owed, owner sites only, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|web-analytics||https://github.com/matomo-org/matomo',
  'Funkwhale|Self-hosted federated music server for owner and community libraries|Self-hosted install (AGPL-3.0), not installed, host decision owed, owner-owned media only, no licence fee|SELF_HOSTED_FREE|World Globe|FALLBACK|music-server|Ampache|https://dev.funkwhale.audio/funkwhale/funkwhale',
  'Ampache|Self-hosted audio and video streaming server for an owner library|Self-hosted install (AGPL-3.0), not installed, host decision owed, owner-owned media only, no licence fee|SELF_HOSTED_FREE|World Globe|FALLBACK|music-server|Koel|https://github.com/ampache/ampache',
  'Koel|Self-hosted personal music streaming server with a web player|Self-hosted install (MIT, paid mobile apps excluded), not installed, host decision owed, owner-owned media only, no licence fee|SELF_HOSTED_FREE|World Globe|FALLBACK|music-server|Navidrome|https://github.com/koel/koel',
  'Logseq|Local-first outliner for linked notes and journals in plain files|Self-hosted install (AGPL-3.0), not installed, host decision owed, owner data only, no licence fee|SELF_HOSTED_FREE|Bots|COMPLEMENT|knowledge-notes||https://github.com/logseq/logseq',
  'AppFlowy|Self-hosted workspace for documents, wikis and task boards|Self-hosted install (AGPL-3.0), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|notes-workspace|Docmost|https://github.com/AppFlowy-IO/AppFlowy',
  'Docmost|Self-hosted collaborative wiki and documentation workspace|Self-hosted install (AGPL-3.0), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|wiki|BookStack|https://github.com/docmost/docmost',
  'DokuWiki|Self-hosted wiki engine storing pages as plain text files|Self-hosted install (GPL-2.0), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|wiki|Wiki.js|https://github.com/dokuwiki/dokuwiki',
  'Trilium Notes|Self-hosted hierarchical note-taking server for personal knowledge bases|Self-hosted install (AGPL-3.0), not installed, host decision owed, owner data only, no licence fee|SELF_HOSTED_FREE|Bots|COMPLEMENT|knowledge-base||https://github.com/TriliumNext/Trilium',
  'Passbolt|Self-hosted team password manager built on OpenPGP|Self-hosted install (AGPL-3.0 Community Edition, subscription Pro features excluded), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Guardian|FALLBACK|passwords|Vaultwarden|https://github.com/passbolt/passbolt_api',
  'openHAB|Self-hosted home automation hub for owner devices and rules|Self-hosted install (EPL-2.0), not installed, host decision owed, owner devices only, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|home-automation|Home Assistant|https://github.com/openhab/openhab-core',
  'Planka|Self-hosted realtime kanban board for workgroups|Self-hosted install (AGPL-3.0), not installed, host decision owed, no licence fee|SELF_HOSTED_FREE|Bots|FALLBACK|kanban|WeKan|https://github.com/plankanban/planka',
  'OpenF1|Serves Formula 1 session timing, laps, positions and car telemetry since 2023|Public REST API, historical data free with no key at 3 requests per second and 30 per minute, live data and commercial use excluded|KEYLESS_VERIFIED|World Globe|FALLBACK|f1-data|Jolpica F1|https://openf1.org/',
  'Jolpica F1|Serves Formula 1 results, standings and calendars since 1950 in Ergast format|Public REST API, free with no key at 4 requests per second and 500 per hour, custom User-Agent required, non-commercial terms|KEYLESS_VERIFIED|World Globe|FALLBACK|f1-data||https://github.com/jolpica/jolpica-f1',
  'Launch Library 2|Serves rocket launch schedules, agencies, spacecraft and missions|Public REST API, free tier 15 requests per hour with no key, higher limits need a separate account not created|KEYLESS_VERIFIED|World Globe|COMPLEMENT|space-launches||https://thespacedevs.com/llapi',
  'ChEMBL|Serves curated bioactive molecules, targets and bioactivity measurements|Public REST API, free with no key, data CC BY-SA 3.0|KEYLESS_VERIFIED|Bots|COMPLEMENT|life-science-data||https://chembl.gitbook.io/chembl-interface-documentation',
  'RCSB PDB|Serves experimental macromolecular structure metadata and search|Public data and search APIs, free with no key|KEYLESS_VERIFIED|Bots|COMPLEMENT|life-science-data||https://www.rcsb.org/docs/programmatic-access',
  'AlphaFold Protein Structure Database|Serves predicted protein structures with per-residue confidence by accession|Public REST API, free with no key, data CC BY 4.0 and predictions labelled as predictions|KEYLESS_VERIFIED|Bots|COMPLEMENT|life-science-data||https://alphafold.ebi.ac.uk/',
  'Open Targets Platform|Serves gene and disease associations, evidence scores and known drugs|Public GraphQL API, free with no key, data CC0 1.0|KEYLESS_VERIFIED|Bots|COMPLEMENT|life-science-data||https://platform-docs.opentargets.org/',
  'Catalogue of Life ChecklistBank|Searches the global species checklist and taxonomic datasets by name|Public REST API, no key needed to read public datasets, Catalogue of Life content CC BY 4.0|KEYLESS_VERIFIED|World Globe|COMPLEMENT|taxonomy||https://www.checklistbank.org/',
  'WoRMS|Serves authoritative marine species names, synonyms and classification|Public REST API, free with no key or account, citation of register and retrieval date required|KEYLESS_VERIFIED|World Globe|COMPLEMENT|taxonomy||https://www.marinespecies.org/',
  'LibriVox|Serves public-domain audiobook catalogue metadata and download links|Public API, free with no key required|KEYLESS_VERIFIED|World Globe|COMPLEMENT|audiobooks-catalogue||https://librivox.org/api/info',
  'PoetryDB|Serves public-domain poems searchable by title, author and lines|Public REST API, free with no key required|KEYLESS_VERIFIED|Bots|COMPLEMENT|poetry||https://poetrydb.org/',
  'ECB Data Portal|Serves euro-area policy rates, inflation, money and reference exchange rates|Public SDMX REST API, free with no key, attribution to the ECB required|KEYLESS_VERIFIED|Earnings|COMPLEMENT|official-statistics||https://data.ecb.europa.eu/',
  'Bank of England Database|Serves United Kingdom interest rates, SONIA, gilt yields and monetary series|Public parameterised CSV and XML downloads, free with no key, Open Government Licence v3 with attribution|KEYLESS_VERIFIED|Earnings|COMPLEMENT|official-statistics||https://www.bankofengland.co.uk/boeapps/database/',
  'JSONPlaceholder|Serves fake posts, users, comments and todos for testing and prototypes|Public REST API, free with no key, writes are simulated and never persisted, test data only|KEYLESS_VERIFIED|Bots|COMPLEMENT|mock-data||https://jsonplaceholder.typicode.com/',
];
for (const row of VERIFIED_GET3_C_2026_12_27) {
  const [name, fn, conn, free, lane, relation, group, next, evidence] =
    row.split('|');
  add({
    name, function: fn, connectionMethod: conn,
    freeAccess: free as FreeAccessClass, lane,
    relation: relation as 'FALLBACK' | 'COMPLEMENT',
    fallbackGroup: group, nextProvider: next || null,
    source: `get3-c-verified-2026-12-27 ${evidence}`,
  });
}


/* 10 — Cycle8 DISCOVERED fold (Jan2 2027, PIN_DELTAS item 1):
 * base seed above (1,016 unique) + first ranked pool rows up
 * to the 2,100 target = 1,084 DISCOVERED (A371 F119 G278
 * B316, keyless-first; no C inside the target). Pool rows
 * colliding with a base id are skipped, never overwriting
 * base truth; surplus pool rows (382 = B237 + C145) stay
 * beyond the target, owner-tap only, and are NOT added here.
 * DISCOVERED never inflates wired/catalog. */
export const PROVIDER_BASE_SEED_UNIQUE = rows.size;
let discoveredFolded = 0;
for (const r of DISCOVERED_POOL_RANKED) {
  if (rows.size >= PROVIDER_TARGET) break;
  if (rows.has(r.id)) continue;
  add({
    name: r.name,
    function: r.fn
      ?? `Discovered ${r.section} provider awaiting licence, quota, cost, auth and coverage triage`,
    connectionMethod: r.hookupMethod,
    freeAccess: 'DISCOVERED',
    lane: r.section,
    relation: 'COMPLEMENT',
    fallbackGroup: `discovered:${r.authClass}`,
    nextProvider: null,
    source: `discovered-fold-20270102 auth-${r.authClass} ${r.sourceFile} ${r.sourceUrl}`,
  });
  discoveredFolded += 1;
}
export const PROVIDER_DISCOVERED_FOLDED = discoveredFolded;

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
    baseSeedUnique: PROVIDER_BASE_SEED_UNIQUE,
    discovered: byFree.DISCOVERED ?? 0,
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
    if (p.freeAccess === 'DISCOVERED'
      && !p.source.startsWith('discovered-fold-20270102 '))
      out.push(`discovered row without fold source: ${p.name}`);
  }
  const c = providerRegistryCounts();
  if (c.baseSeedUnique + c.discovered !== c.seedUnique)
    out.push('base + discovered != seedUnique');
  if (c.discovered !== PROVIDER_DISCOVERED_FOLDED)
    out.push('discovered count != folded count');
  if (c.seedUnique > PROVIDER_TARGET) out.push('seed exceeds target');
  return out;
}

export function providerRegistryCanExecute(): false { return false; }
