# Probes / CI / Preview — 2026-12-29 (Lane E)

Base: detached `676d4b0` (`676d4b00adf3f920130194838725e55314d21b4a`).
Main untouched, PR #1 unmerged, execution DISABLED, CAN_EXECUTE=false.
No shared files edited in this lane; integrator status changes are
listed at the end for the integrator to apply.

## The 18 CONFIGURED_UNTESTED legs

Source of the list, counted in code at base: `src/research2928-cameras.ts`
(2) + `src/research2928-markets.ts` (4) + `src/research2928-security.ts`
(7) + `WORLDCAMS_NEW_ACTIONS` in `src/research2928-worldcams.ts` (5)
= **18**. Handlers: `netlify/functions/mti6-proxy-research2928-{cameras,
markets,security,worldcams}.mjs`, dispatched by `mti6-proxy.mjs`.
`src/research2928-catalog.ts` carries no gateway legs.

## Method (dated evidence, Dec 29 2026)

- Upstream: exactly **one** keyless request per leg, sequential,
  2026-12-29 16:06–16:07 EST, same fixed URL/params/User-Agent
  (`MTI6-GTADWIY-COCKPIT/1.0 (owner gateway; contact via app)`) the
  handler sends, bounded smallest payload (limit 1–3 where the handler
  allows). Status/shape only recorded; no secrets sent or received;
  no retry on any failure. No leg answered 429, so no provider
  hard-stop was triggered.
- Gateway: Deploy Preview root + one `gateway.ping` POST to
  `/api/mti6` (the gateway path pattern from code: same-origin
  `POST /api/mti6 {action, payload}`), 2026-12-29 16:17 EST. Both
  answered **HTTP 401** with a "Login Redirect" HTML body — deploy
  protection, request never reached the handler. No per-leg gateway
  calls were burned after ping failed.
- Verdict rule: `CONNECTION_TESTED` only with dated gateway evidence;
  upstream-only success = `UPSTREAM_OK_GATEWAY_OWED`; upstream
  failure = `UPSTREAM_FAIL_GATEWAY_OWED`. Nothing is LIVE.

## Per-leg results (2026-12-29, EST)

