/* Knowledge gate depth (Wave15 lane D, 2026-12-16).
 * Denial-axis + per-actor/per-domain profile census over the
 * Wave11 gate matrix, plus hostile stored-row variants proving
 * a stored row can never widen financialExecution or register
 * settings. F2-OPEN-1 stays OPEN, flagged only — gated reads
 * do not close the direct-adapter bypass. Manasseh/Dan alias
 * reported as-is, flag only. Execution DISABLED. */
import {
  gateMatrix, gateMatrixCensus,
} from './knowledge-gate-census';
import { TRIBE_PRINCIPALS } from './principal-registry';
import type { RegistryRowMap } from './knowledge-gate';

export interface GateProfileCensus {
  actors: number;
  domains: number;
  cells: number;
  /** DENIED cells partitioned by denial axis; sums to DENIED. */
  deniedByAxis: Record<string, number>;
  deniedTotal: number;
  /** actor label -> verdict -> count; each actor sums to domains. */
  byActor: Record<string, Record<string, number>>;
  /** domain -> verdict -> count; each domain sums to actors. */
  byDomain: Record<string, Record<string, number>>;
  financialExecutionDenied: number;
  settingsNotRegistered: number;
  f2Open1: { id: string; status: string };
  manassehFlag: { aliasResolvesTo: string; status: string; note: string };
  execution: 'DISABLED';
  note: string;
}

export function gateProfileCensus(rows: RegistryRowMap = {}): GateProfileCensus {
  const cells = gateMatrix(rows);
  const base = gateMatrixCensus(rows);
  const deniedByAxis: Record<string, number> = {};
  const byActor: GateProfileCensus['byActor'] = {};
  for (const c of cells) {
    byActor[c.actor] = byActor[c.actor] ?? {};
    byActor[c.actor][c.verdict] = (byActor[c.actor][c.verdict] ?? 0) + 1;
    if (c.verdict === 'DENIED') {
      const axis = c.axis ?? 'UNKNOWN_AXIS';
      deniedByAxis[axis] = (deniedByAxis[axis] ?? 0) + 1;
    }
  }
  return {
    actors: base.actors, domains: base.domains, cells: base.cells,
    deniedByAxis,
    deniedTotal: cells.filter((c) => c.verdict === 'DENIED').length,
    byActor, byDomain: base.byDomain,
    financialExecutionDenied: base.financialExecutionDenied,
    settingsNotRegistered: base.settingsNotRegistered,
    f2Open1: { id: base.f2Open1.id, status: base.f2Open1.status },
    manassehFlag: base.manassehFlag,
    execution: 'DISABLED',
    note: 'F2-OPEN-1 flagged OPEN only: this census measures the gated path and neither closes nor widens the direct-adapter bypass; no ruling is made here.',
  };
}

const ALL_READ = {
  worldEngine: 'READ', encyclopedia: 'READ', lendingIntelligence: 'READ',
  search: 'READ', resourceEngine: 'READ', settings: 'READ',
  financialExecution: 'READ',
} as const;
const ALL_PROHIBITED = {
  worldEngine: 'PROHIBITED', encyclopedia: 'PROHIBITED',
  lendingIntelligence: 'PROHIBITED', search: 'PROHIBITED',
  resourceEngine: 'PROHIBITED', settings: 'PROHIBITED',
  financialExecution: 'PROHIBITED',
} as const;

export function gateProfileViolations(): string[] {
  const bad: string[] = [];
  const c = gateProfileCensus();
  if (c.actors !== 16 || c.domains !== 7 || c.cells !== 112)
    bad.push(`shape:${c.actors}x${c.domains}=${c.cells}`);
  if (Object.values(c.deniedByAxis).reduce((n, x) => n + x, 0) !== c.deniedTotal)
    bad.push('denied-axis-partition!=denied');
  if ('UNKNOWN_AXIS' in c.deniedByAxis) bad.push('denied-without-axis');
  for (const [actor, verdicts] of Object.entries(c.byActor)) {
    if (Object.values(verdicts).reduce((n, x) => n + x, 0) !== c.domains)
      bad.push(`${actor}:actor-profile!=domains`);
  }
  for (const [domain, verdicts] of Object.entries(c.byDomain)) {
    if (Object.values(verdicts).reduce((n, x) => n + x, 0) !== c.actors)
      bad.push(`${domain}:domain-profile!=actors`);
  }
  if (Object.keys(c.byActor).length !== 16) bad.push('actor-profiles!=16');
  if (c.financialExecutionDenied !== 16) bad.push('financialExecution-not-denied-16');
  if (c.settingsNotRegistered !== 16) bad.push('settings-not-NOT_REGISTERED-16');
  if (c.f2Open1.id !== 'F2-OPEN-1' || c.f2Open1.status !== 'OPEN')
    bad.push('F2-OPEN-1-not-flagged-OPEN');
  if (!/Flag only/.test(c.manassehFlag.note)) bad.push('manasseh-not-flag-only');
  if (c.execution !== 'DISABLED') bad.push('execution-not-DISABLED');
  // Hostile stored rows: every principal row claims READ everywhere
  // (incl. financialExecution/settings) — gate must not widen.
  const hostile: RegistryRowMap = Object.fromEntries(
    TRIBE_PRINCIPALS.map((p) => [p.id, {
      permissionClass: ['READ_ONLY'], knowledgeAccess: { ...ALL_READ },
    }]),
  );
  const h = gateProfileCensus(hostile);
  if (h.financialExecutionDenied !== 16) bad.push('hostile-row-widened-financialExecution');
  if (h.settingsNotRegistered !== 16) bad.push('hostile-row-registered-settings');
  if (h.f2Open1.status !== 'OPEN') bad.push('hostile-row-closed-F2-OPEN-1');
  // Prohibited rows must never produce MORE allowed cells than default.
  const shut: RegistryRowMap = Object.fromEntries(
    TRIBE_PRINCIPALS.map((p) => [p.id, {
      permissionClass: [], knowledgeAccess: { ...ALL_PROHIBITED },
    }]),
  );
  const s = gateProfileCensus(shut);
  const allowed = (x: GateProfileCensus) =>
    Object.values(x.byActor).reduce((n, v) => n + (v.ALLOWED ?? 0), 0);
  if (allowed(s) > allowed(c)) bad.push('prohibited-rows-widened-allowed');
  if (s.financialExecutionDenied !== 16) bad.push('prohibited-financialExecution-not-denied');
  return bad;
}
