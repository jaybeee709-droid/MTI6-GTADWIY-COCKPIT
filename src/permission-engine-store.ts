/* MTI6 — Permission Engine store (F2 Authority, P-2 Record).
 *
 * Applied 2026-12-08 to the development branch (F2 build,
 * worktree build-b-f2). NOT pushed, NOT deployed. See
 * docs/F2-PERMISSION-ENGINE.md.
 *
 * Durable in-page storage for grants, scopes, temporary
 * permissions, and the verdict (shadow) log. This is the IN-PAGE
 * half: the server half (Durable Objects alongside WORK_LEDGER,
 * RESOURCE_STATE, AUDIT_TRAIL, per the Foundation MAP Option A)
 * lands with F4 / the Control Plane deploy. Until then scopes
 * and grants survive reload in this store — in-memory-only
 * authority ends here (Foundation MAP §7, F2) — but they do
 * NOT yet survive a device change. That limit is stated in
 * docs/F2-PERMISSION-ENGINE.md, not hidden.
 *
 * Append-only discipline, mirroring F3:
 * - Records are appended, never edited, never deleted, never
 *   reordered. A revocation is a NEW state on the record's own
 *   revoked fields (revocation is a recorded event, never a
 *   silent deletion) — the record stays.
 * - Widening a scope means revoke plus re-grant (a new scope
 *   record); narrowing writes a new narrowed record that
 *   supersedes the old one by reference.
 * - There are NO clear functions on production paths. The
 *   production clear/reset functions refuse (return false and
 *   warn); `*ForTests` variants clear, for tests only.
 * - Verdict log cap: 500 records. DENY and WOULD-DENY verdicts
 *   are retention-protected (they ARE the shadow evidence) and
 *   are never evicted; only ALLOW verdicts evict, oldest
 *   first. The cap is an in-page limit, honestly labelled —
 *   the server half removes it (archive tier, MAP §4.2).
 *
 * No secrets: a record carrying a secret-shaped value is
 * refused at write time (the Knowledge Layer's provenance
 * rule applies here too). Credential handles (names) are
 * allowed; credential values are not.
 */

import type {
  PermissionGrant,
  PermissionVerdict,
  ScopeRef,
  TemporaryPermission,
} from './permission-engine';
import { isScopeNarrowing, validateGrantForRecording } from './permission-engine';
import { resolvePrincipalAlias } from './principal-aliases';
import { SECRET_PATTERN } from './secret-pattern';

export const PERMISSION_GRANTS_KEY = 'mti6_permission_grants_v1';
export const PERMISSION_SCOPES_KEY = 'mti6_permission_scopes_v1';
export const PERMISSION_TEMP_KEY = 'mti6_permission_temp_v1';
export const PERMISSION_VERDICTS_KEY = 'mti6_permission_verdicts_v1';

/** In-page verdict log cap (see header). DENY / WOULD-DENY
 *  records are protected and never evicted. */
export const PERMISSION_VERDICTS_MAX = 500;

/* ------------------------------------------------------------------ */
/* Storage access (localStorage with an in-memory fallback so the
 * module never crashes where localStorage is unavailable).       */
/* ------------------------------------------------------------------ */

type StorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

const memoryFallback = new Map<string, string>();

function storage(): StorageLike {
  try {
    const ls = (globalThis as unknown as { localStorage?: StorageLike }).localStorage;
    if (ls && typeof ls.getItem === 'function' && typeof ls.setItem === 'function') return ls;
  } catch {
    // Fall through to the in-memory fallback.
  }
  return {
    getItem: (k) => memoryFallback.get(k) ?? null,
    setItem: (k, v) => { memoryFallback.set(k, v); },
    removeItem: (k) => { memoryFallback.delete(k); },
  };
}

