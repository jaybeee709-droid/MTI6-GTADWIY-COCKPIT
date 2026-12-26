# GPS Provider Matrix — A-Z, every category (2026-12-25)

Owner direction Dec 25, 2026 19:25-19:27 EST: Yellow Pages literally
plus all apps that buy/sell homes, sorted on all addresses in every
country; residents A-Z; same in-depth provider research for everything
in the GPS list; A-Z completeness in EVERY list as deep as providers
allow, gaps labelled NO_DATA / NOT_CONNECTED per country/category;
live feeds everywhere, close to live, in depth.

Verified Dec 25, 2026 by six research workers (web search + official
pages). Counts/quotas change — re-check at sign-up/build. Standing
rules applied throughout: scraping OFF_UNTIL_OWNER_RULING, never past
logins/paywalls/captchas, no evasion accounts, keys owner-tap one by
one (Muse prepares, his tap), free/no-card first, 3+ providers per
function for month coverage, quota governor steps down never charges,
prices only from a real source with a date else NO_DATA, DISCOVERED
is not VERIFIED. App registry: `src/gps-providers.ts` (A-Z providers,
houses portals by country A-Z, Yellow-Pages directories by country
A-Z, owner-tap queue), wired into the GPS screen provider strip.

## Summary — what is real today

| Function | Primary (rank 1) | Fallbacks | Honest gap |
|---|---|---|---|
| Houses/land listings | Official portals by country A-Z (link) + OSM/Overture addresses | MLS/RESO partner, cadasters open data | No free global listings API; Zillow public API retired 2021, Bridge partner-only; prices NO_DATA in-app |
| Businesses / Yellow Pages | OSM/Overpass + Overture Places (90M) keyless/bulk; YP.com official link | Yelp/Google/Foursquare keys | Yellow Pages developer API discontinued; automated extraction needs Thryv consent |
| Residents A-Z | Public directory/business listings + Census/aggregate demographics | OpenAddresses/Overture address points | Directory scope only; simulated residents in-world |
| Gas prices | GOV.UK Fuel Finder (UK station), EIA averages (US) | OilPriceAPI capped | US station-level: no free lawful API (GasBuddy none) = NO_DATA |
| EV charging | OpenChargeMap + NREL AFDC | OSM keyless | Prices mostly NO_DATA |
| Hotels/stays prices | Official links; Hotelbeds test; RIDB campgrounds | Travelpayouts cached dated | Amadeus self-service closed Jul 2026; Booking/Expedia partner-only |
| Parks/beaches | OSM keyless + NPS API | WDPA partner, EEA bathing | Beach quality annual in EU, patchy elsewhere |
| Geography A-Z | Natural Earth + GeoNames + OSM | Wikidata, USGS GNIS, REST Countries | Deep lists need bundled datasets, not live calls |
| Trains moving | Mobility Database + MTA/SNCF GTFS-RT keyless | Transitland, DB, Darwin keys | Amtrak no official live API; fares link-only |
| Flights moving | adsb.lol + adsb.fi + OpenSky | AirLabs status key | Best-price live free universal does not exist; cached/link only |
| Exchanges | CoinGecko/CoinPaprika + WFE directory | TwelveData/Finnhub keys | Stock prices key-gated |
| Live feeds | Windy Webcams discovery + gov DOT catalogs + YouTube official embeds | Caltrans/TfL/511NY, NASA GIBS | Most cams are NEAR-LIVE stills; no free live street satellite |

Freshness law: LIVE VIDEO only while HLS/embed actually playing;
NEAR-LIVE STILL with age; STALE; PREVIOUSLY RECORDED; NO_DATA /
NOT_CONNECTED / UNKNOWN AGE. Never a still labelled just LIVE.

Owner-tap queue (one by one, in app registry): GeoNames, OpenChargeMap,
NREL, NPS, RIDB, EIA, AirLabs, Travelpayouts, OpenSky, Transitland,
Yelp, Geoapify, Windy Webcams. 511NY already submitted — do not
re-apply; NYC DOT cameras blocked on data-sharing agreement.

---

# W1 — HOUSES / LAND / STAYS Global Providers for MTI6 GPS

**Research date:** 2026-12-25 (EST) · **Status labels:** DISCOVERED ≠ VERIFIED ≠ SUPPORTED ≠ TRANSACTIONALLY_AUTHORIZED
**Owner want:** literally Yellow Pages + all buy/sell homes apps, all addresses every country, A–Z completeness every list, gaps = `NO_DATA` / `NOT_CONNECTED` (never invented, never $0 for unknown).
**Standing rules applied:** scraping `OFF_UNTIL_OWNER_RULING`, never past logins/paywalls/captchas, no evasion accounts, keys = owner-tap one by one, free/no-card first, 3+ providers/function, official links OK. No financial execution. No secrets in frontend/GitHub/IndexedDB/localStorage/logs/memory.

> **Headline truth (Dec 2026):** There is **no free, self-serve, global listings API**. Almost every big portal (Zillow, Redfin, Realtor.com, Trulia, Rightmove, Zoopla, Funda, SeLoger, Hemnet, FINN, PropertyGuru, Bayut, REA) either (a) shut its public read API, (b) only lets agents *upload* their own listings, or (c) gates reading behind MLS/broker/partner approval. The honest MTI6 architecture is therefore 3 layers:
> 1. **Addresses/buildings/parcels (the Yellow-Pages spine):** open bulk data — Overture Maps + OpenAddresses + OpenStreetMap + national cadasters. Free, no key, no card. This is the only layer that can approach "all addresses."
> 2. **Prices/transactions (sold truth):** open registers where they exist (UK Price Paid, France DVF, Singapore HDB/URA, etc.) + free-tier record APIs in the US (RentCast/Realie) + trials (ATTOM/Regrid).
> 3. **Live asking listings / stays:** official **deep links** out to each portal (search by place/coords) as primary today; partner/application APIs queued one-by-one for owner tap; third-party scraper APIs listed as DISCOVERED only — **do not wire until owner rules on scraping**, because they read portals whose ToS forbid automated extraction.
>
> Any pin without a fetched price shows `NO_DATA`. Any country/portal not wired shows `NOT_CONNECTED` + official link. That is completeness without fabrication.

---

## 1. How to read this doc / CORS & key handling (applies to every row)

| Topic | Rule for MTI6 |
|---|---|
| CORS | Assume **no CORS** for every keyed/partner API (Zillow/Bridge, Domain, ImmoScout24, Idealista, ATTOM, RentCast, Regrid, Booking Demand, Expedia Rapid). Browser-direct calls will fail and would leak the key. Route through MTI6 server/proxy, key server-side only. Open bulk files (Overture S3/Azure Parquet, OpenAddresses, Land Registry CSV, DVF) are **download-and-index server-side / build-time**, not live browser fetches; some gov endpoints send CORS headers, most do not guarantee it — do not depend on it. |
| Keys | Every key below = **owner tap**: owner creates account / approves application / pastes key into MTI6 TEST LIVE box himself. Muse prepares the exact screen + non-personal fields. One by one, no sign-ups as him. |
| Scraping | `OFF_UNTIL_OWNER_RULING` for **all** portals. Column "Scraping?" = portal ToS position found in research; even where robots.txt is permissive (e.g. FINN search pages), MTI6 does not scrape until owner rules. Third-party "scraper APIs" (Listingrail, RealtyAPI, API.SH, Apify actors, etc.) are the same act by proxy — DISCOVERED, not SUPPORTED. |
| Price data | Distinguish **asking** (portal listing), **sold/transacted** (register), **estimate/AVM** (Zestimate/Redfin Estimate/RealEstimate/RentCast). Label every number with which kind + source + date fetched. Unknown = `NO_DATA`. |
| Address depth | Portals often hide exact house number until enquiry (UK/EU especially) and stays hide exact address until booking (Airbnb/Vrbo). Cadaster/address layers give the address; portal layer gives the offer. Never merge them into a fake exact match — show match confidence. |
| Quota governor | Free tiers are tiny (50/mo RentCast, 250/mo Listingrail-discovered, 1,000/day Bridge datasets). Cache server-side, step down to link-only at quota, never auto-upgrade/charge. 3+ providers per function so one quota death ≠ feature death. |

---

## 2. Master provider table (A–Z by provider)

Legend — **Access:** `OPEN` free bulk/no key · `FREE-KEY` self-serve free tier · `APPLY` application/approval · `PARTNER` broker/agent/affiliate contract only · `UPLOAD` agents push listings in, no read-out · `LINK` official deep link only today · `DEAD` public API shut down.
**Rank:** P = primary, F1/F2 = fallback 1/2 for its region/function.

