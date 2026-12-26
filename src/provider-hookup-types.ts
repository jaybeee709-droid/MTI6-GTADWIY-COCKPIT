/* Every way a provider can hook into MTI6 (owner Dec 26 2026:
 * "What types of hookup we have where any provider can connect").
 * PRESENT = code seam in repo (evidence file), PARTIAL = seam
 * exists but no measured provider on it, MISSING_GATED = needs
 * server/hardware/owner ruling, never silently added.
 * A present hook is NOT a connection. Execution DISABLED. */

export type HookupState = 'PRESENT' | 'PARTIAL' | 'MISSING_GATED';
export type HookupWhere = 'BROWSER' | 'GATEWAY' | 'BROWSER_OR_GATEWAY' | 'DEVICE' | 'HARDWARE';

export interface HookupType {
  id: string; name: string; plain: string; state: HookupState;
  where: HookupWhere; auth: string[]; evidence: string[];
  satelliteUse: string; limit: string;
}

const H = (h: HookupType): HookupType => h;

export const HOOKUP_TYPES: HookupType[] = [
  H({ id: 'HTTPS_REST', name: 'HTTPS REST API', plain: 'ask a web address, get JSON back',
    state: 'PRESENT', where: 'BROWSER_OR_GATEWAY',
    auth: ['KEYLESS', 'API_KEY_HEADER', 'OAUTH_BEARER', 'BASIC'],
    evidence: ['src/live-feeds-keyless.ts', 'netlify/functions/mti6-proxy.mjs'],
    satelliteUse: 'CelesTrak, N2YO, catalogs, most provider APIs',
    limit: 'browser CORS can block; keyed calls go through gateway so keys stay server-side' }),
  H({ id: 'HTTPS_TILES_XYZ', name: 'HTTPS map tiles {z}/{x}/{y}', plain: 'picture squares the map stitches together',
    state: 'PRESENT', where: 'BROWSER', auth: ['KEYLESS', 'API_KEY_QUERY', 'SIGNED_URL'],
    evidence: ['src/cesium-viewer.ts', 'src/earth-provider-registry.ts'],
    satelliteUse: 'Esri/Mapbox/EOX dated satellite mosaics, radar tiles',
    limit: 'dated pictures, attribution required, tile policy/quotas' }),
  H({ id: 'OGC_WMTS', name: 'OGC WMTS tiles', plain: 'standard satellite tile service',
    state: 'PRESENT', where: 'BROWSER', auth: ['KEYLESS', 'OAUTH_BEARER'],
    evidence: ['src/cesium-yahawah.ts', 'src/satellite-live-feed-census.ts'],
    satelliteUse: 'NASA GIBS GOES/Himawari/MODIS/VIIRS layers',
    limit: 'layer ids/dates must be real; near-live stills, not video' }),
  H({ id: 'OGC_WMS', name: 'OGC WMS map images', plain: 'ask for a map picture of a box + time',
    state: 'PARTIAL', where: 'BROWSER_OR_GATEWAY', auth: ['KEYLESS', 'OAUTH_BEARER'],
    evidence: ['src/satellite-live-feed-census.ts'],
    satelliteUse: 'EUMETView Meteosat Europe/Africa/Indian Ocean',
    limit: 'no measured Meteosat leg in viewer yet; licence by product age' }),
  H({ id: 'OGC_WFS_WCS', name: 'OGC WFS/WCS data', plain: 'features/coverage data, not just pictures',
    state: 'PARTIAL', where: 'GATEWAY', auth: ['OAUTH_BEARER', 'API_KEY_HEADER'],
    evidence: ['src/satellite-live-feed-census.ts'],
    satelliteUse: 'EUMETView coverage downloads',
    limit: 'heavy files; server-side only' }),
  H({ id: 'STAC', name: 'STAC catalog search', plain: 'search satellite scenes by place + date',
    state: 'PARTIAL', where: 'BROWSER_OR_GATEWAY',
    auth: ['KEYLESS', 'OAUTH_BEARER', 'SIGNED_URL'],
    evidence: ['src/satellite-live-feed-census.ts'],
    satelliteUse: 'Sentinel/Landsat scene search: CDSE, Planetary Computer, Earth Search',
    limit: 'planner wired, no measured search yet; scenes dated, cloud-dependent' }),
  H({ id: 'COG_RANGE', name: 'Cloud-Optimized GeoTIFF range reads', plain: 'read only the part of a huge image file you need',
    state: 'PARTIAL', where: 'GATEWAY', auth: ['KEYLESS', 'SIGNED_URL'],
    evidence: ['src/satellite-live-feed-census.ts'],
    satelliteUse: 'Sentinel/Landsat band pixels for a tile/area',
    limit: 'needs server raster step; browser-direct too heavy' }),
  H({ id: 'S3_HTTPS', name: 'S3 / object storage over HTTPS', plain: 'public file buckets, list + download',
    state: 'PARTIAL', where: 'GATEWAY', auth: ['KEYLESS', 'SIGNED_URL', 'OAUTH_BEARER'],
    evidence: ['src/satellite-live-feed-census.ts'],
    satelliteUse: 'GOES/Himawari NetCDF, Umbra/Wyvern open scenes',
    limit: 'requester-pays buckets bill the caller: refuse those; NetCDF needs server read' }),
  H({ id: 'GRAPHQL', name: 'GraphQL query', plain: 'ask for exactly the fields you want',
    state: 'PRESENT', where: 'BROWSER_OR_GATEWAY', auth: ['API_KEY_HEADER', 'OAUTH_BEARER'],
    evidence: ['src/hooks-lane-a-graphql.ts'],
    satelliteUse: 'some catalogs/marketplaces',
    limit: 'mutations refused by seam; NOT_CONNECTED until endpoint measured' }),
  H({ id: 'GRAPHQL_SUBSCRIPTIONS', name: 'GraphQL subscriptions', plain: 'GraphQL that pushes updates',
    state: 'PARTIAL', where: 'BROWSER_OR_GATEWAY', auth: ['OAUTH_BEARER'],
    evidence: ['src/hooks-lane-a-socket-seams.ts'],
    satelliteUse: 'live catalogs that offer it',
    limit: 'rides WebSocket; no provider measured' }),
  H({ id: 'WEBSOCKET', name: 'WebSocket socket', plain: 'open line, provider pushes live messages',
    state: 'PRESENT', where: 'BROWSER_OR_GATEWAY',
    auth: ['KEYLESS', 'API_KEY_QUERY', 'OAUTH_BEARER'],
    evidence: ['src/live-connections.ts', 'src/hooks-lane-a-backoff.ts'],
    satelliteUse: 'AIS ships, lightning, market-style live feeds',
    limit: 'LIVE only after a real timestamped message; keyed sockets via relay' }),
  H({ id: 'SOCKETIO', name: 'Socket.IO', plain: 'WebSocket with rooms/reconnect built in',
    state: 'PARTIAL', where: 'BROWSER_OR_GATEWAY', auth: ['OAUTH_BEARER'],
    evidence: ['src/hooks-lane-a-socket-seams.ts', 'src/hooks-complete-a.ts'],
    satelliteUse: 'providers that speak Socket.IO only',
    limit: 'injected-transport seam; no library/broker configured' }),
  H({ id: 'SSE', name: 'Server-Sent Events', plain: 'one-way live text stream over HTTPS',
    state: 'PRESENT', where: 'BROWSER', auth: ['KEYLESS', 'OAUTH_BEARER'],
    evidence: ['src/hooks-lane-a-sse.ts'],
    satelliteUse: 'event/alert streams',
    limit: 'owner-tap client; NOT_CONNECTED until stream measured' }),
  H({ id: 'MQTT', name: 'MQTT (over WebSocket in browser)', plain: 'tiny publish/subscribe messages, ships/sensors',
    state: 'PARTIAL', where: 'BROWSER_OR_GATEWAY', auth: ['KEYLESS', 'BASIC'],
    evidence: ['src/hooks-lane-a-socket-seams.ts', 'src/earth-provider-registry.ts'],
    satelliteUse: 'Digitraffic AIS ships',
    limit: 'browser only via WebSocket transport; raw MQTT port needs gateway' }),
  H({ id: 'AMQP_KAFKA', name: 'AMQP / Kafka queues', plain: 'server message queues for firehoses',
    state: 'MISSING_GATED', where: 'GATEWAY', auth: ['BASIC', 'MTLS'],
    evidence: ['src/function-hooks-audit.ts'],
    satelliteUse: 'agency data firehoses',
    limit: 'no server consumer; needs backend ruling, never browser' }),
  H({ id: 'GRPC_WEB', name: 'gRPC-web', plain: 'fast binary API calls from browser',
    state: 'PARTIAL', where: 'BROWSER_OR_GATEWAY', auth: ['OAUTH_BEARER', 'MTLS'],
    evidence: ['src/hooks-lane-a-socket-seams.ts'],
    satelliteUse: 'providers with gRPC only',
    limit: 'seam refuses without transport; NOT_CONNECTED' }),
  H({ id: 'WEBHOOK_IN', name: 'Webhook in (provider calls MTI6)', plain: 'provider knocks when something happens',
    state: 'PARTIAL', where: 'GATEWAY', auth: ['HMAC_SIGNATURE'],
    evidence: ['src/hooks-lane-c-webhook-guard.ts', 'src/hooks-complete-a.ts'],
    satelliteUse: 'new-scene / alert notifications',
    limit: 'receiver seam present; no route mounted/server secret placed' }),
  H({ id: 'WEBHOOK_OUT', name: 'Webhook out (MTI6 calls provider)', plain: 'MTI6 knocks on provider address',
    state: 'PARTIAL', where: 'GATEWAY', auth: ['HMAC_SIGNATURE', 'API_KEY_HEADER'],
    evidence: ['src/hooks-complete-a.ts'],
    satelliteUse: 'tasking/order callbacks where allowed',
    limit: 'no provider measured; sending is owner-gated' }),
  H({ id: 'RSS_ATOM', name: 'RSS / Atom feeds', plain: 'headline/event lists that refresh',
    state: 'PRESENT', where: 'BROWSER_OR_GATEWAY', auth: ['KEYLESS'],
    evidence: ['src/local-news.ts', 'src/country-sources-data.ts'],
    satelliteUse: 'agency news, event notices per country',
    limit: 'official feeds only, no scraping past ToS' }),
  H({ id: 'JSON_RPC', name: 'JSON-RPC (blockchain RPC)', plain: 'call a chain node method',
    state: 'PRESENT', where: 'GATEWAY', auth: ['KEYLESS', 'API_KEY_HEADER'],
    evidence: ['netlify/functions/mti6-proxy-rpc.mjs', 'src/function-hooks-audit.ts'],
    satelliteUse: 'not satellite; crypto observation only',
    limit: 'read-only; sign/send absent by design, execution DISABLED' }),
  H({ id: 'HLS_DASH', name: 'HLS / DASH live video', plain: 'live camera video in chunks',
    state: 'PARTIAL', where: 'BROWSER', auth: ['KEYLESS', 'SIGNED_URL'],
    evidence: ['src/country-sources-data.ts', 'src/satellite-live-feed-census.ts'],
    satelliteUse: 'official ISS/agency/city camera streams, embeds',
    limit: 'only streams owner licence allows; coverage varies by country' }),
  H({ id: 'WEBRTC', name: 'WebRTC live video/data', plain: 'real-time camera/voice peer line',
    state: 'PARTIAL', where: 'BROWSER', auth: ['OAUTH_BEARER', 'SIGNED_URL'],
    evidence: ['src/function-hooks-audit.ts'],
    satelliteUse: 'camera providers that offer WebRTC',
    limit: 'needs signaling + TURN; no provider measured' }),
  H({ id: 'RTSP_RTP', name: 'RTSP / RTP camera streams', plain: 'security-camera protocol',
    state: 'MISSING_GATED', where: 'GATEWAY', auth: ['BASIC'],
    evidence: ['src/country-sources-data.ts'],
    satelliteUse: 'DOT/town cameras that only speak RTSP',
    limit: 'browsers cannot play RTSP; needs gateway transcode to HLS, owner ruling' }),
  H({ id: 'UDP_TCP_RAW', name: 'Raw UDP/TCP', plain: 'direct network packets, AIS/ADS-B receivers',
    state: 'MISSING_GATED', where: 'GATEWAY', auth: ['IP_ALLOWLIST'],
    evidence: ['src/function-hooks-audit.ts'],
    satelliteUse: 'local AIS/ADS-B receiver boxes',
    limit: 'browsers cannot open raw sockets; server/hardware only' }),
  H({ id: 'FTP_SFTP', name: 'FTP / SFTP file pickup', plain: 'old-school file download folders',
    state: 'MISSING_GATED', where: 'GATEWAY', auth: ['BASIC', 'SSH_KEY'],
    evidence: ['src/satellite-live-feed-census.ts'],
    satelliteUse: 'JAXA/ISRO/KMA/CMA archive pickup',
    limit: 'server job only; credentials in Netlify/Secure Vault, never chat' }),
  H({ id: 'FILE_DROP_EMAIL', name: 'File drop / email delivery', plain: 'provider sends files or email notices',
    state: 'PARTIAL', where: 'GATEWAY', auth: ['OAUTH_BEARER'],
    evidence: ['src/country-sources-data.ts'],
    satelliteUse: 'order/scene delivery notices',
    limit: 'intake seam only; no silent sync claims' }),
  H({ id: 'DVB_S_BROADCAST', name: 'DVB-S satellite broadcast (EUMETCast/GEONETCast)', plain: 'dish receives weather satellites directly',
    state: 'MISSING_GATED', where: 'HARDWARE', auth: ['APPROVAL'],
    evidence: ['src/satellite-live-feed-census.ts'],
    satelliteUse: 'Meteosat/GOES/Himawari direct broadcast',
    limit: 'needs dish + receiver + registration; internet legs cover need first' }),
  H({ id: 'WIRELESS_DEVICE', name: 'Device wireless: GPS/Bluetooth/NFC/USB/Serial/Wi-Fi state', plain: 'phone radios, owner taps each time',
    state: 'PRESENT', where: 'DEVICE', auth: ['DEVICE_PERMISSION'],
    evidence: ['src/hooks-lane-b-wireless.ts', 'src/hooks-complete-b.ts'],
    satelliteUse: 'GNSS position from GPS/Galileo/GLONASS/BeiDou chip',
    limit: 'chooser + session only; connect/open/write refused, no tracking' }),
  H({ id: 'TAILSCALE', name: 'Tailscale private network', plain: 'private line to owner devices',
    state: 'PARTIAL', where: 'DEVICE', auth: ['OAUTH_BEARER'],
    evidence: ['src/hooks-complete-b.ts', 'src/function-hooks-audit.ts'],
    satelliteUse: 'reach a home receiver/server later',
    limit: 'status seam only; no join measured, owner-explicit' }),
  H({ id: 'SATELLITE_DIRECT', name: 'Direct satellite link (Starlink/Iridium etc)', plain: 'internet/messaging via satellite',
    state: 'MISSING_GATED', where: 'HARDWARE', auth: ['PAID_ACCOUNT'],
    evidence: ['src/satellite-live-feed-census.ts'],
    satelliteUse: 'offline connectivity, not imagery',
    limit: 'hardware + paid plan; purchase needs owner specific yes' }),
];

