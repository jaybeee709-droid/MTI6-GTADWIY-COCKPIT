# Dated probes — 2026-12-27

Sequential Deploy Preview probes (head 9849f77), catalog/read only,
no inference/sessions/credits/writes. 23 rows: 17 CONNECTION_TESTED,
1 MEASURED_NO_DATA (Simli count 0), 1 AUTH_REJECTED (Anam),
1 NOT_CONFIGURED (Mapbox — presence false in gateway.status),
1 UPSTREAM_ERROR (OpenSky 502, not retried), 2 NOT_MEASURED_NO_ACTION
(TfNSW, TomTom). Connection-tested is not LIVE and not STAR routing.

Own-plan payload bugs found and fixed: Guardian limit->pageSize,
adsb.lol radiusNm->dist, Mapbox q->query (probe plan, universal
registry, api-hookup probes). Those three plus three catalog replies
cut off in transit were rechecked once.

Next lanes: cameras.nsw gateway leg wired (MTI6_NSW_API_KEY,
still-image metadata, CC BY 4.0) — dated probe owed after deploy.
Anam key re-copy dashboard-to-Netlify by NAME. Mapbox pk token
placement as MTI6_MAPBOX_PUBLIC_TOKEN. OpenSky recheck later.
