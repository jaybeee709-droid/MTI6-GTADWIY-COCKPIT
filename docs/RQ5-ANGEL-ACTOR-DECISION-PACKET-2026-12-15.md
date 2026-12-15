# RQ5 — Angel Actor Decision Packet (2026-12-15)

Status: **UNRULED — denial untouched.** This packet prepares the
owner decision; it changes no behavior. Until the owner rules,
an Angel actor holds no capability: the permission engine denies
Angel actors as `angel-actor-unruled`, exactly as the Tool Router
does today. Angels remain a separate registry (7 approved, never
Tribe members) and act only through the owner-recorded alert
lifecycle, with the owner as the recorded actor.

## The question

May an Angel (MICHAEL, GABRIEL, RAPHAEL, URIEL, RAGUEL, SARIEL,
REMIEL) be an **actor** in the permission system — holding grants,
requesting tools through the Tool Router, and appearing as the
actor in audit records — or do Angels stay assignment-only
identities on owner-recorded alerts?

## Current state (evidence)

- `src/permission-engine.ts`: Angel actor denied
  (`angel-actor-unruled`, "Angels hold no capability until the owner
  rules (RQ5)").
- Tool Router: same denial; availability stays 0 for Angel actors.
- Assignment works today: owner assigns an approved Angel to a
  recorded alert; assignment never moves lifecycle state and
  never auto-verifies. Red remains canonical
  `isVerifiedActiveAlert` only.
- Knowledge Layer: approved Angels may read their own audit-trail
  records (Recall Q1/Q2); financial targets excluded; unknown
  Angel ids DENIED with no record identity revealed.

## Options for the owner

1. **Keep denial (status quo).** Angels assignment-only; owner is
   always the actor. Simplest audit story; no Angel capability.
2. **Read-only Angel actor.** Angels may hold observer-level
   grants (read own alert/audit records through Permission Law +
   Tool Router), no writes, no execution. Audit actor = Angel id,
   on-behalf-of owner recorded.
3. **Scoped alert-work actor.** Angels may additionally record
   evidence/holds/transitions on alerts assigned to them, through
   the same evidence gate; owner approval still required for
   CONFIRMED/ACTIVE. No financial, wallet, or credential scope —
   ever.
4. **Full principal parity.** Angels treated like Tribe principals
   for grants/ceilings. Not recommended: collapses the separate-
   registry law the owner set.

## Recommendation (preparation only)

Option 2 first, Option 3 only after recorded evidence that
read-only Angel acting is used and audited cleanly. Either way:
canonical identity = Angel registry id, MANASSEH/DAN alias law
unaffected, CAN_EXECUTE stays false, secret wall unchanged.

## What a ruling must name

- Which option, and which Angels (all 7 or named subset).
- Grant ceiling and domains (security domains only, or wider).
- Whether audit actor may be an Angel, and on-behalf-of shape.
- Tool Router tools in scope, if any.

Until that ruling: **denial stands, nothing in this packet is
wired.** Bots prepare, the owner rules and signs.
