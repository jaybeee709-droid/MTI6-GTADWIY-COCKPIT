# Miss-Nothing Checklist — 2026-12-30 (Lane N, base `5c00fee`)

Disposition for every category / method / provider enumerated in the
three Dec 30 pasted specs as implemented by Lanes A–J (World Engine,
Global Database, Universal Connector), plus the owner's
every-hookup / all-databases directive. Module:
`src/miss-nothing-checklist.ts`; test:
`scripts/miss-nothing-checklist-test.mjs` (27/27). No shared edits,
no CSS, no install, no full build. Execution DISABLED.

**Scope honesty:** the pasted spec texts are not in the repo. This
checklist enumerates what Lanes A–J recorded from them at base (every
row cites its module/doc) plus the pre-existing hookup, wallet,
device and tap-queue surfaces. A spec item no lane recorded cannot
appear here — that residual is OWED, never silently claimed covered.
Rows are checklist rows, not unique providers: a provider can appear
in its category section and again in the tap queue. Census
denominators (207 gateway actions / 140 families, 179 hookup rows,
999/2,100 provider seed, 47 connectors, 20 sockets, 15 wireless…)
stay separate and are never summed into a provider total.

## Dispositions

- **WIRED** — evidenced working leg / built+tested model at base.
- **CATALOG** — catalog / link-out / recognized / model only, inert.
- **TAP_QUEUE** — faded until an owner tap (key / OAuth / paid ruling
  / phone / device). Muse never signs up and never fetches, holds or
  copies a key. Owner pastes into the secure box; value lands in
  Netlify by env NAME only; then a dated TEST LIVE probe. Stored ≠
  connected; bright only after the probe passes.
- **AVOID** — do-not-get trap / refused class; never queued.
- **OWED** — gap, research, probe or wiring still owed.

## Counts (categories separate; dispositions sum to total)

Total **589 rows** in **38 sections**:
WIRED 78 + CATALOG 278 +
TAP_QUEUE 110 + AVOID 28 +
OWED 95 = 589.

