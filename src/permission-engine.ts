/* MTI6 — Permission Engine (F2 Authority, P-1 Decide + P-2 Record).
 *
 * Applied 2026-12-08 to the development branch (F2 build,
 * worktree build-b-f2). NOT pushed, NOT deployed. Enforcement
 * stays OFF — shadow/observe only. See docs/F2-PERMISSION-ENGINE.md.
 *
 * The Capability Model made executable (Constitution §3, §8;
 * MAP-PERMISSION-ENGINE.md). F2 is the hinge of the foundation:
 * STAR issues a command, the Mission Engine decomposes it, THIS
 * ENGINE decides whether each step may happen, the Audit Engine
 * records the decision, the Work Ledger holds the record.
 *
 * MODE — SHADOW / OBSERVE ONLY. Enforcement stays OFF. The gate is
 * OFF. This module NEVER blocks anything by itself: in observe mode
 * a check that would fail under enforcement returns WOULD-DENY and
 * the caller proceeds only under the governed path (Daniel's explicit
 * authorization of that specific action in his own chat turn).
 * The enforcement flip is staged, per enforcement point, and needs
 * Daniel's tap on the evidence of the shadow log (§9.3 exit
 * criteria). A flip is NEVER bundled with a deploy.
 *
 * PURITY — decide() is a pure, deterministic function over its
 * inputs: the same inputs return the same verdict, every time.
 * It reads no storage, no clock except the injected nowMs, no
 * network. Grants, scopes, and temporary permissions are passed
 * in; the store module (permission-engine-store.ts) is the only
 * part that touches storage.
 *
 * LADDER AND RANK ARE NEVER INPUTS. The 8-level capability ladder
 * (capability maturity) and the worker rank ladder (Trainee →
 * Apprentice → Certified → Trusted → Elite → Master, progression)
 * are NOT fields of a permission check. A check carrying
 * ladderLevel or rank as a top-level field is refused as malformed.
 * Changing that is a constitutional change, not an implementation
 * detail (MAP §3.4).
 *
 * FINANCIAL EXECUTION IS NEVER PERMITTED. Execute trade, move
 * funds, sign transaction, withdraw assets are never permitted to
 * any bot, Tribe principal, or worker. Approval authorizes
 * preparation and observation only. canExecuteTransaction() stays
 * false; TRANSACTIONAL is recognised to refuse, never granted.
 *
 * NO SECRETS. This module never reads, stores, logs, or returns a
 * credential value. Credentials are referenced by name/handle only
 * (MAP §7). A token VALUE passed to a check is refused as
 * malformed — checks carry token REFERENCES only.
 *
 * No grant exists in this file. Domain defaults and example
 * profiles from the MAP are POLICY TABLES the Engine checks
 * against, not grants. No actor holds any capability until F2
 * is built and Daniel grants it.
 */

import { resolvePrincipalAlias, samePrincipalId } from './principal-aliases';
import { CONSTITUTION_TRIBE_ORDER, APPROVED_ANGEL_BARE_IDS } from './principal-registry';

export const PERMISSION_VERBS = ['READ', 'WRITE', 'EXECUTE'] as const;
export type PermissionVerb = (typeof PERMISSION_VERBS)[number];

/** Verb order. A grant of READ never implies WRITE; a grant
 *  of WRITE never implies EXECUTE. A grant authorizes a check
 *  only when the grant's verb is at or above the check's verb
 *  in this order AND the grant's level is at or above the
 *  level the check requires. */
export const PERMISSION_VERB_RANK: Record<PermissionVerb, number> = {
  READ: 1,
  WRITE: 2,
  EXECUTE: 3,
};

/** The six permission levels (Capability Model §8.2). OWNER_ONLY
 *  stands apart — it is not a step a bot can climb to. */
export const PERMISSION_LEVELS = [
  'NONE',
  'READ',
  'READ_WRITE',
  'READ_WRITE_APPROVAL',
  'EXECUTE_APPROVAL',
  'OWNER_ONLY',
] as const;
export type PermissionLevel = (typeof PERMISSION_LEVELS)[number];

/** Ordered by risk. OWNER_ONLY is the top of the order and the
 *  only level no non-owner actor can ever hold. */
export const PERMISSION_LEVEL_RANK: Record<PermissionLevel, number> = {
  NONE: 0,
  READ: 1,
  READ_WRITE: 2,
  READ_WRITE_APPROVAL: 3,
  EXECUTE_APPROVAL: 4,
  OWNER_ONLY: 5,
};

export const PERMISSION_DOMAINS = [
  'github',
  'netlify',
  'encyclopedia',
  'browser-automation',
  'money-movement',
  'knowledge-systems',
  'infrastructure',
  'default',
] as const;
export type PermissionDomain = (typeof PERMISSION_DOMAINS)[number];

/** Domain defaults (MAP §2.3). The default is the starting
 *  permission for a domain, not a grant — and the default is
 *  itself a decision the Engine records, so "allowed by
 *  default" is never silent. Money Movement at OWNER_ONLY is
 *  the wall, not the door. */
export const DOMAIN_DEFAULT_LEVEL: Record<PermissionDomain, PermissionLevel> = {
  default: 'READ',
  github: 'READ',
  netlify: 'READ',
  encyclopedia: 'READ',
  'browser-automation': 'READ',
  'knowledge-systems': 'READ_WRITE',
  infrastructure: 'READ_WRITE_APPROVAL',
  'money-movement': 'OWNER_ONLY',
};

/** The one browser capability the F2 Matrix revision permits
 *  (Daniel, 2026-12-08): Stage 0 governed read-only
 *  `browser.fetch` under the Browser Manager 7-step gate.
 *  NAVIGATE / CLICK / TYPE, sign-in, forms, and submissions
 *  remain refused outright (Stage 1/2, F6). Daniel enabled
 *  the class in SHADOW / OBSERVE only (2026-12-08 08:34 EST):
 *  verdicts recorded, execution withheld, no live fetch. */
export const STAGE_0_BROWSER_FETCH_CAPABILITY = 'browser-fetch' as const;

/** Exact Stage 0 check shape. Anything browser-shaped that
 *  does not match every part — actor, verb, domain, resource,
 *  five-part scope, mission binding, calling component — is
 *  not the permitted read and is refused. The gate presents
 *  owner/star; a browser-session actor is admitted only on
 *  this same path, never with authority of its own. */
export function isStage0BrowserFetchCheck(
  input: PermissionCheckInput,
  capabilityName?: string,
): boolean {
  if (!['owner', 'star', 'browser-session'].includes(input.actor.kind)) return false;
  if (!input.actor.id || !input.actor.id.trim()) return false;
  if (input.verb !== 'READ' || input.domain !== 'browser-automation') return false;
  if (capabilityName !== undefined && capabilityName !== STAGE_0_BROWSER_FETCH_CAPABILITY) return false;
  if (input.resource?.kind !== STAGE_0_BROWSER_FETCH_CAPABILITY || !input.resource.id.trim()) return false;
  if (input.context?.callingComponent !== 'Browser Manager') return false;
  const scope = input.scope;
  if (!scope) return false;
  if (scope.actor.kind !== input.actor.kind || !samePrincipalId(scope.actor.id ?? null, input.actor.id ?? null)) return false;
  if (!scope.toolSet.includes(STAGE_0_BROWSER_FETCH_CAPABILITY)) return false;
  if (!scope.accessKinds.includes('READ')) return false;
  if (scope.accessKinds.includes('WRITE') || scope.accessKinds.includes('EXECUTE')) return false;
  const bound = input.context?.missionId ?? input.context?.workId ?? null;
  if (!scope.missionBinding || scope.missionBinding !== bound) return false;
  return true;
}

