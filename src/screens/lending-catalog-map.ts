/* lending-catalog-map.ts — Lane 1 protocol→taxonomy mapping layer
 * (Money Radar + Opportunity dashboard build, Dec 4, 2026).
 *
 * This is the mapping-layer home proposed by the Lane 1 plan
 * (MTI6-Protocol-Mapping-Opportunity-Catalog-Plan-2026-12-04.md §3,
 * §6.2): a catalog-layer join that lives OUTSIDE the frozen files.
 * It joins three frozen layers — Entity Universe (who), taxonomy
 * (what activity), feed (what rate, live) — and stores no rates,
 * no prices, no positions, and no new taxonomy records. Every id
 * below is verified against the frozen records at render time by
 * resolveCatalogJoin(); a claimed id that does not resolve renders
 * as NO DATA, never as a phantom node.
 *
 * PROVISIONAL: the Lane 1 decision M1 (mapping-layer home) is still
 * the owner's call. This module is the plan's proposed home, not a
 * Knowledge Layer registration, and it changes nothing frozen.
 *
 * Gaps carried verbatim from the Lane 1 plan — nothing here is
 * filled by invention:
 *   G1  CLOSED Dec 4, 2026 (Build 3, entity-batch-3): Morpho and
 *       SparkLend now HAVE entity records (protocol-morpho,
 *       protocol-sparklend) — created under the owner's ruled M1
 *       (every protocol requires an entity, no exceptions) and the
 *       Dec 4 ~16:36 generator-amendment authorization. Their
 *       entityRef rows below resolve to the frozen records.
 *   G3  Compound v3 (Comet) borrow leg has no exact type: the
 *       frozen single-collateral/single-loan definition requires
 *       one collateral AND one loan asset; a Comet market has one
 *       loan asset and multiple collateral assets. Borrow leg is
 *       mapped at major level only, type NO DATA, until M3.
 *   G4  Sky / sUSDS has NO supply-side taxonomy record (the Sky
 *       Savings Rate is a savings product, not lending supply) —
 *       sky-lending is NOT a lending catalog entry (M4).
 *   D4  aave-v4 and morpho-blue rows join the display set only on
 *       the owner's display-set decision — until then they render
 *       as "not displayed (D4 undecided)", never as live rows.
 *   D5  Compound v3 / Aave v2 / SparkLend native supply needs the
 *       on-chain proof — until then aggregator-only or NO DATA.
 *
 * Kamino concentrated-liquidity vaults are deliberately NOT mapped
 * to type-asset-lending-curated-lending-vault: the frozen entity
 * definition describes them as liquidity vaults, not lending
 * vaults, and the frozen type definition requires a lending vault
 * whose allocation is curator-managed. Mapping them there would
 * misstate both records (Lane 1 plan §3).
 *
 * Aave v2/v3/v4 share ONE entity (protocol-aave) and one taxonomy
 * path — version is a feed-layer attribute only (feed slug), never
 * a versioned taxonomy record (Lane 1 plan §4.1).
 */
import { ENCYCLOPEDIA_INDEX } from '../encyclopedia-data';
import { ENTITY_UNIVERSE } from '../entity-data';

export type FeedSource =
  | 'aave-v3-native'
  | 'aave-v4-native'
  | 'morpho-native'
  | 'kamino-native'
  | 'defillama'
  | 'none';

export interface CatalogMapRow {
  /** DefiLlama / native feed slug — the catalog entry key's feed part. */
  feedSlug: string;
  /** Frozen entity id, or null = NO DATA (G1). */
  entityRef: string | null;
  entityNote: string | null;
  majorActivityId: string;
  /** Frozen type id, or null = NO DATA (G3 borrow leg). */
  typeId: string | null;
  typeNote: string | null;
  strategyId: string;
  /** Borrow-leg mapping (major level only for Comet, G3). */
  borrowMajorId: string | null;
  borrowTypeId: string | null;
  borrowNote: string | null;
  feedSource: FeedSource;
  /** True when the row joins the display set only on decision D4. */
  displayGatedD4: boolean;
  /** What happens to this row if the DefiLlama aggregator dies. */
  ifAggregatorDies: string;
  /** Null when this slug IS a lending catalog entry; otherwise the
   *  reason it is excluded (G4). */
  exclusion: string | null;
}

/* The eight feed slugs from the Lane 1 plan §3 / §6.3. Taxonomy and
 * entity ids below were verified in ENCYCLOPEDIA_INDEX (1,840
 * entries) and ENTITY_UNIVERSE (50 entities) for the plan; the
 * resolver re-verifies them at render time. */
