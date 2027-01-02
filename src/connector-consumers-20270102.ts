/* MTI6 Lane H 2027-01-02: Universal Connector consumers + lawful
 * torrent/Tor source classes. DERIVED BY IMPORT ONLY from cycle8
 * base (read-only): universal-connector-registry (auth A-G,
 * fallback), connector-consumers (seed-14 consumer map),
 * lawful-torrent-onion-catalog-20261231 (torrent 11 + onion 8).
 * No duplicate registry, no new provider names, nothing fetched,
 * downloaded, connected, or signed up.
 *
 * GRANT GATE (honest): connector access is NOT a bot tool. Every
 * row: routerGrant null, DISABLED_OWNER_GATED,
 * NONE_UNTIL_OWNER_GRANT. No bot (STAR/Tribe/Angel/worker) reaches
 * any connector until the owner confirms a Tool Router grant
 * naming profile + actor + scope + access kinds (tool-router-
 * grants: owner tap only, session-only, reload = availability 0).
 * This module cannot create, imply, or pre-approve a grant.
 * Bright = owner read/display surface only. Faded = fully inert
 * (no paper/alerts/bots/analysis); tap explains the gate. Trap =
 * warning only. Execution DISABLED.
 *
 * TORRENT/TOR LAW: metadata/catalog only. Lawful torrent rows are
 * name + licence + official clearnet source URL; bots never
 * download, seed, execute, or fetch magnet/.torrent files, and
 * seed/peer counts stay UNKNOWN (never invented). Tor/onion rows
 * are name/purpose from clearnet official pages, NEVER_FETCH: no
 * onion address listed, resolved, probed, or fetched; owner uses
 * Tor Browser himself from the operator's own clearnet page.
 * Pirate/private trackers, darknet markets/forums, contraband:
 * REFUSED classes below, zero rows, no path. Denominators stay
 * separate: seed-14 consumers, torrent 11, onion 8 are never
 * summed into a provider total (mapRows counts rows in THIS map
 * only). Fallback chains end NO_DATA. */
import {
  AUTH_CLASSES, CONNECTOR_PROFILES, isBright,
  type AuthClass,
} from './universal-connector-registry.ts';
import {
  CONNECTOR_CONSUMERS, CONNECTOR_ROUTER_STATE,
  type ConnectorConsumerMode,
} from './connector-consumers.ts';
import {
  LAWFUL_ONION_CATALOG, LAWFUL_TORRENT_CATALOG, ONION_LAW,
  TORRENT_LAW, lawfulTorrentOnionCounts,
} from './lawful-torrent-onion-catalog-20261231.ts';

export const CONNECTOR_CONSUMERS_20270102_EXECUTION = 'DISABLED' as const;
export function connectorConsumers20270102CanExecute(): false { return false; }
export { CONNECTOR_ROUTER_STATE, ONION_LAW, TORRENT_LAW };

/** Source classes a consumer row may belong to. Torrent/Tor are
 *  catalog-metadata classes, never data/download classes. */
export const CONNECTOR_SOURCE_CLASSES = [
  'PUBLIC_API_FEED', 'STREAMING_SOCKET', 'FILE_DATASET',
  'REPOSITORY_CODE', 'DEVICE_LOCAL', 'MANUAL_IMPORT',
  'LAWFUL_TORRENT_METADATA', 'TOR_ONION_CATALOG_ONLY',
] as const;
export type ConnectorSourceClass = typeof CONNECTOR_SOURCE_CLASSES[number];

/** Refused outright: no rows, no consumer, no fallback into them. */
export const CONNECTOR_REFUSED_SOURCE_CLASSES = [
  { id: 'PIRATE_TRACKER', reason: 'Infringing tracker/index sites: never catalogued, linked, or fetched.' },
  { id: 'PRIVATE_TRACKER', reason: 'Invite/account torrent communities: no joining, no credentials, no metadata scrape.' },
  { id: 'MAGNET_OR_TORRENT_DOWNLOAD', reason: 'Bots never fetch magnet links or .torrent files, download, seed, or execute content.' },
  { id: 'ONION_FETCH', reason: 'NEVER_FETCH: no onion address listed, resolved, probed, or fetched by MTI6.' },
  { id: 'DARKNET_MARKET_FORUM', reason: 'No darknet markets, forums, or contraband sources, catalogued or otherwise.' },
  { id: 'SCRAPE_PAST_GATE', reason: 'Never scrape past login, paywall, or captcha to fake a connector.' },
] as const;

