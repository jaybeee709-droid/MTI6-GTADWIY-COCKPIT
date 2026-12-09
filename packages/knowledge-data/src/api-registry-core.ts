/* api-registry-core.ts — the combined registry array and its
 * accessors. Entries come from api-registry-catalog-1/2/3 in
 * original order; the getters below are verbatim from the
 * original file.
 */
import type { ApiRegistryEntry } from './api-registry-types';
import { API_REGISTRY_PART_1 } from './api-registry-catalog-1';
import { API_REGISTRY_PART_2 } from './api-registry-catalog-2';
import { API_REGISTRY_PART_3 } from './api-registry-catalog-3';

/** The full registry, in original order. */
export const API_REGISTRY: ApiRegistryEntry[] = [
  ...API_REGISTRY_PART_1,
  ...API_REGISTRY_PART_2,
  ...API_REGISTRY_PART_3,
];

/** Entries owned by one bot: 'star' for STAR, or a Tribe
 *  principal id. Unknown ids return an empty list — never a
 *  guessed grouping. */
export function getRegistryForPrincipal(principalId: string): ApiRegistryEntry[] {
  return API_REGISTRY.filter((e) => e.assignedPrincipal === principalId);
}

/** One entry by id, or null when the id is not in the registry. */
export function getRegistryEntry(id: string): ApiRegistryEntry | null {
  return API_REGISTRY.find((e) => e.id === id) ?? null;
}

/** Entries whose fallback chain is actually WIRED in code today
 *  (not merely documented). */
export function getWiredFallbackEntries(): ApiRegistryEntry[] {
  return API_REGISTRY.filter((e) => e.fallbackOrder.length > 0 && e.fallbackWired);
}

/** Entries with no fallback at all — single source, honestly. */
export function getNoFallbackEntries(): ApiRegistryEntry[] {
  return API_REGISTRY.filter((e) => e.fallbackOrder.length === 0);
}