export const WRITE_CATEGORIES = ['knowledge', 'infrastructure', 'account', 'financial'] as const;
export type WriteCategory = (typeof WRITE_CATEGORIES)[number];

/** Owner-gated classes (MAP §2.8). Never granted by the Engine,
 *  under any level, to any actor other than Daniel, per specific
 *  action, in his own chat turn. */
export const OWNER_GATED_CLASSES = [
  'production-deploy',
  'main-merge',
  'secrets',
  'auth',
  'spending',
  'paid-plans',
  'wallet',
  'tx-signing',
  'financial-execution',
  'destructive-migrations',
  'disabling-security',
] as const;
export type OwnerGatedClass = (typeof OWNER_GATED_CLASSES)[number];

/** The seven-word legacy vocabulary (src/permissions.ts) mapped
 *  onto the six-level scale (MAP OQ-6). PROPOSED mapping — the
 *  mapping itself needs Daniel's review; it is a named table
 *  here, every word maps to exactly one level, and the mapping
 *  is tested, not assumed. No word is mapped by guesswork:
 *  - ASSISTED → READ_WRITE_APPROVAL is the judgement call: in
 *    the legacy vocabulary ASSISTED means the bot acts only
 *    with a human in the loop, which is a per-use human
 *    approval. The alternative (READ_WRITE) is named in
 *    docs/F2-PERMISSION-ENGINE.md; if Daniel rules the other
 *    way, this one line changes and the test changes with it.
 *  - TRANSACTIONAL → NONE: recognised-to-refuse, never
 *    granted. It does NOT map to OWNER_ONLY — that would wrongly
 *    suggest Daniel could grant it through the Engine.
 *  - UNAVAILABLE → NONE. */
export const LEGACY_PERMISSION_WORDS = [
  'INFORMATIONAL',
  'NAVIGATIONAL',
  'READ_ONLY',
  'ASSISTED',
  'APPROVAL_REQUIRED',
  'TRANSACTIONAL',
  'UNAVAILABLE',
] as const;
export type LegacyPermissionWord = (typeof LEGACY_PERMISSION_WORDS)[number];

export const LEGACY_WORD_TO_LEVEL: Record<LegacyPermissionWord, PermissionLevel> = {
  INFORMATIONAL: 'READ',
  NAVIGATIONAL: 'READ',
  READ_ONLY: 'READ',
  ASSISTED: 'READ_WRITE_APPROVAL',
  APPROVAL_REQUIRED: 'READ_WRITE_APPROVAL',
  TRANSACTIONAL: 'NONE',
  UNAVAILABLE: 'NONE',
};

export function mapLegacyPermissionWord(word: unknown): PermissionLevel | null {
  if (typeof word !== 'string') return null;
  const hit = (LEGACY_PERMISSION_WORDS as readonly string[]).includes(word);
  return hit ? LEGACY_WORD_TO_LEVEL[word as LegacyPermissionWord] : null;
}

/* ------------------------------------------------------------------ */
/* Actors                                                              */
/* ------------------------------------------------------------------ */

/** Actor kinds the Engine recognises. 'citizen' and 'division'
 *  are listed only so a check naming one is refused as
 *  malformed with the reason named, instead of falling through
 *  to unknown-actor. 'automations' is not placed in the
 *  Constitution — until Daniel rules there is no Automations
 *  actor kind and a check naming one is denied as
 *  unknown-actor (MAP §5.8). */
export const ACTOR_KINDS = [
  'owner',
  'star',
  'principal',
  'angel',
  'worker',
  'micro-worker',
  'supervisor',
  'screen',
  'browser-session',
  'citizen',
  'division',
  'automations',
] as const;
export type ActorKind = (typeof ACTOR_KINDS)[number];

export interface ActorRef {
  kind: ActorKind;
  /** Tribe principal id, worker id, angel id, screen id, or
   *  session id, as the kind requires. */
  id?: string | null;
  /** Parent Tribe principal id, for worker / micro-worker actors. */
  parentPrincipalId?: string | null;
  /** F1 session reference (sid), bound to the token/session
   *  that authorized the call — never a self-asserted string.
   *  Null when the actor was not resolved from F1. */
  sessionRef?: string | null;
  /** F1 token reference (jti), never the token value. */
  tokenRef?: string | null;
}

/** The canonical Twelve Tribes. MANASSEH is the canonical
 *  Tribe principal (owner ruling 2026-12-14); DAN is a legacy
 *  alias resolved DAN → MANASSEH via src/principal-aliases.ts
 *  before any permission or audit record — one profile, one
 *  audit trail, no duplicate principals. */
/* Constitution §4.3 order — single home principal-registry
 * (same 12 identities as CANONICAL_TRIBE, function order). */
export const CANONICAL_TRIBE_PRINCIPALS = CONSTITUTION_TRIBE_ORDER;

/** The ratified Angel roster (Constitution §15.3). Angels hold
 *  no capability until Daniel rules (RQ5): until then an Angel
 *  actor is denied as unknown-actor, exactly as the router
 *  does today, and the denial is recorded. */
/* Derived from ANGEL_REGISTRY via principal-registry —
 * approved Angels only, registry order. */
export const ANGEL_IDS: readonly string[] = APPROVED_ANGEL_BARE_IDS;

/* ------------------------------------------------------------------ */
/* Checks, scopes, grants, temporary permissions                       */
/* ------------------------------------------------------------------ */

export interface ResourceRef {
  kind: string;
  /** Resource identifier BY REFERENCE — never a secret-shaped
   *  value, never a credential value. */
  id: string;
}

export interface ScopeRef {
  scopeId: string;
  /** Five-part scope (MAP §3.3): actor, tool set, access
   *  kinds, mission/task binding, time bound. */
  actor: ActorRef;
  toolSet: string[];
  accessKinds: string[];
  missionBinding: string | null;
  /** ms since epoch. Scopes end at mission terminal, even if
   *  notAfterMs has not passed. */
  notBeforeMs?: number | null;
  notAfterMs?: number | null;
}

export type AuthorityKind =
  | 'owner-session'
  | 'grant'
  | 'approval-card'
  | 'temp-permission'
  | 'domain-default'
  | 'none';

export interface AuthorityRef {
  kind: AuthorityKind;
  /** Grant id, approval-card ref, tempPermissionId, or
   *  token REFERENCE (jti). Never a token value, never a
   *  credential value. */
  ref?: string | null;
}

export interface CheckContext {
  /** Work Item (workId) the action belongs to, or null where
   *  it belongs to no Work Item — the absence is recorded,
   *  not left blank. */
  workId?: string | null;
  missionId?: string | null;
  /** Calling component: Mission Engine, Work Ledger, Browser
   *  Manager, Knowledge Layer, and the rest. */
  callingComponent?: string | null;
  /** Estimated cost, never presented as measured. */
  costEstimate?: { amount: number | null; currency: string; basis: string } | null;
  /** Owner-gated class this action falls under, if any. */
  ownerGatedClass?: OwnerGatedClass | null;
  /** Division recorded as assigned (Liquidity/DEX ambiguity
   *  is carried, not dropped — MAP §5.5). */
  division?: string | null;
  divisionNote?: string | null;
}

/** The eight check inputs (MAP §3.1). Exactly one verb.
 *  OWNER is not a verb a check can request. */
