# Universal Data Discovery Engine + STAC Registry — 2026-12-26

Owner direction (Dec 26): use large databases/catalogs (Mobility
Database first) to discover providers for World Globe, Crypto
World, Earnings, Free-Roam, Drone, STAR, Tribes, Workers, Angels;
add the STAC master registry (22 entries). Go-ahead tap
"Go ahead anyway" Dec 26 23:08 EST for this lane, development only.

## What landed

- `src/discovery-stac-registry.ts` — 20 discovery catalogs +
  22 STAC entries, Guardian validation, capability router, counts,
  validator. Execution DISABLED; nothing newly connected by listing.
- `src/components/settings/DiscoveryStacPanel.tsx` — Settings →
  Function Hooks → "Discovery network + STAC — find every provider"
  (search + access filter, big text).
- `scripts/discovery-stac-test.mjs`.

## Discovery catalogs (20)

Mobility Database, Transitland Atlas, Overture Maps, OpenStreetMap,
Geofabrik, Microsoft Planetary Computer, NASA Earthdata/CMR, USGS
National Map, World Bank Data Catalog, Data.gov, NYC Open Data,
OpenAlex, Crossref, DefiLlama, AWS Open Data Registry, Google
Earth Engine Data Catalog, STAC Index, Copernicus Data Space,
EUMETSAT, OpenGeos Geospatial Data Catalogs.

Each entry: what it discovers (one sentence), connection method,
access class (KEYLESS / FREE_SIGNUP / FREE_DOWNLOAD / SELF_HOSTED /
RESTRICTED / PAID / UNVERIFIED), freshness independently (LIVE /
DELAYED / HISTORICAL / STATIC / STALE / NOT_CONNECTED), build lane,
COMPLEMENT vs FALLBACK with next catalog named, licence, Guardian
verification requirement, connection status, source URL.

Access verified Dec 26 against official sources. Key splits:
keyless discovery but gated download/scale (NASA CMR search keyless,
Earthdata Login to download; Mobility CSV free, hosted API free
sign-up; Transitland Atlas CC-BY download, REST API key; OpenAlex
keyless casual budget, free key for scale; Data.gov free key).
Licence traps recorded: DefiLlama free but non-commercial/no
republish; Overture/OSM/Geofabrik ODbL share-alike; NYC Open Data
licence ambiguity; per-feed/per-collection/per-dataset terms.

Status honesty (42 total): 38 NOT_CONNECTED, 3 wired keyless
untested (OpenStreetMap, World Bank, Crossref), 1 recorded live
dated (DefiLlama, observation only). Access: 17 keyless, 18 free
download, 3 free sign-up, 1 restricted, 3 unverified = 42. A
catalog listing is never a live feed.

## STAC registry (22 = 12 + 10)

12 upstream catalog collection indexes from OpenGeos
geospatial-data-catalogs (JSON + TSV, daily): AWS Open Data, AWS
Open Geospatial, AWS STAC catalogs, STAC Index catalogs, Earth
Engine, Planetary Computer, NASA CMR STAC, and Copernicus
Atmosphere / Climate / Emergency / Land / Marine products.

10 STAC API/catalog roots: Planetary Computer, NASA CMR, Element 84
Earth Search, Copernicus Data Space, USGS Landsat, Overture Maps,
STAC Index, Digital Earth Africa, Brazil Data Cube (INPE),
EUMETSAT (no public native STAC root verified; via NASA CMR,
UNVERIFIED). Copernicus root is stac.dataspace.copernicus.eu/v1
(legacy catalogue root deprecated 2025-11-17).

All 22 NOT_CONNECTED: master indexes link upstream catalogs; the
datasets inside are not downloaded, imported, or connected. Dated
satellite imagery is never live video.

Note on Daniel's pasted Skype download links for the STAC JSON/TSV
master files: not fetched (unverified file host); the registry was
rebuilt from the upstream OpenGeos sources instead, with the same
12 + 10 structure.

## Guardian + router

`guardianValidate(entry)` → ALLOW_DISCOVERY / NEEDS_FREE_SIGNUP /
NEEDS_LICENCE_CHECK / PAID_NEEDS_DANIEL_YES / BLOCKED_RESTRICTED /
UNVERIFIED_CHECK_FIRST. `routeDiscovery(lane)` orders complements
before fallbacks per lane. Paid (DefiLlama Pro, Transitland paid,
Crossref Metadata Plus, Planetary Computer Pro) needs Daniel's
specific yes; spend DISABLED. Free sign-ups email-only-or-skip,
keys to Netlify secrets only.

## Next

1. Dated probes for keyless discovery legs (Planetary STAC search,
   NASA CMR search, USGS TNM, NYC SODA, OpenAlex) before any
   CONNECTED claim.
2. Mobility/Transitland feed triage per feed (licence +
   authentication_type, dedupe) feeding the 2,100-provider import
   lane; feeds are complements, not fallbacks.
3. Overture theme download plan (storage/compute decision) for
   Free-Roam buildings/roads; no VPS purchase authorized.
4. Verify EUMETSAT access tier + DE Africa collections endpoint.
5. Save newest head leg by leg (Drive/OneDrive/emails) — not done
   in this lane, not "all saved".
