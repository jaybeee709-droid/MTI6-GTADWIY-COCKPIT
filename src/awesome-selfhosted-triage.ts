/* MTI6 awesome-selfhosted triage toward 2,100 (lane 17, 2026-12-27).
 *
 * Source class: the awesome-selfhosted catalog family (free,
 * self-hostable software). This module TRIAGES candidates only:
 * every row is NOT_INSTALLED, needs a host/compute decision
 * (Galaxy phone is not a server; no VPS/laptop purchase is
 * authorized), and its licence must be re-verified per provider
 * before it counts toward the 2,100. Listing installs nothing,
 * connects nothing, creates no account, spends nothing.
 * Dedupe is computed against the live 2,100 seed + 420 catalog
 * by normalized name: a candidate already seeded is excluded
 * from the projected gain, never double-counted.
 * Get-C 2026-12-27: 43 candidates licence-verified and
 * imported to the seed (SELF_HOSTED_FREE, still NOT installed,
 * host decision owed); they now read ALREADY_SEEDED_DEDUPE
 * here. Get2-C 2026-12-27 licence-verified 19 more, leaving
 * 11 fresh UNKNOWN_TRIAGE candidates (core/enterprise/
 * personal-use caveats or licence unverified). Get3-C
 * 2026-12-27 licence-verified 42 further self-hosted
 * providers outside this census plus 14 keyless APIs
 * (VERIFIED_GET3_C_2026_12_27), seed 904 to 966 integrated; the 11
 * census candidates still stay UNKNOWN_TRIAGE, projection
 * only 966 + 11 = 977, projected shortfall 1,123.
 * Execution DISABLED. DeepSeek absent. Main FROZEN, PR #1 HOLD. */
import { PROVIDER_REGISTRY_SEED, PROVIDER_TARGET, providerRegistryCounts }
  from './provider-registry-2100.ts';
import { KEYLESS_420 } from './keyless-420-registry.ts';

export type SelfHostedTriageState =
  | 'NOT_INSTALLED_TRIAGE'      // new candidate, licence/host check owed
  | 'ALREADY_SEEDED_DEDUPE'     // in 2,100 seed or 420: counts zero gain
  | 'SKIP_OWNER_RULING';        // needs Daniel ruling before any install

export interface SelfHostedCandidate {
  name: string;
  /** Exactly one sentence. */
  function: string;
  category: string;
  lane: string;
  relation: 'FALLBACK' | 'COMPLEMENT';
  fallbackGroup: string;
  /** Host/compute the install would need; none is authorized yet. */
  hostNeed: 'SMALL_VPS_OR_HOME_SERVER' | 'HOME_SERVER_GPU_OPTIONAL'
    | 'STATIC_OR_TINY_HOST' | 'OWNER_DEVICE_ONLY';
  licenceToVerify: string;
  state: SelfHostedTriageState;
  installed: false;
  execution: 'DISABLED';
}

const norm = (s: string): string =>
  s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

const SEEDED = new Set([
  ...PROVIDER_REGISTRY_SEED.map((p) => p.id),
  ...KEYLESS_420.map((e) => norm(e.name)),
]);