export interface PermissionCheckInput {
  actor: ActorRef;
  verb: PermissionVerb;
  domain: PermissionDomain;
  resource?: ResourceRef | null;
  /** Required for WRITE checks. */
  writeCategory?: WriteCategory | null;
  scope?: ScopeRef | null;
  authority?: AuthorityRef | null;
  context?: CheckContext | null;
}

export interface PermissionGrant {
  grantId: string;
  actor: ActorRef;
  verb: PermissionVerb;
  domain: PermissionDomain;
  /** Null = domain-wide grant. A resource-scoped grant
   *  authorizes only that resource. */
  resource?: ResourceRef | null;
  writeCategory?: WriteCategory | null;
  level: PermissionLevel;
  /** 'owner' only. STAR may propose, never grant. A grant
   *  record with grantedBy !== 'owner' is refused at the
   *  recording step. */
  grantedBy: 'owner';
  scopeId?: string | null;
  grantedAtMs: number;
  expiresAtMs?: number | null;
  revokedAtMs?: number | null;
  revocationReason?: string | null;
}

/** Temporary permission record (MAP §6.2). Scoped,
 *  time-boxed, revocable, audit-logged. */
export interface TemporaryPermission {
  tempPermissionId: string;
  actor: ActorRef;
  verb: PermissionVerb;
  domain: PermissionDomain;
  /** Required — there are no domain-wide temporary
   *  permissions. */
  resource: ResourceRef;
  writeCategory?: WriteCategory | null;
  /** Required — a temporary permission without a mission
   *  binding is refused at creation. */
  missionBinding: string;
  grantedBy: 'owner';
  grantedAtMs: number;
  /** Required — a temporary permission without an expiry is
   *  refused at creation. */
  expiresAtMs: number;
  scopeId: string;
  revokedAtMs?: number | null;
  revokedBy?: string | null;
  revocationReason?: string | null;
  status: 'ACTIVE' | 'EXPIRED' | 'REVOKED' | 'CONSUMED';
}

/** Token delegation (MAP §6.4). Short-lived, scope-bound,
 *  single-purpose tokens issued server-side, revocable, never
 *  stored in the browser, never visible to the worker. The
 *  Engine checks the token REFERENCE, never a token value. */
export interface DelegatedTokenRef {
  /** Token reference (jti-style handle), never the value. */
  tokenRef: string;
  tempPermissionId: string;
  expiresAtMs: number;
  revoked: boolean;
}

/** Engine configuration. The two maxima (OQ-5) are named,
 *  configurable values with NO default silently assumed: a
 *  temporary permission whose time box exceeds the configured
 *  maximum is refused, and creation is refused outright when
 *  the maxima are not configured. Proposed values for
 *  Daniel's review are in docs/F2-PERMISSION-ENGINE.md. */
export interface PermissionEngineConfig {
  mode: 'observe' | 'enforce';
  /** Maximum lifetime of a temporary permission, ms. */
  tempPermissionMaxMs?: number | null;
  /** Maximum lifetime of a delegated token, ms. */
  tokenMaxMs?: number | null;
  /** Supervisor group bound (OQ-8): how many workers one
   *  supervisor coordinates before the Tribe splits the
   *  group. No default silently assumed. */
  supervisorGroupBound?: number | null;
  /** Injected clock (ms since epoch) for determinism and
   *  tests. Defaults to Date.now(). */
  nowMs?: number | null;
}

export type Verdict = 'ALLOW' | 'DENY' | 'WOULD-DENY';

/** Closed denial-reason vocabulary. A refusal without a
 *  reason is incomplete. */
export const DENIAL_REASONS = [
  'unknown-actor',
  'malformed-check',
  'angel-actor-unruled',
  'automations-actor-unplaced',
  'citizen-not-an-actor',
  'division-not-an-actor',
  'owner-gated-class',
  'money-movement-owner-only',
  'financial-execution-never-permitted',
  'scope-mismatch',
  'scope-expired',
  'scope-mission-terminal',
  'level-insufficient',
  'approval-required',
  'grant-not-owner',
  'grant-expired',
  'grant-revoked',
  'temp-permission-mismatch',
  'temp-permission-expired',
  'temp-permission-revoked',
  'temp-permission-mission-terminal',
  'temp-permission-invalid',
  'token-expired',
  'token-revoked',
  'token-value-not-reference',
  'token-unknown',
  'ladder-or-rank-not-an-input',
  'capability-no-permission-class',
  'self-read-deferred',
  'session-unresolved',
  'supervisor-bound-unruled',
  'supervisor-bound-exceeded',
] as const;
export type DenialReason = (typeof DENIAL_REASONS)[number];

/** The 8-field call envelope (MAP §4.1). */
export interface CallEnvelope {
  who: { kind: string; id: string | null; sessionRef: string | null; tokenRef: string | null };
  whichBot: string | null;
  whatTask: string | null;
  whichCapability: { domain: string; verb: string; category: string | null };
  whichData: { kind: string; id: string } | null;
  whatAuthority: { kind: AuthorityKind; ref: string | null };
  whatCost: { amount: number | null; currency: string; basis: string };
  whatResult: { verdict: Verdict; rule: string; proceeded: boolean };
}

export interface PermissionVerdict {
  verdictId: string;
  atMs: number;
  mode: 'observe' | 'enforce';
  verdict: Verdict;
  /** Null on ALLOW. */
  reason: DenialReason | null;
  /** The rule that decided it, in words. */
  detail: string;
  levelHeld: PermissionLevel;
  levelRequired: PermissionLevel;
  /** The failed scope part, if the scope rule decided it. */
  scopePartFailed?: 'actor' | 'tool-set' | 'access-kinds' | 'mission-binding' | 'time-bound' | null;
  /** Owner-gated class, if one decided it. */
  ownerGatedClass?: OwnerGatedClass | null;
  envelope: CallEnvelope;
}

/* ------------------------------------------------------------------ */
/* Pure helpers                                                        */
/* ------------------------------------------------------------------ */

export function isOwnerActor(actor: ActorRef): boolean {
  return actor.kind === 'owner';
}

/** The level a check requires, from verb + domain + write
 *  category. Financial WRITE is preparation only and needs
 *  an approval card; the EXECUTE verbs (execute trade, move
 *  funds, sign, withdraw) are not a level at all — they are
 *  refused outright as owner-gated (see decide()). */
export function requiredLevelFor(
  verb: PermissionVerb,
  domain: PermissionDomain,
  writeCategory: WriteCategory | null,
): PermissionLevel {
  if (domain === 'money-movement') return 'OWNER_ONLY';
  if (verb === 'READ') return 'READ';
  if (verb === 'EXECUTE') return 'EXECUTE_APPROVAL';
  // WRITE
  if (writeCategory === 'financial') return 'READ_WRITE_APPROVAL';
  if (writeCategory === 'infrastructure') return 'READ_WRITE_APPROVAL';
  if (writeCategory === 'account') return 'READ_WRITE';
  return 'READ_WRITE';
}

/** Approval-card ref required when the required level is an
 *  approval level and the actor is not the owner. */
export function approvalRequiredFor(level: PermissionLevel, actor: ActorRef): boolean {
  if (isOwnerActor(actor)) return false;
  return level === 'READ_WRITE_APPROVAL' || level === 'EXECUTE_APPROVAL';
}

/** A token VALUE looks like a JWT (three base64url segments)
 *  or is otherwise a bearer-shaped string. Checks carry
 *  token REFERENCES only — a value is refused as malformed.
 *  This is a shape test, never a credential read: the value
 *  is not logged, not stored, not returned. */
