/**
 * Canonical Tribes — Workforce Registry, Tribe layer.
 *
 * Constitution v1.2 §4.3 is canonical: the Final Tribe → Division
 * structure, exactly as Daniel gave it (2026-12-07 22:34 EST).
 * Every Tribe has at least one named Division. A Division is a
 * team inside a Tribe, not a Tribe: it has a mission area and its
 * workers, it reports to its Tribe Principal, and it does not hold
 * its own permissions, its own registry entry, or its own seat in
 * the hierarchy.
 *
 * MANASSEH canonical / DAN legacy alias (owner ruling
 * 2026-12-14, superseding the Constitution v1.2 §22.1 item 19
 * keep-Dan reconciliation in code): MANASSEH is the canonical
 * Tribe principal — the roster (src/worlds-data.ts
 * TRIBE_PRINCIPALS, order 6) is the source of truth for
 * identity. DAN is a legacy alias / migration layer only,
 * resolved DAN → MANASSEH through src/principal-aliases.ts
 * (single home) before permissions or audit records are
 * written. One permission profile, one audit trail, no
 * duplicate principals, no permission split. Historical DAN
 * references are preserved through the alias layer, never
 * hard-deleted and never a second seat.
 *
 * Liquidity vs DEX (Constitution §4.1, §22.2 item 12 — OPEN, do
 * not settle): the v1.2 final structure lists a DEX Division
 * under Zebulun where v1.1 had a Liquidity Division. Both names
 * are carried as registered entries with a `reconciliation-pending`
 * flag. A worker recorded as Liquidity keeps that value; a worker
 * recorded as DEX keeps that value. Do not silently drop Liquidity.
 *
 * World Engine Command: Reuben + Simeon TOGETHER form World
 * Engine Command — a joint command, a relationship between two
 * Tribe principals, not a thirteenth Tribe, not a Division, not
 * a worker. It is the sole joint-ownership exception.
 *
 * Judah's Executive Command is authority, distinct from STAR's
 * coordination.
 *
 * Real roster state: 1 STAR + 12 principals + 0 workers. No
 * worker counts, no per-worker statistics presented as measured
 * — Constitution/MAP example numbers are illustrative, never
 * measured.
 */

import { resolvePrincipalAlias } from '../principal-aliases';
import {
  CONSTITUTION_TRIBE_ORDER,
  type ConstitutionTribeId,
} from '../principal-registry';
import { ANGEL_REGISTRY } from '../angel-registry';

/* Constitution §4.3 order ids — single home
 * principal-registry. TRIBES below carries the unique
 * function/division records in that order; identity itself
 * is never re-typed here (validator pins the order). */
export type TribeId = ConstitutionTribeId;

export interface TribeDivision {
  id: string;
  name: string;
  /** Open reconciliation flag — carried, not settled. */
  reconciliationPending?: string;
}

export interface Tribe {
  id: TribeId;
  name: string;
  function: string;
  divisions: TribeDivision[];
  /** Legacy alias ids that resolve to this Tribe (DAN →
   *  MANASSEH, owner ruling 2026-12-14). Aliases never hold
   *  their own seat, permissions, or audit trail. */
  legacyAliasIds?: readonly string[];
}