| Provider | Countries | Listings / address depth | Access | Free tier / quota / no-card | Key owner-tap? | License / ToS | Scraping? | Price data | Rank | Exact next owner tap |
|---|---|---|---|---|---|---|---|---|---|---|
| Airbnb | Global (~220 countries/regions) | Stays; exact address hidden pre-booking, approx coords | PARTNER (Homes/Activities API for host software, NDA + security review; no public guest search API, no affiliate program found) | No fee published; no free tier | Yes — partner application (not self-serve) | API Terms: internal host-service use; bars building databases / pricing analysis | No — ToS prohibits | Nightly asking (link only today) | Stays F2 (link) | None now. Tap = approve LINK-only card; partner application only if owner later wants host tools |
| ATTOM (incl. Estated — acquired, no longer separate) | US | 160M+ properties: records, tax, sales, mortgage, foreclosure, permits, AVM (Premium) | APPLY / trial key | Free 30-day trial API key; Basic Property from **$500/mo**, Premium quote | Yes — trial signup | Licensed; endpoint/coverage varies by license; redistribution restricted | N/A (licensed API) | Sold history + AVM (Premium) | US records F1 (paid) | Tap 1: approve trial signup screen (no card check first); do NOT enter card without ruling |
| Bayut (+ Dubizzle) | UAE (+ Bayut PK/JO/LB/SA/EG variants; Dubizzle UAE/EG/OM/LB) | Sale/rent listings, agent/brokerage, coords approx | UPLOAD (agency XML feed in; Leads API on request to support@bayut.com; no public read API/docs) | None | Partner only | Portal ToS; leads to CRM only | No | Asking | UAE P (link), Dubizzle F1 (link) | None. LINK-only; leads API only if owner becomes agency |
| Booking.com | Global | Hotels + apartments/homes; address shown, price by dates/guests | PARTNER (Demand API v3.3 for Managed Affiliate Partners w/ signed contract; Connectivity API for property software) | No API fee published; affiliates earn commission | Yes — affiliate application + account manager enables portal | Must not store prices/availability as static content | No | Nightly asking by dates | Stays P (apply) | Tap: approve Booking affiliate application prep; personal/terms/Register = owner tap |
| Bridge Interactive (Zillow Group) | US (+ Canada MLS partners) | MLS listings (RESO), Zestimates ~100M, Public Records ~148M / 3,200 counties | APPLY / invite-only; MLS listings at each MLS's discretion, MLS-affiliated brokers/vendors | Bridge charges no added fee for MLS data (MLSs may charge); datasets capped ~1,000 calls/day/dataset; decision 10+ business days | Yes — application form | Zillow Data Terms; no local storage of dataset content (display-focused) | No | Asking (MLS) + Zestimate + sold/public records | US listings F1 if approved | Tap: approve Bridge application (describe MTI6 use case); expect MLS-affiliation blocker — record outcome honestly |
| CoreLogic → **Cotality** (rebranded Mar 2025) + Trestle | US (+ AU/UK/NZ/IN data arms) | Institutional records, valuation (112M), hazard/climate, Trestle MLS distribution (105 MLSs, 1,250 tech providers) | PARTNER / sales quote only | No self-serve free tier | Sales contract | Enterprise license | N/A | AVM + records + MLS asking via Trestle (gated) | US records F2 (enterprise) | None now (paid/enterprise). Revisit only with revenue/ruling |
| Crexi | US | Commercial sale/lease/auction: price, cap rate, NOI, SF, broker | LINK (no public read API found; third-party scraper APIs DISCOVERED only) | — | — | Portal ToS | No | Asking commercial | US commercial F1 (link) | None. LINK-only |
| Daft.ie | Ireland | Sale/rent/share/new homes/commercial | APPLY (API v3 exists; keys via Daft account manager for estate-agent accounts, no public signup) | No published free tier | Yes — application via account manager | Agent-account terms | No | Asking | IE P (link; apply later) | Tap later: approve enquiry to Daft for API access; LINK today |
| Domain (CoStar-owned since 27 Aug 2025) | Australia | Listings, properties/locations, price estimation, rental AVM, schools, address suggestions (13 API packages) | **FREE-KEY self-serve** (developer.domain.com.au, GitHub/Google/email, create project → OAuth keys; sandbox + production) | Self-serve signup; published limits: token 3,000/hr, API 1,000–3,000/min by plan; **no published price** — verify free quota on signup screen before any card | **Yes — best first tap in AU** | API Terms clause 7.6 incl. (g) derivative-works prohibition — read before building derived datasets | No (use API) | Asking + estimates + sold (via packages) | **AU P (API)** | **Tap: create Domain developer account + project, paste keys into MTI6, TEST LIVE** |
| Dubizzle | See Bayut | Classifieds incl. property | UPLOAD/LINK | — | — | ToS | No | Asking | UAE F1 link | None |
| Estated | — | Folded into ATTOM; estated.com redirects to ATTOM sales | DEAD as separate vendor | — | — | — | — | — | Do not queue separately | None — use ATTOM row |
| FINN.no (FINN Eiendom, Vend/Schibsted) | Norway (+ abroad listings) | Homes, holiday homes, plots, commercial; coords/price/area on search | PARTNER: read API only for **your own ads** (paid key via FINN salesperson, Atom/XML); real-estate JSON import API for brokers (old XML import closed 1 Sep 2026); no public read of others' ads | No demo/free key | Advertiser-ordered paid key | Advertiser owns ad data; third parties cannot get access | No (MTI6 rule; robots permissive ≠ permission) | Asking | NO P (link) | None. LINK-only |
| Funda | Netherlands | Sale/rent/new-build; NL's dominant portal | UPLOAD only (agents/software upload own listings; no read API, no developer portal) | — | Broker only | ToS | No | Asking | NL P (link) | None. LINK + Kadaster/BAG open data for address spine |
| Hemnet | Sweden | Sale listings (rent minimal); asking price, rooms, size, broker | UPLOAD only (BostadsAPI for broker systems publishing; login, no self-serve) | — | Broker only | ToS | No | Asking (+ sold via Hemnet pages, link) | SE P (link) | None. LINK-only |
| Idealista | Spain, Italy, Portugal | Sale/rent homes/offices/premises/garages/rooms; centre+distance or locationId, ≤50/page | APPLY (Search API; form at developers.idealista.com/access-request, OAuth client credentials if granted; no docs/price/quota published) + idealista/data comparables/metrics APIs (contact form) | No free tier, no published price | **Yes — application form** | Case-by-case grant | No (403 on plain fetch observed Dec 2026) | Asking + price reports | ES/IT/PT P (apply) | **Tap: approve Idealista access-request form** (name/email/project description owner-confirmed) |
| ImmoScout24 | Germany (+ AT/CH sister portals) | Sale/rent residential + commercial; Search & Expose API + Import/Export API, OAuth 1.0a signed requests, page ≤200 | PARTNER/contract (register → ImmoScout24 may accept/decline; project-specific key; Pay Use volume pricing) | No free tier published; fee for certain API uses | Yes — registration + contract | API Terms of Use (15 Aug 2022): non-exclusive license, use contract required | No | Asking + price atlas | DE P (apply/contract) | Tap later: approve registration enquiry; expect paid contract — no card without ruling |
| JamesEdition | Global luxury | Luxury sale listings; price (multi-currency), beds/baths/size, city/region/country, coords, office | UPLOAD (XML feed / CRM in, validator exists; subscription Elite/Elite Plus, prices unpublished; Basic plan restricted in some regions) | No free read tier | Agency subscription | ToS | No | Asking luxury | Global luxury P (link) | None. LINK-only |
| Kyero | Spain, Portugal, France, Italy (intl buyers) | Overseas-buyer listings via agency XML feed (spec v3.9.1, 20 Jan 2026) | UPLOAD (absolute XML feed per advertiser account, validated manually; free listings ended 31 Dec 2025, paid Prime plans) | No free read tier | Agency account | Advertiser terms | No | Asking | ES/PT/FR/IT intl F1 (link) | None. LINK-only |
| Land And Farm | US | Land/farm/ranch (same Land.com network listings) | LINK (no public API found) | — | — | ToS | No | Asking, $/acre | US land F2 (link) | None |
| Land.com (Lands of America) | US | Land/farm/ranch/hunting/acreage; price, $/acre, acres, address/county/ZIP | LINK | — | — | ToS (CoStar network) | No | Asking, $/acre | US land F1 (link) | None |
| LandWatch | US | Land/farm/ranch/rural homes; price, acres, $/acre, coords, broker; sold/off-market filters on site | LINK (no official API; scraper APIs DISCOVERED) | — | — | ToS | No | Asking + sold comps (site) | **US land P (link)** | None. LINK-only until scraping ruling |
| LoopNet (CoStar) | US (+ intl commercial) | Commercial sale/lease: type/class/SF/lot/zoning/APN, price, $/SF, cap rate, NOI, spaces/rents, broker | LINK (no public read API; CoStar data = enterprise license) | — | Enterprise | ToS / CoStar license | No | Asking commercial | **US commercial P (link)** | None. LINK-only |
| Mansion Global (WSJ/Dow Jones) | Global luxury (US-heavy) | Luxury listings via agency/CRM feeds | UPLOAD/LINK (no public read API found) | — | Agency/partner | ToS | No | Asking luxury | Global luxury F1 (link) | None |
| MLS / RESO Web API (via Bridge, Trestle, MLS Grid, Spark, Paragon…) | US + Canada (per-MLS) | Authoritative active/pending/sold listings; RESO Data Dictionary 2.0 (1,700+ fields), OData v4 JSON, OAuth; RETS deprecated | PARTNER: MLS grants to participating broker + authorised vendor; IDX (public display) vs VOW (registered clients) vs back-office licenses; aggregator licensing ~$3k–15k/yr/MLS + certification $1k–10k/yr (third-party estimate, verify per MLS) | No free tier (some MLSs: e.g. 5 free feeds/brokerage then $150/mo/feed; others $500 setup + $100/mo — examples only) | Broker sponsorship + signed license per MLS | IDX display-only, no modifying others' listings, refresh ≥ every 12h, attribution, seller can disable AVM | No | Asking + sold (license-dependent) | US listings authoritative P **if** broker partner exists; else NOT_CONNECTED | Tap only if owner recruits/partners a broker; otherwise record NOT_CONNECTED honestly |
| OnTheMarket | UK | Sale/rent; agent listings | UPLOAD (API credentials from agent's OTM account for syndication; no public read API found) | — | Agent only | ToS | No | Asking | UK F2 (link) | None |
| OpenAddresses | Global (patchy by source) | 500M+ addresses claimed by aggregators; address + building/parcel/centerline sources, GeoJSON lines, per-country/region downloads | **OPEN bulk** (batch.openaddresses.io) | Free, no key, no card | No | Each source keeps own license (mostly attribution); source definitions CC0; data not relicensed — keep per-source credit | N/A (open download) | None (addresses only) | **Address spine F1** | None — Muse wires download/index; owner tap = none |
| Overture Maps (addresses + buildings + places) | Global | Oct 2026 release: ~475M addresses, ~2.53B buildings, places/POIs; monthly GeoParquet on S3/Azure, DuckDB/CLI query | **OPEN bulk** | Free, no key, no card; releases kept ≤60 days in public buckets — mirror what MTI6 uses | No | Buildings/base/divisions/transport ODbL (attribution + share-alike); places CDLA-Permissive 2.0 / Apache / CC0 by source; addresses per-source (CC0–CC BY) — carry `sources[].license` | N/A | None | **Address/building spine P** | None — Muse wires; show attribution |
| PropertyGuru (+ iProperty MY, DDproperty TH, CommercialGuru SG) | Singapore, Malaysia, Thailand, Vietnam, Indonesia | Sale/rent condos/HDB/landed/commercial; price, psf, district, MRT, agent licence | PARTNER commercial agreement only; no public listings API; agents publish via own tools | None | Commercial contact | ToS | No | Asking | SG/MY P (link) + SG open transaction data (below) | None. LINK; wire SG HDB/URA open APIs (free key for URA = owner tap) |
| REA Group / realestate.com.au (+ PropTrack) | Australia | AU's largest portal; residential/rent/rural/land/commercial | UPLOAD: Partner Platform OAuth APIs scoped to **your own agency's** listings (Listing Upload via REAXML, Listing Export 200/page, Leads, Campaign…; 300–400 req/min published; free for customers). **No market-wide read API at any price** — entitlement is per-agency grant. PropTrack = commercial data arm (AVM/analytics, account-manager access) | Partner platform free to entitled agencies; PropTrack quote | Agency grant required | Partner terms | No | Asking (own listings only via API) | AU F1 (link; PropTrack paid later) | None unless owner is/partners an agency |
| Redfin | US (+ parts of Canada) | Sale/rent/sold, Redfin Estimate + history, tax/public records on site; CSV export of search results on site | LINK (no official public API; "stingray" internal JSON is unofficial — using it = scraping-class, OFF) | — | — | ToS | No | Asking + sold + estimate (site) | US F2 (link) | None |
| Realtor.com (Move/News Corp) | US | MLS-sourced sale/rent/sold, RealEstimate, agents/schools | PARTNER only, no public API | — | Partner | ToS; MLS display rules | No | Asking + sold + estimate (site) | US F1 (link) | None |
| Regrid | US + major Canadian provinces | 160M+ parcel records + boundaries/polygons, zoning, vector tiles | FREE-KEY trial → self-serve plans | **30-day free API sandbox, no card** (7 counties, 2,000 parcel records); then plans (2,000 records + 200k tiles incl.; overage $0.10 Standard / $0.15 Premium per record; >10k records/mo = enterprise; entry price not consistently published — verify on signup) | **Yes — sandbox signup** | API/Tiles ToS | N/A | Assessor value/tax where licensed; no AVM/liens | **US parcel P (trial)** | **Tap: Regrid sandbox signup (no card), paste key, TEST LIVE** |
| RentCast *(added: best US free tier found)* | US | 150M+ property records, value + rent estimates + comps, active sale/rental listings, market trends; ≤500 records/response | **FREE-KEY self-serve** | **50 free requests/mo**, then $74/1,000, $199/5,000, $449/25,000 | **Yes — signup** | Terms reported to allow storing/redistributing (verify at signup) | N/A | Estimate + rent estimate + asking listings | **US records/listings P (free tier)** | **Tap 1st in US: RentCast free signup, paste key, TEST LIVE** |
| Rightmove | UK (+ overseas section) | Sale/rent/commercial/overseas; asking price + qualifier, beds/baths/type/tenure/coords/agent | UPLOAD only: Automated Datafeed + Real Time Data Feed (spec v1.4.1, Nov 2023) for approved agents/developers to send/update/remove **their** listings; data/valuation products sold to lenders/surveyors. **No read API** | — | Agent/branch + certificate | ToS; database rights | No | Asking (+ sold via Land Registry join) | UK P (link) | None. LINK + Price Paid open data |
| SeLoger (+ Belles Demeures, Logic-immo, Lux Residence) | France | Sale/rent, luxury, commercial (Bureaux & Commerces) | PARTNER/UPLOAD: agency CRM gateway (e.g. Apimo direct API connection, My SeLoger Pro sign-in); no public developer API found (checked Nov 2026) | — | Agency Pro account | ToS | No | Asking | FR P (link) + DVF open sold data | None. LINK + DVF |
| Trulia (Zillow Group) | US | Sale/rent/sold, estimates, neighbourhood reviews/schools/crime context | LINK, no API (Zillow Group routes via Bridge) | — | — | ToS | No | Asking + estimate (site) | US F2 (link) | None |
| Vrbo (Expedia Group) | Global vacation rentals | Whole-home stays; exact address post-booking | PARTNER: Expedia Group Rapid API for approved travel partners after launch review; Vrbo tools for property managers | No free tier; affiliate commission via Expedia partner program | Yes — partner application | Partner terms | No | Nightly asking | Stays F1 (apply/link) | Tap: approve Expedia partner/affiliate application prep |
| Zillow (+ StreetEasy NYC, HotPads) | US | Sale/rent/sold, Zestimate, tax/price history; ~135M+ properties claimed by third parties | **DEAD public API**: ZWSID Web Services retired **30 Sep 2021**, old keys dead, endpoint 410 Gone (checked Dec 2026). Now Bridge (above) + free Zillow Research CSVs (ZHVI/ZORI/inventory/forecasts, attribution) | Research CSVs free/no key; Bridge apply | Bridge application | ToS; Research attribution required | No (Incapsula bot protection noted) | Asking + Zestimate + sold (site/Bridge) | US P (link) + Research CSVs wired | None for link/CSV; Bridge tap above |
| Zoopla (+ PrimeLocation, Houseful) | UK | Sale/rent, area stats, sold prices on site | **DEAD public API**: former listings API shut down, keys deactivated, developer page says "no longer publicly available"; remaining APIs = member-agent Leads/Premium Listings via Member Services (GPG-issued credentials) | None | Member agent only | ToS explicitly prohibits scraping; UK database right | **No — explicitly prohibited** | Asking + sold (site) | UK F1 (link) | None |

### Discovered third-party aggregators/scraper APIs — DISCOVERED ONLY, do not wire without owner scraping ruling

| Vendor | Coverage claimed | Free tier claimed | Why flagged |
|---|---|---|---|
| Listingrail | 22 portals / 13 countries (US, UK, ES/IT/PT, DE, NL, FR-adjacent, IE, SE, PL, UAE…) one JSON schema | 250 listings/mo, email, no card; paid $49–499/mo | Reads portals with no read API; not official, not MLS, no records/valuation/sold. Using it = outsourced scraping |
| RealtyAPI | 31 sites incl. LoopNet, Bayut/Dubizzle, Domain/REA, Airbnb/Vrbo | 250 free calls claimed | Same |
| API.SH | 88 portals claimed incl. SeLoger/Funda/PropertyGuru/LandWatch | 1,000 free credits/mo, no card; then $1/1,000 calls | Same |
| Apify actors / RapidAPI wrappers / Scavio / ScraperCompany etc. | Per-portal actors | Various small free credits | Same; plus per-actor quality/legal variance |
| StayingAPI / maviapi (stays) | Airbnb/Booking/Vrbo/Google Hotels price read | 300 free credits, no card (StayingAPI) | Unofficial price reading; cannot book |

If owner later rules scraping ON (public pages only, never past login/paywall/captcha), re-rank these as F-tier with quota governor + ToS risk note per portal. Until then: `NOT_CONNECTED`.


---

## 3. National cadasters / transaction registers (open spine — wire first, mostly no key)

| Country | Source | What | Access / license | Price? | Next tap |
|---|---|---|---|---|---|
| United Kingdom (England & Wales) | HM Land Registry **Price Paid Data** | Every registered sale since 1 Jan 1995: price, date, postcode, type, tenure, address fields; ~31M rows, monthly updates, full CSV ~5.3GB + monthly file; linked-data/SPARQL + report builder | **OPEN**, OGL v3.0, attribution "Contains HM Land Registry data © Crown copyright and database right 2021"; Royal Mail PAF address-data caveat (personal/non-commercial or price-display use; other uses need Royal Mail permission). No API on download service (bulk/linked data) | **Sold price — best in Europe** | None |
| Scotland / Northern Ireland | Registers of Scotland / Land & Property Services NI (+ UK HPI) | Sold prices / index | Open/OGL variants; verify per dataset | Sold/index | None |
| France | **DVF** (Demandes de Valeurs Foncières, DGFiP) + DVF+ (CEREMA georeferenced) + Cadastre (IGN/DGFiP parcels) + BAN address base | Notarised transactions since 2014: price, surface (→ €/m²), parcel reference, address; commune/parcel query via Etalab API, no key; bulk on data.gouv.fr | **OPEN**, Licence Ouverte 2.0 | **Sold price + parcel** | None |
| Netherlands | Kadaster **BRK** Kadastrale Kaart + **BAG** buildings/addresses via PDOK | Parcels, buildings, addresses; SPARQL/linked data (KKG) | **OPEN**, BRK CC BY 4.0 ("CC-BY Kadaster NL"), BAG CC0 | No price (geometry/address) | None |
| Spain | Dirección General del Catastro INSPIRE (CP/AD/BU ATOM downloads) + Navarra/Basque foral cadastres | Parcels/addresses/buildings, ~95% of DGC territory (excl. Basque/Navarre separate) | **OPEN** download under Catastro licence terms | No price (cadastral value ≠ market) | None |
| Italy | Agenzia delle Entrate Catasto (INSPIRE parcels) | Parcels nationwide (Trentino/South Tyrol provincial) | **OPEN**, CC BY 4.0 | No | None |
| Austria / Belgium / Finland / Ireland / Estonia / Czechia / Germany (states) | BEV / FPS Finance / NLS / Tailte Éireann / Maa- ja Ruumiamet / ČÚZK / state ALKIS | INSPIRE cadastral parcels (EU High Value Datasets) | Mostly **OPEN** CC BY 4.0, no key; Germany: every state except Bavaria in open compilations — verify per Land | No (geometry) | None |
| Singapore | HDB resale prices (data.gov.sg) + URA Data Service API (private residential transactions + rentals) | Official transacted prices | HDB **OPEN API free**; URA free after registration → access key | **Sold/rent transacted** | Tap: URA registration for key |
| Australia | State land titles / Valuers-General + Geoscape (via PropTrack/Domain enrichment) | Titles, sales | Mostly paid/licensed; no single free national feed found | Sold (licensed) | None now |
| United States | County assessor/recorder (3,000+ counties, patchy open) → aggregated by RentCast/ATTOM/Regrid/Cotality | Parcel, tax, deed/sale, owner (handle PII carefully — display rules per source) | County open where published; aggregators licensed | Sold/tax/AVM | RentCast/Regrid taps above |
| Canada | CREA DDF® (REALTOR.ca feed) + provincial assessment (e.g. BC Assessment) | Listings feed for members; assessment values | DDF member-gated; assessment varies | Asking/assessed | Partner only |
| Everywhere else | Overture + OpenAddresses + OSM (see §2) + INSPIRE geoportal (EU) | Addresses/buildings/parcels where sourced | Open, per-source license | No | None; gaps = `NO_DATA` |

**Rule:** cadaster geometry ≠ ownership ≠ value. Never display owner names from parcel data unless source license + owner ruling allow it; default = parcel/address/price-history only.

---

## 4. Ranked primary / fallback per region & function (3+ each)

| Region / function | Primary | Fallback 1 | Fallback 2 | Honest gap label |
|---|---|---|---|---|
| **Global address spine** | Overture Addresses+Buildings (open bulk) | OpenAddresses (open bulk) | OSM/Nominatim-style geocode + national address base (BAN FR, BAG NL…) | Country with no source → `NO_DATA` address layer, map still renders |
| **US homes sale/rent** | RentCast free API (records+listings+estimates) + Zillow/Realtor/Redfin/Trulia links | Bridge application (Zestimate/public records/MLS if approved) | MLS/RESO via broker partner; ATTOM trial→paid | No MLS license → listings `NOT_CONNECTED` (link-only), never fake feed |
| **US parcel/land** | Regrid sandbox→plans (boundaries/zoning) | LandWatch link (asking $/acre) | Land.com + Land And Farm links; county open GIS | Parcel unknown → `NO_DATA` |
| **US commercial** | LoopNet link | Crexi link | CoStar enterprise (paid, later) | `NOT_CONNECTED` API |
| **UK** | Rightmove link + Land Registry Price Paid (sold) | Zoopla link | OnTheMarket link + EPC/postcodes.io enrichment (EPC free key) | Asking feed `NOT_CONNECTED` |
| **Ireland** | Daft.ie link (apply later) | MyHome.ie link *(discovered, verify)* | Tailte Éireann parcels (open) + Property Price Register (sold, open — verify endpoint) | — |
| **France** | SeLoger link + DVF sold (open) | Leboncoin/Bien'ici links *(discovered)* | Cadastre + BAN (open) | Asking feed `NOT_CONNECTED` |
| **Spain/Italy/Portugal** | Idealista apply + links | Kyero link (intl) | Catastro/Catasto open parcels; Fotocasa/Immobiliare/Imovirtual links *(discovered)* | Until Idealista grants: link-only |
| **Germany** | ImmoScout24 contract enquiry + link | Immowelt/Kleinanzeigen links *(discovered)* | State ALKIS parcels (open, ex-Bavaria) | Paid contract = owner ruling |
| **Netherlands** | Funda link | Pararius link *(discovered)* | Kadaster BRK/BAG open | Asking feed `NOT_CONNECTED` |
| **Sweden / Norway** | Hemnet link / FINN link | Booli (SE) / Eiendom links *(discovered)* | National mapping/parcel open data | Asking feed `NOT_CONNECTED` |
| **Australia** | **Domain API (self-serve)** | realestate.com.au link | PropTrack (paid) / state titles | REA market feed does not exist — say so |
| **Singapore/Malaysia/Thailand** | PropertyGuru link + SG HDB/URA open prices | iProperty/DDproperty links | OneMap SG address *(verify)* | MY/TH transacted = `NO_DATA` |
| **UAE/Gulf** | Bayut link | Dubizzle link | Property Finder link (apply route exists per aggregators — verify) | Asking feed `NOT_CONNECTED` |
| **Global luxury** | JamesEdition link | Mansion Global link | Kyero / Rightmove Overseas links | `NOT_CONNECTED` API |
| **Stays global** | Booking.com affiliate/Demand apply + link | Vrbo/Expedia partner apply + link | Airbnb link only | Prices without dates/guests = `NO_DATA`; never store static OTA prices |

*(Discovered)* = named in aggregator/portal lists during research, not individually verified this pass — verify before wiring, label DISCOVERED in UI until then.

---

## 5. A–Z country → provider mapping

Completeness rule: every country row exists in MTI6 even if all cells are `NOT_CONNECTED`/`NO_DATA` + official link. Below = countries with a named provider this pass; **all other UN countries default to: Overture/OpenAddresses/OSM address spine + Booking/Vrbo/Airbnb stays links + JamesEdition luxury link + local portal `NO_DATA` until researched** — that default row must be generated A–Z in code (Afghanistan → Zimbabwe), not hand-typed, so none is silently missing.

| Country | Homes portal(s) | Land/commercial | Stays | Address/parcel/sold spine | Status |
|---|---|---|---|---|---|
| Australia | Domain (API), realestate.com.au (link) | CommercialRealEstate.com.au *(disc.)*, Domain Commercial | Booking/Vrbo/Airbnb links | State titles (licensed), Geoscape | API-ready (Domain tap) |
| Austria | ImmoScout24.at / willhaben *(disc.)* | — | OTA links | BEV cadastre CC BY | Link + open parcel |
| Belgium | Immoweb *(disc.)* | — | OTA links | FPS Finance cadastre | Link |
| Canada | REALTOR.ca/CREA DDF (member), Redfin (partial) | LoopNet CA | OTA links | Provincial assessment | Partner-gated |
| Czechia | Sreality *(disc.)* | — | OTA links | ČÚZK parcels | Link + open parcel |
| Estonia | KV.ee *(disc.)* | — | OTA links | Maa- ja Ruumiamet | Link + open parcel |
| Finland | Etuovi/Oikotie *(disc.)* | — | OTA links | NLS parcels | Link + open parcel |
| France | SeLoger, Leboncoin, Bien'ici | SeLoger Bureaux & Commerces | OTA links | **DVF sold + Cadastre + BAN (open)** | Link + open sold |
| Germany | ImmoScout24, Immowelt, Kleinanzeigen | ImmoScout24 Gewerbe | OTA links | ALKIS state parcels | Contract enquiry |
| Indonesia | PropertyGuru/Rumah123 *(disc.)* | — | OTA links | Overture/OSM | Link |
| Ireland | Daft.ie, MyHome.ie *(disc.)* | Daft commercial | OTA links | Tailte Éireann parcels, PPR sold *(verify)* | Link/apply |
| Italy | Idealista.it, Immobiliare.it | Idealista premises | OTA links | Catasto CC BY | Apply (Idealista) |
| Malaysia | PropertyGuru/iProperty | CommercialGuru-style *(disc.)* | OTA links | Overture/OSM | Link |
| Netherlands | Funda, Pararius *(disc.)* | Funda in Business *(disc.)* | OTA links | **Kadaster BRK/BAG open** | Link + open spine |
| Norway | FINN Eiendom | FINN commercial/plots | OTA links | Kartverket *(verify open parcel)* | Link |
| Poland | Otodom *(disc.)* | — | OTA links | Geoportal parcels *(verify)* | Link |
| Portugal | Idealista.pt, Imovirtual *(disc.)* | — | OTA links | DGT cadastre *(verify)* | Apply (Idealista) |
| Singapore | PropertyGuru, CommercialGuru | CommercialGuru | OTA links | **HDB + URA open prices** | Link + open sold |
| Spain | Idealista, Fotocasa, Kyero (intl) | Idealista premises | OTA links | **Catastro open parcels** | Apply (Idealista) |
| Sweden | Hemnet, Booli *(disc.)* | Objektvision *(disc.)* | OTA links | Lantmäteriet *(verify)* | Link |
| Thailand | DDproperty (PropertyGuru) | — | OTA links | Overture/OSM | Link |
| United Arab Emirates | Bayut, Dubizzle, Property Finder | Bayut commercial | OTA links | Dubai Land Dept open data *(verify)* | Link |
| United Kingdom | Rightmove, Zoopla, OnTheMarket | Rightmove Commercial *(disc.)* | OTA links | **Land Registry Price Paid OGL** | Link + open sold |
| United States | Zillow, Realtor.com, Redfin, Trulia, StreetEasy (NYC) | LandWatch/Land.com/Land And Farm; LoopNet/Crexi | Booking/Vrbo/Airbnb | RentCast/Regrid/ATTOM + county open | Free-key ready |
| Vietnam | PropertyGuru/Batdongsan *(disc.)* | — | OTA links | Overture/OSM | Link |
| All other countries A–Z | Local portal `NO_DATA` + JamesEdition/Kyero/Rightmove Overseas links where covered | `NO_DATA` | Booking/Vrbo/Airbnb links | Overture/OpenAddresses/OSM; cadaster `NO_DATA` until verified | `NOT_CONNECTED` — honest gap, queued for research |

---

## 6. Exact next owner-tap queue (one by one, free/no-card first)

| # | Tap | Cost/card | Unlocks | Blocker risk |
|---|---|---|---|---|
| 1 | **RentCast** free signup → paste key → TEST LIVE | Free 50/mo, no card expected (verify screen) | US records, value/rent estimates, listings | Low |
| 2 | **Domain** developer account + project → paste OAuth keys → TEST LIVE | Self-serve; verify free quota, stop if card asked | AU listings/estimates API | Low–med (terms 7.6) |
| 3 | **Regrid** sandbox signup → paste key → TEST LIVE | 30-day free, no card | US parcel boundaries/zoning tiles | Low (trial expiry → step down) |
| 4 | **Idealista** access-request form | No price published | ES/IT/PT search API if granted | Med (case-by-case) |
| 5 | **Bridge Interactive** application | No Bridge fee; MLS may charge | Zestimate/public records; MLS if affiliated | High (invite/MLS affiliation) |
| 6 | **Booking.com** affiliate application | Commission model, no API fee published | Stays Demand API if managed-affiliate approved | Med (contract/account manager) |
| 7 | **URA Singapore** registration → key | Free | SG private transaction/rental API | Low |
| 8 | **ATTOM** 30-day trial (only if 1–3 prove need) | Trial free; then $500/mo — **paid = separate ruling** | Deep US records | Med (sales funnel) |
| 9 | Expedia/Vrbo partner application | Commission | Vrbo/Expedia stays API | Med |
| 10 | ImmoScout24 / Daft.ie enquiries | Likely paid/agent | DE / IE listings | High |

**No tap needed (Muse wires now):** Overture, OpenAddresses, UK Price Paid, France DVF/Cadastre/BAN, NL Kadaster/BAG, ES Catastro, IT Catasto, SG HDB, Zillow Research CSVs, all official deep links.
**Owner ruling needed before any wiring:** scraping (incl. third-party scraper APIs), any paid tier/card, MLS broker partnership, displaying owner names from parcel records.

---

## 7. Build notes for MTI6 GPS (so gaps stay honest)

- Pin states: `LIVE` (fetched this session, source+timestamp) · `LINK` (official portal link, price `NO_DATA` until owner opens) · `NOT_CONNECTED` (provider exists, not wired/approved) · `NO_DATA` (no source for this place/field). Never render $0 / 0 listings for unknown.
- Every price chip: kind (asking/sold/estimate/nightly) + currency + source + fetched date. Sold (register) outranks estimate; asking never presented as value.
- Address spine first: geocode → Overture/OpenAddresses address + building footprint → parcel (Regrid/cadaster) → offers (API or link) attached with match confidence. Yellow-Pages completeness = address layer A–Z; offers layer will always be partial — say so in UI.
- Server proxy + cache + quota governor for all keyed APIs; keys never in frontend. Open bulk indexed server-side/build-time with attribution carried per record.
- A–Z lists generated from data (countries, portals, providers) with counts per category shown separately — never one summed fake total.

---

## 8. Sources (accessed 2026-12-25; check dates in-line where source states them)

- Zillow/Bridge: https://hyperresearch.ai/guides/zillow-api (read 6 Dec 2026; ZWSID retired 30 Sep 2021, endpoint 410, Bridge 1,000/day, 10+ business days) · https://housingfeed.com/guides/does-zillow-have-an-api (updated 2026-11-05) · https://www.propertyreach.com/blog/zillow-api/
- US portals no public API: https://scraperfinder.com/verticals/real-estate/ (data checked 2026-12-22) · https://dev.to/agenthustler/how-to-scrape-real-estate-data-in-2026-zillow-redfin-realtorcom-and-trulia-3agl (updated 2026-04-19)
- MLS/RESO: https://zillodata.com/blog/mls-api/ (Dec 2026) · https://www.raithub.com/blog/mls-idx-integration-guide · https://peregrine-it.com/blog/how-to-get-mls-data-access (IDX policy checked 21 Dec 2026)
- UK: https://media.rightmove.co.uk/ps/pdf/guides/adf/Rightmove_Real_Time_Datafeed_Specification.pdf (v1.4.1, Nov 2023) · https://scavio.dev/blog/best-rightmove-property-listings-apis-2026 (checked 29 Nov 2026) · https://listingrail.com/sources/zoopla/ (checked 2026-10-27) · https://www.gov.uk/government/statistical-data-sets/price-paid-data-single-file (updated 2026-11-27) · https://use-land-property-data.service.gov.uk/?back=true
- Europe portals: https://listingrail.com/europe/ + https://listingrail.com/sources/ (official-API status checked 2026-10-15 / 2026-11-14: Funda/Hemnet upload-only, Daft by application, Zoopla shut down) · https://listingrail.com/sources/idealista/ (checked 2026-10-15) · https://api.immobilienscout24.de/terms-of-use/en/ (terms 15 Aug 2022) · https://wield.run/apis/seloger (checked 2026-11-11) · https://rocksoft.pl/blog/finn-api-for-builders/ (FINN own-ads only; XML import closed 1 Sep 2026) · https://help.kyero.com/estate-agents/xml-import-specification (v3.9.1, 20 Jan 2026) · https://onoracapital.com/sell/free-property-portals (checked 22 Dec 2026; Kyero free ended 31 Dec 2025, JamesEdition subscription)
- France DVF: https://www.normi.fr/en/dvf-api-comparison (Etalab API no key; Licence Ouverte) · https://homestra.com/blog/historical-property-data-for-european-homes-platforms-registries-and-apis/
- Australia: https://www.13labs.au/guides/australian-property-data-apis-compared (Domain self-serve; REA push-only; CoStar acquired Domain 27 Aug 2025) · https://www.realtyapi.io/blog/realestate-com-au-api · https://www.realtyapi.io/blog/domain-com-au-api (13 packages, rate limits, terms 7.6)
- Asia/Gulf: https://proxyempire.io/scraping-api-for-propertyguru/ (no public API; HDB/URA free, read 28 Sep 2026) · https://glama.ai/mcp/connectors/dev.cotlet/immobiliare (Bayut no public API, checked 12 Oct 2026; Zoopla checked 11 Oct 2026)
- Commercial/land: https://www.fetchdata.me/a/landwatch-land-scraper/ (LandWatch/Land.com/LandAndFarm same network; updated 24 Dec 2026) — official-API absence = no official docs found this pass, labelled LINK.
- Stays: https://apiforagents.dev/guides/airbnb-booking-api (read 8 Dec 2026; Airbnb partner NDA, Booking Demand 3.3 managed affiliate) · https://maviapi.com/blog/hotel-price-apis (read 1 Dec 2026; Expedia Rapid/Vrbo approved partners)
- Records/parcel pricing: https://zeroraised.com/blog/best-real-estate-data-api-for-indie-developers (checked 25 Nov 2026: RentCast 50 free/$74+, ATTOM $500+/30-day trial, Estated part of ATTOM, Regrid sandbox) · https://korzy.co/compare/us-parcel-data-apis/ · https://bullestate.co/blog/best-mcp-servers-for-real-estate/ (checked 2 Dec 2026; Cotality ex-CoreLogic) · https://homesage.ai/resources/blog/best-real-estate-data-providers-2026/ (read 27 Nov 2026)
- Open spine: https://www.overturemapsapi.com/docs/what-is-overture-maps (Oct 2026 release counts/licences) · https://github.com/openaddresses/openaddresses (per-source license, CC0 definitions) · https://makewithmaplibre.com/data/ (checked Sep 2026)
- Cadasters: https://boundara.app/sources/ (ES/NL/IT/AT/BE/FI licences) · https://www.catastro.hacienda.gob.es/webinspire/documentos/inspire-ATOM_en.pdf · https://gogis.io/guides/reference-data-by-country.html

*Unverified this pass (labelled DISCOVERED/verify in tables): individual local portals marked (disc.), Property Finder application route, Ireland PPR endpoint, Dubai Land Dept, Kartverket/Lantmäteriet parcel openness, exact Domain free quota, Regrid entry price. Do not present as VERIFIED until checked.*

---

# W2 — BUSINESSES / YELLOW PAGES + RESIDENTS DIRECTORY A-Z for MTI6 GPS
**Research date:** 25 Dec 2026 (browser.search verification, Dec 2026 sources) · **No repo edits. No scraping. No sign-ups/keys fetched.**
**Owner ask:** Yellow Pages literally, residents A-Z, every list A-Z complete as providers allow, gaps labelled.

## HARD BOUNDARY (applies to every provider below)
> **Public business/directory listings + aggregate demographics/addresses ONLY.**
> NO personal dossiers, no tracking people, no private phone/address harvesting of individuals.
> White-pages / people-search only where a provider lawfully offers *public business/listing* data — in practice **none below qualifies for individual residents**, so **simulated residents remain SIMULATED**, labelled as such, never presented as real people.
> Residents A-Z = (a) aggregate demographics by place (population, age/income bands, households) + (b) address/street/postcode directory A-Z (no occupant names) + (c) simulated residents for Free Roam, clearly SIMULATED.
> Company officers in registers (e.g. Companies House) are public-record business data — show company + registered address only in MTI6; do not build officer dossiers, home addresses, or cross-link persons.
> Scraping OFF_UNTIL_OWNER_RULING, never past logins/paywalls/captchas. Keys = owner-tap only. Free / no-card first. 3+ providers per function, quota governor steps down, never charges.

**Honest headline:** There is **no lawful free Yellow-Pages/white-pages API that gives complete A-Z residents**. Yellow Pages (Thryv) has **no public business-search API** and its Terms prohibit automated extraction without prior express consent. The complete-as-possible A-Z must be built from open POI datasets (Overture + Foursquare OS + OSM) for businesses, and aggregate stats + open address registers for residents. Gaps labelled NO_DATA / NOT_CONNECTED / SIMULATED — never invented, never $0-style fake completeness.

---

## 1. BUSINESS DIRECTORY PROVIDERS

| # | Provider | Coverage / depth | API / link (verified URL where returned) | Free quota / no-card? | Key owner-tap? | Licence / storage | Scraping? | CORS / browser-direct? | Phone / website? | Rank for MTI6 | Next tap |
|---|---|---|---|---|---|---|---|---|---|---|---|
| B1 | **Overture Maps Places** | Global; ~90.3M places Nov 2026 release (2026-11-18.0), Dec 2026 sources: Meta ~63.0M, BrightQuery ~17.0M, Foursquare ~10.3M, Microsoft ~5.8M, AllThePlaces ~2.1M + others. Name, category (basic_category/taxonomy since Sep 2026), address, phones, websites, emails, socials, brand, confidence 0–1, operating status. No OSM data in Places. Caveat: independent check found ~1/3 matchable places closed vs registers in 31 cities — verify status vs 2nd source. | Docs: https://docs.overturemaps.org/guides/places/ · GeoParquet s3://overturemaps-us-west-2/release/2026-12-16.0/theme=places/*/* (also Azure mirror). Monthly releases, public ≤60 days — keep own copy + record release. | **Free, no account, no card** (bulk download / DuckDB remote query) | No | CDLA-Permissive-2.0 (most) + Apache-2.0 (Foursquare) + CC0 (AllThePlaces); per-source notices; redistribution incl. commercial allowed. No PII places included by design. | N/A — open dataset, no scraping needed | No (bulk files; needs server-side tile/index or pre-cut city extracts; not browser-direct live) | Yes / Yes (where source has them; normalised phones/addresses Nov 2026) | **1 — PRIMARY A-Z base layer** | None. Build lane: cut Bronx/NYC + per-city extracts, sort A-Z, confidence filter (e.g. ≥0.7 hides junk), label release date |
| B2 | **Foursquare FSQ OS Places (open dataset)** | Global 100M+ POIs, 200+ countries, 1,100+ categories, 22 core attributes; name, lat/lng, address, postcode, phone, website, category, created/refreshed/closed dates. Monthly refresh; Dec 17 2026 release seen on HF. Positional error can be km-scale outside US (one register). | https://foursquare.com/resources/blog/data/evolving-fsq-open-source-places/ · Portal/Iceberg, Snowflake, HuggingFace (gated, share contact info). Public S3 ended Oct 2025 for new releases. | **Free** | Portal account/token = owner-tap if used; HF gated = owner-tap | **Apache-2.0**, attribution + NOTICE.txt; commercial OK | No | No (Parquet bulk) | Yes / Yes | **2 — cross-check / fill** (already inside Overture partly) | Owner-tap only if direct portal wanted; otherwise use via Overture, no tap |
| B3 | **OpenStreetMap — Overpass API** | Global, community-mapped; depth varies hugely by city (excellent EU/NYC, thin rural/Global South). amenity/shop/office/craft/leisure etc., addr:*, phone/contact:phone, website/contact:website, opening_hours where mapped. | https://overpass-api.de/api/interpreter (main instance); mirrors exist with own rules | Free, no key/card; fair-use ~10,000 queries + 1GB/day, ~1/100th for regular jobs; app serving users should self-host | No (custom User-Agent/Referer mandatory) | ODbL 1.0, © OpenStreetMap contributors; share-alike on derivative databases | No — API is the lawful route; do not stitch boxes to scrape world (use planet dump) | Yes technically (CORS-enabled public instances vary) but **do not hammer from every client** — cache/proxy, quota governor | Sometimes / Sometimes (tag-dependent, often missing) | **3 — live freshness layer** | None. Build: cached Overpass per viewport/category, A-Z sort client-side |
| B4 | **OSM Nominatim (public)** | Global geocode/reverse + name search; not a directory enumerator | https://nominatim.openstreetmap.org/search , /reverse | Free, no key; **1 req/s whole app**, no autocomplete, no bulk, cache, attribution; bulk scripts 4/min; reselling prohibited; primary-geocoding apps must self-host | No | ODbL | Forbidden: systematic grid/POI download, scraping details | Yes but policy-limited | Rarely | Support only (address lookup), **not A-Z listing** | None; prefer Geoapify/LocationIQ hosted Nominatim for scale |
| B5 | **Geoapify Places** (OSM-based) | Global OSM POIs by category, radius/bbox; name, address, contact where in OSM | Geoapify Places API (docs via geoapify.com; pricing verified Dec 2026) | **3,000 credits/day free, no card**, 5 req/s, commercial+production OK with "Powered by Geoapify" + OSM attribution; Places = 1 credit +1/extra 20 places; paid from $59/mo (10k/day) — **do not buy** | **Yes — free key owner-tap** | OSM/ODbL-derived; attribution; caching limits apply (check terms at build) | No | Yes (key in client = restrict by referrer; better proxy) | Sometimes (OSM tags) | **4 — best free hosted API** | Owner tap: free Geoapify account/key (no card), paste in MTI6, TEST LIVE |
| B6 | **HERE Discover/Search** | Global, strong EU/address; POIs with contacts/hours | HERE Location Services (Base Plan) | Free Base: Discover/Search/Autosuggest **5,000/mo**, Geocode/Reverse 30,000/mo; rates after: Discover ~€2.33/1k (Dec 13 2026 check). Card requirement for Base: UNVERIFIED in sources — confirm at sign-up screen, stop if card asked | Yes owner-tap | Proprietary; storage/display restrictions (≤24h stored copy noted in one comparison — verify terms) | No | Yes with key (restrict) | Yes / Yes commonly | 5 | Owner tap only if Geoapify+TomTom insufficient; check no-card first |
| B7 | **TomTom Places Search** | 200+ countries, automotive POI; Suggest/Details/Discover | https://docs.tomtom.com/pricing · https://www.tomtom.com/products/places-apis/ | **Free monthly per API, no credit card**: Suggest 10k, Details 5k, Discover 5k, Geocode/Reverse 20k each; then €1–18/1k by API (Nov 19 2026 capture). Free evaluation = limited daily/QPS | Yes owner-tap (free) | Proprietary; display/storage limits in terms | No | Yes with key | Yes / Yes commonly | **5 (tie) — generous no-card** | Owner tap: free TomTom developer key, no card |
| B8 | **Mapbox Search Box** | Global POI/address search (Mapbox data) | Mapbox Search Box API | Sessions: 500/mo free then $3/1k sessions (intro preview); requests variant: 50k/mo free then $1/1k (sources differ by billing unit — verify in console). Temporary geocode 100k/mo free **may not store**; Permanent $5/1k no free tier | Yes owner-tap; card for full tiers UNVERIFIED | Proprietary; temporary results must not be stored/cached; own-use | No | Yes (public token, URL-restrict) | Limited / limited vs Google | 7 — search UX, not A-Z store | Defer; only if Mapbox maps adopted |
| B9 | **Google Places API (New)** | Best global business depth/freshness; name, address, phone, website, rating, hours, reviews (Atmosphere) | Google Maps Platform Places API (New), field-mask billing | Per-SKU free/mo: IDs-only unlimited, Essentials 10k, Pro 5k (Text/Nearby Search Pro), Enterprise **1k** (phone/website/rating tier; Text Enterprise $35/1k after, Details Enterprise $20/1k after). **Billing account/card required** (demo key excepted, daily limits) — conflicts free/no-card rule | Yes + billing = **reserved/owner decision** | Proprietary; caching: lat/lng ≤30 days, Place IDs storable; no bulk download; attribution | **Prohibited** | Yes with restricted key, but quota/billing risk | Yes (Enterprise) / Yes (Enterprise) | Quality 1, **policy last** — only with hard quota cap + owner billing ruling | **Do not tap** until owner rules on card/billing + quota governor cap set below free tier |
| B10 | **Yelp Places API (ex-Fusion)** | Millions of businesses where Yelp operates (strong US/CA/EU metros); search ≤50/call, ≤240/query | https://docs.developer.yelp.com/docs/places-faq · https://business.yelp.com/data/resources/pricing/ | **No free plan.** 30-day trial 5,000 calls, evaluation only, business email; then Base $229/mo, Enhanced $299, Premium $643 (+overage/1k); 30k calls/mo incl., 5k/day cap | Yes + paid | Proprietary; branding/display + storage limits; Base: no website/photos/reviews; Enhanced adds website/3 photos/3 excerpts | No | Server-side key (no browser-direct secret) | Yes (Base) / **No on Base**, Yes Enhanced+ | Reject for free route | None — label NOT_CONNECTED (paid) |
| B11 | **Yellow Pages / YP.com / Thryv** | US business directory (DexKnows/Superpages siblings); name/address/phone/categories/hours/ratings on site | **No public business-search API** (none since early 2010s per Dec 2026 sources). Thryv = paid listings-management/marketing SaaS for businesses to syndicate *their own* listing, not a data feed. Terms eff. Jul 1 2026: https://www.thryv.com/pdfs/tc/Thryv-Terms-and-Conditions-July-2026.pdf | No free API; consumer site free to browse manually | N/A | Terms: bots/scrapers/crawlers/data-mining prohibited without Thryv prior express consent; limited individual non-commercial use | **PROHIBITED without consent — scraping OFF anyway** | N/A | On site yes / sometimes | **Link-out only** | Owner option: (a) official link-out button "Open Yellow Pages" per city/category (no embedding/scraping), (b) ask Thryv licensing/consent — sales route, likely paid. Do NOT scrape |
| B12 | **Tripadvisor Terra** (Content API retired 31 Aug 2026) | Hotels/restaurants/attractions global; rating, limited recent reviews, photos | Terra Discover self-serve | **1,000 free billable entities once per account**, then $0.015→$0.009/entity; 10 req/s, 10k/day Discover. Card for overages UNVERIFIED — assume pay-as-you-go risk | Yes owner-tap | Proprietary; almost no caching (location IDs only on Terra); attribution/display rules | No | Server-side | Sometimes / sometimes | Niche (hospitality reviews) | Defer; only with daily budget cap + owner ruling |
| B13 | **Trustpilot API** | Company reviews by domain/business unit | Trustpilot Business Units API | **No free tier**: API is sales-quoted add-on on ~$319/mo plan (Dec 2026 comparison); up to 100k review records with access | Paid contract | Proprietary | No | Server-side OAuth | N/A (reviews) | Reject free route | None — NOT_CONNECTED (paid) |
| B14 | **Companies House (UK)** | UK registered companies: legal name, number, status, registered address, SIC, officers (public record), filings/charges/insolvency. No phone/website/email | https://www.api.gov.uk/ch/companies-house/ · api.companieshouse.gov.uk | **Free forever, no card**; key required; **600 req/5 min** | Yes free key owner-tap | Open Government Licence-style public data (check attribution); officer names = personal data — company-level display only per boundary | No (API + bulk snapshot) | Server/proxy preferred (key) | No / No | **1 for UK company A-Z** | Owner tap: free Companies House developer key |
| B15 | **OpenCorporates** | 140+ jurisdictions legal entities from official registers | opencorporates.com API/bulk | Free web search **personal use only, not for benefit of a company**; share-alike keys for journalists/NGOs/academics; commercial API Essentials **£2,250/yr** (500 calls/mo), Starter £6,600, Basic £12,000 | Paid | Share-alike / commercial licence | No | Server-side | No / No | Reject free route (licence) | None; use national registers directly (B14 + equivalents) |
| B16 | **Dun & Bradstreet** | 600M+ entities claimed; D-U-N-S, credit/risk, Hoovers contacts | Direct+ API (contract) | D-U-N-S request free (own company), Credit Insights Free (own company); Direct+/Hoovers paid, quote / Essentials $49/mo cited Oct 2026 | Paid contract | Proprietary, strict | No | Server-side | Paid tiers yes | Reject | None — NOT_CONNECTED (paid/contract) |
| B17 | **National company registers (direct)** | Per-country official: e.g. DE Handelsregister (free since Aug 2022), EU BRIS interconnection, FR Sirene/INSEE, AU ABN Lookup, CA federal/provincial, SEC EDGAR (US public cos), GLEIF LEI (global, free), VIES VAT check | Varies; GLEIF/EDGAR keyless/free bulk | Mostly free/no-card; some free key | Varies | Varies (often open licence) | No | Varies | Rarely | Fill A-Z company layer country-by-country | Queue per country as owner prioritises; label each NOT_CONNECTED until wired |
| B18 | **LocationIQ / OpenCage** | Geocoding (OSM+open addresses), not business directory per se; LocationIQ autocomplete/POI-ish search | LocationIQ / OpenCage APIs | LocationIQ **5,000 req/day free, no card**, 2/s, 60/min, commercial with prominent link-back, cache ≤48h free. OpenCage 2,500/day **trial testing-only**, paid from ~$50/mo, permanent storage allowed on paid | Yes free key owner-tap (LocationIQ already in MTI6 queue/history — verify stored key, do not re-fetch blindly) | OSM-derived; attribution | No | Yes with key | No | Address search support | Verify existing LocationIQ key status first (memory: tokens revoked Dec 11, wiring unknown) — owner tap only if needed |

**3+/function check (businesses):** Overture (bulk) + FSQ OS (bulk) + OSM Overpass (live) + Geoapify (hosted) + TomTom/HERE (hosted) = ≥5, month coverage via bulk extracts (no quota) + daily hosted quotas. Google/Yelp/YP/Tripadvisor/Trustpilot/D&B/OpenCorporates = paid/card/consent — labelled, not wired.

### A-Z completeness — businesses (honest mechanics)
- **Sort:** client/server A-Z by normalised name within city/category; letter rail A–Z + #; count per letter; "complete as provider allows" = show provider + release/fetch date + count + confidence/status filter. Never claim "every business" — claim "N listings from <provider>, <date>".
- **Pagination caps that break completeness:** Google Text Search ≤60/query, Yelp ≤240/query, hosted Places radius/bbox caps — bulk Overture/FSQ/OSM extracts are the only true A-Z enumerators. Hosted APIs = refresh/enrich single listing on tap.
- **Dedupe:** Overture GERS ID + name/address/phone fuzzy match across Overture/OSM/Geoapify; keep source badges per listing (DISCOVERED vs VERIFIED — a listing in 2+ sources ≠ verified open; status UNKNOWN unless fresh source says open/closed).
- **Phone/website:** show only where provider field present; missing = NO_DATA (never invent, never scrape business site for phone under scraping-OFF).

---

## 2. RESIDENTS A-Z — WHAT IS LAWFUL / AVAILABLE

| # | Source | What it gives (aggregate/address only) | Coverage | API / link | Free / no-card | Key | Licence | Rank | Next tap |
|---|---|---|---|---|---|---|---|---|---|
| R1 | **US Census ACS + Decennial + TIGERweb + Geocoder** | Aggregate demographics: population, age/sex, race/ethnicity, income, housing, households by block group/tract/county/state; TIGER boundaries/roads; address geocoding. **No individual residents** (PUMS microdata is anonymised sample — do NOT use to fabricate named residents; aggregate distributions only if ever used) | US + PR | api.census.gov (1,760 endpoints Mar 2026); developers: census.gov/developers | Free; **key now required for all Data API queries since May 2026** (keyless = redirect/no data, verified Dec 2026); no charge | **Yes free key owner-tap** (api.census.gov/data/key_signup.html) | Public domain / CC0 bulk; API terms attribution | **1 US** | Owner tap: free Census key (no card) — already queued in MTI6 (Census KEY_REQUIRED) |
| R2 | **Eurostat Dissemination API** | EU demographics: population by age/sex/region (NUTS), households, income, migration; JSON-stat 2.0 | EU + EFTA/candidates | ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/<dataset> | **Free, no key** (verified) | No | Reuse authorised with source acknowledgement (carve-outs per dataset) | **1 EU** | None — wire keyless |
| R3 | **World Bank Indicators API** | Country demographics: population, age structure, urbanisation, income/GDP, life expectancy etc. | ~217 economies | api.worldbank.org/v2 | **Free, no key** (keys no longer needed) | No | CC BY 4.0 (open datasets) | **1 global country level** | None — wire keyless |
| R4 | **National statistics offices** | Finer aggregate demographics than World Bank/Eurostat: UK ONS, FR INSEE, DE Destatis/GENESIS, CA StatCan WDS, AU ABS, JP e-Stat, IN MoSPI, BR IBGE, ZA Stats SA etc. | Per country | Varies; many free APIs/bulk CSV | Mostly free; some free key (e-Stat, GENESIS) | Varies owner-tap | Varies open licences | Fill per country | Queue by owner priority countries; label NOT_CONNECTED until wired |
| R5 | **Overture Addresses theme** | Address points A-Z by street/postcode/city: number, street, unit, postcode, postal city, country, admin levels. **No occupant names.** Alpha, monthly | **41 countries, >475M points Dec 2026**; partial US (126.2M), DE, TW; BR 89.9M, AU 15.8M, BE 7.0M, AT 2.5M, UY 1.05M (examples) | https://docs.overturemaps.org/guides/addresses/ · s3://overturemaps-us-west-2/release/2026-12-16.0/theme=addresses/type=address/* | Free bulk, no account/card | No | Per-source permissive (175+ sources via OpenAddresses/AddressForAll + agencies); per-record licence | **1 address A-Z** | None — cut city extracts like Places |
| R6 | **OpenAddresses** | Same address universe, source-by-source GeoJSON; buildings/parcels/centerlines in places | Worldwide source-by-source, uneven | openaddresses.io collections (weekly pipeline) | Free bulk | No | Each source keeps own licence (mostly attribution); source definitions CC0 | 2 (upstream of R5) | None |
| R7 | **National address bases (direct)** | Authoritative addresses: FR BAN (25.6M, Licence Ouverte 2.0, free geocode API 50 calls/IP/s, daily CSV), AU G-NAF (~15.9M, CC BY 4.0 Open G-NAF EULA, **not for mailing lists**), AT Address Register CC BY 4.0, BE regional registers CC BY 4.0, CA National Address Register (OGL), US DOT National Address Database + NYC etc., GB OS AddressBase (~37M, **licensed/paid**; OS Open Names free partial), DK DAR (free key via Datafordeleren), JP Address Base Registry CSV | Per country | Varies | Mostly free/no-card except GB full | Varies | Per register; G-NAF mailing-list ban noted | Authoritative fill | FR BAN + AU G-NAF keyless first; GB label partial/paid gap |
| R8 | **OSM addresses (addr:* via Overpass/Nominatim/Geoapify)** | Address points/buildings where mapped; street A-Z | Global, uneven | Overpass/Geoapify as B3/B5 | Free as above | As above | ODbL | Fill where R5/R7 gaps | None |
| R9 | **White-pages / people-search (TruePeopleSearch, Whitepages.com, BeenVerified, Pipl, etc.)** | Individual name/address/phone/relatives dossiers | Mostly US | — | Paid / scraping-only | — | ToS + privacy law; harvesting = boundary breach | **REJECTED** | **Never wire. Never scrape.** Residents stay aggregate + SIMULATED |
| R10 | **Simulated residents (existing MTI6)** | Free Roam public people/citizens, personas by region pack | In-app | — | — | — | — | **Remains**, labelled SIMULATED everywhere; aggregate stats (R1–R4) may inform persona distributions, never named real persons | None |

**Residents A-Z design that satisfies owner within boundary:**
1. **Places A-Z** (city/neighbourhood/street/postcode) from R5/R7/R8 — every street/address sortable A-Z, count + source + date, gaps NO_DATA.
2. **Demographics panel per place** from R1/R2/R3/R4 — population, households, age/income bands, labelled aggregate + vintage year.
3. **Businesses A-Z** (§1) interleaved/filterable — the literal Yellow Pages.
4. **Simulated residents A-Z** — generated names sorted A-Z, badge SIMULATED on every row/card, no real phone/address attached (simulated address = street-level only, never a real household's occupant claim).
5. Explicit gap label where owner expected white-pages: `RESIDENTS (REAL INDIVIDUALS): NOT_CONNECTED — no lawful free provider; showing aggregate + simulated only.`

---

## 3. A-Z COUNTRY MAPPING (provider → where it actually covers)

| Region / country | Businesses A-Z (primary → fill) | Company register | Addresses A-Z | Aggregate demographics | Gap label |
|---|---|---|---|---|---|
| **US** | Overture → FSQ OS → OSM/Geoapify → TomTom/HERE; YP/Yelp/Google link-or-paid only | SEC EDGAR (public), state registers (varies), GLEIF | Overture partial 126M → OpenAddresses/NAD/NYC → OSM | **Census ACS/TIGER (key tap)** | White-pages: NOT_CONNECTED (boundary) |
| **Canada** | Overture → FSQ → OSM/Geoapify | Federal + provincial registers | Overture/OpenAddresses (StatCan NAR) | StatCan WDS (queue) / World Bank | Provincial register depth varies |
| **UK** | Overture → FSQ → OSM/Geoapify | **Companies House free API** | OS Open Names partial; AddressBase paid gap; Overture/OpenAddresses partial | ONS (queue) / World Bank | Full GB addresses = licensed, label gap |
| **EU (general)** | Overture → FSQ → OSM (strong) / Geoapify / HERE (strong) | BRIS + national (DE Handelsregister free, FR Sirene…) | Overture 41-country set incl. AT/BE/FR…; BAN FR authoritative | **Eurostat keyless** + national stats | Per-country register APIs uneven |
| **France** | As EU | Sirene/INSEE (queue) | **BAN free API/CSV** | INSEE / Eurostat | — |
| **Germany** | As EU (OSM/HERE strong) | Handelsregister free search | Overture partial DE; Länder data DL-DE-BY | Destatis / Eurostat | Address completeness partial |
| **Australia / NZ** | Overture → FSQ → OSM | ABN Lookup AU (queue) | **G-NAF free (no mailing lists)**; NZ LINZ (queue) | ABS / Stats NZ / World Bank | — |
| **Brazil / LatAm** | Overture (BR addresses 89.9M; places Meta-heavy) → OSM | National registers varies | Overture/AddressForAll (BR IBGE CC0, CL, CO, UY…) | IBGE / World Bank | Places freshness verify vs OSM |
| **Asia (JP/KR/IN/SEA)** | Overture/FSQ → OSM (city-strong, rural thin) | National varies | JP Address Base CSV; Overture TW partial; many NO_DATA | e-Stat JP (key), MoSPI IN, World Bank | Address A-Z gaps labelled per country |
| **Africa / Middle East** | Overture/FSQ → OSM (metro-strong) | GLEIF + national varies | Mostly OSM; Overture country list check per release | World Bank + national stats | Largest gaps — NO_DATA, never invent |
| **Global fallback** | Overture Places + FSQ OS + OSM | GLEIF LEI free | Overture Addresses 41 countries only | **World Bank keyless** | Everything else NOT_CONNECTED until wired |

*Country counts/coverage must be re-read from the exact Overture release used at build time (monthly churn); table above is Dec 2026 snapshot, not a promise.*

---

## 4. RECOMMENDED MTI6 WIRING ORDER (free/no-card, 3+ each)
1. **Keyless now:** Overture Places + Addresses city extracts (A-Z enumerator), FSQ OS via Overture, OSM Overpass cached, Eurostat, World Bank, FR BAN.
2. **Owner-tap free keys (one by one, prepared screens):** Geoapify (3k/day) → TomTom (no-card) → Census ACS → Companies House (UK) → HERE only if no-card confirmed. Verify existing LocationIQ status before any new tap.
3. **Link-out only:** Yellow Pages (official site, city/category deep link, no scrape/embed), Yelp/Google listing links where provider terms allow.
4. **Labelled NOT_CONNECTED (paid/card/consent):** Yelp API, Google Places (until billing ruling + hard cap), Tripadvisor Terra, Trustpilot, D&B, OpenCorporates commercial, GB AddressBase full.
5. **Rejected:** white-pages/people-search harvesting, YP scraping, any individual resident dossiers.

**Quota governor:** bulk extracts = primary (zero quota burn); hosted APIs only on explicit tap/refresh, daily counters, step down Geoapify→TomTom→HERE→OSM cache, stop at free cap, never auto-upgrade/charge. Cache with provider licence TTLs (LocationIQ free 48h, Google 30d lat/lng if ever enabled, HERE/TomTom per terms — verify at build).

## Sources (Dec 2026 verification)
- Thryv/Yellow Pages no-API + anti-scraping terms: https://www.cloudspress.com/how-to-scrape-yellow-pages-in-2026-permission-alternatives-and-safe-data-collection/ ; https://www.thryv.com/pdfs/tc/Thryv-Terms-and-Conditions-July-2026.pdf
- Yelp: https://docs.developer.yelp.com/docs/places-faq ; https://business.yelp.com/data/resources/pricing/
- Google Places pricing Dec 2026: https://www.lobstr.io/blog/google-places-api-pricing ; https://leadraft.co/blog/google-places-api-vs-scraping
- Foursquare API: https://docs.foursquare.com/developer/reference/upcoming-changes ; FSQ OS: https://foursquare.com/resources/blog/data/evolving-fsq-open-source-places/
- Overture Places: https://docs.overturemaps.org/guides/places/ ; Addresses: https://docs.overturemaps.org/guides/addresses/
- TomTom: https://docs.tomtom.com/pricing ; HERE/TomTom/Mapbox/Geoapify free tiers Dec 13 2026: https://andrew.ooo/answers/best-maps-geocoding-places-apis-for-ai-agents-2026/
- OSM policies: http://wiki.openstreetmap.org/wiki/Nominatim (1 req/s, no autocomplete/bulk; Overpass ~10k/day 1GB)
- Tripadvisor Terra: https://prismareviews.com/tripadvisor-api ; Trustpilot paid add-on: https://reviewjet.com/blog/review-api-pricing-compared
- Companies House/OpenCorporates/D&B: https://www.api.gov.uk/ch/companies-house/ ; https://kurums.com/free-company-credit-check-tools/
- Census key-required May 2026 / Eurostat / World Bank: https://www.masaischool.com/blog/government-open-data-portals-for-portfolio-projects/ (read 23 Dec 2026)
- OpenAddresses/Overture Addresses licences: https://makewithmaplibre.com/data/ ; BAN/G-NAF: https://spaw.co/tools/address-checker/sources
- LocationIQ/OpenCage: https://freevpslab.com/posts/free-geocoding-maps-api-tiers-compared-2026/ (verified 20 Dec 2026)

*UNVERIFIED flags inline where sources conflicted (Mapbox billing unit, HERE/Tripadvisor card requirement, HERE storage TTL) — confirm on provider screen at owner-tap time, stop if card/paid appears.*

---

# W3 — GAS+EV, HOTELS/STAYS PRICES, PARKS/BEACHES, CITIES/GEOGRAPHY providers for MTI6 GPS

**Worker:** W3 · **Verified:** 25–26 Dec 2026 via browser.search (official docs/pricing prioritised; secondary Dec-2026 checks noted where official page is gated)
**Rules applied:** Scraping OFF_UNTIL_OWNER_RULING — no scraping, no unofficial GraphQL/internal endpoints, no third-party scraper APIs recommended as a source. Keys = owner-tap only (Muse fills non-personal fields, owner taps Register/terms, key pasted by owner into MTI6, never chat/memory/repo). Free / no-card first. 3+ providers per function where they exist; where they do not, gap is stated as NO_DATA, never invented. UNKNOWN never zero. DISCOVERED ≠ VERIFIED ≠ SUPPORTED.
**CORS note:** CORS is only claimed where a source stated it or the API is a well-known browser-callable public endpoint; otherwise `CORS: UNVERIFIED — test at wire time, proxy fallback`. Key-in-browser warning applies to every keyed API: a frontend key is visible; MTI6 doctrine (no provider secrets in frontend) means keyed calls need the existing proxy/server path or owner-pasted local key with that risk named. This file does not authorise putting keys in the bundle.

---

## 0. Bottom line up front (what is actually buildable free)

| Function | Free buildable stack (rank order) | Hard gap (NO_DATA, honest) |
|---|---|---|
| Gas station **locations** | OSM/Overpass `amenity=fuel` · Overture Places · AFDC (alt-fuel only) | — |
| Gas **prices, station-level, US** | **None free/official.** UK only: GOV.UK Fuel Finder (free, OAuth, owner GOV.UK One Login) | US station price = NO_DATA until paid/partner (HERE/TomTom sales, GasBuddy business) or owner rules otherwise. Do NOT scrape GasBuddy/AAA. |
| Gas **prices, averages** | EIA API (weekly, free key) · OilPriceAPI free 50/day (benchmarks + US retail mirror) · CollectAPI trial→paid (state/city avg) | AAA daily state avg has **no official API** — link-out only |
| EV chargers | OpenChargeMap (free key, global) · NREL/NLR AFDC (free key, US+CA, authoritative) · OSM/Overpass `amenity=charging_station` | Live availability + price/kWh = NO_DATA free (ChargePoint/PlugShare commercial only) |
| Hotels **locations** (no price) | OSM/Overpass `tourism=hotel/hostel/motel/guest_house` · Overture Places lodging · GeoNames/Wikidata for named landmarks | — |
| Hotels/stays **prices** | Hotelbeds evaluation 50/day **test data only** · Duffel Stays test mode (synthetic) → live = commission, business verification · official-link search (Booking/Expedia/Airbnb/Vrbo/Hipcamp) with price NO_DATA in-app | **No free live hotel price API exists Dec 2026.** Amadeus Self-Service closed 17 Jul 2026. Booking Demand / Expedia Rapid / Airbnb = partner contract only. |
| Campgrounds / federal stays | RIDB/Recreation.gov (free key) · NPS campgrounds · OSM `tourism=camp_site` | Live availability + nightly price: RIDB explicitly excludes them → NO_DATA + official link |
| Parks | NPS API (US, free key) · OSM/Overpass `leisure=park`/`boundary=protected_area` · Overture base · Protected Planet WDPA (free token, **non-commercial licence warning**) | WDPA commercial/redistribution restricted — do not mirror |
| Beaches | OSM `natural=beach` · EEA EU bathing water (annual quality class, download) · EPA BEACON/BEACH Act (US, via Overture-adjacent snapshots — verify) · NPS/RIDB where in federal land | Live water quality / lifeguard / conditions = NO_DATA except EU annual class + England EA API |
| Cities / countries / states | REST Countries (keyless) · GeoNames (free username) · Open-Meteo Geocoding (keyless, non-commercial free) · Natural Earth (public-domain download) · Wikidata SPARQL (keyless) | — |
| Rivers/lakes/mountains/forests/deserts/islands | Natural Earth physical (public domain) · OSM/Overpass (detailed) · GeoNames feature classes · USGS GNIS (US, public domain) · Wikidata (named, with elevation/length etc.) · Copernicus (imagery/land cover, free account) | Global authoritative forest/desert polygons: no single free API — Natural Earth geographic regions + OSM + Copernicus land cover, label source |

---

## 1. GAS

### 1.1 GasBuddy — NO public API (do not use)
- **Coverage/depth:** US+Canada station-level crowdsourced prices, regular/mid/premium/diesel/E85 etc. Best depth in North America — and unavailable.
- **API/link:** No public developer API found Dec 2026; help-centre search for "api" returns nothing (checked 28 Sep 2026 report, corroborated 18 Dec 2026). Business Pages is a retailer dashboard, not a data API. https://hproxy.com/blog/proxies-for-gasbuddy
- **Free quota/key/license/scraping:** Terms (effective 24 Apr 2026) forbid scraping, building a database, bypassing protection. Unofficial GraphQL libraries (py-gasbuddy, Cloudflare/FlareSolver) and scraper-API resellers exist — **all OFF under MTI6 scraping rule, do not wire.**
- **Price data:** Yes in product, NO_DATA for MTI6. **Rank: EXCLUDED.** Next tap: none. Optional future: owner-approved business enquiry to PDI/GasBuddy for licensed feed (paid, sales).

### 1.2 AAA Fuel Prices — daily averages, NO official API (link-out only)
- **Coverage/depth:** US national + state + metro + county averages, regular/mid/premium/diesel, daily (OPIS/WEX, ~120–130k stations). Example live read in search: national $3.3492 as of 25 Dec 2026. https://gasprices.aaa.com/state-gas-price-averages/
- **API/link:** No self-serve developer API confirmed (Oct–Dec 2026 checks). Third-party wrappers are scrapers — excluded.
- **Free quota/key/license/scraping:** Public web page; no API key to tap for. Scraping OFF.
- **Price data:** Averages only, not station. **Rank: LINK-OUT** (official link button "AAA daily averages", price in-app = NO_DATA). Next tap: none.

### 1.3 EIA Open Data API v2 — RANK 1 for US average prices (official, free)
- **Coverage/depth:** US + PADD regions + selected states/cities; weekly retail gasoline/diesel (`petroleum/pri/gnd`), spot WTI/Brent, natural gas, electricity. ~2M series. Weekly, not daily, not station-level.
- **API/link:** https://www.eia.gov/developer/ · register https://www.eia.gov/opendata/register.php · base `https://api.eia.gov/v2/<route>/data/?api_key=…`
- **Free quota:** Free, no card, no paid tier. 5,000 rows/JSON response. Throttle guidance ~<9,000/hr sustained, <5/sec burst; key temporarily disabled if exceeded. DEMO_KEY exists but tiny (~10 req) — test only, never ship.
- **Key:** Owner-tap: name/email/category + terms tick; key emailed. **License:** US gov, free reuse with copyright/reuse policy. **Scraping:** N/A, official API. **CORS:** UNVERIFIED — test; key in URL, so proxy/local-key only.
- **Price data:** YES (weekly averages). **Next tap:** owner registers EIA key → paste into MTI6 → TEST LIVE.

### 1.4 OilPriceAPI — RANK 2 (free benchmarks, hard-capped, no card)
- **Coverage/depth:** WTI/Brent/Murban/Dubai, Henry Hub/Waha/TTF/NBP/JKM, marine bunkers, rig counts, refined/US retail gas+diesel mirrors of EIA series. Not station-level, not state daily.
- **API/link:** https://www.oilpriceapi.com/pricing · docs https://docs.oilpriceapi.com/guides/premium-features
- **Free quota:** Free plan 50 requests/day, no expiry, hard-capped never billed; new accounts 7-day trial 10,000 requests, no card, then auto-Free. Paid from $29/mo (Builder 25k/mo) — **do not start paid, avoid card screens.** Note: pricing pages show conflicting plan names ($19 Developer in docs table vs $29 Builder on pricing) — pricing page is source of truth, re-check at tap time.
- **Key:** Owner-tap signup. **License:** "grants no rights in source data" — display with attribution, do not redistribute dataset. **CORS:** UNVERIFIED.
- **Price data:** YES benchmarks/retail averages (free tier may be 24h-delayed core benchmarks per pricing page — label delay honestly). **Next tap:** owner free signup (skip any card step; if card demanded, stop).

### 1.5 CollectAPI Gas Prices — RANK 3, trial-only (paid after)
- **Coverage/depth:** US all-state + state/city averages (regular/mid/premium/diesel), Canada province/city, European countries gasoline/diesel/LPG. Averages, not stations.
- **API/link:** https://collectapi.com/guides/gas-prices-api-python-javascript · base `https://api.collectapi.com/gasPrice` (`/allUsaPrice`, `/stateUsaPrice?state=WA`, `/canada`, `/europeanCountries`), header `authorization: apikey …`
- **Free quota:** As of 22 Dec 2026 guide: 3-day free trial only; Basic $14.90/mo (100 req/mo), America/Europe $29/mo unlimited, All $49/mo. **No permanent free tier → fails free/no-card standing rule for production.** Use only if owner explicitly approves a trial to evaluate, with calendar note to cancel/let lapse; never enter card.
- **Key:** Owner-tap if approved. **CORS:** UNVERIFIED (header key → proxy). **Price data:** YES averages. **Rank: OPTIONAL/TRIAL.** Next tap: only on owner ruling.

### 1.6 HERE Fuel Prices API — station prices, paid from first request
- **Coverage/depth:** Station-level fuel types/prices by radius/box, brands; strong fleet/truck attributes.
- **API/link:** https://docs.here.com/fuel-prices/docs/fuel-prices-intro (via search result) · endpoint `https://fuel.hereapi.com/v3/stations?prox={lat},{lon},{radius}&apiKey=…` · pricing evidence https://placematic.com/here-location-services/here-pricing/
- **Free quota:** **None for Fuel Prices** — billed per search from the first, incl. empty results (HERE Base Plan free tiers apply to geocoding/maps/routing, not fuel). Partner free evaluation key possible via reseller — sales-led.
- **Key/license:** HERE platform account + product entitlement; commercial licence. **Price data:** YES station. **Rank: PAID/PARTNER — parked.** Next tap: none unless owner approves paid enquiry. Do not create HERE account expecting free fuel.

### 1.7 TomTom Fuel Prices API — station prices, sales-only
- **Coverage/depth:** Current price by fuel type at a station (via Search fuelPrice id), refreshed ~10 min (change frequency varies by country/brand).
- **API/link:** https://docs.tomtom.com/fuel-prices-api/documentation/product-information/introduction · pricing https://docs.tomtom.com/pricing
- **Free quota:** Explicitly **not** in free evaluation or Pay-As-You-Grow; "Request Access" → Sales. (Other TomTom APIs have free monthly quotas, no card — fuel is the exception; pricing page lists Fuel Prices as Automotive only.)
- **Price data:** YES station. **Rank: PAID/PARTNER — parked.** Next tap: none.

### 1.8 GOV.UK Fuel Finder (UK) — RANK 1 station prices where covered (free, official) ⭐ new find
- **Coverage/depth:** All UK forecourts: current retail price by fuel type (E10/E5/B7/premium diesel/B10/HVO), address/operator/brand, amenities, opening hours, timestamps; prices published within 30 min of change; statutory reporting since Feb 2026 (Motor Fuel Price (Open Data) Regulations 2025).
- **API/link:** https://www.gov.uk/guidance/access-the-latest-fuel-prices-and-forecourt-data-via-api-or-email · CSV twice daily, email subscription, or REST API OAuth2 client-credentials; ~100 req/min reported.
- **Free quota/key:** Free; needs GOV.UK One Login (owner-tap, identity-adjacent — owner decides; may not be eligible/desired as US user) + OAuth client id/secret. CSV download route may avoid API auth — verify at wire time. **License:** Open Government Licence v3.0 (per MCP server compliance note) — attribution, unbiased ranking, freshness, discrepancy link required by Fair Use Policy.
- **CORS:** UNVERIFIED; OAuth secret → server/proxy only, never frontend. **Price data:** YES station, UK only. **Next tap:** owner ruling whether UK coverage worth One Login; else CSV evaluation first.

### 1.9 Gas station locations (no price) — fill the map honestly
- **OSM/Overpass** `amenity=fuel` (+`brand`, `opening_hours`, `fuel:*` tags where mapped): global, keyless, ODbL. See §5.3.
- **Overture Places** (fuel station categories): bulk GeoParquet, CDLA-Permissive-2.0. See §5.4.
- **AFDC** for E85/biodiesel/CNG/LPG/hydrogen stations (US+CA): §2.2.
- UI rule: pin shows brand/hours/distance; price field = **NO_DATA — check AAA/EIA average / official link**, never $0, never estimated from average as if station price.

**Gas 3+ check:** averages = EIA + OilPriceAPI + CollectAPI(trial) (+AAA link-out); station price = Fuel Finder (UK) + HERE (paid) + TomTom (paid) — only 1 free. Gap named, not filled with scraping.

---

## 2. EV CHARGING

### 2.1 OpenChargeMap (OCM) — RANK 1 global
- **Coverage/depth:** World's largest open registry; POI search by lat/lon/distance, country, operator, connection type, level, status; connector/power/operator/comments/check-ins. No live availability, no reservation/payment, price rarely structured.
- **API/link:** https://openchargemap.org/site/develop/api (docs via https://raw.githubusercontent.com/openchargemap/ocm-docs/master/Model/schema/ocm-openapi-spec.yaml) · base `https://api.openchargemap.io/v3/poi/`, `/referencedata`
- **Free quota:** Free API key, no card; fair-use, no published hard per-key limit; cache aggressively, bulk/clone dataset from GitHub for full refresh. Max ~250 records/request reported.
- **Key:** Owner-tap: sign in → My Apps/Register Application → key; send `X-API-Key` header or `key=` param. **License:** Open data, attribution to sources; non-commercial project terms — read terms before commercial earning use. **CORS:** UNVERIFIED in sources — test; header key suggests proxy.
- **Price data:** NO (mostly). Availability NO_DATA. **Next tap:** owner registers OCM app key.

### 2.2 NREL / National Laboratory of the Rockies AFDC Alternative Fuel Stations — RANK 1 US+CA authoritative
- **Coverage/depth:** US+Canada EV (public/private, network, ports by level, connector types, kW per unit, access/hours, status) + E85/propane/biodiesel/CNG/LNG/hydrogen. Pricing notes sometimes present as text, not live price.
- **API/link:** https://developer.nlr.gov/docs/transportation/alt-fuel-stations-v1/ (legacy developer.nrel.gov no longer resolves — use developer.nlr.gov) · `https://developer.nlr.gov/api/alt-fuel-stations/v1.json?api_key=…&fuel_type=ELEC` · downloads https://afdc.energy.gov/data_download
- **Free quota:** Free key, 1,000 requests/hour; DEMO_KEY 30/hr + 50/day (test only). CSV download form asks name/email.
- **Key:** Owner-tap developer signup. **License:** US DOE public data. **CORS:** UNVERIFIED.
- **Price data:** Pricing-notes text only → display verbatim or NO_DATA; live price/availability NO_DATA. Note NEVI rule (23 CFR 680.116(c)) requires federally funded chargers expose real-time status/price via API — future per-network feeds, no single aggregator yet.
- **Next tap:** owner registers NLR developer key (one key also covers other NREL APIs).

### 2.3 OSM/Overpass EV — RANK 3 keyless fallback
- `amenity=charging_station` + `socket:*`, `capacity`, `operator`, `opening_hours`, `fee` tags. Global, patchy completeness, ODbL, keyless. §5.3.

### 2.4 ChargePoint — commercial only
- Web Services API (stations, real-time availability, sessions) for fleet/site hosts; API access is add-on/commercial partnership, cloud plans per-port/year (one listing: $700/port/year commercial — unverified vs ChargePoint pricing page). NEVI/CFI API licence exists for mandated data sharing, not general consumer apps. https://apis.io/providers/chargepoint/
- **Rank: EXCLUDED free.** Next tap: none. ChargePoint stations still appear via OCM/AFDC/OSM pins.

### 2.5 PlugShare — commercial licence only
- Charging Stations API for apps/navigation/kiosks under commercial licences only; personal/non-commercial not offered; docs behind login; submit API Request Form. https://tray.ai/connectors/plugshare-integrations/
- **Rank: EXCLUDED free.** Reviews/live status = NO_DATA in MTI6; link-out to PlugShare official site/app only.

**EV 3+ check:** OCM + AFDC + OSM = 3 free. Live status/price gap named.

---

## 3. HOTELS / STAYS (prices)

### 3.1 The Dec 2026 reality
Free live hotel prices closed: **Amadeus Self-Service decommissioned 17 Jul 2026**, keys deactivated, SDKs archived; only Enterprise/sales remains. Booking/Expedia/Airbnb/Vrbo/Hipcamp have no public price API. Any "free hotel API" reseller returning Booking/Airbnb prices is scraping — excluded. MTI6 honest design: **locations free (OSM/Overture) + price NO_DATA + official booking link with owner approval/payment**, plus test-mode integrations below labelled TEST/SIMULATED, never shown as live price.

### 3.2 Booking.com Demand API (affiliate) — partner contract only
- **Coverage:** Accommodations (+cars/attractions), search/availability/details/booking, commission on completed stays.
- **Access:** Managed Affiliate Partner registration + Partner Centre access from account manager **after signed contract**; `Authorization: Bearer` + `X-Affiliate-Id` on every POST; per-account rate limit. General affiliate programme gets **no API** (links only; direct affiliate programme moved to CJ/Awin in 2025). https://parallel.ai/articles/hotel-search-api
- **Free quota/key:** None self-serve. **Price data:** YES if partner. **Rank: PARTNER — parked.** Next tap: only if owner wants to pursue affiliate business application (identity/business details his hands). Interim: official Booking.com search link-out.

### 3.3 Expedia Group Rapid API (+ Vrbo) — partner + site review
- **Coverage:** 500k–800k+ lodging properties (figures vary by page), shopping/price-check/booking/content; Vrbo inventory via Rapid with extra launch rules (no 1-night, arrival ≥72h reported).
- **Access:** Apply to become Expedia partner → dev-mode key/secret + SHA-512 signatures → UI Launch Requirements → BDM site review → production. No public per-call price; commission/margin model.
- **Rank: PARTNER — parked.** Next tap: owner business ruling only. Interim link-out.

### 3.4 Amadeus — CLOSED for self-service (do not plan on old quotas)
- Old free quotas (Hotel Search 3,000/mo etc.) are **dead**; multiple Dec 2026 sources confirm shutdown 17 Jul 2026, Enterprise-only, implementation + monthly fees under NDA, no public rate card. https://www.adivaha.com/amadeus-api-cost.html
- **Rank: EXCLUDED.** Remove any MTI6 copy implying Amadeus free hotel search. Next tap: none.

### 3.5 Hotelbeds APItude — RANK 1 test integration (free evaluation, test data)
- **Coverage/depth:** ~300,000 hotels (vendor figure), Booking/Content/Cache + Activities/Transfers suites.
- **API/link:** https://developer.hotelbeds.com/documentation/getting-started/ · register https://developer.hotelbeds.com/register/ · test base `https://api.test.hotelbeds.com`, auth API key + `X-Signature` SHA256(key+secret+timestamp).
- **Free quota:** Evaluation keys at registration, **50 requests/day**, test environment (bookings don't reserve/charge), generic pricing/no commission rules. Production = certification + commercial agreement.
- **Key:** Owner-tap register (password his). Secret → proxy only, never frontend/repo. **CORS:** server-to-server expected.
- **Price data:** Test prices only → label **TEST DATA — not a real price**, or hide price until production. **Next tap:** owner registers Hotelbeds evaluation → paste keys via secure path → TEST LIVE in sandbox.

### 3.6 Duffel Stays — RANK 2 test→commission path
- **Coverage:** Stays 1.6M properties (vendor/secondary Dec 2026), flights+cars same API.
- **Access/pricing:** Self-serve signup, free test mode (`duffel_test_` tokens, synthetic inventory), no card/contract for test. Live: Stays = share of supplier commission paid monthly ≥$25; flights $3/order +1% Managed Content etc. (flights pricing not needed for stays). Live mode needs business/company verification. https://www.travelquay.com/blog/best-travel-apis/
- **Price data:** Test = synthetic (label TEST); live = real bookable. **Rank: TEST NOW, LIVE = owner business ruling.** Next tap: owner Duffel signup for test token only; stop before live verification/payment.

### 3.7 Airbnb / Vrbo / Hipcamp — no public API
- **Airbnb:** Partner API only for invited host-software companies; "not accepting new access requests"; no search/market data; terms forbid scraping + building pricing databases. https://hosttools.com/blog/short-term-rental-tools/airbnb-api-access/
- **Vrbo:** Only via Expedia Rapid partner route (§3.3).
- **Hipcamp:** No public developer API (checked Nov–Dec 2026); host PMS/channel-manager sync by email + iCal only; camper side nothing. https://www.integuru.com/integrations/hipcamp
- **Rank: LINK-OUT ONLY.** In-app price/availability NO_DATA; official search link per place/area.

### 3.8 Recreation.gov RIDB — RANK 1 campgrounds/federal stays (free)
- **Coverage/depth:** US federal recreation areas, facilities, campgrounds/campsites, tours, permits, events, activities (NPS/USFS/BLM etc.), amenities, coordinates.
- **API/link:** https://ridb.recreation.gov/ · base `https://ridb.recreation.gov/api/v1` (`/recareas`, `/facilities`, `/campsites`…), `apikey` header.
- **Free quota:** Free key, no card; endpoint limit reported 50/sec in OpenAPI docs (one secondary source says 50/min — treat 50/min as safe governor until TEST LIVE confirms). **Explicitly no live availability, date prices, or reservations** in RIDB; Recreation.gov availability endpoint is undocumented internal — **do not wire** (scraping-adjacent, may change).
- **Key:** Owner-tap: Recreation.gov account → RIDB profile → API key. **License:** Free distribution encouraged, link back/acknowledge; no key sharing/sublicensing/substitute API/endorsement. **CORS:** unknown per sources.
- **Price data:** NO → NO_DATA + official Recreation.gov booking link. **Next tap:** owner creates Recreation.gov/RIDB key.

### 3.9 Stays locations (no price) + NPS campgrounds
- OSM `tourism=hotel|hostel|motel|guest_house|apartment|chalet|camp_site|caravan_site`, Overture lodging categories, NPS `/campgrounds` (§4.1). Price NO_DATA + link.

**Stays 3+ check:** price-capable = Hotelbeds(test) + Duffel(test→live commission) + Booking/Expedia(partner) — **zero free live**. Locations = OSM + Overture + RIDB/NPS = 3+ free. Gap is the headline, not a footnote.

---

## 4. PARKS / BEACHES

### 4.1 NPS API — RANK 1 US national parks
- **Coverage/depth:** All NPS units: parks, campgrounds, visitor centers, alerts, events, news, articles, activities, people/places, webcams, entrance/access fees where published, hours, coordinates, images. US only. Data may lag NPS.gov ~2h.
- **API/link:** https://nps.gov/subjects/developer/get-started.htm · guides https://nps.gov/subjects/developer/guides.htm · base `https://developer.nps.gov/api/v1`, `X-Api-Key` header (or api_key param).
- **Free quota:** Free key, **1,000 requests/hour** rolling, `X-RateLimit-*` headers, 429 + 1h block if exceeded.
- **Key:** Owner-tap form (40-char key). **License:** US gov open data, attribution. **CORS:** unknown in sources — test.
- **Price data:** Entrance/campground fees where NPS publishes them (label as published fee, not live availability). **Next tap:** owner NPS key.

### 4.2 Protected Planet / WDPA — global protected areas, licence-restricted
- **Coverage/depth:** 300k+ protected/conserved areas worldwide, boundaries/polygons, designation, IUCN category, governance, Green List. API v4 (v3 retired 1 May 2026).
- **API/link:** https://api.protectedplanet.net/documentation · token request form; `Authorization: Bearer …`; throttle 30 requests/3 sec per IP and per token.
- **Free quota/key:** Free token via request form (owner-tap). **License: custom UNEP-WCMC, NOT open** — non-commercial only, commercial via IBAT/written permission, redistribution prohibited, mandatory citation. **MTI6 earning/commercial ambition conflicts: do not mirror/redistribute; at most reference/query with citation after owner licence ruling.**
- **Rank: CONDITIONAL.** Next tap: none until owner rules on non-commercial constraint. Prefer OSM/Overture polygons for display.

### 4.3 OSM/Overpass parks & beaches — RANK 1 global keyless
- Tags: `leisure=park|nature_reserve|garden`, `boundary=protected_area|national_park`, `natural=beach|wood|water`, `leisure=beach_resort`, plus `name`, `opening_hours`, `fee`, `website`, `wikidata`. Completeness varies by region/mapper activity — label DISCOVERED (OSM) vs VERIFIED (NPS/EEA).
- Details §5.3. **Price:** `fee=*` tag only where mapped, else NO_DATA.

### 4.4 EEA EU Bathing Water — RANK 1 Europe beach quality (annual)
- **Coverage/depth:** EU (+Albania/Switzerland/UK in EMODnet cut) designated bathing waters, inland/coastal/transitional, annual quality class excellent/good/sufficient/poor, season May–Sep. 2025 v1.0 published 2 Jun 2026, temporal 1990–2025.
- **API/link:** https://www.eea.europa.eu/en/datahub/datahubitem-view/c3858959-90da-4c1b-b9ca-492db0e514df · Excel download; EMODnet WFS for bathing sites; England Environment Agency bathing water API (linked-data, v0.1 docs 2015 — verify live before wiring) https://environment.data.gov.uk/bwq/doc/api-reference-v0.1.html
- **Free quota/key:** Download, no key. **License:** CC BY 4.0 (per dataset mirrors) — attribute DG ENV/EEA. **CORS:** N/A download; bundle/cache annual file, refresh yearly.
- **Price/conditions:** Quality class annual only; live conditions NO_DATA. **Next tap:** none (download at build/refresh time, record version).

### 4.5 US beaches
- OSM `natural=beach` + NPS/RIDB coastal units + EPA BEACH Act/BEACON beach list (public domain; Feb 2024 snapshot seen via Overture-adjacent source — **verify current EPA download/API before claiming**). Live bacteria/advisories are state/local — no single free national API found → NO_DATA + official state link where known.
- **Rank:** OSM now; EPA verification task queued.

**Parks/beaches 3+ check:** NPS + OSM + Overture base + EEA (beaches EU) + WDPA(conditional) = 3+.

---

## 5. CITIES / GEOGRAPHY (rivers/lakes/mountains/forests/deserts/islands/countries/states)

### 5.1 Natural Earth — RANK 1 bundled physical/cultural base (public domain)
- **Coverage/depth:** 1:10m/50m/110m: countries (258), states/provinces, populated places, rivers+lake centerlines (~1,473 named rivers/canals), lakes/reservoirs (~1,355), mountain ranges/peaks (225 ranges, 711 peaks+elevation), geographic regions (deserts/forests etc. label areas), minor islands, coastlines, marine areas, glaciers, playas, bathymetry, vegetation zones.
- **API/link:** No API — download https://www.naturalearthdata.com/downloads/10m-physical-vectors/ (all 10m physical 49.99 MB v5.1.1; rivers 1.98 MB; lakes 2.24 MB). Convert Shapefile→GeoJSON/TopoJSON at build, ship simplified per zoom; do not ship 50 MB raw to phone.
- **Free quota/key:** None. **License: public domain**, commercial OK, attribution recommended. **CORS:** N/A (bundled/CDN static).
- **Depth limit:** Cartographic generalisation, not survey precision; borders are Natural Earth POV variants (disputed areas separate files) — label source, never claim official boundary.
- **Next tap:** none. Build task: pick layers/scales, simplify, credit line.

### 5.2 GeoNames — RANK 1 named-feature search (free username)
- **Coverage/depth:** Global gazetteer ~12M+ features: cities, rivers (STM), lakes (LK), mountains (MT/MTS), forests (FRST), deserts (DSRT), islands (ISL), countries/states hierarchy, population, elevation, timezone, postal codes, Wikipedia links. Feature-class search = A–Z geography backbone.
- **API/link:** https://www.geonames.org/export · services https://www.geonames.org/export/web-services.html · `api.geonames.org/searchJSON?...&username=…`; bulk dumps at download.geonames.org (no account).
- **Free quota:** **10,000 credits/day, 1,000/hour** per username (most calls 1 credit; findNearby/reverse cost more). Demo username permanently exhausted — never ship. Premium/HTTPS secure endpoint is paid; free service historically HTTP — **verify HTTPS availability on free username at TEST LIVE; if HTTP-only, proxy required (mixed-content block in browser).**
- **Key:** Owner-tap register + **enable free web services in account settings** (separate step, easy to miss). Username is not secret but quota is per-username — treat as key, proxy/local.
- **License:** CC BY 4.0, attribution required. **CORS:** reported No in one Dec-2026 list — assume proxy needed until tested.
- **Next tap:** owner GeoNames account + enable web services.

### 5.3 OpenStreetMap / Overpass — RANK 1 detailed live query (keyless)
- **Coverage/depth:** Everything mapped: `natural=water|river|peak|wood|beach|desert?` (desert via `natural=sand|dune`, `landuse`…), `waterway=river|stream`, `place=city|town|village|island`, `boundary=administrative` (countries/states), forests `landuse=forest`/`natural=wood`, hotels/parks/fuel/EV above. Geometry + tags, `wikidata`/`wikipedia` links.
- **API/link:** https://wiki.openstreetmap.org/wiki/Overpass_API · main `https://overpass-api.de/api/interpreter` (POST Overpass QL, `[out:json][timeout:25]`, small bbox, `out center tags`); mirrors: kumi.systems, openstreetmap.fr (1,000/day), mail.ru — use as fallbacks, respect each policy.
- **Free quota:** Keyless. Fair use ~<10,000 queries/day and <1–5 GB/day per app (all users combined); regular use should be ~100× below; slot system → 429, capacity 502/504 common; since Apr 2026 generic User-Agent → 406 (browser sends Referer — check Referrer-Policy doesn't strip it). Cache per bbox/category in IndexedDB (v3, no bump), governor + backoff, never parallel hammer.
- **License:** **ODbL 1.0** — attribution "© OpenStreetMap contributors", share-alike for derivative databases. **CORS:** `*` reported Nov 2026 — browser-callable.
- **Price data:** Tag-only. **Next tap:** none. Build: query templates per GPS category + mirror failover + cache TTL.

### 5.4 Overture Maps — bulk places/base/divisions (no live API)
- **Coverage:** Places ~88M POIs Dec 2026 (hotels/lodging, fuel, parks categories), base (land/water/infrastructure, parks/beaches), divisions (countries/states/cities). Monthly GeoParquet on S3/Azure, STAC catalog, DuckDB range queries.
- **API/link:** https://docs.overturemaps.org/guides/places/
- **License:** Places CDLA-Permissive-2.0/Apache-2.0 (no OSM, no share-alike); base/divisions/transportation substantially OSM-derived **ODbL**. Keep themes separate in provenance.
- **Use:** Offline extract per region/category at build/refresh, ship compact tiles/JSON; not a runtime API. **Next tap:** none.

### 5.5 Wikidata SPARQL — RANK 2 enrichment (keyless)
- **Coverage/depth:** Named rivers (length, mouth, basin), lakes (area/depth), mountains (elevation, prominence), deserts/forests/islands, countries/states/cities (population, capital, flag, coordinates, inception), cross-IDs (GeoNames, GNIS, OSM relation). Best for info cards, not geometry.
- **API/link:** https://www.wikidata.org/wiki/Wikidata:SPARQL_query_service · endpoint `https://query.wikidata.org/sparql` GET/POST, `format=json`.
- **Free quota:** Keyless; **60s query timeout, 60s processing per 60s per UA+IP, 5 parallel, 30 error queries/min**, 429+Retry-After. Descriptive User-Agent required (browser: limited control — keep queries small, cache hard, one at a time). Backend migration 2026–27 may change endpoints.
- **License:** CC0 data. **CORS:** generally browser-usable (verify). **Next tap:** none. Build: pre-baked SPARQL per category with LIMIT + bbox via wikibase:box, cache results.

### 5.6 USGS GNIS — RANK 1 US named features (public domain)
- **Coverage/depth:** ~981,717 US features in 8 Dec 2026 national file: 232,591 streams, 190,922 populated places, 72,978 reservoirs, 70,353 lakes, 69,715 summits, valleys, springs, etc.; official name, class, state/county, coordinates, topo quad. US+territories+Antarctica names; no foreign names.
- **API/link:** https://www.usgs.gov/us-board-on-geographic-names/download-gnis-data · National Map staged products (TXT pipe-delimited / GDB / GPKG zip, national or by state, refreshed every other month); ArcGIS FeatureServer https://cartowfs.nationalmap.gov/arcgis/rest/services/geonames/FeatureServer?f=pjson (queryable, verify CORS/limits at wire time).
- **Free quota/key:** Download keyless; FeatureServer keyless (fair use). **License: public domain.**
- **Next tap:** none. Build: state extracts → compact index, or FeatureServer query by bbox/class.

### 5.7 REST Countries — RANK 1 country cards (keyless)
- **Coverage:** ~250 countries: names, ISO codes, capital, region, population, area, borders, currencies, languages, calling codes, timezones, coordinates, flags.
- **API/link:** `https://restcountries.com/v3.1/all?fields=name,cca2,capital,currencies,languages` (`fields` mandatory on /all, max ~10 fields), `/alpha/{code}`, `/name/{name}`.
- **Free quota:** Keyless, no formal rate limit; community-run (repo archived 2024, GitLab community) — **cache/bundle at build, runtime fetch only as refresh**, self-host fallback. **CORS:** browser-usable per common usage (verify).
- **Next tap:** none.

### 5.8 Open-Meteo Geocoding — city search (keyless, non-commercial free)
- **Coverage:** Global place search (GeoNames-based): name, admin1–4, country, lat/lon, population, timezone, elevation, feature code.
- **API/link:** `https://geocoding-api.open-meteo.com/v1/search?name=Berlin&count=10` · terms https://open-meteo.com/en/terms · pricing https://open-meteo.com/en/pricing
- **Free quota:** No key; **non-commercial only** free: <10,000/day, 5,000/hr, 600/min, 300,000/mo per IP/app (shared hosting Netlify/Vercel hits limits early). Commercial = paid customer endpoint. MTI6 earning ambition → flag: free use while non-commercial, licence decision before monetised launch. Data CC BY 4.0.
- **CORS:** Browser-callable. **Next tap:** none.

### 5.9 Copernicus Data Space Ecosystem — imagery/land-cover enrichment (free account)
- **Coverage/depth:** Sentinel-1/2/3/5P archive, land/marine/atmosphere services; useful for forest/desert/water extent, beach/coast imagery, dated satellite views — **not** a named-feature gazetteer, imagery is dated never "live".
- **API/link:** https://documentation.v1.dataspace.copernicus.eu/Quotas.html · register at dataspace.copernicus.eu; Sentinel Hub APIs, openEO, STAC/OData/S3.
- **Free quota (General user):** Sentinel Hub 10,000 requests/mo + 10,000 PU/mo (temporarily boosted PU reported), 300/min; openEO 10,000 credits/mo; download transfer 12 TB/30 days; OAuth client (1). No card for free tier.
- **Key:** Owner-tap account + OAuth client id/secret (secret shown once → secure paste, proxy only). **License:** Copernicus free/open data with attribution.
- **Rank: ENRICHMENT, later phase.** Next tap: only when a map-imagery lane needs it; Cesium already covers globe imagery.

**Geography 3+ check:** countries/states/cities = REST Countries + GeoNames + Open-Meteo + Natural Earth + Wikidata (5); rivers/lakes/mountains/islands = Natural Earth + OSM + GeoNames + GNIS(US) + Wikidata (5); forests/deserts = Natural Earth regions + OSM + GeoNames + Copernicus land cover (4, polygon precision varies — label).

---

## 6. A–Z completeness matrix (GPS categories)

| Category | Locations | Price/fee | Live status | Primary → fallback |
|---|---|---|---|---|
| Gas stations | ✅ OSM/Overture/AFDC alt-fuel | ❌ US NO_DATA; ✅ UK Fuel Finder; avg EIA/OilPrice | ❌ | OSM → Overture; avg EIA → OilPriceAPI |
| EV chargers | ✅ OCM/AFDC/OSM | ❌ NO_DATA (notes text only) | ❌ NO_DATA | OCM → AFDC → OSM |
| Hotels | ✅ OSM/Overture | ❌ live NO_DATA; test Hotelbeds/Duffel | ❌ | OSM → Overture; link-out Booking/Expedia |
| Hostels/motels/guest houses | ✅ OSM | ❌ NO_DATA | ❌ | OSM → Overture |
| Airbnb/Vrbo/Hipcamp stays | ❌ NO_DATA (no API) | ❌ NO_DATA | ❌ | Official link-out only |
| Campgrounds (federal) | ✅ RIDB/NPS | ❌ NO_DATA | ❌ NO_DATA | RIDB → NPS → OSM |
| Campgrounds (private) | ✅ OSM/Overture | ❌ NO_DATA | ❌ | OSM → Hipcamp link |
| National parks (US) | ✅ NPS | ⚠️ published fees | ⚠️ alerts/events | NPS → RIDB → OSM |
| Parks (global/local) | ✅ OSM/Overture | ⚠️ fee tag | ❌ | OSM → Overture → WDPA* |
| Protected areas (global) | ✅ OSM; WDPA* | ❌ | ❌ | OSM → Overture (*licence) |
| Beaches | ✅ OSM | ⚠️ fee tag | ⚠️ EU annual class; else NO_DATA | OSM → EEA → NPS/RIDB |
| Cities/towns | ✅ GeoNames/Open-Meteo/OSM/NE | n/a | n/a | Open-Meteo → GeoNames → OSM |
| Countries/states | ✅ REST Countries/NE/OSM/Wikidata | n/a | n/a | REST Countries → NE → Wikidata |
| Rivers/streams | ✅ NE/OSM/GeoNames/GNIS | n/a | ❌ flow NO_DATA here | NE → OSM → GeoNames |
| Lakes/reservoirs | ✅ NE/OSM/GeoNames/GNIS | n/a | ❌ | NE → OSM → GNIS |
| Mountains/peaks/ranges | ✅ NE/OSM/GeoNames/GNIS/Wikidata | n/a | n/a | NE → OSM → Wikidata |
| Forests | ⚠️ NE regions/OSM wood/GeoNames | n/a | ❌ | OSM → NE → Copernicus |
| Deserts | ⚠️ NE regions/GeoNames/OSM sand | n/a | ❌ | NE → GeoNames → OSM |
| Islands | ✅ NE/OSM/GeoNames/Wikidata | n/a | n/a | NE → OSM → GeoNames |
| Oceans/seas/bays | ✅ NE marine/OSM | n/a | ❌ | NE → OSM → Wikidata |

---

## 7. Owner-tap queue (one by one, in value order — no sign-ups by Muse)

1. **EIA** — free key, gas/diesel averages. Register → email key → paste in MTI6 → TEST LIVE.
2. **OpenChargeMap** — free app key, global EV.
3. **NLR/AFDC** (developer.nlr.gov) — free key, US/CA EV + alt-fuel. (Note new domain.)
4. **NPS** — free key, parks/campgrounds/alerts/fees.
5. **RIDB/Recreation.gov** — free key, federal campgrounds/facilities.
6. **GeoNames** — free username + enable web services toggle.
7. **Hotelbeds evaluation** — free test keys 50/day (TEST label only).
8. **Duffel test** — free test token (synthetic; live = separate business ruling).
9. **OilPriceAPI free** — 50/day benchmarks (stop if card demanded).
10. **Protected Planet token** — only after owner licence ruling (non-commercial).
11. **Copernicus** — only when imagery lane needs it.
12. **GOV.UK Fuel Finder** — only if owner wants UK station prices + One Login.
- **No tap / link-out only:** GasBuddy, AAA, Booking, Expedia, Airbnb, Vrbo, Hipcamp, ChargePoint, PlugShare, HERE fuel, TomTom fuel, Amadeus (closed), CollectAPI (paid; trial only on ruling).
- Keyless build-now: OSM/Overpass, Natural Earth, REST Countries, Open-Meteo Geocoding, Wikidata, GNIS download, EEA download, Overture extracts.

## 8. Build notes / quota governor
- Cache everything slow: countries/Natural Earth/GNIS/EEA bundled or long-TTL; OSM bbox+category cache; GeoNames/Wikidata per-feature cache; EIA weekly; OCM/AFDC daily-ish; NPS alerts hourly max.
- Governor per provider: token bucket under stated quota, backoff on 429, mirror failover for Overpass, hard stop at free cap (never auto-upgrade, never card).
- Provenance label on every pin/card: source + date + DISCOVERED/VERIFIED + price state (LIVE/TEST/AVERAGE/NO_DATA). Average price must never render as station price. Test hotel price must never render without TEST label.
- Attribution footer/credits: OSM ODbL, GeoNames CC BY, EEA CC BY, Natural Earth public domain (credit anyway), EIA/NPS/RIDB/GNIS US gov, OCM contributors, REST Countries, Wikidata CC0, Copernicus if used.
- Secrets: all keys owner-pasted, proxy/local only, never repo/frontend bundle/logs/memory. Header-key APIs (OCM/NPS/RIDB/Hotelbeds/Duffel/OilPrice/CollectAPI) cannot be called safely direct-from-browser with a shared key.

## 9. Sources (accessed 25–26 Dec 2026)
GasBuddy no-API/terms: https://hproxy.com/blog/proxies-for-gasbuddy · AAA: https://gasprices.aaa.com/state-gas-price-averages/ · EIA: https://www.eia.gov/developer/ · OilPriceAPI: https://www.oilpriceapi.com/pricing · CollectAPI: https://collectapi.com/guides/gas-prices-api-python-javascript · HERE fuel pricing: https://placematic.com/here-location-services/here-pricing/ · TomTom fuel: https://docs.tomtom.com/fuel-prices-api/documentation/product-information/introduction · UK Fuel Finder: https://www.gov.uk/guidance/access-the-latest-fuel-prices-and-forecourt-data-via-api-or-email · OCM spec: https://raw.githubusercontent.com/openchargemap/ocm-docs/master/Model/schema/ocm-openapi-spec.yaml · AFDC: https://developer.nlr.gov/docs/transportation/alt-fuel-stations-v1/ (via Dec-2026 checks) · PlugShare: https://tray.ai/connectors/plugshare-integrations/ · Booking/Expedia gates: https://parallel.ai/articles/hotel-search-api · Amadeus closure: https://www.adivaha.com/amadeus-api-cost.html · Hotelbeds: https://developer.hotelbeds.com/documentation/getting-started/ · Duffel: https://www.travelquay.com/blog/best-travel-apis/ · Airbnb: https://hosttools.com/blog/short-term-rental-tools/airbnb-api-access/ · Hipcamp: https://www.integuru.com/integrations/hipcamp · RIDB: https://ridb.recreation.gov/ · NPS: https://nps.gov/subjects/developer/guides.htm · WDPA: https://api.protectedplanet.net/documentation · EEA bathing: https://www.eea.europa.eu/en/datahub/datahubitem-view/c3858959-90da-4c1b-b9ca-492db0e514df · Natural Earth: https://www.naturalearthdata.com/downloads/10m-physical-vectors/ · GeoNames: https://www.geonames.org/export · Overpass: https://wiki.openstreetmap.org/wiki/Overpass_API · Overture: https://docs.overturemaps.org/guides/places/ · Wikidata: https://www.wikidata.org/wiki/Wikidata:SPARQL_query_service · GNIS: https://www.usgs.gov/us-board-on-geographic-names/download-gnis-data · Open-Meteo terms: https://open-meteo.com/en/terms · Copernicus quotas: https://documentation.v1.dataspace.copernicus.eu/Quotas.html

---

# W4 — Trains + Flights providers for MTI6 GPS (routes, moving models, best price)

**Verified:** 25 Dec 2026 via browser.search/open (official pages opened: MTA, OurAirports, FlightAware AeroAPI, National Rail; other quotas from provider pages as indexed/crawled Dec 2026 — re-check at signup, quotas change).
**Rules applied:** Scraping **OFF** (incl. SERP/scraper vendors reselling Google Flights/Skyscanner/Trainline/Omio pages — excluded, not listed as providers). Keys = **owner-tap only**, never in frontend/GitHub/IndexedDB/localStorage/logs (MTI6 secret wall) → every keyed API needs a server/proxy or owner-local key store; a browser-direct keyed call is a **NO**. Free/no-card first. **3+ providers per function** where they honestly exist; where they don't, said plainly. No booking/payment execution — prepare + official link, owner taps/pays.

---

## 0. The honest headline (read first)

1. **Moving planes, real: YES, free, keyless.** adsb.lol + adsb.fi + OpenSky = 3 independent ADS-B networks. This is the strongest function in this lane.
2. **Moving trains, real GPS: only where the operator publishes VehiclePositions.** Most rail realtime is **TripUpdates** (predicted arrival/departure per stop), *not* GPS. A dot gliding between stations from TripUpdates/schedule is **interpolation = SIMULATED position on a real trip** — must be labelled as such, never "LIVE GPS".
3. **Best price, live, free, universal: DOES NOT EXIST in Dec 2026.** Amadeus self-service **shut down 17 Jul 2026** (keys disabled); Skyscanner partner-only (100k+ MAU); Kiwi Tequila invitation-only since May 2024; Google Flights has **no public API** (QPX Express ended 10 Apr 2018); Trainline/Omio/Rome2Rio partner/sales only. The only self-serve live-fare API is **Duffel** (test free/fake; live = business verification + per-order fees). Free real prices = **cached** (Travelpayouts, 48h–7d old) or **official-site links** the owner opens. Anything else claiming free live fares is scraping — OFF.
4. **Amtrak live position has no official public API.** Static GTFS is official/free; live positions come from unofficial community mirrors (Amtraker / decrypted Track-a-Train). Usable, but label **UNOFFICIAL**.
5. **CORS:** assume **no CORS** on every live API below unless proven at build time (adsb.lol/adsb.fi explicitly none). MTI6 is a static Netlify app → plan a tiny caching proxy (Netlify Function) for keyed/quota'd feeds, or accept keyless-only direct calls where CORS allows. Never ship a key to the browser to "fix" CORS.

### Labelling law for every moving model (apply platform-wide)

| Label | Meaning | Example |
|---|---|---|
| `LIVE · measured HH:MM:SS` | Real reported position, age shown | ADS-B lat/lon, GTFS-RT VehiclePosition |
| `LIVE · predicted` | Real trip, operator-predicted stop times; dot interpolated along route shape between stops | MTA/SNCF/DB/Darwin TripUpdates |
| `SCHEDULED · simulated` | Timetable only, dot interpolated, no realtime confirmation (incl. Duffel test fares, paper trains) | Amtrak GTFS-only, SNCF Transilien |
| `CACHED PRICE · seen <date>` | Real fare someone saw, not bookable-guaranteed | Travelpayouts |
| `STALE` / `NO_DATA` / `NOT_CONNECTED` | Feed old/empty/no key — show age, never $0, never fake dot | quota exhausted, 429 |

Dead-reckoning rule (planes): extrapolate by heading/ground-speed for **≤60s** past last report, fade after, drop at >5 min without report. Trains: interpolate **along shapes.txt geometry** (not straight lines), speed from segment schedule ± delay; freeze + `STALE` if no update >10 min (subway) / >30 min (long-distance).

---

## 1. FLIGHTS — live positions (3+ keyless ✅)

| # | Provider | Coverage / depth | API / link | Free quota | Key / owner-tap | Licence | Scraping | CORS | Price vs position | Rank / next tap |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **adsb.lol** | Global volunteer ADS-B, unfiltered; lat/lon/alt/speed/heading/reg/type/callsign; daily history files | `https://api.adsb.lol/v2` e.g. `/v2/lat/{lat}/lon/{lon}/dist/{nm}`, `/callsign/`, `/hex/` — docs via https://avioadsb.org/docs/blog/2026-11-26-free-adsb-api-comparison | **500 req/day/IP no key**; free key 1,000/day; feeder 7,200/day | Optional free key (owner-tap if wanted) | **ODbL 1.0** — commercial OK w/ attribution + share-alike | No, official API | **None** → proxy/cache | Position only, no fares, no origin/dest | **PRIMARY.** No tap needed to start (proxy). Best coverage in Nov 2026 NYC-box test (29/31 aircraft) |
| 2 | **adsb.fi** | Global volunteer ADS-B, v2-compatible; radius ≤250 NM, hex/callsign/reg/squawk/mil | `https://opendata.adsb.fi/api/v3/lat/{lat}/lon/{lon}/dist/{nm}` — http://github.com/adsbfi/opendata | **1 req/sec/IP** public (generous; errors count, abuse = IP block) | None | **Personal, non-commercial only**, cite + link adsb.fi | No | **None** → proxy | Position only | **SECONDARY/failover.** Licence blocks commercial use — flag if MTI6 monetises |
| 3 | **OpenSky Network** | Global research ADS-B; state vectors, tracks, flights; thinner US coverage in tests | `https://opensky-network.org/api/states/all?lamin&lomin&lamax&lomax` — https://github.com/openskynetwork/opensky-api/blob/HEAD/docs/free/rest.rst | Credits/day: **400 anon / 4,000 registered / 8,000 feeder**; 1–4 credits/call by bbox area; 10s anon / 5s auth resolution | Free account = OAuth2 client-credentials (owner-tap) for 4,000 | **Non-profit research/education only**; commercial needs written licence | No | Restricted origins → proxy | Position + tracks, no fares | **TERTIARY + history.** Small bbox only (1 credit); anon = smoke test, not a running feed |
| 4 | airplanes.live | Global unfiltered | `https://api.airplanes.live/v2` | **Free API taken down Aug 2026** (bot abuse); feeders/paid from $25/mo | Paid/feeder | Non-commercial free tier gone | No | n/a | Position | **EXCLUDED** — do not build on old tutorials |
| — | adsbdb (callsign→route) | Callsign → origin/destination airport lookup, free/keyless per community docs | `https://api.adsbdb.com/v0/callsign/{callsign}` | Unpublished | None | Unverified | No | Unverified | Route label only | Optional garnish; treat missing route as normal, never invent origin/dest |

**Quota maths (month coverage):** adsb.lol 500/day ≈ 1 poll/2.9 min for one viewport — **not** 24/7 smooth. Design: poll only when map open + viewport-scoped radius, 15–30s cadence while watching, cache/share via proxy so all viewers = 1 upstream call, dead-reckon between polls. Rotate adsb.lol → adsb.fi (1/s) → OpenSky (small bbox) on 429. That is the 3-provider governor; do **not** create duplicate accounts/IPs to evade quotas.

## 2. FLIGHTS — status / schedules (keyed, owner-tap)

| # | Provider | Coverage / depth | API / link | Free quota | Key / owner-tap | Licence | CORS | Price vs position | Rank / next tap |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **AirLabs** | Global status, schedules, airports/airlines, live flights w/ position fields; no fleets/routes/alerts on free | `https://airlabs.co/api/v9/flights` — https://www.airlabs.co/ | **1,000 queries/mo free**, no card reported; Developer $49/mo 25k | **Owner-tap signup**; key as `api_key` param — server-side only (response may echo key: strip before client) | Free = **personal use**; commercial on paid | Proxy required | Status+position, **no fares** | **PRIMARY status.** Next tap: owner creates free account |
| 2 | **FlightAware AeroAPI** | Deepest: 60+ endpoints, status/tracks/positions, history to 2011 (paid tiers), alerts (paid) | https://www.flightaware.com/commercial/aeroapi/ (opened 25 Dec) | **Personal: no minimum, first $5/mo free** ($10 feeders), 10 result-sets/min; Standard $100/mo min | Owner-tap; **card risk**: per-query billing past $5 — set hard internal cap, stop at quota, never auto-spend | Personal = **personal/academic only** | Proxy required | Status+position, no fares | **SECONDARY / quality check.** Only if owner accepts billing-account signup; quota governor mandatory |
| 3 | **AviationStack** (APILayer) | Global status, terminals/gates/delays, `live` lat/lon on some flights; history/schedules/routes paid-only | https://aviationstack.com/pricing · https://apilayer.com/products/aviationstack/ | **100 req/mo free**, no card/no overage on free (APILayer); Basic $49.99/mo 10k | Owner-tap signup | Free = **non-commercial** | Proxy required | Status (+sparse position), no fares | **TERTIARY.** 100/mo ≈ 3/day — lookup-on-tap only, never polling |

## 3. FLIGHTS — fares / best price (the hard truth)

| Provider | Status Dec 2026 | Free quota | Key / tap | What MTI6 may honestly show |
|---|---|---|---|---|
| **Duffel** | **Only self-serve live fare+booking API.** 300+ airlines, NDC. https://www.travelquay.com/blog/best-travel-apis/ | Test mode free/no card (**fake** Duffel Airways ZZ data = `SIMULATED`); live: **$3.00/confirmed order + 1% Managed Content + $2/ancillary + $0.005/search beyond 1,500:1 search:book** | Owner-tap signup for test token; live needs business verification + balance/card | Rank **#1 for real fares IF owner ever approves live mode** (reserved gate: financial). Until then test-mode only, labelled simulated. Search-only use risks excess-search fees — cap searches |
| **Travelpayouts / Aviasales** | Affiliate cached-price API, free to registered affiliates. https://support.travelpayouts.com/hc/en-us/articles/203956163-Aviasales-Data-API | Free token; live-search API needs 50k MAU | Owner-tap affiliate signup + token (server-side) | Rank **#2**: `CACHED PRICE · cheapest seen last 48h, cache ≤7d`, "from $X — tap to check live", affiliate link out. Never "live price" |
| **Google Flights** | **No public API** (QPX ended 2018). https://flightbyte.dev/guides/google-flights-api | — | — | Rank **#3 = official link only**: prefilled search link owner taps; MTI6 shows no price until owner returns. Scraping/SERP vendors = **OFF** |
| Amadeus | Self-service **decommissioned 17 Jul 2026**, keys disabled; Enterprise by contract. https://apihiver.com/blog/amadeus-api-alternatives | None | Sales contract | **EXCLUDED.** Kill any plan/tutorial assuming free Amadeus keys |
| Skyscanner | Partner-only Travel API, case-by-case, ~100k+ MAU, revenue share. https://parallel.ai/articles/flight-search-api | None | Application | Official link only; affiliate widgets if ever eligible (5k uniques) |
| Kiwi Tequila | Invitation-only since May 2024. https://media.kiwi.com/articles-and-interviews/better-for-business-kiwi-com-takes-a-new-approach-to-partnerships/ | None (free MCP for assistants exists — not a product REST API, do not build on it) | Invite | Official link only |

**Best-price UX that is honest today:** route card = Travelpayouts cached "from" price (dated) + Duffel-test/simulated clearly separated + one-tap official checks (Google Flights / Skyscanner / Kiwi / airline). "Best" = best *cached seen*, never guaranteed bookable.

## 4. Airports / route geometry (reference layer)

| Provider | Depth | Link | Quota/key | Licence | Use |
|---|---|---|---|---|---|
| **OurAirports** | ~86k airports/airfields, IATA/ICAO, lat/lon, type, scheduled-service flag; runways/freq/navaids; nightly CSV | https://ourairports.com/data/ (opened 25 Dec; airports.csv modified 25 Dec 2026) | Free, no key, bulk CSV (~12.8 MB) | **Public domain**, no accuracy guarantee | **PRIMARY.** Filter `scheduled_service=yes` + large/medium for map; bundle trimmed subset at build, refresh monthly. Credit appreciated |
| OpenFlights | Airports/airlines/routes (historic) | — | Free | ODbL share-alike | Secondary only; stale routes — never present as current network |
| AirLabs/AviationStack airports | Reference endpoints | §2 | Counts vs quota | Personal/non-commercial free | Lookup-on-tap cross-check, not bulk |

Flight route lines: great-circle arc origin→dest is **geometry, not flown path** — label `route (approx)`. Real track only from ADS-B history/AeroAPI track.

---

## 5. TRAINS — discovery layer (find every feed, A–Z)

| # | Provider | Coverage / depth | API / link | Free quota | Key / tap | Licence | Rank |
|---|---|---|---|---|---|---|---|
| 1 | **Mobility Database** (MobilityData, GTFS spec steward) | Catalog of **8,204 feeds** (Dec 2026 test: 4,799 GTFS, 2,123 GTFS-RT, 1,282 GBFS, 99 countries) w/ licence + auth type per feed | Catalog CSV no-key: `files.mobilitydatabase.org/feeds_v2.csv`; API `https://api.mobilitydatabase.org/v1/` — https://mobilitydatabase.org/faq | Free; API needs free account/refresh token | Owner-tap only if API wanted; CSV needs none | Catalog metadata **CC0**; **each feed keeps agency licence** | **PRIMARY discovery.** Build feed registry from CSV; check licence+auth per feed before wiring |
| 2 | **Transitland** (Interline) | Aggregated GTFS/GTFS-RT/GBFS: operators/routes/stops/departures, feed archive, routing | `https://transit.land/api/v2/rest/` | Free Explorer ~**10,000 REST/mo**, GraphQL paid-only (~$200+/mo) | Owner-tap free key | Free tiers **non-commercial** | **SECONDARY.** Normalized departures save per-agency parsing; quota = cache hard |
| 3 | Direct agency GTFS/GTFS-RT | Source of truth per operator (§6) | Per agency | Free | Mostly none; some free key | Per agency | **TERTIARY/fallback** and the actual data path — aggregators point here |

## 6. TRAINS — operator feeds (position vs prediction, honestly)

| Operator | Static (routes/shapes/stops) | Realtime | Moving dot truth | Quota / key / licence | Price | Rank / next tap |
|---|---|---|---|---|---|---|
| **MTA (NYC subway, LIRR, Metro-North)** | GTFS: subway regular + supplemented (hourly, 7-day changes), LIRR/MNR (7–10-day changes). https://www.mta.info/developers (opened 25 Dec) | GTFS-RT TripUpdates + alerts, custom NYCT/LIRR/MNR protobuf extensions; **accounts/keys no longer required** for subway/rail/alerts; Bus Time needs free key | TripUpdates = `LIVE · predicted`, dot interpolated along shape. Do not claim GPS | Free; feeds free to use, logos/maps need licence; lag notice if >1 min behind | No fares in feed (flat fare known ≠ feed price) | **PRIMARY (home turf).** No tap. Proxy+protobuf decode, poll ~30s, cache |
| **Amtrak (US national)** | **Official GTFS** `https://content.amtrak.com/content/gtfs/GTFS.zip` — 65 routes, service to Dec 2027 (Mobility DB, 25 Dec 2026: https://mobilitydatabase.org/feeds/gtfs/mdb-11); no fares in feed; FOIA Jan 2026: no licence restriction if driving Amtrak engagement | **No official public GTFS-RT.** Live via unofficial **Amtraker** (`api.amtraker.com/v3/trains`, ODC-By 1.0, community mirror of Track-a-Train) / Transitdocs GTFS-RT / catenarytransit decryptor https://github.com/catenarytransit/amtrak-gtfs-rt | Amtraker lat/lon = `LIVE · measured (UNOFFICIAL source)`; GTFS-only = `SCHEDULED · simulated` | GTFS free/no key; Amtraker free/no key, be gentle (poll ≥60s, cache) | **Official link only** (amtrak.com booking); no fare API | **PRIMARY US rail.** Next tap: none. Fallback chain Amtraker → Transitdocs → schedule-simulated, label each |
| **Deutsche Bahn (DE)** | StaDa station data; Timetables→**OpenBoards** successor (Timetables: no new subscriptions since Nov 2026, off mid-2027 — do not start on it) | Departure/arrival boards w/ delays/changes, ~18h horizon | `LIVE · predicted` board data, no GPS dot | DB API Marketplace free account; Client ID+Secret, subscribe per API; Free plan ~60 req/min; data **CC BY 4.0** | No fares via open APIs; bahn.de link | **EU #1.** Owner-tap: marketplace account + subscribe OpenBoards/StaDa/FaSta |
| **SNCF (FR)** | GTFS via transport.data.gouv.fr / data.sncf.com | **GTFS-RT TripUpdates+Alerts, no token, Licence Ouverte** (TER/TGV/Intercités; vehicle positions **not published**); Navitia API `api.sncf.com/v1/coverage/sncf` realtime TGV/OUIGO/Intercités/TER/Lyria/Eurostar, **Transilien timetable-only** | `LIVE · predicted`; Transilien `SCHEDULED · simulated` | GTFS-RT free/no key; API token free by email form, **5,000 req/day** (form reported down since late Oct 2026 — fallback contact.api@sncf.fr) | No fares; SNCF Connect link | **EU #2.** Start keyless GTFS-RT; owner-tap token later |
| **UK National Rail / Darwin (GB)** | Knowledgebase XML, timetable/fares data (production fares need licence) | **Darwin** = official predictions/platforms/delays/cancellations via **Rail Data Marketplace** (old OpenLDBWS portal retired early 2026); LDBWS Public free tier reported **100k calls/mo**; OJP journey/fares SOAP = formal licence. https://www.nationalrail.co.uk/developers/ (opened 25 Dec) | `LIVE · predicted` boards; no GPS | Free RDM account + subscribe product, consumer key; attribution "Powered by National Rail Enquiries" | Fares only via licensed OJP / official link | **EU #3.** Owner-tap: RDM account (UK-org-oriented form — may friction) |
| Trainline | 280+ EU/UK carriers search/book/aftersales | Global API partner-only, sales-led, ~12-wk integration, no public price/sandbox; affiliate = links only. https://wield.run/apis/trainline | — | Partner contract | Real fares **inside partner product only** | **Official link only.** Scraping terms-prohibited — OFF |
| Omio | EU train/bus/flight (+Rome2Rio group) | Search/Booking API = affiliate/partner programme; no public self-serve API | — | Partner | Fares in partner product only | **Official link only** |
| Rome2Rio | Global multimodal route ideas | Legacy API v1.4: **no live prices/airfares even with access**; no open signup/price found 23 Dec 2026; current partner offer = listing/widget/ads. https://www.adivaha.com/rome2rio-partner-api.html | — | Ask company | Indicative only | **Official link / route-idea only.** Never a price source |

**Train best-price truth:** no free live rail-fare API for US/EU/UK at MTI6's scale. Show: schedule + realtime delay (free, above) + `NO_DATA` price + official booking link (Amtrak / DB / SNCF Connect / National Rail / Trainline / Omio). Published fare tables (UK RSP, GTFS Fares v2 where agencies publish) = static reference, label with validity date, never "best price today".

## 7. Recommended stack (3+/function, month coverage, $0)

| Function | Primary | Secondary | Tertiary / fallback | Governor |
|---|---|---|---|---|
| Plane positions | adsb.lol (keyless) | adsb.fi 1/s | OpenSky small-bbox | Viewport-only, map-open-only, 15–30s, proxy cache, dead-reckon ≤60s, rotate on 429 |
| Flight status | AirLabs 1k/mo | AeroAPI $5 free (capped) | AviationStack 100/mo | Lookup-on-tap only; cache 5 min; hard stop at quota |
| Flight fares | Travelpayouts cached (dated) | Duffel test=simulated / live if owner approves gate | Official links (Google/Skyscanner/Kiwi/airline) | Never label cached/test as live; search cap vs Duffel ratio |
| Airports | OurAirports PD bulk | AirLabs lookup | OpenFlights (stale-flagged) | Build-time bundle, monthly refresh |
| Train discovery | Mobility DB CSV (CC0) | Transitland free REST | Direct agency | Registry checked per-feed licence/auth |
| Train moving (US) | MTA GTFS-RT (predicted) + Amtrak GTFS | Amtraker unofficial GPS | Schedule-interpolated simulated | Poll 30s MTA / 60s+ Amtrak, shape interpolation, age labels |
| Train moving (EU/UK) | SNCF GTFS-RT keyless | DB OpenBoards (key) | Darwin RDM (key) | Board/prediction model, no fake GPS |
| Train fares | Official links | Static fare tables where licensed | `NO_DATA` | No scraping, no invented price |

**Owner-tap queue (one by one, in order):** 1) AirLabs free key → 2) Travelpayouts affiliate token → 3) OpenSky free account (OAuth2) → 4) Transitland free key → 5) DB Marketplace (OpenBoards/StaDa) → 6) SNCF token → 7) Rail Data Marketplace Darwin → 8) Duffel test token (live = separate financial gate) → 9) FlightAware AeroAPI **only** if owner accepts per-query billing account. Keyless now: adsb.lol, adsb.fi, OpenSky-anon, OurAirports, Mobility CSV, MTA, Amtrak GTFS, Amtraker, SNCF GTFS-RT.

