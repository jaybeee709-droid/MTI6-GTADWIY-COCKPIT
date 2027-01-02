# Lane K fragment — transport nodes + place history 1950s–now (2027-01-02)

Drop-in: `place-history-1950s-20270102.ts` (standalone, no imports,
no network, `PLACE_HISTORY_CAN_EXECUTE = false`) +
`place-history-1950s-20270102-test.mjs` (11/11 checks, zero network).
Renderers consume `TRANSPORT_NODE_ROWS`, `ARCHIVE_SOURCES`,
`buildPlaceHistory()`, `transportCounts()`, `historyCounts()`,
`nodeLabel()`, `decadeLabel()`. Validator: `placeHistoryProblems()`
must return `[]` before any count is quoted.

## Counts (rows in this catalog — never world totals)

Transport node source rows: **29 = 2 wired + 16 catalog + 4 faded + 7 gap**
(scope: NYC 2 + US 4 + WORLD 23 = 29). Ten node categories, each ≥1 row,
per-category buckets sum to the category total, categories sum to 29:
airport-large/medium/small, heliport-seaplane, rail-station,
metro-station, tram-lightrail-stop, bus-terminal, bus-stop,
intermodal-hub.

Archive sources: **4 = 1 wired + 2 catalog + 1 faded + 0 gap**
(Wikimedia Commons wired via the 25-photo credited pack; LOC + NARA
catalog; NYPL faded — link-out now, API key is an owner tap).

Union Square worked example: **8 decades = 2 with items + 6 NO_DATA**;
**2 items = 0 photos + 2 stories**. That emptiness is the measured
state, not a placeholder: the repo photo pack holds 0 Union Square
pics, and NYPL Union Square holdings checked 2027-01-02 are mostly
pre-1950.

## Method — transport nodes everywhere

1. **Repo-first, upgrade nothing.** Wired is only what the repo
   already evidences: MTA subway GTFS-RT and BART GTFS-RT, both
   PREDICTED arrivals only (never positions, never LIVE). MBTA
   stays faded (observed paint blocked: decode + static join +
   dated probe). Sofia GTFS is catalog (tested-direct surface,
   terms owed). Transitland Atlas consumer already exists; its
   hosted REST stays faded (key by name only, NOT_CONNECTED).
2. **One spine per node kind, licence stated per row.**
   Airports: OurAirports nightly CSV (public domain, checked
   2027-01-02) split by type into large/medium/small +
   heliport/seaplane; FAA NASR for US authority; OpenFlights and
   OSM are ODbL (attribution + share-alike — ruling needed before
   merging); Wikidata CC0 also gives inception dates for history.
   Stations/bus stops: per-operator GTFS `stops.txt` via
   Transitland Atlas triage (CC-BY catalog, each feed keeps its
   own licence), OSM extracts as fallback pins.
3. **"Everywhere / all" is a gap row, never a claim.** Named gaps:
   every airstrip, every rail/metro station, every bus terminal,
   every bus stop on Earth, tram feeds, hub-to-child linking.
   Gap rows have `link: null`, render NO_DATA, and shrink only
   per country/city with a dated, licensed import. Sources are
   never summed with each other (OurAirports + FAA + OSM would
   double-count the same field).
4. **Faded = inert + tap explains.** Live airport boards and
   intercity-bus aggregators are keyed/paid; Transitland REST
   needs the owner's secure-box key. No key is ever fetched
   for him; after his tap, dated TEST LIVE before any label
   changes.

## Method — place history, decade buckets 1950s–2020s

1. **Eight buckets per place** (`buildPlaceHistory`): 1950s,
   1960s, 1970s, 1980s, 1990s, 2000s, 2010s, 2020s. An item
   lands in the bucket of its year (photo taken / event
   happened). A bucket with no verified item is `NO_DATA` and
   carries archive search routes — a route is a hunt plan,
   never evidence that a photo exists.
2. **No invented stories, no invented photos.** Every item must
   pass `historyItemProblems()`: year in 1950–2029, licence
   stated (never UNKNOWN), credit line, https item-page URL
   (not a search page), and a `checkedDate`. Photos must come
   from a named archive; `web-source` is for cited story facts
   only, with the source's licence noted and text not copied.
3. **Licence is per item, credit renders verbatim.**
   Wikimedia Commons: read extmetadata per file (CC0/CC BY/
   CC BY-SA/PD), attribution + licence + file-page link beside
   the image (repo pack precedent). LOC: item rights field
   decides; many items PD/no known restrictions, some are not.
   NARA: federal records mostly PD, donated material varies;
   use-restriction field decides; cite catalog ID. NYPL:
   public-domain filter + per-item rights statement; render
   the NYPL citation line. A failed image load leaves alt text
   + caption — never a fake placeholder photo.
4. **Union Square example (the honest shape).** 1970s: Greenmarket
   opened August 30, 1976 (Wikipedia, CC BY-SA, checked
   2027-01-02). 1980s: Union Square Cafe opened 1985 (Edible
   Manhattan, fact cited). 1950s/1960s/1990s/2000s/2010s/2020s:
   NO_DATA with Commons/LOC/NARA/NYPL routes. Next hunt, in
   order: Commons category browse for the square by decade;
   NYPL PD-filtered 1950+ (expect thin — holdings skew pre-1950);
   LOC/NARA for the 14th St station complex and federal projects.
   Each find enters only through the item gate above.

## Owed / not claimed

- No bulk import done here: OurAirports/OSM/GTFS pins are catalog
  routes, not counted pins. Pin counts exist only after a dated
  import records source + date + licence.
- Dated preview probes owed past the 401 wall for the wired
  MTA/BART legs; MBTA decode+join+probe; Sofia terms.
- NYPL API key and any flight/bus aggregator key: owner taps.
- History beyond Union Square: `buildPlaceHistory` is generic,
  but every other place starts at 8× NO_DATA until items pass
  the gate. UNKNOWN is never zero, and NO_DATA is never filled
  with a plausible story.