/** The canonical twelve Tribes, in Constitution §4.3 order. */
export const TRIBES: readonly Tribe[] = [
  {
    id: 'judah',
    name: 'Judah',
    function: 'Compass + Executive Command — Leadership, Direction, Mission Priority, Strategic Oversight. Authority, distinct from STAR\'s coordination.',
    divisions: [{ id: 'compass', name: 'Compass Division' }],
  },
  {
    id: 'issachar',
    name: 'Issachar',
    function: 'Logos + Pathfinder — Knowledge, Understanding, Research, Analysis, Learning.',
    divisions: [
      { id: 'logos', name: 'Logos Division' },
      { id: 'pathfinder', name: 'Pathfinder Division' },
    ],
  },
  {
    id: 'zebulun',
    name: 'Zebulun',
    function: 'Commerce + Cipher Market — Markets, Trading, DEX Activity, Exchange Intelligence.',
    divisions: [
      { id: 'cipher', name: 'Cipher Division' },
      {
        id: 'dex',
        name: 'DEX Division',
        reconciliationPending:
          'Liquidity vs DEX Division — OPEN (Constitution §4.1, §22.2 item 12): v1.1 named a Liquidity Division; v1.2 lists a DEX Division. Rename, umbrella, or replacement is unresolved. Do not silently drop Liquidity.',
      },
      {
        id: 'liquidity',
        name: 'Liquidity Division',
        reconciliationPending:
          'Liquidity vs DEX Division — OPEN (Constitution §4.1, §22.2 item 12): v1.1 Liquidity Division, unresolved counterpart of the v1.2 DEX Division. Recorded as assigned wherever it appears; never silently dropped.',
      },
      { id: 'trading', name: 'Trading Division' },
      { id: 'yield', name: 'Yield Division' },
      { id: 'arbitrage', name: 'Arbitrage Division' },
    ],
  },
  {
    id: 'manasseh',
    name: 'Manasseh',
    function: 'Sentinel + Verification — Investigation, Verification, Risk Review, Analysis.',
    divisions: [{ id: 'sentinel', name: 'Sentinel Division' }],
    legacyAliasIds: ['dan', 'tribe-dan'],
  },
  {
    id: 'naphtali',
    name: 'Naphtali',
    function: 'Beacon — Communications, Reporting, Information Flow, Messaging.',
    divisions: [{ id: 'beacon', name: 'Beacon Division' }],
  },
  {
    id: 'gad',
    name: 'Gad',
    function: 'Nexus + Foundation — Operations & Infrastructure Tribe. Operations, Infrastructure, Execution, Deployment.',
    divisions: [
      { id: 'nexus', name: 'Nexus Division' },
      { id: 'foundation', name: 'Foundation Division' },
    ],
  },
  {
    id: 'asher',
    name: 'Asher',
    function: 'Treasury + Horizon — Prosperity Tribe. Earnings, Rewards, Opportunities, Resource Discovery, Value Creation.',
    divisions: [
      { id: 'treasury', name: 'Treasury Division' },
      { id: 'horizon', name: 'Horizon Division' },
    ],
  },
  {
    id: 'joseph',
    name: 'Joseph',
    function: 'Forge + Expansion — Development, Growth, Construction, Platform Expansion, Innovation.',
    divisions: [{ id: 'forge', name: 'Forge Division' }],
  },
  {
    id: 'benjamin',
    name: 'Benjamin',
    function: 'Special Operations — Rapid Response, Precision Missions, Advanced Task Forces.',
    divisions: [{ id: 'special-operations', name: 'Special Operations Division' }],
  },
  {
    id: 'reuben',
    name: 'Reuben',
    function: 'Atlas Discovery — Discovery, Mapping, Exploration, World Surveying. Jointly forms World Engine Command with Simeon.',
    divisions: [{ id: 'atlas-discovery', name: 'Atlas Discovery Division' }],
  },
  {
    id: 'simeon',
    name: 'Simeon',
    function: 'Atlas Relationship — Relationships, Connections, Linkages, World Engine Integration. Jointly forms World Engine Command with Reuben.',
    divisions: [{ id: 'atlas-relationship', name: 'Atlas Relationship Division' }],
  },
  {
    id: 'levi',
    name: 'Levi',
    function: 'Governance + Knowledge Preservation — Standards, Governance, Documentation, Knowledge Integrity, Preservation.',
    divisions: [{ id: 'governance-preservation', name: 'Governance & Preservation Division' }],
  },
];

export const TRIBE_IDS: readonly TribeId[] = TRIBES.map((t) => t.id);

/** "Twelve Means Twelve." */
export const CANONICAL_TRIBE_COUNT = CONSTITUTION_TRIBE_ORDER.length;

export function getTribe(id: string): Tribe | null {
  const canonical = resolvePrincipalAlias(id).replace(/^tribe-/, '');
  return TRIBES.find((t) => t.id === canonical) ?? null;
}

export function isCanonicalTribeId(value: unknown): value is TribeId {
  return typeof value === 'string' && (TRIBE_IDS as readonly string[]).includes(value);
}

/** A Division belongs to exactly one Tribe. A Division is an
 *  attribute of the worker row, never a separate principal. */
export function isDivisionOf(tribeId: string, divisionId: string): boolean {
  const tribe = getTribe(tribeId); // alias-resolved (dan → manasseh)
  if (!tribe) return false;
  return tribe.divisions.some((d) => d.id === divisionId);
}

export function divisionTribe(divisionId: string): Tribe | null {
  return TRIBES.find((t) => t.divisions.some((d) => d.id === divisionId)) ?? null;
}