export const LENDING_CATALOG_MAP: CatalogMapRow[] = [
  {
    feedSlug: 'aave-v3',
    entityRef: 'protocol-aave',
    entityNote: null,
    majorActivityId: 'major-asset-lending',
    typeId: 'type-asset-lending-pooled-lending-market',
    typeNote: null,
    strategyId: 'strategy-asset-lending-pooled-lending-market-variable-rate-supply',
    borrowMajorId: 'major-collateralized-borrowing',
    borrowTypeId: 'type-collateralized-borrowing-pooled-overcollateralized-borrowing',
    borrowNote: 'E-Mode rows also sit under type-collateralized-borrowing-efficiency-mode-borrowing.',
    feedSource: 'aave-v3-native',
    displayGatedD4: false,
    ifAggregatorDies: 'Native — AaveKit v3 GraphQL, unchanged.',
    exclusion: null,
  },
  {
    feedSlug: 'aave-v4',
    entityRef: 'protocol-aave',
    entityNote:
      'One Aave identity for v2/v3/v4 — no version split exists in frozen data; version is a feed-layer attribute only.',
    majorActivityId: 'major-asset-lending',
    typeId: 'type-asset-lending-pooled-lending-market',
    typeNote: null,
    strategyId: 'strategy-asset-lending-pooled-lending-market-variable-rate-supply',
    borrowMajorId: 'major-collateralized-borrowing',
    borrowTypeId: 'type-collateralized-borrowing-pooled-overcollateralized-borrowing',
    borrowNote: 'The v4 hub/spoke structure has no distinct frozen record.',
    feedSource: 'aave-v4-native',
    displayGatedD4: true,
    ifAggregatorDies: 'Native — AaveKit v4 GraphQL, unchanged.',
    exclusion: null,
  },
  {
    feedSlug: 'aave-v2',
    entityRef: 'protocol-aave',
    entityNote: null,
    majorActivityId: 'major-asset-lending',
    typeId: 'type-asset-lending-pooled-lending-market',
    typeNote: null,
    strategyId: 'strategy-asset-lending-pooled-lending-market-variable-rate-supply',
    borrowMajorId: 'major-collateralized-borrowing',
    borrowTypeId: 'type-collateralized-borrowing-pooled-overcollateralized-borrowing',
    borrowNote: null,
    feedSource: 'none',
    displayGatedD4: false,
    ifAggregatorDies: 'NO DATA, unchanged — no keyless source, 0 DefiLlama rows.',
    exclusion: null,
  },
  {
    feedSlug: 'morpho-blue',
    entityRef: 'protocol-morpho',
    entityNote: null,
    majorActivityId: 'major-asset-lending',
    typeId: 'type-asset-lending-isolated-lending-market',
    typeNote: null,
    strategyId: 'strategy-asset-lending-isolated-lending-market-direct-isolated-market-supply',
    borrowMajorId: 'major-isolated-market-borrowing',
    borrowTypeId: 'type-isolated-market-borrowing-single-collateral-single-loan-market',
    borrowNote:
      'Morpho markets genuinely are one collateral / one loan asset — the type fits here (unlike Comet, G3). Curator-managed markets also sit under type-isolated-market-borrowing-curated-isolated-borrow-market.',
    feedSource: 'morpho-native',
    displayGatedD4: true,
    ifAggregatorDies: 'Native — Morpho REST Read API, unchanged.',
    exclusion: null,
  },
  {
    feedSlug: 'kamino',
    entityRef: 'protocol-kamino',
    entityNote: null,
    majorActivityId: 'major-asset-lending',
    typeId: 'type-asset-lending-pooled-lending-market',
    typeNote: null,
    strategyId: 'strategy-asset-lending-pooled-lending-market-variable-rate-supply',
    borrowMajorId: 'major-collateralized-borrowing',
    borrowTypeId: 'type-collateralized-borrowing-pooled-overcollateralized-borrowing',
    borrowNote:
      'Kamino concentrated-liquidity vaults are NOT mapped to the curated-lending-vault type — they are liquidity vaults, not lending vaults.',
    feedSource: 'kamino-native',
    displayGatedD4: false,
    ifAggregatorDies: 'Native — Kamino public API, unchanged. Only protocol whose rows are entirely new coverage (0 DefiLlama rows).',
    exclusion: null,
  },
  {
    feedSlug: 'compound-v3',
    entityRef: 'protocol-compound',
    entityNote: null,
    majorActivityId: 'major-asset-lending',
    typeId: 'type-asset-lending-isolated-lending-market',
    typeNote: null,
    strategyId: 'strategy-asset-lending-isolated-lending-market-direct-isolated-market-supply',
    borrowMajorId: 'major-isolated-market-borrowing',
    borrowTypeId: null,
    borrowNote:
      'NO DATA (G3) — type-isolated-market-borrowing-single-collateral-single-loan-market does NOT fit: its frozen definition requires one collateral asset AND one loan asset, while a Comet market has one loan asset and multiple collateral assets. Borrow leg stays at major level only, pending M3.',
    feedSource: 'defillama',
    displayGatedD4: false,
    ifAggregatorDies: 'NO DATA — aggregator unavailable; native source needs the D5 on-chain proof.',
    exclusion: null,
  },
  {
    feedSlug: 'sky-lending',
    entityRef: 'protocol-sky',
    entityNote:
      'Sky is a CDP/borrowing identity in frozen data: its only activityRef is major-collateralized-borrowing. No supply-side path exists.',
    majorActivityId: 'major-collateralized-borrowing',
    typeId: 'type-collateralized-borrowing-pooled-overcollateralized-borrowing',
    typeNote: null,
    strategyId: '',
    borrowMajorId: 'major-collateralized-borrowing',
    borrowTypeId: 'type-collateralized-borrowing-pooled-overcollateralized-borrowing',
    borrowNote: null,
    feedSource: 'defillama',
    displayGatedD4: false,
    ifAggregatorDies: 'NO DATA — aggregator unavailable.',
    exclusion:
      'NOT A LENDING CATALOG ENTRY (G4) — the Sky Savings Rate (sUSDS) is a savings product, not lending supply; DefiLlama sky-lending rows include it and must never be presented as lending supply. Scope ruling M4 pending.',
  },
  {
    feedSlug: 'sparklend',
    entityRef: 'protocol-sparklend',
    entityNote:
      'SparkLend is a separate identity from Sky; it is not Sky’s lending market in frozen data.',
    majorActivityId: 'major-asset-lending',
    typeId: 'type-asset-lending-pooled-lending-market',
    typeNote: null,
    strategyId: 'strategy-asset-lending-pooled-lending-market-variable-rate-supply',
    borrowMajorId: 'major-collateralized-borrowing',
    borrowTypeId: 'type-collateralized-borrowing-pooled-overcollateralized-borrowing',
    borrowNote: null,
    feedSource: 'defillama',
    displayGatedD4: false,
    ifAggregatorDies: 'NO DATA — aggregator unavailable; native needs the Alertio proxy leg (owner infrastructure decision) or D5 on-chain.',
    exclusion: null,
  },
];