export type ConnectorConsumer20270102Mode =
  | ConnectorConsumerMode
  | 'TORRENT_METADATA_ONLY'  // licence + official source; owner decides/downloads himself
  | 'ONION_NEVER_FETCH';     // name/purpose only; owner in Tor Browser himself

export interface ConnectorConsumer20270102 {
  id: string;
  name: string;
  sourceClass: ConnectorSourceClass;
  /** Seed rows carry registry auth A-G; catalog rows are not an
   *  auth class and are never forced into A-G. */
  authClass: AuthClass | 'NONE_CATALOG_ONLY';
  mode: ConnectorConsumer20270102Mode;
  surface: string;
  intendedModule: string;
  gateNote: string;
  /** Distinct-provider fallback chain, always ending NO_DATA. */
  fallbacks: string[];
  routerGrant: null;
  routerState: typeof CONNECTOR_ROUTER_STATE;
  botAccess: 'NONE_UNTIL_OWNER_GRANT';
  canExecute: false;
}

const endNoData = (fb: string[]): string[] =>
  fb.length && fb[fb.length - 1] === 'NO_DATA' ? [...fb] : [...fb, 'NO_DATA'];

const seedRows: ConnectorConsumer20270102[] = CONNECTOR_CONSUMERS.map((c) => {
  const p = CONNECTOR_PROFILES.find((x) => x.id === c.profileId);
  if (!p) throw new Error(`connector-consumers-20270102: no profile ${c.profileId}`);
  return {
    id: p.id, name: p.provider,
    sourceClass: p.family as ConnectorSourceClass,
    authClass: p.authClass, mode: c.mode,
    surface: c.surface, intendedModule: c.intendedModule,
    gateNote: p.gateNote, fallbacks: endNoData(p.fallbacks),
    routerGrant: null, routerState: CONNECTOR_ROUTER_STATE,
    botAccess: 'NONE_UNTIL_OWNER_GRANT', canExecute: false,
  };
});

const torrentRows: ConnectorConsumer20270102[] = LAWFUL_TORRENT_CATALOG.map((r) => ({
  id: r.id, name: r.name, sourceClass: 'LAWFUL_TORRENT_METADATA',
  authClass: 'NONE_CATALOG_ONLY', mode: 'TORRENT_METADATA_ONLY',
  surface: 'Lawful torrent catalog: licence + official source, checksum warning',
  intendedModule: 'src/lawful-torrent-onion-catalog-20261231.ts',
  gateNote: `Catalog metadata only (${r.category}, licence: ${r.licence}). ` +
    'Bots never download/seed/execute; owner decides and verifies ' +
    `checksum/signature from the official source. ${r.note}`,
  fallbacks: endNoData(r.fallbacks),
  routerGrant: null, routerState: CONNECTOR_ROUTER_STATE,
  botAccess: 'NONE_UNTIL_OWNER_GRANT', canExecute: false,
}));

const onionRows: ConnectorConsumer20270102[] = LAWFUL_ONION_CATALOG.map((r) => ({
  id: r.id, name: r.name, sourceClass: 'TOR_ONION_CATALOG_ONLY',
  authClass: 'NONE_CATALOG_ONLY', mode: 'ONION_NEVER_FETCH',
  surface: 'Tor/onion catalog: name + purpose from clearnet official page',
  intendedModule: 'src/lawful-torrent-onion-catalog-20261231.ts',
  gateNote: `NEVER_FETCH (${r.category}: ${r.purpose}). No onion address ` +
    'listed; owner takes any address only from the operator own ' +
    `clearnet page and uses Tor Browser himself. ${r.note}`,
  fallbacks: endNoData(r.fallbacks),
  routerGrant: null, routerState: CONNECTOR_ROUTER_STATE,
  botAccess: 'NONE_UNTIL_OWNER_GRANT', canExecute: false,
}));

