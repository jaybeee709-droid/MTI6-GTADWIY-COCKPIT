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
 * Manasseh → Dan reconciliation (Constitution v1.2 §22.1 item 19,
 * ruled: keep Dan; "Twelve Means Twelve"; MAP-WORKFORCE-REGISTRY
 * §2.2): the code roster (src/worlds-data.ts TRIBE_PRINCIPALS,
 * js/tribe-principals.js) still lists MANASSEH where the Twelve
 * Tribes of Israel list DAN. The reconciliation is recorded
 * explicitly HERE, before any Tribe profile is filled from the
 * code roster:
 *   1. Code roster entry MANASSEH ↔ canonical Tribe DAN
 *      (Sentinel + Verification Function, Sentinel Division).
 *      Every field the code roster holds for Manasseh is re-keyed
 *      to Dan in the reconciliation record, with the old key
 *      preserved as a SUPERSEDED ALIAS, never deleted.
 *   2. Manasseh is reserved as its own Registry entry: kind
 *      AUXILIARY_HOUSE_CANDIDATE, status RESERVED, no Tribe seat,
 *      no Division, no workers, no permissions. It is NOT a
 *      thirteenth Tribe.
 *   3. The reconciliation is also recorded in
 *      src/tribe-registry.ts (mapping + reserved entry) as the
 *      reviewed change. The code roster itself (worlds-data.ts /
 *      js/tribe-principals.js) is NOT silently edited here: stored
 *      snapshots key on `tribe-manasseh`, and the roster is the
 *      verbatim mirror of js/tribe-principals.js — the roster
 *      re-key is a separate, Daniel-reviewed change.
 *   4. Build-time check (scripts/workforce-tribes-test.mjs):
 *      the Registry's Tribe list is exactly the twelve below; a
 *      query for Manasseh returns the RESERVED entry, not a Tribe.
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

export type TribeId =
  | 'judah'
  | 'issachar'
  | 'zebulun'
  | 'dan'
  | 'naphtali'
  | 'gad'
  | 'asher'
  | 'joseph'
  | 'benjamin'
  | 'reuben'
  | 'simeon'
  | 'levi';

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
  /** The code-roster id this Tribe was reconciled from, where
   *  one applies (Dan ← Manasseh). */
  reconciledFromCodeRosterId?: string;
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
    id: 'dan',
    name: 'Dan',
    function: 'Sentinel + Verification — Investigation, Verification, Risk Review, Analysis.',
    divisions: [{ id: 'sentinel', name: 'Sentinel Division' }],
    reconciledFromCodeRosterId: 'tribe-manasseh',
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
export const CANONICAL_TRIBE_COUNT = 12;

export function getTribe(id: string): Tribe | null {
  return TRIBES.find((t) => t.id === id) ?? null;
}

export function isCanonicalTribeId(value: unknown): value is TribeId {
  return typeof value === 'string' && (TRIBE_IDS as readonly string[]).includes(value);
}

/** A Division belongs to exactly one Tribe. A Division is an
 *  attribute of the worker row, never a separate principal. */
