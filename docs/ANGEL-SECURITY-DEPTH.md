# Angel Security Depth (Lane W2-6, Dec 14, 2026)

Base: development 0522f92. Local lane commit only; coordinator integrates.

## Audit (what already existed)

- Angel registry single-homed in `packages/knowledge-data/src/angel-registry.ts`:
  4 approved (MICHAEL, GABRIEL — KJV; RAPHAEL, URIEL — Apocrypha), RAGUEL /
  SARIEL / REMIEL UNVERIFIED / NOT ACTIVATED, derived ACTIVE/STANDBY status.
- Web store `src/angel-security.ts`: owner intake, lifecycle allowlist
  DETECTED → VERIFYING → CONFIRMED → ACTIVE → MITIGATING → RESOLVED →
  POST_INCIDENT_REVIEW, Angel assignment (UNVERIFIED refused), counts.
- AngelsPanel, SecurityWorld intake UI, Globe red rule (history-checked),
  `angelRead*` Knowledge Layer seams incl. audit view, STAR angels line,
  thin mobile SecurityScreen.
- Gaps: evidence was untyped `unknown[]` and never gated anything (the
  create note even claimed evidence that did not exist); domains had no
  board; remediations/holds collections existed with no model or UI;
  audit seam was newest-20-for-everyone, not own-records; mobile showed
  registry + lifecycle chips only.

## Built

1. **Shared model** `packages/knowledge-data/src/angel-security-model.ts`
   (+ package export): 4 domains with scope, lifecycle state meanings,
   typed evidence (`AlertEvidence`, kinds, secret-shaped refusal),
   `transitionGate` (CONFIRMED/ACTIVE require recorded evidence; ACTIVE
   requires CONFIRMED history), `alertVisibility`
   (RECORD_ONLY / ALARM_VISIBLE / INCONSISTENT), canonical Globe-red rule
   `isVerifiedActiveAlert` (ACTIVE + CONFIRMED history + evidence),
   domain/lifecycle summaries, `SAFE_REMEDIATIONS` prepare-only catalog
   (reversible, owner-required, `executes: false`) + `remediationPlan`,
   `starSecuritySummary` (QUIET_NOT_CONNECTED / RECORDED_ALERTS /
   VERIFIED_ACTIVE_ALERT — quiet is a recorded absence, never an
   all-clear claim).
2. **Web store**: constants single-homed in the model, re-exported (web
   imports unchanged); typed evidence; `addEvidence`; transition gate +
   hold refusal enforced in `transitionAlert`; `placeHold`/`releaseHold`
   (RAPHAEL) recorded in history + `store.holds`; create note no longer
   claims evidence.
3. **AngelsPanel**: domain board (posture per domain), evidence-gate
   counts, STAR security summary, safe-remediation doctrine.
4. **SecurityWorld**: per-alert evidence attach (kind/summary/source),
   evidence list, visibility reason, hold place/release, prepared
   remediation plan. Gate errors surface in the existing message line.
5. **Knowledge Layer**: `angelReadOwnAuditTrail` — own records only
   (Recall Q1/Q2: actor is the Angel, or target is a security alert
   assigned to it); financial-target excluded, not redacted; denial
   reveals no record identity. Existing A-OQ-6 audit view unchanged.
6. **STAR seam**: `star-context` angels line appends the security
   posture summary.
7. **Mobile parity**: gated `readSecurityModel()` in
   `mobile/src/data/registry.ts`; SecurityScreen shows posture, domain
   board, lifecycle meanings, evidence/Globe-red rules, safe
   remediations, per-Angel roles — all QUIET / NOT_CONNECTED honest
   (no alert store mirrored; nothing invented).

## Truth discipline

No detectors, no fabricated alerts/events/telemetry; ships quiet where
no runtime exists. WORKERS ACTIVE = 0 / NOT_CONNECTED untouched. Counts
53 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg = 58,
modes 31, bots 58/58 untouched (counts refreshed 2026-12-15). IndexedDB stays v3 (alert store
remains localStorage `mti6_angel_security_v1`, same shape). Secret wall:
evidence refuses secret-shaped text; no credential values anywhere.
Unknown angel ids are never presented as approved and cannot be assigned.

## Coordinator notes

- Globe (`globe-living-depth.ts`) still derives red from state+history;
  `isVerifiedActiveAlert` is the canonical evidence-inclusive rule for
  the Globe lane to adopt — not edited here to avoid lane collision.
- Mobile tsc not claimed (mobile deps not installed in lane); mobile
  code follows existing patterns and is covered by source-contract checks.

## Addendum — 7 Angels activation (Dec 14, 2026)

Owner ruling Dec 14, 2026: "Its supposed to be 7 angels", "Build them".
RAGUEL, SARIEL (alias SARAQAEL, one entry) and REMIEL are now APPROVED
alongside MICHAEL, GABRIEL, RAPHAEL, URIEL — in the TS registry
(`angel-registry.ts`), `APPROVED_ANGELS` (bot-presence-v4, roster
1+12+7), the vanilla `js/angel-identities.js`, Angel looks, panels,
mobile, STAR lines, and the regenerated World Engine graph (ANGEL: 7).
Source book for the three remains UNKNOWN, not asserted; approval never
invents a source. Denial paths still refuse genuinely unknown angel ids.
