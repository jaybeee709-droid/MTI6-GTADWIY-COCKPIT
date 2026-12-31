/* MTI6 hookup categories + runtime (owner Dec 30, 2026): every one
 * of the 113 hookup methods A-F in exactly ONE category, with the
 * provider name/examples where recorded and runtime fields like the
 * APIs: rate limit recorded-or-UNKNOWN, limit LEFT always UNKNOWN
 * until a dated probe/dashboard reading measures it (unmeasured is
 * UNKNOWN, never zero, never invented), last probe UNKNOWN unless
 * evidenced in the row. 429/402 = hard stop (gateway guard circuit),
 * never retry-through, never auto-upgrade. A row is NOT a
 * connection. No network, no secrets, execution DISABLED. */
import { HOOKUP_METHODS_A } from './hookup-methods-a';
import { HOOKUP_METHODS_B } from './hookup-methods-b';
import { HOOKUP_METHODS_C } from './hookup-methods-c';
import { HOOKUP_METHODS_D } from './hookup-methods-d';
import { HOOKUP_METHODS_E } from './hookup-methods-e';
import { HOOKUP_METHODS_F } from './hookup-methods-f';
import { CONNECTOR_PROFILES } from './universal-connector-registry';
import { COINGECKO_QUOTA, DEFILLAMA_QUOTA } from './quota-config';

export const HOOKUP_CATEGORIES_RUNTIME_EXECUTION = 'DISABLED' as const;
export const HARD_STOP_RULE =
  'HTTP 429 or 402 from a provider = HARD STOP for that provider: gateway guard opens its circuit, respect Retry-After, no retry-through, no key rotation to dodge limits, never auto-upgrade; fall back only to same-capability provider or honest NO_DATA.';
export const QUOTA_GUARD_NOTE =
  'Runtime counting is MTI6-side only (gateway ratecap budgets + quota-config governors, e.g. CoinGecko ' +
  `${COINGECKO_QUOTA.perMinute}/min governor, DefiLlama ${DEFILLAMA_QUOTA.perMinute}/min governor); ` +
  'provider dashboards stay authoritative. Limit-left stays UNKNOWN until a dated probe or dashboard reading is recorded.';

export type HookupCategoryId =
  | 'WEB_API' | 'STREAMING' | 'MESSAGING_IOT' | 'MEDIA_VIDEO'
  | 'GEO_3D' | 'TRANSIT' | 'IDENTITY_AUTH' | 'FILES_DATABASE'
  | 'SOCIAL_FEDERATED' | 'INDUSTRIAL_BUILDING' | 'WIRELESS_DEVICE'
  | 'TRANSPORT_VEHICLE_RADIO' | 'COMMERCE_WALLET' | 'REFUSED_INSECURE';

export const HOOKUP_CATEGORIES: { id: HookupCategoryId; label: string }[] = [
  { id: 'WEB_API', label: 'Web / API' },
  { id: 'STREAMING', label: 'Streaming' },
  { id: 'MESSAGING_IOT', label: 'Messaging / IoT' },
  { id: 'MEDIA_VIDEO', label: 'Media / Video' },
  { id: 'GEO_3D', label: 'Geo / 3D' },
  { id: 'TRANSIT', label: 'Transit' },
  { id: 'IDENTITY_AUTH', label: 'Identity / Auth' },
  { id: 'FILES_DATABASE', label: 'Files / Database' },
  { id: 'SOCIAL_FEDERATED', label: 'Social / Federated' },
  { id: 'INDUSTRIAL_BUILDING', label: 'Industrial / Building' },
  { id: 'WIRELESS_DEVICE', label: 'Wireless / Device' },
  { id: 'TRANSPORT_VEHICLE_RADIO', label: 'Transport / Vehicle / Radio' },
  { id: 'COMMERCE_WALLET', label: 'Commerce / Wallet' },
  { id: 'REFUSED_INSECURE', label: 'Refused-Insecure' },
];

