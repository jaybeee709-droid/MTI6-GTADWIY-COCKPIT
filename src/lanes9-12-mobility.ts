/* Lane 12 (Dec 27): Mobility Database per-feed licence/access
 * triage. Registry row exists (discovery-stac-registry, COMPLEMENT
 * to Transitland Atlas, NOT_CONNECTED); MTA GTFS-RT + Transitland
 * legs already exist elsewhere — this lane adds NO duplicate feed
 * consumer, only the triage that decides, per feed, whether MTI6
 * may use it keyless, needs the agency's own key, or must hold for
 * licence review. Catalog metadata is CC0; feed contents stay under
 * each provider's terms — a catalog row is never a licence.
 * Pure CSV parse + triage + API plan; nothing fetches/downloads. */

export const MOBILITY_CATALOG_CSV = 'https://files.mobilitydatabase.org/feeds_v2.csv';
export const MOBILITY_API_ROOT = 'https://api.mobilitydatabase.org/v1';
export const MOBILITY_CATALOGS_REPO = 'https://github.com/MobilityData/mobility-database-catalogs';
/** Env NAME only — value lives in Netlify/vault, never in code/chat. */
export const MOBILITY_TOKEN_ENV = 'MTI6_MOBILITY_DATABASE_REFRESH_TOKEN';
export const MOBILITY_MAX_ROWS = 20000; // catalog-scale cap, not feed bulk

export type MobilityDataType = 'gtfs' | 'gtfs_rt' | 'gbfs' | 'unknown';
export type MobilityVerdict =
  | 'READY_KEYLESS'            // active, official-or-known, no auth, licence URL present
  | 'NEEDS_AGENCY_KEY'         // authentication_type 1/2: producer issues credential
  | 'NEEDS_LICENCE_REVIEW'     // no licence URL: hold, never download on CC0 metadata alone
  | 'INACTIVE_OR_DEPRECATED'   // status not active (or redirect to replacement)
  | 'NO_PRODUCER_URL'          // nothing to consume
  | 'DUPLICATE';               // same id, or same type+producer_url as an earlier row
export interface MobilityFeed {
  id: string; dataType: MobilityDataType; provider: string; name: string;
  country: string; subdivision: string; municipality: string;
  status: string; isOfficial: boolean | null;
  producerUrl: string; licenceUrl: string;
  authType: number | null; authInfoUrl: string; apiKeyParam: string;
  entityTypes: string[]; staticReference: string; redirectId: string;
  verdict: MobilityVerdict; reason: string;
  relation: 'COMPLEMENT'; truth: string;
}

/** Minimal RFC4180 CSV parser (quoted commas/quotes/newlines). */
export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = []; let row: string[] = []; let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((x) => x !== '')) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x !== '')) rows.push(row);
  if (!rows.length) return [];
  const head = rows[0].map((h) => h.trim());
  return rows.slice(1, MOBILITY_MAX_ROWS + 1).map((r) =>
    Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()])));
}

