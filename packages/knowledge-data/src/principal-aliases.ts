/**
 * Principal Aliases — single home for legacy principal identity
 * resolution.
 *
 * Owner ruling (2026-12-14): MANASSEH is the canonical Tribe
 * principal. DAN is a legacy alias / migration layer only:
 *
 *   Input: DAN → Resolve: MANASSEH → Apply permissions:
 *   MANASSEH → Audit log: MANASSEH.
 *
 * One permission profile, one audit trail, one identity, one
 * telemetry stream. No permission split, no duplicate
 * principals. Historical DAN references are preserved through
 * this alias layer — never hard-deleted, never a second seat.
 *
 * Every layer that accepts a principal id (permission engine,
 * workforce registry, tribe registry, work ledger bridge,
 * runtime spawn, audit recording) resolves through this module
 * BEFORE permissions are applied or records are written, so a
 * DAN-shaped input can never create a parallel DAN profile.
 *
 * This module is standalone (no imports) so no layer risks a
 * circular dependency by resolving identity here.
 */

/** Legacy alias → canonical principal, by id shape. Keys are
 *  lower-case; resolution is case-insensitive and preserves the
 *  caller's casing style (dan→manasseh, DAN→MANASSEH,
 *  tribe-dan→tribe-manasseh). */
export const PRINCIPAL_ALIASES: Readonly<Record<string, string>> = {
  dan: 'manasseh',
  'tribe-dan': 'tribe-manasseh',
};

/** The canonical principal DAN resolves to, in each id shape. */
export const DAN_CANONICAL_PRINCIPAL = {
  alias: 'DAN',
  aliasIds: ['dan', 'tribe-dan'] as const,
  canonicalName: 'MANASSEH',
  canonicalIds: ['manasseh', 'tribe-manasseh'] as const,
  status: 'LEGACY_ALIAS — resolves to MANASSEH, never a Tribe seat of its own',
  ruling:
    'Owner ruling 2026-12-14: MANASSEH canonical principal; DAN legacy alias/migration layer only; auto-resolve DAN → MANASSEH; one permission profile, one audit trail, no duplicate principals. Supersedes the Constitution v1.2 §22.1 item 19 keep-Dan reconciliation in code.',
} as const;

function matchCase(source: string, target: string): string {
  if (source === source.toUpperCase()) return target.toUpperCase();
  if (source[0] === source[0]?.toUpperCase()) {
    return target[0].toUpperCase() + target.slice(1);
  }
  return target;
}

/** True when `id` is a legacy principal alias (any casing). */
export function isLegacyPrincipalAlias(id: unknown): boolean {
  return (
    typeof id === 'string' &&
    Object.prototype.hasOwnProperty.call(PRINCIPAL_ALIASES, id.trim().toLowerCase())
  );
}

/** Resolve a principal id to its canonical form. DAN-shaped ids
 *  become MANASSEH-shaped; every other id passes through
 *  unchanged (trimmed). Null/undefined pass through so callers
 *  keep their existing null handling. Unknown ids are NOT
 *  guessed — they return as given for the caller's own
 *  unknown-principal denial. */
export function resolvePrincipalAlias<T extends string | null | undefined>(id: T): T {
  if (typeof id !== 'string') return id;
  const trimmed = id.trim();
  const canonical = PRINCIPAL_ALIASES[trimmed.toLowerCase()];
  if (!canonical) return trimmed as T;
  // tribe-dan → tribe-manasseh keeps the prefix style; bare
  // dan/DAN/Dan match the caller's casing.
  return (trimmed.toLowerCase().startsWith('tribe-')
    ? canonical
    : matchCase(trimmed, canonical)) as T;
}

/** Canonical comparison for principal ids: 'dan' and 'manasseh'
 *  are the same principal; 'tribe-dan' and 'tribe-manasseh'
 *  likewise. Null only equals null. */
export function samePrincipalId(
  a: string | null | undefined,
  b: string | null | undefined,
): boolean {
  const ra = resolvePrincipalAlias(a ?? null);
  const rb = resolvePrincipalAlias(b ?? null);
  if (ra === null || rb === null) return ra === rb;
  return ra.toLowerCase() === rb.toLowerCase();
}
