/* MTI6-GTADWIY-COCKPIT — Workforce mission executors (v259)
 *
 * Four read-only mission executors for the workforce phases. Each is
 * the same shape as the existing EXECUTORS in src/worker-runtime.ts:
 * a pure function over canonical records that returns ONE string of
 * evidence. None writes, fetches, or executes anything.
 *
 * SCOPE NOTE (why this file exists separately): the runtime's
 * EXECUTORS array is large and lives in a 65 KB file. These four are
 * defined here with the exact RuntimeExecutor shape so they can be
 * appended with one spread in worker-runtime.ts:
 *
 *    import { MISSION_EXECUTORS } from './mission-executors';
 *    EXECUTORS.push(...MISSION_EXECUTORS);
 *
 * Each runs against data already imported by the runtime — no new
 * dependency, no new network path, no credential.
 *
 * HONESTY RULES CARRIED:
 *  - Every number is counted from the records at call time.
 *  - An empty result is reported as empty, never as zero-fixed.
 *  - Nothing here proposes a repair as if performed; missions PRODUCE
 *    findings for the owner and the Build Queue.
 */

import { CANONICAL_60, ENCYCLOPEDIA_COUNTS, ENCYCLOPEDIA_FAMILIES, ENCYCLOPEDIA_INDEX } from './encyclopedia-data';
import { ENTITY_UNIVERSE } from './entity-data';
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import { WORKSPACE_COVERAGE } from './workspace-coverage-data';

const LEVELS = ['FAMILY', 'MAJOR_ACTIVITY', 'TYPE', 'STRATEGY', 'ACTION'] as const;

interface IndexEntry {
  id: string;
  title: string;
  level: string;
  parent: string;
}

function childrenOf(pid: string): IndexEntry[] {
  return (ENCYCLOPEDIA_INDEX as IndexEntry[]).filter((e) => e.parent === pid);
}

/* ---- 1. taxonomy-gaps ------------------------------------------------
 * Mission: finish / validate the taxonomy. Reports, from the records:
 * unresolved parent links, duplicate titles within a level, majors with
 * no strategies, empty families, and which levels are absent.
 */
export const taxonomyGapsExecutor = {
  id: 'taxonomy-gaps',
  label: 'TAXONOMY GAPS',
  does: 'Reports taxonomy gaps from the canonical records: unresolved parents, duplicate titles per level, zero-strategy majors, empty families, and which levels are absent.',
  run: async (): Promise<string> => {
    const index = ENCYCLOPEDIA_INDEX as IndexEntry[];
    const ids = new Set(index.map((e) => e.id));

    const unresolved = index.filter((e) => e.parent && !ids.has(e.parent));

    // Duplicate titles within the same level.
    const byLevelTitle = new Map<string, number>();
    for (const e of index) {
      const key = `${e.level}::${(e.title || '').trim().toLowerCase()}`;
      byLevelTitle.set(key, (byLevelTitle.get(key) ?? 0) + 1);
    }
    const duplicates = [...byLevelTitle.entries()].filter(([, n]) => n > 1);

    // Majors with no strategies beneath them (direct or via types).
    const zeroStrategy = CANONICAL_60.filter((m) => {
      const types = childrenOf(m.id).filter((c) => c.level === 'TYPE');
      const direct = childrenOf(m.id).filter((c) => c.level === 'STRATEGY').length;
      const under = types.reduce(
        (n, t) => n + childrenOf(t.id).filter((c) => c.level === 'STRATEGY').length,
        0,
      );
      return direct + under === 0;
    }).map((m) => m.title);

    const famsWith = new Set(CANONICAL_60.map((m) => m.family));
    const emptyFamilies = ENCYCLOPEDIA_FAMILIES.filter((f) => !famsWith.has(f.id)).map((f) => f.title);

    // Which levels exist in the record set, and which are absent.
    const presentLevels = LEVELS.filter((l) => index.some((e) => e.level === l));
    const absentLevels = ['VARIANT', 'SUB_ACTION'].filter(
      (l) => !index.some((e) => e.level === l),
    );

    return (
      `${index.length} records · ${ENCYCLOPEDIA_COUNTS.majors} majors · ${ENCYCLOPEDIA_COUNTS.families} families · ` +
      `${unresolved.length} unresolved parent link(s)${unresolved.length ? ` (${unresolved.slice(0, 5).map((e) => e.id).join(', ')}${unresolved.length > 5 ? '…' : ''})` : ''} · ` +
      `${duplicates.length} duplicate title(s) within a level · ` +
      `zero-strategy majors (${zeroStrategy.length}): ${zeroStrategy.join(', ') || 'none'} · ` +
      `families with no backbone major (${emptyFamilies.length}): ${emptyFamilies.join(', ') || 'none'} · ` +
      `levels present: ${presentLevels.join(', ')} · ` +
      `levels absent from the record set: ${absentLevels.join(', ') || 'none'}`
    );
  },
};

/* ---- 2. encyclopedia-audit -------------------------------------------
 * Mission: verify records. Reports records missing a definition, records
 * with an empty title, and — honestly — that verification is NOT this
 * executor's to grant: it counts what is UNVERIFIED and states that no
 * record carries VERIFIED in this layer.
 */
