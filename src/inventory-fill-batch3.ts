/* Inventory fill batch 3 (2026-12-30, lane O): Crypto /
 * Earnings / Bot inventories filled from canonical repo lists.
 * Every count DERIVES by import from its owning registry —
 * nothing hand-typed, nothing invented. Where a recorded
 * headline count has drifted from the derived registry count
 * (gateway, matrix, Angels), the derived count is shown and
 * the drift is named as thin/hunt-owed, never papered over.
 * Unmeasured = UNKNOWN (null), never zero-for-absence; a
 * derived 0 is a measured empty and says so. Denominators
 * never summed across lists. Execution DISABLED.
 *
 * No duplicates with batch 1: batch-1 ids are imported and
 * the validator refuses any overlap. Batch 2 landed in a
 * parallel lane during this build; its ids (batch-1 list ids
 * plus transport-layers-feeds / working-vehicles /
 * enterable-buildings) were checked 2026-12-30 with zero
 * overlap against these b3- ids. The validator also accepts
 * extra id lists so an integrator can re-check at merge. */
import { CANONICAL_60, ENCYCLOPEDIA_FAMILIES, ENCYCLOPEDIA_COUNTS } from './encyclopedia-core';
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import { CRYPTO_CATEGORIES } from './crypto-categories';
import { CRYPTO_WORLD_CONTENTS, EARNINGS_CATEGORIES } from './worlds-data';
import { EARNINGS_SCREENS, EARNINGS_SCREEN_GROUPS, earningsScreensCensus } from './earnings-screens';
import { earningsSitemapCensus, unmappedCanonicalCategories } from './earnings-sitemap';
import { EARNINGS_LOCATION_RULES } from './earnings-world';
import {
  CANONICAL_TRIBE, APPROVED_ANGELS, APPROVED_WORKER_NAMES,
  ROLE_LABELS, ROSTER_COUNTS,
} from './principal-registry';
import { ANGEL_REGISTRY } from './angel-registry';
import { GATEWAY_CENSUS_COUNTS } from './gateway-action-census';
import { API_FULL_HOOKUP_MATRIX, HOOKUP_STATUSES, apiHookupCounts } from './api-full-hookup-matrix';
import { INVENTORY_FILL_ROWS } from './inventory-fill-batch1';

export const INVENTORY_FILL_BATCH3_EXECUTION = 'DISABLED' as const;
export function inventoryFillBatch3CanExecute(): false { return false; }

export type InventoryFillBatch3Category = 'CRYPTO' | 'EARNINGS' | 'BOTS' | 'GATEWAY';
export type InventoryFillBatch3State = 'FILLED' | 'THIN' | 'EMPTY' | 'UNKNOWN';
export interface InventoryFillBatch3Row {
  id: string;
  category: InventoryFillBatch3Category;
  label: string;
  source: string;
  count: number | null; // null = UNKNOWN, never zero-for-absence
  state: InventoryFillBatch3State;
  items: string[]; // canonical names where the registry names them
  thin: string[];
  huntOwed: string;
  lawfulSources: string;
  fallback: string;
}

const FALLBACK = 'primary -> fallback -> cached-labelled -> NO_DATA';
const LAWFUL_CRYPTO =
  'Official protocol/exchange docs and public chain explorers first; identity needs network-qualified anchors plus provenance, never name/ticker alone; frozen datasets never silently edited.';
const LAWFUL_EARNINGS =
  'Official provider/merchant pages and permitted public listings first; provenance per record; no scraping past terms, no copied photos/prices presented as live, no invented listings or earnings.';
const LAWFUL_BOTS =
  'Owner registry and owner rulings only; canonical identities permanent, roles are assignments; grants and activations are owner-tap only.';
const LAWFUL_GATEWAY =
  'Provider official docs/pricing/terms first; free-first, keyless-first; dated probe before any bright state; 429/402 is a hard stop, limits never wasted.';

function row(
  id: string, category: InventoryFillBatch3Category, label: string,
  source: string, count: number | null, items: string[],
  thin: string[], huntOwed: string, lawfulSources: string,
): InventoryFillBatch3Row {
  const state: InventoryFillBatch3State =
    count === null ? 'UNKNOWN' : count === 0 ? 'EMPTY' : thin.length > 0 ? 'THIN' : 'FILLED';
  return { id, category, label, source, count, state, items, thin, huntOwed, lawfulSources, fallback: FALLBACK };
}