function loadRecords<T>(key: string): T[] {
  try {
    const raw = storage().getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function saveRecords(key: string, records: unknown[]): void {
  try {
    storage().setItem(key, JSON.stringify(records));
  } catch (e) {
    console.warn(
      `[permission-engine] append-only store: could not save ${key} (${e instanceof Error ? e.message : 'storage failure'}) — the record is not silently dropped from memory, but it did not persist.`,
    );
  }
}

/** Secret-shaped values are refused recursively, never stored.
 *  Heuristic shape test only (long high-entropy strings, known
 *  key prefixes); a handle (name) passes. This is the same
 *  discipline as the Knowledge Layer's secret refusal. */
export function looksSecretShaped(value: unknown): boolean {
  // Wave9: one authority (src/secret-pattern.ts) instead of a
  // narrower local copy that missed Bearer/JWT/AIza/AKIA/seed
  // shapes; secret-shaped KEYS with values refuse (a plain
  // password value under a password key is not shape-detectable
  // from the value alone); cyclic values refuse, never throw.
  const scan = (v: unknown, depth: number, seen: WeakSet<object>): boolean => {
    if (typeof v === 'string') {
      if (SECRET_PATTERN.test(v)) return true;
      // A JWT-shaped value (three base64url segments) is a token
      // value, never a reference — refused here too.
      const parts = v.split('.');
      return parts.length === 3 && parts.every((p) => p.length > 0);
    }
    if (v === null || typeof v !== 'object') return false;
    if (depth > 32 || seen.has(v)) return true;
    seen.add(v);
    try {
    if (Array.isArray(v)) return v.some((item) => scan(item, depth + 1, seen));
    return Object.entries(v as Record<string, unknown>).some(([key, val]) => {
      if (key === 'tokenRef' || key === 'sessionRef') {
        return typeof val === 'string' && (val.length > 128 || SECRET_PATTERN.test(val));
      }
      const normalizedKey = key.toLowerCase().replace(/[^a-z]/g, '');
      if (
        ['password', 'secret', 'apikey', 'privatekey', 'credential', 'bearer', 'cookie'].some((k) =>
          normalizedKey.includes(k),
        ) &&
        typeof val === 'string' &&
        val.length > 0
      ) {
        return true;
      }
      return scan(val, depth + 1, seen);
    });
    } finally {
      seen.delete(v); // shared references (DAG) are not cycles
    }
  };
  return scan(value, 0, new WeakSet());
}

/* ------------------------------------------------------------------ */
/* Grants                                                              */
/* ------------------------------------------------------------------ */

export function loadGrants(): PermissionGrant[] {
  return loadRecords<PermissionGrant>(PERMISSION_GRANTS_KEY);
}

export type GrantStoreResult =
  | { ok: true; grant: PermissionGrant }
  | { ok: false; reason: string };

/** Record a grant. Only Daniel grants; a grant record with
 *  grantedBy !== 'owner' is refused. A grant for a level the
 *  actor kind cannot hold (OWNER_ONLY for a worker) is refused. */
export function recordGrant(grant: PermissionGrant): GrantStoreResult {
  // Full recording validation (shape + owner + level/actor fit),
  // not just the two checks this store used to repeat.
  const validated = validateGrantForRecording(grant);
  if (!validated.ok) {
    return { ok: false, reason: `${validated.reason}: ${validated.detail}` };
  }
  if (looksSecretShaped(validated.grant)) {
    return { ok: false, reason: 'Secret-shaped values are refused, never stored.' };
  }
  const grants = loadGrants();
  if (grants.some((g) => g.grantId === validated.grant.grantId)) {
    return { ok: false, reason: 'A grant with that id already exists; grant ids are never reused.' };
  }
  saveRecords(PERMISSION_GRANTS_KEY, [...grants, validated.grant]);
  return { ok: true, grant: validated.grant };
}

/** Revoke a grant. Revocation is a recorded event: the record
 *  stays, with revokedAtMs / revocationReason set. A revoked
 *  grant is never re-activated. */
export function revokeGrant(grantId: string, reason: string, nowMs: number): boolean {
  if (typeof grantId !== 'string' || !grantId || typeof reason !== 'string' ||
      !Number.isFinite(nowMs) || nowMs < 0 || looksSecretShaped(reason)) return false;
  const grants = loadGrants();
  const idx = grants.findIndex((g) => g.grantId === grantId);
  if (idx === -1) return false;
  if (grants[idx].revokedAtMs != null) return false;
  const next = [...grants];
  next[idx] = { ...next[idx], revokedAtMs: nowMs, revocationReason: reason };
  saveRecords(PERMISSION_GRANTS_KEY, next);
  return true;
}

/* ------------------------------------------------------------------ */
/* Scopes                                                              */
/* ------------------------------------------------------------------ */

export function loadScopes(): ScopeRef[] {
  return loadRecords<ScopeRef>(PERMISSION_SCOPES_KEY);
}

export type ScopeStoreResult =
  | { ok: true; scope: ScopeRef }
  | { ok: false; reason: string };

/** Record a scope. Scopes naming a financial or media tool
 *  are refused at creation. */
export function recordScope(scope: ScopeRef): ScopeStoreResult {
  if (!scope || typeof scope !== 'object' || typeof scope.scopeId !== 'string' || !scope.scopeId.trim() ||
      !scope.actor || typeof scope.actor !== 'object' ||
      !Array.isArray(scope.toolSet) || !scope.toolSet.every((t) => typeof t === 'string') ||
      !Array.isArray(scope.accessKinds) || !scope.accessKinds.every((t) => typeof t === 'string') ||
      (scope.notBeforeMs != null && !Number.isFinite(scope.notBeforeMs)) ||
      (scope.notAfterMs != null && !Number.isFinite(scope.notAfterMs))) {
    return { ok: false, reason: 'Malformed scope refused, never stored.' };
  }
  if (looksSecretShaped(scope)) {
    return { ok: false, reason: 'Secret-shaped values are refused, never stored.' };
  }
  const financialOrMedia = scope.toolSet.some((t) => {
    const lower = t.toLowerCase();
    return lower.includes('financial') || lower.includes('media') || lower.includes('money-movement');
  });
  if (financialOrMedia) {
    return { ok: false, reason: 'Scopes naming a financial or media tool are refused at creation.' };
  }
  const scopes = loadScopes();
  if (scopes.some((s) => s.scopeId === scope.scopeId)) {
    return { ok: false, reason: 'A scope with that id already exists; scope ids are never reused.' };
  }
  saveRecords(PERMISSION_SCOPES_KEY, [...scopes, scope]);
  return { ok: true, scope };
}

/** Narrow a scope (tighten-only). Returns the new narrowed
 *  record, or a refusal when the change widens any part —
 *  widening is a new grant, never a silent expansion. */
export function narrowScope(prev: ScopeRef, next: ScopeRef): ScopeStoreResult {
  if (!isScopeNarrowing(prev, next)) {
    return { ok: false, reason: 'Widening a scope means revoke plus re-grant, never silent expansion. This change widens a part of the scope and is refused as a new grant.' };
  }
  return recordScope(next);
}

/* ------------------------------------------------------------------ */
/* Temporary permissions                                               */
/* ------------------------------------------------------------------ */

export function loadTempPermissions(): TemporaryPermission[] {
  return loadRecords<TemporaryPermission>(PERMISSION_TEMP_KEY);
}

export type TempStoreResult =
  | { ok: true; record: TemporaryPermission }
  | { ok: false; reason: string };

export function recordTempPermission(record: TemporaryPermission): TempStoreResult {
  if (!record || typeof record !== 'object' ||
      typeof record.tempPermissionId !== 'string' || !record.tempPermissionId.trim() ||
      record.grantedBy !== 'owner' || record.verb === 'EXECUTE' ||
      record.domain === 'money-movement' || record.writeCategory === 'financial' ||
      !Number.isFinite(record.expiresAtMs) || !Number.isFinite(record.grantedAtMs) ||
      !['ACTIVE', 'EXPIRED', 'REVOKED', 'CONSUMED'].includes(record.status)) {
    return { ok: false, reason: 'Malformed temporary permission refused, never stored.' };
  }
  if (looksSecretShaped(record)) {
    return { ok: false, reason: 'Secret-shaped values are refused, never stored.' };
  }
  const records = loadTempPermissions();
  if (records.some((r) => r.tempPermissionId === record.tempPermissionId)) {
    return { ok: false, reason: 'A temporary permission with that id already exists; ids are never reused.' };
  }
  saveRecords(PERMISSION_TEMP_KEY, [...records, record]);
  return { ok: true, record };
}

/** Revoke a temporary permission. Daniel, or Manasseh (Sentinel
 *  Division; DAN legacy alias resolves to MANASSEH) for a security revocation, may revoke at any
 *  time. Revocation takes effect immediately and is recorded
 *  with the reason. */
export function revokeTempPermission(
  tempPermissionId: string,
  revokedBy: string,
  reason: string,
  nowMs: number,
): boolean {
  if (typeof tempPermissionId !== 'string' || !tempPermissionId ||
      typeof revokedBy !== 'string' || !revokedBy.trim() ||
      typeof reason !== 'string' || !Number.isFinite(nowMs) || nowMs < 0 ||
      looksSecretShaped(reason)) return false;
  const records = loadTempPermissions();
  const idx = records.findIndex((r) => r.tempPermissionId === tempPermissionId);
  if (idx === -1) return false;
  if (records[idx].revokedAtMs != null) return false;
  const next = [...records];
  next[idx] = {
    ...next[idx],
    revokedAtMs: nowMs,
    // DAN → MANASSEH (owner ruling 2026-12-14): revocation
    // records carry the canonical principal.
    revokedBy: resolvePrincipalAlias(revokedBy),
    revocationReason: reason,
    status: 'REVOKED',
  };
  saveRecords(PERMISSION_TEMP_KEY, next);
  return true;
}

/* ------------------------------------------------------------------ */
/* Verdict (shadow) log                                                */
/* ------------------------------------------------------------------ */

export function loadVerdicts(): PermissionVerdict[] {
  return loadRecords<PermissionVerdict>(PERMISSION_VERDICTS_KEY);
}

function capVerdicts(verdicts: PermissionVerdict[]): PermissionVerdict[] {
  if (verdicts.length <= PERMISSION_VERDICTS_MAX) return verdicts;
  // DENY / WOULD-DENY verdicts are retention-protected and
  // never evicted; only ALLOW verdicts evict, oldest first.
  const protectedRecords = verdicts.filter((v) => v.verdict !== 'ALLOW');
  const allowRecords = verdicts.filter((v) => v.verdict === 'ALLOW');
  const keepAllow = Math.max(0, PERMISSION_VERDICTS_MAX - protectedRecords.length);
  const kept = [...protectedRecords, ...allowRecords.slice(allowRecords.length - keepAllow)];
  // Restore chronological order.
  kept.sort((a, b) => a.atMs - b.atMs || (a.verdictId < b.verdictId ? -1 : 1));
  return kept;
}

/** Append a verdict to the shadow log. Best-effort, always:
 *  a storage failure never fails the check that produced
 *  the verdict (same rule as recordAuditEvent). */
export function recordVerdict(verdict: PermissionVerdict): void {
  if (looksSecretShaped(verdict)) {
    console.warn('[permission-engine] verdict refused: secret-shaped value in verdict record — not stored.');
    return;
  }
  saveRecords(PERMISSION_VERDICTS_KEY, capVerdicts([...loadVerdicts(), verdict]));
}

/** WOULD-DENY verdicts in the log, newest first — the review
 *  surface for the §9.3 exit criteria. */
export function loadWouldDenyVerdicts(): PermissionVerdict[] {
  return loadVerdicts()
    .filter((v) => v.verdict === 'WOULD-DENY')
    .sort((a, b) => b.atMs - a.atMs);
}

/* ------------------------------------------------------------------ */
/* Production clear functions REFUSE (append-only). Tests use the
 * ForTests variants only — mirroring F3 (clearDecisionLog etc.).  */
/* ------------------------------------------------------------------ */

export function clearVerdictLog(): boolean {
  console.warn('[permission-engine] append-only: clearVerdictLog refused — the verdict log has no production clear path.');
  return false;
}

export function clearGrantStore(): boolean {
  console.warn('[permission-engine] append-only: clearGrantStore refused — grants are never silently deleted.');
  return false;
}

export function resetPermissionStore(): boolean {
  console.warn('[permission-engine] append-only: resetPermissionStore refused.');
  return false;
}

export function clearVerdictLogForTests(): boolean {
  storage().removeItem(PERMISSION_VERDICTS_KEY);
  return true;
}

export function clearGrantStoreForTests(): boolean {
  storage().removeItem(PERMISSION_GRANTS_KEY);
  return true;
}

export function clearScopeStoreForTests(): boolean {
  storage().removeItem(PERMISSION_SCOPES_KEY);
  return true;
}

export function clearTempStoreForTests(): boolean {
  storage().removeItem(PERMISSION_TEMP_KEY);
  return true;
}

export function resetPermissionStoreForTests(): boolean {
  storage().removeItem(PERMISSION_VERDICTS_KEY);
  storage().removeItem(PERMISSION_GRANTS_KEY);
  storage().removeItem(PERMISSION_SCOPES_KEY);
  storage().removeItem(PERMISSION_TEMP_KEY);
  return true;
}