export const CONNECTOR_CONSUMER_MAP_20270102: ConnectorConsumer20270102[] =
  [...seedRows, ...torrentRows, ...onionRows];

/** What an owner grant must name before ANY bot access exists.
 *  Naming these fields grants nothing; only the owner's Tool
 *  Router confirmation tap does (tool-router-grants). */
export const CONNECTOR_GRANT_REQUIREMENTS = [
  'owner confirmation tap (grantedBy owner; never automatic, never on mount)',
  'named connector profile id from this map (trap/refused rows can never be granted)',
  'named actor (STAR/Tribe/Angel/worker) and scope; Angel stays RQ5-gated',
  'named access kinds, read-only unless a separate write ruling names the write',
  'session-only persistence understood: reload returns availability to 0',
  'revoke path named (owner revoke returns availability to 0)',
] as const;

/** Bot access decision: denied for every row and actor today.
 *  Unknown ids denied without revealing other rows. A future
 *  owner grant lives in the Tool Router, never in this map. */
export function connectorConsumerBotAccess20270102(
  id: string, actor = 'bot',
): { allowed: false; reason: string } {
  const row = CONNECTOR_CONSUMER_MAP_20270102.find((r) => r.id === id);
  if (!row) return { allowed: false, reason: 'DENIED: unknown connector consumer.' };
  if (row.mode === 'TRAP_WARNING_ONLY')
    return { allowed: false, reason: `DENIED: ${id} is a trap entry (warning only, no data path, never grantable).` };
  if (row.mode === 'ONION_NEVER_FETCH')
    return { allowed: false, reason: `DENIED: ${id} is NEVER_FETCH catalog only; no grant can make a bot fetch an onion service.` };
  if (row.mode === 'TORRENT_METADATA_ONLY')
    return { allowed: false, reason: `DENIED: ${id} is lawful-torrent metadata only; bots never download/seed/execute, grant or not.` };
  return {
    allowed: false,
    reason: `DENIED: Tool Router grants DISABLED_OWNER_GATED; ${id} is an owner ${row.mode} surface, not a ${actor} tool, until the owner confirms a grant naming profile, actor, scope, and access kinds.`,
  };
}

export function connectorConsumerMap20270102Counts() {
  const rows = CONNECTOR_CONSUMER_MAP_20270102;
  const by = (k: (r: ConnectorConsumer20270102) => string) =>
    rows.reduce<Record<string, number>>((m, r) => { m[k(r)] = (m[k(r)] ?? 0) + 1; return m; }, {});
  const cat = lawfulTorrentOnionCounts();
  return {
    /** Rows in THIS map only; denominators below stay separate. */
    mapRows: rows.length,
    seedConsumers: seedRows.length,
    lawfulTorrentMetadata: torrentRows.length,
    torOnionCatalogOnly: onionRows.length,
    brightRead: rows.filter((r) => r.mode === 'BRIGHT_READ').length,
    fadedInert: rows.filter((r) => r.mode === 'FADED_INERT').length,
    linkOut: rows.filter((r) => r.mode === 'LINK_OUT').length,
    manualImport: rows.filter((r) => r.mode === 'MANUAL_IMPORT').length,
    trapWarningOnly: rows.filter((r) => r.mode === 'TRAP_WARNING_ONLY').length,
    bySourceClass: by((r) => r.sourceClass),
    byAuthClass: by((r) => r.authClass),
    authClassesDefined: AUTH_CLASSES.length,
    refusedSourceClasses: CONNECTOR_REFUSED_SOURCE_CLASSES.length,
    refusedRows: 0,
    routerGrants: rows.filter((r) => r.routerGrant !== null).length,
    botAccessAllowed: rows.filter(
      (r) => connectorConsumerBotAccess20270102(r.id).allowed).length,
    seedCountsKnown: cat.seedCountsKnown,
    onionAddressesListed: cat.onionAddressesListed,
    onionFetched: cat.onionFetched,
    connected: cat.connected, live: cat.live,
    execution: CONNECTOR_CONSUMERS_20270102_EXECUTION,
  };
}

const ONION_ADDRESS_RE = /\b[a-z2-7]{16,56}\.onion\b/i;
const BANNED = ['magnet:', 'thepiratebay', '1337x', 'rarbg'];

