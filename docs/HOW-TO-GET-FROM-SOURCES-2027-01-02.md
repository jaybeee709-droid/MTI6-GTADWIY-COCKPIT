# MTI6 — How to get from sources, every section (2027-01-02)

Daniel, Jan 2 5:46 AM: *"Everything u kno how to get from these sources
providers in all sections put it in our repo too as u use them to build
towns but put them in the repo so my bots and the the other chat know how
to build the towns and platform add the stuff that on to the stuff thats
there in the repo to make it better"*

This playbook **extends** `docs/TOWN-BUILD-METHOD-2027-01-02.md` (landed)
and `docs/SOURCES-2027-01-02.md` (sources lane, integrates with this lane)
— it does not duplicate or replace either. Town method = how towns are
built. Sources = the 16 source families. This = per-section recipes:
which source, **exactly how to get it**, fallback ending `NO_DATA`,
licence, dated probe before LIVE, trap, cost exact, rate `UNKNOWN`
unless proven. Machine-readable mirror:
`src/how-to-get-from-sources-20270102.ts` (counts imported from actual
registries). Test: `scripts/how-to-get-from-sources-20270102-test.mjs`.
Base `24c9257`, main `f785c45` untouched, execution **DISABLED**,
`canExecute: false`, connected 0 / live 0 claimed here.

Verified on head: gateway **229 actions / 160 families** (108
keyless-or-internal, 52 keyed, probe-defined 12), Universal Connector
auth **A–G**, 20 provider categories, **22 database categories / 86
sources**, lawful torrent **11** + onion **8** name-only, RSS news **7**,
town pipeline 12 steps, batch 420/240/60, counts UNKNOWN 660.

## Hookup law (every recipe)

| State | Exactly how |
|---|---|
| Keyless gateway | Wire through `/api/mti6` gateway census action; quota guard steps down, never charges; dated probe before LIVE |
| Free-key Daniel tap | Check existing account first (all emails) → Daniel signs up one step at a time → key to Netlify env/secure box, **NAME only in repo** → dated probe; stored ≠ connected |
| OAuth / partner faded | Faded until Daniel authorizes / agreement recorded + dated read probe |
| Paid named | Exact price named; Daniel ruling naming provider+ceiling before spend/card/trial-that-charges |
| Do-not-get named | Trap/dead/refused named, never silently taken |
| Link-out only | Official link, no fetch/embed/scrape/copy |
| Name-only NEVER_FETCH | Lawful torrent/IPFS + official Tor onion services: name only, no magnet/onion addresses, fetched 0, Daniel decides before any lawful download |

Licence recorded per source/file (UNKNOWN stays UNKNOWN), cost exact
never blanket FREE, rate UNKNOWN unless measured, fallback always ends
**NO_DATA**, UNKNOWN never zero, absence never green. Secrets
server-side only. Bots prepare, Daniel approves and signs.

## Recipes by section

Full recipe rows (source / gets / how / hookup / auth A–G / fallback /
licence / probe / trap / cost / repo evidence) live in the module;
summary per section:

- **World Globe** (`world-globe`): OSM+Nominatim+Overpass keyless (ODbL
  © contributors); Overture reference-only until licence verified;
  Open-Meteo/NWS weather dated; transit authorities + Mobility Database
  GTFS labelled SCHEDULED; satellite dated never real-time.
- **Crypto DEX/CEX** (`crypto-dex-cex`): DEX keyless quotes → PREPARED
  packet, Daniel signs; free-key market APIs Daniel tap (CoinGecko Demo
  limits shrink 2027-01-20); CEX public observe-only, no KYC leg;
  Rabby/Phantom public watch only, EXECUTE not enabled; paid data named.
- **Earnings** (`earnings`): catalog 466 official-link rows, trap +
  payout UNKNOWN; commerce partners OAuth-faded prepare-only; property
  platforms town by town link-out; RSS headline+link only.
- **Bot Operations** (`bot-operations`): gateway 229/160 the only door;
  brain providers free-key tap, quality NO_DATA until eval authorized,
  429/402 hard stop; seed 2,100 → sweep 120 → profile 120 → hookup 113;
  torrent/IPFS/onion name-only NEVER_FETCH; radio link-outs.