**Build warnings:** GTFS-RT = protobuf binary (needs decoder + MTA custom extensions); static+RT must join on matching trip_ids/feed version; vehicle-position timestamps can lag minutes — show measurement age, not fetch time; keyed APIs via proxy only (secret wall + CORS + quota sharing); non-commercial licences (adsb.fi, OpenSky, AirLabs/AviationStack/Transitland free) must be re-checked before any monetisation; Amadeus/airplanes.live/Timetables-old/OpenLDBWS-old tutorials are **dead doors** — do not code to them.

---

# W5 — EXCHANGES / OPPORTUNITIES / EARNING + ADDRESS INFRASTRUCTURE
**MTI6 GPS providers research · 2026-12-25 EST · Research only, no repo edits**
**Rules applied:** Scraping OFF_UNTIL_OWNER_RULING · keys = owner-tap only · free/no-card first · 3+ providers/function · `CAN_EXECUTE=false` prepare-only · DISCOVERED ≠ VERIFIED ≠ SUPPORTED ≠ TRANSACTIONALLY_AUTHORIZED · UNKNOWN/NO_DATA never $0 · no joining/signing/buying as owner.
**Verification:** `browser.search` + `browser.open` Dec 2026 (CoinGecko docs, WFE membership, Overture places opened live; rest search-verified against provider/comparison pages dated Sep–Dec 2026). Quotas/prices move — re-verify at tap time. CORS marked UNKNOWN unless a source stated it; never assume browser-callable — default design is server/proxy or cached snapshot, key never in frontend bundle.

