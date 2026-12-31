# MTI6 — Platform Better Audit (2026-12-30)

Owner question Dec 30, 2026: "Is this the right way to do this or we
need more stuff or we missing something or what can we do to this
platform anywhere better?"

Audited state: development `8730db8`, main `f785c45` untouched, PR #1
HOLD, financial execution DISABLED. Repo scale at audit: ~880 src
files, ~812 test scripts, 333 src files containing NOT_CONNECTED —
breadth is built; connection, wiring, and proof are the gaps.
Counts: hookups 113 in 14 categories, connector profiles 226
(seed 14 + batch1 93 + batch2 119), provider census 966/2,100
(shortfall 1,134), gateway 198 actions/134 families, matrix 173,
camera gaps 129 countries, inventory 57 rows (3 filled / 41 thin /
13 unknown), tick frozen 1648 LOCKED.

## Short answer

Yes, this is the right way — one development branch, honest states,
no duplicates, free-first, bots prepare / Daniel signs, execution
disabled. What is missing is not more catalogues. It is, in order:
(1) live wiring (clouds, tick, brains), (2) proof (device, visual,
dated probes), (3) closing exposure (production, repo), and only
then (4) more fill (profiles, census, cameras, inventories).
Building more rows before wiring what exists makes the platform
wider, not better.

## Right way already — keep doing

1. Truth law: UNKNOWN never zero, absence never green, red only
   confirmed-active, qualitative bands, no fake live/earnings.
2. One development branch, parallel lanes, sequential integration,
   verify tests/build/smoke directly, main untouched, PR #1 hold.
3. Universal Connector + 113 hookups categorized with provider,
   runtime, rate-limit/limit-left UNKNOWN until measured, 429/402
   hard stop, fallback ends NO_DATA.
4. Secure Credentials in Bot Operations + Settings, names/status
   only, masked, no secret input; keys server-side/vault only.
5. Enterable places: VERIFIED exact / RECONSTRUCTION labelled /
   FICTIONAL / NO_DATA; private/restricted never invented.
6. Lawful acquisition only, official sources first, provenance,
   no CAPTCHA/paywall/ToS bypass, no copied photos/listings.
7. Wallet ladder to OWNER APPROVAL, EXECUTE disabled, bots never
   sign or hold keys; profits-only distributions.
8. STAR male he/him above canonical 12 Tribe; Angels separate,
   four approved, no wings.

## Missing / better — ranked, in order to do

### Tier 1 — Make it actually run (biggest better)

1. **Bot tick LOCKED, frozen 1648 since Dec 29 evening.** Auth good,
   fix `18bd80c` live (90s lock, holder fields), holder `muse-cron`
   claims at attempt minute and never persists. Better: identify
   duplicate caller (likely second Muse account/chat cron), read
   sanitized `lastFailure` via owner route. Until tickCount moves,
   bot quality is NO_DATA and "bots working" cannot be claimed.
   Owner tap: confirm/deny duplicate schedule; approve disabling it.
2. **Oracle not wired.** Account `Mti6` fully provisioned Dec 30
   5:30 PM EST, sign-in accepted, MFA unfinished, no console/VM
   verified. Better: password+MFA → console verify (region, free
   tier 2 OCPU/12 GB A1) → VM decision → backend/bots/database leg.
   Owner tap: password + MFA; VM go-ahead.
3. **Google/Azure not wired.** Google billing linked, trial/
   prepayment decision owed, no VM, Compute API off. Azure held at
   card step, no subscription/$200 verified. Better: exact terms
   first, Daniel decides/pays himself, verify, then wire roles
   (Google AI/data, Azure speech/orchestration). No paid overage.
   Owner taps: Google terms decision; Azure card in secure form.
4. **Brain routing not authorized.** Ladder built, authorized-
   provider list empty, local floor only, eval NO_DATA (42 cases,
   5 arms, 0 inference spent). Better: authorize providers one by
   one (SambaNova best next free, no card; Cerebras not free;
   Mistral verify; Together $15 decision), gated first measured
   run, blind grading. No better-than claim before measurement.
   Owner taps: routing authorization per provider; Together park
   vs keep; eval budget gate.
5. **Wallets: none chosen/connected.** Better: Rabby (EVM) +
   Phantom (Solana) installed/created by Daniel, public watch
   address only, read-only tracking, prepare-only pipeline.
   Owner tap: install/create, share public address only.
6. **Renderer wiring owed.** Contracts/panels/tests built; swim
   character and transport paint not on real map; exterior/
   floor-plan town-by-town fill is plan, not data. Better: wire
   renderer before adding more world contracts; one town proven
   end-to-end beats 100 planned towns.

### Tier 2 — Close exposure

7. **Production exposed.** Old main shell platform-public, ungated,
   accepted Dec 29 only so tick can run; preview edge-gated.
   Better: gate production separately or owner-approved production
   update. PR #1 merge still needs explicit specific approval.
   Owner tap: choose gate vs update.
8. **Repo public.** Anyone can read code/hunt weak spots. GitHub
   sign-in held at Google device confirmation; password rejected,
   do not resubmit. Better: finish sign-in → private → branch
   protection/secret scanning if free.
   Owner tap: Google device Yes/code.