| Section | Spec | Total | WIRED | CATALOG | TAP_QUEUE | AVOID | OWED |
|---|---|---:|---:|---:|---:|---:|---:|
| Globe modes (Lane A) (`world-engine-modes`) | World Engine spec | 14 | 9 | 3 | 0 | 0 | 2 |
| Render options + boundary rule (Lane A) (`world-engine-render`) | World Engine spec | 4 | 3 | 1 | 0 | 0 | 0 |
| Engines (Lane A) (`world-engine-engines`) | World Engine spec | 3 | 2 | 1 | 0 | 0 | 0 |
| Bot assignments (Lane A) (`world-engine-assignments`) | World Engine spec | 10 | 0 | 10 | 0 | 0 | 0 |
| Currency classes (Lane A) (`world-engine-currency`) | World Engine spec | 6 | 1 | 5 | 0 | 0 | 0 |
| GeoEntity kinds (Lane C) (`geo-entity-kinds`) | World Engine spec | 12 | 0 | 12 | 0 | 0 | 0 |
| Geo pipeline + PocketWorld policy (Lane C) (`geo-pipeline`) | World Engine spec | 9 | 0 | 7 | 0 | 0 | 2 |
| Camera subject categories + engine (Lane B) (`camera-categories`) | World Engine spec | 16 | 4 | 7 | 1 | 0 | 4 |
| Camera region discovery (Lane G) (`camera-region-discovery`) | World Engine spec | 7 | 0 | 0 | 0 | 0 | 7 |
| Photography/media library (Lane G) (`media-library-kinds`) | World Engine spec | 10 | 0 | 9 | 0 | 0 | 1 |
| Refused camera access (Lane G) (`camera-refused`) | World Engine spec | 5 | 0 | 0 | 0 | 5 | 0 |
| DEX/CEX operational areas (Lane D) (`dex-cex-areas`) | World Engine / Global Database | 37 | 0 | 26 | 0 | 0 | 11 |
| DEX/CEX database entity types (Lane H) (`dexdb-entity-types`) | Global Database spec | 22 | 0 | 21 | 0 | 0 | 1 |
| Global news modules (Lane H) (`global-news-modules`) | Global Database spec | 10 | 2 | 2 | 4 | 1 | 1 |
| News subjects (Lane H) (`global-news-subjects`) | Global Database spec | 16 | 0 | 16 | 0 | 0 | 0 |
| News claim statuses (Lane H) (`global-news-claims`) | Global Database spec | 3 | 0 | 3 | 0 | 0 | 0 |
| News licence modes (Lane H) (`global-news-licence`) | Global Database spec | 4 | 0 | 4 | 0 | 0 | 0 |
| Database categories (Lane F) (`global-db-categories`) | Global Database spec | 22 | 17 | 3 | 2 | 0 | 0 |
| Candidate providers/sources (Lane F) (`global-db-providers`) | Global Database spec | 86 | 28 | 13 | 25 | 2 | 18 |
| Priorities (Lane F) (`global-db-priorities`) | Global Database spec | 15 | 0 | 0 | 0 | 0 | 15 |
| Permanent capabilities (Lane F) (`permanent-capabilities`) | Global Database spec | 5 | 0 | 3 | 0 | 0 | 2 |
| Source hierarchy + schema (Lane E) (`source-hierarchy`) | Global Database spec | 11 | 0 | 10 | 0 | 0 | 1 |
| Source states (Lane E) (`source-states`) | Global Database spec | 7 | 0 | 7 | 0 | 0 | 0 |
| Universal data discovery pipeline (Lane E) (`discovery-pipeline`) | Global Database spec | 13 | 0 | 9 | 1 | 0 | 3 |
| Hookup + database census (denominators separate) (`every-hookup-census`) | Owner: every hookup / all databases | 20 | 2 | 14 | 0 | 0 | 4 |
| Connection families + rules (Lane I) (`connector-families`) | Universal Connector spec | 10 | 0 | 9 | 0 | 0 | 1 |
| Auth classes A-G (Lane I) (`connector-auth-classes`) | Universal Connector spec | 7 | 1 | 2 | 4 | 0 | 0 |
| Provider categories (Lane I) (`connector-provider-categories`) | Universal Connector spec | 20 | 0 | 20 | 0 | 0 | 0 |
| No-API paths (Lane I) (`connector-no-api-paths`) | Universal Connector spec | 4 | 0 | 4 | 0 | 0 | 0 |
| Seed profiles (Lane I) (`connector-seed-profiles`) | Universal Connector spec | 14 | 4 | 5 | 2 | 2 | 1 |
| Fallback factors + laws (Lane J) (`fallback-factors`) | Universal Connector spec | 12 | 0 | 12 | 0 | 0 | 0 |
| API/File/Device routers (Lane J) (`routers`) | Universal Connector spec | 4 | 0 | 0 | 0 | 0 | 4 |
| Methods registry (Lane J) (`methods`) | Universal Connector spec | 33 | 2 | 24 | 0 | 0 | 7 |
| Protected list (Lane J) (`protected-list`) | Universal Connector spec | 8 | 0 | 8 | 0 | 0 | 0 |
| Avoid / do-not-get traps (`avoid-traps`) | Owner: every hookup | 18 | 0 | 0 | 0 | 18 | 0 |
| Wallet seam only (no connection/creation/execution) (`wallet-seam`) | Owner: every hookup | 8 | 0 | 7 | 1 | 0 | 0 |
| Device/LAN/Bluetooth/USB authorized-owner-device seams (`device-seams`) | Owner: every hookup | 21 | 3 | 1 | 7 | 0 | 10 |
| Consolidated owner tap queue (sequenced, faded) (`owner-tap-queue`) | Owner: every hookup | 63 | 0 | 0 | 63 | 0 | 0 |

## Owner tap queue — consolidated, sequenced (63)

Secure destination for every row: Owner secure box (Secure Credentials) -> Netlify environment variable by env NAME only (MTI6_...); value never in chat, GitHub, client JS, IndexedDB or logs. OAuth tokens server-side in Netlify only. Then Muse wires the leg and runs a dated TEST LIVE probe; bright only after it passes.

Rules: One by one, in sequence; Muse prepares the screen, owner taps Register/Copy/paste/authorize. Muse never signs up as the owner, never fetches/holds/copies a key, never enters card/ID/phone. Free only; card/phone on an account only where already ruled; anything that charges or requires ID is skipped pending an owner ruling naming provider + ceiling. Hard API / captcha wall = skip to next, never route around. Every tap-queue row stays faded + inert until its dated TEST LIVE passes; stored is not connected. 429 is a hard stop for that provider in the run; move once to a distinct fallback.

