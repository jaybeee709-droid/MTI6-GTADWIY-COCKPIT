# APIs we have to get — MTI6 signup list (owner Dec 26, 2026)

One list, in order. We do these together, one at a time, finished and
TEST LIVE proven before the next. Law: EMAIL-ONLY OR STOP — if a signup
asks for a card or ID, it is over, we skip it and mark NOT_CONNECTED.
Keys go in the masked box inside MTI6 (Settings -> Keys & PIN), never in
chat, never in GitHub. Most keys live in the app box on your device; only
server-required / all-devices keys go in Netlify — decided per key together.
No key values are in this document.

## Order — 33 paste boxes ready in the app (AISStream removed Dec 26: DO NOT GET; FRED/USDA/Census/USAJobs/CourtListener/Congress/VA boxes added)

| # | API | What it lights up / note | Official signup | Status |
|---|-----|--------------------------|-----------------|--------|
| 1 | Guardian news | registered Dec 22, key created Dec 24 — paste + TEST LIVE first, free no card | https://open-platform.theguardian.com/ | REGISTERED Dec 22, key created Dec 24 — paste into app box + TEST LIVE first (do not re-register) |
| 2 | NASA api.nasa.gov | free key, no card | https://api.nasa.gov/ | KEY_STORED Dec 26 evening (verified present in Netlify secrets, presence only) — NOT connected/tested, no APOD leg yet; do not re-get |
| 3 | NYT news | free key, no card | https://developer.nytimes.com/ | BLOCKED Dec 26 evening — developer registrations closed, no account; NOT_CONNECTED, do not retry until reopened |
| 4 | YouTube Data API | free quota, no card — restrict key to this site | https://console.cloud.google.com/ | Google account + Cloud project tap, no card; restrict key to this site |
| 5 | Mapricot geocoding/places | email-only free key, no card, 250k req/30 days | https://mapricot.com/ | TO GET — free, no card, owner tap |
| 6 | Sparcero EU/UK stocks | email-only free key, no card, 15-min delayed labelled DELAYED | https://sparcero.com/apis/eu-uk-exchanges | TO GET — free, no card, owner tap |
| 7 | OpenChargeMap EV | free key, no card | https://openchargemap.org/site/develop/api | KEY_STORED Dec 26 evening (newly stored in Netlify) — NOT connected, dated probe owed; do not re-get |
| 8 | NREL/NLR energy+EV | free key, no card | https://developer.nlr.gov/signup/ | KEY_STORED Dec 26 evening (already present in Netlify) — NOT connected, dated probe owed; do not re-get |
| 9 | GeoNames places username | free username (not a key), no card — enable free web services | https://www.geonames.org/login | TO GET — free, no card, owner tap |
| 10 | Geoapify geocoding/places | free key, no card, 3k credits/day | https://www.geoapify.com/ | TO GET — free, no card, owner tap |
| 11 | TwelveData stocks | free key, no card, 800 credits/day | https://twelvedata.com/ | TO GET — free, no card, owner tap |
| 12 | CoinGecko Demo | free demo key, no card, ~10k calls/mo | https://www.coingecko.com/en/api | LIVE_VERIFIED Dec 26 09:30 EST via gateway crypto.simplePrice (BTC answered) — stored key works, do not re-get |
| 13 | Transitland transit | free key, no card, non-commercial | https://www.transit.land/ | TO GET — free, no card, owner tap |
| 14 | AirLabs flights | free key, no card, 1k/mo — waitlist first | https://airlabs.co/ | TO GET — free, no card, owner tap |
| 15 | Windy Webcams | free key, no card, stills NEAR-LIVE never LIVE VIDEO | https://api.windy.com/ | TO GET — free, no card, owner tap |
| 16 | EIA energy prices | free key, no card | https://www.eia.gov/opendata/ | KEY_STORED Dec 26 evening (already present in Netlify) — NOT connected, dated probe owed; do not re-get |
| 17 | NPS national parks | free key, no card | https://www.nps.gov/subjects/developer/ | KEY_STORED Dec 26 evening (already present in Netlify) — NOT connected, dated probe owed; do not re-get |
| 18 | RIDB recreation/campsites | free key, no card | https://ridb.recreation.gov/ | BLOCKED Dec 26 evening — signup requires phone number; NOT_CONNECTED, Daniel tap only |
| 19 | OpenGeocoding | email-only free key, no card, 50k/mo pauses at cap | https://opengeocoding.com/geocoding-api | TO GET — free, no card, owner tap |
| 20 | API-SPORTS scores | free key, no card, 100/day per sport | https://api-sports.io/ | TO GET — free, no card, owner tap |
| 21 | OpenAQ air quality | free key, no card — verification pending, no second account | https://openaq.org/ | VERIFY EXISTING — verification pending, no second account |
| 22 | Helius Solana RPC | free key, no card, dashboard signup only never CLI | https://www.helius.dev/ | TO GET — free, no card, owner tap |
| 23 | Alchemy multi-chain RPC | free key, no card — never tap upgrade | https://www.alchemy.com/ | TO GET — free, no card, owner tap |
| 24 | N2YO satellites | free key, no card | https://www.n2yo.com/api/ | TO GET — free, no card, owner tap |
| 25 | AISStream ships | free key, no card — websocket feed, no REST test leg | https://aisstream.io/ | DO NOT GET — service shutting down Dec 31, 2026, new keys disabled; Digitraffic AIS is the ship leg |
| 26 | GNews local/world news | email-only free key, no card, ~100/day | https://gnews.io/ | KEY_STORED Dec 26 evening (newly stored in Netlify) — NOT connected, dated probe owed; do not re-get |
| 27 | MediaStack news | email-only free key, no card, ~100/mo thin | https://mediastack.com/ | TO GET — free, no card, owner tap |

