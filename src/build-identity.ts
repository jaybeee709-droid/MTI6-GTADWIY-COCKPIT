declare const __MTI6_BUILD_ID__: string;

/** Exact commit baked into this bundle by Vite. Netlify supplies
 * COMMIT_REF; local builds report "local" rather than guessing. */
export const MTI6_BUILD_ID: string =
  typeof __MTI6_BUILD_ID__ === 'string' && __MTI6_BUILD_ID__.length > 0
    ? __MTI6_BUILD_ID__
    : 'unknown';

/** The one build-identity formatter for every surface that shows
 * it (pre-unlock lock screen, Owner Lock settings panel).
 *
 * Correctness rules (Wave 4 PREVIEW-BROWSER):
 * - 'local' stays 'local' — a local build never borrows a
 *   deployed commit ID.
 * - Empty / whitespace / missing -> 'unknown', never blank and
 *   never guessed.
 * - A hex commit SHA (>= 7 chars) shows its first 12 chars.
 * - Anything else -> 'unknown'. The raw baked value is never
 *   echoed verbatim: if COMMIT_REF were ever mis-set to a URL
 *   or other non-SHA value, the pre-unlock screen must not
 *   display it to whoever is holding the device. */
export function formatBuildId(raw: string | null | undefined = MTI6_BUILD_ID): string {
  if (typeof raw !== 'string') return 'unknown';
  const value = raw.trim();
  if (value === 'local') return 'local';
  if (/^[0-9a-fA-F]{7,64}$/.test(value)) return value.slice(0, 12).toLowerCase();
  return 'unknown';
}