Sequence 1–33 preserves the recorded `SIGNUP_ORDER`
(`src/api-acquisition-registry.ts`: Guardian→NASA→NYT→YouTube first)
with current state folded in (Guardian/NASA/Mapricot keys already
stored/emailed/created — paste/probe, no new signup; NYT skip-for-now
under the captcha/no-registrations rule). 34–63 appends the Dec 29–30
additions (Anam re-copy, Geocodio, CounterAPI, Oregon/Idaho/Utah 511,
ApyHub, IPWho.org), stored-key probes, phone/OAuth blocks, and
paid/owner-ruling rows. API-key/OAuth/paid providers stay faded and
inert until their dated TEST LIVE passes; paid rows need an owner
ruling naming provider + ceiling before any card or trial.

| # | Provider | Auth | Owner action | Evidence |
|---:|---|---|---|---|
| 1 | Guardian API | KEY_STORED_PROBE | Key already stored in Netlify Dec 24: NO new signup, NO second paste; dated gateway probe only; stored != connected | `src/api-acquisition-registry.ts` |
| 2 | NASA api.nasa.gov | API_KEY | Signup done by owner tap Dec 28, key emailed: owner pastes from email into secure box; Muse wires + dated TEST LIVE | `src/api-acquisition-registry.ts` |
| 3 | NYT developer | API_KEY | SKIP FOR NOW: no new registrations + captcha (Dec 28); stays faded, skip to next; hard-API/captcha skip rule | `src/api-acquisition-registry.ts` |
| 4 | YouTube Data API | OAUTH | Owner Google account + Cloud project tap; restrict key to this site; no card | `src/api-keys.ts` |
| 5 | Mapricot | API_KEY | Account + Live server key created Dec 28: owner Copy into secure box (page will not show it again); then wire/test; $50 founder credit recorded; thank-you send/skip unanswered | `src/api-acquisition-registry.ts` |
| 6 | Sparcero EU/UK | API_KEY | Owner email-only signup tap, secure paste; 15-min DELAYED never LIVE | `src/api-acquisition-registry.ts` |
| 7 | OpenChargeMap | API_KEY | Owner free-key signup tap, secure paste | `src/api-acquisition-registry.ts` |
| 8 | NREL/NLR | KEY_STORED_PROBE | Key stored untested: dated probe; if absent, owner signup tap | `src/global-database-categories.ts` |
| 9 | GeoNames username | API_KEY | Owner free account/username tap; enable free web services; username, not a key | `src/api-acquisition-registry.ts` |
| 10 | Geoapify | API_KEY | Owner free-key signup tap, secure paste | `src/api-acquisition-registry.ts` |
| 11 | TwelveData | API_KEY | Owner free-key signup tap, secure paste | `src/api-acquisition-registry.ts` |
| 12 | CoinGecko Demo | KEY_STORED_PROBE | Key in Netlify, re-verified Dec 26: no second paste; re-measure through gateway | `src/api-keys.ts` |
| 13 | Transitland | API_KEY | Owner free-key signup tap, secure paste; non-commercial | `src/api-acquisition-registry.ts` |
| 14 | AirLabs | API_KEY | Owner free-key signup tap (waitlist first), secure paste | `src/api-acquisition-registry.ts` |
| 15 | Windy Webcams | API_KEY | Owner free-key tap if current key leg not proven; secure paste + dated recheck; stills NEAR-LIVE, link-back, no cache/archive | `src/universal-connector-registry.ts` |
| 16 | EIA Open Data | KEY_STORED_PROBE | Key stored untested: dated probe only | `src/global-database-categories.ts` |
| 17 | NPS parks API | KEY_STORED_PROBE | Key stored untested: dated probe turns national-park bright | `src/global-database-categories.ts` |
| 18 | RIDB recreation.gov | PHONE | Phone-required signup blocked: owner phone tap only, or skip; never bypass | `src/global-database-categories.ts` |
| 19 | OpenGeocoding | API_KEY | Owner free-key signup tap, secure paste; pauses at cap, no overage | `src/api-acquisition-registry.ts` |
| 20 | API-SPORTS | API_KEY | Owner free-key signup tap, secure paste | `src/api-acquisition-registry.ts` |
| 21 | OpenAQ | KEY_STORED_PROBE | Key stored in Netlify Dec 24: dated probe; no second account | `src/free-signup-queue.ts` |
| 22 | Helius Solana | API_KEY | Owner free-key signup tap (dashboard only, never CLI), secure paste | `src/api-acquisition-registry.ts` |
| 23 | Alchemy | API_KEY | Only if a leg proves thin; owner tap, never upgrade | `src/api-acquisition-registry.ts` |
| 24 | N2YO | API_KEY | Owner free-key signup tap, secure paste | `src/api-acquisition-registry.ts` |
| 25 | GNews | API_KEY | Owner email-only signup tap, secure paste; ~100/day | `src/api-acquisition-registry.ts` |
| 26 | MediaStack | API_KEY | Owner email-only signup tap, secure paste; ~100/mo thin garnish | `src/api-acquisition-registry.ts` |
| 27 | FRED | KEY_STORED_PROBE | Series key stored / csv keyless wired: dated probe of keyed leg | `src/global-database-categories.ts` |
| 28 | USDA QuickStats | API_KEY | Owner free-key signup tap, secure paste + TEST LIVE | `src/api-acquisition-registry.ts` |
| 29 | Census ACS | KEY_STORED_PROBE | Key stored untested: dated probe only | `src/global-database-categories.ts` |
| 30 | USAJobs | API_KEY | Owner free-key signup tap, secure paste + TEST LIVE | `src/api-acquisition-registry.ts` |
| 31 | CourtListener | API_KEY | Owner free account/token tap, secure paste; welcome mail Dec 27 suggests activation; still unconfirmed | `src/api-acquisition-registry.ts` |
| 32 | Congress.gov | KEY_STORED_PROBE | Key stored untested: dated probe only | `src/global-database-categories.ts` |
| 33 | VA Lighthouse | API_KEY | Owner free-key signup tap, secure paste + TEST LIVE | `src/api-acquisition-registry.ts` |
| 34 | Anam (avatar) | API_KEY | Re-copy key dashboard-to-Netlify by NAME (AUTH_REJECTED Dec 27); never chat; keys queue head per Dec 28-29 record | `src/dated-probes-2026-12-27.ts` |
| 35 | Geocodio | API_KEY | Owner free-key signup tap, secure paste; no signup started; added Dec 28-29 tap queue | `docs/GLOBAL-DATABASE-CATEGORIES-2026-12-30.md` |
| 36 | CounterAPI | API_KEY | Owner free-key signup tap, secure paste; no signup started; added Dec 28-29 tap queue | `docs/GLOBAL-DATABASE-CATEGORIES-2026-12-30.md` |
| 37 | Oregon TripCheck (ODOT) | API_KEY | Owner free-key tap for camera expansion; existing partial stays bright | `src/research30-cameras.ts` |
| 38 | Idaho 511 | API_KEY | Owner free-key tap for camera expansion | `src/research30-cameras.ts` |
| 39 | Utah UDOT | API_KEY | Owner free-key tap for camera expansion; existing partial stays bright | `src/research30-cameras.ts` |
| 40 | ApyHub currency | API_KEY | Low priority, behind every camera tap; provenance UNKNOWN, never sole FX source | `src/research30-cameras.ts` |
| 41 | IPWho.org | API_KEY | Server-side only if ever wired; never frontend, never tracking; commercial-restricted; distinct from ipwho.is | `src/research30-cameras.ts` |
| 42 | Cesium ion | API_KEY | Owner token already pasted Dec 22 (value never recorded): verify stored + quota step-down, no re-paste in chat; Community quota, never charge | `src/global-database-categories.ts` |
| 43 | DexPaprika | KEY_STORED_PROBE | Key stored not connected: dated probe; free tiers non-commercial | `src/free-signup-queue.ts` |
| 44 | LI.FI Partner Portal | KEY_STORED_PROBE | Key stored, quote 502 on record: dated probe; quote observation only; never execute routes | `src/free-signup-queue.ts` |
| 45 | Groq | KEY_STORED_PROBE | Recorded live not remeasured: dated re-probe; no new signup; never auto-upgrade | `src/free-signup-queue.ts` |
| 46 | OpenWeather | KEY_STORED_PROBE | Recorded live not remeasured: dated re-probe; do NOT enable One Call (card) | `src/free-signup-queue.ts` |
| 47 | Finnhub | KEY_STORED_PROBE | Recorded live not remeasured: dated re-probe; personal use only | `src/free-signup-queue.ts` |
| 48 | Alpha Vantage | KEY_STORED_PROBE | Recorded live not remeasured: dated re-probe; 25/day | `src/free-signup-queue.ts` |
| 49 | SerpApi | PHONE | Phone verification blocks key: owner phone tap or skip for now; quota hard stop | `src/free-signup-queue.ts` |
| 50 | Relay Protocol | OAUTH | Dashboard human check blocks optional key: owner step; keyless quotes carry; quote observation only | `src/free-signup-queue.ts` |
| 51 | Socket (Bungee) | OAUTH | Production x-api-key + affiliate approval: owner request-access tap; quote observation only | `src/free-signup-queue.ts` |
| 52 | Tailscale join | OAUTH | Owner approval tap to join own devices; never silent join | `src/free-signup-queue.ts` |
| 53 | Flickr | API_KEY | Owner API-key tap ONLY with per-photo licence check built first; never blanket licence | `src/global-database-categories.ts` |
| 54 | OpenCorporates | API_KEY | Owner key tap after licence/cost check | `src/global-database-categories.ts` |
| 55 | ENTSO-E / grid operators | API_KEY | Owner token tap after licence check | `src/global-database-categories.ts` |
| 56 | OpenTripMap | API_KEY | Owner key tap after licence check | `src/global-database-categories.ts` |
| 57 | AISHub / Open Waters | API_KEY | Owner key tap only if post-AISStream plan rules it in; shrinking Jan 1 2027 | `src/global-database-categories.ts` |
| 58 | MarineTraffic | PAID_RULING | Keyed/paid tiers: owner ruling naming provider + ceiling before any card/trial; faded until ruled | `src/global-database-categories.ts` |
| 59 | EarthCam embed licence | PAID_RULING | Paid licence + licence UNKNOWN: owner ruling before any spend; link-out until then | `src/global-database-categories.ts` |
| 60 | Spotify OAuth profile | OAUTH | Owner authorize tap; token server-side only; link-out until then; seed profile LINK_OUT_ONLY | `src/universal-connector-registry.ts` |
| 61 | Paid market data (generic D-class) | PAID_RULING | No spend/card/trial-that-charges without ruling naming provider + ceiling | `src/universal-connector-registry.ts` |
| 62 | Tool Router grants | OWNER_RULING | Owner confirms grants; until then DISABLED/grant-null | `src/global-database-categories.ts` |
| 63 | DEX/CEX taxonomy gap promotion (10 areas) | OWNER_RULING | Owner ruling per gap; never invented taxonomy | `src/dex-cex-operational-areas.ts` |