/** World Engine Command — Reuben + Simeon together. A joint
 *  command, a relationship between two Tribe principals, not a
 *  thirteenth Tribe, not a Division, not a worker. The sole
 *  joint-ownership exception (Mission Engine). */
export const WORLD_ENGINE_COMMAND = {
  id: 'world-engine-command',
  kind: 'JOINT_COMMAND',
  tribes: ['reuben', 'simeon'] as const,
  function: 'World Engine as Shared Brain — Reuben owns discovery and mapping; Simeon owns relationships and integration.',
  note: 'Not a thirteenth Tribe. Not a Division. Not a worker.',
} as const;

export function isWorldEngineCommand(tribeIds: readonly string[]): boolean {
  return (
    tribeIds.length === 2 &&
    tribeIds.includes('reuben') &&
    tribeIds.includes('simeon')
  );
}

/* ------------------------------------------------------------------ */
/* MANASSEH canonical / DAN legacy alias (owner ruling 2026-12-14)   */
/* ------------------------------------------------------------------ */

/** The identity record: MANASSEH canonical, DAN legacy alias.
 *  Resolution itself lives in src/principal-aliases.ts (single
 *  home); this record names the ruling where the Tribe list
 *  lives. Historical DAN references resolve through the alias
 *  layer — preserved, never hard-deleted, never a second seat,
 *  never a separate permission profile or audit trail. */
export const DAN_ALIAS_RECORD = {
  canonicalTribeId: 'manasseh' as TribeId,
  canonicalTribeName: 'Manasseh',
  canonicalCodeRosterId: 'tribe-manasseh',
  canonicalDisplayName: 'MANASSEH',
  canonicalFunction: 'Sentinel + Verification Function',
  canonicalDivision: 'sentinel',
  legacyAlias: 'DAN',
  legacyAliasIds: ['dan', 'tribe-dan'] as const,
  legacyAliasStatus: 'LEGACY_ALIAS — auto-resolves DAN → MANASSEH before permissions/audit; preserved, never deleted, never a Tribe seat',
  ruling: 'Owner ruling 2026-12-14: MANASSEH canonical principal; DAN legacy alias/migration layer only; one permission profile, one audit trail, no duplicate principals. Supersedes Constitution v1.2 §22.1 item 19 keep-Dan in code.',
  ruledAt: '2026-12-14',
} as const;

/** Back-compat name for the pre-ruling reconciliation record.
 *  Points at the alias record — there is one identity record,
 *  not two. */
export const MANASSEH_RECONCILIATION = DAN_ALIAS_RECORD;

/** Translate a code-roster principal id to its canonical Tribe
 *  id. `tribe-dan` (legacy alias) and `tribe-manasseh` both
 *  resolve to `manasseh`; every other canonical code-roster id
 *  maps to its Tribe by name. Unknown ids return null — never
 *  guessed. */
export function reconcileCodeRosterId(codeRosterId: string): TribeId | null {
  const name = resolvePrincipalAlias(codeRosterId).replace(/^tribe-/, '');
  return isCanonicalTribeId(name) ? (name as TribeId) : null;
}

/** Query the Registry for Manasseh: returns the canonical Tribe
 *  principal. A query for the DAN alias returns the same Tribe. */
export function queryManasseh(): Tribe {
  const tribe = getTribe('manasseh');
  if (!tribe) throw new Error('MANASSEH missing from canonical Tribe list.');
  return tribe;
}

/** Build-time check (also run by scripts/workforce-tribes-test.mjs):
 *  the Registry's Tribe list is exactly the twelve canonical
 *  Tribes with MANASSEH canonical; DAN is alias-only (no seat);
 *  World Engine Command is a joint command, not a Tribe. Any
 *  other count fails. */
export function checkTwelveTribes(): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  if (TRIBES.length !== CANONICAL_TRIBE_COUNT) {
    errors.push(`Tribe count is ${TRIBES.length}, not twelve — "Twelve Means Twelve."`);
  }
  if (TRIBES.map((t) => t.id).join(',') !== CONSTITUTION_TRIBE_ORDER.join(',')) {
    errors.push('Tribe order is not the Constitution §4.3 order (principal-registry).');
  }
  const ids = new Set(TRIBES.map((t) => t.id));
  if (ids.size !== TRIBES.length) errors.push('Duplicate Tribe id in the canonical list.');
  if (ids.has('dan' as TribeId)) errors.push('Dan appears as a Tribe — DAN is a legacy alias of MANASSEH, not a seat (owner ruling 2026-12-14).');
  const manasseh = getTribe('manasseh');
  if (!manasseh) errors.push('Manasseh is missing from the canonical Tribe list.');
  else if (!manasseh.legacyAliasIds?.includes('dan')) {
    errors.push('Manasseh does not carry its DAN legacy-alias record.');
  }
  if (getTribe('dan')?.id !== 'manasseh') {
    errors.push('DAN alias does not resolve to MANASSEH.');
  }
  if (WORLD_ENGINE_COMMAND.kind !== 'JOINT_COMMAND') {
    errors.push('World Engine Command is not recorded as a joint command.');
  }
  return { ok: errors.length === 0, errors };
}

