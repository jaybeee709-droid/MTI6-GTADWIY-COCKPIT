/* Knowledge gate matrix census (Wave11 lane D, 2026-12-15).
 *
 * Exhaustive actor × domain verdict census derived by actually
 * calling checkAccess over every canonical actor shape (STAR,
 * the 12 Tribe principals under default rows, a worker, an
 * unhooked Angel, an unknown principal) and every registered
 * domain plus the unregistered 'settings' probe. The census is
 * measured from the gate, never asserted from memory: if a
 * verdict changes, the numbers here change and the pins fail.
 *
 * F2-OPEN-1 stays OPEN and flagged only — this census governs
 * gated reads and does not close the direct-adapter bypass.
 * Manasseh/Dan aliasing is reported as-is (flag only, no ruling
 * made or changed here). Financial execution is DENIED for
 * every actor shape; execution remains DISABLED. */
import {
  checkAccess, KNOWLEDGE_SOURCES, STAR_ACTOR, F2_OPEN_1_FLAG,
  type KnowledgeActor, type KnowledgeDomain, type RegistryRowMap,
} from './knowledge-gate';
import { TRIBE_PRINCIPALS } from './principal-registry';
import { DAN_CANONICAL_PRINCIPAL, resolvePrincipalAlias } from './principal-aliases';

export interface GateMatrixCell {
  actor: string;
  domain: string;
  verdict: string;
  axis: string | null;
}

export interface GateMatrixCensus {
  actors: number;
  domains: number;
  cells: number;
  byVerdict: Record<string, number>;
  byDomain: Record<string, Record<string, number>>;
  financialExecutionDenied: number;
  settingsNotRegistered: number;
  resourceEngineNotConnected: number;
  f2Open1: typeof F2_OPEN_1_FLAG;
  manassehFlag: {
    aliasResolvesTo: string;
    status: string;
    note: string;
  };
  execution: 'DISABLED';
}

const DOMAINS: string[] = [...KNOWLEDGE_SOURCES.map((s) => s.domain), 'settings'];

function actorShapes(): { label: string; actor: KnowledgeActor }[] {
  const first = TRIBE_PRINCIPALS[0].id;
  return [
    { label: 'star', actor: STAR_ACTOR },
    ...TRIBE_PRINCIPALS.map((p) => ({
      label: p.id,
      actor: { kind: 'principal', principalId: p.id } as KnowledgeActor,
    })),
    { label: 'worker', actor: { kind: 'worker', workerId: 'w11-probe', parentPrincipalId: first } },
    { label: 'angel-unhooked', actor: { kind: 'angel', angelId: 'angel-probe' } },
    { label: 'unknown-principal', actor: { kind: 'principal', principalId: 'tribe-nope' } },
  ];
}

export function gateMatrix(rows: RegistryRowMap = {}): GateMatrixCell[] {
  const cells: GateMatrixCell[] = [];
  for (const { label, actor } of actorShapes()) {
    for (const domain of DOMAINS) {
      const v = checkAccess(
        { actor, domain: domain as KnowledgeDomain, query: { kind: 'counts' }, by: 'owner' } as never,
        rows,
      );
      cells.push({
        actor: label, domain, verdict: v.verdict,
        axis: v.verdict === 'DENIED' ? v.axis : null,
      });
    }
  }
  return cells;
}

export function gateMatrixCensus(rows: RegistryRowMap = {}): GateMatrixCensus {
  const cells = gateMatrix(rows);
  const byVerdict: Record<string, number> = {};
  const byDomain: Record<string, Record<string, number>> = {};
  for (const c of cells) {
    byVerdict[c.verdict] = (byVerdict[c.verdict] ?? 0) + 1;
    byDomain[c.domain] = byDomain[c.domain] ?? {};
    byDomain[c.domain][c.verdict] = (byDomain[c.domain][c.verdict] ?? 0) + 1;
  }
  const count = (domain: string, verdict: string) =>
    cells.filter((c) => c.domain === domain && c.verdict === verdict).length;
  return {
    actors: actorShapes().length,
    domains: DOMAINS.length,
    cells: cells.length,
    byVerdict,
    byDomain,
    financialExecutionDenied: count('financialExecution', 'DENIED'),
    settingsNotRegistered: count('settings', 'NOT_REGISTERED'),
    resourceEngineNotConnected: count('resourceEngine', 'NOT_CONNECTED'),
    f2Open1: F2_OPEN_1_FLAG,
    manassehFlag: {
      aliasResolvesTo: resolvePrincipalAlias('tribe-dan'),
      status: DAN_CANONICAL_PRINCIPAL.status,
      note: 'Flag only: alias behaviour reported as-is; no Manasseh/Dan ruling is made or changed by this census.',
    },
    execution: 'DISABLED',
  };
}

export function gateMatrixViolations(): string[] {
  const bad: string[] = [];
  const c = gateMatrixCensus();
  if (c.actors !== 16) bad.push(`actors:${c.actors}!=16`);
  if (c.domains !== 7) bad.push(`domains:${c.domains}!=7`);
  if (c.cells !== c.actors * c.domains) bad.push('cells!=actors*domains');
  if (Object.values(c.byVerdict).reduce((n, x) => n + x, 0) !== c.cells)
    bad.push('verdict-sum!=cells');
  // Financial execution: DENIED for every actor shape, no exceptions.
  if (c.financialExecutionDenied !== c.actors)
    bad.push(`financialExecution-denied:${c.financialExecutionDenied}!=${c.actors}`);
  if (c.settingsNotRegistered !== c.actors) bad.push('settings-not-all-NOT_REGISTERED');
  // Known actors (star + 12 principals + worker = 14) reach step 6.
  if (c.resourceEngineNotConnected !== 14)
    bad.push(`resourceEngine-NOT_CONNECTED:${c.resourceEngineNotConnected}!=14`);
  if (c.f2Open1.status !== 'OPEN') bad.push('F2-OPEN-1-not-OPEN');
  if (c.execution !== 'DISABLED') bad.push('execution-not-DISABLED');
  // A stored row claiming financialExecution READ must not widen.
  const widened = gateMatrixCensus({
    [TRIBE_PRINCIPALS[0].id]: {
      permissionClass: ['READ_ONLY'],
      knowledgeAccess: {
        worldEngine: 'READ', encyclopedia: 'READ', lendingIntelligence: 'READ',
        search: 'READ', resourceEngine: 'READ', settings: 'READ',
        financialExecution: 'READ',
      },
    },
  });
  if (widened.financialExecutionDenied !== widened.actors)
    bad.push('stored-row-widened-financialExecution');
  return bad;
}
