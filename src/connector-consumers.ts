/* REPLAY 2027-01-01 onto c27e294: Snapshot at 4bac5fd; regenerate at current head before citing; bots NONE until owner Tool Router grant. */
/* Universal Connector consumers (Bot28 retry, Dec 30, 2026).
 *
 * Who consumes each Universal Connector profile, and how. Repo-first
 * truth at integrate head 4bac5fd: the registry's only real src/
 * importer today is platform-inventory-completeness (counts only);
 * the 14 seed profiles themselves are unrendered (an-consumers-audit
 * lane I owed). This module is the consumer map the integrator wires
 * from — it connects nothing, fetches nothing, renders nothing.
 *
 * Tool Router law: connector access is NOT a bot tool. Every row
 * carries routerGrant: null and DISABLED_OWNER_GATED — no bot (STAR,
 * Tribe, Angel, worker) reaches a connector through the Tool Router
 * until the owner confirms grants (tool-router-grants, owner tap
 * only). Bright profiles are read/display surfaces for the owner,
 * not bot capabilities. Faded rows are fully inert (no paper, no
 * alerts, no bots, no analysis); tap explains what turns them on.
 * Trap rows exist only as warnings. Execution DISABLED. */
import {
  CONNECTOR_PROFILES, isBright,
  type ConnectorStatus, type UniversalConnectorProfile,
} from './universal-connector-registry';

export const CONNECTOR_CONSUMERS_CAN_EXECUTE = false;
export function connectorConsumersCanExecute(): false { return false; }

/** Tool Router state for every connector consumer: grants are
 *  disabled and owner-gated; this module never grants. */
export const CONNECTOR_ROUTER_STATE = 'DISABLED_OWNER_GATED' as const;

export type ConnectorConsumerMode =
  | 'BRIGHT_READ'        // CONNECTED_MEASURED: owner read/display only
  | 'FADED_INERT'        // waiting/catalog: inert, tap explains gate
  | 'LINK_OUT'           // official site only
  | 'MANUAL_IMPORT'      // owner supplies the data
  | 'TRAP_WARNING_ONLY'; // DO_NOT_GET / DEAD_ENDING: warning, no path

export interface ConnectorConsumer {
  profileId: string;
  status: ConnectorStatus;
  mode: ConnectorConsumerMode;
  /** Owner-facing surface that consumes (or will consume) it. */
  surface: string;
  /** Existing src/ module that is the intended consumer seam. */
  intendedModule: string;
  /** Real consumer today; counts-only inventory until wired. */
  currentConsumer: 'src/platform-inventory-completeness.ts (counts only)';
  /** What the integrator still owes; '' when bright and surfaced. */
  owed: string;
  /** Tool Router grant: always null here. Owner tap only, elsewhere. */
  routerGrant: null;
  routerState: typeof CONNECTOR_ROUTER_STATE;
  botAccess: 'NONE_UNTIL_OWNER_GRANT';
  canExecute: false;
}

const modeFor = (p: UniversalConnectorProfile): ConnectorConsumerMode => {
  if (p.status === 'DO_NOT_GET' || p.status === 'DEAD_ENDING') return 'TRAP_WARNING_ONLY';
  if (isBright(p.status)) return 'BRIGHT_READ';
  if (p.status === 'LINK_OUT_ONLY') return 'LINK_OUT';
  if (p.status === 'MANUAL_IMPORT_ONLY') return 'MANUAL_IMPORT';
  return 'FADED_INERT';
};

/* Intended consumer seam per seed profile. Every module named
 * exists in src/ today (pinned by the test); naming a seam is not
 * a claim it imports the registry yet. */
const SEAMS: Record<string, { surface: string; intendedModule: string; owed: string }> = {
  'github-api': { surface: 'Repo / CI status (exact-head verdict)',
    intendedModule: 'src/gateway-action-census.ts',
    owed: 'render profile beside gateway census; bright read only, never stale green' },
  'github-repo-discovery': { surface: 'Discovery / catalog (repo = code, not live API)',
    intendedModule: 'src/platform-inventory-completeness.ts',
    owed: 'catalog row with GITHUB_REPO_RULE label; never bright as live data' },
  'open-meteo': { surface: 'Weather / World Zoom keyless leg',
    intendedModule: 'src/live-feeds-keyless.ts',
    owed: 'surface noncommercial licence label with the data' },
  'ethereum-public-rpc': { surface: 'Chain heads, watch-only (no signing/broadcast)',
    intendedModule: 'src/rpc-api-catalog.ts',
    owed: 'render read-only heads from profile; failure is NO_DATA, never fabricated' },
  'kraken-ws': { surface: 'DEX/CEX ticker socket (tap-connect)',
    intendedModule: 'src/live-connections.ts',
    owed: 'bright only after owner tap + first timestamped message in-session' },
  'digitraffic-ais-mqtt': { surface: 'Ships, Finland/Baltic only (NO_DATA elsewhere)',
    intendedModule: 'src/hookups-full.ts',
    owed: 'coverage limit named on every surface; subscribe-only, no publish' },
  'windy-webcams': { surface: 'Cameras: dated stills with link-back, never live video',
    intendedModule: 'src/cameras-pics-livefeeds.ts',
    owed: 'dated recheck on this surface; keyed leg faded until then (stored != connected)' },
  'newsapi-org': { surface: 'News catalog warning (dev-only terms)',
    intendedModule: 'src/global-news-dexdb.ts',
    owed: 'warning row only; no key ever queued, stored, or placed' },
  'aisstream': { surface: 'Maritime catalog warning (ends 2026-12-31)',
    intendedModule: 'src/hookups-full.ts',
    owed: 'warning row only; Digitraffic AIS is the ship leg, elsewhere NO_DATA' },
  'spotify-oauth': { surface: 'Music account surface (official link-out today)',
    intendedModule: 'src/hookups-full.ts',
    owed: 'owner authorize tap turns on API leg; until then link-out, inert' },
  'paid-market-data': { surface: 'Finance catalog (paid class, not bought)',
    intendedModule: 'src/coin-market-data.ts',
    owed: 'owner ruling naming provider + ceiling before any spend/card/key' },
  'bluetooth-ble': { surface: 'Wireless device chooser (selection != connection)',
    intendedModule: 'src/wireless-connectors.ts',
    owed: 'owner tap + measured read on owner device before any bright claim' },
  'nyc-open-data': { surface: 'Government datasets (vintage labelled)',
    intendedModule: 'src/platform-inventory-completeness.ts',
    owed: 'wire keyless + dated probe + licence record before bright' },
  'manual-csv-import': { surface: 'Owner file / CSV import (provenance = owner)',
    intendedModule: 'src/platform-inventory-completeness.ts',
    owed: 'import surface; freshness is the import date, parse defensively, never execute' },
};