---

## 0. Verdict stacks (3+ per function)

| Function | Rank 1 (build first) | Rank 2 | Rank 3 | Rank 4 / link-only |
|---|---|---|---|---|
| Crypto exchange directory | CoinGecko `/exchanges` (keyless/Demo) | CoinPaprika `/exchanges` (keyless) | CoinMarketCap (keyless public + Basic key) | DexPaprika (DEX), venue public APIs (Binance/Kraken) |
| Stock exchange directory | WFE member list (curated snapshot, link-out) | TwelveData exchanges/reference (key) | Finnhub exchange/symbol (key) | Alpha Vantage listing status (key, tiny quota) |
| Stock/crypto prices for pins | TwelveData 800/day | Finnhub 60/min | Alpha Vantage 25/day (daily job only) | CoinGecko/CMC for crypto |
| Business-for-sale | **Official link-out only** (BizBuySell/BizQuest) — no API, scraping prohibited | SBA loan/franchise public data (context, not listings) | Census/ACS + Overture places (area context) | LoopNet/CoStar link-out only |
| Franchise | SBA Franchise Directory + FDD Item 7 discipline | BizBuySell franchise link-out | FTC Franchise Rule guidance | Franchisor official pages (link-out) |
| EV charging places | AFDC/NLR API (free key, US/CA) | Open Charge Map (free key, global, `opendata=true`) | OSM Overpass `amenity=charging_station` (ODbL) | Network host pages: Blink/ChargePoint/EVgo link-out |
| EV invest/host | Blink host models (published fees) | EVgo turnkey host | ChargePoint host | Tesla Supercharger for Business — all prepare-only, owner signs |
| Earning places | Official-link catalog only (no auto-join, no balance claims) | Honeygain (already joined Dec 19, payout unconfirmed) | Gig official pages (owner tap each) | Mining catalog DISCOVERED-only, Kryptex last |
| Address points (bulk) | OpenAddresses (per-source license filter) | Overture Addresses+Places (GeoParquet) | National registers (country plug-ins) | OSM address nodes (ODbL) |
| Geocode / reverse / autocomplete | Photon public fair-use → self-host | Nominatim public 1 req/s (no autocomplete/bulk) → self-host | Pelias self-host (OSM+OA+WOF+GeoNames) | Census Geocoder (US, keyless, no CORS); national geocoders |
| Address parse/normalize | libpostal (MIT, offline, server-side) | Pelias Parser (MIT, JS) | Provider structured fields | — |
| Location code (share a pin) | Plus Codes / Open Location Code (Apache-2.0, offline, free) | lat/lon + what3words link-out | what3words API (paid for conversion — AVOID free tier) | — |