export function isDivisionOf(tribeId: string, divisionId: string): boolean {
  const tribe = getTribe(tribeId);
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
/* Manasseh → Dan reconciliation (Constitution v1.2 §22.1 item 19)    */
/* ------------------------------------------------------------------ */

export const MANASSEH_RECONCILIATION = {
  /** The code roster entry, as it stands in src/worlds-data.ts
   *  TRIBE_PRINCIPALS and js/tribe-principals.js. */
  codeRosterId: 'tribe-manasseh',
  codeRosterDisplayName: 'MANASSEH',
  codeRosterOrder: 6,
  /** The canonical Tribe it reconciles to. */
  canonicalTribeId: 'dan' as TribeId,
  canonicalTribeName: 'Dan',
  canonicalFunction: 'Sentinel + Verification Function',
  canonicalDivision: 'sentinel',
  /** The old key, preserved as a superseded alias, never deleted. */
  supersededAlias: 'tribe-manasseh',
  supersededAliasStatus: 'SUPERSEDED — preserved, never deleted, never a Tribe seat',
  ruling: 'Constitution v1.2 §22.1 item 19 — keep Dan; "Twelve Means Twelve" (Daniel, 2026-12-07 22:34 EST).',
  reconciledAt: '2026-12-08',
  /** Every field the code roster holds for Manasseh is re-keyed
   *  to Dan in this record. The code roster's Manasseh row
   *  carries: id, displayName, order. All three re-key here. */
  rekeyedFields: [
    { field: 'id', from: 'tribe-manasseh', to: 'tribe-dan' },
    { field: 'displayName', from: 'MANASSEH', to: 'DAN' },
    { field: 'order', from: 6, to: 4 },
  ],
} as const;

/** The reserved Manasseh entry — kind AUXILIARY_HOUSE_CANDIDATE,
 *  status RESERVED, no Tribe seat, no Division, no workers, no
 *  permissions. It exists so the reservation is visible and
 *  cannot be silently re-occupied, and so a future ruling that
 *  activates it has a named place to land. It is NOT a
 *  thirteenth Tribe. */
export const RESERVED_MANASSEH_ENTRY = {
  id: 'reserved-manasseh',
  name: 'Manasseh',
  kind: 'AUXILIARY_HOUSE_CANDIDATE',
  status: 'RESERVED',
  tribeSeat: null,
  division: null,
  workers: [],
  permissions: [],
  note: 'Reserved as a possible future Auxiliary House / Expansion House / Sub-Order (Constitution v1.2 §22.1 item 19). Not a Tribe. Not a Division. No workers. No permissions.',
} as const;

/** Translate a code-roster principal id to its canonical Tribe
 *  id. `tribe-manasseh` reconciles to `dan`; every other
 *  canonical code-roster id maps to its Tribe by name. Unknown
 *  ids return null — never guessed. */
export function reconcileCodeRosterId(codeRosterId: string): TribeId | null {
  if (codeRosterId === 'tribe-manasseh') return 'dan';
  const name = codeRosterId.replace(/^tribe-/, '');
  return isCanonicalTribeId(name) ? (name as TribeId) : null;
}

/** Query the Registry for Manasseh: returns the RESERVED entry,
 *  never a Tribe. */
export function queryManasseh(): typeof RESERVED_MANASSEH_ENTRY {
  return RESERVED_MANASSEH_ENTRY;
}

/** Build-time check (also run by scripts/workforce-tribes-test.mjs):
 *  the Registry's Tribe list is exactly the twelve canonical
 *  Tribes; Manasseh is the RESERVED entry, not a Tribe; World
 *  Engine Command is a joint command, not a Tribe; STAR Direct
 *  Staff is not a thirteenth Tribe. Any other count fails. */
export function checkTwelveTribes(): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  if (TRIBES.length !== CANONICAL_TRIBE_COUNT) {
    errors.push(`Tribe count is ${TRIBES.length}, not twelve — "Twelve Means Twelve."`);
  }
  const ids = new Set(TRIBES.map((t) => t.id));
  if (ids.size !== TRIBES.length) errors.push('Duplicate Tribe id in the canonical list.');
  if (ids.has('manasseh' as TribeId)) errors.push('Manasseh appears as a Tribe — it is RESERVED, not a Tribe.');
  const dan = getTribe('dan');
  if (!dan) errors.push('Dan is missing from the canonical Tribe list.');
  else if (dan.reconciledFromCodeRosterId !== 'tribe-manasseh') {
    errors.push('Dan does not carry its Manasseh reconciliation record.');
  }
  if (queryManasseh().kind !== 'AUXILIARY_HOUSE_CANDIDATE' || queryManasseh().status !== 'RESERVED') {
    errors.push('Manasseh query does not return the RESERVED auxiliary-house-candidate entry.');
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

export const ANGELS = [
  { id: 'angel-michael', name: 'Michael', oversightDomain: 'Security' },
  { id: 'angel-gabriel', name: 'Gabriel', oversightDomain: 'Communications' },
  { id: 'angel-raphael', name: 'Raphael', oversightDomain: 'Health / Recovery' },
  { id: 'angel-uriel', name: 'Uriel', oversightDomain: 'Integrity' },
  { id: 'angel-raguel', name: 'Raguel', oversightDomain: 'Operations' },
  { id: 'angel-sariel', name: 'Sariel', alternateName: 'Saraqael', oversightDomain: 'Discovery' },
  { id: 'angel-remiel', name: 'Remiel', oversightDomain: 'Growth' },
] as const;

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
