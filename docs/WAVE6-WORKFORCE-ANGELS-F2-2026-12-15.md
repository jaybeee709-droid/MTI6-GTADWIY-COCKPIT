# Wave6 lane WORKFORCE/ANGELS+F2 EVIDENCE (2026-12-15)

Base `e2056f6` (integration-wave5), worktree `w6-workforce`,
local commit only. No push/main/PR/production/money/secrets/
accounts/screens, no runtime activation, execution DISABLED.
Checker: `node scripts/wave6-workforce-angels-f2-test.mjs` —
47/47, 4 PARKED.

## Built

- **Census depth** (`src/workforce-census.ts`): integrity
  violations from the oversight audit and bot registry audit
  now ride in `census.violations` (prefixed `oversight:` /
  `bots:`) — a census over orphan/malformed alert records no
  longer reads clean. Non-array alert input leaves Angel live
  status unmeasured (`angelsActive/Standby: null`, line says
  unmeasured) instead of crashing or deriving 0/STANDBY;
  malformed entries are excluded from activity derivation; an
  invalid worker count echoes `null`, matching its line.
  Cold census unchanged: 7 APPROVED / 0 ACTIVE / 7 STANDBY,
  bots 58/58 presentation-only, 12 seats, 14 designs 0
  connected, dispatch HOLD, `canExecute: false`.
- **Angels detectors, design/record only**
  (`packages/knowledge-data/src/angel-oversight-detectors.ts`):
  malformed alert entries (null, blank/non-string id or state,
  `assignedAngelId` not string-or-null, non-array input) are
  counted (`alertsMalformed`) and violated, never fed to
  activity derivation, never silently dropped. Design record
  shape pinned: exactly one pair per approved Angel, ceiling
  must stay `PROPOSE_DETECTED_FOR_OWNER_CONFIRMATION`.
  `detectorProposalRecord` refuses null/non-string/oversized
  (summary >1000, source >500, id >128 or control chars)
  proposals instead of crashing/echoing raw. Approval is not
  activity; authority NONE; writes no alert.
- **Truth scan depth** (`src/workforce-truth.ts`): scan
  normalizes zero-width characters, hyphen/dash runs, and
  repeated whitespace before matching, and catches bare/
  adverbial evasions (bots live, all bots online, Angels
  currently monitoring, detectors actively scanning, STAR
  dispatching, workforce online, runtime enabled, missions
  running, presenters online, workers executing). Honest
  negated/measured wording, census lines, and flag lines stay
  clean. Detector connected > designs claim now also reads
  inconsistent (still UNVERIFIED, monitoring not asserted).
- **F2-OPEN-1 evidence depth** (`src/knowledge-bypass-surface.ts`,
  enforcement OFF, remainder OPEN): the Wave4/5 pins covered
  `src/` only. Now pinned exact-set + symbols:
  - `KNOWLEDGE_MOBILE_IMPORTERS` (6): every `mobile/`
    encyclopedia import, including `mobile/src/star/localBrain.ts`
    (mobile STAR DEMO brain gate-checks counts, then reads
    `ENCYCLOPEDIA_INDEX` directly — a whole-index read no gated
    query kind offers; classified `mobile-star`, parked with
    the ruling, not blessed or rewired).
  - `KNOWLEDGE_PACKAGE_INTERNAL_IMPORTERS` (16): every
    `packages/knowledge-data`-internal encyclopedia import.
  - Evasion channels measured zero: workers/+netlify/
    encyclopedia imports, default/namespace encyclopedia
    imports (named-import pin cannot be evaded), dynamic
    import/require outside `src/`.
  - Legacy JS side-effect channel pinned: 3
    `js/data/encyclopedia-*.js` specifiers, bridge only.
  - `classifyKnowledgeImporter` normalizes `./`, `//`,
    backslashes, leading `/` — path spelling cannot evade
    the pin or the workforce pattern.
  - `f2Open1Evidence()` derives the new counts,
    `mobileStarImporters`, and `enforcement: 'OFF'`.
- **GatePass fail-closed** (`src/knowledge-gate-boundary.ts`):
  verdict fields snapshotted once at issue (flipping getters
  cannot issue as ALLOW/record as DENY); whitespace-padded
  verdictId/domain/verb refused at issue. Single-use,
  burn-on-presentation, clone/JSON copies refused.
- **F4 shadow fail-closed** (`src/work-ledger.ts`, enforcement
  OFF): check fields snapshotted once; blank/padded/oversized/
  control-character actor/scope/work claims are malformed
  WOULD-DENY, never ALLOW. Shadow verdict vocabulary is
  closed: unknown permission levels / owner-gated classes,
  blank rule/scope, and ALLOW claiming an owner-gated class
  without OWNER_ONLY held all fail closed. Valid paths
  unchanged (owner ALLOW, STAR approve WOULD-DENY, WOULD-DENY
  proceeds only on Daniel's explicit authorization, DENY
  never).

## Verified

- Wave6 checker 47/47. Regressions: Wave5 workforce 24/24,
  Wave5 security 38/38, Wave4 workforce 29/29, Wave4
  security 27/27, Wave3 workforce-security 25/25,
  angel-oversight-detectors 12/12, angels-depth-parity
  25/25, workforce-assignments-audit 13/13, workforce-tribes
  31/31, f4-work-ledger 148/148, f2-permission-engine
  168/168, knowledge-gate-parity 8/8.
- Targeted `tsc --noEmit` clean on bypass-surface /
  workforce-truth / gate-boundary; full-repo tsc UNMEASURED
  in this worktree (timed out against symlinked older
  node_modules; all touched modules bundle via checker).

## PARKED — flag only, nothing changed

- **F2-OPEN-1-REMAINDER**: `src/mission-executors.ts` +
  `src/worker-runtime-core.ts` OPEN, plus mobile STAR
  whole-index read now pinned. Daniel ruling: (A) new gated
  census query kind + route via gate, (B) rule owner-only
  surfaces, or (C) leave OPEN pinned.
- **W3-4-MANASSEH-FLAG**: MANASSEH canonical / DAN alias vs
  Constitution keep-Dan. No canonicalization change.
- **W3-4-RUNTIME-HOLD-FLAG**: dispatch HOLD vs OPERATIONAL/
  OPEN labels. No gate flipped, Runtime not activated.
- **W4-CITYMODE-HARDCODED-0**: screens slice, untouched.
