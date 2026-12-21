# Social / Camera / Traffic / Wireless APIs — 2026-12-20

24 registry entries in `src/api-rotation.ts` (`LIVE_TOWN_APIS` included in
`API_REGISTRY_JSON` = 59 rows):
social (Bluesky, Mastodon, YouTube, Lemmy, Pixelfed, SocialAPI,
Zernio), camera/transit (Road511, 511NY, NYC DOT, 511 SF Bay),
city (Socrata 311, NYC Open Data), air/news (OpenAQ, AirNow,
Guardian, NYT, NewsData, GNews), wireless (ADSB.lol, AISHub,
RTL-SDR), glue (httpbin, Activepieces).

Truth: keyless public reads only where marked K; YouTube/511NY/
SF511/OpenAQ/AirNow/news/Activepieces are free owner-tap key
queue; Road511 is a 14-day trial then paid — REFERENCE, never
counted free; NYC DOT blocked until agreement; AISHub needs own
receiver feed; RTL-SDR is local hardware.

Privacy law on every row: `NO_TRACKING_PEOPLE` — public content,
infrastructure, and aggregates only. No identity, face, plate,
precise home location, follower profiling, or tracking a person/
vehicle over time. 311 data aggregate to borough/ZIP/grid;
cameras road-level stills/events only; ADSB filter privacy
aircraft. No keys fetched, no accounts created, CAN_EXECUTE=false.