function build(): InventoryFillBatch3Row[] {
  const rows: InventoryFillBatch3Row[] = [];

  /* ---- CRYPTO: canonical 60 majors, per encyclopedia family ---- */
  for (const fam of ENCYCLOPEDIA_FAMILIES) {
    const majors = CANONICAL_60.filter((m) => m.family === fam.id);
    rows.push(row(
      `b3-crypto-majors-${fam.id.replace(/^family-/, '')}`, 'CRYPTO',
      `Canonical majors: ${fam.title}`, 'src/encyclopedia-core.ts (CANONICAL_60)',
      majors.length, majors.map((m) => m.title),
      majors.length === 0
        ? ['measured empty: family exists in the frozen taxonomy with 0 canonical majors mapped']
        : ['all records UNVERIFIED (TAXONOMY_IMPORTED is import status, not external verification)'],
      majors.length === 0
        ? 'Owner ruling before any major is added to this family; discovery is not verification and frozen sets are never silently edited.'
        : 'Verify identity anchors against authoritative sources; promotion only by owner freeze, never by name/ticker match.',
      LAWFUL_CRYPTO,
    ));
  }

  /* ---- CRYPTO: encyclopedia levels (derived + recorded census) ---- */
  const encLevels: [string, string, number, string][] = [
    ['families', 'Encyclopedia families', ENCYCLOPEDIA_COUNTS.families, 'derived from ENCYCLOPEDIA_FAMILIES'],
    ['majors', 'Encyclopedia canonical majors', ENCYCLOPEDIA_COUNTS.majors, 'derived from CANONICAL_60'],
    ['types', 'Encyclopedia types', ENCYCLOPEDIA_COUNTS.types, 'recorded Batch B census, no in-bundle registry array'],
    ['strategies', 'Encyclopedia strategies', ENCYCLOPEDIA_COUNTS.strategies, 'recorded Batch B census, no in-bundle registry array'],
    ['actions', 'Encyclopedia Batch C actions', ENCYCLOPEDIA_COUNTS.actions, 'recorded Batch C census, no in-bundle registry array'],
    ['sub-actions', 'Encyclopedia sub-actions', ENCYCLOPEDIA_COUNTS.subActions, 'recorded sub-action census, no in-bundle registry array'],
  ];
  for (const [slug, label, count, basis] of encLevels) {
    rows.push(row(
      `b3-crypto-encyclopedia-${slug}`, 'CRYPTO', label,
      'src/encyclopedia-core.ts (ENCYCLOPEDIA_COUNTS)', count, [],
      [`${basis}; every record UNVERIFIED, 0 VERIFIED`],
      'Evidence-backed verification lane per record; identity confirmation alone never promotes truth state to VERIFIED.',
      LAWFUL_CRYPTO,
    ));
  }

  /* ---- CRYPTO: 58 screens, per master category ---- */
  for (const cat of CRYPTO_CATEGORIES) {
    const screens = CRYPTO_WORKSPACES.filter((w) => cat.workspaceIds.includes(w.id));
    const thin = screens
      .filter((w) => w.status !== 'PARTIAL' && w.status !== 'EXISTS')
      .map((w) => `${w.id}: ${w.status}${w.gated ? ' (owner-gated seat)' : ''}`);
    rows.push(row(
      `b3-crypto-screens-${cat.id}`, 'CRYPTO',
      `Crypto screens: ${cat.label}`, 'src/crypto-workspaces-data.ts + src/crypto-categories.ts',
      screens.length, screens.map((w) => w.title),
      [...thin, 'registry status is recorded build state, not a live-data claim; ladder top never EXECUTE'],
      'Deepen each screen from recorded evidence only; gated seats stay sealed until owner ruling; no fake live activity, balances, or trades.',
      LAWFUL_CRYPTO,
    ));
  }

  /* ---- CRYPTO: 24 canonical contents ---- */
  rows.push(row(
    'b3-crypto-contents-24', 'CRYPTO', 'Crypto World canonical contents',
    'src/worlds-data.ts (CRYPTO_WORLD_CONTENTS)', CRYPTO_WORLD_CONTENTS.length,
    [...CRYPTO_WORLD_CONTENTS],
    ['canonical list preserved exactly; contents are lanes, not live feeds'],
    'Wire each lane to lawful sourced data or honest NO_DATA; never retype or reorder the canonical list.',
    LAWFUL_CRYPTO,
  ));

  /* ---- EARNINGS: canonical 20, by location rule ---- */
  const ruleCounts = { PLACE_BOUND: 0, PIN_FROM_RECORD: 0, NEVER: 0 } as Record<string, number>;
  for (const c of EARNINGS_CATEGORIES) ruleCounts[EARNINGS_LOCATION_RULES[c] ?? 'NEVER'] += 1;
  rows.push(row(
    'b3-earnings-canonical-20', 'EARNINGS', 'Earnings canonical categories',
    'src/worlds-data.ts (EARNINGS_CATEGORIES)', EARNINGS_CATEGORIES.length,
    [...EARNINGS_CATEGORIES],
    [`location rules derived: place-bound ${ruleCounts.PLACE_BOUND}, pin-from-record ${ruleCounts.PIN_FROM_RECORD}, never-location ${ruleCounts.NEVER}; pins only from sourced recorded locations`],
    'Fill each category with lawful sourced opportunities or honest NO_PINS; never invent listings, counts, prices, or earnings.',
    LAWFUL_EARNINGS,
  ));

  /* ---- EARNINGS: immersive screens, per group ---- */
  const earnCensus = earningsScreensCensus();
  for (const group of EARNINGS_SCREEN_GROUPS) {
    const screens = EARNINGS_SCREENS.filter((s) => s.group === group);
    rows.push(row(
      `b3-earnings-screens-${group.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`, 'EARNINGS',
      `Earnings screens: ${group}`, 'src/earnings-screens.ts (EARNINGS_SCREENS)',
      screens.length, screens.map((s) => s.id),
      [`states derived: LIVE ${earnCensus.byState.LIVE} of ${earnCensus.total} screens overall; STRUCTURED ${earnCensus.byState.STRUCTURED}; no partnership, inventory, price, or booking claimed`],
      'Connect real provider data lawfully or keep official-link-out; commerce ends at owner approval before money moves.',
      LAWFUL_EARNINGS,
    ));
  }

  /* ---- EARNINGS: sitemap + unmapped canonical ---- */
  const sitemap = earningsSitemapCensus();
  rows.push(row(
    'b3-earnings-sitemap-nodes', 'EARNINGS', 'Earnings sitemap nodes',
    'src/earnings-sitemap.ts', sitemap.total, [],
    [`top-level ${sitemap.topLevel}, children ${sitemap.children}; LIVE ${sitemap.byState.LIVE}, STRUCTURED ${sitemap.byState.STRUCTURED}, PLANNED ${sitemap.byState.PLANNED}, NOT_CONNECTED ${sitemap.byState.NOT_CONNECTED}`],
    'Promote PLANNED/NOT_CONNECTED nodes only with sourced evidence; sitemap stays additive over the canonical 20.',
    LAWFUL_EARNINGS,
  ));
  const unmapped = unmappedCanonicalCategories();
  rows.push(row(
    'b3-earnings-unmapped-canonical', 'EARNINGS', 'Canonical earnings categories without a sitemap node',
    'src/earnings-sitemap.ts (unmappedCanonicalCategories)', unmapped.length, unmapped,
    ['these canonical lanes exist in the hub but have no sitemap mapping yet'],
    'Map each unmapped canonical category into the sitemap or record an owner ruling to leave it hub-only.',
    LAWFUL_EARNINGS,
  ));

  /* ---- BOTS: STAR + 12 Tribe + Angels + workers + roles ---- */
  rows.push(row(
    'b3-bots-star', 'BOTS', 'STAR (main persistent assistant)',
    'src/principal-registry.ts (ROSTER_COUNTS)', ROSTER_COUNTS.star, ['STAR'],
    ['brain quality NO_DATA until a real measured run; provider routing authorization still owed per provider'],
    'Measured evaluation run with blind grading before any better-than claim; STAR prepares, owner approves and signs.',
    LAWFUL_BOTS,
  ));
  rows.push(row(
    'b3-bots-tribe-12', 'BOTS', 'Canonical Tribe principals',
    'src/principal-registry.ts (CANONICAL_TRIBE)', CANONICAL_TRIBE.length,
    [...CANONICAL_TRIBE],
    ['identities permanent; roles/tasks are assignments only; in-app workers are record systems, active 0 / NOT_CONNECTED'],
    'Assign roles and measure real tick work; never rename principals or invent activity.',
    LAWFUL_BOTS,
  ));
  rows.push(row(
    'b3-bots-angels', 'BOTS', 'Angel registry (separate from Tribe)',
    'src/angel-registry.ts + src/principal-registry.ts (APPROVED_ANGELS)',
    APPROVED_ANGELS.length, [...APPROVED_ANGELS],
    [`registry derives ${APPROVED_ANGELS.length} APPROVED of ${ANGEL_REGISTRY.length} entries; owner memory records 4 approved (MICHAEL, GABRIEL, RAPHAEL, URIEL) — 7-vs-4 ruling owed, extra three not activated on this lane; no wings on any bot`],
    'Owner ruling on the Angel registry count before any extra Angel activation; red only for confirmed-and-active alerts.',
    LAWFUL_BOTS,
  ));
  rows.push(row(
    'b3-bots-worker-names', 'BOTS', 'Approved worker names',
    'src/principal-registry.ts (APPROVED_WORKER_NAMES)', APPROVED_WORKER_NAMES.length,
    [...APPROVED_WORKER_NAMES],
    ['further worker names NAME_PENDING until owner approval; dynamically scalable workers are assignments, not identities'],
    'Owner approves further names from the scriptural registry; workers stay PREPARED-ceiling, never sign or move money.',
    LAWFUL_BOTS,
  ));
  rows.push(row(
    'b3-bots-role-labels', 'BOTS', 'Assignable role labels',
    'src/principal-registry.ts (ROLE_LABELS)', ROLE_LABELS.length, [...ROLE_LABELS],
    ['role labels are assignments only, never bot names; legacy labels loadable but refused for new assignments'],
    'Keep assignment vocabulary in its single authority; functional labels never replace canonical identities.',
    LAWFUL_BOTS,
  ));

  /* ---- GATEWAY: derived census + matrix by status ---- */
  const g = GATEWAY_CENSUS_COUNTS;
  rows.push(row(
    'b3-gateway-actions-families', 'GATEWAY', 'Gateway actions / families (derived)',
    'src/gateway-action-census.ts (GATEWAY_CENSUS_COUNTS)', g.actions, [],
    [`derived ${g.actions} actions / ${g.families} families; recorded headline 198/134 has drifted — reconcile records, derived registry wins; keyed families ${g.keyedFamilies}, keyless/internal ${g.keylessOrInternalFamilies}, orphans ${g.orphans}`],
    'Reconcile recorded gateway counts with the derived census; define dated probes for families without one.',
    LAWFUL_GATEWAY,
  ));
  rows.push(row(
    'b3-gateway-probe-coverage', 'GATEWAY', 'Gateway families with a defined probe',
    'src/gateway-action-census.ts (GATEWAY_CENSUS_COUNTS)', g.probeDefinedFamilies, [],
    [`${g.noProbeFamilies} of ${g.families} families have no defined probe; unprobed is UNKNOWN, never assumed working`],
    'Define and run dated probes family by family; CONNECTION_TESTED only from a dated answered probe, never LIVE by listing.',
    LAWFUL_GATEWAY,
  ));
  const matrix = apiHookupCounts();
  for (const status of HOOKUP_STATUSES) {
    rows.push(row(
      `b3-gateway-matrix-${status.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`, 'GATEWAY',
      `Hookup matrix rows: ${status}`, 'src/api-full-hookup-matrix.ts (API_FULL_HOOKUP_MATRIX)',
      matrix.byStatus[status],
      API_FULL_HOOKUP_MATRIX.filter((r) => r.status === status).map((r) => r.provider),
      status === 'RECORDED_LIVE'
        ? ['recorded state from its dated basis, not a fresh live check from this inventory']
        : [`matrix derived total ${matrix.total}; recorded headline 173 has drifted — reconcile records, derived registry wins`],
      'Advance rows only on dated probe evidence or owner key placement; key values in Netlify/Secure Vault only, never in records.',
      LAWFUL_GATEWAY,
    ));
  }

  return rows;
}

