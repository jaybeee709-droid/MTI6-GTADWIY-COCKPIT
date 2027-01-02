# MTI6 — Town build method (2027-01-02)

Owner direction Jan 2, 2027: "Putting town build method in repo family —
pipeline, categories, counts per town, labels, Union Square worked example."

This is how every town gets built into the platform — the same method behind
the Bronx pattern and every town batch since (1,089 pattern towns landed at
development `a723213`, Jan 2, 2027; main `f785c45` untouched, PR #1 HOLD,
execution DISABLED, no Drive/email save until 97%). Machine-readable mirror:
`src/town-build-method-20270102.ts` — categories, labels and platforms there
are imported from the same registries the batches use
(`src/enterable-places.ts`, `src/exterior-town-fill.ts`,
`src/camera-gap-hunts.ts`, `src/research2928-worldcams.ts`,
`src/cameras-place-picker`), so the method cannot drift from the code.
Test: `scripts/town-build-method-20270102-test.mjs`.

One line: **20 towns at a time; every town gets 21 enterable + 12 exterior +
3 platform rows; counts UNKNOWN until measured; RECONSTRUCTION labelled,
VERIFIED honestly 0, private NO_DATA; nothing invented.**

## 1. Pipeline — start to landed

1. **Fetch first, check where development is.** Another worker also pushes
   development. Fetch `origin/development` and `origin/main` before building;
   build on the current head, never a stale clone. Main stays untouched.
2. **Check the repo first so nothing duplicates.** Exact search in `src/` for
   each named town: `town: '<Town Name>'`. A town already built is never
   rebuilt under the same name.
3. **Substitute North/South variants, verified 0.** When a named town is
   already built, substitute a North/South (then East/West) variant and
   verify the variant itself is 0 hits before using it. The lane report says
   how many of the 20 were already built and what they became.
4. **20 towns at a time** (owner ruling Jan 1, 2027). One batch = 20 towns,
   one region/country run at a time (e.g. the east coast south to north), so
   counts stay exact.
5. **Lane build in its own worktree, no push.** Detached worktree on current
   `origin/development`: `src/town-batch-<series>-<date>.ts` +
   `scripts/town-batch-<series>-<date>-test.mjs`, staged under
   `~/workspace/lanes-<lane>-<date>/`. The lane never pushes, never saves to
   Drive/email.
6. **Lane test green, read the actual output.** Run the batch test standalone
   and read the pass/fail text itself — a piped `tail` masks the exit code.
   Lane counts are provisional until integration dedupe and recount on the
   integrated head.
7. **Integrate on current head, fetch first again.** The head may have moved.
   Copy only the lane files into a fresh integration worktree on
   `origin/development`, rerun the lane tests there. Nothing overwritten.
8. **Full build.** `NODE_OPTIONS=--max-old-space-size=3072 npm run build`;
   read the real exit code; restore `icons/` if the build touched it. Heavy
   checks run once at integration, not across parallel lanes.
9. **Route smoke 92/92.**
   `NODE_PATH=$HOME/workspace/tools/jsdomtest/node_modules node scripts/route-smoke-test.mjs`;
   the text "92/92 checks passed" must be read, not assumed.
10. **Push development only.** Stage exactly the batch files (text only, no
    `node_modules` symlink, no sync JSON); commit message carries the new
    counts, build/smoke result, main untouched, execution DISABLED, no
    Drive/email save until 97%. A runtime approval card may appear — that is
    not the owner withholding approval. Never main, never force-push.
11. **Verify remote, then sync record + memory.** Fetch and confirm the new
    head and that main did not move. Only then write the snapshot sync record
    and append the memory note (head + counts). A failed/uncertain push never
    advances the record — verify what actually landed before retrying.
12. **Clean worktrees, spawn the next batch.** Remove lane/integration
    worktrees, prune, spawn the next 20 towns. Build silently; surface only
    completion, a genuine gate, an unavoidable owner tap, or a decision only
    the owner can make.

## 2. Categories

### Enterable — 21 per town (`ENTERABLE_PLACE_CATEGORIES`)

Every building/home/business/landmark/venue gets the enterable pattern.
Public parts only; a real private interior is never entered as fact.

| # | id | label | bot creator |
|---|----|-------|-------------|
| 1 | `homes-public` | Homes (public parts only) | JUDAH |
| 2 | `stores` | Stores | REUBEN |
| 3 | `restaurants` | Restaurants | GAD |
| 4 | `hotels` | Hotels | ASHER |
| 5 | `transit-stations` | Transit stations | NAPHTALI |
| 6 | `airports` | Airports | MANASSEH |
| 7 | `hospitals-public` | Hospitals (public) | SIMEON |
| 8 | `schools-public` | Schools (public) | LEVI |
| 9 | `museums` | Museums | ISSACHAR |
| 10 | `stadiums` | Stadiums | ZEBULUN |
| 11 | `offices-public` | Offices (public) | JOSEPH |
| 12 | `warehouses` | Warehouses | BENJAMIN |
| 13 | `farms` | Farms | JUDAH |
| 14 | `boats` | Boats | REUBEN |
| 15 | `planes` | Planes | GAD |
| 16 | `trains` | Trains | ASHER |
| 17 | `buses` | Buses | NAPHTALI |
| 18 | `cars` | Cars | MANASSEH |
| 19 | `caves-public` | Caves (public) | SIMEON |
| 20 | `underwater` | Underwater | LEVI |
| 21 | `underground` | Underground | ISSACHAR |