export function looksLikeTokenValue(value: string): boolean {
  if (typeof value !== 'string' || value.length === 0) return false;
  const parts = value.split('.');
  if (parts.length === 3 && parts.every((p) => p.length > 0)) return true;
  // Session/token handles minted by F1 carry these prefixes;
  // a VALUE is the long token itself, not the handle.
  if (value.startsWith('ses_') || value.startsWith('jti_')) return false;
  return value.length >= 64;
}

/** Resolve legacy principal aliases (DAN → MANASSEH) in an
 *  actor reference. Owner ruling 2026-12-14. */
export function canonicalActorRef(actor: ActorRef): ActorRef {
  return {
    ...actor,
    id: actor.kind === 'principal' ? resolvePrincipalAlias(actor.id ?? null) : actor.id,
    parentPrincipalId: resolvePrincipalAlias(actor.parentPrincipalId ?? null),
  };
}

export function actorLabel(actor: ActorRef): string {
  const id = actor.id ?? null;
  return id ? `${actor.kind}:${id}` : actor.kind;
}

function verdictIdFor(nowMs: number, counter: number): string {
  return `verdict-${nowMs.toString(36)}-${counter.toString(36)}`;
}

let verdictCounter = 0;

function buildVerdict(
  input: PermissionCheckInput,
  config: PermissionEngineConfig,
  nowMs: number,
  outcome: { verdict: Verdict; reason: DenialReason | null; detail: string },
  levelHeld: PermissionLevel,
  levelRequired: PermissionLevel,
  extra: Partial<PermissionVerdict> = {},
): PermissionVerdict {
  verdictCounter += 1;
  const proceeded = outcome.verdict === 'ALLOW' || outcome.verdict === 'WOULD-DENY';
  const authority = input.authority ?? { kind: 'none' as AuthorityKind, ref: null };
  return {
    verdictId: verdictIdFor(nowMs, verdictCounter),
    atMs: nowMs,
    mode: config.mode,
    verdict: outcome.verdict,
    reason: outcome.reason,
    detail: outcome.detail,
    levelHeld,
    levelRequired,
    scopePartFailed: extra.scopePartFailed ?? null,
    ownerGatedClass: extra.ownerGatedClass ?? null,
    envelope: {
      who: {
        kind: input.actor.kind,
        id: input.actor.id ?? null,
        sessionRef: input.actor.sessionRef ?? null,
        tokenRef: input.actor.tokenRef ?? null,
      },
      whichBot: input.actor.kind === 'star' ? 'star' : (input.actor.id ?? null),
      whatTask: input.context?.workId ?? input.context?.missionId ?? null,
      whichCapability: {
        domain: input.domain,
        verb: input.verb,
        category: input.writeCategory ?? null,
      },
      whichData: input.resource ? { kind: input.resource.kind, id: input.resource.id } : null,
      whatAuthority: { kind: authority.kind, ref: authority.ref ?? null },
      whatCost: input.context?.costEstimate ?? {
        amount: null,
        currency: 'USD',
        basis: 'estimate — no measured spend',
      },
      whatResult: {
        verdict: outcome.verdict,
        rule: outcome.reason ?? 'allowed',
        proceeded,
      },
    },
  };
}

/** In observe mode there is no code path that returns DENY
 *  and blocks: a would-be DENY is returned as WOULD-DENY.
 *  In enforce mode the same failure is a DENY. The mode is
 *  recorded on the verdict either way, so the shadow log is
 *  directly comparable to the enforcement log. */
function denyForMode(
  mode: 'observe' | 'enforce',
): Verdict {
  return mode === 'observe' ? 'WOULD-DENY' : 'DENY';
}

/* ------------------------------------------------------------------ */
/* Scope                                                               */
/* ------------------------------------------------------------------ */

export interface ScopeCheck {
  ok: boolean;
  failedPart: 'actor' | 'tool-set' | 'access-kinds' | 'mission-binding' | 'time-bound' | null;
  detail: string;
}

/** The five-part scope match (MAP §3.3). Every part must pass.
 *  `missionTerminal` is true once the bound mission has reached
 *  a terminal state — scopes end at mission terminal even if
 *  the time bound has not passed. */
export function checkScope(
  scope: ScopeRef,
  input: PermissionCheckInput,
  opts: { nowMs: number; missionTerminal: boolean; capabilityName: string },
): ScopeCheck {
  if (scope.actor.kind !== input.actor.kind || !samePrincipalId(scope.actor.id ?? null, input.actor.id ?? null)) {
    return { ok: false, failedPart: 'actor', detail: 'The scope belongs to a different actor; a scope does not transfer between workers.' };
  }
  if (!scope.toolSet.includes(opts.capabilityName)) {
    return { ok: false, failedPart: 'tool-set', detail: `The capability '${opts.capabilityName}' is outside the scope's tool set.` };
  }
  const accessKind = input.verb;
  if (!scope.accessKinds.includes(accessKind)) {
    return { ok: false, failedPart: 'access-kinds', detail: `The scope does not include ${accessKind}; a scope naming READ does not authorize a WRITE check.` };
  }
  const bound = input.context?.missionId ?? input.context?.workId ?? null;
  if (scope.missionBinding !== bound) {
    return { ok: false, failedPart: 'mission-binding', detail: 'The check is bound to a different mission/task than the scope.' };
  }
  if (opts.missionTerminal) {
    return { ok: false, failedPart: 'time-bound', detail: 'The scope ended at mission terminal.' };
  }
  if (opts.nowMs < (scope.notBeforeMs ?? Number.NEGATIVE_INFINITY)) {
    return { ok: false, failedPart: 'time-bound', detail: 'The check falls before the scope time bound.' };
  }
  if (opts.nowMs > (scope.notAfterMs ?? Number.POSITIVE_INFINITY)) {
    return { ok: false, failedPart: 'time-bound', detail: 'The check falls after the scope time bound.' };
  }
  return { ok: true, failedPart: null, detail: 'Scope matches on all five parts.' };
}

/** Scopes narrow tighten-only. Widening means revoke plus
 *  re-grant, never silent expansion. This pure check says
 *  whether `next` is a narrowing of `prev`; a widening is
 *  refused as a new grant. */
export function isScopeNarrowing(prev: ScopeRef, next: ScopeRef): boolean {
  if (!samePrincipalId(next.actor.id ?? null, prev.actor.id ?? null) || next.actor.kind !== prev.actor.kind) return false;
  if (!next.toolSet.every((t) => prev.toolSet.includes(t))) return false;
  if (!next.accessKinds.every((a) => prev.accessKinds.includes(a))) return false;
  if (next.missionBinding !== prev.missionBinding) return false;
  const prevFrom = prev.notBeforeMs ?? Number.NEGATIVE_INFINITY;
  const nextFrom = next.notBeforeMs ?? Number.NEGATIVE_INFINITY;
  const prevTo = prev.notAfterMs ?? Number.POSITIVE_INFINITY;
  const nextTo = next.notAfterMs ?? Number.POSITIVE_INFINITY;
  return nextFrom >= prevFrom && nextTo <= prevTo;
}

/* ------------------------------------------------------------------ */
/* Temporary permissions                                               */
/* ------------------------------------------------------------------ */

export type TempPermissionCreation =
  | { ok: true; record: TemporaryPermission }
  | { ok: false; reason: DenialReason; detail: string };

/** Create a temporary permission record. Refuses, with the
 *  reason named: no expiry, no resource, no mission binding,
 *  Financial category, OWNER_ONLY domain, owner-gated class,
 *  a time box past the configured maximum, or maxima not
 *  configured at all (OQ-5 — no default silently assumed). */