export function connectorConsumerMap20270102Problems(): string[] {
  const out: string[] = [];
  const rows = CONNECTOR_CONSUMER_MAP_20270102;
  if (AUTH_CLASSES.map((a) => a.id).join('') !== 'ABCDEFG')
    out.push('auth classes A-G exact');
  if (seedRows.length !== CONNECTOR_PROFILES.length)
    out.push('one seed consumer row per registry profile');
  if (new Set(rows.map((r) => r.id)).size !== rows.length)
    out.push('consumer ids unique across seed/torrent/onion');
  for (const r of rows) {
    if (!CONNECTOR_SOURCE_CLASSES.includes(r.sourceClass))
      out.push(`${r.id}: unknown source class ${r.sourceClass}`);
    if (r.authClass !== 'NONE_CATALOG_ONLY' && !'ABCDEFG'.includes(r.authClass))
      out.push(`${r.id}: auth class outside A-G`);
    if (r.mode === 'BRIGHT_READ') {
      const p = CONNECTOR_PROFILES.find((x) => x.id === r.id);
      if (!p || !isBright(p.status)) out.push(`${r.id}: bright without CONNECTED_MEASURED`);
    }
    if ((r.sourceClass === 'LAWFUL_TORRENT_METADATA' || r.sourceClass === 'TOR_ONION_CATALOG_ONLY')
      && r.authClass !== 'NONE_CATALOG_ONLY')
      out.push(`${r.id}: catalog row forced into an auth class`);
    if (r.sourceClass === 'TOR_ONION_CATALOG_ONLY' && r.mode !== 'ONION_NEVER_FETCH')
      out.push(`${r.id}: onion row must be ONION_NEVER_FETCH`);
    if (r.sourceClass === 'LAWFUL_TORRENT_METADATA' && r.mode !== 'TORRENT_METADATA_ONLY')
      out.push(`${r.id}: torrent row must be TORRENT_METADATA_ONLY`);
    if (!r.surface || !r.intendedModule.startsWith('src/') || !r.gateNote)
      out.push(`${r.id}: surface + src/ module + gate note required`);
    if (r.fallbacks[r.fallbacks.length - 1] !== 'NO_DATA')
      out.push(`${r.id}: fallback chain must end NO_DATA`);
    if (r.routerGrant !== null) out.push(`${r.id}: router grant must stay null (owner-gated)`);
    if (r.routerState !== 'DISABLED_OWNER_GATED')
      out.push(`${r.id}: router state must stay DISABLED_OWNER_GATED`);
    if (r.botAccess !== 'NONE_UNTIL_OWNER_GRANT')
      out.push(`${r.id}: bot access must stay NONE_UNTIL_OWNER_GRANT`);
    if (r.canExecute !== false) out.push(`${r.id}: canExecute must stay false`);
    if (connectorConsumerBotAccess20270102(r.id).allowed !== false)
      out.push(`${r.id}: bot access decision must deny`);
    const blob = JSON.stringify(r).toLowerCase();
    if (ONION_ADDRESS_RE.test(blob)) out.push(`${r.id}: lists an onion address`);
    for (const b of BANNED) if (blob.includes(b)) out.push(`${r.id}: banned term ${b}`);
  }
  const c = connectorConsumerMap20270102Counts();
  if (c.seedConsumers + c.lawfulTorrentMetadata + c.torOnionCatalogOnly !== c.mapRows)
    out.push('map rows != seed + torrent + onion (separate denominators)');
  if (c.routerGrants !== 0 || c.botAccessAllowed !== 0)
    out.push('router grants and allowed bot access must be 0');
  if (c.seedCountsKnown !== 0 || c.onionAddressesListed !== 0 || c.onionFetched !== 0)
    out.push('swarm counts UNKNOWN, onion addresses 0, onion fetched 0');
  if (!TORRENT_LAW.toLowerCase().includes('no pirated'))
    out.push('torrent law missing piracy ban');
  if (!ONION_LAW.includes('NEVER_FETCH')) out.push('onion law missing NEVER_FETCH');
  if (connectorConsumers20270102CanExecute() !== false)
    out.push('execution must stay DISABLED');
  return out;
}
