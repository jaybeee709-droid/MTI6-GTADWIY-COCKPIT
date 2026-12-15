# Intelligence Fabric Depth-3 — wave2 lane F1 (2026-12-15)

Base `036c1a6`, branch `wave2/f`. Daniel go-ahead 2026-12-15
13:48 EST ("put more lanes more bots and spawn there workers on
every lane") — scope held to this queue item: extend the depth-2
audit, governed gate unchanged, **workers 0**, truth labels exact.
No push/main/PR #1/production/secrets/money; Runtime HOLD.

## Built (additive, backward-compatible)

`packages/knowledge-data/src/intel-fabric-audit.ts` —
`intelEvidenceAudit()` gains measured depth-3 sections; every
number is a count of recorded states handed in, UNKNOWN counted
as UNKNOWN, no score, no percentage:

- **Category census** — 23 lane×category rows (100 EARNING + 58
  DEX = 158), each with UNKNOWN/BLOCKED profitability counts.
- **Tribe proposal census** — all 12 canonical seats in canonical
  order, proposals summing to 158 (JUDAH 20, ISSACHAR 21, ASHER
  19, LEVI 17, ZEBULUN/JOSEPH/BENJAMIN 13, GAD/SIMEON 12,
  NAPHTALI 11, REUBEN 5, MANASSEH 2). Proposals only:
  PROPOSED_NOT_ASSIGNED, nobody assigned, no worker claimed.
  Manasseh/Dan canonicalization untouched (parked conflict, see
  `docs/WORKFORCE-REGISTRY-TRUTH-2026-12-15.md` P1).
- **UNKNOWN-gap profile** — histogram of UNKNOWN components per
  record `[0, 75, 0, 74, 9, 0]`: **every one of the 158 records
  carries at least one UNKNOWN component; fullyMeasured = 0**
  (a measured census zero, not an unmeasured claim). Profitability
  UNKNOWN 141/158, BLOCKED 5. The gap reads as a gap.
- **Owner-step census** — doNotJoin 5 (= BLOCKED census),
  ownerReviews 153, other 0. Owner acts himself; bots prepare.
- **Strategy audit** — capital ladder 4 stages sequential with
  entry evidence + guardrail named 4/4; 6 risk locks with
  downside named 6/6; 4 plays locked (≥2 known locks) 4/4 with
  downside + scale gate 4/4; guarantee/never-lose/risk-free
  claims 0; snapshot self-diff alerts 0, severity NOTICE only.
  Any defect is a named violation, not silent copy.
- **Rank head** — top 8 ids with profitability state carried
  (honeygain/swagbucks MODERATE, then WEAK) — ranking head is
  not dressed up as verified income.

Also: package export `./intel-fabric-audit` added (it was missing
while `./intel-fabric` was exported); web + mobile
`IntelFabricPanel` render one measured audit line (integrity,
evidence named/measured, UNKNOWN-carrying records, live seam
NOT_CONNECTED count, proposals, workers 0). No new section, tab,
screen, or count.

## Governed gate (unchanged, re-verified)

`src/intel-fabric-audit.ts` still reaches the Knowledge Layer
only via `checkAccess` / `knowledgeReadSync`: STAR encyclopedia
counts ALLOWED/OK; financialExecution DENIED
(knowledgeAccess/PROHIBITED, never NO_DATA); resourceEngine
NOT_CONNECTED/NO_DATA (permitted actor, absent source); unknown
principal DENIED on actor axis. F2-OPEN-1 remains
`OPEN_NOT_CLOSED_BY_THIS_AUDIT` — this lane neither closes it nor
uses the direct-adapter bypass.

## Tests

- `node scripts/intel-fabric-audit-test.mjs` — **29/29** (22
  depth-2 checks + 7 depth-3: category/Tribe sums exact vs the
  recorded fabric, histogram cross-checks the UNKNOWN census,
  owner-step/BLOCKED equality, strategy completeness, rank-head
  equality, export + panel lines).
- Related suites re-run in the lane report (intel-fabric,
  workforce-registry-truth).

## Parked / not done

Live-seam wiring per opportunity (still NOT_CONNECTED 158/158),
capital band thresholds (owner's to set), Manasseh/Dan ruling
(P1), Runtime gate label ruling (P2), push tap. Nothing here
spawns, assigns, signs, joins, or executes: `workers: 0`,
`canExecute: false`.
