# Wave12 — Browser Manager Stage 0 shadow depth

Base f31e08d. Shadow/observe only; no live fetch (tripwire 0
in test), no navigation/sign-in/forms/submission.

- Scope naming a Stage 1/2 capability (navigate/click/type/
  session/sign-in/submit/write…) refuses REFUSED_NOT_STAGE_0
  at gate step 5, not merely out-of-scope.
- URL guard: `;`-parameters on any segment, ref-range segments
  (`development...main`), and tag archives refuse; development
  repo/raw shapes unchanged. (Fail-closed: a filename containing
  `..` also refuses.)
- capFetchReturn: invalid/future fetchedAt reads UNKNOWN
  freshness, never LIVE.
- auditBrowserShadowRecords(): stored verdict records claiming
  allowed/fetchPlan/live execution or impossible verdict/refusal
  pairings are named violations.
Test: `scripts/wave12-browser-shadow-test.mjs`.