export function createTemporaryPermission(
  draft: Omit<TemporaryPermission, 'status'>,
  config: PermissionEngineConfig,
): TempPermissionCreation {
  if (!draft.resource || typeof draft.resource.id !== 'string' || draft.resource.id.length === 0) {
    return { ok: false, reason: 'temp-permission-invalid', detail: 'A temporary permission without a resource is refused at creation — there are no domain-wide temporary permissions.' };
  }
  if (!draft.missionBinding) {
    return { ok: false, reason: 'temp-permission-invalid', detail: 'A temporary permission without a mission binding is refused at creation.' };
  }
  if (!draft.expiresAtMs || !Number.isFinite(draft.expiresAtMs)) {
    return { ok: false, reason: 'temp-permission-invalid', detail: 'A temporary permission without an expiry is refused at creation.' };
  }
  if (draft.writeCategory === 'financial') {
    return { ok: false, reason: 'temp-permission-invalid', detail: 'There is no temporary Financial Write — Financial is refused at creation.' };
  }
  if (draft.domain === 'money-movement') {
    return { ok: false, reason: 'temp-permission-invalid', detail: 'A temporary permission may not name an OWNER_ONLY domain.' };
  }
  if (draft.grantedBy !== 'owner') {
    return { ok: false, reason: 'grant-not-owner', detail: 'STAR may propose a temporary permission, never grant one. Grants carry grantedBy: owner and nothing else.' };
  }
  if (config.tempPermissionMaxMs == null) {
    return { ok: false, reason: 'temp-permission-invalid', detail: 'The temporary-permission maximum lifetime is not configured (OQ-5, unruled) — creation is refused rather than assuming a default.' };
  }
  const nowMs = config.nowMs ?? Date.now();
  if (draft.expiresAtMs - nowMs > config.tempPermissionMaxMs) {
    return { ok: false, reason: 'temp-permission-invalid', detail: `The time box exceeds the configured temporary-permission maximum (${config.tempPermissionMaxMs} ms).` };
  }
  if (draft.expiresAtMs <= nowMs) {
    return { ok: false, reason: 'temp-permission-invalid', detail: 'The temporary permission already expired at creation.' };
  }
  // DAN → MANASSEH: records are born canonical (2026-12-14).
  return { ok: true, record: { ...draft, actor: canonicalActorRef(draft.actor), status: 'ACTIVE' } };
}

/** Derive the status of a temporary permission at `nowMs`.
 *  Derived, never hand-edited. */
export function tempPermissionStatusAt(
  record: TemporaryPermission,
  nowMs: number,
): TemporaryPermission['status'] {
  if (record.revokedAtMs != null) return 'REVOKED';
  if (nowMs >= record.expiresAtMs) return 'EXPIRED';
  return record.status === 'CONSUMED' ? 'CONSUMED' : 'ACTIVE';
}

/* ------------------------------------------------------------------ */
/* Grants                                                              */
/* ------------------------------------------------------------------ */

export type GrantRecording =
  | { ok: true; grant: PermissionGrant }
  | { ok: false; reason: DenialReason; detail: string };

/** Validate a grant for recording. The Engine checks whether
 *  a grant may be recorded for an actor at all — a grant
 *  record for an actor kind that cannot hold that level (an
 *  OWNER_ONLY grant for a worker) is refused at the recording
 *  step. */
export function validateGrantForRecording(grant: PermissionGrant): GrantRecording {
  if (grant.grantedBy !== 'owner') {
    return { ok: false, reason: 'grant-not-owner', detail: 'Grants come from Daniel only. STAR may propose, never grant; the Engine may enforce, never grant.' };
  }
  if (grant.level === 'OWNER_ONLY' && grant.actor.kind !== 'owner') {
    return { ok: false, reason: 'grant-not-owner', detail: 'OWNER_ONLY is Daniel only. No bot, Tribe principal, worker, screen, or session holds this.' };
  }
  if (grant.actor.kind === 'citizen' || grant.actor.kind === 'division') {
    return { ok: false, reason: 'malformed-check', detail: 'A Citizen holds no permissions and a Division holds no permissions; neither can be granted one.' };
  }
  if (grant.actor.kind === 'angel') {
    return { ok: false, reason: 'angel-actor-unruled', detail: 'Angels hold no capability until Daniel rules (RQ5). No grant is recorded for an Angel actor.' };
  }
  if (
    grant.actor.kind === 'browser-session' &&
    !(
      grant.verb === 'READ' &&
      grant.domain === 'browser-automation' &&
      grant.resource?.kind === STAGE_0_BROWSER_FETCH_CAPABILITY &&
      PERMISSION_LEVEL_RANK[grant.level] <= PERMISSION_LEVEL_RANK.READ
    )
  ) {
    return { ok: false, reason: 'owner-gated-class', detail: 'A browser-session grant may name only the Stage 0 governed read-only browser.fetch path. NAVIGATE / CLICK / TYPE, sign-in, forms, and submissions remain refused outright.' };
  }
  return { ok: true, grant: { ...grant, actor: canonicalActorRef(grant.actor) } };
}

/** Resolve the level an actor holds in a domain: the highest
 *  applicable live grant, else the domain default. A grant
 *  applies when actor, domain, verb, and (where scoped)
 *  resource all match and it is neither expired nor revoked. */
export function resolveHeldLevel(
  grants: PermissionGrant[],
  input: PermissionCheckInput,
  nowMs: number,
): { level: PermissionLevel; grant: PermissionGrant | null; grantState: 'live' | 'expired' | 'revoked' | 'none'; deadGrant: PermissionGrant | null; deadState: 'expired' | 'revoked' | null } {
  let best: PermissionGrant | null = null;
  let deadGrant: PermissionGrant | null = null;
  let deadState: 'expired' | 'revoked' | null = null;
  for (const grant of grants) {
    if (grant.actor.kind !== input.actor.kind) continue;
    if (!samePrincipalId(grant.actor.id ?? null, input.actor.id ?? null)) continue;
    if (grant.domain !== input.domain) continue;
    // Verb separation (§2.1): a grant of READ never implies
    // WRITE; a grant of WRITE never implies EXECUTE. The
    // grant's verb must be at or above the check's verb.
    if (PERMISSION_VERB_RANK[grant.verb] < PERMISSION_VERB_RANK[input.verb]) continue;
    if (grant.resource && input.resource && grant.resource.id !== input.resource.id) continue;
    if (grant.resource && !input.resource) continue;
    if (grant.writeCategory && input.writeCategory && grant.writeCategory !== input.writeCategory) continue;
    if (grant.revokedAtMs != null) { if (!deadGrant) { deadGrant = grant; deadState = 'revoked'; } continue; }
    if (grant.expiresAtMs != null && nowMs >= grant.expiresAtMs) { if (!deadGrant) { deadGrant = grant; deadState = 'expired'; } continue; }
    if (!best || PERMISSION_LEVEL_RANK[grant.level] > PERMISSION_LEVEL_RANK[best.level]) best = grant;
  }
  if (best) return { level: best.level, grant: best, grantState: 'live', deadGrant, deadState };
  if (deadGrant && deadState === 'revoked') return { level: DOMAIN_DEFAULT_LEVEL[input.domain], grant: null, grantState: 'revoked', deadGrant, deadState };
  if (deadGrant && deadState === 'expired') return { level: DOMAIN_DEFAULT_LEVEL[input.domain], grant: null, grantState: 'expired', deadGrant, deadState };
  return { level: DOMAIN_DEFAULT_LEVEL[input.domain], grant: null, grantState: 'none', deadGrant: null, deadState: null };
}

