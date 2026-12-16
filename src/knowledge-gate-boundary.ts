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
 * direct source imports (encyclopedia-data et al.) — pinned and
 * classified in src/knowledge-bypass-surface.ts (Wave4 SECURITY-
 * F2F4): owner surfaces allowlisted, two workforce-adjacent
 * importers named OPEN. Closing that remainder needs Daniel's
 * ruling on which surfaces are workforce vs owner. Never call
 * the whole defect closed by convention.
 *
 * Wave4 hardening: passes are registered in a module-private
 * WeakSet at issue and consumed in a second WeakSet, so a
 * hand-built object with the brand shape, a copied pass, or a
 * pass whose `used` flag was reset is refused; the pass object
 * is frozen. A DENY (or malformed) verdict issues NO pass, and
 * future-dated / non-finite timestamps fail closed. Honest
 * limit: issueGatePass is still an exported function — any
 * in-bundle caller can call it with a fabricated ALLOW-shaped
 * verdict. It is a receipt, not a credential; the real closure
 * remains module-private adapters (done) + routing the pinned
 * direct importers through the gate (Daniel's ruling).
 *
 * Wave5 hardening: presenting a live pass that fails domain /
 * verb / clock checks BURNS it (consumed before refusal), so a
 * pass cannot be probed across domains or retried until the
 * clock suits; issue refuses blank/oversized/control-character
 * verdict ids, domains, and verbs, and negative clocks.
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

/** Module-private registries: only objects actually issued here
 *  are live, and consumption cannot be undone by mutating the
 *  pass (it is frozen, and `used` is informational only). */
const ISSUED_PASSES = new WeakSet<object>();
const CONSUMED_PASSES = new WeakSet<object>();
export const GATE_PASS_TTL_MS = 5000;

export interface GatePass {
  [GATE_PASS_BRAND]: true;
  /** The verdict that issued this pass. */
  verdictId: string;
  domain: string;
  verb: string;
  issuedAtMs: number;
  /** Informational at issue; consumption lives in the private
   *  registry above, never in this mutable-looking field. */
  used: boolean;
}

/** Issue a GatePass for a check that passed. Called ONLY by
 *  the gated read path (knowledgeRead / knowledgeReadSync)
 *  after the Permission Engine check. In observe mode a
 *  WOULD-DENY still issues a pass — the action proceeds only
 *  under the governed path — and the pass is marked with the
 *  would-deny verdict id so the shadow log joins to it.
 *  A DENY or malformed verdict issues NO pass (throws): a hard
 *  refusal must never be convertible into a live receipt. */
export function issueGatePass(
  verdict: PermissionVerdict,
  domain: string,
  verb: string,
  nowMs: number,
): GatePass {
  /* Wave6: snapshot the verdict fields exactly once (flipping
   * getters cannot issue as ALLOW and record as DENY), and
   * refuse whitespace-padded words — a pass issued for
   * ' encyclopedia ' could never be presented for
   * 'encyclopedia' and would only burn; refuse it at issue. */
  const snap = verdict && typeof verdict === 'object'
    ? { verdictId: verdict.verdictId, verdict: verdict.verdict }
    : null;
  const cleanWord = (w: unknown): w is string =>
    typeof w === 'string' && w.trim().length > 0 && w === w.trim()
    && w.length <= 128
    // eslint-disable-next-line no-control-regex
    && !/[\u0000-\u001f\u007f]/.test(w);
  if (!snap
    || !cleanWord(snap.verdictId)
    || (snap.verdict !== 'ALLOW' && snap.verdict !== 'WOULD-DENY')
    || !cleanWord(domain)
    || !cleanWord(verb)
    || !Number.isFinite(nowMs) || nowMs < 0) {
    throw new Error('GatePass refused: only a well-formed ALLOW or WOULD-DENY (shadow) verdict issues a pass; DENY and malformed verdicts never do (F2-OPEN-1).');
  }
  const pass: GatePass = Object.freeze({
    [GATE_PASS_BRAND]: true as const,
    verdictId: snap.verdictId,
    domain,
    verb,
    issuedAtMs: nowMs,
    used: false,
  });
  ISSUED_PASSES.add(pass);
  return pass;
}

/** The adapter-side boundary. Returns true only for a live,
 *  unused, unexpired GatePass for this domain + verb, and
 *  consumes it (single-use). Every other call is refused:
 *  forged/copied objects (not in the issued registry), replay
 *  after consumption, future-dated passes, and non-finite
 *  clocks all fail closed. The caller records the refusal. */
export function requireGatePass(
  pass: unknown,
  domain: string,
  verb: string,
  nowMs: number,
): pass is GatePass {
  if (!pass || typeof pass !== 'object') return false;
  if (!ISSUED_PASSES.has(pass) || CONSUMED_PASSES.has(pass)) return false;
  // Burn on presentation: from here the pass is consumed whether
  // it passes or not. A mismatched/expired/future-dated attempt
  // cannot be retried against another domain, verb, or clock.
  CONSUMED_PASSES.add(pass);
  const p = pass as Partial<GatePass>;
  if (p[GATE_PASS_BRAND] !== true) return false;
  if (p.domain !== domain || p.verb !== verb) return false;
  if (typeof p.issuedAtMs !== 'number' || !Number.isFinite(p.issuedAtMs)) return false;
  if (!Number.isFinite(nowMs)) return false;
  const ageMs = nowMs - p.issuedAtMs;
  // Single-use, 5-second life, never future-dated: a pass cannot
  // be replayed later, carried to another call, or pre-issued.
  if (ageMs < 0 || ageMs > GATE_PASS_TTL_MS) return false;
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