export interface ResolvedJoin {
  row: CatalogMapRow;
  /** Resolved titles, or null per field when the claimed id does
   *  not resolve in the frozen data. */
  entityTitle: string | null;
  majorTitle: string | null;
  typeTitle: string | null;
  strategyTitle: string | null;
  borrowMajorTitle: string | null;
  borrowTypeTitle: string | null;
}

/** Resolve a feed slug to its catalog join, verifying every
 *  claimed id against the frozen records. Returns null when the
 *  slug has no mapping row at all. */
export function resolveCatalogJoin(feedSlug: string): ResolvedJoin | null {
  const row = LENDING_CATALOG_MAP.find((r) => r.feedSlug === feedSlug);
  if (!row) return null;
  const entityTitle = row.entityRef
    ? (ENTITY_UNIVERSE.find((e) => e.id === row.entityRef)?.title ?? null)
    : null;
  const findTitle = (id: string | null): string | null =>
    id ? (ENCYCLOPEDIA_INDEX.find((e) => e.id === id)?.title ?? null) : null;
  return {
    row,
    entityTitle,
    majorTitle: findTitle(row.majorActivityId),
    typeTitle: findTitle(row.typeId),
    strategyTitle: findTitle(row.strategyId),
    borrowMajorTitle: findTitle(row.borrowMajorId),
    borrowTypeTitle: findTitle(row.borrowTypeId),
  };
}

/** The feed slug for a Money Radar candidate record: the scan
 *  writes the pool's project slug into protocolRef.name. */
export function feedSlugForRecord(r: {
  protocolRef?: { name: string };
  radar?: { asset?: string };
}): string | null {
  const name = r.protocolRef?.name ?? '';
  return LENDING_CATALOG_MAP.some((row) => row.feedSlug === name) ? name : null;
}