9. **Security holes / .github held.** Dec 29 audit: prompt-injection
   role, gateway auth default, app-lock session/KDF/throttle,
   recon status, kill switch, per-bot budgets, audit chain,
   deps/headers/CI; integration applied part, 3 `.github` files
   held by connector 403. Better: verify each hole closed in
   current code, land held CI/header files, dependency updates.
10. **Reown breach + stale flags.** Dec 24 breach (email/user/team/
    project obtained): type dashboard manually, check team/
    domains. Guardian key in plain email; unconfirmed Windows
    sign-in Dec 25. Better: one check each, rotate where needed.

### Tier 3 — Proof it works for Daniel

11. **Device proof owed.** Galaxy A14 + tablet visual proof not
    claimed; Expo sign-in/dev-build/`PERSISTED_NATIVE` restart
    proof owed. Smoke proves rendering, not layout.
    Owner tap: Expo sign-in (no paid plan).
12. **Visual layout proof owed.** Four viewports (phone, phone
    landscape, tablet, desktop); owner-lock typing fix `118db01`
    unconfirmed by Daniel reload/sign-in/Unlock.
    Owner tap: reload preview, sign in, Unlock, confirm.
13. **Dated probes/promotions owed.** 17 stored-key good + 8 keyless
    + commons/loc eligible CONNECTION_TESTED, promotions 0 in code
    (preview 401 then). Hugging Face/Eden keyProven=false — whoami
    proof, never catalog promotion. DexPaprika/EIA/USDA re-copy,
    NREL/NASA code fixes, Cesium tiles load.
14. **API queue taps (19).** Anam create/copy, Mapbox pk,
    AssemblyAI paste, TomTom approval, Relay checkbox first;
    phone-blocked skipped; NewsAPI/Dune not free; NYT closed.

### Tier 4 — Fill, after wiring (already in motion)

15. **Connector profiles 226 / 999+.** Batch1+2 done; keep batches
    from repo-named providers, zero duplicates, hookup/auth/cost
    exact, rateLimit UNKNOWN until recorded. Bots' Tool Router
    grants still need Daniel ruling.
16. **Census 966/2,100, shortfall 1,134.** Fill only via import
    lanes with licence/quota/cost/auth evidence + dedupe
    (Mobility Database agencies, APIs.guru, public-apis, data.gov).
    Fix class-breakdown sum 960 vs 966.
17. **Camera gaps 129/179 countries.** 21 lawful hunt categories
    built; fill official DOT/transit/port/airport/weather sources,
    country→state→town counts; MTA dispatcher gap named.
18. **Inventory thin 41/57.** Fill batches from repo registries with
    derived counts; thin/empty named with hunts; UNKNOWN never
    parsed/invented. Denominators never summed.
19. **Encyclopedia/entities.** 2,834 records, 0 VERIFIED; Batch 1/2
    frozen UNVERIFIED; discovery ≠ verification; two-anchor rule.
    Better: verification lanes, not more unverified rows.
20. **Angel registry 7-vs-4 ruling.** Tree records 7 APPROVED;
    owner memory 4 (MICHAEL/GABRIEL/RAPHAEL/URIEL). Extra three
    stay inactive until Daniel rules. RQ5 activation also held.
    Owner tap: ruling.
21. **Mission Control seam ruling.** Full swap held on status/
    category/record-shape/progress-band mappings. Personal-life
    domains stay unconfirmed vision until Daniel confirms.
    Owner tap: one ruling with recommendation.
22. **Personal Session / owner lock.** Built sealed; activation and
    values are Daniel's in-app only; bots existence only.
23. **Save discipline.** No Drive/email until 97% per Dec 29
    instruction; repo-only since `a9ffd27`. At 97%: complete
    handoff to GitHub/Drive/Gmail/local. OneDrive parked.

## What NOT to do (would make it worse)

- More catalogues/panels before tick/clouds/brains are wired.
- Fake live data, scores, XP, earnings, or better-than claims.
- Auto-connect/auto-subscribe/paid overage; card/password in chat.
- Bot signing, private keys, CAPTCHA/ToS bypass, scraping photos.
- Merging PR #1, touching main/production, IndexedDB past v3,
  entity freeze changes — without explicit specific approval.
- Duplicate modules/universes; cosmetic commits; framework rewrite.

## Owner taps, in order (one at a time)

1. Oracle password + MFA → console verify.
2. Duplicate tick schedule confirm/deny.
3. Google exact terms decision; Azure card (secure form).
4. SambaNova signup approval; Together $15 park/keep.
5. Brain routing authorization per provider.
6. Rabby + Phantom install/create, public address only.
7. GitHub Google device confirmation → repo private.
8. Production gate-vs-update decision.
9. Anam create/copy → Netlify paste.
10. Preview reload/sign-in/Unlock confirm; Expo sign-in.
11. Angel 7-vs-4 and Mission seam rulings.
12. Tool Router grants ruling.

Execution stays DISABLED through all of the above. Bots discover,
rank, explain, prepare; Daniel approves and signs.
