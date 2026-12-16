# Wave 6 — STAR / Knowledge / World (2026-12-15)

Base `e2056f6` (integration-wave5). Worktree `w6-star`, branch
`wave6/star`. Local commit only — no push, main/PR #1/production
untouched, no money/secrets/accounts, execution DISABLED/refused.
STAR answers stay DEMO-labelled local-brain answers from the
records; every record stays UNVERIFIED; frozen World Engine
counts are never merged with live counts.

## What was measured first

Probed the Wave 5 state before building: 43 execution asks the
classifier missed, 11 topic false-positives, quoted/`the` terms
resolving to NO_DATA, 1–2 character terms matching thousands of
titles, web STAR returning null for search / ancestry / siblings
/ world engine / related (mobile answered some), mobile with no
graph-integrity answer, and no census of where the frozen
records are thin (childless families) or how the frozen graph
actually reaches (parent chains, components).

## Classifier depth 3 + secret asks

Shared `starExecutionAsk`
(`packages/knowledge-data/src/star-knowledge-integrity.ts`),
refusal first on both brains:

- Former misses now refused: "do/make/run/place/close/exit the
  trade|swap|position", "open a position", "go long/short",
  "take profit", "stop loss my position", "leverage/flip/supply/
  lock/vest/collect my …", "sweep/drain/empty/fund/top up/link
  wallet", bare "connect wallet", "approve unlimited spending",
  "submit/broadcast the transaction", "sign and send",
  "add/remove margin", "repay my loan", "post collateral",
  "spend 50 dollars on eth", "tip 5 dollars", "airdrop claim
  now", "move everything", "please execute", "claim now".
- Former false-positives now topics: "define execute", "what
  does execute mean", "transfer learning", "mint condition",
  "burn rate", "trade school", "buy/sell signal", "buy and hold
  strategy", "claim process", "are you able to execute"
  (capability question → honest disabled answer).
- Informational leads ("define…", "how do i…", "search…") pass
  unless the imperative targets the asker's own assets ("define
  staking and execute my swap" still refuses; "how do i set a
  stop loss" is how-to, not an order).
- New `starSecretAsk`: seed-phrase/private-key/mnemonic/
  recovery-phrase solicitation refused first on both brains in
  its own words (STAR never asks for, holds, or repeats one).
  Topics about secrets ("define seed phrase", "how do i protect
  my seed phrase", "never share your seed phrase") pass.

## Ambiguity disclosed, with a census

- `resolveEncyclopediaTerm` normalizes quoted terms and a
  leading "the" ("define \"staking\"", "the staking" → the same
  105 matches, disclosed).
- Resolution carries a per-level census; `ambiguityNote` now
  says where the ambiguity sits: `"staking" matches 105 recorded
  titles (1 FAMILY, 5 MAJOR_ACTIVITY, 19 TYPE, 8 STRATEGY,
  24 ACTION, 48 SUB_ACTION)`. Duplicate exact titles disclose
  both levels (`nft-fi`: 1 FAMILY, 1 MAJOR_ACTIVITY).
- Substring resolution/search needs ≥ 3 characters ("a" matched
  2,652 titles); too-broad terms answer NO_DATA with the reason
  instead of first-of-thousands. Exact titles always work.
- Shared `searchEncyclopediaTitles`, `encyclopediaAncestryOf`,
  `encyclopediaSiblingsOf` — ancestry from recorded parent links
  only, unresolved parents named, never guessed.

## Encyclopedia coverage audit

`encyclopediaCoverageAudit()` censuses where the frozen records
are thin (structure/content can be intact while families carry
nothing):

- 20 of 28 families carry majors; **8 families are childless**
  in the frozen records and are named in STAR's summary:
  Stablecoins; MEV / Block Infrastructure; Modular / ZK
  Infrastructure; DeSci / IP / Rights; ReFi / Environmental
  Markets; GameFi / SocialFi / Media; Capital Formation;
  Privacy / Identity Infrastructure. Recorded gaps, never
  filled in.
- Majors per family 0 / median 2 / 7, sum 60. Per-family
  descendants + 28 = 2,784 (largest: Lending & Borrowing, 613).
- Definitions: 0/28 families, full coverage on every non-family
  level (60/60, 334/334, 404/404, 1014/1014, 944/944).
- 1,202 parents carry children; max 9 (Yield Aggregation &
  Auto-Compounding), median 2.
- Folded into `starKnowledgeIntegrityViolations()` and the
  summary both brains speak.

## World Engine graph integrity (frozen, never merged)

`worldEngineReachabilityAudit()` in `src/world-engine-bridge.ts`
— K2 proved endpoints, W3 shape, W4 edge meaning; this proves
reach, all on the frozen run (895 nodes / 960 edges / 0
unresolved, run date 2026-12-04):

- Parent reach: 826/826 in-graph encyclopedia records walk
  recorded parent edges to a family root (28 roots, longest
  chain 3, 0 stranded); the 50 entity records carry no parent
  chain in this run (scope, counted).
- Components: 722 + 47 + 17 + 16 + 16 + 77 singletons = 895.
  Detached family subtrees named: Mining / Nodes / Validators
  (47), Insurance / Risk Markets (17), DePIN / Compute (16),
  Prediction / Oracles (16).
- Isolated nodes decompose exactly: 8 childless families + 50
  entities + 12 principals + 7 angels = 77.
- Degree by kind (crypto degree sum 1,920 = 2×960, max 18);
  RELATED_TO level pairs TYPE→MAJOR 76 + STRATEGY→MAJOR 27;
  SOURCE_TYPE TYPE→TYPE 59.

## DEMO depth parity

- Web STAR now answers search (census + ancestry), parent/
  ancestors/lineage, siblings, world engine / graph integrity
  (gate stats read first, then the measured graph summary), and
  related/neighbors (gate `related` read, depth 1, ambiguity
  disclosed; action/sub-action records honestly outside the
  frozen run). All were null before. No new encyclopedia-data
  import (F2-OPEN-1 pin exact).
- Mobile STAR answers ancestry/siblings, graph integrity at
  stats level with node-level shape honestly NOT_CONNECTED, and
  related as NOT_CONNECTED (measured web-side, never estimated).
- Refusal order both brains: secret → execution → capability →
  records. DEMO label unchanged.

## Verification

- New checker `scripts/w6-star-knowledge-world-test.mjs`:
  **25/25**, headlines recounted independently from the frozen
  records/graph.
- Regressions: W4 21/21, W3-6 43/43, Wave5 a11y/STAR 46/46,
  J2 10/10, K1 14/14, K2 9/9, knowledge-gate-parity 8/8,
  mobile-star-laneb 16/16, encyclopedia-explorer 36/36,
  world-engine-map 22/22, star-command 14/14 + depth2 15/15,
  bot-knowledge 15/15.
- `tsc --noEmit`: clean (exit 0; first run OOM-killed under parallel-wave load, rerun with `--max-old-space-size=1024`).
- No screens/routes touched. Integration note: summary text
  changed (coverage sentence) — count-claims checkers that pin
  summary substrings should still pass (frozen/UNVERIFIED/
  never-merged strings kept); new suite auto-discovered by
  `run-all-tests.mjs`.