/* name|category|lane|relation|group|host|licence-to-verify|function */
const ROWS: string[] = [
  'Nextcloud|Files and sync|Bots|COMPLEMENT|files|SMALL_VPS_OR_HOME_SERVER|AGPL-3.0 core|Self-hosted files, calendar and contacts sync for owner data',
  'Immich|Photos|World Globe|COMPLEMENT|photos|HOME_SERVER_GPU_OPTIONAL|AGPL-3.0|Self-hosted photo backup and timeline for owner pictures',
  'Jellyfin|Media|World Globe|COMPLEMENT|media-server|SMALL_VPS_OR_HOME_SERVER|GPL-2.0|Self-hosted media server for owner-owned video and music',
  'Navidrome|Music|World Globe|COMPLEMENT|music-server|STATIC_OR_TINY_HOST|GPL-3.0|Self-hosted music streaming server for an owner library',
  'Audiobookshelf|Audiobooks|World Globe|COMPLEMENT|audiobooks|STATIC_OR_TINY_HOST|GPL-3.0|Self-hosted audiobook and podcast server',
  'Kavita|Books|World Globe|COMPLEMENT|ebooks|STATIC_OR_TINY_HOST|GPL-3.0|Self-hosted ebook and comic reader server',
  'Paperless-ngx|Documents|Bots|COMPLEMENT|documents|SMALL_VPS_OR_HOME_SERVER|GPL-3.0|Self-hosted document archive with OCR search',
  'Vaultwarden|Passwords|Guardian|COMPLEMENT|passwords|STATIC_OR_TINY_HOST|AGPL-3.0|Self-hosted password vault server compatible with Bitwarden clients',
  'Authentik|Identity|Guardian|FALLBACK|identity|SMALL_VPS_OR_HOME_SERVER|MIT core|Self-hosted identity provider with OIDC and SAML',
  'Authelia|Identity|Guardian|FALLBACK|identity|STATIC_OR_TINY_HOST|Apache-2.0|Self-hosted single sign-on and two-factor portal',
  'Forgejo|Code hosting|Bots|FALLBACK|git-hosting|SMALL_VPS_OR_HOME_SERVER|GPL-3.0|Self-hosted git forge for code and issues',
  'Gitea|Code hosting|Bots|FALLBACK|git-hosting|STATIC_OR_TINY_HOST|MIT|Lightweight self-hosted git service',
  'Home Assistant|Home automation|Guardian|COMPLEMENT|home|SMALL_VPS_OR_HOME_SERVER|Apache-2.0|Self-hosted home automation hub for owner devices',
  'Frigate|Cameras|Guardian|COMPLEMENT|camera-nvr|HOME_SERVER_GPU_OPTIONAL|MIT|Self-hosted network video recorder for owner cameras only',
  'Pi-hole|DNS filtering|Guardian|FALLBACK|dns-filter|STATIC_OR_TINY_HOST|EUPL-1.2|Self-hosted DNS sinkhole for ad and tracker blocking',
  'AdGuard Home|DNS filtering|Guardian|FALLBACK|dns-filter|STATIC_OR_TINY_HOST|GPL-3.0|Self-hosted DNS filtering and DHCP server',
  'Syncthing|Files and sync|Bots|COMPLEMENT|sync|OWNER_DEVICE_ONLY|MPL-2.0|Peer-to-peer file sync between owner devices',
  'Headscale|VPN|Guardian|COMPLEMENT|vpn|STATIC_OR_TINY_HOST|BSD-3-Clause|Self-hosted coordination server for WireGuard mesh clients',
  'Matrix Synapse|Chat|Bots|FALLBACK|chat|SMALL_VPS_OR_HOME_SERVER|AGPL-3.0|Self-hosted Matrix homeserver for federated chat',
  'Mattermost|Chat|Bots|FALLBACK|chat|SMALL_VPS_OR_HOME_SERVER|MIT core|Self-hosted team chat server',
  'Zulip|Chat|Bots|FALLBACK|chat|SMALL_VPS_OR_HOME_SERVER|Apache-2.0|Self-hosted threaded team chat server',
  'Rocket.Chat|Chat|Bots|FALLBACK|chat|SMALL_VPS_OR_HOME_SERVER|MIT core|Self-hosted team chat and omnichannel server',
  'Jitsi Meet|Video calls|Bots|FALLBACK|video-calls|SMALL_VPS_OR_HOME_SERVER|Apache-2.0|Self-hosted video conferencing server',
  'BigBlueButton|Video calls|Bots|FALLBACK|video-calls|SMALL_VPS_OR_HOME_SERVER|LGPL-3.0|Self-hosted virtual classroom and webinar server',
  'Mastodon|Social|World Globe|COMPLEMENT|fediverse|SMALL_VPS_OR_HOME_SERVER|AGPL-3.0|Self-hosted federated microblogging server',
  'Lemmy|Social|World Globe|COMPLEMENT|fediverse|SMALL_VPS_OR_HOME_SERVER|AGPL-3.0|Self-hosted federated link aggregator',
  'PeerTube|Video|World Globe|COMPLEMENT|video-hosting|SMALL_VPS_OR_HOME_SERVER|AGPL-3.0|Self-hosted federated video hosting',
  'Owncast|Streaming|World Globe|COMPLEMENT|live-stream|STATIC_OR_TINY_HOST|MIT|Self-hosted live stream server for owner broadcasts',
  'MediaMTX|Streaming|World Globe|COMPLEMENT|media-relay|STATIC_OR_TINY_HOST|MIT|Self-hosted media server and protocol relay',
  'BookStack|Wiki|Bots|FALLBACK|wiki|STATIC_OR_TINY_HOST|MIT|Self-hosted documentation wiki',
  'Wiki.js|Wiki|Bots|FALLBACK|wiki|SMALL_VPS_OR_HOME_SERVER|AGPL-3.0|Self-hosted wiki with git storage',
  'Outline|Wiki|Bots|FALLBACK|wiki|SMALL_VPS_OR_HOME_SERVER|BSL core to verify|Self-hosted team knowledge base',
  'HedgeDoc|Notes|Bots|FALLBACK|notes|STATIC_OR_TINY_HOST|AGPL-3.0|Self-hosted collaborative markdown notes',
  'Joplin Server|Notes|Bots|FALLBACK|notes|STATIC_OR_TINY_HOST|AGPL-3.0|Self-hosted sync server for Joplin notes',
  'Standard Notes|Notes|Bots|FALLBACK|notes|SMALL_VPS_OR_HOME_SERVER|AGPL-3.0|Self-hosted encrypted notes sync server',
  'Vikunja|Tasks|Bots|FALLBACK|tasks|STATIC_OR_TINY_HOST|AGPL-3.0|Self-hosted task and project manager',
  'Plane|Tasks|Bots|FALLBACK|tasks|SMALL_VPS_OR_HOME_SERVER|AGPL-3.0|Self-hosted project and issue tracker',
  'OpenProject|Tasks|Bots|FALLBACK|tasks|SMALL_VPS_OR_HOME_SERVER|GPL-3.0|Self-hosted project management suite',
  'Taiga|Tasks|Bots|FALLBACK|tasks|SMALL_VPS_OR_HOME_SERVER|AGPL-3.0|Self-hosted agile project management',
  'ERPNext|Business|Earnings|COMPLEMENT|erp|SMALL_VPS_OR_HOME_SERVER|GPL-3.0|Self-hosted ERP for inventory and accounting records',
  'Invoice Ninja|Business|Earnings|COMPLEMENT|invoicing|SMALL_VPS_OR_HOME_SERVER|Elastic licence to verify|Self-hosted invoicing and payments records',
  'Firefly III|Finance records|Earnings|FALLBACK|budget|STATIC_OR_TINY_HOST|AGPL-3.0|Self-hosted personal finance manager for owner records',
  'Actual Budget|Finance records|Earnings|FALLBACK|budget|STATIC_OR_TINY_HOST|MIT|Local-first budgeting app with optional sync server',
  'Ghost|Publishing|World Globe|FALLBACK|blog|SMALL_VPS_OR_HOME_SERVER|MIT|Self-hosted publishing and newsletter platform',
  'WordPress|Publishing|World Globe|FALLBACK|blog|SMALL_VPS_OR_HOME_SERVER|GPL-2.0|Self-hosted website and blog platform',
  'Discourse|Forums|World Globe|FALLBACK|forum|SMALL_VPS_OR_HOME_SERVER|GPL-2.0|Self-hosted discussion forum platform',
  'Flarum|Forums|World Globe|FALLBACK|forum|STATIC_OR_TINY_HOST|MIT|Lightweight self-hosted forum software',
  'Traefik|Reverse proxy|Guardian|FALLBACK|proxy|STATIC_OR_TINY_HOST|MIT|Self-hosted reverse proxy with automatic TLS',
  'Caddy|Reverse proxy|Guardian|FALLBACK|proxy|STATIC_OR_TINY_HOST|Apache-2.0|Self-hosted web server with automatic HTTPS',
  'Nginx Proxy Manager|Reverse proxy|Guardian|FALLBACK|proxy|STATIC_OR_TINY_HOST|MIT|Self-hosted reverse proxy admin panel',
  'Portainer|Containers|Bots|COMPLEMENT|containers|STATIC_OR_TINY_HOST|zlib core|Self-hosted container management panel',
  'Coolify|Deployment|Bots|FALLBACK|paas|SMALL_VPS_OR_HOME_SERVER|Apache-2.0|Self-hosted deployment platform for owner apps',
  'Dokploy|Deployment|Bots|FALLBACK|paas|SMALL_VPS_OR_HOME_SERVER|Apache-2.0|Self-hosted deployment platform with Docker Swarm',
  'Uptime Kuma|Monitoring|Guardian|FALLBACK|uptime|STATIC_OR_TINY_HOST|MIT|Self-hosted uptime monitor with status pages',
  'Netdata|Monitoring|Guardian|FALLBACK|metrics|STATIC_OR_TINY_HOST|GPL-3.0 core|Self-hosted real-time infrastructure monitoring',
  'Zabbix|Monitoring|Guardian|FALLBACK|metrics|SMALL_VPS_OR_HOME_SERVER|AGPL-3.0|Self-hosted infrastructure monitoring platform',
  'Wazuh|Security|Guardian|COMPLEMENT|siem|SMALL_VPS_OR_HOME_SERVER|GPL-2.0|Self-hosted security monitoring and SIEM',
  'CrowdSec|Security|Guardian|COMPLEMENT|intrusion|STATIC_OR_TINY_HOST|MIT|Self-hosted intrusion detection with shared blocklists',
  'MinIO|Storage|Guardian|FALLBACK|object-storage|SMALL_VPS_OR_HOME_SERVER|AGPL-3.0|Self-hosted S3-compatible object storage',
  'Garage|Storage|Guardian|FALLBACK|object-storage|STATIC_OR_TINY_HOST|AGPL-3.0|Self-hosted geo-distributed S3-compatible storage',
  'SeaweedFS|Storage|Guardian|FALLBACK|object-storage|SMALL_VPS_OR_HOME_SERVER|Apache-2.0|Self-hosted distributed file and object storage',
  'Valkey|Database|Bots|FALLBACK|cache-db|STATIC_OR_TINY_HOST|BSD-3-Clause|Self-hosted in-memory data store forked from Redis',
  'MariaDB|Database|Bots|FALLBACK|sql-db|SMALL_VPS_OR_HOME_SERVER|GPL-2.0|Self-hosted relational database server',
  'Meilisearch|Search|Bots|FALLBACK|search-engine|STATIC_OR_TINY_HOST|MIT core|Self-hosted typo-tolerant search engine',
  'Typesense|Search|Bots|FALLBACK|search-engine|STATIC_OR_TINY_HOST|GPL-3.0|Self-hosted instant search engine',
  'OpenSearch|Search|Bots|FALLBACK|search-engine|SMALL_VPS_OR_HOME_SERVER|Apache-2.0|Self-hosted search and analytics engine',
  'Qdrant|AI data|Angels|COMPLEMENT|vector-db|SMALL_VPS_OR_HOME_SERVER|Apache-2.0|Self-hosted vector database for embeddings',
  'Open WebUI|Local AI|Angels|FALLBACK|ai-chat-ui|SMALL_VPS_OR_HOME_SERVER|BSD-3-Clause to verify|Self-hosted chat interface for local models',
  'LibreChat|Local AI|Angels|FALLBACK|ai-chat-ui|SMALL_VPS_OR_HOME_SERVER|MIT|Self-hosted multi-provider AI chat interface',
  'LocalAI|Local AI|Angels|COMPLEMENT|local-inference|HOME_SERVER_GPU_OPTIONAL|MIT|Self-hosted local inference server with OpenAI-compatible API',
  'SearXNG|Search|Bots|COMPLEMENT|metasearch|STATIC_OR_TINY_HOST|AGPL-3.0|Self-hosted privacy-respecting metasearch engine',
  'FreshRSS|Feeds|Bots|FALLBACK|rss|STATIC_OR_TINY_HOST|AGPL-3.0|Self-hosted RSS feed aggregator',
  'Miniflux|Feeds|Bots|FALLBACK|rss|STATIC_OR_TINY_HOST|Apache-2.0|Minimal self-hosted RSS reader',
  'Wallabag|Reading|Bots|FALLBACK|read-later|STATIC_OR_TINY_HOST|MIT|Self-hosted read-it-later article archive',
  'Linkwarden|Reading|Bots|FALLBACK|bookmarks|SMALL_VPS_OR_HOME_SERVER|AGPL-3.0|Self-hosted bookmark and web archive manager',
  'Karakeep|Reading|Bots|FALLBACK|bookmarks|SMALL_VPS_OR_HOME_SERVER|AGPL-3.0|Self-hosted bookmark manager with AI tagging',
  'Stirling PDF|Documents|Bots|COMPLEMENT|pdf-tools|STATIC_OR_TINY_HOST|MIT core|Self-hosted PDF editing toolbox',
  'LibreTranslate|Translation|Bots|COMPLEMENT|translation|HOME_SERVER_GPU_OPTIONAL|AGPL-3.0|Self-hosted machine translation API',
  'LanguageTool|Writing|Bots|COMPLEMENT|grammar|SMALL_VPS_OR_HOME_SERVER|LGPL-2.1|Self-hosted grammar and style checker',
  'Penpot|Design|Bots|COMPLEMENT|design|SMALL_VPS_OR_HOME_SERVER|MPL-2.0|Self-hosted design and prototyping platform',
  'Excalidraw|Design|Bots|COMPLEMENT|whiteboard|STATIC_OR_TINY_HOST|MIT|Self-hosted collaborative whiteboard',
  'Node-RED|Automation|Bots|FALLBACK|automation|STATIC_OR_TINY_HOST|Apache-2.0|Self-hosted flow-based automation editor',
  'Huginn|Automation|Bots|FALLBACK|automation|SMALL_VPS_OR_HOME_SERVER|MIT|Self-hosted agent automation for web tasks',
  'RSSHub|Feeds|Bots|COMPLEMENT|rss-bridge|STATIC_OR_TINY_HOST|AGPL-3.0|Self-hosted RSS generator for public sources',
  'Traccar|Location|World Globe|COMPLEMENT|gps-tracking|SMALL_VPS_OR_HOME_SERVER|Apache-2.0|Self-hosted GPS tracking server for owner devices only',
  'OwnTracks|Location|World Globe|COMPLEMENT|gps-tracking|STATIC_OR_TINY_HOST|EPL-2.0|Self-hosted location recorder for owner devices only',
  'Dawarich|Location|World Globe|COMPLEMENT|location-history|SMALL_VPS_OR_HOME_SERVER|AGPL-3.0|Self-hosted location history map for owner data',
  'PhotoPrism|Photos|World Globe|FALLBACK|photos|HOME_SERVER_GPU_OPTIONAL|AGPL-3.0|Self-hosted photo management with local classification',
  'Piwigo|Photos|World Globe|FALLBACK|photos|STATIC_OR_TINY_HOST|GPL-2.0|Self-hosted photo gallery',
  'Komga|Books|World Globe|FALLBACK|ebooks|STATIC_OR_TINY_HOST|MIT|Self-hosted comics and manga server',
  'Calibre-Web|Books|World Globe|FALLBACK|ebooks|STATIC_OR_TINY_HOST|GPL-3.0|Self-hosted ebook library web interface',
];

