/* Inventory fill batch 4 (2026-12-31): Dec 31 landings
 * (66ea6d5) folded into inventory truth. Every count DERIVES
 * by import from its owning registry; tick/renderer/security
 * rows record the Dec 31 code landings with live proof still
 * owed named thin. Denominators never summed across lists
 * (profiles 376 of 999 seed, sweep 128 new, probes 140/140
 * are different denominators). Unmeasured = UNKNOWN (null),
 * never zero-for-absence. Fallback ends NO_DATA.
 * Execution DISABLED. No overlap with batch1-3 ids:
 * validator imports all three id sets and refuses overlap. */
import { INVENTORY_FILL_ROWS } from './inventory-fill-batch1';
import { INVENTORY_FILL2_ROWS } from './inventory-fill-batch2';
import { INVENTORY_FILL_BATCH3_ROWS } from './inventory-fill-batch3';
import { connectorProfilesBatch3Counts } from './connector-profiles-batch3';
import { providerSweep20261231Counts, PROVIDER_SWEEP_20261231 } from './provider-sweep-20261231';
import { fallbackFeeds20261231Counts, FALLBACK_FEEDS_20261231 } from './fallback-feeds-20261231';
import { GATEWAY_PROBE_BATCH1_COUNTS } from './gateway-probe-definitions-batch1';
import { townBronxCounts } from './town-end-to-end-bronx';
import { KEYS_WALLETS_TOGETHER_COUNTS, KEYS_WALLETS_TOGETHER_QUEUE } from './api-keys-wallets-together-queue';
import { verticalCensus } from './vertical-world-layers';
import { transportCounts } from './transport-live-layers';

export const INVENTORY_FILL_BATCH4_EXECUTION = 'DISABLED' as const;
export function inventoryFillBatch4CanExecute(): false { return false; }
export type InventoryFillBatch4State = 'FILLED' | 'THIN' | 'UNKNOWN';
export interface InventoryFillBatch4Row {
  id: string; label: string; source: string;
  beforeCount: number | null; afterCount: number | null;
  denominator: string; // never summed across rows
  state: InventoryFillBatch4State;
  items: string[]; stillThin: string[]; huntOwed: string;
  lawfulSources: string; fallback: string;
}
const FALLBACK = 'primary -> fallback -> cached-labelled -> NO_DATA';
const LAWFUL = 'Official provider docs/terms first; free-first keyless-first; dated probe before any bright state; 429/402 hard stop; no scraping past terms.';
function row(id: string, label: string, source: string,
  beforeCount: number | null, afterCount: number | null,
  denominator: string, items: string[], stillThin: string[],
  huntOwed: string): InventoryFillBatch4Row {
  return { id, label, source, beforeCount, afterCount, denominator,
    state: afterCount === null ? 'UNKNOWN' : stillThin.length ? 'THIN' : 'FILLED',
    items, stillThin, huntOwed, lawfulSources: LAWFUL, fallback: FALLBACK };
}
const prof = connectorProfilesBatch3Counts();
const sweep = providerSweep20261231Counts();
const fb = fallbackFeeds20261231Counts();
const probes = GATEWAY_PROBE_BATCH1_COUNTS;
const town = townBronxCounts();
const keys = KEYS_WALLETS_TOGETHER_COUNTS;
const vert = verticalCensus();
const tr = transportCounts();

