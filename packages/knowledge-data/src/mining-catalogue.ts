/** Mining catalogue identity resolution (Lane mining-refs,
 *  2026-12-15). One registry never two: entity identity lives in
 *  earning-sources (100-entry catalogue); mining-gift-discovery is
 *  the mining annotation overlay and mining-sources holds
 *  API/pool/app surfaces — both reference the canonical entry via
 *  catalogueId instead of re-defining the entity. Gift-only
 *  entities (rollercoin, kashkick) and the sole-copy
 *  miningrigrentals resolve to themselves until catalogued in
 *  earning-sources. No entry is deleted; panels unchanged. */
import { EARNING_SOURCES, type EarningSource } from './earning-sources';
import { MINING_GIFT_ENTRIES, type MiningGiftEntry } from './mining-gift-discovery';
import { MINING_SOURCES, type MiningSource } from './mining-sources';

export interface CatalogueResolution {
  catalogueId: string;
  /** Canonical catalogue entry, null for gift/source-only entities. */
  earning: EarningSource | null;
  /** Mining annotation overlay entry, if any. */
  gift: MiningGiftEntry | null;
  /** Source surfaces (app/API/pool facets) referencing this entity. */
  surfaces: MiningSource[];
}

export function resolveCatalogueId(catalogueId: string): CatalogueResolution {
  return {
    catalogueId,
    earning: EARNING_SOURCES.find((s) => s.id === catalogueId) ?? null,
    gift: MINING_GIFT_ENTRIES.find((e) => e.catalogueId === catalogueId) ?? null,
    surfaces: MINING_SOURCES.filter((s) => s.catalogueId === catalogueId),
  };
}

/** Every catalogueId referenced anywhere, sorted. */
export function allCatalogueIds(): string[] {
  const ids = new Set<string>();
  for (const s of EARNING_SOURCES) if (s.catalogueId) ids.add(s.catalogueId);
  for (const e of MINING_GIFT_ENTRIES) ids.add(e.catalogueId);
  for (const s of MINING_SOURCES) if (s.catalogueId) ids.add(s.catalogueId);
  return [...ids].sort();
}