export const AWESOME_SELFHOSTED_TRIAGE: SelfHostedCandidate[] = ROWS.map((r) => {
  const [name, category, lane, relation, fallbackGroup, hostNeed, licenceToVerify, fn] =
    r.split('|');
  const dup = SEEDED.has(norm(name));
  return {
    name, category, lane,
    relation: relation as SelfHostedCandidate['relation'],
    fallbackGroup,
    hostNeed: hostNeed as SelfHostedCandidate['hostNeed'],
    licenceToVerify,
    function: `${fn}.`,
    state: dup ? 'ALREADY_SEEDED_DEDUPE' : 'NOT_INSTALLED_TRIAGE',
    installed: false,
    execution: 'DISABLED',
  };
});

export function awesomeSelfHostedCounts() {
  const seed = providerRegistryCounts();
  const fresh = AWESOME_SELFHOSTED_TRIAGE
    .filter((c) => c.state === 'NOT_INSTALLED_TRIAGE');
  const byCategory: Record<string, number> = {};
  for (const c of fresh) byCategory[c.category] = (byCategory[c.category] ?? 0) + 1;
  return {
    target: PROVIDER_TARGET,
    seedUnique: seed.seedUnique,
    shortfallBefore: seed.shortfall,
    candidates: AWESOME_SELFHOSTED_TRIAGE.length,
    dedupedNew: fresh.length,
    duplicatesExcluded: AWESOME_SELFHOSTED_TRIAGE.length - fresh.length,
    installed: 0,
    /* Projection only: counts toward 2,100 AFTER per-provider
     * licence/host triage and a host decision by Daniel. */
    projectedSeedIfTriaged: seed.seedUnique + fresh.length,
    shortfallAfterProjection: Math.max(0, PROVIDER_TARGET - seed.seedUnique - fresh.length),
    byCategory,
  };
}

export function awesomeSelfHostedProblems(): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const c of AWESOME_SELFHOSTED_TRIAGE) {
    const id = norm(c.name);
    if (ids.has(id)) out.push(`duplicate candidate: ${c.name}`);
    ids.add(id);
    if (c.installed !== false) out.push(`claimed installed: ${c.name}`);
    if (c.execution !== 'DISABLED') out.push(`execution not disabled: ${c.name}`);
    if ((c.function.match(/\./g) ?? []).length !== 1)
      out.push(`function not one sentence: ${c.name}`);
    if (c.state === 'NOT_INSTALLED_TRIAGE' && SEEDED.has(id))
      out.push(`seeded but counted new: ${c.name}`);
    if (/deepseek/i.test(c.name)) out.push('excluded provider present');
  }
  return out;
}

export function awesomeSelfHostedCanExecute(): false { return false; }
