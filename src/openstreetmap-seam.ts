/* OpenStreetMap (Nominatim) seam — Lane 7, 2026-12-18.
 *
 * Keyless read seam: no account, no API key, nothing to store.
 * The contract is the Nominatim usage policy instead: max
 * 1 request/second for the WHOLE app, identifying User-Agent /
 * Referer, cache results, show attribution, no autocomplete and
 * no bulk/systematic querying.
 *
 * Honest state: NOT_CONNECTED / UNMEASURED / UNVERIFIED until the
 * integrator wires osm.geocode + osm.reverse into mti6-proxy.mjs,
 * MTI6_OSM_CONTACT is set (an identifier, not a secret), and a
 * dated gateway probe passes. Wired is NOT live; keyless is NOT
 * unlimited. This module is a catalog/contract only — it performs
 * no fetch and reads no env value. Read-only; execution DISABLED.
 * Fallbacks are candidates, not claims they are connected; the
 * chain always ends in honest NO_DATA, never a fabricated place. */

export interface OpenStreetMapSeam {
  id: 'gateway.openstreetmap';
  provider: 'OpenStreetMap';
  family: 'geocoding';
  gatewayMethods: ['osm.geocode', 'osm.reverse'];
  /** False until the integrator patch lands in mti6-proxy.mjs. */
  gatewayWired: boolean;
  capability: string;
  accessMode: 'READ_ONLY';
  /** No key exists. The only config is the identifying contact
   *  name for the User-Agent; never a secret value in code/chat. */
  envName: 'MTI6_OSM_CONTACT';
  keyState: 'NO_KEY_REQUIRED';
  freeLimit: string;
  licence: string;
  attribution: '© OpenStreetMap contributors';
  fallback: string[];
  state: 'NOT_CONNECTED';
  healthState: 'UNMEASURED';
  verificationState: 'UNVERIFIED';
  execution: 'DISABLED';
  ownerStep: string;
}

export const OPENSTREETMAP_SEAM: OpenStreetMapSeam = {
  id: 'gateway.openstreetmap',
  provider: 'OpenStreetMap',
  family: 'geocoding',
  gatewayMethods: ['osm.geocode', 'osm.reverse'],
  gatewayWired: true,
  capability:
    'One short place search or one reverse-geocode per call via ' +
    'Nominatim, server-side only, cached, rate-limited to the ' +
    '1 req/s app-wide ceiling; never autocomplete or bulk',
  accessMode: 'READ_ONLY',
  envName: 'MTI6_OSM_CONTACT',
  keyState: 'NO_KEY_REQUIRED',
  freeLimit:
    'No key; max 1 request/second for the whole application, ' +
    'identifying User-Agent/Referer required, cache results, ' +
    'no autocomplete, no bulk/systematic querying (Nominatim ' +
    'usage policy, re-verify at connect time)',
  licence: 'ODbL 1.0; attribution required wherever results show',
  attribution: '© OpenStreetMap contributors',
  fallback: ['Geoapify (configured-untested)', 'LocationIQ (validity unverified)', 'NO_DATA'],
  state: 'NOT_CONNECTED',
  healthState: 'UNMEASURED',
  verificationState: 'UNVERIFIED',
  execution: 'DISABLED',
  ownerStep:
    'Integrator wires osm.geocode/osm.reverse, Daniel approves ' +
    'the MTI6_OSM_CONTACT identifier placed in Netlify, then one ' +
    'dated gateway probe + preview attribution check before any ' +
    'state above NOT_CONNECTED',
};

/** Honest read outcome while NOT_CONNECTED: NO_DATA, never a
 *  fabricated place/coordinate. */
export function openStreetMapReadState(
  seam: OpenStreetMapSeam = OPENSTREETMAP_SEAM,
): 'NO_DATA' {
  void seam;
  return 'NO_DATA';
}

/** Execution is disabled by design; geocoding is observation. */
export function canExecuteOpenStreetMapSeam(
  seam: OpenStreetMapSeam = OPENSTREETMAP_SEAM,
): false {
  void seam;
  return false;
}

export function openStreetMapProblems(
  seam: OpenStreetMapSeam = OPENSTREETMAP_SEAM,
): string[] {
  const p: string[] = [];
  if (seam.state !== 'NOT_CONNECTED') p.push('osm state promoted without a dated probe');
  if (seam.healthState !== 'UNMEASURED') p.push('osm health claimed without measurement');
  if (seam.verificationState !== 'UNVERIFIED') p.push('osm verification claimed without a probe');
  if (seam.execution !== 'DISABLED') p.push('osm execution must stay DISABLED');
  if (!seam.attribution.includes('OpenStreetMap')) p.push('osm attribution missing');
  if (!seam.freeLimit.includes('1 request/second')) p.push('osm 1 req/s ceiling not stated');
  if (seam.fallback[seam.fallback.length - 1] !== 'NO_DATA') p.push('osm fallback must end in NO_DATA');
  return p;
}