**Headline traps:** (1) BizBuySell + LoopNet have **no public API and prohibit scraping** — any "API" for them is a third-party scraper = OFF. Link-out cards only, prices NO_DATA in-app. (2) Free stock APIs are **personal/internal/non-display** licensed — MTI6 showing prices to owner-only is the defensible posture; public display needs paid/display rights or owner ruling. (3) what3words free API = AutoSuggest only, **no conversion** — Plus Codes win. (4) Nominatim public ≠ autocomplete/bulk. (5) OpenAddresses/Overture/OCM licenses are **per-source** — filter + attribution manifest is mandatory, not optional.

---

## 1. EXCHANGES — crypto directories

### 1.1 CoinGecko — Rank 1 crypto directory
- **Coverage/depth:** 1,500+ exchanges claimed, CEX+DEX+derivatives; `/exchanges/list` (id+name, incl. derivatives, active/inactive filter, 5-min cache, no pagination), `/exchanges` (country etc.), `/exchanges/{id}` (+top-100 tickers), `/exchanges/{id}/tickers`, `/volume_chart`. No street address/HQ coordinates in list payload — GPS pin = city/country level only, label `CITY_LEVEL`, never invent HQ pin.
- **API/link:** https://docs.coingecko.com/demo/reference/exchanges-list · https://docs.coingecko.com/demo/reference/exchanges-overview · endpoint `https://api.coingecko.com/api/v3/exchanges/list`
- **Free quota/key:** Demo $0, no card, 10,000 credits/mo, 30 calls/min (pricing page; one Sep-2026 comparison says 100/min — treat 30 as governing, verify at tap), 1 key, header `x-cg-demo-api-key`. Keyless public route also documented but unstable/lower.
- **License/scraping/CORS:** Attribution required on Demo; not a commercial license. API only, no scraping. CORS: UNKNOWN — proxy/cache server-side, key out of frontend.
- **Price:** Demo $0; Basic $35/mo (avoid).
- **Next tap:** Owner creates Demo key (one tap) → paste into MTI6 key vault → TEST LIVE `/exchanges/list` count. Until then: keyless attempt or NO_DATA.

