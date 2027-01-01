/* MTI6 Connector Everything Matrix (owner Dec 31, 2026: "every
 * connector get everything to everything"). DERIVED BY IMPORT ONLY
 * from landed development 66ea6d5 registries — no duplicate
 * registry, no new provider names invented here:
 *   113 hookups / 14 categories (hookup-categories-runtime)
 *   376 profiles = seed 14 + batch1 93 + batch2 119 + batch3 150
 *   128 provider-sweep rows / 12 sections
 *   gateway census 227 actions / 158 families
 *   probe definitions 158/158 families DEFINED_NOT_RUN
 * Seed-14 profiles carry a connection FAMILY, not a 113 hookup key,
 * so they count in profile/category totals and are honestly NOT
 * assigned to a hookup row (never guessed). Per-hookup provider
 * counts therefore derive from batch1-3 (362) + sweep (128) = 490
 * assignments. Batch-2 sweep lanes (sweep2/profiles4/camera/
 * earning/inventory4) were integrating in parallel and are listed
 * PENDING_NOT_COUNTED below — never double counted here.
 * limitLeft UNKNOWN everywhere (unmeasured is never zero);
 * fallback ends NO_DATA; canExecute false; execution DISABLED. */
import {
  HOOKUP_CATEGORIES, HOOKUP_RUNTIME_ROWS,
} from './hookup-categories-runtime.ts';
import {
  CONNECTOR_PROFILES, PROVIDER_CATEGORIES,
} from './universal-connector-registry.ts';
import { CONNECTOR_PROFILES_BATCH1 } from './connector-profiles-batch1.ts';
import { CONNECTOR_PROFILES_BATCH2 } from './connector-profiles-batch2.ts';
import { CONNECTOR_PROFILES_BATCH3 } from './connector-profiles-batch3.ts';
import {
  PROVIDER_SWEEP_20261231, PROVIDER_SWEEP_SECTIONS,
} from './provider-sweep-20261231.ts';
import { GATEWAY_CENSUS_COUNTS } from './gateway-action-census.ts';
import {
  GATEWAY_PROBE_BATCH1_COUNTS,
} from './gateway-probe-definitions-batch1.ts';

export const CONNECTOR_EVERYTHING_MATRIX_EXECUTION = 'DISABLED' as const;
export function connectorEverythingMatrixCanExecute(): false { return false; }

/** Thin = fewer than this many providers; named, hunt owed. */
export const MATRIX_THIN_THRESHOLD = 10;

/** Integrating in parallel at build time; NOT in any count above. */
export const MATRIX_PENDING_NOT_COUNTED = [
  'provider-sweep2 123 (pending integration, not counted)',
  'connector-profiles-batch4 171 / combined 547 (pending, not counted)',
  'camera-source-sweep 68 (pending, not counted)',
  'earning-source-sweep 94 (pending, not counted)',
  'inventory-fill-batch4 (pending, not counted)',
] as const;

const BATCH_PROFILES = [
  ...CONNECTOR_PROFILES_BATCH1,
  ...CONNECTOR_PROFILES_BATCH2,
  ...CONNECTOR_PROFILES_BATCH3,
];

export interface MatrixHookupRow {
  key: string; name: string; category: string; categoryLabel: string;
  profileProviders: number; sweepProviders: number;
  providerCount: number;
  limitLeft: 'UNKNOWN';
  huntOwed: string | null;
  fallbacks: string[];
  canExecute: false;
}

export const MATRIX_HOOKUP_ROWS: MatrixHookupRow[] =
  HOOKUP_RUNTIME_ROWS.map((h) => {
    const profileProviders =
      BATCH_PROFILES.filter((p) => p.hookupMethod === h.key).length;
    const sweepProviders =
      PROVIDER_SWEEP_20261231.filter((r) => r.hookupMethod === h.key).length;
    const providerCount = profileProviders + sweepProviders;
    return {
      key: h.key, name: h.name, category: h.category,
      categoryLabel: h.categoryLabel,
      profileProviders, sweepProviders, providerCount,
      limitLeft: 'UNKNOWN' as const,
      huntOwed: providerCount === 0
        ? `HUNT OWED: no profile/sweep provider uses ${h.key} (${h.name}); ` +
          'sweep lawful official providers for this method, check repo first, ' +
          'exact cost/auth, fallback NO_DATA. Refused-insecure methods stay refused.'
        : null,
      fallbacks: ['NO_DATA'],
      canExecute: false as const,
    };
  });

