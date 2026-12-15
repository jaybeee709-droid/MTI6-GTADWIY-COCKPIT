/* MTI6 — Knowledge Layer gate boundary (F2, MAP §8.4).
 *
 * Applied 2026-12-08 to the development branch (F2 build,
 * worktree build-b-f2). NOT pushed, NOT deployed. See
 * docs/F2-PERMISSION-ENGINE.md.
 *
 * THE OPEN DEFECT (F2-OPEN-1). The Knowledge Layer has a 7-step
 * governed read gate, and workforce code can call a per-domain
 * adapter directly and skip the gate entirely. Enforcement today
 * is by convention and grep. That is not enforcement — it is a
 * bypass, and this file names it as one.
 *
 * Wave2-g slice (2026-12-15): the 10 per-domain adapters in
 * src/knowledge-layer.ts are now module-private (un-exported;
 * zero external callers existed), so no workforce code can import
 * an adapter directly — stronger than a GatePass for that leg,
 * and pinned by scripts/wave2-g-reconciliation-test.mjs. The
 * GatePass machinery below remains for any future adapter that
 * must be exported. F2-OPEN-1 still stays OPEN for the remainder:
 * direct source imports (encyclopedia-data et al.) in owner
 * cockpit surfaces — closing that needs Daniel's ruling on which
 * surfaces are workforce vs owner. Never call the whole defect
 * closed by convention.
 *
 * How the boundary works once wired:
 * - knowledgeRead / knowledgeReadSync run the Permission Engine
 *   check first (actor, verb, domain Knowledge Systems,
 *   resource = the record, category Knowledge Write for writes,
 *   scope, authority).
 * - On ALLOW (or WOULD-DENY in observe mode, under the governed
 *   path) they issue a GatePass — a branded, single-use,
 *   short-lived pass object — and hand it to the adapter.
 * - The adapter calls requireGatePass(pass) at entry. A direct
 *   call without a pass is refused at the module boundary and
 *   the refusal is recorded. The boundary is enforced in code
 *   (the adapter is not callable from workforce code except
 *   through the gated module), not in a comment and not by a
 *   grep that someone must remember to run.
 *
 * A GatePass is NOT a credential and NOT a permission. It is a
 * single-call receipt proving the check ran. It carries no
 * authority beyond the check that issued it, it cannot be
 * reused, and it expires after one use or 5 seconds,
 * whichever comes first.
 */

import type { PermissionVerdict } from './permission-engine';

const GATE_PASS_BRAND = Symbol('mti6-knowledge-gate-pass');

export interface GatePass {
  [GATE_PASS_BRAND]: true;
  /** The verdict that issued this pass. */
  verdictId: string;
  domain: string;
  verb: string;
  issuedAtMs: number;
  used: boolean;
}

/** Issue a GatePass for a check that passed. Called ONLY by
 *  the gated read path (knowledgeRead / knowledgeReadSync)
 *  after the Permission Engine check. In observe mode a
 *  WOULD-DENY still issues a pass — the action proceeds only
 *  under the governed path — and the pass is marked with the
 *  would-deny verdict id so the shadow log joins to it. */
export function issueGatePass(
  verdict: PermissionVerdict,
  domain: string,
  verb: string,
  nowMs: number,
): GatePass {
  return {
    [GATE_PASS_BRAND]: true,
    verdictId: verdict.verdictId,
    domain,
    verb,
    issuedAtMs: nowMs,
    used: false,
  };
}

/** The adapter-side boundary. Returns true only for a live,
 *  unused, unexpired GatePass for this domain + verb, and
 *  consumes it (single-use). Every other call is refused.
 *  The caller records the refusal. */
export function requireGatePass(
  pass: unknown,
  domain: string,
  verb: string,
  nowMs: number,
): pass is GatePass {
  if (!pass || typeof pass !== 'object') return false;
  const p = pass as Partial<GatePass>;
  if (p[GATE_PASS_BRAND] !== true) return false;
  if (p.used) return false;
  if (p.domain !== domain || p.verb !== verb) return false;
  if (typeof p.issuedAtMs !== 'number') return false;
  // Single-use, 5-second life: a pass cannot be replayed
  // later or carried to another call.
  if (nowMs - p.issuedAtMs > 5000) return false;
  p.used = true;
  return true;
}

/** Convenience wrapper for adapter authors: run the gated
 *  path, or return the refusal. `run` receives the GatePass
 *  and performs the adapter read. */
export function withGatePass<T>(
  pass: unknown,
  domain: string,
  verb: string,
  nowMs: number,
  run: (gatePass: GatePass) => T,
): { ok: true; value: T } | { ok: false; reason: string } {
  if (!requireGatePass(pass, domain, verb, nowMs)) {
    return {
      ok: false,
      reason: 'Direct adapter call refused at the module boundary: no live GatePass for this domain and verb. The Knowledge Layer gate is the only path to a knowledge adapter (F2-OPEN-1).',
    };
  }
  return { ok: true, value: run(pass as GatePass) };
}