export const INVENTORY_FILL_BATCH3_ROWS: InventoryFillBatch3Row[] = build();

export function inventoryFillBatch3Counts() {
  const byCat = (c: InventoryFillBatch3Category) =>
    INVENTORY_FILL_BATCH3_ROWS.filter((r) => r.category === c).length;
  const byState = (s: InventoryFillBatch3State) =>
    INVENTORY_FILL_BATCH3_ROWS.filter((r) => r.state === s).length;
  return {
    rows: INVENTORY_FILL_BATCH3_ROWS.length,
    crypto: byCat('CRYPTO'), earnings: byCat('EARNINGS'),
    bots: byCat('BOTS'), gateway: byCat('GATEWAY'),
    filled: byState('FILLED'), thin: byState('THIN'),
    empty: byState('EMPTY'), unknown: byState('UNKNOWN'),
    majors: CANONICAL_60.length,
    families: ENCYCLOPEDIA_FAMILIES.length,
    screens: CRYPTO_WORKSPACES.length,
    cryptoContents: CRYPTO_WORLD_CONTENTS.length,
    earningsCategories: EARNINGS_CATEGORIES.length,
    tribe: CANONICAL_TRIBE.length,
    angelsDerived: APPROVED_ANGELS.length,
    gatewayActions: GATEWAY_CENSUS_COUNTS.actions,
    gatewayFamilies: GATEWAY_CENSUS_COUNTS.families,
    matrixRows: API_FULL_HOOKUP_MATRIX.length,
    canExecute: false as const,
  };
}

