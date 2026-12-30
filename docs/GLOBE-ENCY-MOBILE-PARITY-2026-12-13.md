# Globe polish + Encyclopedia depth + mobile/tablet parity (2026-12-13)

> Reconciliation 2026-12-29 (owner approved depth2-only, Proceed
> despite the check): only the unique depth2 module + trimmed test
> + this doc landed onto development `676d4b0`, with one export line
> and one shim re-export line. The held mobile/Globe screen files
> were superseded by later landed work and were NOT applied;
> current screens stay untouched. Main untouched, PR #1 stands.

Base: development `8a6bbda` (8a6bbdabe28bdb1646aba93c476c5dfdd13cf344).
Main `f785c45` untouched. PR #1 do-not-merge stands.

## What changed

- `packages/knowledge-data/src/encyclopedia-depth2.ts` (new, shared
  web + Expo): one-call record detail (ancestry, recorded children,
  siblings/cousins, provenance, verification checklist, citation,
  concrete gaps), level browse with measured counts,
  search-with-facets, and a census line whose parts sum to 2,784
  (28/60/334/404/1,014/944). Read-only derivation over the frozen
  index: every record stays UNVERIFIED, TAXONOMY_IMPORTED is an
  import status, identity anchor UNKNOWN, gaps shown as gaps, no
  score/return/APY/execution field, unknown ids reported as null.
- `packages/knowledge-data/package.json`: adds the
  `./encyclopedia-depth2` export (staged copy is minified JSON —
  integrator may instead add the single line
  `"./encyclopedia-depth2": "./src/encyclopedia-depth2.ts",`
  after `./encyclopedia-data` to keep pretty formatting).
- `src/encyclopedia-explorer.ts`: web shim re-exports depth2 from
  the single home.
- `mobile/src/screens/EncyclopediaScreen.tsx`: phone = tablet
  parity with web — shared multi-field search (title/definition/
  id/ancestor) with per-level facet chips (44px), pressable 44px
  rows drilling into record detail (ancestry, definition or gap,
  children, siblings, cousins, provenance, checklist, citation),
  census line now includes the 944 sub-actions (previously the
  displayed parts did not sum to 2,784). Knowledge Layer gate and
  denial behaviour preserved; NO_DATA honest.
- `mobile/src/screens/GlobeScreen.tsx`: one-viewport globe with
  left/right edge toggles kept; Explore sheet now carries the full
  selector — TRAFFIC / BUSINESS / CITY / TOWN / LIVE CAM / PICS —
  each honestly NOT_CONNECTED / NO_FOCUS_RECORDED (no focus is
  recorded on mobile, no pin/cam/picture/route claimed), walk
  arrows disabled NOT_CONNECTED at 44px, transport modes kept as
  STAR travel context (he guides from recorded state only).
  Bottom controls (sheet tabs, zoom rail, sheet, stage padding)
  now clear `useSafeAreaInsets().bottom` on phone and tablet;
  zoom bounds announce disabled; edge note is dismissible with a
  polite live region; sheet is `accessibilityViewIsModal`.
  Meaning Stars sheet unchanged (already honest NO_BASELINE /
  UNKNOWN, 44px chips).
- `scripts/globe-ency-mobile-depth-test.mjs` (new): census/detail/
  browse/facets + mobile wiring assertions.

## Laws held

No fake pins/data/activity; absence never green, red only
confirmed-active (no red added); qualitative only, no scores;
UNKNOWN never zero; D4 (Earnings filters the master map) and D6
(crypto sphere-only, no crypto pins on the World Globe) untouched;
STAR he/him; canonical 12 untouched; counts 51/58 live + 7
structured, modes 31, bots 58/58 untouched; execution disabled —
bots prepare, Daniel signs.

## Verification (this track)

- Remote base confirmed via GitHub connector: development
  `8a6bbda`, main `f785c45`. Scoped files' blob SHAs at base match
  the local audit tree exactly (WorldGlobe-core, GlobeMapContainer,
  OtherWorlds-encyclopedia, mobile Globe/Encyclopedia screens,
  route-smoke, src shim); `packages/knowledge-data/package.json`
  was re-read at base (Track E exports included).
- Route smoke on the audit tree: **88/88 checks passed** (read
  directly, no tail masking).
- depth2 bundled and executed against the real frozen index:
  census line correct, honesty violations `[]`, families 28,
  `staking` search total = facet total (309).
- Staged TS/TSX files pass esbuild transform; test script passes
  `node --check`.
- NOT run here (blocked, see below): root `tsc`, `vite build`,
  mobile `tsc`, and the new test script end-to-end (its harness
  bundles to a temp file). Integrator must run, reading output
  directly: `npx tsc --noEmit`, `npm run build`,
  `node scripts/route-smoke-test.mjs` (expect 88/88),
  `node scripts/globe-ency-mobile-depth-test.mjs`,
  `node scripts/encyclopedia-explorer-test.mjs`,
  `node scripts/mobile-tablet-parity-test.mjs`, mobile typecheck.

## Block / integration

Fresh clone of development failed writing `.git/config.lock`
(same execution-risk block the parallel DEX58 track hit); copying
another agent's tree yields 0-byte files in this sandbox, and
exec writes are not permitted. Per instruction the block was not
bypassed: nothing was pushed, no local commit was made, main is
untouched. The seven staged files under
`~/workspace/gem-stage/` mirror repo paths exactly; the
integrator applies them onto development `8a6bbda` (or newer
head after re-checking the scoped blob SHAs), verifies as above,
and pushes development only via the GitHub connector snapshot,
path-restricted to those seven paths.
