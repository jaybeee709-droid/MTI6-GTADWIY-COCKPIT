/* API Registry — barrel (v273 split).
 *
 * api-registry.ts was 58,987 bytes — too large for the other
 * chat's tools (reads truncated, saves never persisted). It is
 * now five files, each readable on its own:
 *   api-registry-types.ts      types, chains, shared notes
 *   api-registry-catalog-1.ts  STAR providers + Prices
 *   api-registry-catalog-2.ts  DEX / yields / security + Swap
 *                              quotes + On-chain + Geo
 *   api-registry-catalog-3.ts  Transit + Weather + Cameras +
 *                              Social + Knowledge
 *   api-registry-core.ts       combined array + accessors
 * Existing importers keep importing from './api-registry' — the
 * public API is unchanged; everything is re-exported below.
 */
export type {
  ApiKeyStatus,
  ApiCostClass,
  ApiAssignedPrincipal,
  ApiRegistryEntry,
} from './api-registry-types';
export {
  PRICE_CHAIN,
  SWAP_QUOTE_CHAIN,
  GEOCODE_CHAIN,
  STAR_CHAIN,
} from './api-registry-types';
export {
  API_REGISTRY,
  getRegistryForPrincipal,
  getRegistryEntry,
  getWiredFallbackEntries,
  getNoFallbackEntries,
} from './api-registry-core';