/* ------------------------------------------------------------------ */
/* STAR Direct Staff — Registry rows like any worker; Tribe recorded */
/* as STAR_DIRECT_STAFF (not a thirteenth Tribe); Division null.     */
/* They propose; the Engine decides and records; Daniel grants. Not   */
/* yet created — each awaits a first mission.                         */
/* ------------------------------------------------------------------ */

export const STAR_DIRECT_STAFF = [
  { id: 'star-staff-scheduler', name: 'Scheduler', function: 'Plans — proposes plans; never creates missions directly.' },
  { id: 'star-staff-dispatcher', name: 'Dispatcher', function: 'Proposes assignments; the Engine validates and records.' },
  { id: 'star-staff-architect', name: 'Architect', function: 'Architecture proposals through the mission record.' },
  { id: 'star-staff-analyst', name: 'Analyst', function: 'Analysis through the mission record.' },
  { id: 'star-staff-historian', name: 'Historian', function: 'History and record-keeping through the mission record.' },
  { id: 'star-staff-observer', name: 'Observer', function: 'Observation through the mission record.' },
  { id: 'star-staff-steward', name: 'Steward', function: 'Stewardship through the mission record.' },
  { id: 'star-staff-herald', name: 'Herald', function: 'Communications through the mission record.' },
] as const;

export const STAR_DIRECT_STAFF_TRIBE = 'STAR_DIRECT_STAFF';

/* ------------------------------------------------------------------ */
/* Angels — separate oversight-principal collection, kind ANGEL.      */
/* Not Tribes, not workers, not supervisors; no mission, no rank, no  */
/* skill levels, no supervisor chain. Oversight is visibility, not    */
/* authority: until Daniel rules on the Angel actor kind (RQ5),       */
/* Angels hold no capability — an Angel actor is denied as            */
/* unknown-actor. Registry records them as read-only auditors as a   */
/* target, not a grant.                                                */
/* ------------------------------------------------------------------ */

/* Identity (id/name/alias) derived from ANGEL_REGISTRY — the
 * Angels' single home; only the workforce oversightDomain
 * assignment is local data, keyed by Angel id. Unknown ids
 * have no domain and never appear. */
const ANGEL_OVERSIGHT_DOMAINS: Record<string, string> = {
  'angel-michael': 'Security',
  'angel-gabriel': 'Communications',
  'angel-raphael': 'Health / Recovery',
  'angel-uriel': 'Integrity',
  'angel-raguel': 'Operations',
  'angel-sariel': 'Discovery',
  'angel-remiel': 'Growth',
};
const titleCase = (s: string) => s[0] + s.slice(1).toLowerCase();
export const ANGELS: readonly {
  id: string; name: string; alternateName?: string; oversightDomain: string;
}[] = ANGEL_REGISTRY
  .filter((a) => a.approval === 'APPROVED' && ANGEL_OVERSIGHT_DOMAINS[a.id])
  .map((a) => ({
    id: a.id,
    name: titleCase(a.name),
    ...(a.alias ? { alternateName: titleCase(a.alias) } : {}),
    oversightDomain: ANGEL_OVERSIGHT_DOMAINS[a.id],
  }));

export const ANGEL_KIND = 'ANGEL';
/** Stewardship has no named Angel; Communications and Health have
 *  no counterpart in the locked domains list — residual open
 *  questions (Constitution §15.7 / RQ5). Carried, not settled. */
export const ANGEL_OPEN_QUESTIONS = [
  'RQ5: Angel actor kind — Angels hold no capability until Daniel rules.',
  'Where does Stewardship sit (locked domain with no named Angel)?',
  'Are Communications and Health now formal oversight domains?',
] as const;

export function isAngelId(value: string): boolean {
  return ANGELS.some((a) => a.id === value);
}