## Also queued (free-signup queue, src/free-signup-queue.ts)

- Groq + OpenWeather + Finnhub — LIVE_VERIFIED Dec 18, re-verified LIVE Dec 26 09:31 EST via gateway (groq.chat, openweather.current, finnhub.quote AAPL), keys in Netlify, do not re-get. OpenWeather: never One Call (card); rotate exposed Dec 16 key if wired.
- DexPaprika (DEX data) — keyless works; free key for more, non-commercial.
- Alpha Vantage (stocks) — LIVE_VERIFIED Dec 26 09:31 EST via gateway alphavantage.quote (IBM answered); stored key works, no re-sign-up. 25 req/day quota.
- NASA FIRMS (active-fire) — LIVE_VERIFIED Dec 26 09:31 EST via gateway nasa.firmsArea (NYC box answered, 0 detections reported); stored MAP_KEY works, do not re-get.
- SerpApi (search) — free 250/mo, hard stop, never auto-upgrade.
- LI.FI (routing quotes) — VERIFY EXISTING, verification pending; quote-only, never execute.
- Relay — keyless quotes already; optional key only for higher limits.
- Socket/Bungee — REQUEST ACCESS (affiliate approval); quote-only, server-side.
- Tailscale — personal free, owner devices only, join needs owner tap.
- FRED (economic data) — KEY_STORED Dec 26 evening (newly stored in Netlify), NOT connected, dated probe owed; do not re-get. CourtListener likewise newly KEY_STORED; Congress.gov, Census ACS, USDA QuickStats already present KEY_STORED. Voice/avatar Simli, Tavus, Anam, ElevenLabs, Deepgram, Cartesia newly KEY_STORED — no inference/credits/sessions without Daniel authorization.
- Cesium ion — one Community account, token already pasted Dec 22; verify, no second account.
- OpenSky (flights OAuth), Deutsche Bahn, National Rail Darwin, OpenCorporates, TomTom — free-key candidates, email-only gate at signup.
- Space-Track (identity fields) + Travelpayouts (affiliate) + Socket (affiliate approval) — owner ruling before tap, may fail email-only.
- Catalog tier: Copernicus, USGS Landsat, OpenCelliD, WiGLE, LocationIQ (verify existing, tokens revoked Dec 11), TTN, aprs.fi, Etherscan, Infura, Chainstack, state 511 family, MTA Bus Time, Singapore LTA, UK National Highways.
- 511NY — application already submitted, DO NOT re-apply. NYC DOT cameras blocked (agreement).