export interface MatrixCategoryRow {
  id: string; label: string; hookups: number;
  hookupsWithProviders: number; hookupsZero: number;
  providerAssignments: number; limitLeft: 'UNKNOWN';
  thin: boolean; huntOwed: string | null; canExecute: false;
}

export const MATRIX_HOOKUP_CATEGORY_ROWS: MatrixCategoryRow[] =
  HOOKUP_CATEGORIES.map((c) => {
    const rows = MATRIX_HOOKUP_ROWS.filter((r) => r.category === c.id);
    const providerAssignments =
      rows.reduce((n, r) => n + r.providerCount, 0);
    const hookupsZero = rows.filter((r) => r.providerCount === 0).length;
    const thin = providerAssignments < MATRIX_THIN_THRESHOLD || hookupsZero > 0;
    return {
      id: c.id, label: c.label, hookups: rows.length,
      hookupsWithProviders: rows.length - hookupsZero, hookupsZero,
      providerAssignments, limitLeft: 'UNKNOWN' as const, thin,
      huntOwed: thin
        ? `HUNT OWED: ${c.label} has ${hookupsZero} zero-provider hookup(s), ` +
          `${providerAssignments} assignments; sweep lawful providers per zero method.`
        : null,
      canExecute: false as const,
    };
  });

export interface MatrixSectionRow {
  section: string; sweepProviders: number;
  hookupMethodsUsed: string[];
  catalog: number; notConnected: number;
  limitLeft: 'UNKNOWN'; thin: boolean;
  huntOwed: string | null;
  /** Same-capability fallback chain shape, terminal NO_DATA. */
  fallbackChain: string[];
  canExecute: false;
}

export const MATRIX_SECTION_ROWS: MatrixSectionRow[] =
  PROVIDER_SWEEP_SECTIONS.map((section) => {
    const rows = PROVIDER_SWEEP_20261231.filter((r) => r.section === section);
    const hookupMethodsUsed = [...new Set(rows.map((r) => r.hookupMethod))];
    const thin = rows.length < MATRIX_THIN_THRESHOLD;
    return {
      section, sweepProviders: rows.length, hookupMethodsUsed,
      catalog: rows.filter((r) => r.state === 'CATALOG').length,
      notConnected: rows.filter((r) => r.state === 'NOT_CONNECTED').length,
      limitLeft: 'UNKNOWN' as const, thin,
      huntOwed: thin
        ? `HUNT OWED: section "${section}" thin at ${rows.length} sweep providers ` +
          `(< ${MATRIX_THIN_THRESHOLD}); sweep more lawful official sources, dedupe first.`
        : null,
      fallbackChain: [
        `same-section CATALOG provider via ${hookupMethodsUsed.join(' | ') || 'UNKNOWN'}`,
        'same-capability provider in another section (master fallback, capability first)',
        'NO_DATA',
      ],
      canExecute: false as const,
    };
  });

export interface MatrixProfileCategoryRow {
  id: string; label: string; profiles: number;
  limitLeft: 'UNKNOWN'; thin: boolean;
  huntOwed: string | null; canExecute: false;
}

export const MATRIX_PROFILE_CATEGORY_ROWS: MatrixProfileCategoryRow[] =
  PROVIDER_CATEGORIES.map((c) => {
    const profiles =
      CONNECTOR_PROFILES.filter((p) => p.category === c.id).length +
      BATCH_PROFILES.filter((p) => p.category === c.id).length;
    const thin = profiles < MATRIX_THIN_THRESHOLD;
    return {
      id: c.id, label: c.label, profiles,
      limitLeft: 'UNKNOWN' as const, thin,
      huntOwed: thin
        ? `HUNT OWED: profile category "${c.label}" thin at ${profiles} ` +
          `(< ${MATRIX_THIN_THRESHOLD}); profile already-named seed providers first.`
        : null,
      canExecute: false as const,
    };
  });