const pick = (r: Record<string, string>, keys: string[]): string => {
  for (const k of keys) if (r[k]) return r[k];
  return '';
};
export function triageMobilityCsv(csv: string): MobilityFeed[] {
  const seenId = new Set<string>(); const seenFeed = new Set<string>();
  return parseCsv(csv).map((r) => {
    const id = pick(r, ['id', 'feed_id']);
    const rawType = pick(r, ['data_type', 'dataType']).toLowerCase();
    const dataType: MobilityDataType =
      rawType === 'gtfs' || rawType === 'gtfs_rt' || rawType === 'gbfs' ? rawType : 'unknown';
    const producerUrl = pick(r, ['urls.direct_download', 'producer_url', 'urls.latest', 'url']);
    const licenceUrl = pick(r, ['urls.license', 'license_url', 'licence_url']);
    const authRaw = pick(r, ['urls.authentication_type', 'authentication_type']);
    const authType = authRaw === '' ? null : Number(authRaw);
    const status = (pick(r, ['status']) || 'unknown').toLowerCase();
    const redirectId = pick(r, ['redirect.id', 'redirect_id']);
    const feedKey = `${dataType}:${producerUrl}`;
    let verdict: MobilityVerdict; let reason: string;
    if (!id || seenId.has(id) || (producerUrl && seenFeed.has(feedKey))) {
      verdict = 'DUPLICATE'; reason = 'same id or same type+producer_url as an earlier row — complements, never duplicates';
    } else if (status !== 'active' || redirectId) {
      verdict = 'INACTIVE_OR_DEPRECATED';
      reason = redirectId ? `superseded, use replacement feed ${redirectId}` : `status=${status}`;
    } else if (!producerUrl.startsWith('https://')) {
      verdict = 'NO_PRODUCER_URL'; reason = 'no https producer URL in catalog row';
    } else if (authType !== null && authType !== 0) {
      verdict = 'NEEDS_AGENCY_KEY';
      reason = `authentication_type=${authType}: credential issued by the feed producer, not MobilityData — Daniel tap + agency signup, key to vault/Netlify only`;
    } else if (!licenceUrl) {
      verdict = 'NEEDS_LICENCE_REVIEW';
      reason = 'no licence_url: catalog CC0 covers metadata only, feed terms unread — hold before any download';
    } else {
      verdict = 'READY_KEYLESS';
      reason = 'active, https producer URL, no auth, licence URL present (read it before first download)';
    }
    if (id) seenId.add(id);
    if (producerUrl) seenFeed.add(feedKey);
    const officialRaw = pick(r, ['is_official']).toLowerCase();
    return {
      id, dataType,
      provider: pick(r, ['provider']), name: pick(r, ['name']),
      country: pick(r, ['location.country_code', 'country_code']),
      subdivision: pick(r, ['location.subdivision_name', 'subdivision_name']),
      municipality: pick(r, ['location.municipality', 'municipality']),
      status, isOfficial: officialRaw === 'true' ? true : officialRaw === 'false' ? false : null,
      producerUrl, licenceUrl, authType,
      authInfoUrl: pick(r, ['urls.authentication_info_url', 'authentication_info_url']),
      apiKeyParam: pick(r, ['urls.api_key_parameter_name', 'api_key_parameter_name']),
      entityTypes: pick(r, ['entity_type', 'entity_types']).split(/[|;,]/).map((x) => x.trim()).filter(Boolean),
      staticReference: pick(r, ['static_reference']),
      redirectId, verdict, reason, relation: 'COMPLEMENT' as const,
      truth: dataType === 'gtfs_rt'
        ? 'GTFS-RT catalog row only; realtime needs its static_reference schedule feed, trip updates are PREDICTED never live positions unless vp entity'
        : dataType === 'gbfs' ? 'GBFS catalog row only; availability is producer-reported, check licence per feed'
        : 'GTFS schedule catalog row only; schedules are not live vehicles',
    };
  });
}
export function mobilityCounts(feeds: MobilityFeed[]) {
  const byVerdict: Record<string, number> = {}; const byType: Record<string, number> = {};
  for (const f of feeds) {
    byVerdict[f.verdict] = (byVerdict[f.verdict] ?? 0) + 1;
    byType[f.dataType] = (byType[f.dataType] ?? 0) + 1;
  }
  return { total: feeds.length, byVerdict, byType,
    ready: feeds.filter((f) => f.verdict === 'READY_KEYLESS').length };
}
/** Hosted API plan (free account). Catalog CSV is keyless and is
 * the default; API adds datasets/validation history only. */
export function mobilityApiPlan(kind: 'gtfs' | 'gtfs_rt' | 'gbfs',
  filters: { country?: string; municipality?: string; provider?: string } = {}) {
  const q = new URLSearchParams({ limit: '100', offset: '0' });
  if (filters.country) q.set('country_code', filters.country);
  if (filters.municipality) q.set('municipality', filters.municipality);
  if (filters.provider) q.set('provider', filters.provider);
  return { url: `${MOBILITY_API_ROOT}/${kind}_feeds?${q}`,
    method: 'GET' as const,
    auth: `Bearer access token (1h) minted from refresh token in ${MOBILITY_TOKEN_ENV}; free account, Daniel tap to create`,
    state: 'PLAN_ONLY_NOT_CONNECTED' as const,
    truth: 'Catalog discovery only; per-feed licence/access triage still applies before any feed download' };
}
export const MOBILITY_CAN_EXECUTE = false as const;