### 1.2 CoinPaprika + DexPaprika — Rank 2 (keyless depth)
- **Coverage:** 350+ CEX exchanges, 10–12k+ assets (free capped 2,000 assets, 5–10-min refresh); DexPaprika separate: 500k+ onchain tokens, 30+ networks.
- **API/link:** https://docs.coinpaprika.com/cli (exchanges/exchange/exchange-markets commands mirror REST) · https://coinpaprika.com/education/best-crypto-api-2026
- **Free quota/key:** 20,000 calls/mo, **no key**, 10 req/s/IP; DexPaprika 10,000/day no key (figures vary 10k/day vs 100k/mo across pages — verify live).
- **License:** **Personal use only** free; commercial from $99/mo Starter; "Powered by CoinPaprika" credit required. Owner-only display + credit; flag license in UI footer.
- **CORS/scraping:** UNKNOWN / API only. **Price:** $0 free. **Next tap:** none — wire keyless now, label PERSONAL-USE-FREE.

### 1.3 CoinMarketCap — Rank 3 (commercial-from-free, exchange endpoint gated)
- **Coverage:** 900–978 active exchanges, 114k+ market pairs (Sep 2026); 7 exchange endpoints (metadata, volume, pairs, reserves).
- **API/link:** https://coinmarketcap.com/academy/article/best-free-crypto-api-in-2026-free-tier-comparison · keyless public API base `https://pro-api.coinmarketcap.com/public-api` (18 standard + 17 DEX endpoints, shared IP pool, GET only)
- **Free quota/key:** Basic $0 no card, 15,000 credits/mo, 50 req/min, 1 key, 1-yr daily/1-mo intraday history. **Catch:** `/v1/exchange/listings/latest` production access is higher-tier; lower plans get limited daily previews (5/day/endpoint reported) — directory depth on free is NOT guaranteed.
- **License:** Commercial use from free Basic (1 product, ≤100k users) — best license of the three. CORS UNKNOWN, proxy it.
- **Price:** Basic $0; Builder $29/mo annual (avoid unless owner rules).
- **Next tap:** Owner Basic key tap; TEST LIVE exchange endpoint first — if preview-only, keep CoinGecko primary and CMC for prices/indices (Fear&Greed etc. keyless).

### 1.4 Venue public APIs + Coinranking (Rank 4)
- Binance/Kraken public market data: keyless, venue-only, weight/IP limits — good for "this exchange's tickers" depth card, useless as directory. License = venue terms. No keys, never authenticated/trading keys (CAN_EXECUTE=false).
- Coinranking: free 20k credits/mo no card, `/exchanges`, 5 req/s — viable Rank 3b if CMC gating bites. https://coinranking.com/api/features/coinmarketcap-api-alternative
- **GPS note for all:** exchange "location" is HQ city/country metadata at best. Pin = DISCOVERED city centroid, `precision=CITY`, source+date on card. No fabricated street pins.

## 2. EXCHANGES — stock / traditional

### 2.1 WFE (World Federation of Exchanges) — Rank 1 directory truth
- **Coverage:** >250 exchanges+CCPs represented; member/affiliate A–Z list with official site links (B3, Bahrain, Baku, Bermuda, Bursa Malaysia, Egyptian, HKEX, Indonesia, ICE, JPX, JSE, KASE, KRX, Luxembourg, Malta, Muscat, OCC, PSX, Palestine, PSE, Qatar, VNX, Warsaw, Zhengzhou + affiliates Abaxx, BODIVA, BIVA, CTSE, DGCX, DCSX, JSE Jamaica, NEEQ, NEPSE, Rwanda, etc.). Statistics database is member-gated.
- **API/link:** **No public API.** https://www.world-exchanges.org/membership/membership-overview
- **Free/key/license/scraping:** Free to browse/link; do NOT scrape the list into a redistributed dataset — curate a small MTI6 snapshot manually (name, country, city, official URL) with source credit + date, or link-out. That's editorial curation, not automated collection.
- **Price:** $0. **CORS:** n/a. **Next tap:** none. Build: curated JSON (top ~60 by market cap + owner picks), `VERIFIED_DIRECTORY` label, city-level pins.

### 2.2 TwelveData — Rank 1 prices/reference (key)
- **Coverage:** Global equities/ETFs/forex/crypto, reference data incl. exchanges; time_series 1 credit/symbol.
- **Free:** Basic $0, 8 credits/min, **800/day**, real-time US. **License: internal non-display only, not commercial** — owner-only posture, display rights = paid Venture-tier. Paid Grow $29/mo (avoid).
- **Key:** owner-tap free key. CORS UNKNOWN → proxy. Scraping n/a (API).
- **Next tap:** owner key → TEST LIVE quote + exchange reference. Quota governor: cache daily, 800/day ≈ watchlist polling, not globe-wide ticking.

### 2.3 Finnhub — Rank 2 prices (key)
- **Free:** 60 calls/min (+30/s cap), real-time US quote, profile, news 1yr, WebSocket 50 symbols; historical candles premium. **License: personal use**, public display needs approval. Paid from $49.99/mo/package (avoid).
- **Key:** owner-tap. CORS UNKNOWN → proxy/WS server-side. **Next tap:** owner key → TEST LIVE quote; use as TwelveData failover (3-provider rule).

### 2.4 Alpha Vantage — Rank 3 (key, scarce)
- **Free:** **25 requests/day** only; prices/indicators/overview/statements/earnings; listing-status endpoint useful for exchange/symbol directory seed. Personal non-commercial; real-time US paid ($99.99 tier). Paid entry $49.99/mo (avoid).
- **Use:** once-daily batch (e.g. 25 symbols) or fundamentals spot-checks. Never in interactive GPS path. **Next tap:** owner key last of the three; governor hard-stop at 25/day, UNKNOWN on exhaustion (never $0/stale-as-live).

### 2.5 Also catalogued (DISCOVERED, not wired)
Financial Modeling Prep (250/day free, US EOD fundamentals), Tiingo (1,000/day), EODHD (20/day), Alpaca IEX (free real-time, brokerage account = owner gate, do not open as him). All personal/internal licenses on free. Keep as failover bench; wire only if a primary dies (Phase-B-style dormancy).

---

## 3. OPPORTUNITIES — business-for-sale / CRE / franchise / EV-invest / SBA

### 3.1 BizBuySell (CoStar) — LINK-OUT ONLY ⚠️
- **Coverage:** Largest US business-for-sale marketplace; asking price/SDE/EBITDA/revenue, brokers, franchise brochures, Insight reports. BrokerWorks = broker publishing/syndication (BizQuest, association sites), not a buyer data feed.
- **API:** **No public/self-serve API, no developer portal, no keys.** Terms prohibit scraping/data-mining/robots + competitor use; bot protection (403 to automated checks). Third-party "BizBuySell APIs" (Apify/Reef/API.SH/SMB Listings) are scrapers — **OFF under scraping ruling**, however packaged.
- **Link:** https://smblistings.ai/blog/bizbuysell-api (evidence) · official site link-out card only (verify URL at build).
- **Free/price/license/CORS:** Browse free; broker subs paid; data licensing sales-led only. CORS n/a.
- **MTI6 pattern:** GPS category "Businesses for sale" = DISCOVERED card + official link (city/state search deep-link if terms allow linking), in-app price/cash-flow = **NO_DATA**, never copied listings. **Next tap:** none; owner browses on official site, pastes a listing URL back if he wants a prepare-only deal sheet.

### 3.2 LoopNet / CoStar CRE — LINK-OUT ONLY ⚠️
- **Coverage:** CRE for sale/lease (office/industrial/retail/multifamily/hospitality/land), North America depth.
- **API:** **No public API/portal/sandbox.** Only sanctioned integration = LoopLink embed widget (broker's own listings on broker's site — not a data feed). CoStar enterprise = sales-led contracts. Terms prohibit automated access; actively litigated (CREXi case).
- **Link:** https://www.realtyapi.io/blog/loopnet-api · https://zillapi.com/blog/loopnet-api/ (evidence)
- **MTI6 pattern:** same as BizBuySell — link-out, NO_DATA in-app, no scraper APIs. Alternatives for in-app CRE context: Overture places + Census/ACS + county parcel open data (OpenAddresses parcels) — context, not listings. Crexi partner API = licensed-customer only, DISCOVERED.
- **Next tap:** none.

### 3.3 Franchise — SBA Directory + FDD discipline
- **Coverage:** SBA Franchise Directory = brands eligible for SBA financing (franchise code/name in 7(a)/504 loan data); FDD Item 7 = estimated initial investment table (fee, build-out, equipment, inventory, additional funds ≥3 months; land + owner salary commonly excluded — read footnotes).
- **API/link:** No clean public franchise-directory API found; SBA enterprise APIs (developer.sba.gov) are lender/CLS-credentialed loan origination/servicing — **not for MTI6**. Public value = FOIA 7(a)/504 loan datasets (quarterly CSV: borrower, lender, amount, NAICS, franchise, project location, jobs, status) via data.gov/SBA open data. https://developer.sba.gov/s/enterprise-apis · https://data.co/datasets/sba-7a-504-loans (third-party mirror, prefer official CSV)
- **Free/key/license:** Public datasets free, no key (official CSV); US gov public domain. CORS UNKNOWN → ingest snapshot server-side.
- **MTI6 pattern:** Franchise card = brand DISCOVERED + SBA-eligible? (from loan data presence) + typical SBA loan size range (derived, labeled) + FDD Item 7 fields **only if owner supplies FDD** + official franchisor link. Never invent Item 7 numbers. **Next tap:** owner picks brands; Muse prepares FDD request checklist (14-day rule etc. — verify with FTC guide at build).

### 3.4 SBA loans context (prepare-only)
- 7(a)/504 FOIA data → "loans approved near this pin / in this NAICS / for this franchise" heat context. Quarterly lag — label `AS_OF quarter`, never live. Lender APIs/origination = owner+lender hands only, CAN_EXECUTE=false. No application submission by bots.

### 3.5 EV charging — places data (3+)
| Provider | Coverage/depth | API/link | Free quota/key | License | Scraping/CORS | Price | Rank/next tap |
|---|---|---|---|---|---|---|---|
| AFDC / NLR (formerly NREL) | US+Canada official; 84,725 public operating locations / 267,448 ports (2026-11-26); network, connectors, kW, access/status; **not real-time availability** | developer.nlr.gov alt-fuel-stations v1 (`fuel_type=ELEC`, nearest, nearby-route); old developer.nrel.gov retired 2026-05-29 | Free key, 1,000 req/hr; DEMO_KEY 30/hr+50/day (one source: 10) | Data "may be used for any purpose", no DOE endorsement | API only; CORS UNKNOWN→proxy | $0 | **1** — owner free-key tap |
| Open Charge Map | Global 300k+ POIs, operator/connector/power/status, comments/checkins | api.openchargemap.io/v3 `/poi` + `/referencedata`; https://agentgid.com/resources/open-charge-map/ | Free key (`X-API-Key`), fair-use, no fixed quota, ban for excess; mirror for volume | User data CC BY 4.0; imported = provider terms; **filter `opendata=true`**, visible DataProvider attribution | API only; CORS reported yes (one source) — verify | $0 | **2** — owner free-key tap |
| OSM Overpass | Global `amenity=charging_station`, uneven completeness | Overpass API (keyless) | Fair-use, cache hard | ODbL, © OSM contributors | API only; CORS generally yes — verify | $0 | **3** — no tap, cache+attribution |
| Network maps (ChargePoint/EVgo/Blink/Tesla) | Own-network live-ish status | Official link-out only | — | Proprietary | No scraping | — | 4 link-out |

### 3.6 EV charging — invest/host (prepare-only, owner signs)
- **Blink:** Host-Owned (100% revenue, network fee $20/$40 per port, host pays site prep/equipment/install/electricity/maintenance), Host-Owned Finance 12–60mo, Hybrid (Blink covers equipment/ops/admin), Blink-Owned DCFC turnkey (revenue share). https://blinkcharging.com/business-model/host-owned-business-model
- **EVgo:** Turnkey host — EVgo covers costs, permitting/install/maintenance for qualifying retail/grocery/hotel/parking hosts (verify current terms on official page at tap).
- **ChargePoint:** Hardware + Suite software, host-owned, no simple list price — site survey budget.
- **MTI6 pattern:** Opportunity card = model comparison + site checklist (power capacity, parking, incentives — verify NEVI/state/utility programs separately, amounts NO_DATA until sourced) + official link. No ROI promise, no application by bots. **Next tap:** owner picks model → prepare inquiry packet, owner submits.

### 3.7 Opportunity context layers (free, in-app legal)
Census ACS (demographics/income), County Business Patterns, BLS QCEW, SBA loan heat (3.4), Overture places density, AFDC/OCM charger gaps, OpenAddresses parcels. All snapshot/ingest, labeled AS_OF. This is how GPS "opportunities" stays honest without listing scrapes: **context + link-out**, prices NO_DATA.

---

## 4. EARNING PLACES — gig / passive / mining catalog

**Pattern for every row:** DISCOVERED catalog card → official link → owner joins himself one-by-one → balance = NO_DATA until owner reports/confirms → never auto-join, never fake balance, never guarantee. Order per owner: Honeygain first (joined Dec 19), then Swagbucks/Brave payout-mode, **Kryptex last**.

| Category | Providers (official-link catalog) | Depth to show | Free/key/license | Risk flags | Next tap |
|---|---|---|---|---|---|
| Bandwidth sharing | Honeygain ✅joined, Pawns.app, EarnApp, Repocket, Traffmonetizer | Rate/min payout/payout method **as published**, dated | Free join, owner account | Residential-proxy risk, ISP ToS, account suspension w/ credit forfeiture, expiry | Honeygain payout confirm first |
| Surveys/rewards | Swagbucks, InboxDollars, Freecash, AttaPoll, Prolific (waitlist) | Min cashout, payout rails | Free join | Low $/hr, disqualifications, personal-data trade | Owner picks one |
| Browser rewards | Brave Rewards | Payout mode first (owner instruction) | Free | Region/custodian eligibility changes | Check payout mode tap |
| Gig delivery/rideshare | DoorDash Dasher, Uber Eats/Uber, Instacart Shopper, Amazon Flex, Spark | City availability link, requirements | Owner application + background check | Vehicle/insurance costs, market saturation | Owner application only |
| Task/freelance | Taskrabbit, Fiverr, Upwork, Rover, Handy | Category link | Owner profile | Fees, competition | Owner profile tap |
| Cashback/shopping | Rakuten, Ibotta, Fetch | Link only | Free | Tracking/privacy | Optional |
| Compute/mining catalog | Kryptex (last), NiceHash, Salad, Vast.ai (rent GPU), Akash (provider) | Hardware req, payout coin/method, **profitability NO_DATA** (electricity-dependent) | Owner installs | Electricity cost > earnings common, malware lookalikes — official domain only, heat/wear, tax | Kryptex last, owner install |
| DePIN/other | WeatherXM, Helium (hardware), DIMO | Hardware cost upfront | Paid hardware = owner gate | Hardware cost, token volatility, coverage | DISCOVERED only |

- **Honeygain verified Dec 2026:** ~$0.10/GB (1 credit/10MB, 10,000 credits=$10), $20 PayPal minimum via Tipalti ($2.02 fee reported), JumpTask mode $0.50/$1-first, 18+, up to 10 devices/1 per IP, no VPN/datacenter IP, earnings expire 6mo unused/24mo at threshold, suspension can forfeit credits. https://www.honeygain.com/terms-of-use/ · https://www.honeygain.com/blog/bandwidth-sharing-apps/ — label rates `PUBLISHED, NOT GUARANTEED`, balance NO_DATA.
- **Mining discovery:** weekly Monday research-only sweep already standing (DISCOVERED + risk flags, scams AVOID, never sign up/install/mine). GPS pin for mining = none (device-based) — catalog section, not map pins, unless a physical host/pool office is verified.
- **Scraping/CORS/price:** No APIs wired for gig platforms (partner APIs are B2B-gated); link-out only, $0. Any "earnings API" = NO_DATA.

---

## 5. ADDRESS INFRASTRUCTURE

### 5.1 OpenAddresses — Rank 1 bulk address points
- **Coverage:** ~846M address points, 73 countries/territories, 3,195 address layers / 3,257 sources (2026-12-23); + buildings/parcels/centerlines; US strongest. Weekly pipeline, line-delimited GeoJSON, regional/global collections (global ~79GB zipped; US regions ~24.5GB). Downloads need free account; per-source files preferred.
- **API/link:** https://github.com/openaddresses/openaddresses · batch.openaddresses.io collections (from search result) · https://datahub.io/commons/openaddresses
- **Free/key/license:** $0; **data NOT relicensed — each source keeps its license** (mostly attribution, some share-alike/presumed); source definitions CC0, code BSD-3. **Mandatory:** per-source license filter (exclude share-alike/presumed for safety) + attribution manifest. Duplicates across overlapping sources.
- **Scraping/CORS:** Download/API only; CORS n/a (ingest). **Price:** $0 (+storage/compute).
- **Next tap:** Owner free-account tap if download gate requires; else ingest US-Northeast first (Bronx pilot), license-filtered, into Pelias/self-host or PMTiles. Never ship 79GB to phone — tile/region extracts only.

### 5.2 Overture Maps — Rank 2 places+addresses
- **Coverage:** Places ~88–90M (Dec 2026: Meta 63.0M, BrightQuery 17.0M, Foursquare 10.3M, Microsoft 5.8M, AllThePlaces 2.1M…), Addresses 460M+ (alpha, mixed per-source license); monthly GeoParquet releases (2026-12-16.0 referenced), GERS IDs, confidence scores, taxonomy/basic_category (categories removed Sep 2026).
- **API/link:** https://docs.overturemaps.org/guides/places/ — bulk download/query (S3/Azure/DuckDB), no hosted search API, no account/no card.
- **License:** Places CDLA-Permissive-2.0 + Apache-2.0 (Foursquare) + CC0 (AllThePlaces), **no OSM/share-alike in places**; base/buildings/divisions/transportation ODbL (© OSM contributors, Overture). Addresses per-source permissive. Joining CDLA data to OSM may make derivative ODbL — keep layers separate.
- **Quality flag:** Independent check found ~1/3 of matchable places closed in 31 cities (Nov 2026 reporting) — confidence filter + "verify before go" label, never present as live-open.
- **Next tap:** none. Ingest bbox extracts (Bronx/NYC first) → GPS businesses layer; attribution in footer.

### 5.3 Geocoders — Photon / Nominatim / Pelias (self-host ladder)
| Engine | Coverage/depth | API/link | Free quota/key | License | Scraping/CORS | Price | Rank/next |
|---|---|---|---|---|---|---|---|
| Photon (Komoot) | OSM, search-as-you-type, typo-tolerant, location bias | photon.komoot.io public fair-use; self-host (Elasticsearch/OpenSearch, Nominatim-derived index) | Public: no key, fair-use/throttled, no SLA; self-host unlimited | ODbL data, Apache-2.0 code (verify) | API only; CORS UNKNOWN public | $0 | **1 public** autocomplete; self-host for scale |
| Nominatim (OSMF) | OSM name/address + reverse; weaker house numbers outside well-mapped areas | nominatim.openstreetmap.org; self-host Docker/Postgres | Public: **1 req/s whole app, custom UA/Referer, cache, NO client autocomplete, NO bulk**; self-host unlimited | ODbL; GPL code | API only; CORS UNKNOWN | $0 | **2** single lookups; self-host region |
| Pelias | OSM+OpenAddresses+Who's on First+GeoNames, structured query, confidence/match_type/layer | Self-host only (Elasticsearch); hosted = Geocode Earth (paid, DISCOVERED) | Self-host unlimited; key configurable | MIT code; data per-source (ODbL/CC-BY etc.) | API only; own CORS | $0 + infra | **3 / target architecture** when OA ingest lands |