export function inventoryFillBatch3Problems(
  rows: InventoryFillBatch3Row[] = INVENTORY_FILL_BATCH3_ROWS,
  extraExistingIds: string[] = [],
): string[] {
  const bad: string[] = [];
  const ids = new Set<string>();
  const existing = new Set([
    ...INVENTORY_FILL_ROWS.map((r) => r.id),
    ...extraExistingIds,
  ]);
  for (const r of rows) {
    if (ids.has(r.id)) bad.push(`dup:${r.id}`);
    ids.add(r.id);
    if (existing.has(r.id)) bad.push(`dup-existing-batch:${r.id}`);
    if (r.count !== null && (!Number.isInteger(r.count) || r.count < 0)) bad.push(`count:${r.id}`);
    if (r.state === 'UNKNOWN' && r.count !== null) bad.push(`unknown-count:${r.id}`);
    if (r.state === 'EMPTY' && r.count !== 0) bad.push(`empty-count:${r.id}`);
    if ((r.state === 'THIN' || r.state === 'EMPTY' || r.state === 'UNKNOWN') && r.thin.length === 0)
      bad.push(`thin-unnamed:${r.id}`);
    if (r.huntOwed.length < 15) bad.push(`hunt:${r.id}`);
    if (r.lawfulSources.length < 40) bad.push(`lawful:${r.id}`);
    if (!r.fallback.endsWith('NO_DATA')) bad.push(`fallback:${r.id}`);
    if (/\bsk-[A-Za-z0-9]{8,}|api[_-]?key\s*[:=]\s*\S+/i.test(JSON.stringify(r))) bad.push(`secret:${r.id}`);
  }
  // Derived-sum pins: breakdowns must reconcile to canonical totals.
  const sum = (prefix: string) => rows
    .filter((r) => r.id.startsWith(prefix))
    .reduce((n, r) => n + (r.count ?? 0), 0);
  if (sum('b3-crypto-majors-') !== CANONICAL_60.length) bad.push('majors-sum');
  if (sum('b3-crypto-screens-') !== CRYPTO_WORKSPACES.length) bad.push('screens-sum');
  if (sum('b3-earnings-screens-') !== EARNINGS_SCREENS.length) bad.push('earnings-screens-sum');
  if (sum('b3-gateway-matrix-') !== API_FULL_HOOKUP_MATRIX.length) bad.push('matrix-sum');
  const tribe = rows.find((r) => r.id === 'b3-bots-tribe-12');
  if (!tribe || tribe.count !== CANONICAL_TRIBE.length || tribe.items.length !== CANONICAL_TRIBE.length)
    bad.push('tribe-pin');
  const earn20 = rows.find((r) => r.id === 'b3-earnings-canonical-20');
  if (!earn20 || earn20.count !== EARNINGS_CATEGORIES.length) bad.push('earnings-20-pin');
  return bad;
}