- **Creator Studio** (`creator-studio`): Wikimedia/Openverse per-file
  licence; Panoramax badged; video official embed/link-out, no
  login/paywall/DRM bypass; AI media free-key tap, always
  AI-GENERATED/AI-ENHANCED badged.
- **Yahawah World Game** (`yahawah-game`): real activity only, no fake
  XP/winrate/score; town reconstructions RECONSTRUCTION, locked entry
  SIMULATION in-platform only; weather/geo dated ambience.
- **Security and Settings** (`security-settings`): security feeds
  confirmed-active only red, unverified labelled; credentials existence
  only, bots never see values, 5 gates never handed over; do-not-get
  named; EarthCam-class paid licence named/faded.
- **Towns / Cameras / Pics / Live Feeds** (`towns-cameras-pics-live`):
  town pattern 20 at a time 21+12+3; DOT/511 cameras
  country→region→town link-out until rights recorded, private/
  enforcement excluded; Wikimedia/Panoramax pics badged ghetto to
  suburbs; weather/tide/air dated; live-feed families LIVE only dated
  probe, transport SCHEDULED; property platforms official-link only.

## Bots + other chats: build towns with sources

1. Fetch `origin/development` first; another worker pushes too; main
   untouched, PR #1 HOLD.
2. Read town method + sources + this playbook before building.
3. Check repo first: exact `town: '<name>'` search, provider name
   search — no duplicates.
4. 20 towns, one region run; North/South variants verified 0 hits.
5. Per town sources: OSM/Overture geo, DOT/511 camera hunt,
   Wikimedia/Panoramax pics, weather/tide/air, property link-out,
   transit GTFS SCHEDULED.
6. 21 enterable RECONSTRUCTION / VERIFIED 0 / private NO_DATA + 12
   exterior + 3 platforms; counts UNKNOWN 33/town, 660/batch.
7. Whole community ghetto to suburbs, respectful, people anonymous,
   badge every visual.
8. Lane own worktree, no push, no Drive/email save until 97%; lane
   test read directly; counts provisional until integration recount.
9. Integrate fetch-first, rerun tests, build exit 0 read, smoke
   **92/92** read, stage exactly lane files.
10. Push **development only**, verify remote + main unmoved, sync
    record + memory, clean worktrees, next 20.

## Bots + other chats: build platform with sources

1. Section home in clean-sections/whole-app; extend existing
   registry/panel, never duplicate a module.
2. Source family from SOURCES doc; recipe here = hookup + auth A–G +
   fallback NO_DATA.
3. Keyless through gateway; free-key Daniel tap queue; OAuth/partner
   faded; paid exact-price Daniel ruling; do-not-get named.
4. Licence per source/file; cost exact; rate UNKNOWN unless measured.
5. Honest states PREPARED/CATALOG/FADED/NO_DATA/NOT_CONNECTED; no fake
   activity, balances, scores, connectivity.
6. Reserved gates stay Daniel: money-signing, production/main,
   passwords/personal values, destructive, credentials.
7. Lane test → integrate fetch-first → build → smoke 92/92 → push
   development only → verify → sync+memory → clean.

## Add onto existing stuff to make it better — honest gaps

- SOURCES doc/module lands with this lane; then cross-link town method.
- Gateway probe-defined 12/160, no-probe 148: dated probe definitions
  are the biggest LIVE unlock, run only when authorized.
- Property platforms 256 rows wired 0 + 70 gap: partner/licence path
  or honest link-out.
- Camera gap countries remain (48 claimed intervening, verify on
  head): DOT/511 hunts town by town.
- Overture + EarthCam licence UNKNOWN: verify before use beyond
  reference/link-out.
- Brain quality NO_DATA: Groq single-arm eval is Daniel's decision.
- Bot tick frozen 1648 LOCKED: proof is count past 1648.
- Union Square example not landed as town: ship in NY east-coast batch.
- Rate limits UNKNOWN: measure on dated probes, record limit-left.
- VERIFIED town rows 0: first lawful verified source earns promotion
  with provenance, never by name match.