## Skip / dead — do not sign up

NewsAPI.org (dev-only terms), Dune free (view-only, trial charges), Yelp (trial->paid),
Google Maps/Places + Google Translate (billing/card), QuickNode (trial then paid),
CryptoCompare free (retired), IEX Cloud (shut down), Amadeus self-service (closed),
DeepL API Free (closed to new), REST Countries v1-v4 (dead, v5 key or demote),
Yellow Pages API (discontinued), Pawns.app (discontinued), AISStream (shutting Dec 31, 2026),
Pocket Option / offshore binary (no US service, CFTC RED list — never).

## Fallbacks

Every function has primary + 2-3 fallbacks (20 functions,
src/api-acquisition-registry.ts): quota step-down at 85%, 429 cooldown,
next leg takes over, never charge / never auto-upgrade. Full registry:
docs/API-RESOURCE-REGISTRY-AZ-2026-12-25.md

## Placement — app box or Netlify (decided per key together)
APP BOX (default, this device, re-paste on other devices): Guardian, NASA,
NYT, Mapricot, Sparcero, OpenChargeMap, GeoNames, Geoapify, TwelveData,
CoinGecko, Transitland, AirLabs, Windy, EIA, NPS, RIDB, OpenGeocoding,
API-SPORTS, OpenAQ, N2YO, GNews, MediaStack.
NETLIFY (server-required / all-devices / shared quota): YouTube (restrict +
cache), Helius, Alchemy (RPC keys server-side preferred), Groq/OpenWeather/
Finnhub (already there). One home per key, not both. NREL either; app first.
Gateway legs wired Dec 26 (leg ready, key still TO GET, NOT_CONNECTED):
NYT, OpenChargeMap, NREL, NPS, GNews, FRED — app box default,
Netlify env NAMEs MTI6_NYT_API_KEY / MTI6_OPENCHARGEMAP_API_KEY /
MTI6_NREL_API_KEY / MTI6_NPS_API_KEY / MTI6_GNEWS_API_KEY /
MTI6_FRED_API_KEY only if Netlify placement is chosen (one home).
Already had legs: Guardian, Geoapify, Transitland, Windy, OpenAQ,
Helius/Alchemy (solana/onchain), CoinGecko, NASA FIRMS (APOD key is
separate). Skipped this batch (next, skip-hard rule): NASA APOD
(family split), YouTube (Google project/restrict), Mapricot,
Sparcero, GeoNames (username), TwelveData, AirLabs (waitlist),
OpenGeocoding, API-SPORTS, N2YO, MediaStack, USAJobs, VA.
Gateway legs wired Dec 26 get-next (leg ready, key TO GET,
NOT_CONNECTED): EIA, RIDB, Congress.gov, CourtListener, USDA
QuickStats, Census ACS — app box default, Netlify env NAMEs
MTI6_EIA_API_KEY / MTI6_RIDB_API_KEY / MTI6_CONGRESS_API_KEY /
MTI6_COURTLISTENER_API_KEY / MTI6_USDA_QUICKSTATS_API_KEY /
MTI6_CENSUS_API_KEY only if Netlify placement is chosen.
## Resource-registry taps also queued
FRED, USDA QuickStats, Census ACS, USAJobs, CourtListener, Congress.gov,
VA Lighthouse — email-only gate at signup, paste boxes added Dec 26.
## Sitting checklist
One API per sitting: Muse preps screen -> owner tap personal/terms/Register
-> paste key in masked box -> TEST LIVE -> tick done+date -> next. If a
screen asks card/ID/phone: stop, tell Muse, move on, mark SKIP.
Never reply to the email copy with a key/password/PIN.
