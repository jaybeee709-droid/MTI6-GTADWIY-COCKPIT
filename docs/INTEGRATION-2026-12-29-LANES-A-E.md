# Integration 2026-12-29 — Lanes A–E + Angel hack detection onto development e4800cd

Daniel: "Proceed despite the check." Applied sequentially A (API
get3-C keyless) → B (bot chat/brain) → C (security) → D (personal
session) → E (edge gate/tick) → Angel hack detection (sequential, applied clean). A, B, D applied clean. C and E both
conflicted only in `netlify/functions/mti6-proxy.mjs` (A touched
it first); resolved by three-way merge against the e4800cd base,
unioning imports, the tick classification, the halt/owner-write
gate, and the status `tickGate` + guard fields. Main/PR #1
untouched; execution DISABLED throughout.

## Honest states held at integration

- **Promotions: 0.** The Deploy Preview gateway answered HTTP 401
  on 2026-12-29 before the handler ran (Lane A dated probes), so
  no leg is proven and nothing is promoted. Direct upstream
  HTTP 200 probes are NOT gateway promotion; get3-C legs stay
  CONFIGURED_UNTESTED, jsonPlaceholder TEST_ONLY forever.
- **Routing authorized: []** (`ROUTING_AUTHORIZED_PROVIDERS` in
  `src/bot-brain-router.ts`). No provider is STAR-routing
  authorized on record; Groq stays INFERENCE_GATED until Daniel
  authorizes it by name and a dated probe records quota. Local
  floor only.
- **Gap-audit pins updated measured, not assumed:** sweep suites
  743 → 753 (Lane A +1, Lane C +2, Lane D +1, Angel +1, research2928 +5; counted from
  `scripts/*-tests?.mjs`), screens 28, mobile 25/28 with
  cameras/stocks/markets gaps named. Pin lives in
  `src/gap-audit-completion.ts` + its test.

## Unified secrets (Lane C + E)

One cron secret env name everywhere: **`MTI6_BOT_TICK_CRON_SECRET`**
(edge gate, gateway function, cron caller store). Lane C's
`MTI6_BOT_TICK_SECRET` name is retired — do not set it. The cron
secret counts as armed only at ≥32 chars in both the edge gate
and the function; a short value is unarmed, never a weak
credential. Full arm set (names only, values in Netlify/cron
store only, never repo/chat):

- `MTI6_EDGE_GATE_USER`, `MTI6_EDGE_GATE_PASSWORD` (secret)
- `MTI6_BOT_TICK_CRON_SECRET` (secret, ≥32)
- `MTI6_OWNER_SESSION_SECRET` (secret, ≥32; appLock session mint)
- Optional: `MTI6_OWNER_WRITES_MODE=observe|enforce`,
  `MTI6_BOT_HALT`, `MTI6_ALLOWED_ORIGINS`

## Owner writes cannot lock Daniel out before arming

`bots.tick`, `paper.arenaStart/Tick`, `browser.fetch`,
`cesium.token`, `coinbase.viewOnly` fail closed **only once a
verification path is armed** (owner-session secret, cron secret,
edge credentials, or Control Plane verifier). Before any path is
armed the mode is `observe-unarmed`: writes pass through, each
would-deny is audit-logged (`OWNER_WRITE_UNARMED_WOULD_DENY`),
and `gateway.status` reports `ownerWrites: {mode, armed}` plus
`tickGate` presence booleans (minimal projection included, no
values). Explicit `MTI6_OWNER_WRITES_MODE=observe` remains the
escape hatch; explicit `=enforce` enforces even unarmed (owner's
choice); a typo enforces once armed. Edge-Basic owner
(`x-mti6-edge-owner`, stripped inbound by the edge) and cron
(`bots.tick` + trigger `muse-cron` + secret header) both count
as verified for the tick; the cron secret authorizes nothing
else.

## Held arm steps (Daniel/parent, in order)

1. Set the env names above in Netlify (Deploy Previews context;
   production/main untouched), secrets marked secret.
2. Put the same cron secret value in the cron caller's private
   config so it sends `x-mti6-cron-secret` with
   `bots.tick`/`trigger:"muse-cron"`.
3. Redeploy Deploy Preview #1 (edge env needs redeploy).
4. Verify: unauthenticated preview 401; Basic owner loads app;
   tick without header 401, with header ticks; `gateway.status`
   shows `ownerWrites.armed:true`, `tickGate.armed:true`.
5. Only then consider flipping Netlify project visibility /
   password protection — the edge gate replaces that perimeter
   for previews; do not re-add a platform 401 in front of the
   cron path.
6. Dated Deploy Preview probes for Lane A legs (promotions stay
   0 until a probe reaches the handler and answers), and a
   per-provider routing authorization from Daniel before any
   brain routes off the local floor.

## Angel hack detection (sequential add)

Four approved Angels only — MICHAEL / GABRIEL / RAPHAEL / URIEL,
dark shiny metal, **no wings** (`wings: false` pinned in test).
Classification of measured event records handed in by a caller;
no measured source = counts UNKNOWN (null), never zero/all-clear.
Proposals are DETECTED-ceiling, owner-confirmed, write nothing,
and **never paint red** (`globeRed: false` on every proposal;
Globe red remains verified-active recorded alerts only).
Kill-switch output is a **recommendation only**
(`executes: false`, `requiresOwner: true`) naming existing
SecurityWorld switches; nothing is engaged by the report.

**Registry 7-vs-4 conflict — flagged, not rewritten:**
`packages/knowledge-data/src/angel-registry.ts` at e4800cd
records all 7 Angels APPROVED (Dec 14 ruling in that file),
while the standing owner ruling for this lane is 4 approved
(MICHAEL/GABRIEL KJV, RAPHAEL/URIEL Apocrypha;
RAGUEL/SARIEL/REMIEL require verification before use). This
integration does NOT rewrite the registry; hack detection
refuses the three, and an owner ruling is needed before any
registry change.

## Remote move reconciled

Development moved e4800cd → 6d77152 (research Dec28-29 build +
world traffic cameras, 18 keyless legs CONFIGURED_UNTESTED)
while this integration verified. Merged, not overwritten:
8 overlapping files unioned (proxy, guard, census, matrix,
TwentyLanesPanel, 3 count tests). Merged measured counts:
198 gateway actions / 134 families, 173 matrix rows
(34 wired-keyless-untested), 753 sweep suites. Research legs
stay CONFIGURED_UNTESTED — promotions still 0, routing
authorized still [].

## Held: .github CI files (integration permission)

Lane C's `.github/dependabot.yml` +
`.github/workflows/work-ledger.yml` +
`.github/workflows/workforce-ci.yml` (permissions contents:read,
npm ci) could not push through the GitHub connector snapshot:
`403 Resource not accessible by integration` on tree creation,
twice (full set, then .github-only). The other 78 files landed.
These 3 stay held for Daniel/parent to land via a route with
workflows permission; nothing else in this integration depends
on them.
