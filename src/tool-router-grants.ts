/* Owner grant confirmation prep (Lane 23, 2026-12-15).
 *
 * Availability is 0 until the owner confirms: proposals are not
 * grants. confirmStarGrants() is the ONLY orchestration the UI
 * calls, and only from an explicit owner tap — never on mount,
 * never automatically. Order matters (SQ-2(b)): scope first
 * (propose -> owner confirm -> in-force), then grantTool per
 * tool naming that scope. STAR-only in this prep: principal /
 * worker confirmation needs a named principal/mission picker
 * (owner ruling owed); Angel stays proposal-only (RQ5).
 *
 * Persistence truth: grants + scopes are IN-MEMORY, session-only.
 * A reload returns availability to 0; the grant EVENT stream
 * (mti6_tool_grants_v1) persists as history. The UI must say so.
 * wallet-watch-read is NOT_CONNECTED and is excluded from the
 * confirmable set — granting it would flip availability without
 * a connected seam. */
import { ACTOR_TOOL_PROPOSALS, equipmentFor } from './tool-router-equip';
import { getTool, grantTool, revokeTool } from './tool-router-registry';
import { confirmScope, getScope, listScopes, proposeScope, revokeScope } from './tool-router-scope';

export const STAR_GRANT_SCOPE_ID = 'scope-star-owner-confirmed';

export interface GrantConfirmResult {
  scopeId: string;
  confirmedTools: string[];
  skippedNotConnected: string[];
  alreadyGranted: string[];
}

/** Tools the owner may confirm for STAR right now: proposed AND
 *  seam-connected (WIRED/STRUCTURED). NOT_CONNECTED excluded. */
export function confirmableStarTools(): string[] {
  return ACTOR_TOOL_PROPOSALS.star.filter((id) => {
    const eq = equipmentFor(id);
    return eq !== null && eq.connected !== 'NOT_CONNECTED';
  });
}

export function starGrantState(): {
  proposed: number; confirmable: number; available: number;
  scopeInForce: boolean; sessionOnly: true;
} {
  const confirmable = confirmableStarTools();
  const available = confirmable.filter((id) => {
    const rec = getTool(id);
    return rec !== null && rec.enabled && rec.grant !== null &&
      rec.availability === 'AVAILABLE';
  }).length;
  const scope = getScope(STAR_GRANT_SCOPE_ID);
  return {
    proposed: ACTOR_TOOL_PROPOSALS.star.length,
    confirmable: confirmable.length,
    available,
    scopeInForce: scope !== null && scope.status === 'in-force',
    sessionOnly: true,
  };
}

/** Owner-tap only. Idempotent: an in-force scope is reused and
 *  already-granted tools are reported, never re-granted. */
export function confirmStarGrants(grantedBy: string): GrantConfirmResult {
  if (grantedBy !== 'owner') {
    throw new Error("confirmStarGrants: grantedBy must be 'owner' — only the owner may confirm grants.");
  }
  const confirmable = confirmableStarTools();
  const skippedNotConnected = ACTOR_TOOL_PROPOSALS.star.filter(
    (id) => !confirmable.includes(id),
  );
  const accessKinds = [...new Set(
    confirmable.flatMap((id) => getTool(id)?.accessKinds ?? []),
  )];
  let scope = getScope(STAR_GRANT_SCOPE_ID);
  if (!scope) {
    scope = proposeScope({
      id: STAR_GRANT_SCOPE_ID,
      actor: { kind: 'star' },
      toolIds: confirmable,
      accessKinds,
      proposedBy: 'star',
    });
  }
  if (scope.status === 'proposed') scope = confirmScope(STAR_GRANT_SCOPE_ID, 'owner');
  if (scope.status !== 'in-force') {
    throw new Error('confirmStarGrants: scope ' + STAR_GRANT_SCOPE_ID + ' is ' + scope.status + '.');
  }
  const confirmedTools: string[] = [];
  const alreadyGranted: string[] = [];
  for (const id of confirmable) {
    const rec = getTool(id);
    if (rec && rec.enabled && rec.grant) { alreadyGranted.push(id); continue; }
    grantTool(id, {
      grantedBy: 'owner',
      grantedAt: new Date().toISOString(),
      scope: STAR_GRANT_SCOPE_ID,
      proposedBy: 'star',
    });
    confirmedTools.push(id);
  }
  return { scopeId: STAR_GRANT_SCOPE_ID, confirmedTools, skippedNotConnected, alreadyGranted };
}

/** Owner-tap revoke: availability returns to 0 for STAR tools. */
export function revokeStarGrants(grantedBy: string): { revokedTools: string[] } {
  if (grantedBy !== 'owner') {
    throw new Error("revokeStarGrants: grantedBy must be 'owner'.");
  }
  const revokedTools: string[] = [];
  for (const id of confirmableStarTools()) {
    const rec = getTool(id);
    if (rec && rec.grant) { revokeTool(id); revokedTools.push(id); }
  }
  const scope = listScopes().find((s) => s.id === STAR_GRANT_SCOPE_ID);
  if (scope && scope.status === 'in-force') revokeScope(STAR_GRANT_SCOPE_ID);
  return { revokedTools };
}