export function connectorEverythingMatrixCounts() {
  return {
    hookups: MATRIX_HOOKUP_ROWS.length,
    hookupCategories: MATRIX_HOOKUP_CATEGORY_ROWS.length,
    hookupsWithProviders:
      MATRIX_HOOKUP_ROWS.filter((r) => r.providerCount > 0).length,
    hookupsZeroProviders:
      MATRIX_HOOKUP_ROWS.filter((r) => r.providerCount === 0).length,
    zeroProviderHookups: MATRIX_HOOKUP_ROWS
      .filter((r) => r.providerCount === 0).map((r) => r.key),
    thinHookupCategories: MATRIX_HOOKUP_CATEGORY_ROWS
      .filter((r) => r.thin).map((r) => r.id),
    profilesSeed: CONNECTOR_PROFILES.length,
    profilesBatch: BATCH_PROFILES.length,
    profilesTotal: CONNECTOR_PROFILES.length + BATCH_PROFILES.length,
    seedHookupAssignment: 'UNKNOWN_FAMILY_ONLY_NOT_ASSIGNED',
    sweepProviders: PROVIDER_SWEEP_20261231.length,
    sections: MATRIX_SECTION_ROWS.length,
    thinSections: MATRIX_SECTION_ROWS.filter((r) => r.thin)
      .map((r) => r.section),
    profileCategories: MATRIX_PROFILE_CATEGORY_ROWS.length,
    thinProfileCategories: MATRIX_PROFILE_CATEGORY_ROWS
      .filter((r) => r.thin).map((r) => r.id),
    providerAssignments: MATRIX_HOOKUP_ROWS
      .reduce((n, r) => n + r.providerCount, 0),
    gatewayActions: GATEWAY_CENSUS_COUNTS.actions,
    gatewayFamilies: GATEWAY_CENSUS_COUNTS.families,
    probeFamiliesCovered: GATEWAY_PROBE_BATCH1_COUNTS.familiesCoveredAfterBatch1,
    probeFamiliesRemaining: GATEWAY_PROBE_BATCH1_COUNTS.familiesRemaining,
    pendingNotCounted: MATRIX_PENDING_NOT_COUNTED.length,
    execution: CONNECTOR_EVERYTHING_MATRIX_EXECUTION,
  };
}

export function connectorEverythingMatrixProblems(): string[] {
  const out: string[] = [];
  const c = connectorEverythingMatrixCounts();
  if (c.hookups !== 113) out.push(`hookups:${c.hookups}!=113`);
  if (c.hookupCategories !== 14) out.push(`categories:${c.hookupCategories}!=14`);
  if (MATRIX_HOOKUP_CATEGORY_ROWS.reduce((n, r) => n + r.hookups, 0) !== 113)
    out.push('category hookup sum != 113');
  if (c.profilesTotal !== 376) out.push(`profiles:${c.profilesTotal}!=376`);
  if (c.sweepProviders !== 128) out.push(`sweep:${c.sweepProviders}!=128`);
  if (MATRIX_SECTION_ROWS.reduce((n, r) => n + r.sweepProviders, 0) !== 128)
    out.push('section sweep sum != 128');
  if (MATRIX_PROFILE_CATEGORY_ROWS.reduce((n, r) => n + r.profiles, 0) !== 376)
    out.push('profile category sum != 376');
  if (c.providerAssignments !== c.profilesBatch + c.sweepProviders)
    out.push('assignments != batch profiles + sweep');
  if (MATRIX_HOOKUP_CATEGORY_ROWS
    .reduce((n, r) => n + r.providerAssignments, 0) !== c.providerAssignments)
    out.push('category assignment sum != total assignments');
  if (c.gatewayActions !== 227 || c.gatewayFamilies !== 158)
    out.push(`gateway:${c.gatewayActions}/${c.gatewayFamilies}!=227/158`);
  if (c.probeFamiliesCovered !== 158 || c.probeFamiliesRemaining !== 0)
    out.push('probes != 158/158');
  for (const r of MATRIX_HOOKUP_ROWS) {
    if (r.limitLeft !== 'UNKNOWN') out.push(`limitLeft:${r.key}`);
    if (r.fallbacks[r.fallbacks.length - 1] !== 'NO_DATA')
      out.push(`fallback:${r.key}`);
    if (r.providerCount === 0 && !r.huntOwed) out.push(`zero-no-hunt:${r.key}`);
    if (r.canExecute !== false) out.push(`exec:${r.key}`);
  }
  for (const r of MATRIX_SECTION_ROWS) {
    if (r.fallbackChain[r.fallbackChain.length - 1] !== 'NO_DATA')
      out.push(`section-fallback:${r.section}`);
    if (r.thin && !r.huntOwed) out.push(`thin-no-hunt:${r.section}`);
    if (r.canExecute !== false) out.push(`exec:${r.section}`);
  }
  for (const r of [...MATRIX_HOOKUP_CATEGORY_ROWS,
    ...MATRIX_PROFILE_CATEGORY_ROWS]) {
    if (r.thin && !r.huntOwed) out.push(`thin-no-hunt:${r.id}`);
    if (r.canExecute !== false) out.push(`exec:${r.id}`);
  }
  if (connectorEverythingMatrixCanExecute() !== false)
    out.push('execution must stay DISABLED');
  return out;
}