export const INVENTORY_FILL_BATCH4_ROWS: InventoryFillBatch4Row[] = [
  row('b4-connector-profiles', 'Universal Connector provider profiles',
    'connector-profiles-batch3 counts (seed+batch1+batch2+batch3)',
    prof.combinedProfiles - prof.total, prof.combinedProfiles,
    `${prof.providerSeed} provider seed (target 2100 census separate)`,
    [`batch3 +${prof.total}`, `combined ${prof.combinedProfiles}`],
    [`${prof.unprofiledSeed} seed providers still unprofiled`,
     'profiled is catalogued, not connected/live'],
    'Profiles batch4+ from remaining seed names; census fill toward 2100.'),
  row('b4-provider-sweep', 'Provider sweep Dec31 new providers',
    'provider-sweep-20261231 counts', 0, sweep.total,
    'new-to-repo providers only (not seed, not profiles)',
    Object.entries(sweep.bySection).map(([k, v]) => `${k}: ${v}`),
    [`${sweep.byState.NOT_CONNECTED ?? 0} NOT_CONNECTED (key/oauth taps owed)`,
     `${sweep.rateLimitUnknown} rate limits UNKNOWN`],
    'Owner taps for key/oauth rows; dated probes before bright states.'),
  row('b4-fallback-feeds', 'Fallback feeds verified Dec31',
    'fallback-feeds-20261231 counts', 0, fb.total,
    'relayed finds verified on official docs',
    FALLBACK_FEEDS_20261231.map((f) => `${f.name} [${f.state}]`),
    [`${fb.keyTapQueued} key tap queued (FlyItalyADSB, not signed up)`,
     'catalogued, connected 0, live 0'],
    'Wire keyless legs behind existing primaries; Daniel tap for key row.'),
  row('b4-probe-definitions', 'Gateway probe definitions coverage',
    'gateway-probe-definitions-batch1 counts',
    probes.existingFamiliesCovered, probes.familiesCoveredAfterBatch1,
    `${probes.familiesTotal} gateway families / ${probes.actionsTotal} actions`,
    [`ready ${probes.readyForDatedProbe}`, `key-presence-first ${probes.keyPresenceFirst}`,
     `gated ${probes.gatedNotRunnable}`],
    ['DEFINED_NOT_RUN: no dated probe run yet, never tested/live'],
    'Authenticated preview dated probes, one call, 429/402 hard stop.'),
  row('b4-tick-deadline', 'Bot tick deadline-partial persist',
    'netlify mti6-bot-runtime-core TICK_DEADLINE_MS=8000 (66ea6d5), test 69/69',
    null, null, 'live tickCount (unmeasured until preview redeploy)',
    ['deadline budget', 'attempt marker', 'LOCKED owner/failure visibility'],
    ['live proof owed: tickCount past 1648 or PARTIAL_DEADLINE marker',
     'duplicate muse-cron caller identity unconfirmed'],
    'Watch tick after redeploy; Daniel ruling on duplicate caller.'),
  row('b4-renderer-wiring', 'Renderer swim/transport/vertical wiring',
    'verticalCensus + transportCounts; VerticalWorldPanel data-renderer markers',
    null, vert.layers, `${vert.layers} vertical layers; ${tr.layers} transport layers separate`,
    [`swim states ${vert.swimStates}`, `transport paintable layers ${tr.paintableLayers}`,
     `faded layers ${tr.fadedLayers}`],
    ['6 transport layers faded until real feeds (MTA bus key, Digitraffic probe, ferry pick)',
     'Galaxy device layout check owed', 'swim on 3D map surface later'],
    'Feed taps/probes; device check.'),
  row('b4-bronx-town', 'Bronx town end-to-end pattern',
    'townBronxCounts', 0, town.enterableCategories + town.exteriorCategories,
    '33 categories (21 enterable + 12 exterior), counts UNKNOWN',
    [`platforms ${town.platforms}`, `RECONSTRUCTION ${town.labelSplit.RECONSTRUCTION}`,
     `VERIFIED ${town.verifiedToday}`],
    [`${town.townCountsUnknown} town counts UNKNOWN`,
     'camera town counts UNKNOWN without picker evidence'],
    'Lawful measured sources per category; next towns same pattern.'),
  row('b4-security-fixes', 'Security fixes Dec31',
    'security-dec31 test 21/21 (66ea6d5): XFF trust, status trim, audit Blobs append, Groq verified closed',
    null, null, 'holes list (no numeric denominator)',
    ['XFF spoof fixed', 'public status trimmed', 'audit durable append seam'],
    ['per-bot tool budgets OWNER RULING OWED, not armed',
     'gateway auth default + app-lock SHA-256 + script-src CSP still open'],
    'Daniel ruling on per-bot caps; Phase-2 CSP report-only.'),
  row('b4-keys-wallets-queue', 'API keys + wallets together queue',
    'api-keys-wallets-together-queue counts', 0, keys.total,
    'queue rows (Daniel tap each, nothing signed up)',
    KEYS_WALLETS_TOGETHER_QUEUE.map((i) => i.id),
    [`screen-up ${keys.screenUp} (NVIDIA Next)`, `check-first ${keys.checkFirst}`,
     `decision pending ${keys.decisionPending} (Together $15)`,
     `wallets ${keys.wallets} not created`],
    'Daniel taps in queue order; keys server-side only; bots never sign.'),
];
export function inventoryFillBatch4Counts(rows = INVENTORY_FILL_BATCH4_ROWS) {
  return { total: rows.length,
    filled: rows.filter((r) => r.state === 'FILLED').length,
    thin: rows.filter((r) => r.state === 'THIN').length,
    unknown: rows.filter((r) => r.state === 'UNKNOWN').length,
    profilesCombined: prof.combinedProfiles, sweepTotal: sweep.total,
    probesCovered: probes.familiesCoveredAfterBatch1,
    probesFamilies: probes.familiesTotal, execution: 'DISABLED' as const };
}
export function inventoryFillBatch4Problems(rows = INVENTORY_FILL_BATCH4_ROWS): string[] {
  const problems: string[] = [];
  const prior = new Set([...INVENTORY_FILL_ROWS, ...INVENTORY_FILL2_ROWS,
    ...INVENTORY_FILL_BATCH3_ROWS].map((r) => r.id));
  const seen = new Set<string>();
  for (const r of rows) {
    if (seen.has(r.id)) problems.push(`duplicate id ${r.id}`); seen.add(r.id);
    if (prior.has(r.id)) problems.push(`overlaps batch1-3 id ${r.id}`);
    if (!r.id.startsWith('b4-')) problems.push(`id not b4- ${r.id}`);
    if (!r.fallback.endsWith('NO_DATA')) problems.push(`fallback ${r.id}`);
    if (!r.denominator) problems.push(`denominator missing ${r.id}`);
    if (r.state === 'THIN' && (!r.stillThin.length || !r.huntOwed))
      problems.push(`thin without hunt ${r.id}`);
    if (r.afterCount === 0 && r.beforeCount === 0)
      problems.push(`zero-for-absence suspect ${r.id}`);
  }
  if (prof.combinedProfiles !== 376) problems.push(`profiles drift ${prof.combinedProfiles}`);
  if (sweep.total !== 128) problems.push(`sweep drift ${sweep.total}`);
  if (probes.familiesCoveredAfterBatch1 !== probes.familiesTotal)
    problems.push('probe coverage not full');
  return problems;
}
