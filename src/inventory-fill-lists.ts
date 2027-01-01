/* REPLAY 2027-01-01 onto c27e294: c27 inventory batches1-7 + sweeps to 1430 supersede Dec30 pins; historical, recount before use. */
/* Bot22/30 inventory fill: thin lists (2026-12-30). Bot21 owns
 * the providers-2100 shortfall; this lane owns every OTHER list
 * platform-inventory-completeness flags thin (thin[] non-empty)
 * or gapped (parts.gap > 0): 26 of 30 lists. Counts are DERIVED
 * by import from that module, never re-typed here, and never
 * summed across denominators (hookup-matrix 179 and proper-
 * census 179 are the same rows judged stricter — both get a
 * plan row, their gaps are never added together as entries).
 * No entries invented: a plan row names where evidenced entries
 * come from, the dedupe key, batch size, evidence fields and
 * stop rule. Listing fills nothing: every row stays faded/inert,
 * canExecute=false, UNKNOWN never zero, keyed = owner tap only,
 * licence UNKNOWN = gap, 429 = hard stop for that provider.
 * Shared registries/panels are integrator-only; plan rows below
 * are integrator-ready. */
import {
  PLATFORM_INVENTORY_LISTS, platformInventoryProblems,
  type InventoryList,
} from './platform-inventory-completeness.ts';

export const INVENTORY_LISTS_FILL_DATE = '2026-12-30' as const;
export const INVENTORY_LISTS_FILL_CAN_EXECUTE = false as const;
/** Bot21 (inventory-fill-providers) owns this list; excluded here. */
export const INVENTORY_LISTS_FILL_EXCLUDED = 'providers-2100' as const;

export type InventoryListFillDisposition =
  'HUNT' | 'INTEGRATOR' | 'OWNER_TAP' | 'OWNER_RULING';

export interface InventoryListFillRow {
  listId: string; label: string; source: string;
  total: number; wired: number; catalog: number;
  faded: number; gap: number; avoid: number;
  thin: string[]; huntOwed: string;
  disposition: InventoryListFillDisposition;
  /** What one owed unit is for this list (entries, probes, taps…). */
  unit: string;
  /** Owed gap entries, derived from parts.gap. Null = UNKNOWN:
   *  thin-but-ungapped lists name their owed count only in thin[]
   *  text (e.g. 128 probe definitions), never derived here and
   *  never reported as zero. */
  owedUnits: number | null;
  /** Where evidenced fill comes from; never an invented entry. */
  fillFrom: string; dedupeKey: string; batch: string;
  evidenceFields: string; stopRule: string;
  /** gap/total, for ranking only; denominators never summed. */
  gapShare: number;
  fadedRow: true; inert: true; canExecute: false;
}

const STOP = 'Skip to next on key/account/captcha/charge/ID demand, 429, or UNKNOWN licence; never evade, never duplicate-account around quota, never scrape past login/paywall';
const EVIDENCE = 'entry id, owning-registry source, auth class, licence + attribution, dated probe/tap result, honest state before and after';

/* [disposition, unit, fillFrom, dedupeKey, batch] per thin/gap list.
 * Keyed by list id; validator fails if a thin/gap list has no row
 * or a row names a list that is neither thin nor gapped. */