| # | action | upstream request (one) | upstream result | shape observed | verdict |
|---|--------|------------------------|-----------------|----------------|---------|
| 1 | austin.cameras | Socrata b4k4-adkb, TURNED_ON, $limit=1 | HTTP 200, 2.19s, 297B JSON | array[1], keys camera_id/camera_status/location/location_name/modified_date/screenshot_address — matches parser | UPSTREAM_OK_GATEWAY_OWED |
| 2 | iceland.webcams | gagnaveita.vegagerdin.is/api/vefmyndavelar2014_1 | HTTP 200, 2.85s, 136467B JSON | array[493], keys Breidd/Lengd/Maelist_nr/Myndavel/NrVegur/PntX/PntY/Skyring/Slod/Vegheiti — matches parser; licence still secondary-reported, confirm owed | UPSTREAM_OK_GATEWAY_OWED |
| 3 | trifecta.sentiment | trifectasignals.com/fear-gauge.json | connection closed without response, 1.80s | none | UPSTREAM_FAIL_GATEWAY_OWED |
| 4 | bis.rates | stats.bis.org WS_XRU/D.JP.JPY.A lastNObservations=3 format=csv | HTTP 503, 1.97s, HTML | error page, no CSV; handler would map to 502 UPSTREAM_ERROR (503 is not a 429 hard stop) | UPSTREAM_FAIL_GATEWAY_OWED |
| 5 | commodityorigins.index | commodityorigins.com/data/index.json | HTTP 200, 1.66s, 94081B JSON | object keys categories[11]/commodities[120]/generated_at/license/site; slug=coffee filter + price vintage not row-verified in this shape-only probe | UPSTREAM_OK_GATEWAY_OWED |
| 6 | fxtrusts.headlines | fxtrusts.com/api/v1/market-news?limit=3&category=forex | HTTP 200, 2.52s, 5728B JSON | object with articles[3]/attribution/cached/expired/ok/rateLimit/stale/updatedAt; summary/insights drop not row-verified here | UPSTREAM_OK_GATEWAY_OWED |
| 7 | carpathian.threats | api.carpathian.ai/public/threat-intel/blocklist.txt (kind=ip) | HTTP 200, 1.87s, 39789B text | ~2814 lines, header comment first — matches parser; kind=path (paths.csv) not probed, still owed | UPSTREAM_OK_GATEWAY_OWED |
| 8 | scamblocklist.check | raw.githubusercontent.com/durablenapkin/scamblocklist/master/hosts.txt | HTTP 200, 1.23s, 58944B text | ~2160 lines, HOSTS format with header comment | UPSTREAM_OK_GATEWAY_OWED |
| 9 | shadowwhisperer.check | raw.githubusercontent.com/ShadowWhisperer/BlockLists/master/Lists/Scam (category=scam) | HTTP 200, 1.64s, 112410B text | ~6199 lines, comment header; category=malware not probed, still owed | UPSTREAM_OK_GATEWAY_OWED |
| 10 | epss.score | api.first.org/data/v1/epss?cve=CVE-2021-44228 | HTTP 200, 1.27s, 203B JSON | object with data[1]/total/version | UPSTREAM_OK_GATEWAY_OWED |
| 11 | osv.query | POST api.osv.dev/v1/query {lodash, npm, 4.17.20} | read timeout at 25.66s (probe cap 25s) | none; exceeds the gateway UPSTREAM_TIMEOUT_MS=10000, so the gateway leg would also time out on this evidence | UPSTREAM_FAIL_GATEWAY_OWED |
| 12 | hibp.breaches | haveibeenpwned.com/api/v3/breaches?domain=adobe.com | HTTP 200, 1.30s, 1059B JSON | array[1], catalogue keys (Name/Title/Domain/BreachDate/DataClasses/flags) | UPSTREAM_OK_GATEWAY_OWED |
| 13 | hibp.range | api.pwnedpasswords.com/range/21BD1, Add-Padding: true | HTTP 200, 1.41s, 76324B text | ~1943 suffix:count lines (padding included) | UPSTREAM_OK_GATEWAY_OWED |
| 14 | cameras.singapore | api.data.gov.sg/v1/transport/traffic-images | HTTP 200, 2.28s, 1046B JSON | object keys api_info/items[1]; inner cameras[] count not shape-verified here | UPSTREAM_OK_GATEWAY_OWED |
| 15 | cameras.calgary | data.calgary.ca/resource/k7p9-kppz.json?$limit=1 | HTTP 200, 2.05s, 365B JSON | array[1], keys camera_location/camera_url/point/quadrant (+computed_region); parser title fields (description/name/location/camera_name) absent — title falls back, lat/lon from point, camera_url present; row-level parse unconfirmed | UPSTREAM_OK_GATEWAY_OWED |
| 16 | cameras.livetrafficcam | livetrafficcam.com/api/cams.json?state=TX | HTTP 200, 1.62s, 2544B JSON | object with cams[7] | UPSTREAM_OK_GATEWAY_OWED |
| 17 | cameras.quebec | ws.mapserver.transports.gouv.qc.ca WFS getfeature ms:infos_cameras count=1 geojson | HTTP 200, 1.50s, 913B GeoJSON | object keys bbox/features[1]/name/type | UPSTREAM_OK_GATEWAY_OWED |
| 18 | cameras.taiwan | tisvcloud.freeway.gov.tw/history/motc20/CCTV.xml | connection closed without response, 11.09s | none; also past the gateway 10s upstream timeout | UPSTREAM_FAIL_GATEWAY_OWED |

### Verdict counts (parts sum to 18)

- `UPSTREAM_OK_GATEWAY_OWED`: **14**
- `UPSTREAM_FAIL_GATEWAY_OWED`: **4** (trifecta.sentiment disconnect,
  bis.rates HTTP 503, osv.query timeout, cameras.taiwan disconnect)
- `CONNECTION_TESTED`: **0** — no dated gateway evidence exists; the
  preview gateway answered 401 before the handler.
- Total: 14 + 4 + 0 = **18**. Every leg stays `CONFIGURED_UNTESTED`.
  Upstream success is not connection, not LIVE, not STAR-authorized.
  The 4 failures were not retried (one request per leg); each owes a
  single later recheck, never a retry loop.