Each row carries: entry rule, exact source needed, reconstruction rule,
refusal, hunt owed, lawful sources, fallback ending `NO_DATA`,
`canExecute: false`. Bot creator is an assignment only — Tribe identity is
permanent, STAR coordinates.

### Exterior — 12 per town (`EXTERIOR_HUNT_CATEGORIES`)

Town-by-town exterior hunt, lawful sources only (OSM/Overture footprints,
official open data, official venue/agency pages).

| # | id | label |
|---|----|-------|
| 1 | `houses` | Houses |
| 2 | `apartments` | Apartments / condos |
| 3 | `rentals` | Rentals |
| 4 | `stores` | Stores / retail |
| 5 | `restaurants` | Restaurants |
| 6 | `hotels` | Hotels |
| 7 | `offices` | Offices |
| 8 | `warehouses` | Warehouses / industrial |
| 9 | `farms` | Farms / land |
| 10 | `public-buildings` | Public buildings |
| 11 | `transit-buildings` | Stations / airports |
| 12 | `historic` | Historic / landmark |

Refused on every exterior row: no scraping past rules, no copied listing
photos/plans/prices, no private-home interiors. No verified public plan →
bot reconstruction from footprint/rooms/type, labelled RECONSTRUCTION in the
info; private/restricted → NO_DATA.

### Platforms — 3 per town, official-link only

Each town carries the 3 exterior platforms for its country (US batches:
Zillow / Redfin / Realtor.com; Sri Lanka batches: LankaPropertyWeb / ikman /
House.lk). Registry: `EXTERIOR_PLATFORMS` in `src/exterior-town-fill.ts`
(Trulia, HotPads, Zillow, Redfin, Realtor.com, Rentals.com, Apartments.com,
Rightmove, Zoopla, Domain (AU), realestate.com.au, ImmobilienScout24,
SeLoger, Idealista, SUUMO, plus local defs per series). Search happens on the
official site; **no listing, price or photo is copied into MTI6**.
`use: OFFICIAL_LINK_ONLY`, https only, rate limit / limit left `UNKNOWN`
until measured.

## 3. Counts per town and per batch

| | per town | per batch (×20) |
|---|---:|---:|
| Enterable rows | 21 | **420** |
| Exterior rows | 12 | **240** |
| Platform rows | 3 | **60** |
| Total rows | 36 | 720 |
| Counts UNKNOWN (enterable + exterior town counts) | 33 | **660** |
| RECONSTRUCTION | 21 | 420 |
| VERIFIED | **0** | **0** |
| Private refused NO_DATA | 21 | 420 |
| Connected / live | 0 / 0 | 0 / 0 |

Counts are `UNKNOWN` until a lawful measured source is on record —
**unmeasured is UNKNOWN, never zero**; absence never renders green. Camera
counts come only from injected picker evidence; without it they are
`UNKNOWN`, never zero-for-absence.

## 4. Labels — the only words a town row may carry

- **RECONSTRUCTION** — bot-built wisely from footprint/type, labelled in the
  info. Not exact, never presented as the real place. Default for every
  public pattern row with no verified source (420/420 per batch today).
- **VERIFIED** — exact from a verified source on record, with provenance,
  via `enterableInfoLabel` (verified source + public/owner consent).
  Honestly **0** per town and per batch today; name/ticker matching alone
  never promotes a row; discovery is not verification.
- **NO_DATA** — refused/unknown: private and restricted interiors without an
  owner-provided verified source (420/420 private rows refused per batch),
  unmeasured counts, camera counts without picker evidence. Every fallback
  chain ends `NO_DATA`.
- **FICTIONAL** — game/story place, fictional in every mode. Never a real
  town row.
- **LIVE** — real movement/feed proven by a **dated probe** of a public
  lawful feed. Live is 0 in every town batch; a catalog row, a schedule or a
  satellite image is never LIVE. Satellite is dated, never real-time.