const PLAN: Record<string, [InventoryListFillDisposition, string,
  string, string, string]> = {
  'screens-worlds': ['INTEGRATOR', 'screen with recorded bright/faded state',
    'Rendered checks per world (360px + preview), recorded per screen; menu presence is not evidence',
    'screen id from app-types', '7 screens per batch'],
  'dex-cex-areas': ['INTEGRATOR', 'gap area filled from evidenced registry rows',
    'Reconcile checklist 37 vs registry 35 first; fill 4 family-only + 6 workspace-only gaps from evidenced areas only',
    'area id across registry and checklist', '5 areas per batch'],
  'coin-catalog': ['HUNT', 'DISCOVERED_UNVERIFIED coin verified or dropped',
    'Official project/registry evidence per coin; price legs stay NO_DATA until a lawful leg is probed',
    'normalized coin id + chain', '5 coins per batch'],
  'asset-universe': ['HUNT', 'NO_DATA asset class with a lawful leg',
    'Keyless leg hunt per class, else owner-tap queue; never shown as working without a leg',
    'asset class id', '1 class at a time'],
  'encyclopedia': ['OWNER_RULING', 'record class promoted by owner ruling',
    'Owner per-record-class promotion ruling; never re-import blindly, never regenerate IDs',
    'existing record id (unchanged)', 'one record class per ruling'],
  'keyless-420': ['INTEGRATOR', 'duplicate entry deduped to unique provider',
    'Dedupe the 11 duplicates by normalized provider id before any count toward 2,100; candidates need dated probes',
    'normalized provider id', 'all 11 in one dedupe pass'],
  'gateway-families': ['INTEGRATOR', 'family with a defined dated probe',
    'Define dated probes for the 128 families without one; signup-queued families stay tap rows',
    'gateway family id', '16 families per batch'],
  'hookup-matrix': ['INTEGRATOR', 'gap row probed keyless or queued for owner tap',
    'Keyless rows: dated probe. Keyed rows: owner tap, secure paste, dated TEST LIVE. Stored is not connected',
    'matrix row id (same 179 denominator as proper-census)', '20 rows per batch'],
  'proper-census': ['INTEGRATOR', 'row with a defined dated probe',
    'Define probes for the 127 rows without one; recheck measured rows by date; 429 hard-stops that provider',
    'census row id (same 179 denominator as hookup-matrix)', '20 rows per batch'],
  'master-chain-legs': ['HUNT', 'gap chain leg with an evidenced candidate',
    'Candidates wire keyless or queue for owner tap in chain order; floor is NO_DATA, never invented',
    'domain + leg id', 'one domain chain at a time'],
  'acquisition-queue': ['HUNT', 'no-answering-leg domain with a lawful answering leg',
    'Work in queue order, no-answer domains first (voice, speech, avatars, maritime, traffic, search, guardian, game, news, cities): wire keyless, owner-tap keyed, dated probe',
    'domain + normalized provider name', 'one domain per batch'],
  'cameras-countries': ['HUNT', 'gap country with an official keyless camera source',
    'Per-country official source hunt, Africa 49 and Asia 37 first; gap stays NO_DATA, never a borrowed feed; stills NEAR-LIVE dated, never live video',
    'country + normalized operator name', '10 countries per batch'],
  'camera-sources': ['HUNT', 'gap source slot with an official public feed',
    'Official DOT/city/business operators, South America and Africa first; private cameras excluded always; blocked stays blocked until agreement/approval',
    'normalized operator name + country', '10 sources per batch'],
  'databases-rows': ['HUNT', 'zero-wired category with a wired keyless row',
    'Wire keyless rows, owner-tap keyed rows, hunt a lawful source for each GAP slot in the 8 zero-wired categories',
    'category + normalized source name', 'one category per batch'],
  'connector-catalog': ['INTEGRATOR', 'NOT_CONNECTED connector with a recorded auth-class path',
    'Each connector gets its path recorded: keyless wire, owner tap, or link-out; 1 wired of 47 today',
    'connector id', '12 connectors per batch'],
  'uc-profiles': ['INTEGRATOR', 'seed provider with a generated connector profile',
    'Generate a profile per seed provider from registry fields (14 today vs 999 seed); bright only with dated measured health',
    'seed provider id', '100 profiles per generated batch'],
  'method-fetchers': ['INTEGRATOR', 'parser consumed by a gateway/panel with a dated probe',
    'Wire parsers into gateway handlers/panels method by method; each needs a dated probe on a real source; no importing consumer today',
    'method id', '3 methods per batch'],
  'fallback-methods': ['INTEGRATOR', 'fallback method routed through selectFallback with evidence',
    'Route real requests through selectFallback or record why the gateway walk stays; protected items and hard gates stay enforced',
    'method id', '5 methods per batch'],
  'resource-az': ['HUNT', 'named NO_DATA resource gap with a lawful source',
    'Named gaps hunted keyless-first (gas prices, translation self-host, per-town RSS); stock quotes key-tap only; housing link-out stays link-out, never scraped',
    'resource category + normalized source name', 'one named gap at a time'],
  'inventory-az-boxes': ['INTEGRATOR', 'box card with bot prepare/monitor evidence',
    'Bots prepare/monitor per card, owner approves; cards are not connections and no card upgrades an honest state',
    'box id (letter/section/gap)', '12 boxes per batch'],
  'bots-roster': ['OWNER_RULING', 'worker name approved from the owner scriptural registry',
    'Worker names only from the owner scriptural registry (3 approved); uncertain stays REQUIRES VERIFICATION / NAME_PENDING, never guessed',
    'approved worker name', 'one name per owner approval'],
  'tool-router-tools': ['OWNER_TAP', 'tool with owner-confirmed grant and scope',
    'Owner tap confirms STAR grants scope-first; principal/worker picker and Angel RQ5 still owed; availability stays 0 until then',
    'tool id', 'one grant card at a time'],
  'miss-nothing': ['INTEGRATOR', 'OWED/TAP_QUEUE row closed with evidence',
    'Work OWED + TAP_QUEUE rows in section order; a row leaves OWED only with evidence',
    'checklist row id', '25 rows per batch'],
  'owner-tap-queue': ['OWNER_TAP', 'tap-queue entry completed by owner tap',
    'One by one in sequence; secure paste to Netlify env NAME only, never chat/GitHub/code, dated TEST LIVE each',
    'tap-queue entry id', 'one tap at a time'],
  'keyless-hookups-20261230': ['INTEGRATOR', 'gap hookup with a dated probe or tap row',
    'Dated probe each new leg; tap rows queue behind the owner tap queue',
    'hookup id', '15 hookups per batch'],
  'key-seams': ['INTEGRATOR', 'provider seam recorded in the registry (env name only)',
    'Record the 25 missing provider seams in the registry; values live in Netlify only, never in code/chat',
    'env name', 'all 25 in one recording pass'],
};