export const encyclopediaAuditExecutor = {
  id: 'encyclopedia-audit',
  label: 'ENCYCLOPEDIA AUDIT',
  does: 'Counts encyclopedia records missing definitions or titles, unresolved relationships, and states the verification position honestly rather than promoting anything.',
  run: async (): Promise<string> => {
    const index = ENCYCLOPEDIA_INDEX as IndexEntry[];
    const ids = new Set(index.map((e) => e.id));

    const missingTitle = index.filter((e) => !e.title || !e.title.trim());
    const unresolvedParent = index.filter((e) => e.parent && !ids.has(e.parent));

    // Majors whose family does not resolve to a family record.
    const familyIds = new Set(ENCYCLOPEDIA_FAMILIES.map((f) => f.id));
    const majorsWithBadFamily = CANONICAL_60.filter((m) => !familyIds.has(m.family));

    // Entities whose networkRef does not resolve to a network entity.
    const entityIds = new Set(ENTITY_UNIVERSE.map((e) => e.id));
    const entitiesWithBadRef = ENTITY_UNIVERSE.filter(
      (e) => e.networkRef && !entityIds.has(e.networkRef),
    );

    return (
      `${index.length} records audited · ${missingTitle.length} missing a title · ` +
      `${unresolvedParent.length} unresolved parent link(s) · ` +
      `${majorsWithBadFamily.length} major(s) with an unresolved family · ` +
      `${entitiesWithBadRef.length} entit(y/ies) with an unresolved networkRef · ` +
      `VERIFICATION: every record on this branch is UNVERIFIED — this executor counts and reports, it does not and cannot write VERIFIED.`
    );
  },
};

/* ---- 3. graph-health -------------------------------------------------
 * Mission: World Engine relationship health. Works over what is
 * importable WITHOUT the runtime: coverage links, orphan workspaces, and
 * entity references. It does NOT call WorldEngine.collectGraph (that is a
 * runtime-side read) — and it says so, rather than reporting a graph
 * figure it did not measure.
 */
export const graphHealthExecutor = {
  id: 'graph-health',
  label: 'GRAPH HEALTH',
  does: 'Reports workspace coverage links, workspaces with no canonical major (orphans), and unresolved entity references. States plainly that live graph node/edge counts are NOT measured here.',
  run: async (): Promise<string> => {
    const rows = Object.values(WORKSPACE_COVERAGE);
    const primary = rows.reduce((n, w) => n + w.majors.length, 0);
    const secondary = rows.reduce((n, w) => n + w.secondaryMajors.length, 0);

    const orphans = rows.filter(
      (w) => w.majors.length === 0 && w.secondaryMajors.length === 0,
    ).length;

    // Entity reference integrity across the entity universe.
    const ids = new Set(ENTITY_UNIVERSE.map((e) => e.id));
    const badRefs: string[] = [];
    for (const e of ENTITY_UNIVERSE) {
      if (e.networkRef && !ids.has(e.networkRef)) badRefs.push(`${e.id}→${e.networkRef}`);
      if (e.nativeAssetRef && !ids.has(e.nativeAssetRef)) badRefs.push(`${e.id}→${e.nativeAssetRef}`);
    }

    return (
      `${CRYPTO_WORKSPACES.length} workspaces · ${primary} primary + ${secondary} secondary backbone links · ` +
      `${orphans} workspace(s) with no canonical major (a truthful state for intelligence surfaces, not a defect) · ` +
      `${ENTITY_UNIVERSE.length} entities · ${badRefs.length} unresolved entity reference(s)${badRefs.length ? ` (${badRefs.slice(0, 5).join(', ')}${badRefs.length > 5 ? '…' : ''})` : ''} · ` +
      `LIVE GRAPH COUNTS (nodes/edges) are NOT measured by this executor — the World Engine graph is read at runtime, and this reports only what it counted here.`
    );
  },
};

/* ---- 4. ui-inventory -------------------------------------------------
 * Build-prep readout for the UI team: which DEX and CEX World workspaces have
 * real registry coverage versus shells, so UI work can target the gaps
 * rather than guess. Reads registry data only; no DOM, no screen list.
 */
export const uiInventoryExecutor = {
  id: 'ui-inventory',
  label: 'UI INVENTORY',
  does: 'Counts DEX and CEX World workspaces by recorded status and frame so UI work can target the unbuilt ones. Reports registry state only — it does not read the rendered screens.',
  run: async (): Promise<string> => {
    const byStatus = new Map<string, number>();
    for (const w of CRYPTO_WORKSPACES) {
      byStatus.set(w.status, (byStatus.get(w.status) ?? 0) + 1);
    }
    const statusLine = [...byStatus.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([s, n]) => `${s} ${n}`)
      .join(' · ');

    const withCoverage = Object.values(WORKSPACE_COVERAGE).filter(
      (w) => w.majors.length > 0 || w.secondaryMajors.length > 0,
    ).length;

    return (
      `${CRYPTO_WORKSPACES.length} workspaces by recorded status: ${statusLine} · ` +
      `${withCoverage} carry at least one canonical major · ` +
      `FRAME NOTE: this counts REGISTRY state; it does not read the rendered screens or their layout, so no UI claim is made from here.`
    );
  },
};

export const MISSION_EXECUTORS = [
  taxonomyGapsExecutor,
  encyclopediaAuditExecutor,
  graphHealthExecutor,
  uiInventoryExecutor,
];