/* ------------------------------------------------------------------ */
/* Audit reads (Recall Q1/Q2/Q2a ruled Dec 14, 2026; Q3 unruled)      */
/* ------------------------------------------------------------------ */

/** The audit-record identity a Q2 check needs: who acted and
 *  who/what was targeted, as recorded. Structural — the
 *  Permission Engine does not import the audit store. */
export interface AuditRecordRef {
  actor: { kind: string; principalId?: string; angelId?: string; workerId?: string };
  target: {
    kind: string;
    principalId?: string;
    parentPrincipalId?: string;
    alertId?: string;
  };
}

/** Whether an actor may read an audit record (Recall Q2:
 *  own audit records only — actor or target; Q2a approval
 *  fields shown as recorded by the read surface). Owner and
 *  STAR read the trail. A principal/Angel may read a record
 *  only when it is their own (actor or target); without a
 *  record ref there is nothing own to read, so the check
 *  denies without revealing any record identity. A worker
 *  self-read stays denied: Q3 (worker recall) is unruled
 *  and untouched. Angel target-ownership via assigned
 *  alerts is resolved by the Knowledge Layer read surface
 *  (readOwnAuditTrail), which holds the assignment store. */
export function checkAuditRead(
  actor: ActorRef,
  record?: AuditRecordRef | null,
): { allowed: boolean; reason: DenialReason | null; detail: string } {
  if (actor.kind === 'owner') {
    return { allowed: true, reason: null, detail: 'The owner reads the audit trail.' };
  }
  if (actor.kind === 'star') {
    return { allowed: true, reason: null, detail: 'STAR reads the audit trail to report, not to grant.' };
  }
  if (actor.kind === 'principal' && actor.id && record) {
    const ownActor =
      record.actor.kind === 'principal' &&
      samePrincipalId(record.actor.principalId ?? null, actor.id);
    const ownTarget =
      (record.target.kind === 'principal' &&
        samePrincipalId(record.target.principalId ?? null, actor.id)) ||
      (record.target.kind === 'worker' &&
        samePrincipalId(record.target.parentPrincipalId ?? null, actor.id));
    if (ownActor || ownTarget) {
      return {
        allowed: true,
        reason: null,
        detail: 'Own audit record (Recall Q2 — actor or target); approval fields shown as recorded (Q2a).',
      };
    }
  }
  if (actor.kind === 'angel' && actor.id && record) {
    if (record.actor.kind === 'angel' && record.actor.angelId === actor.id) {
      return {
        allowed: true,
        reason: null,
        detail: 'Own audit record (Recall Q2 — actor); approval fields shown as recorded (Q2a).',
      };
    }
  }
  if (actor.kind === 'worker' || actor.kind === 'micro-worker') {
    return { allowed: false, reason: 'self-read-deferred', detail: 'Worker audit self-reads stay denied — Recall Q3 (worker recall) is unruled and untouched.' };
  }
  return { allowed: false, reason: 'self-read-deferred', detail: 'Audit reads are own-records only (Recall Q1/Q2 — actor or target); this record is not the actor\'s own, and no record identity is revealed.' };
}

/* ------------------------------------------------------------------ */
/* The decision function                                               */
/* ------------------------------------------------------------------ */

export interface DecideOptions {
  /** The temporary permission the check claims, if any. */
  tempPermission?: TemporaryPermission | null;
  /** The delegated token the check carries, if any — a
   *  REFERENCE, never a value. */
  delegatedToken?: DelegatedTokenRef | null;
  /** True once the bound mission has reached a terminal state. */
  missionTerminal?: boolean;
  /** Capability name for the scope tool-set match. Defaults
   *  to `${domain}:${verb}`. */
  capabilityName?: string;
  /** The permission class the capability carries in the
   *  Capability Registry, if known. A capability with no
   *  permission class is not drawable. */
  capabilityPermissionClass?: PermissionLevel | null;
  /** Current supervisor group size, for the OQ-8 bound check
   *  on supervisor assignment checks. */
  supervisorGroupSize?: number | null;
}

/**
 * Decide one permission check. Pure and deterministic: the
 * same inputs produce the same verdict. Ladder level and
 * worker rank are not inputs — a check carrying them as
 * top-level fields is refused as malformed.
 *
 * Order of rules (first failure decides, and the reason
 * names it): shape → actor → owner-gated class → financial
 * execution → money movement → token → scope → temporary
 * permission → level → approval.
 *
 * In observe mode a failure returns WOULD-DENY and nothing
 * is blocked. In enforce mode the same failure returns DENY
 * and the caller must stop. A caller that proceeds after a
 * DENY is a bypass, and a bypass is a defect.
 */