## Wallet seam only

Wallet seam only: NOT_CONNECTED. No wallet connection, no wallet creation, no signing, no execution. Connecting any wallet is a reserved gate needing an owner ruling naming wallet + scope; connection never implies execution authority. Rows: injected-wallet detect, WalletConnect/
Reown seam, watch-only plan, master wallet stack, Cash App/PayPal/
Chime pinned NOT_CONNECTED (NO_DATA, never $0), DEX/CEX venue hookup,
chain RPC reads — all CATALOG/NOT_CONNECTED — plus the connection
itself as a TAP_QUEUE reserved gate. No connection, creation,
signing or execution anywhere in this checklist.

## Device / LAN / Bluetooth / USB seams

Authorized owner devices only: NOT_CONNECTED seams. Chooser/permission tap per session by the owner; selection is not connection; no scanning/tracking other people, no transmitting. 21 rows from `src/wireless-connectors.ts` plus
LAN/mDNS, WebUSB, Web Serial, home-hub, Tailscale and owner cameras:
Wi-Fi/cellular/GPS local-read or one-shot seams are the only WIRED
rows; Bluetooth/NFC/RFID/USB-serial/WebUSB/Web Serial/Tailscale are
owner-chooser TAP_QUEUE (selection ≠ connection, I/O refused);
LoRa/Zigbee/Z-Wave/Thread/Matter/UWB/SDR/satellite/LAN/home-hub are
OWED bridge seams, NOT_CONNECTED, authorized owner devices only.

## Biggest OWED blocks (named, not hidden)

- Whole-world traffic cameras NOT done: 179 = 12 wired + 28 catalog +
  10 faded + **129 gap**; 7 continent hunt lists are targets, not
  coverage. Transit/airport/construction camera categories are gaps.
- Provider seed 999/2,100 (1,101 short); discovery/STAC 38/42
  NOT_CONNECTED; hookup matrix 38 NOT_CONNECTED rows.
- Lane modules A–J are models/registries, mostly unimported: UI
  wiring, producer normalization, normalizers, router consumers and
  360px rendered checks are integrator-owed per section.
- Dated probes owed for CONFIGURED_UNTESTED legs and every
  KEY_STORED row; preview-401 deploy verification still owed.
- 10 DEX/CEX taxonomy gaps + Tool Router grants need owner rulings.

## Verification

`node scripts/miss-nothing-checklist-test.mjs` — 27/27 passed
(plain node, fetch tripwire, every evidence path exists at base,
Lane A–J counts cross-checked, tap-queue/wallet/device laws).
Scoped `tsc` not run (no tsc/node_modules in worktree, installs out
of scope); module is erasable-syntax-only pure TS with no imports.
Bundle delta 0 until wired (nothing imports it yet).