/* lane:id -> exactly one category. Validator proves 113/113. */
const CAT: Record<string, HookupCategoryId> = {
  // A
  'A:GRPC': 'WEB_API', 'A:GRAPHQL': 'WEB_API', 'A:JSON_RPC': 'WEB_API',
  'A:WEBRTC': 'MEDIA_VIDEO',
  // B
  'B:webhooks': 'STREAMING', 'B:mcp': 'WEB_API',
  'B:sql': 'FILES_DATABASE', 'B:sftp': 'FILES_DATABASE',
  // C
  'C:3d-tiles': 'GEO_3D', 'C:wms-wmts': 'GEO_3D',
  'C:gtfs-realtime': 'TRANSIT', 'C:hls': 'MEDIA_VIDEO',
  // D
  'D:bluetooth': 'WIRELESS_DEVICE', 'D:wifi': 'WIRELESS_DEVICE',
  'D:oauth2': 'IDENTITY_AUTH', 'D:api-keys': 'IDENTITY_AUTH',
  'D:rest-https': 'WEB_API', 'D:websocket': 'STREAMING',
  'D:sse': 'STREAMING', 'D:mqtt': 'MESSAGING_IOT',
  // E
  'E:amqp': 'STREAMING', 'E:kafka': 'STREAMING',
  'E:rtsp': 'MEDIA_VIDEO', 'E:dash': 'MEDIA_VIDEO',
  'E:webtransport': 'WEB_API', 'E:quic': 'WEB_API',
  'E:smtp': 'MESSAGING_IOT', 'E:imap': 'MESSAGING_IOT',
  'E:caldav': 'MESSAGING_IOT', 'E:carddav': 'MESSAGING_IOT',
  'E:ldap': 'IDENTITY_AUTH', 'E:saml': 'IDENTITY_AUTH', 'E:oidc': 'IDENTITY_AUTH',
  'E:ipfs': 'FILES_DATABASE',
  'E:activitypub': 'SOCIAL_FEDERATED', 'E:nostr': 'SOCIAL_FEDERATED',
  'E:matrix': 'SOCIAL_FEDERATED', 'E:xmpp': 'SOCIAL_FEDERATED',
  'E:sip': 'MEDIA_VIDEO', 'E:rtmp': 'MEDIA_VIDEO', 'E:srt': 'MEDIA_VIDEO',
  'E:onvif': 'INDUSTRIAL_BUILDING', 'E:modbus': 'INDUSTRIAL_BUILDING',
  'E:opc-ua': 'INDUSTRIAL_BUILDING', 'E:bacnet': 'INDUSTRIAL_BUILDING',
  'E:zigbee': 'WIRELESS_DEVICE', 'E:z-wave': 'WIRELESS_DEVICE',
  'E:thread': 'WIRELESS_DEVICE', 'E:matter': 'WIRELESS_DEVICE',
  'E:nfc': 'WIRELESS_DEVICE', 'E:lora': 'WIRELESS_DEVICE',
  'E:ads-b': 'TRANSPORT_VEHICLE_RADIO', 'E:ais': 'TRANSPORT_VEHICLE_RADIO',
  'E:aprs': 'TRANSPORT_VEHICLE_RADIO', 'E:bittorrent': 'FILES_DATABASE',
  // F
  'F:tcp-raw': 'WEB_API', 'F:udp-raw': 'WEB_API', 'F:dns': 'WEB_API',
  'F:dhcp': 'WEB_API', 'F:snmp': 'INDUSTRIAL_BUILDING', 'F:ntp': 'WEB_API',
  'F:ssh': 'FILES_DATABASE', 'F:telnet': 'REFUSED_INSECURE',
  'F:ftp-plain': 'REFUSED_INSECURE', 'F:webdav': 'FILES_DATABASE',
  'F:deltasync': 'FILES_DATABASE', 'F:radius': 'IDENTITY_AUTH',
  'F:kerberos': 'IDENTITY_AUTH', 'F:mtls': 'IDENTITY_AUTH',
  'F:jwt': 'IDENTITY_AUTH', 'F:webauthn-passkeys': 'IDENTITY_AUTH',
  'F:walletconnect': 'COMMERCE_WALLET', 'F:eip-1193': 'COMMERCE_WALLET',
  'F:solana-wallet-adapter': 'COMMERCE_WALLET', 'F:lightning': 'COMMERCE_WALLET',
  'F:tor-onion': 'WEB_API', 'F:i2p': 'WEB_API',
  'F:gemini-protocol': 'WEB_API', 'F:gopher': 'REFUSED_INSECURE',
  'F:coap': 'MESSAGING_IOT', 'F:lwm2m': 'MESSAGING_IOT',
  'F:dds': 'STREAMING', 'F:ros': 'INDUSTRIAL_BUILDING',
  'F:can-bus': 'TRANSPORT_VEHICLE_RADIO', 'F:obd2': 'TRANSPORT_VEHICLE_RADIO',
  'F:j1939': 'TRANSPORT_VEHICLE_RADIO', 'F:nmea': 'TRANSPORT_VEHICLE_RADIO',
  'F:tetra': 'TRANSPORT_VEHICLE_RADIO', 'F:p25': 'TRANSPORT_VEHICLE_RADIO',
  'F:dmr': 'TRANSPORT_VEHICLE_RADIO', 'F:meshtastic': 'MESSAGING_IOT',
  'F:reticulum': 'MESSAGING_IOT', 'F:ham-radio': 'TRANSPORT_VEHICLE_RADIO',
  'F:sdr': 'TRANSPORT_VEHICLE_RADIO', 'F:gps-gnss': 'GEO_3D',
  'F:uwb': 'WIRELESS_DEVICE', 'F:infrared': 'WIRELESS_DEVICE',
  'F:usb': 'WIRELESS_DEVICE', 'F:serial-uart': 'WIRELESS_DEVICE',
  'F:i2c-spi': 'INDUSTRIAL_BUILDING', 'F:gpio': 'INDUSTRIAL_BUILDING',
  'F:hdmi-cec': 'MEDIA_VIDEO', 'F:airplay': 'MEDIA_VIDEO',
  'F:chromecast-cast': 'MEDIA_VIDEO', 'F:dlna-upnp': 'MEDIA_VIDEO',
  'F:miracast': 'MEDIA_VIDEO', 'F:knx': 'INDUSTRIAL_BUILDING',
  'F:dali': 'INDUSTRIAL_BUILDING', 'F:enocean': 'INDUSTRIAL_BUILDING',
  'F:x10': 'INDUSTRIAL_BUILDING', 'F:insteon': 'INDUSTRIAL_BUILDING',
  'F:control4': 'INDUSTRIAL_BUILDING', 'F:crestron': 'INDUSTRIAL_BUILDING',
};

