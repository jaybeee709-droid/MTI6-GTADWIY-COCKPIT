# Lanes 9–12 — keyless cameras, Overture, Planetary Computer, Mobility triage (2026-12-27)

Base: origin/development `6e831e7`. Main frozen, PR #1 hold, execution
disabled. All four lanes are **pure plan+parse consumers** in new files
only (`src/lanes9-12-*.ts`, `scripts/lanes9-12-test.mjs`). Nothing
fetches, nothing is connected or live, no bulk download, no scraping,
no private/enforcement cameras. States: `CONSUMER_READY_UNTESTED` /
`PLAN_ONLY_NOT_CONNECTED` until a dated probe lands.

## Audit (no duplicates)

- Lane 9 legs were already catalogued `CANDIDATE_FREE` / "registry
  consumer next" in `src/world-camera-registry.ts`: seattle-sdot,
  kingcounty-cams, quebec511, taiwan-motc, finland-digitraffic,
  hongkong-td, spain-dgt, drivebc. This lane builds those consumers.
  USGS Ashcam stills are new (registry only had USGS YouTube link-out).
- Overture Maps, Microsoft Planetary Computer, Mobility Database were
  registry rows only in `src/discovery-stac-registry.ts`
  (`NOT_CONNECTED`); a generic `stacSearchPlan` existed in
  `src/satellite-live-feed-census.ts` and is reused, not duplicated.
- Mobility complements Transitland Atlas / existing MTA GTFS-RT and
  Transitland legs; it adds triage only, no second feed consumer.

## Lane 9 — keyless cameras (`lanes9-12-cameras.ts`)

| Source | Catalogue | Media | Licence / attribution |
|---|---|---|---|
| Seattle SDOT | ArcGIS FeatureServer GeoJSON | STILL | PDDL (Seattle GIS) / SDOT |
| King County | ArcGIS MapServer layer 4 GeoJSON | STILL | King County copyright, attribution; images pinned `info.kingcounty.gov` |
| Québec 511 | MTMD WFS GeoJSON | LINK_OUT | CC BY 4.0 locations only; clip embed unconfirmed |
| Taiwan MOTC | Freeway Bureau `CCTV.xml` | LINK_OUT | OGDL Taiwan v1.0; MJPEG stream, not a still |
| Finland Digitraffic | `tie.digitraffic.fi` weathercam stations | STILL | CC BY 4.0 / Fintraffic; `Digitraffic-User` header |
| Hong Kong TD | location XML + `{key}.JPG` | STILL | DATA.GOV.HK terms with credit; 2 min, 320×240 |
| Spain DGT | DATEX II v3.7 DevicePublication | STILL | CC BY (NAP); excl. Catalonia/Basque |
| DriveBC | `drivebc.ca/api/webcams/` JSON | STILL | OGL–BC with attribution statement |
| USGS Ashcam | `volcview.wr.usgs.gov` webcamApi | STILL | USGS public domain, credit USGS; read endpoints only |

Guards: image URLs pinned to official HTTPS hosts (Seattle pin owed at
probe — its image field name is UNVERIFIED), stream extensions refused
as stills, Québec/Taiwan never derived into still/clip URLs, Finland
keeps only gathering + inCollection presets, Ashcam drops non-USGS
image hosts, cap 40/query, bbox filter, dedupe by source+id. A still
is never live video; age from `capturedAt` or UNKNOWN. Hong Kong
"No Service" frames and DriveBC stale cams must be labelled by age/UI,
not hidden or called live.

## Lane 10 — Overture Maps (`lanes9-12-overture.ts`)

Buildings/transportation/base/divisions **ODbL 1.0 share-alike**;
places **CDLA-Permissive 2.0** (Foursquare records Apache 2.0);
addresses per-source. STAC-first (`stac.overturemaps.org`), pinned
release (`yyyy-mm-dd.n`, old releases removed upstream), bbox cap
1 deg² and 64 files — planet bulk refused. DuckDB read-in-place SQL
is generated as a string for a future worker, never run here.
Per-record `sources[].license` gate: ODbL rows flip an extract to
share-alike, unknown licence = hold. Monthly snapshot = DELAYED,
never live; footprints are not interiors, private homes never
inferred; places verify against a second source before display.

## Lane 11 — Planetary Computer STAC (`lanes9-12-planetary.ts`)

Allowlist with per-collection licence: sentinel-2-l2a, landsat-c2-l2,
sentinel-1-rtc, cop-dem-glo-30, naip, era5-pds. Unknown collections
held until licence-checked and added deliberately. Search keyless,
limit capped 100, bbox capped, optional `eo:cloud_cover` filter.
Item parser keeps datetime/cloud/assets and labels dated imagery
never live (UNKNOWN datetime never presented as current). SAS signing
is a plan only: Azure Blob https hrefs from search results, no
re-signing, signed URLs (~45 min) never stored/logged/shared.
Planetary Computer Pro is paid and not used.

## Lane 12 — Mobility Database triage (`lanes9-12-mobility.ts`)

Keyless catalog CSV (`files.mobilitydatabase.org/feeds_v2.csv`, CC0
metadata) parsed with a real RFC4180 parser; hosted API is a free
account (refresh-token env **name** only:
`MTI6_MOBILITY_DATABASE_REFRESH_TOKEN`). Per-feed verdicts:
`READY_KEYLESS`, `NEEDS_AGENCY_KEY` (authentication_type 1/2 —
producer-issued), `NEEDS_LICENCE_REVIEW` (no licence_url; CC0 metadata
is not a feed licence), `INACTIVE_OR_DEPRECATED` (incl. redirect to
replacement), `NO_PRODUCER_URL`, `DUPLICATE` (same id or
type+producer_url). GTFS-RT needs its `static_reference` schedule;
trip updates are PREDICTED, never live positions unless `vp`.

## Next (owner/probe steps, not done here)

1. Dated keyless probe per Lane 9 catalogue (one small request each,
   429 = hard stop), pin Seattle image host/fields and King County
   explicit `outFields` (never fetch staff/asset columns), then wire
   into map/gateway and flip registry state with the probe date.
2. Overture: resolve current release from STAC, run the DuckDB plan
   for one AOI in a worker, record ODbL attribution in UI.
3. Planetary: one dated search + sign + read-in-place probe.
4. Mobility: download catalog CSV once, triage, shortlist
   READY_KEYLESS feeds for Daniel's places; agency-key feeds need his
   tap per agency.
