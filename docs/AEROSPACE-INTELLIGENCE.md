# Aerospace Intelligence Layer (Phase 2) — staged slice

World Globe category, distinct from crypto. Public ADS-B only; no private
tracking, no face recognition. Route is shown only if a licensed provider
actually returns it — ADS-B does not carry route, so it reads NOT KNOWN.

## Wired now (existing, verified)
- adsb.lol via gateway `flights.nearby` (keyless, server-side proxy,
  max 40 aircraft, radius ≤100 NM, one explicit tap — never polled).
  Data ODbL 1.0: attribution shown in panel + card; share-alike applies
  to redistributed derived databases. Unkeyed limit ~500 req/day/IP
  (provider docs, Dec 2026) — the gateway IP is shared, so tap-to-query
  only; a free adhoc key (1,000/day) is a Daniel-tap option, not assumed.
- Truth labels (exact): LIVE (≤60s from fetch) | DELAYED (≤5min) |
  STALE (>5min/unknown fetch time) | NOT_CONNECTED (not queried) |
  NO_DATA (answered empty) | ERROR. DISCONNECTED reserved for a future
  streaming transport. Simulated data is never shown as live.
- Big labels, nearest aircraft, READ TO ME, visibility toggle (existing
  flights layer switch), tap plane = callsign/reg/type/alt/speed/heading/
  distance; unknown fields read UNKNOWN.

## Not connected (needs Daniel tap / licence ruling)
- ADS-B Exchange: Community API $10/mo via RapidAPI, 10,000 req/mo,
  NON-COMMERCIAL only; commercial = Enterprise quote, annual commitment.
  Not free, not redistributable under Community terms. NOT_CONNECTED.
- OpenSky: free tier is non-profit research/education; commercial or
  operational product use needs written licence. OAuth2 client
  credentials; 400 credits/day anonymous, 4,000/day account.
  Env names recorded only (MTI6_OPENSKY_CLIENT_ID/SECRET). NOT_CONNECTED.
- Airports/airspace: OurAirports public-domain nightly CSVs (~12.8MB
  airports.csv) — server-side lookup seam, never bundled. NOT_CONNECTED.
- Aviation weather: aviationweather.gov (NOAA/NWS public domain,
  keyless, 100 req/min, no CORS → gateway leg). NOT_CONNECTED.
- Flight status/schedules/cargo/history: no licensed provider yet;
  adsb.lol daily history archives are ODbL but multi-GB — vault only.
  All NOT_CONNECTED; no live claim without provider data.