const isThinOrGap = (l: InventoryList): boolean =>
  l.id !== INVENTORY_LISTS_FILL_EXCLUDED
  && (l.thin.length > 0 || l.parts.gap > 0);

export const INVENTORY_LISTS_FILL_ROWS: InventoryListFillRow[] =
  PLATFORM_INVENTORY_LISTS.filter(isThinOrGap).map((l) => {
    const plan = PLAN[l.id];
    const [disposition, unit, fillFrom, dedupeKey, batch] =
      plan ?? ['INTEGRATOR', 'owed unit', '', '', ''];
    return {
      listId: l.id, label: l.label, source: l.source,
      total: l.total, wired: l.parts.wired, catalog: l.parts.catalog,
      faded: l.parts.faded, gap: l.parts.gap, avoid: l.parts.avoid,
      thin: [...l.thin], huntOwed: l.huntOwed,
      disposition, unit,
      owedUnits: l.parts.gap > 0 ? l.parts.gap : null,
      fillFrom, dedupeKey, batch,
      evidenceFields: EVIDENCE, stopRule: STOP,
      gapShare: l.total > 0 ? l.parts.gap / l.total : 0,
      fadedRow: true, inert: true, canExecute: false,
    };
  });

/** Thinnest first by gap share, then absolute gap; ranking only. */
export const INVENTORY_LISTS_FILL_RANKED: InventoryListFillRow[] =
  [...INVENTORY_LISTS_FILL_ROWS].sort((a, b) =>
    b.gapShare - a.gapShare || b.gap - a.gap
    || a.listId.localeCompare(b.listId));

export function inventoryListsFillCounts() {
  const by = (d: InventoryListFillDisposition) =>
    INVENTORY_LISTS_FILL_ROWS.filter((r) => r.disposition === d).length;
  return {
    lists: PLATFORM_INVENTORY_LISTS.length,
    thinLists: PLATFORM_INVENTORY_LISTS
      .filter((l) => l.thin.length > 0).length,
    gapLists: PLATFORM_INVENTORY_LISTS
      .filter((l) => l.parts.gap > 0).length,
    fillRows: INVENTORY_LISTS_FILL_ROWS.length,
    excludedList: INVENTORY_LISTS_FILL_EXCLUDED,
    hunt: by('HUNT'), integrator: by('INTEGRATOR'),
    ownerTap: by('OWNER_TAP'), ownerRuling: by('OWNER_RULING'),
    thinnestListId: INVENTORY_LISTS_FILL_RANKED[0]?.listId ?? null,
    canExecute: INVENTORY_LISTS_FILL_CAN_EXECUTE,
  };
}

export function inventoryListsFillProblems(): string[] {
  const p: string[] = [...platformInventoryProblems()
    .map((x) => `platform-inventory: ${x}`)];
  const rowIds = new Set<string>();
  for (const r of INVENTORY_LISTS_FILL_ROWS) {
    if (rowIds.has(r.listId)) p.push(`duplicate fill row ${r.listId}`);
    rowIds.add(r.listId);
    if (r.listId === INVENTORY_LISTS_FILL_EXCLUDED)
      p.push('providers-2100 is Bot21, must stay excluded');
    if (!PLAN[r.listId]) p.push(`${r.listId} thin/gap list has no plan`);
    if (r.wired + r.catalog + r.faded + r.gap + r.avoid !== r.total)
      p.push(`${r.listId} parts do not sum to total`);
    if (r.thin.length === 0 && r.gap === 0)
      p.push(`${r.listId} neither thin nor gapped`);
    if (!r.unit || !r.fillFrom || !r.dedupeKey || !r.batch
      || !r.evidenceFields || !/429/.test(r.stopRule)
      || !/captcha/.test(r.stopRule))
      p.push(`${r.listId} incomplete plan row`);
    if (r.gap > 0 && r.owedUnits !== r.gap)
      p.push(`${r.listId} owedUnits must equal derived gap`);
    if (r.gap === 0 && r.owedUnits !== null)
      p.push(`${r.listId} owedUnits must be UNKNOWN (null), never zero`);
    if (!r.fadedRow || !r.inert || r.canExecute !== false)
      p.push(`${r.listId} must stay faded/inert, execution off`);
    if (/guaranteed|never losing|verified live/i.test(r.fillFrom))
      p.push(`${r.listId} overclaim in fillFrom`);
  }
  for (const l of PLATFORM_INVENTORY_LISTS.filter(isThinOrGap))
    if (!rowIds.has(l.id)) p.push(`thin/gap list missing fill row: ${l.id}`);
  for (const id of Object.keys(PLAN))
    if (!rowIds.has(id)) p.push(`plan row for non-thin/gap list: ${id}`);
  const c = inventoryListsFillCounts();
  if (c.hunt + c.integrator + c.ownerTap + c.ownerRuling !== c.fillRows)
    p.push('dispositions do not sum to fill rows');
  if (INVENTORY_LISTS_FILL_RANKED.length !== c.fillRows)
    p.push('ranked rows != fill rows');
  if (INVENTORY_LISTS_FILL_CAN_EXECUTE !== false)
    p.push('CAN_EXECUTE promoted');
  return p;
}