- **Build rule:** Public endpoints = dev/light owner use with cache + governor + attribution. Any MTI6-wide autocomplete/bulk = self-host (Photon first for search box; Pelias when OA+WOF depth needed; Nominatim region extract for reverse). Infra cost = owner gate if paid hosting; $0-first = local/region extracts.
- Evidence: http://wiki.openstreetmap.org/wiki/Nominatim

### 5.4 libpostal + parsers — normalize before geocode
- **libpostal:** C library, MIT, statistical CRF parser/normalizer trained on 1B+ addresses, every inhabited country; bindings Python/Ruby/Go/Java/PHP/Node. **Not a geocoder, not validation** — preprocessing only. Model ~1.8–2.2GB, build-from-source, last release 2018/commits sparse — server-side only, never phone bundle. https://github.com/openvenues/libpostal
- **Pelias Parser:** JS, MIT, rule/dictionary — lighter, fits Node stack; use in-app for structured split, libpostal server-side for messy input. deepparse (MIT, neural) = bench.
- **Free/key/CORS:** $0, no key, offline. **Next tap:** none; spike Pelias Parser first (bundle-size check), libpostal only if server exists.

### 5.5 US Census Geocoder — US keyless anchor
- **Coverage:** US/PR/Island Areas, MAF/TIGER address-range interpolation (**not rooftop**), + census geographies (tract/block). Single + batch ≤10,000/file.
- **API/link:** https://geocoding.geo.census.gov/geocoder/Geocoding_Services_API.html
- **Free/key/license:** $0, **no key/account**, public domain, store/redistribute OK. **CORS: NO** (no ACAO; JSONP or proxy). Rate limit unpublished — govern politely.
- **Next tap:** none. Use for US address→tract/block + fallback geocode via proxy; label `INTERPOLATED`.

### 5.6 National address registers — A–Z examples (country plug-ins)
Rule: inside its country, the national register beats every global provider; usually free. Wire per-country only when owner zooms there; each = own license/attribution check. Status = DISCOVERED until individually verified at build.

| Country | Register / service | Access pattern | License posture (verify at build) |
|---|---|---|---|
| Australia | G-NAF (Geocoded National Address File) | Bulk download, load locally | Open (CC BY-style; verify) |
| Austria | BEV address register | Bulk/API | Verify |
| Belgium | FOD BOSA / BeSt Address | API/bulk | Open, verify |
| Canada | Statistics Canada National Address Register | Bulk | Open Government Licence, verify |
| Denmark | DAR (Danmarks Adresseregister) via Datafordeler | API/bulk, free basic data | Free any purpose (Basic Data Programme) |
| Estonia | In-ADS (Maa- ja Ruumiamet) | Gazetteer API/embed | Open, verify |
| Finland | DVV / National Land Survey addresses | API/bulk | CC BY, verify |
| France | BAN (Base Adresse Nationale) via adresse.data.gouv.fr / Géoplateforme | API + bulk CSV geocode | Licence Ouverte / ODbL components, verify |
| Germany | BKG / state registers (no single open national file) | Per-state | Mixed, verify |
| Ireland | Eircode / GeoDirectory | Licensed | **Paid/licensed — link-out** |
| Netherlands | BAG via PDOK Locatieserver | API (suggest/lookup) + bulk | Open (CC0-style), verify |
| New Zealand | LINZ Address | Bulk/API | CC BY, verify |
| Norway | Kartverket Matrikkelen addresses | API/bulk | Open, verify |
| Spain | CartoCiudad / INE | API/bulk | Open, verify |
| Sweden | Lantmäteriet address | API | Verify (some fee) |
| Switzerland | swisstopo / GWR | API/bulk | Open, verify |
| UK | OS AddressBase / OS Places API; open: OS Open UPRN, Code-Point Open, OS Open Names | API key / bulk | **Full addresses licensed/paid** (PSGA free public sector); open subsets OGL. https://www.ordnancesurvey.co.uk/products/addresses-names |
| USA | No national address file (USPS PAF licensed); Census Geocoder + OpenAddresses county sources + NAD (USDOT National Address Database, DISCOVERED) | API/bulk | Census public domain; PAF paid — avoid |

### 5.7 Location codes — Plus Codes vs what3words
| System | Coverage/precision | API/link | Free/key | License | Price | Verdict |
|---|---|---|---|---|---|---|
| Plus Codes (Open Location Code) | Global, ~14×14m (10-digit), shorter local codes w/ locality | Offline algorithm, any language lib | **Free, no key/account, unlimited** | Apache-2.0 | $0 | **Rank 1 — build**: show on every pin, tap-to-copy, decode offline |
| what3words | Global 3×3m, 3 words, 60+ languages | Proprietary API | Free = AutoSuggest only 5 req/s, **no conversion**; conversion from Basic $9.99/mo/1k, Standard $45/10k, Plus $125/30k, Premium $300/75k | Proprietary, vendor-dependent | Paid | **Avoid API**; optional link-out ("open in what3words") only. Evidence: https://www.softwr.com/software/what3words |
| lat/lon + Geo URI | Universal | Native | Free | — | $0 | Always show alongside Plus Code |

---

## 6. CORS / key-handling matrix (build constraints)
- **Keys never in frontend:** CoinGecko Demo, CMC Basic, TwelveData, Finnhub, Alpha Vantage, AFDC/NLR, OCM, what3words (not used). All via MTI6 proxy/cache with quota governor + step-down (cache → stale-labeled → NO_DATA), never charge, never evasion accounts.
- **Keyless browser candidates (verify CORS at build, else proxy):** CoinPaprika, DexPaprika, Photon public, Nominatim public (1 req/s — proxy+cache to enforce globally), Overpass, Census (**no CORS — proxy/JSONP**), Plus Code (offline).
- **Bulk ingest, never live-query:** OpenAddresses, Overture, WFE curated snapshot, SBA FOIA, national registers, libpostal model.
- **Attribution footer registry:** CoinGecko, CoinPaprika ("Powered by"), CMC, OSM/ODbL, Overture/CDLA+Apache+CC0 per source, OpenAddresses per source, OCM DataProvider per record, AFDC/DOE (no endorsement), Census, national registers. One `ATTRIBUTIONS` manifest generated at ingest.

## 7. Owner-tap queue (one by one, free/no-card, in order)
1. CoinGecko Demo key → TEST LIVE exchanges/list. 2. AFDC/NLR free key → TEST LIVE nearest ELEC. 3. Open Charge Map free key → TEST LIVE poi opendata=true. 4. TwelveData free key → TEST LIVE quote. 5. Finnhub free key → TEST LIVE quote. 6. CoinMarketCap Basic key → TEST LIVE exchange endpoint (preview check). 7. Alpha Vantage free key → 25/day governor test. 8. OpenAddresses free account (only if download gate blocks). 
**No tap needed / wire now:** CoinPaprika+DexPaprika keyless, WFE curated snapshot, Photon/Nominatim governed public, Census proxy, Plus Codes offline, Overture bbox ingest, BizBuySell/LoopNet/franchise/gig link-out cards, SBA FOIA snapshot.
**Never:** BizBuySell/LoopNet scraper APIs, what3words paid conversion, authenticated exchange/trading keys, SBA lender APIs, joining gig/mining as owner, paid tiers without ruling.

## 8. Honesty labels for GPS cards
`VERIFIED_DIRECTORY` (WFE/CoinGecko list) · `CITY_LEVEL` (exchange HQ) · `DISCOVERED` (opportunity/gig/franchise/EV-host) · `NO_DATA` (listing price, balance, ROI, availability) · `INTERPOLATED` (Census) · `AS_OF <date>` (SBA/Overture/OA snapshots) · `PUBLISHED_RATE_NOT_GUARANTEED` (earning) · `PREPARE_ONLY — owner approves/signs` on every deal/host/join card. CAN_EXECUTE=false everywhere in this lane.

---

# W6 — LIVE FEEDS EVERYWHERE for MTI6 (public cameras / live feeds, in depth)

**Owner direction:** 25 Dec 2026 19:27 EST — close to live feeds everywhere, in depth deeply.
**Verified:** 25 Dec 2026 via browser.search (provider/official pages as indexed/crawled Dec 2026; counts/quotas re-check at build/signup — they change). No repo edits in this lane.
**Coordination:** camera-safety Live Feed section, development `49c0187` (per lane brief). This file is the provider/coverage layer under that section: it supplies *which* public feeds may be shown, how fresh each one honestly is, and what tap/key each needs. It does not change that section's safety rules.
**Scope facts (plain):** public feeds only. Click-only descriptions (place / road / view direction / time). Scraping **OFF**. Never past logins/paywalls/captchas. Free/no-card first. **3+ providers per function** where they honestly exist; where they don't, said plainly. Keys = owner-tap only, never in frontend/GitHub/IndexedDB/localStorage/logs (secret wall) → keyed APIs need a server/proxy or owner-local key store; a browser-direct keyed call is a **NO**.

---

## 0. The honest headline (read first)

1. **"Live everywhere" is really three different things, and MTI6 must label them apart:**
   - **True live video (HLS / YouTube embed)** — seconds behind real time. Exists for: some DOT networks (Caltrans ~2,200 HLS, 511NY VideoUrl, Norway ~135 HLS), wildlife (explore.org/Africam via YouTube), ISS (NASA via YouTube), city/beach/port/airport cams (mostly YouTube embeds or licensed players), SkylineWebcams/EarthCam on *their* players.
   - **Near-live stills (JPEG refreshed 20s–10min)** — this is what most of the world's traffic/weather/park cameras actually publish. TfL JamCams ~2–3 min, Finland ~10 min, Hong Kong ~2 min, Singapore ~1 min, USGS volcano 1–10 min. A still that refreshes is **not** a video and must never be labelled just "LIVE".
   - **Satellite imagery (10 min–3 hr old)** — GOES/GIBS. Closest free "live Earth" is 10-minute GOES GeoColor tiles, 20–55 min behind. There is **no free live street-level satellite video** (already ruled in MTI6 memory; GIBS 10-min NASA is the closest).
2. **The deepest free, lawful coverage is government traffic/weather cameras**, not commercial webcam sites. Caltrans, TfL, Finland Digitraffic, Spain DGT, Hong Kong, Singapore, Norway, NSW, Canada 511s and US state 511s together give tens of thousands of cameras with clear licences. Commercial networks (EarthCam, SkylineWebcams, Webcamtaxi, Surfline) are **link-out or licensed-embed only** — no public API, no rebroadcast right. Building MTI6's camera layer by pulling their stream URLs would be scraping/rebroadcast: **OFF**.
3. **Windy Webcams is the one global aggregator with a real API** (50k–65k cams, all categories, A–Z countries) — free key, but free tier = low-res stills, image URLs expire in 10–15 min, offset capped at 1,000, attribution/link-back required, no redistribution. It is a *discovery + stills* layer, not a video layer: the Windy player is a timelapse player, not live video.
4. **YouTube embeds are the lawful video backbone** for wildlife/city/beach/port/airport/ISS: embed the official player's iframe (click-to-play), never extract the HLS. Embeds need no key/quota; *discovering/checking* streams via YouTube Data API costs quota (10,000 units/day + 100 search.list/day per project).
5. **CORS:** assume **no CORS** on catalog APIs unless proven at build (Caltrans district JSON and GIBS tiles are documented CORS `*`; most 511/DATEX/catalog endpoints are not). MTI6 is a static Netlify app → plan a tiny caching proxy (Netlify Function) for catalog fetches + keyed calls. **Images/HLS themselves usually load cross-origin in `<img>`/`<video>` without CORS** (no canvas readback) — catalog JSON is the part that needs the proxy. Never ship a key to the browser to "fix" CORS.
6. **Every camera record must carry:** provider, licence/attribution string, media type (HLS/JPEG/MP4-clip/YouTube-embed/link-only), refresh cadence, last-updated timestamp *from the feed*, and a freshness label computed at display time (§1). A camera with no timestamp is `UNKNOWN AGE`, never `LIVE`.

### 1. Freshness labelling law (apply to every feed, every screen)

| Label | Meaning | Rule |
|---|---|---|
| `LIVE VIDEO · ~Xs delay` | HLS or YouTube live embed actually playing | Only while the player reports playing/live. Paused/buffering/error → drop to `STALE`/`NO_DATA` |
| `NEAR-LIVE STILL · updated HH:MM:SS (Xm ago)` | JPEG still, feed timestamp ≤ 2× its stated cadence old | Show the age counting up; auto-refresh at cadence only while visible |
| `STILL · HH:MM (Xm ago)` | JPEG older than 2× cadence but < 1 hr | Amber. Never call it live |
| `STALE · last HH:MM` | ≥1 hr old, or placeholder/"temporarily unavailable" frame, or feed says unavailable | Grey, keep pin, show last time. Placeholder frames with fresh timestamps exist (Caltrans sample Oct 2026) — in-service flag ≠ real picture |
| `PREVIOUSLY RECORDED` | ISS/NASA loop, Katmai off-season highlights, any replay | Use the provider's own label where they give one (NASA does) |
| `NO_DATA` / `NOT_CONNECTED` / `UNKNOWN AGE` | Feed empty / no key yet / no timestamp published | Never $0-style fake, never a stock photo, never yesterday's frame presented as now |
| `LINK ONLY · opens provider` | EarthCam/Skyline/Webcamtaxi/Surfline/Bison Futé map etc. | MTI6 shows name/place/category + tap-out. No embedded picture claimed as ours |

Cadence table (stated by provider, Dec 2026 checks): TfL 2–3 min · Hong Kong ~2 min · Singapore ~1 min (URLs rotate each minute) · Finland ~10 min · USGS volcano 1–10 min · Caltrans stills 1–5 min · GOES/GIBS 10 min tiles, 20–55 min latency · MODIS/VIIRS daily (label `TODAY'S PASS`, never live) · Windy stills vary per cam, URL token 10–15 min (free).

**Player rules:** click-to-play everywhere (no autoplay wall of streams; Eye Comfort + data + battery). One live video at a time by default; stills grid may refresh. HLS: native `<video>` where supported (Safari/modern Chrome), hls.js fallback (Apache-2.0) elsewhere — bundle cost must be counted before adding. YouTube: `youtube-nocookie` iframe loaded **only after tap**, Referer identification per YouTube policy, autoplay off.

---

## 2. GLOBAL AGGREGATORS (discovery across A–Z countries)

| # | Provider | Coverage / depth | API / link | Media | Free quota | Key / owner-tap | Licence | CORS | Rank / next tap |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **Windy Webcams API v3** | Largest repository: 50,000+–~65,000 cams worldwide; filter by country/category/nearby/bbox; categories incl. traffic, beach, city, weather, airport, harbour, wildlife | https://api.windy.com/webcams/docs · pricing https://api.windy.com:443/webcams/pricing | JPEG stills (low-res free) + timelapse player embed; **not live video** | Free: image URL valid 10–15 min, listing offset ≤1,000, limit ≤50/call; Professional €9,990/yr (offset 10,000, 24h URLs) — **never buy** | **Free API key, owner-tap** at api.windy.com/keys; header `X-WINDY-API-KEY` → proxy only | Custom terms (1 Sep 2023): link images to windy.com or embed player, attribution required, no redistribution of API data, no intensive automated scanning | Assume none → proxy | **PRIMARY global discovery + stills.** Next tap: owner creates free Windy API key. Design: fetch per-viewport/per-country on open, cache metadata, re-fetch image URLs per view (they expire) |
| 2 | **YouTube (official channel embeds)** | Effectively every category/country where an operator streams publicly: wildlife, city, beach, port, airport, ISS, volcano | Embed: `youtube-nocookie.com/embed/{id}` (no key). Discovery/checks: YouTube Data API v3 — https://developers.google.com/youtube/data/determine_quota_cost | Live video embed, click-to-play | Embed: no quota. Data API: 10,000 units/day + 100 `search.list`/day per project; no paid tier, extension by audit | Embed: none. Data API key: owner-tap (Google Cloud project) — only if auto-discovery wanted; a hand-curated ID list needs **no key** | YouTube API Terms: embed via official player only, no stream extraction, Referer ID required, stored API data refresh/delete ≤30 days | n/a (iframe) | **PRIMARY video layer.** Start curated (known official channels), add Data-API live-checks later if owner taps a key |
| 3 | **OpenStreetMap webcam tags + operator catalogs** | Community-mapped `webcam`/`contact:webcam` links worldwide; uneven, link-quality varies | OSM data (ODbL) via Overpass etc. | Link-only (whatever operator publishes) | Free | None | ODbL for the map data; each camera keeps operator terms | Varies | **TERTIARY discovery.** Verify each link is the operator's own public page before listing; dead/private links → drop |
| — | EarthCam / SkylineWebcams / Webcamtaxi / Surfline | See §7 | No public API | Their players | Free to watch on their sites | — | No rebroadcast/embed without licence | — | **LINK ONLY.** Never pull stream URLs |

**3-provider rule for "cameras near this place, any category":** Windy (stills/discovery) + YouTube curated embeds (video) + the local government catalog (§3/§9, stills/HLS). That trio covers A–Z honestly; no single provider does.

---

## 3. TRAFFIC / DOT — United States (state by state pattern)

US pattern: each state runs its own 511/DOT system. Three vendor families recur: **IBI/Arcadis Travel-IQ** (511NY, FL511, 511PA, AZ511, UDOT, DriveNC, 511WI, 511LA, Idaho, Nevada, Alaska…), **DIVAS/TransCore** video (Florida), and home-grown (Caltrans, WSDOT, TxDOT). Still endpoint on IBI sites is typically `/map/Cctv/{id}` JPEG; HLS video often sits behind a portal session (401 direct) — **use the still or the official VideoUrl the API gives you, never work around a 401**. IBI hosts throttle (~20 req/min, 1,000/day per host reported) → proxy cache is mandatory, poll catalogs minutes-scale, images only for cameras on screen.

| # | Provider | Coverage / depth | API / link | Media | Free quota | Key / owner-tap | Licence | CORS | Rank / next tap |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **Caltrans CWWP2** (California) | ~3,400–3,600 cams, 12 districts; ~2,200–2,300 with HLS | https://cwwp2.dot.ca.gov/documentation/cctv/cctv.htm — per-district JSON `https://cwwp2.dot.ca.gov/data/d{n}/cctv/cctvStatusD{nn}.json`, stills + `streamingVideoURL` (wzmedia.dot.ca.gov HLS) | **JPEG stills 1–5 min + HLS video** | Free, no charge; fair-use: don't degrade the streaming service; heavy recording got an IP rate-limited Nov 2026 — view-only, cache catalog | **None** | Public Caltrans data (general public-domain info, some third-party exceptions); credit Caltrans | District JSON + HLS documented CORS-enabled (`*` on sampled district) — re-verify per district | **PRIMARY US traffic, and the model adapter.** No tap. Build first: catalog → pins → still → HLS on tap, still fallback when HLS 404s (sample: 34/50 HLS 200) |
| 2 | **511NY** (New York State) | Statewide; ~1,870 enabled cams (NYC box subset + statewide opt-in); GetCameras gives Name/Roadway/Direction, image Url, **VideoUrl (HLS)**, Disabled/Blocked flags | https://511ny.org/help/24 — REST `511ny.org/api/getcameras?key=…&format=json` (+GetEvents/GetMessageSigns/GetAlerts/GetWinterRoadConditions) | JPEG still + HLS VideoUrl | Free; throttle **10 calls/60s**, whole-state response, no filters → cache hard in proxy | **Free developer key — owner already submitted** (per lane brief: "511NY submitted, don't re-apply"). Key in proxy only | Developer Access Agreement (updated 18 Sep 2026): no fee, may redistribute/enhance/repackage, preserve source integrity, attribution "powered by 511NY" | Assume none → proxy | **PRIMARY for NY/home.** Next step is not a tap: wait for approval email, then owner pastes key into the secure store/proxy env — never chat, never frontend |
| 3 | **NYC DOT cameras** | ~970 city cams (972 counted Sep 2026 in a third-party join) | Public map API exists but **data-sharing agreement required** per lane brief ("NYC DOT blocked agreement") | JPEG stills | — | Agreement = owner/agency process, not a tap | Not confirmed for MTI6 reuse | — | **BLOCKED — do not wire** until the agreement is signed. 511NY already covers many shared city/state mounts (~280) lawfully |
| 4 | **FL511** (Florida) | 4,700–4,900 cams statewide | Developer doc exists (registration, free); public portal fl511.com; DIVAS HLS returns **401 without portal session** | JPEG still `/map/Cctv/{id}` near-live; HLS only via official player/session | Free; IBI throttles apply | Optional richer API by email request to FDOT (no self-serve portal found) — owner decision, not a quick tap | **No explicit open-data licence verified** on fl511.com terms (re-checked 25 Dec 2026) → treat as link/still-with-credit, needs review before redistribution claims | Assume none → proxy | **SECONDARY.** Wire stills with credit + `NEAR-LIVE STILL` label; do not attempt DIVAS auth workaround |
| 5 | **WSDOT** (Washington) | 1,706 cams listed Oct 2026 + mountain passes, ferries, border waits | https://wsdot.wa.gov/traffic/api/HighwayCameras/HighwayCamerasREST.svc/help/operations/GetCameraAsJson — REST `GetCamerasAsJson?AccessCode=…`; keyless RSS/KML/ArcGIS catalog + JPEGs | JPEG stills (no HLS in public API) | Free; ArcGIS "low volume" — may restrict | **Free AccessCode by email registration — owner-tap** for REST; catalog/stills keyless meanwhile | Government open data; camera images may carry WSDOT copyright → link/load from WSDOT host, don't proxy/rehost bytes | JSONP supported; assume proxy for JSON | **SECONDARY.** Start keyless (RSS/KML/ArcGIS + stills); owner-tap AccessCode when REST fields wanted |
| 6 | **TxDOT DriveTexas** (Texas) | Statewide cams on portal; **official API has no camera feeds** (conditions/WZDx only) | https://api.drivetexas.org/ — API for emergency-management orgs, approval + justification, ~5 business days; data must not be sold/rebranded/redistributed | Portal video (SkyVDN); no sanctioned camera API | Free if approved | Approval request — owner/agency decision; MTI6 likely out of scope ("emergency management") | Restrictive: no sale/rebrand/redistribution | MapLarge backend CORS-gated to drivetexas.org — **do not spoof Origin/Referer** | **LINK ONLY** (DriveTexas portal) + Austin city CC0 camera feed as the lawful Texas stills source. Do not reverse-engineer the portal API |
| 7 | **Other state 511s** (pattern row) | PA, GA, NC, VA (SmarterRoads), OH, CO (keyed portal), UT/AZ/ID (Travel-IQ keys), WA/OR, MN, WI, MI, TN, MD/DE, AK, HI… A July 2026 50-state audit found ~35 jurisdictions live, several keyless, several "reachable but unlicensed — holding" | Per-state developer pages; WZDx feeds for work zones are separate from cameras | Mostly JPEG stills; some HLS VideoUrl | Free; IBI throttles where applicable | Travel-IQ states: free key per state, owner-tap each, one by one | Varies state by state — **check licence before wiring each**; unlicensed map backends = holding, not wiring | Assume none → proxy | **Roll out state-by-state** behind the Caltrans/511NY adapter shape: catalog JSON → still → optional HLS. Priority after NY/CA/FL/WA: states the owner actually looks at |

**US traffic 3+:** Caltrans (keyless HLS+stills) + 511NY (keyed, submitted) + WSDOT (keyless stills) + FL511 (stills, licence-review) — four independent systems, no single point of failure.

---

## 4. TRAFFIC — Canada

| Provider | Coverage | API / link | Media | Key | Licence | Rank |
|---|---|---|---|---|---|---|
| **Ontario 511** | 900+ cams | Developer API `511on.ca/api/v2/get/cameras`; FAQ https://www.511on.ca/about/faq | JPEG + video URLs, multi-direction views | **Free account + API key — owner-tap** | Open Government Licence – Ontario (Developer Access Agreement) | PRIMARY Canada; tap when Canada wanted |
| **DriveBC** (British Columbia) | Provincial HighwayCams | Open511 API https://ouvert.canada.ca/data/dataset/23a839e3-8fb4-4569-bb3d-c28a7621f687 + HighwayCams catalogue | JPEG stills (~3 min cache guidance) | None for Open511 events/catalog | Open Government Licence – BC | PRIMARY keyless |
| **511 Alberta** | Provincial cams | `511.alberta.ca` (IBI pattern, `/map/Cctv/{id}` stills) | JPEG + video | Check developer terms at build | Displayed with permission of Government of Alberta (per aggregator credit) — verify | SECONDARY |
| **Québec 511 / MTMD** | Provincial cams | WFS GeoJSON camera inventory (`ws.mapserver.transports.gouv.qc.ca`) | JPEG stills | None found | CC BY 4.0 (roadworks/winter WFS); camera inventory terms verify at build | SECONDARY |

Canada 3+: Ontario (keyed) + BC (keyless) + Alberta/Québec. Same IBI throttle caution for Alberta.

---

## 5. TRAFFIC / ROAD-WEATHER — Europe & UK (DATEX II world)

Europe's pattern is **National Access Points + DATEX II** (XML/JSON) under open licences. Camera *images* are stills almost everywhere; live HLS is rare (Norway is the exception found). France is the caution: events are open, camera images largely are not.