export function decide(
  input: PermissionCheckInput,
  grants: PermissionGrant[],
  config: PermissionEngineConfig,
  opts: DecideOptions = {},
): PermissionVerdict {
  // Identity canonicalization (owner ruling 2026-12-14): a DAN
  // actor or parent resolves to MANASSEH before permissions or
  // the audit envelope are written — one profile, one trail.
  if (input.actor) {
    input = {
      ...input,
      actor: canonicalActorRef(input.actor),
      ...(input.scope ? { scope: { ...input.scope, actor: canonicalActorRef(input.scope.actor) } } : {}),
    };
  }
  const nowMs = config.nowMs ?? Date.now();
  const mode = config.mode;
  const deny = denyForMode(mode);

  // The level the check requires. Computed early so every
  // verdict — including malformed ones — carries it.
  const levelRequired = requiredLevelFor(
    input.verb,
    input.domain,
    input.writeCategory ?? null,
  );

  const fail = (
    reason: DenialReason,
    detail: string,
    levelHeld: PermissionLevel,
    extra: Partial<PermissionVerdict> = {},
  ): PermissionVerdict =>
    buildVerdict(input, config, nowMs, { verdict: deny, reason, detail }, levelHeld, levelRequired, extra);

  const allow = (levelHeld: PermissionLevel, detail: string): PermissionVerdict =>
    buildVerdict(input, config, nowMs, { verdict: 'ALLOW', reason: null, detail }, levelHeld, levelRequired);

  // --- 1. Shape: exactly one verb, no ladder/rank fields. ---
  const raw = input as unknown as Record<string, unknown>;
  if ('ladderLevel' in raw || 'rank' in raw || 'capabilityLadderLevel' in raw) {
    return fail(
      'ladder-or-rank-not-an-input',
      'Ladder level and worker rank are never inputs to a permission check (MAP §3.4). A check carrying them is refused as malformed.',
      DOMAIN_DEFAULT_LEVEL[input.domain],
    );
  }
  if (!input.verb || !(PERMISSION_VERBS as readonly string[]).includes(input.verb)) {
    return fail('malformed-check', 'A check names exactly one verb: READ, WRITE, or EXECUTE. A check with no verb is refused.', DOMAIN_DEFAULT_LEVEL[input.domain]);
  }
  if (!input.actor || typeof input.actor.kind !== 'string') {
    return fail('malformed-check', 'A check names an actor. A check with no actor is refused.', DOMAIN_DEFAULT_LEVEL[input.domain]);
  }
  if (input.verb === 'WRITE' && !input.writeCategory) {
    return fail('malformed-check', 'A WRITE check names its write category: Knowledge, Infrastructure, Account, or Financial.', DOMAIN_DEFAULT_LEVEL[input.domain]);
  }
  if (input.domain === 'money-movement' && input.verb === 'WRITE' && input.writeCategory !== 'financial') {
    return fail('malformed-check', 'A Money Movement write names the Financial write category.', DOMAIN_DEFAULT_LEVEL[input.domain]);
  }
  // A token VALUE (rather than a reference) is refused as
  // malformed — and never logged, stored, or returned.
  const tokenRef = input.actor.tokenRef ?? input.authority?.ref ?? null;
  if (tokenRef !== null && looksLikeTokenValue(tokenRef)) {
    return fail('token-value-not-reference', 'A check carries a token reference, never a token value. A check carrying a token value is refused as malformed.', DOMAIN_DEFAULT_LEVEL[input.domain]);
  }

  // --- 2. Actor: who is asking. ---
  if (input.actor.kind === 'citizen') {
    return fail('citizen-not-an-actor', 'Citizens hold no permissions, spawn no workers, and do not appear in the Engine as actors.', DOMAIN_DEFAULT_LEVEL[input.domain]);
  }
  if (input.actor.kind === 'division') {
    return fail('division-not-an-actor', 'A Division does not hold its own permissions or registry entry. The actor is the worker (or the Tribe Principal); the Division is context.', DOMAIN_DEFAULT_LEVEL[input.domain]);
  }
  if (input.actor.kind === 'automations') {
    return fail('automations-actor-unplaced', 'The Automations tier is not placed in the Constitution — until Daniel rules, there is no Automations actor kind.', DOMAIN_DEFAULT_LEVEL[input.domain]);
  }
  if (!(ACTOR_KINDS as readonly string[]).includes(input.actor.kind)) {
    return fail('unknown-actor', 'An actor the Engine cannot resolve is an unknown actor, and an unknown actor is denied.', DOMAIN_DEFAULT_LEVEL[input.domain]);
  }
  if (input.actor.kind === 'angel') {
    return fail('angel-actor-unruled', 'Angels hold no capability until Daniel rules (RQ5). An Angel actor is denied as unknown-actor, exactly as the router does today.', DOMAIN_DEFAULT_LEVEL[input.domain]);
  }
  if (input.actor.kind === 'principal' && input.actor.id != null) {
    const id = resolvePrincipalAlias(input.actor.id).toLowerCase().replace(/^tribe-/, '');
    if (!(CANONICAL_TRIBE_PRINCIPALS as readonly string[]).includes(id)) {
      return fail('unknown-actor', `No Tribe principal '${input.actor.id}' is recognised.`, DOMAIN_DEFAULT_LEVEL[input.domain]);
    }
  }
  if (input.actor.kind === 'principal' && input.actor.id == null) {
    return fail('malformed-check', 'A principal check names the Tribe principal.', DOMAIN_DEFAULT_LEVEL[input.domain]);
  }
  // F1: an actor the Engine cannot resolve from F1 identity is
  // an unknown actor. A check with no session reference is
  // recorded against the best available label and marked
  // UNVERIFIED by the caller — it never counts toward the
  // exit criteria. The Engine itself denies only when the
  // actor kind cannot be resolved at all (above); the
  // session binding is enforced by the gate (F1), not here.
  // F2 Matrix revision (Daniel, 2026-12-08): Stage 0 governed
  // read-only browser.fetch is permitted under the Browser
  // Manager 7-step gate, seed allowlist only. Every other
  // browser-shaped check — NAVIGATE / CLICK / TYPE, sign-in,
  // forms, submissions, or a Stage 0 claim missing any part of
  // its exact shape — remains refused outright (Stage 1/2, F6).
  // Daniel enabled the class in SHADOW / OBSERVE only
  // (2026-12-08): the gate records WOULD_ALLOW / WOULD_DENY
  // verdicts and withholds execution. This Engine's shape
  // check is unchanged by that enablement.
  if (
    (input.actor.kind === 'browser-session' || input.domain === 'browser-automation') &&
    !isStage0BrowserFetchCheck(input, opts.capabilityName)
  ) {
    return fail('owner-gated-class', 'Browser operation beyond Stage 0 governed read-only browser.fetch is refused outright. NAVIGATE / CLICK / TYPE, sign-in, forms, and submissions remain Stage 1/2 (F6), each needing its own authorization.', DOMAIN_DEFAULT_LEVEL[input.domain], { ownerGatedClass: null });
  }

  // --- 3. Owner-gated class. Short and final: refuse, record,
  //     no fallback route, no escalation that converts a
  //     refusal into an allowance. ---
  const gatedClass = input.context?.ownerGatedClass ?? null;
  if (gatedClass && !isOwnerActor(input.actor)) {
    return fail('owner-gated-class', `Owner-gated class '${gatedClass}': only Daniel, per specific action, in his own chat turn.`, DOMAIN_DEFAULT_LEVEL[input.domain], { ownerGatedClass: gatedClass });
  }

  // --- 4. Financial execution is never permitted. ---
  if (input.domain === 'money-movement' && input.verb === 'EXECUTE' && !isOwnerActor(input.actor)) {
    return fail('financial-execution-never-permitted', 'Execute trade, move funds, sign transaction, and withdraw assets are never permitted to a bot, Tribe principal, or worker.', DOMAIN_DEFAULT_LEVEL[input.domain], { ownerGatedClass: 'financial-execution' });
  }
  if (input.domain === 'money-movement' && !isOwnerActor(input.actor)) {
    return fail('money-movement-owner-only', 'Money Movement is OWNER_ONLY by default. The Engine refuses every money-movement check from every non-owner actor before it ever looks at a grant.', DOMAIN_DEFAULT_LEVEL[input.domain]);
  }

  // --- 5. Capability Registry: a capability with no
  //     permission class is not drawable. ---
  if (opts.capabilityPermissionClass === null) {
    return fail('capability-no-permission-class', 'A capability with no permission class is not drawable. The Engine refuses the draw and records the missing class as the reason.', DOMAIN_DEFAULT_LEVEL[input.domain]);
  }

  // --- 6. Delegated token: the Engine checks the token, not
  //     the worker's word. Expired or revoked fails closed. ---
  if (opts.delegatedToken) {
    const token = opts.delegatedToken;
    if (token.revoked) {
      return fail('token-revoked', 'The delegated token was revoked with its temporary permission. Revocation takes effect immediately.', DOMAIN_DEFAULT_LEVEL[input.domain]);
    }
    if (nowMs >= token.expiresAtMs) {
      return fail('token-expired', 'The delegated token has expired. An expired token fails closed; the caller does not retry with the same token.', DOMAIN_DEFAULT_LEVEL[input.domain]);
    }
    if (!opts.tempPermission) {
      return fail('token-unknown', 'The token names a temporary permission the Engine cannot find. A check carrying an unknown token reference is denied.', DOMAIN_DEFAULT_LEVEL[input.domain]);
    }
    if (opts.tempPermission.tempPermissionId !== token.tempPermissionId) {
      return fail('token-unknown', 'The token does not belong to the temporary permission it names.', DOMAIN_DEFAULT_LEVEL[input.domain]);
    }
  }

  // --- 7. Scope: all five parts, tighten-only, ends at
  //     mission terminal. ---
  if (input.scope) {
    const capabilityName = opts.capabilityName ?? `${input.domain}:${input.verb}`;
    const scopeCheck = checkScope(input.scope, input, {
      nowMs,
      missionTerminal: opts.missionTerminal ?? false,
      capabilityName,
    });
    if (!scopeCheck.ok) {
      const reason: DenialReason =
        scopeCheck.failedPart === 'time-bound' && (opts.missionTerminal ?? false)
          ? 'scope-mission-terminal'
          : scopeCheck.failedPart === 'time-bound'
            ? 'scope-expired'
            : 'scope-mismatch';
      return fail(reason, scopeCheck.detail, DOMAIN_DEFAULT_LEVEL[input.domain], { scopePartFailed: scopeCheck.failedPart });
    }
  }

  // --- 8. Temporary permission: scoped, time-boxed,
  //     revocable, single-purpose. Partial matches do not
  //     count. ---
  if (opts.tempPermission) {
    const tp = opts.tempPermission;
    const status = tempPermissionStatusAt(tp, nowMs);
    if (status === 'REVOKED') {
      return fail('temp-permission-revoked', 'The temporary permission was revoked. A revoked permission is never re-activated; a new one must be granted.', DOMAIN_DEFAULT_LEVEL[input.domain]);
    }
    if (status === 'EXPIRED') {
      return fail('temp-permission-expired', 'The temporary permission expired. A check after expiresAt is denied, and the expiry is recorded as the reason.', DOMAIN_DEFAULT_LEVEL[input.domain]);
    }
    if (opts.missionTerminal ?? false) {
      return fail('temp-permission-mission-terminal', 'The temporary permission ended at mission terminal, even though expiresAt has not passed.', DOMAIN_DEFAULT_LEVEL[input.domain]);
    }
    const mismatch =
      tp.actor.kind !== input.actor.kind ||
      !samePrincipalId(tp.actor.id ?? null, input.actor.id ?? null) ||
      tp.verb !== input.verb ||
      tp.domain !== input.domain ||
      (input.resource ? tp.resource.id !== input.resource.id : true) ||
      (input.context?.missionId ?? input.context?.workId ?? null) !== tp.missionBinding;
    if (mismatch) {
      return fail('temp-permission-mismatch', 'A temporary permission names one actor, one verb, one domain, one resource, one mission. A check that matches on four of the five is denied.', DOMAIN_DEFAULT_LEVEL[input.domain]);
    }
    // The temporary permission authorizes exactly this check.
    // Approval still applies where the level requires it.
    if (approvalRequiredFor(levelRequired, input.actor) && input.authority?.kind !== 'approval-card' && input.authority?.kind !== 'temp-permission') {
      return fail('approval-required', `Level ${levelRequired} needs an approval card for the write. The temporary permission is not itself the approval.`, tpLevel(tp), { ownerGatedClass: null });
    }
    return allow(tpLevel(tp), 'Allowed by temporary permission (scoped, time-boxed, revocable, audit-logged).');
  }

  // --- 9. Level: held versus required. A dead grant denies
  //      only when the check CLAIMS that grant as its
  //      authority; otherwise the check is decided on the
  //      domain default (or a live grant). An expired grant
  //      is not a reason to deny work the default allows. ---
  const held = resolveHeldLevel(grants, input, nowMs);
  if (
    input.authority?.kind === 'grant' &&
    held.deadGrant &&
    input.authority.ref === held.deadGrant.grantId
  ) {
    if (held.deadState === 'revoked') {
      return fail('grant-revoked', 'The grant was revoked. Revocation is recorded; a revoked grant is never re-activated.', held.level);
    }
    return fail('grant-expired', 'The grant expired. A check claiming an expired grant is denied.', held.level);
  }
  if (isOwnerActor(input.actor)) {
    return allow('OWNER_ONLY', 'Daniel holds OWNER / OWNER_ONLY — the only ALLOW the OWNER_ONLY level ever returns.');
  }
  if (levelRequired === 'OWNER_ONLY') {
    return fail('level-insufficient', `Level OWNER_ONLY is required and the actor holds ${held.level}. OWNER_ONLY stands apart — no ladder, rank, certification, or tenure climbs to it.`, held.level);
  }
  if (PERMISSION_LEVEL_RANK[held.level] < PERMISSION_LEVEL_RANK[levelRequired]) {
    return fail('level-insufficient', `Level held ${held.level} is below level required ${levelRequired} in domain ${input.domain}.`, held.level);
  }

  // --- 10. Approval: an approval-level check without an
  //      approval-card reference is denied. ---
  if (approvalRequiredFor(levelRequired, input.actor)) {
    if (input.authority?.kind !== 'approval-card') {
      return fail('approval-required', `Level ${levelRequired} needs an approval card for this action. An EXECUTE check from STAR without an approval-card reference is a denial.`, held.level);
    }
  }

  // --- 11. Supervisor bound (OQ-8). Until Daniel rules the
  //      bound, the Engine carries it as a named, configurable
  //      value with no default silently assumed. ---
  if (input.actor.kind === 'supervisor' && opts.supervisorGroupSize != null) {
    if (config.supervisorGroupBound == null) {
      return fail('supervisor-bound-unruled', 'The supervisor group bound is unruled (OQ-8). The Engine refuses to assign beyond it rather than guessing.', held.level);
    }
    if (opts.supervisorGroupSize >= config.supervisorGroupBound) {
      return fail('supervisor-bound-exceeded', `The supervisor group is at its bound (${config.supervisorGroupBound}). Routing returns ROUTED_WITH_FALLBACK to a sibling supervisor, never a silent overfill.`, held.level);
    }
  }

  return allow(held.level, held.grant ? `Allowed by grant ${held.grant.grantId}.` : `Allowed by domain default (${DOMAIN_DEFAULT_LEVEL[input.domain]}).`);
}

