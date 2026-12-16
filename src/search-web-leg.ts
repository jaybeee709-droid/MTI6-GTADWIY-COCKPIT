/* Universal Search prep (Wave 8 W8-8, 2026-12-15) — the ONE
 * web-leg provider seam.
 *
 * Screens must not hard-code a search provider: the provider
 * name, its URL shape, and its honesty labels live here and
 * only here, so swapping the manual web leg later is a seam
 * change, not a screen sweep. This is Phase 1 MANUAL SEARCH
 * only: the owner's own query opens in the owner's own new
 * browser tab (link-out). It is NOT a bot capability — the
 * capability router's `web` tool class stays UNAVAILABLE for
 * bots (tool-router-vocab), and nothing here fetches, reads,
 * or returns web results into the cockpit. Bot web research
 * (Phase 2, shadow/owner-gated), browser/computer use
 * (Phase 3, governed/owner-gated), and Tor/onion (Phase 4,
 * blocked, not built) are NOT implemented by this seam. */
export const WEB_SEARCH_LEG = {
  /** Capability-router tool class this leg sits under. */
  capabilityClass: 'web',
  /** Owner tab link-out only; the cockpit never fetches results. */
  mode: 'LINK_OUT_ONLY',
  /** Bot execution through this leg: none. Mirrors the router
   *  vocab `web` class defaultAvailability — pinned by checker. */
  botCapability: 'UNAVAILABLE',
  providerLabel: 'DuckDuckGo',
  keyless: true,
  accountRequired: false,
  /** Honest one-liner screens render verbatim. */
  note: 'no key, no account',
} as const;

const WEB_SEARCH_ORIGIN = 'https://duckduckgo.com/?q=';

/** Manual web-search URL for the owner's query (new tab). */
export function webSearchUrl(query: string): string {
  return `${WEB_SEARCH_ORIGIN}${encodeURIComponent(query)}`;
}

/** True when a stored tab URL is one of this leg's search URLs
 *  (legacy tab-kind inference; provider shape stays in-seam). */
export function isWebSearchUrl(url: string): boolean {
  return url.startsWith(WEB_SEARCH_ORIGIN);
}