- **SCHEDULED** — position estimated from a timetable/route, not tracked
  (planes/boats/trains/transit playback, labelled "SCHEDULED — position
  estimated from timetable, not tracked"). No timetable, no icon.
- **SIMULATION** — in-platform simulation only, labelled: locked/after-hours
  entry of a reconstruction by the avatar inside the platform. Never real
  break-in, lockpicking, trespass or instructions for them; real private
  interiors stay NO_DATA and real locked stays locked.

## 5. Cameras, neighborhoods, sources

- **Cameras: country → region → town**, counts at every level. Lawful hunts
  only: official traffic/transport/city public feeds, link-out until rights
  are recorded; transit public exterior only. Never hunted: private CCTV,
  residential/doorbell, enforcement/plate/face, credential-gated feeds,
  scraped HLS/RTSP. People anonymous, public feeds only. Town state
  `GAP_HUNT_OWED` until picker evidence exists; fallback ends `NO_DATA`.
- **Neighborhoods: whole community, ghetto to suburbs**, projects to
  penthouses, nothing left out. Respectful, no poverty tourism, people
  anonymous, badge every visual (AUTHENTIC / LIVE / AI-GENERATED /
  AI-ENHANCED / RECONSTRUCTION / UNVERIFIED).
- **No invented anything**: no invented places, listings, prices, photos,
  menus, inventory or occupants. Exact only when VERIFIED, otherwise
  bot-built and labelled RECONSTRUCTION in the info.
- **Lawful sources only**: official sources before permitted public
  collection, provenance on every record; no CAPTCHA/auth/paywall bypass,
  no ToS evasion, no private harvesting. Sites not known to scam people —
  if they are pulling scams, we are out.
- `canExecute: false` on every row; execution DISABLED. Bots discover, rank,
  explain and prepare; the owner approves and signs.

## 6. Worked example — Union Square, New York City

**Honest state first:** checked at development `a723213` (Jan 2, 2027),
exact search `town: 'Union Square'` and plain `Union Square` = **0 hits in
`src/`, `docs/` and `scripts/`**. Union Square is **not in the platform
yet**. This section works the full method through on it so it can ship in a
future 20-town batch (e.g. the east-coast series reaching New York) with no
substitution needed. The machine-readable example is `UNION_SQUARE_EXAMPLE`
in `src/town-build-method-20270102.ts` (`landedTown: false`).

Through the pipeline:

1. **Fetch first** — build on current `origin/development`; main untouched.
2. **Duplicate check** — `town: 'Union Square'` → 0 hits. No duplicate.
3. **Substitution** — none needed; the name ships as-is.
4. **Batch slot** — 1 of 20 towns in its batch; the other 19 checked the
   same way.
5. **Town def** — id `union-square-nyc`, town `Union Square`, area
   `Neighborhood`, region `New York`, country `United States of America`,
   picker path `United States of America → New York → Union Square`.
   Lawful sources: official venue/agency public map or plan, NYC open data /
   Union Square data where published, OSM/Overture footprints — provenance
   recorded per place; whole community ghetto to suburbs, respectful.
6. **Enterable: 21 rows** — one per category in §2 (homes-public … 
   underground), each `townCount: UNKNOWN`, pattern label RECONSTRUCTION
   (21), VERIFIED 0, private label NO_DATA (21 refused), hunt owed named per
   category ("Union Square Stores: lawful public source hunt owed before any
   exact/VERIFIED claim…"), fallback ends `NO_DATA`, `canExecute: false`.
7. **Exterior: 12 rows** — houses … historic, `townCount` and
   `buildingCount` both `UNKNOWN`, floorplan rule RECONSTRUCTION-labelled,
   refused text on every row, fallback ends `NO_DATA`.
8. **Platforms: 3 rows** — Zillow, Redfin, Realtor.com,
   `OFFICIAL_LINK_ONLY`, https, rate/limit `UNKNOWN`; "Union Square search
   happens on the official site; no listing, price or photo copied into
   MTI6."
9. **Cameras: United States of America → New York → Union Square**,
   `GAP_HUNT_OWED`. Hunts: NYSDOT / 511NY official traffic cameras link-out
   only until rights recorded (enforcement never hunted); Union Square
   public transport public exterior webcams only, never platform CCTV;
   city/county official public webcams only, licence recorded per feed.
   Exclusions named; counts `UNKNOWN` without picker evidence; fallback
   ends `NO_DATA`. Country coverage row comes from `WORLD_CAM_ROWS`
   (United States of America).
10. **Counts for this one town** — enterable 21, exterior 12, platforms 3,
    total 36 rows; counts UNKNOWN 33; RECONSTRUCTION 21, VERIFIED 0,
    private refused 21; connected 0, live 0.
11. **Lane test → integrate → build → smoke 92/92 → push development only →
    verify remote → sync record + memory → clean** — exactly §1 steps 6–12,
    with the batch totals 420 / 240 / 60 / UNKNOWN 660 in the commit message.

That is the whole method: same 36 rows, same labels, same honesty, for
Union Square, South Beach Miami, the Bronx, and every town after them —
until a lawful verified source earns a row the word VERIFIED.