| # | Provider (country) | Coverage / depth | API / link | Media / cadence | Key | Licence | Rank / next tap |
|---|---|---|---|---|---|---|---|
| 1 | **TfL JamCams** (London, UK) | ~889–890 cams, ~805 available (Oct–Dec 2026 counts) | `https://api.tfl.gov.uk/Place/Type/JamCam` — id, name, lat/lon, view, imageUrl, videoUrl; docs via https://irlpls.com/c/tfl-jamcams | JPEG still + short MP4 clip, refreshed **every ~2–3 min**, timestamp burned in; do not crop | **None** (50 req/min anonymous); free key = 500/min, owner-tap optional | TfL Transport Data Service (OGL v2.0 + TfL amendments); "Powered by TfL Open Data" | **PRIMARY Europe.** Note: public feed was down after Aug 2024 cyber incident, TfL said restore expected later in 2025; Dec 2026 counts show it answering again — health-check at build, label `STALE` if it drops |
| 2 | **Fintraffic Digitraffic** (Finland) | 811–816 road-weather stations, 2,288 preset views, south coast→Lapland | https://www.digitraffic.fi/en/road-traffic/ — `tie.digitraffic.fi/api/weathercam/v1/stations`, images `weathercam.digitraffic.fi/{presetId}.jpg` (+`?thumbnail=true`) | JPEG stills **~every 10 min**, 24h history | **None**; 60 req/min/IP, `Digitraffic-User` header raises allowance; gzip required for JSON | **CC BY 4.0** incl. commercial; credit "Source: Fintraffic / digitraffic.fi, license CC 4.0 BY" | **PRIMARY road-weather model.** No tap |
| 3 | **DGT** (Spain) | ~1,980 cams (except Basque Country/Catalonia, which publish separately) | DATEX II `nap.dgt.es/datex2/v3/dgt/DevicePublication/camaras_datex2_v37.xml`; dataset list https://nap-pre.dgt.es/en/dataset?res_format=datex2 | JPEG stills (etraffic.dgt.es) | None found | **CC BY** (National Access Point) | **PRIMARY Spain.** DATEX parser needed (shared with other EU feeds) |
| 4 | **Statens vegvesen** (Norway) | Road/mountain-pass/ferry cams; ~135 with live HLS | DATEX II v3.1 CCTV via Dataportalen https://data.norge.no/en/data-services/0ea48c82-baa4-3fbf-b8f2-ddb1b8acf3d9/traffic-information ; OGC GeoJSON catalog + `kamera.atlas.vegvesen.no` stills + `kamera.vegvesen.no/public/{id}/manifest.m3u8` HLS reported keyless | JPEG stills (varying cadence) + **HLS on subset** | Free DATEX registration for the DATEX node (owner-tap); OGC/still/HLS paths reported keyless — verify at build | **NLOD 2.0**, attribution required | **PRIMARY Norway + rare EU HLS.** Verify keyless paths before promising; else owner-tap registration |
| 5 | **Autobahn GmbH** (Germany) | All Autobahns by road number; roadworks/warnings/parking/charging; **webcam arrays returned empty** in Jun 2026 check | `https://verkehr.autobahn.de/o/autobahn/{road}/services/webcam` (+roadworks/warning) — https://bytetools.bytevancer.com/public-apis/government/autobahn-api | Webcam image URLs *if populated* | **None**, CORS enabled reported | German federal open data | **Events PRIMARY, cameras UNPROVEN.** Re-check webcam arrays at build; if still empty, Germany cameras = Windy stills + link-out, events from Autobahn API. Länder portals are fragmented — no scraping them |
| 6 | **Bison Futé / DIR** (France) | National non-concession roads events; camera layer on official map; Lyon Métropole Criter cams ~1 min stills (local) | DATEX II via transport.data.gouv.fr; sources note https://traficmaintenant.com/en/sources/ | Events open; **camera images not openly reusable nationally**; Bison Futé pages must not be iframed (hyperlinks OK) | Events none; Lyon data.grandlyon.com free account | **Licence Ouverte 2.0** for events + Lyon cams | **Events PRIMARY, cameras LINK ONLY** (official map) + Lyon stills if account tapped. Concession motorway cams (Vinci/Sanef/APRR) = operator sites, link only |
| 7 | **National Highways** (England, UK) | Strategic road network data services; WebTRIS = flow sensors, **not cameras**, ~1 month in arrears | Developer portal https://developer.data.nationalhighways.co.uk/faq (register + subscribe, 10 calls/min/key); WebTRIS keyless https://webtris.highwaysengland.co.uk/api/swagger/ui/index | No public camera API found | Free registration for data services | OGL (data.gov.uk record) | **Not a camera source.** England cameras = TfL (London) + Windy + link-out. Don't build on WebTRIS for feeds |
| 8 | Others (pattern) | Netherlands NDW, Sweden Trafikverket (keyed open API), Iceland Vegagerðin (CC BY), Ireland, Austria, Switzerland opentransportdata.swiss, Poland, Czechia… | National Access Points, mostly DATEX II | Stills where published | Varies, mostly free registration | Mostly open licences w/ attribution | Add country-by-country behind the DATEX adapter; verify licence + cadence per country, never assume |

Europe 3+: TfL + Digitraffic + DGT + Vegvesen = four independent open systems before any aggregator.

---

## 6. TRAFFIC — Asia-Pacific & rest of world (A–Z honesty)

| Country | Provider | Coverage | API / link | Media | Key | Licence | Rank |
|---|---|---|---|---|---|---|---|
| **Australia (NSW)** | Live Traffic NSW / TfNSW Open Data | State cams, GeoJSON w/ image URL + GPS + view | https://signal-lab.qdt.ai/datasets/nsw-transport-live-traffic-cameras-api (provider: opendata.transport.nsw.gov.au) | JPEG stills | **Free Open Data Hub account/API key — owner-tap** (keyless public `data.livetraffic.com/cameras/traffic-cam.json` also reported — verify terms before using keyless path) | **CC BY 4.0** | PRIMARY AU |
| **Australia (QLD)** | QLDTraffic | State cams | Queensland open data / QLDTraffic | JPEG stills | Verify at build | CC BY family (verify) | SECONDARY AU. Other states (VIC/WA/SA/ACT) = own portals, add per state |
| **Hong Kong** | Transport Dept via DATA.GOV.HK | ~1,000 cams | `static.data.gov.hk/td/traffic-snapshot-images/code/Traffic_Camera_Locations_En.xml`, stills `tdcctv.data.one.gov.hk` | JPEG stills **~every 2 min** | None | DATA.GOV.HK terms; © HKSAR Government, attribution | PRIMARY HK, keyless |
| **Singapore** | LTA via data.gov.sg | Expressway/checkpoint cams (count varies: ~90 in Jun 2026 test, 8 in Oct 2026 v1 response — **count is unstable, show what feed gives**) | https://data.gov.sg/datasets/d_6cdb6b405b25aaaacbaf7689bcc6fae0/view — `api.data.gov.sg/v1/transport/traffic-images`; richer LTA DataMall needs account key | JPEG stills, URLs rotate ~each minute, resolve at view time | **None** for data.gov.sg (6 req/10s keyless; key raises limits) | Singapore Open Data Licence 1.0, attribution | PRIMARY SG, keyless |
| **Japan** | JARTIC + NEXCO East/Central/West + Metropolitan Expressway | Thousands of cams nationally, **fragmented, no unified keyless API** (Jun 2026 research) | Official portals per operator | Stills/video on portals | — | Operator terms | **LINK ONLY** + Windy stills for Japan. Do not scrape NEXCO/JARTIC |
| **South Korea** | UTIC / national portals | Extensive cams | data.go.kr APIs (registration, Korean-language) | Stills | Free registration likely | Verify | Owner-tap candidate only if Korea becomes a focus; else Windy/link |
| **Taiwan** | MOTC / Highway Bureau | National cams | MOTC open data (registration) | Stills/HLS reported | Free registration | Verify | Same as Korea |
| **New Zealand** | NZTA Waka Kotahi | 100+ cams, static images | https://nzta.govt.nz/about-us/our-data-and-official-information/use-our-data/about-the-apis — Traffic & Travel API (SOAP/REST) | JPEG stills | Terms-of-use registration | CC BY 4.0 reported | SECONDARY; legacy SOAP — proxy + cache |
| **India, Indonesia, Thailand, Vietnam, Philippines, Malaysia** | National/city portals (e.g. Indonesia Jasa Marga toll cams) | City/toll-network cams, uneven open data | Per-operator | Stills/HLS on portals | Varies | Varies, often unstated | **Windy + YouTube + link-out** until a specific open API is verified. No portal scraping |
| **Middle East / Africa / South America** | City/operator portals; few open camera APIs verified in this pass | Sparse open catalogs | — | — | — | — | **Windy stills + YouTube embeds + link-out** is the honest coverage. Africam/explore covers wildlife (§8), not traffic. Say `NO_DATA` for traffic where no open feed exists — never fill with a commercial site's pictures |

**A–Z summary:** Deep open traffic coverage today = US (state-by-state), Canada (province-by-province), UK-London, Finland, Spain, Norway, Hong Kong, Singapore, Australia-NSW/QLD, NZ. Medium (events open, cameras link-only) = France, Germany, Japan. Everywhere else = Windy discovery/stills + curated YouTube + official link-out, labelled as such. That is the real map; MTI6 should show coverage honestly per country (`OPEN FEED` / `LINK ONLY` / `NO_DATA`) rather than pretending uniform live video.

---

## 7. CITY / BEACH / PARK / LANDMARK — commercial networks (link/licence only) + open alternatives

| Provider | Coverage | Media on their site | API / embed right | Cost | MTI6 use |
|---|---|---|---|---|---|
| **EarthCam** | Own network at landmarks/city/beach/port (Times Square, Statue of Liberty, Abbey Road…); map mixes own + submitted cams (4,500+ points Dec 2026) | Live video + some stills | **No public self-serve API** (private /api/ 403); stills may be shared with watermark+credit; **rebroadcast/embed needs licence** — https://www.argosatlas.com/en/blog/is-earthcam-free/ | Free web (ads); apps $4.99/yr, EarthCamTV $19.99/yr | **LINK ONLY** directory entries (name/place/category). Licensing conversation = owner decision, not a tap |
| **SkylineWebcams** | Large HD network, mostly Europe: squares, beaches, volcanoes, ski, ports | Live video; timelapse regenerated daily | **No public API**; embed offer = **still image updating every 2 min** under the video; live video on external site only by webcam owner; other use needs permission — https://www.skylinewebcams.com/en/support/faq.html | Free web; Premium $9.99/yr | **Still-embed where their embed code is offered** (label `NEAR-LIVE STILL · SkylineWebcams`, 2-min cadence) + link-out for video. Never pull the auth CDN stream |
| **Webcamtaxi** | Directory: 3,000+ cams, ~93 countries, tags incl. traffic/beach/airport/harbour/wildlife | Live streams, often YouTube embeds behind pins | No API found; directory/aggregator, rights stay with operators — https://www.webcamtaxi.com/en/about-us.html | Free (ads) | **Discovery reference + LINK ONLY.** Where the underlying stream is a public YouTube live, embed *that* via YouTube (§2), credited to the operator — not via Webcamtaxi |
| **Surfline** (beach/surf) | ~1,400 cams network (258 CA) | Live HLS + rewind, Premium-gated depth | **No forecast/cam widget embedding**; streaming a cam on your site = commercial terms via support — https://support.surfline.com/hc/en-us/articles/13883563949979-Can-we-embed-a-forecast-or-a-cam-to-our-website | Premium ~$119.99/yr | **LINK ONLY.** Anonymous JSON/HLS endpoints that third parties document are not a licence — do not wire them |
| **WebCOOS** (beach/coastal, NOAA IOOS) | US coastal research cams (shoreline, flooding, rip currents); live stream + 10-min chunks + stills, cadence varies by station | HLS/DASH + stills via API | OpenAPI https://app.webcoos.org/api/swagger/ (per NOAA deck); imagery freely available online, bulk rules for >90-day files | Free | **PRIMARY open beach layer (US coasts).** Verify per-station cadence/licence at build; label per station |
| **Windy categories** | Beach/city/park/airport/harbour stills worldwide | Stills + timelapse player | §2 | Free key | **PRIMARY global stills** for these categories |
| **YouTube official channels** | City/beach/port/airport live streams by operators/tourism boards | Live embed | §2 | Free | **PRIMARY video** for these categories, curated list |
| **NPS webcams** (parks) | See §8 | Stills + some streaming | §8 | Free key | **PRIMARY park layer (US)** |

Beach/city/park 3+: Windy stills + YouTube embeds + WebCOOS/NPS (US open) + Skyline still-embed where offered. EarthCam/Webcamtaxi/Surfline = link-out shelf, clearly labelled.

---

## 8. WILDLIFE / PARKS / VOLCANO / NATURE

| # | Provider | Coverage / depth | API / link | Media | Key | Licence | Rank / next tap |
|---|---|---|---|---|---|---|---|
| 1 | **explore.org** | 214+ live nature cams: bears (Katmai), eagles, oceans/reef, Africa, gorillas, pandas, farm… distributed via 20+ YouTube channels | Curated YouTube embeds; no public catalog API found | **Live video embed** (seasonal: Katmai late Jun–early Oct, highlights off-season → `PREVIOUSLY RECORDED`) | None for embeds | Nonprofit, free to viewers; embed via YouTube player, credit explore.org + partner | **PRIMARY wildlife video.** Curate channel/video IDs, health-check live status (Data API quota or manual), seasonal labels |
| 2 | **Africam** | Southern Africa waterholes/rivers: Tembe, Nkorho, Tau (Madikwe), Naledi/Olifants (Greater Kruger), Rosie's Pan… many shared via explore.org | YouTube embeds (Africam + Explore Africa) | **Live video embed**, night lights/IR at waterholes | None | Free to watch; embed via YouTube, credit Africam/lodge | **PRIMARY Africa wildlife** (with explore.org as same delivery rail — count as one rail, two catalogs) |
| 3 | **Cornell Lab / Monterey Bay Aquarium / zoos & aquariums** (pattern) | Bird feeders, reef, penguins, otters etc. via official YouTube/site players | Curated embeds | Live video embed | None | Operator terms; YouTube embed only | **TERTIARY catalog** — add per operator, verify embed enabled |
| 4 | **NPS Developer API — /webcams** | ~290 webcams across NPS units (Katmai Brooks Falls, Yellowstone Old Faithful, Yosemite El Capitan…); streaming + non-streaming metadata | https://www.nps.gov/subjects/developer/api-documentation.htm — `developer.nps.gov/api/v1/webcams?parkCode=…` | Metadata + stream/still URLs per cam (mixed) | **Free API key (data.gov tier, 1,000 req/hr) — owner-tap**; DEMO_KEY reported for trials (~1,000/hr) — don't ship DEMO_KEY as production | Free under data.gov terms; per-cam credit NPS/partner | **PRIMARY parks catalog.** Next tap: owner gets NPS/data.gov key → proxy |
| 5 | **NPS ARD air-quality cams** | 22 scientific cams, 20 major parks, archive to 2005 | NPS ARD pages | Stills **every 15 min** | None reported | US gov | SECONDARY park stills/history |
| 6 | **USGS volcano webcams** | 467 volcano-monitoring cams (Ashcam API count Dec 2026): Alaska (AVO), Cascades, Hawaii (HVO ~31), California, Yellowstone, Marianas | https://volcanoes.usgs.gov/vsc/api/hvoWebcamsApi/ + Ashcam `volcview.wr.usgs.gov/ashcam-api/webcamApi/` + HANS alerts https://volcanoes.usgs.gov/hans-public/api/volcano/ | JPEG stills **1–10 min** (`/cams/{id}/images/M.jpg`, `current.jpg`); Kīlauea crater cams also live on USGS YouTube (IDs rotate — discover, don't hardcode) | **None** | USGS-authored = US public domain, credit requested; "freely available, no guarantee of continuing support" | **PRIMARY volcano.** No tap. Pair cam + HANS alert level on the card |
| 7 | **FAA Weather Camera Program** | 230+ FAA sites Alaska/Hawaii + 280 third-party hosted (CO/ME/MI/MS/MT/UT/Canada…), expanding CONUS (64 new sites by 2028) | weathercams.faa.gov (map; no documented public API found in this pass) | Stills ~every 10 min daylight + 6h loop + clear-day comparison | None to view | US gov program; third-party cams keep owner terms | **Weather/airport stills, LINK/catalog-verify first.** Do not scrape the map backend; if no API, list as link-out + Windy/USGS/NPS fill the map |

Wildlife/nature 3+: explore.org/Africam (YouTube video) + NPS (catalog) + USGS (volcano stills) + Cornell/aquarium embeds. Strong, free, no card.

---

## 9. WEATHER / SATELLITE / SPACE

| # | Provider | Coverage | API / link | Media / freshness | Key | Licence | Rank |
|---|---|---|---|---|---|---|---|
| 1 | **NASA GIBS** | 1,000+ global satellite products; GOES-East/West GeoColor + MODIS/VIIRS true color, fires, clouds… | https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/gibs-api — WMTS `gibs.earthdata.nasa.gov/wmts/epsg3857/best/{LAYER}/default/{TIME}/GoogleMapsCompatible_Level7/{z}/{y}/{x}.png` | Tiles: GOES **10-min cadence, 20–55 min behind**, max zoom 7; MODIS/VIIRS daily, NRT ~3–5 hr | **None**, CORS `*` reported | Free/open; acknowledgement requested (GIBS/ESDIS) | **PRIMARY satellite layer.** Label `SATELLITE · {time} UTC (Xm ago)`, never "live". Already MTI6's closest-to-live Earth |
| 2 | **NOAA nowCOAST / GOES** | GOES visible/IR/water-vapour WMS, CONUS sectors | `nowcoast.noaa.gov/geoserver/observations/satellite/wms` (layers `goes_visible_imagery` 0.5km 5-min etc.) | WMS imagery, ~1–3 min latency reported for visible band | None, CORS `*` reported | US gov public domain | **SECONDARY/fresher GOES** where WMS fits the map stack; verify layer names at build |
| 3 | **NASA ISS live** | External HD cameras (Harmony module forward view; EHDC Earth views); ~90-min orbit, ~45 min day / 45 min night | NASA official YouTube live + https://www.nasa.gov/live (spacewalk/event coverage) | **Live video embed**; black = night, blue = signal gap, loop labelled "Previously Recorded" | None | NASA public stream; embed via YouTube | **PRIMARY space.** Card must explain black/blue/recorded states in one plain line each, or users read it as broken |
| 4 | **USGS/NPS/FAA/Digitraffic stills** (§5/§8) | Ground weather truth at a place | Above | Stills 10–15 min | Mixed | Above | **Ground-truth layer** under satellite: "what it looks like there now-ish" |
| 5 | **Windy weather cams** | Global weather-category stills | §2 | Stills | Free key | §2 | Global fill where no gov cam exists |

Weather/space 3+: GIBS + nowCOAST + ISS embed + ground stills. No provider sells/licences free live satellite video — do not promise it.

---

## 10. TRANSIT / AIRPORT / PORT

Honest pattern: **transit agencies publish vehicle positions and arrivals, not public platform cameras.** Airport/port *public* views are tourism/operator YouTube streams and EarthCam/Skyline players. There is no open global API for airport/port/transit CCTV, and MTI6 should not imply one.

| Category | What honestly exists | Providers (3+ where possible) | MTI6 treatment |
|---|---|---|---|
| **Transit** | GTFS-RT vehicle positions/arrivals (W4 lane), station-area traffic cams (TfL JamCams near stations, DOT cams near hubs), occasional operator YouTube (railcam channels) | TfL JamCams (§5) + state DOT cams (§3) + curated railcam YouTube embeds | Label as `NEAR {station}` traffic still / `RAILCAM · operator stream`. Never "platform camera" unless the operator publishes it as such |
| **Airport** | Plane-spotter/operator YouTube live (runway views), FAA weather cams at/near airfields (§8), Windy airport-category stills, Skyline/Webcamtaxi airport pages (link) | YouTube curated + FAA stills + Windy stills | Click-to-play embed or still + link-out. No airside/security views — public vantage only, as published |
| **Port / harbour** | Port-authority livestreams (e.g. Port of Los Angeles 2 cams via EarthCam player on port site — link, no embed offer), harbour YouTube lives (Portsmouth, Cape Town, Kingston…), Windy harbour stills, Skyline port cams | YouTube curated + Windy stills + official port page link | Embed only where YouTube/operator offers it; otherwise `LINK ONLY · opens {port}`. Pair with AIS ship layer (other lane) — cam shows the water, AIS names the ships; descriptions stay click-only |

---

## 11. STREET-LEVEL IMAGERY (not live — the "what does this street look like" layer)

| Provider | Coverage | API | Freshness | Key | Licence | Rank |
|---|---|---|---|---|---|---|
| **Mapillary** (Meta) | Global crowdsourced street photos incl. 360°, CV detections | API v4 `graph.mapillary.com` | **Archive photos, date per image** — label `STREET PHOTO · {date}`, never live | **Free access token — owner-tap** (mapillary.com/developer) | Images **CC BY-SA 4.0**; API data per terms | PRIMARY street layer |
| **KartaView** (ex-OpenStreetCam) | 100M+ images, 5M+ km, 80+ countries; uneven density | REST `api.openstreetcam.org` (nearby/bbox/tracks); docs kartaview.org — https://wiki.openstreetmap.org/wiki/KartaView | Archive photos, date per image | None for low volume reported | Images **CC BY-SA 4.0** | SECONDARY / open-licence backup |
| **Google Street View** | Deepest coverage | Static/Embed APIs, billing account | Archive | Card/billing | Proprietary, restrictive | **EXCLUDED** (card + terms). Mapillary/KartaView + live cams cover the need free |

Street 3rd source: OSM photos/Wikimedia Commons geotagged images (per-image licence check) as tertiary fill.

---

## 12. BUILD SHAPE (how this plugs into the Live Feed section, 49c0187)

**One camera record, every provider:**
`{ id, provider, name, place, country, city, category[traffic|weather|beach|park|city|transit|airport|port|wildlife|volcano|space|satellite|street], lat, lon, viewDirection?, media[hls|jpeg|mp4clip|youtube|link|tiles], mediaUrl, pageUrl, cadenceSec, lastUpdatedUtc, licence, attribution, keyState[none|owner-tap-pending|connected], freshnessLabel(computed) }`

**Adapter order (each behind the same record):**
1. Keyless catalogs first: Caltrans, TfL, Digitraffic, DGT (DATEX), Hong Kong, Singapore, USGS, GIBS, WSDOT keyless catalog, DriveBC.
2. Curated YouTube embeds: ISS, explore.org/Africam, city/beach/port/airport/railcam list (hand-verified official channels, click-to-play).
3. Keyed via proxy after owner taps: Windy (global stills), 511NY (already submitted), NPS, WSDOT AccessCode, Ontario 511, NSW, Mapillary, TfL key (optional).
4. Link-only shelf: EarthCam, Skyline video, Webcamtaxi, Surfline, DriveTexas, Bison Futé map, Japan operators, NYC DOT (until agreement).

**Quota governor (month coverage, no evasion accounts):** catalogs cached in proxy (511NY 10/min → fetch ≤1/2min shared; TfL anonymous 50/min → 1 fetch/min shared; Digitraffic 60/min/IP → cache; Windy offset/token limits → per-viewport fetch on open, never bulk-scan). Images: only cameras on screen, refresh at stated cadence, pause when tab hidden / Eye Comfort night dim. HLS/YouTube: one playing at a time, click-to-play. On 429/quota: step down to still → `STALE` with age → `NO_DATA`; never rotate accounts/IPs, never retry-storm.

**Health checks:** per-provider probe (catalog 200? sample still fresh? HLS playlist 200?) on a schedule; a provider failing shows `NOT_CONNECTED · last good HH:MM` on its pins, other providers keep working (3+ per function = failover, not decoration).

**Descriptions:** click-only — name, place, road/view direction, provider, cadence, age, licence credit, official page link. No identity/face/plate/GPS/wifi descriptions of people or vehicles in frame.

---

## 13. OWNER-TAP QUEUE (one by one, his hands, no card anywhere)

| Order | Tap | Unlocks | Notes |
|---|---|---|---|
| — | **511NY: already submitted — do not re-apply** | NY statewide cams + HLS | Wait for approval; key goes to proxy/secure store, never chat/frontend |
| 1 | **Windy Webcams free API key** (api.windy.com/keys) | Global stills/discovery A–Z, all categories | Biggest single unlock. Free tier limits in §2; Professional €9,990/yr = never |
| 2 | **NPS / data.gov free key** | 290 park webcams catalog | 1,000 req/hr |
| 3 | **WSDOT AccessCode** (email registration) | WA REST camera fields | Keyless catalog works meanwhile |
| 4 | **Mapillary free token** | Street-level photos global | CC BY-SA images |
| 5 | **Ontario 511 free key** + **NSW Open Data free key** | Canada-ON + Australia-NSW cams | Only when those regions are wanted on screen |
| 6 | Optional: TfL free key (500/min), Singapore data.gov.sg key, LTA DataMall account | Higher quotas | Only if anonymous limits actually bite |
| — | **Not taps, decisions:** NYC DOT data-sharing agreement; EarthCam/Skyline/Surfline licensing; TxDOT API justification | NYC city cams; commercial video embeds; Texas API | Each needs owner's specific go + paperwork; until then link-only/blocked as marked |

**No-tap build can start now:** Caltrans HLS+stills, TfL JamCams, Digitraffic, DGT, Hong Kong, Singapore, USGS volcano, GIBS satellite, ISS + explore/Africam YouTube embeds, WSDOT/DriveBC keyless catalogs, Skyline still-embeds where offered, link-only shelf.

---

## 14. EXCLUDED / DO-NOT-BUILD list (plain facts)

- Scraping EarthCam/SkylineWebcams/Webcamtaxi/Surfline/NEXCO/JARTIC/Bison Futé/DriveTexas portals or pulling their stream/CDN URLs: **OFF** (no licence; Skyline live video external = owner-only; Surfline embed = commercial terms; Bison Futé pages must not be iframed).
- Working around auth (FL511 DIVAS 401, TxDOT CORS Origin, tokenised HLS): **OFF**. Use the still/official player/link the provider publishes.
- Insecam-style aggregators of unsecured cameras, private/residential camera directories: **never** — public operator-published feeds only.
- Google Street View API: card/billing + proprietary — excluded, Mapillary/KartaView instead.
- Windy Professional (€9,990/yr), EarthCamTV/Skyline Premium/Surfline Premium subscriptions: paid — not needed, link-out instead.
- Calling stills/satellite/archive photos "LIVE": labelling law §1 governs every screen, including map pins, cards, and STAR answers.

---

## Sources (verified Dec 2026 via browser.search; provider pages as indexed)

Caltrans https://cwwp2.dot.ca.gov/documentation/cctv/cctv.htm · Windy https://api.windy.com/webcams/docs + https://api.windy.com:443/webcams/pricing · TfL https://irlpls.com/c/tfl-jamcams + FOI https://tfl.gov.uk/corporate/transparency/freedom-of-information/foi-request-detail?referenceId=FOI-1417-2526 · 511NY https://511ny.org/help/24 · FL511 licence check https://signal-lab.qdt.ai/datasets/florida-fl511-live-traffic-cameras · WSDOT https://irlpls.com/c/wsdot-cameras · TxDOT https://api.drivetexas.org/ · EarthCam/Skyline/Webcamtaxi https://worldeye.app/research/live-camera-platforms-compared + https://www.skylinewebcams.com/en/support/faq.html + https://www.webcamtaxi.com/en/about-us.html · Surfline embed https://support.surfline.com/hc/en-us/articles/13883563949979-Can-we-embed-a-forecast-or-a-cam-to-our-website · NPS https://www.nps.gov/subjects/developer/api-documentation.htm · USGS https://volcanoes.usgs.gov/vsc/api/hvoWebcamsApi/ + https://signal-lab.qdt.ai/datasets/usgs-ashcam-volcano-webcams-api · GIBS https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/gibs-api · ISS/NASA https://www.nasa.gov/blogs/spacestation/2026/12/24/spacewalkers-exit-station-to-replace-faulty-pump-with-spare/ · Digitraffic https://www.digitraffic.fi/en/road-traffic/ · DGT https://nap-pre.dgt.es/en/dataset?res_format=datex2 · Norway https://data.norge.no/en/data-services/0ea48c82-baa4-3fbf-b8f2-ddb1b8acf3d9/traffic-information · Germany https://bytetools.bytevancer.com/public-apis/government/autobahn-api · France https://traficmaintenant.com/en/sources/ · UK National Highways https://developer.data.nationalhighways.co.uk/faq · Singapore https://data.gov.sg/datasets/d_6cdb6b405b25aaaacbaf7689bcc6fae0/view · Hong Kong/Singapore/Spain catalog notes https://www.vigilmap.com/attributions · NSW https://signal-lab.qdt.ai/datasets/nsw-transport-live-traffic-cameras-api · Canada https://www.511on.ca/about/faq + https://ouvert.canada.ca/data/dataset/23a839e3-8fb4-4569-bb3d-c28a7621f687 · NZ https://nzta.govt.nz/about-us/our-data-and-official-information/use-our-data/about-the-apis · Mapillary/KartaView https://wiki.openstreetmap.org/wiki/KartaView · YouTube quota https://developers.google.com/youtube/data/determine_quota_cost · explore/Africam https://blog.rhinoafrica.com/2017/08/22/5-best-live-cams-africa-wild/

---