export const CONNECTOR_CONSUMERS: ConnectorConsumer[] = CONNECTOR_PROFILES.map((p) => {
  const seam = SEAMS[p.id];
  if (!seam) throw new Error(`connector-consumers: no consumer seam for profile ${p.id}`);
  return {
    profileId: p.id,
    status: p.status,
    mode: modeFor(p),
    surface: seam.surface,
    intendedModule: seam.intendedModule,
    currentConsumer: 'src/platform-inventory-completeness.ts (counts only)',
    owed: seam.owed,
    routerGrant: null,
    routerState: CONNECTOR_ROUTER_STATE,
    botAccess: 'NONE_UNTIL_OWNER_GRANT',
    canExecute: false,
  };
});

/** Bot access decision: denied for every profile, bright or not.
 *  A connector becomes a bot tool only through an owner-confirmed
 *  Tool Router grant, which this module cannot create. Unknown ids
 *  are denied without revealing anything about other profiles. */
export function connectorBotAccess(profileId: string): {
  allowed: false; reason: string;
} {
  const row = CONNECTOR_CONSUMERS.find((r) => r.profileId === profileId);
  if (!row) return { allowed: false, reason: 'DENIED: unknown connector profile.' };
  if (row.mode === 'TRAP_WARNING_ONLY')
    return { allowed: false, reason: `DENIED: ${profileId} is a trap entry (warning only, no data path).` };
  return {
    allowed: false,
    reason: `DENIED: Tool Router grants DISABLED_OWNER_GATED; ${profileId} is an owner ${row.mode} surface, not a bot tool, until the owner confirms a grant.`,
  };
}

export function connectorConsumerCounts() {
  const by = (m: ConnectorConsumerMode) =>
    CONNECTOR_CONSUMERS.filter((r) => r.mode === m).length;
  return {
    total: CONNECTOR_CONSUMERS.length,
    brightRead: by('BRIGHT_READ'),
    fadedInert: by('FADED_INERT'),
    linkOut: by('LINK_OUT'),
    manualImport: by('MANUAL_IMPORT'),
    trapWarningOnly: by('TRAP_WARNING_ONLY'),
    routerGrants: CONNECTOR_CONSUMERS.filter((r) => r.routerGrant !== null).length,
  };
}

export function connectorConsumerProblems(): string[] {
  const out: string[] = [];
  const profileIds = CONNECTOR_PROFILES.map((p) => p.id);
  const rowIds = CONNECTOR_CONSUMERS.map((r) => r.profileId);
  if (JSON.stringify(rowIds) !== JSON.stringify(profileIds))
    out.push('one consumer row per registry profile, same order');
  if (new Set(rowIds).size !== rowIds.length) out.push('consumer profile ids unique');
  for (const r of CONNECTOR_CONSUMERS) {
    const p = CONNECTOR_PROFILES.find((x) => x.id === r.profileId);
    if (!p) { out.push(`${r.profileId}: no registry profile`); continue; }
    if (r.status !== p.status) out.push(`${r.profileId}: status drift vs registry`);
    if (r.mode !== modeFor(p)) out.push(`${r.profileId}: mode does not follow status`);
    if (r.mode === 'BRIGHT_READ' && !isBright(p.status))
      out.push(`${r.profileId}: bright consumer without CONNECTED_MEASURED`);
    if ((p.status === 'DO_NOT_GET' || p.status === 'DEAD_ENDING') && r.mode !== 'TRAP_WARNING_ONLY')
      out.push(`${r.profileId}: trap profile must be warning-only`);
    if (!r.surface || !r.intendedModule.startsWith('src/'))
      out.push(`${r.profileId}: surface + src/ intended module required`);
    if (!r.owed) out.push(`${r.profileId}: wiring owed must be named`);
    if (r.routerGrant !== null) out.push(`${r.profileId}: router grant must stay null (owner-gated)`);
    if (r.routerState !== 'DISABLED_OWNER_GATED')
      out.push(`${r.profileId}: router state must stay DISABLED_OWNER_GATED`);
    if (r.botAccess !== 'NONE_UNTIL_OWNER_GRANT')
      out.push(`${r.profileId}: bot access must stay NONE_UNTIL_OWNER_GRANT`);
    if (r.canExecute !== false) out.push(`${r.profileId}: canExecute must stay false`);
    if (connectorBotAccess(r.profileId).allowed !== false)
      out.push(`${r.profileId}: bot access decision must deny`);
  }
  const c = connectorConsumerCounts();
  if (c.brightRead + c.fadedInert + c.linkOut + c.manualImport + c.trapWarningOnly !== c.total)
    out.push('mode counts do not sum to total');
  if (c.routerGrants !== 0) out.push('router grants must be 0');
  if (connectorConsumersCanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}