/** The level a temporary permission confers for its single
 *  check: the level its verb + domain + category require. */
function tpLevel(tp: TemporaryPermission): PermissionLevel {
  return requiredLevelFor(tp.verb, tp.domain, tp.writeCategory ?? null);
}

/* ------------------------------------------------------------------ */
/* Shadow / observe helpers                                            */
/* ------------------------------------------------------------------ */

/** Count unexplained WOULD-DENY verdicts: a WOULD-DENY is
 *  explained when its verdictId appears in `explainedIds`
 *  (the review record). Zero unexplained over the window is
 *  exit criterion 1 (§9.3) — it is a measurement, not a
 *  feeling, and this function is how zero is counted. */
export function countUnexplainedWouldDeny(
  verdicts: PermissionVerdict[],
  explainedIds: ReadonlySet<string>,
): number {
  return verdicts.filter(
    (v) => v.verdict === 'WOULD-DENY' && !explainedIds.has(v.verdictId),
  ).length;
}

/** The three boundary events (§9.3) a review window must
 *  include: a fresh login, tab reloads, and a token expiry.
 *  This is the record the review fills in — a boundary that
 *  was not exercised is a boundary that was not verified. */
export interface ObserveWindowEvidence {
  windowStartMs: number;
  windowEndMs: number;
  freshLoginExercised: boolean;
  tabReloadExercised: boolean;
  tokenExpiryExercised: boolean;
  bypassTestsPassed: boolean;
  chainStatus: 'VALID' | 'LEGACY' | 'TAMPERED' | 'EMPTY' | 'UNKNOWN';
  unexplainedWouldDeny: number;
}

export function observeWindowReadyForFlip(evidence: ObserveWindowEvidence): boolean {
  return (
    evidence.unexplainedWouldDeny === 0 &&
    evidence.freshLoginExercised &&
    evidence.tabReloadExercised &&
    evidence.tokenExpiryExercised &&
    evidence.bypassTestsPassed &&
    (evidence.chainStatus === 'VALID' || evidence.chainStatus === 'LEGACY')
  );
}
