# Satellites + live feeds, every country — census + hookup types (2026-12-26)

Owner ask: every space/tile in Free-Roam/Drone built real; do we have all
satellites, live feeds and sources from every country; get all source
providers with any hookup (wireless, keys, keyless); what hookup types can
any provider connect by?

## Plain answer

- **No live satellite video exists for every place.** GEO weather satellites
  send still pictures every ~10–15 minutes. Optical/SAR satellites send
  dated scenes hours to days old. Live means planes, ships, cameras, radar,
  lightning, and computed satellite positions.
- **Every country is covered** by the GEO ring + global dated imagery:
  GOES-West (Pacific/W Americas) · GOES-East (Americas) · Meteosat 0°
  (Europe/Africa/Atlantic) · Meteosat IODC (Indian Ocean/Middle East) ·
  Himawari (Asia/Pacific). `geoSectorForLongitude()` picks the sector.
- Census: **66 providers** — 7 wired free · 2 key stored not connected
  (Cesium, Mapbox) · 35 not connected · 13 paid skip · 8 park/verify ·
  1 dead (AISStream, shutting down 2026-12-31, DO NOT GET).
- Hookup types: **30** — 9 present seam · 15 partial · 6 missing/gated.
  A present seam is not a connection.

Machine copies: `src/satellite-live-feed-census.ts` (providers, GEO
sectors, STAC/GIBS/CelesTrak request planners, stack planner),
`src/provider-hookup-types.ts` (transports + auth styles). Wired into
Town Cameras panel census block. Test:
`scripts/satellite-live-feed-census-test.mjs`.

## Hookup types any provider can connect by

Browser-direct: HTTPS REST, HTTPS tiles {z}/{x}/{y}, OGC WMTS, OGC WMS,
GraphQL, WebSocket, Socket.IO, SSE, MQTT-over-WebSocket, gRPC-web,
RSS/Atom, HLS/DASH video, WebRTC, device wireless (GPS/Bluetooth/NFC/
USB/Serial/Wi-Fi state, owner tap).
Gateway/server: keyed HTTPS REST (keys stay server-side), STAC search,
COG range reads, S3/object storage, OGC WFS/WCS, webhook in/out,
JSON-RPC (read-only), file drop/email, Tailscale.
Missing/gated (server/hardware/owner ruling): AMQP/Kafka, RTSP/RTP
camera transcode, raw UDP/TCP, FTP/SFTP pickup, DVB-S dish broadcast
(EUMETCast/GEONETCast), direct satellite link (Starlink/Iridium).

Auth styles: keyless · API key header · API key in URL (gateway only) ·
OAuth bearer free account · basic username/password (server only) ·
HMAC signature (webhooks) · signed short-lived URL · mTLS · IP
allowlist · device permission (owner tap) · agency approval.

## Get-next order (free, email-only-or-skip, skip hard → next)

1. Keyless, wire + dated test: GOES-West/Himawari GIBS sector layers,
   EUMETView Meteosat WMS, GK-2A/JPSS public S3, CoastWatch ERDDAP,
   DSCOVR EPIC, Planetary Computer/Earth Search/INPE STAC, SatNOGS,
   RainViewer, GTFS-RT, official YouTube embeds.
2. Free accounts, no card, keys to Netlify `MTI6_*` names in census:
   Copernicus CDSE, NASA Earthdata, USGS, EUMETSAT, JAXA G-Portal,
   ISRO Bhoonidhi, CSA EODMS, Space-Track, N2YO, Windy Webcams.
   KEY_STORED ≠ CONNECTED until a dated query is tested.
3. Park/verify licence or access: Earth Engine (use class), CONAE,
   MBRSC, ASI PRISMA, Jilin/Gaofen, Electro-L/Arktika, Blitzortung.
4. Paid stays closed without Daniel's specific yes per named service:
   Planet, Vantor/Maxar, BlackSky, Capella, ICEYE, Satellogic,
   Axelspace, Airbus, KARI, GHGSat, Spire, Synspective/iQPS, Pixxel.
   Open subsets (Umbra/Wyvern/Capella/ICEYE samples) are the free leg.

## Truth rules kept

Provider + acquisition time + resolution + licence/attribution + scene
age on every layer; dated never labelled live; receiver/camera gaps =
NO_DATA; requester-pays buckets refused (they bill the caller); keys
never in chat/code, Netlify/Secure Vault only; execution DISABLED;
main/PR #1/production untouched.

Sources checked 2026-12-26: NASA Earthdata GIBS API docs; Copernicus
Data Space STAC/OData docs; EUMETSAT Data Store/EUMETView docs; NOAA
GOES + JMA Himawari AWS Open Data registry; USGS Landsat data access;
Microsoft Planetary Computer + Element 84 Earth Search STAC docs;
CelesTrak GP + SatNOGS + N2YO API docs; provider pages in census notes.