## Deploy Preview verify

- URL: https://deploy-preview-1--mti6-gtadwiy-cockpit.netlify.app
- Netlify deploy status at exact head `676d4b0`: context
  `netlify/mti6-gtadwiy-cockpit/deploy-preview`, state **success**,
  "Deploy Preview ready!", created 2026-12-29T17:47:44Z (12:47 EST).
  At `6d77152` the same context was success at 2026-12-29T17:13Z
  window (superseded by 676d4b0).
- Reachability recheck 2026-12-29 16:17 EST: root `GET /` → **401**
  "Login Redirect" HTML; gateway `POST /api/mti6 {action:"gateway.ping"}`
  → **401**, same body. Deploy-ready ≠ publicly reachable: deploy
  protection still gates the preview, consistent with the Dec 29
  ~11:49 EST Lane A record. A dated gateway probe per leg still owes
  an authorized preview session (owner tap/session).

## Hosted CI — exact heads (adjudicated by exact SHA)

Read 2026-12-29 ~16:20 EST via the public GitHub REST API
(check-runs + actions/runs?head_sha + combined status; the GitHub
connector's reviewed read tools expose no Actions/checks tool, and
`gh` is not logged in on this machine). One unauthenticated request
in the first batch hit the shared-IP API rate limit (403); the
adjudication below is from the completed reads, not that response.

### 6d77152 (`6d77152bd9ebb90e64a45438891a91cf5bc9f0cd`) — GREEN

- Actions: 1 run, `workforce-ci` (push, development), run 52571905715
  attempt 1, completed **success** 2026-12-29T17:11:38Z→17:14:25Z.
  Check-run `gates` (github-actions) completed success.
- Netlify check-runs (4 total with gates): Header rules success
  (6 rules), Redirect rules neutral (none), Pages changed neutral
  (33 new files).
- Combined status: **success** — deploy-preview "Deploy Preview ready!".

### 676d4b0 (`676d4b00adf3f920130194838725e55314d21b4a`) — GREEN

- Actions: 1 run, `workforce-ci` (push, development), run 52573989200
  attempt 1, completed **success** 2026-12-29T17:22:51Z→17:24:49Z.
  Check-run `gates` (github-actions) completed success.
- Netlify check-runs: Header rules success (6 rules), Redirect rules
  neutral (none), Pages changed neutral (1 new file).
- Combined status: **success** — deploy-preview "Deploy Preview ready!"
  (2026-12-29T17:47:44Z).

### Intermediate vs final

Each exact head has exactly one Actions run (attempt 1) and it is
green; there are no intermediate chunk reds **at these two SHAs** to
adjudicate away, and no re-run was needed. Neutral Netlify checks
(redirect/pages) are informational, not failures. CI green proves
the hosted gates + deploy build at those SHAs only — it does not
promote any leg, and the preview remains 401-gated for probing.

## Integrator status changes to apply (no shared edits in this lane)

1. **Promote nothing.** All 18 legs stay `CONFIGURED_UNTESTED`;
   `CONNECTION_TESTED` count stays 0 for this set.
2. Record dated upstream evidence 2026-12-29 per leg from the table:
   14 legs `UPSTREAM_OK_GATEWAY_OWED`, 4 legs
   `UPSTREAM_FAIL_GATEWAY_OWED` (trifecta.sentiment, bis.rates,
   osv.query, cameras.taiwan) — single later recheck owed each, no
   retry loop, 429/402 hard stop still applies.
3. Sub-variant probes still owed before any promotion claim:
   carpathian.threats kind=path, shadowwhisperer.check
   category=malware, bis.rates WS_EER dataset, commodityorigins.index
   slug=coffee row/vintage confirm, fxtrusts.headlines
   summary/insights-drop confirm, cameras.singapore inner cameras[]
   count, cameras.calgary row-level parse (title fallback),
   iceland.webcams official licence confirmation.
4. Gateway probe owed for all 18 through an authorized Deploy
   Preview session; unauthenticated preview access is 401
   (deploy protection) as of 2026-12-29 16:17 EST.
5. CI/preview record: hosted CI GREEN exact at both `6d77152` and
   `676d4b0`; Deploy Preview ready at `676d4b0`, still 401-gated.