/* Recorded provider profiles (universal-connector-registry) by method. */
const PROFILE_IDS: Record<string, string[]> = {
  'D:rest-https': ['github-api', 'open-meteo'],
  'D:websocket': ['kraken-ws'],
  'D:mqtt': ['digitraffic-ais-mqtt'],
  'D:oauth2': ['spotify-oauth'],
  'D:bluetooth': ['bluetooth-ble'],
  'E:ais': ['digitraffic-ais-mqtt', 'aisstream'],
  'A:JSON_RPC': ['ethereum-public-rpc'],
  'A:GRAPHQL': ['github-api'],
};

export interface HookupRuntimeRow {
  key: string; lane: 'A' | 'B' | 'C' | 'D' | 'E' | 'F'; id: string; name: string;
  category: HookupCategoryId; categoryLabel: string;
  /** Provider name(s) recorded for this method, else honest UNKNOWN. */
  providerName: string;
  providerExamples: string[];
  runtimeState: string;
  /** Recorded rate-limit text, or UNKNOWN. Never a guessed number. */
  rateLimit: string;
  /** Always UNKNOWN until measured. Unmeasured is never zero. */
  limitLeft: 'UNKNOWN';
  lastProbe: 'UNKNOWN';
  hardStopRule: string;
  quotaGuardNote: string;
  canExecute: false;
}

const UNKNOWN_PROVIDER = 'UNKNOWN — no provider connected/recorded for this method yet';
const profileName = (id: string) =>
  CONNECTOR_PROFILES.find((p) => p.id === id)?.provider ?? `UNKNOWN profile ${id}`;
const profileRate = (key: string): string | null => {
  const ids = PROFILE_IDS[key] ?? [];
  const texts = ids.map((id) => CONNECTOR_PROFILES.find((p) => p.id === id)?.rateLimits)
    .filter((t): t is string => !!t);
  return texts.length ? texts.join(' | ') : null;
};

