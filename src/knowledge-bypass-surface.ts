/* MTI6 — F2-OPEN-1 remainder: pinned bypass surface (Wave4
 * SECURITY-F2F4, 2026-12-15). SHADOW ONLY; enforcement OFF.
 *
 * The adapter leg is closed (10 per-domain adapters are
 * module-private in knowledge-layer.ts). What remains OPEN is
 * direct import of the encyclopedia source data, skipping the
 * 7-step Knowledge gate. This module does NOT close that and
 * does not pretend to: it pins the exact importer set, classifies
 * each importer, and lets the checker
 * (scripts/wave4-security-f2f4-test.mjs) fail closed on any NEW
 * direct importer or any workforce-pattern importer outside the
 * named remainder. Shrinking the remainder — routing an importer
 * through knowledgeReadSync or ruling it an owner surface — is
 * Daniel's call, one importer at a time; each removal updates
 * this pin in the same commit.
 *
 * Classification is a claim about today's code, not a grant:
 * - gated-home: the gate itself; the one legitimate importer.
 * - source-shim: re-export shim, no reads of its own.
 * - owner-surface: cockpit display code Daniel looks at; still
 *   a gate bypass in the strict sense, allowlisted by name only.
 * - workforce-remainder: workforce-adjacent code reading source
 *   data directly. OPEN defect, named, never silently blessed.
 */

export type KnowledgeImporterClass =
  | 'gated-home'
  | 'source-shim'
  | 'owner-surface'
  | 'workforce-remainder';

export interface KnowledgeDirectImporter {
  path: string;
  classification: KnowledgeImporterClass;
  note: string;
}

/** Every src file importing encyclopedia-data directly, pinned
 *  2026-12-15 against base 37fc125. Checker compares exact set. */
export const KNOWLEDGE_DIRECT_IMPORTERS: readonly KnowledgeDirectImporter[] = [
  { path: 'src/knowledge-layer.ts', classification: 'gated-home', note: 'The 7-step gate home; adapters module-private here.' },
  { path: 'src/encyclopedia-data.ts', classification: 'source-shim', note: 'Re-export shim over packages/knowledge-data; no reads.' },
  { path: 'src/command-console.ts', classification: 'owner-surface', note: 'Owner command console display index.' },
  { path: 'src/platform-evidence-depth.ts', classification: 'owner-surface', note: 'Evidence/depth display counts.' },
  { path: 'src/screens/CryptoWorkspaces-detail.tsx', classification: 'owner-surface', note: 'Owner screen.' },
  { path: 'src/screens/CryptoWorkspaces-surface.tsx', classification: 'owner-surface', note: 'Owner screen.' },
  { path: 'src/screens/OpportunityDashboardScreen.tsx', classification: 'owner-surface', note: 'Owner screen.' },
  { path: 'src/screens/lending-catalog-map.ts', classification: 'owner-surface', note: 'Owner screen catalog map.' },
  { path: 'src/worlds/CryptoWorld-core.tsx', classification: 'owner-surface', note: 'Owner world surface.' },
  { path: 'src/worlds/OtherWorlds-encyclopedia.tsx', classification: 'owner-surface', note: 'Owner encyclopedia surface.' },
  { path: 'src/worlds/OtherWorlds-opportunities.tsx', classification: 'owner-surface', note: 'Owner world surface.' },
  { path: 'src/worlds/OtherWorlds-positions.tsx', classification: 'owner-surface', note: 'Owner world surface.' },
  { path: 'src/mission-executors.ts', classification: 'workforce-remainder', note: 'OPEN: mission executor code reads CANONICAL_60/index directly, no gate. Route via knowledgeReadSync or rule owner-only.' },
  { path: 'src/worker-runtime-core.ts', classification: 'workforce-remainder', note: 'OPEN: worker runtime core reads counts/index directly, no gate. Runtime is HOLD, so no live worker reads today; still a bypass surface.' },
] as const;

/** F2-OPEN-1 stays OPEN while any workforce-remainder importer
 *  exists. Derived, never a hand-set boolean. */
export function f2Open1Remainder(): readonly KnowledgeDirectImporter[] {
  return KNOWLEDGE_DIRECT_IMPORTERS.filter((i) => i.classification === 'workforce-remainder');
}

export function f2Open1State(): 'OPEN' | 'OWNER_SURFACES_ONLY' {
  return f2Open1Remainder().length > 0 ? 'OPEN' : 'OWNER_SURFACES_ONLY';
}

/** Workforce-pattern paths must never import knowledge source
 *  data directly. A new match outside the pinned remainder is a
 *  checker failure, not a convention someone must remember. */
const WORKFORCE_PATH = /(^|\/)(workforce\/|worker-|mission-|bot-|tool-router-|star-)/;

export function isWorkforcePatternPath(path: string): boolean {
  return WORKFORCE_PATH.test(path);
}

/** Classify a candidate importer path against the pin.
 *  Unpinned workforce-pattern => 'unpinned-workforce' (refuse);
 *  unpinned anything else => 'unpinned' (needs a ruling + pin). */
export function classifyKnowledgeImporter(
  path: string,
): KnowledgeImporterClass | 'unpinned-workforce' | 'unpinned' {
  const pinned = KNOWLEDGE_DIRECT_IMPORTERS.find((i) => i.path === path);
  if (pinned) return pinned.classification;
  return isWorkforcePatternPath(path) ? 'unpinned-workforce' : 'unpinned';
}