export const AUTH_STYLES = [
  'KEYLESS', 'API_KEY_HEADER', 'API_KEY_QUERY (gateway only, key in URL)',
  'OAUTH_BEARER (free account)', 'BASIC (username/password, server only)',
  'HMAC_SIGNATURE (webhooks)', 'SIGNED_URL (short-lived)',
  'MTLS (client certificate, server only)', 'IP_ALLOWLIST',
  'DEVICE_PERMISSION (owner tap)', 'APPROVAL (agency vetting)',
] as const;

export const hookupCounts = () => ({
  total: HOOKUP_TYPES.length,
  present: HOOKUP_TYPES.filter((h) => h.state === 'PRESENT').length,
  partial: HOOKUP_TYPES.filter((h) => h.state === 'PARTIAL').length,
  missingGated: HOOKUP_TYPES.filter((h) => h.state === 'MISSING_GATED').length,
});

export const HOOKUP_CAN_EXECUTE = false as const;

export function hookupViolations(): string[] {
  const v: string[] = [];
  const ids = new Set<string>();
  for (const h of HOOKUP_TYPES) {
    if (ids.has(h.id)) v.push(`duplicate:${h.id}`);
    ids.add(h.id);
    if (!h.evidence.length) v.push(`no-evidence:${h.id}`);
    if (!h.plain || !h.limit) v.push(`thin:${h.id}`);
  }
  const c = hookupCounts();
  if (c.present + c.partial + c.missingGated !== c.total) v.push('counts-do-not-sum');
  return v;
}
