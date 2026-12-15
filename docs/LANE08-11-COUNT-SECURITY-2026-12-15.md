# Lanes 08 + 11 — count truth & security shadow (integration slice, 2026-12-15)

Lane subagents for 08/11 were blocked by execution-risk notices and produced
read-only MAPs only; this slice was completed at integration. No gate,
enforcement, Runtime, or canonicalization state was changed.

## Counts derived (scripts/count-truth-derivation.mjs, exit 0)
- API keyless: 14 tiers, 84 providers — matches claim. Keyed seams: 7 env
  names (LI.FI, Relay, OpenAQ, NASA FIRMS, CMC, Helius, LocationIQ),
  NOT_CONFIGURED until Daniel places keys. Tier 15 candidates are
  NOT_CONNECTED and outside the 84.
- Web screens: 25 WORLDS ids; MENU_WORLD_IDS 11 (stale "ten worlds"
  comment fixed to eleven; 11+14=25).
- Mobile: 14 section ids (4 tab + 10 stack, lane 05 matrix).
- DEX58 53+2+3+0 derived by lane 02 checker + honesty-counts (42/42).
- "Sweep 190": RETIRED (I2, 2026-12-15) — it was UNMEASURED with no
  definition on record; do not cite 190 as measured, ever. Defined
  replacement: "sweep N" = N suites discovered by
  `scripts/run-all-tests.mjs` at a named commit (files in `scripts/`
  matching `*-test(s).mjs`, excluding the runner itself), reported
  with passed / failed / skipped-unmeasured over that N.
  SKIPPED-UNMEASURED never counts as passed; per-suite check counts
  (e.g. route smoke) are a different denominator. Derivation lives
  in `scripts/count-truth-derivation.mjs`; the count moves as suites
  land, so always cite it with its commit.

## Security / shadow state (read-only MAP + lane 09 full suite)
- Owner lock fail-closed, session token memory-only.
- F1 CONTROL_PLANE_AUTH_ENFORCED=false; F2 enforcement OFF (shadow
  WOULD-DENY never blocks); F4 ledger shadow, owner-session hardened;
  Browser Manager Stage 0 SHADOW, no live fetch; Runtime HOLD
  (label conflict parked in lane 10 doc).
- Stale-doc banners added: workers/README.md, F1-IDENTITY-NOTES.md
  (deployment wording). F2/MAP-BROWSER docs already carry 2026-12-14
  banners claiming a Manasseh ruling — CONFLICT: Daniel has not
  confirmed that reversal in the parent record (Dan kept / Manasseh
  reserved). Flagged only; no canonicalization changed either way.

## Parked for Daniel
Manasseh ruling in his own words; preview APPROVE (SHADOW) tap; live
fetch ruling; enforcement/Runtime rulings; key placement; wallet
address; push tap.