function row(lane: HookupRuntimeRow['lane'], id: string, name: string,
  runtimeState: string, examples: string[], recordedLimit?: string): HookupRuntimeRow {
  const key = `${lane}:${id}`;
  const category = CAT[key];
  const profileExamples = (PROFILE_IDS[key] ?? []).map(profileName);
  const allExamples = [...examples, ...profileExamples.filter((e) => !examples.includes(e))];
  return {
    key, lane, id, name, category,
    categoryLabel: HOOKUP_CATEGORIES.find((c) => c.id === category)?.label ?? 'UNKNOWN',
    providerName: allExamples[0] ?? UNKNOWN_PROVIDER,
    providerExamples: allExamples,
    runtimeState,
    rateLimit: recordedLimit ?? profileRate(key) ?? 'UNKNOWN',
    limitLeft: 'UNKNOWN', lastProbe: 'UNKNOWN',
    hardStopRule: HARD_STOP_RULE, quotaGuardNote: QUOTA_GUARD_NOTE,
    canExecute: false,
  };
}

export const HOOKUP_RUNTIME_ROWS: HookupRuntimeRow[] = [
  ...HOOKUP_METHODS_A.map((r) => row('A', r.id, r.name, r.recordedState,
    r.examples.map((e) => e.provider), r.limit)),
  ...HOOKUP_METHODS_B.map((r) => row('B', r.id, r.name, r.state, [])),
  ...HOOKUP_METHODS_C.map((r) => row('C', r.id, r.label, r.state, r.providerExamples)),
  ...HOOKUP_METHODS_D.map((r) => row('D', r.id, r.label, r.state, [],
    r.id === 'rest-https' ? 'Gateway ratecap budgets per provider (quota-config governors); per-provider limit recorded on its profile, else UNKNOWN' : undefined)),
  ...HOOKUP_METHODS_E.map((r) => row('E', r.id, r.name, r.state, [])),
  ...HOOKUP_METHODS_F.map((r) => row('F', r.id, r.name, r.state, [])),
];

export function hookupCategoryCounts(rows = HOOKUP_RUNTIME_ROWS) {
  const byCategory = Object.fromEntries(HOOKUP_CATEGORIES.map((c) =>
    [c.id, rows.filter((r) => r.category === c.id).length])) as Record<HookupCategoryId, number>;
  return {
    total: rows.length, byCategory,
    withProvider: rows.filter((r) => r.providerExamples.length > 0).length,
    providerUnknown: rows.filter((r) => r.providerExamples.length === 0).length,
    limitLeftUnknown: rows.filter((r) => r.limitLeft === 'UNKNOWN').length,
    rateLimitRecorded: rows.filter((r) => r.rateLimit !== 'UNKNOWN').length,
    rateLimitUnknown: rows.filter((r) => r.rateLimit === 'UNKNOWN').length,
  };
}

export function hookupCategoriesRuntimeProblems(rows = HOOKUP_RUNTIME_ROWS): string[] {
  const e: string[] = [];
  if (rows.length !== 113) e.push(`total:${rows.length}!=113`);
  const keys = new Set<string>();
  for (const r of rows) {
    if (keys.has(r.key)) e.push(`dup:${r.key}`); keys.add(r.key);
    if (!r.category || !HOOKUP_CATEGORIES.some((c) => c.id === r.category))
      e.push(`category:${r.key}`);
    if (CAT[r.key] !== r.category) e.push(`category-map:${r.key}`);
    if (!r.providerName) e.push(`provider:${r.key}`);
    if (r.limitLeft !== 'UNKNOWN') e.push(`limitLeft-invented:${r.key}`);
    if (r.lastProbe !== 'UNKNOWN') e.push(`lastProbe-invented:${r.key}`);
    if (!r.rateLimit) e.push(`rateLimit-empty:${r.key}`);
    if (!/429/.test(r.hardStopRule) || !/402/.test(r.hardStopRule)) e.push(`hardstop:${r.key}`);
    if (r.canExecute !== false) e.push(`execute:${r.key}`);
  }
  for (const k of Object.keys(CAT)) if (!keys.has(k)) e.push(`map-orphan:${k}`);
  for (const [k, ids] of Object.entries(PROFILE_IDS)) {
    if (!keys.has(k)) e.push(`profile-key-orphan:${k}`);
    for (const id of ids)
      if (!CONNECTOR_PROFILES.some((p) => p.id === id)) e.push(`profile-missing:${id}`);
  }
  const counts = hookupCategoryCounts(rows);
  const sum = Object.values(counts.byCategory).reduce((a, b) => a + b, 0);
  if (sum !== rows.length) e.push(`category-sum:${sum}!=${rows.length}`);
  if (/sk-[A-Za-z0-9]|api[_-]?key\s*[:=]\s*\S+/i.test(JSON.stringify(rows)))
    e.push('secret-like-value');
  return e;
}
