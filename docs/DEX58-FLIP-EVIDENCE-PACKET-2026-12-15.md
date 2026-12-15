# DEX58 Flip Evidence Packet — 2026-12-15 (Lane 02)

Observation/quote-only evidence packet: per-DEX-row flip readiness
derived from **code state only**. It flips nothing, connects
nothing, and authorises nothing. Execution is **DISABLED** on
every row — no wallet, no signing, no trading, no numeric return
claims. KEY STORED != CONNECTED; no key is read by this slice.

## MAP (where the truth already lives)

- **Partition / seat class** — `src/workspace-structured-panels.ts`:
  `dex58SeatClass()` + `dex58Partition()` derive LIVE_LEG /
  STRUCTURED / GATED / NO_FEED / NO_LIVE_LEG from the registry
  (`packages/knowledge-data/src/crypto-workspaces-data.ts`),
  structured panels, gated/status flags, CW-6 legs, and mounts.
  `src/dex58-immersive.ts` re-exports it and derives the counts line.
- **Live mounts** — `src/workspace-live-panels.ts`
  (`WORKSPACE_LIVE_MOUNTS`, incl. per-seat NOT_CONNECTED remainder
  legs) + `LIVE_ELSEWHERE_IDS` (lending + seven CW-6 panels).
- **Gated legs** — `src/live-data-gated.ts` (governed keyless
  fetchers: OpenRouter models, Celenium Celestia DA, 5-venue CEX
  tickers) rendered in-shell by `src/screens/Dex58GatedLegPanel.tsx`;
  probe record in `docs/DEX-GATED-LEGS-2026-12-15.md`. Rendered
  evidence is not a classification flip.
- **Flip criteria** — gated/no-feed seats: `src/dex58-seat-shells.ts`
  (`flipEvidence`, owner ruling first). Structured seats (globe,
  encyclopedia): `packages/knowledge-data/src/structured-two-depth.ts`
  dossiers (MET / NOT_MET / OWNER_RULING_OWED / UNKNOWN;
  `flipEligible` false while the ruling criterion is unmet).
  Thin live legs: `WEAKEST_LIVE_NOTES` in `src/dex58-immersive.ts`.
- **Counts record** — `docs/COUNTS-REFRESH-2026-12-15.md`,
  `docs/DEX58-IMMERSIVE.md`, `docs/GRANTS-DEX58-SHELLS-2026-12-15.md`.

## Built (this slice)

- `src/dex58-flip-evidence.ts` — pure derivation, no fetch:
  `dex58FlipEvidencePacket(claimed?)` returns derived counts,
  the claimed partition compared (never copied) with a
  `CLAIM_MISMATCH` flag on disagreement, derived readiness
  counts, and one row per registry workspace: seat class,
  qualitative readiness (`ALREADY_LIVE_LEG` /
  `*_OWNER_RULING_OWED` / `NO_LIVE_LEG_NOT_READY` / `UNKNOWN`),
  evidence, blockers (incl. NOT_CONNECTED remainder legs on live
  rows), thin-leg bound, and next step naming Daniel where a
  ruling is owed. `dex58FlipEvidenceViolations()` pins partition
  sum, row count, DISABLED execution, and ruling-owed wording.
- `scripts/dex58-flip-evidence-test.mjs` — checker by default;
  `--packet` prints the full packet JSON (exit 1 on claim
  mismatch, so a stale claim cannot pass silently).

## Claimed vs derived

The lane brief's claimed partition is **53 live-leg + 2
structured + 3 gated/no-feed + 0 no-live-leg**. This slice does
not assert it: the checker derives the partition from code and
either verifies the claim or flags `CLAIM_MISMATCH` with both
partitions named. **Verified 2026-12-15 on this branch:** the
derived partition is total 58 = 53 live-leg + 2 structured
(globe, encyclopedia) + 3 gated/no-feed (2 gated: ai-compute,
modular; 1 no-feed: cex-intelligence) + 0 no-live-leg, so
`claimedMatchesDerived: true`, `claimFlag: null`, and
`--packet` exits 0. Readiness counts derive to 53
ALREADY_LIVE_LEG, 2 STRUCTURED_OWNER_RULING_OWED, 2
GATED_OWNER_RULING_OWED, 1 NO_FEED_OWNER_RULING_OWED, 0
NO_LIVE_LEG_NOT_READY, 0 UNKNOWN. A deliberately false claim
(58+0+0+0) is flagged `CLAIM_MISMATCH` and never adopted
(checker-pinned).

## Honesty notes / defects observed, not silently fixed

- `structured-two-depth.ts` hardcodes its count line as a string
  literal (pinned by its own violations check). The packet treats
  such literals as claims, not derivations. Rewriting the shared
  package literal is parked — it needs its test pins updated in
  the same change.
- `WEAKEST_LIVE_NOTES` bounds ai-compute and modular but has no
  cex-intelligence entry; that seat's bound lives in its shell
  dossier instead. Asymmetry noted; no label was invented here.
- No other clear honesty-label defect was found in the mapped
  surfaces; nothing existing was relabelled by this slice.
- Manasseh/Dan records untouched.

## Verification (2026-12-15, this branch, deps borrowed)

`node_modules` was borrowed by symlink from a sibling worktree
(`../baseline-v276/node_modules`, identical `package.json`) and
removed before commit; nothing was installed.

- `node scripts/dex58-flip-evidence-test.mjs` — **11/11**.
  `--packet` — exit 0, packet as quoted above.
- DEX/structured suites — dex-gated-legs **21/21**,
  dex58-shell **14/14**, structured-two-depth **10/10**,
  dex58-immersive **11/11**, workspace-structured-panels
  **22/22**, grants-dex58-shells **26/26**, dex-depth **39/39**,
  dex-practice **65/65**, dex-practice-evidence **15/15**,
  structured-immersive **17/17**.
- Honesty suites — honesty-counts **42/42**,
  honesty-colour-law **57/57**, honesty-depth2 **71/71**,
  honesty-gates **37/37**, honesty-secret-wall **13/13**,
  honesty-truth-state **36/36**.
- `tsc --noEmit` — exactly one error, pre-existing and outside
  this slice: `src/walletconnect-entry.ts` TS2307, because the
  borrowed `node_modules` lacks `@walletconnect/ethereum-provider`.
  No error in `src/dex58-flip-evidence.ts` or elsewhere. A clean
  full typecheck still needs a complete install.
- `vite build` — **passed** (built in 1m 16s; chunk-size
  warnings only). Full `npm run build` was not run: its prebuild
  bundles the WalletConnect provider, which the borrowed deps
  cannot resolve (same missing package as tsc).
- `node scripts/route-smoke-test.mjs` — **89/89**, with jsdom
  borrowed via `NODE_PATH` from a sibling worktree (absent from
  the borrowed `node_modules`). The new module is packet-only
  (not imported by the app UI), so smoke confirms no regression,
  not packet rendering.

## Parked / Daniel steps

1. Daniel rulings still owed before any flip: ai-compute,
   modular, cex-intelligence classification; globe verified-
   location threshold (D6); encyclopedia per-record-class
   promotion. The packet lists each per row.
2. Any live-fetch, key placement, wallet, or execution step
   remains separately gated — none is authorised by this packet.
3. Clean full `tsc` / `npm run build` on a complete install;
   push / main / PR #1 / production / Netlify only on Daniel's
   explicit say-so (this slice is a local commit only).
