# Universal Connector Registry — 2026-12-30 (Lane I)

Repo-first audit at base `e97ab0f`: the transports already exist.
This lane builds only the missing piece — one profile shape every
provider is described in before anything connects — in
`src/universal-connector-registry.ts`, tested by
`scripts/universal-connector-registry-test.mjs`. It is **not wired**
into any panel yet (no shared edits this lane); wiring is a later
integration step that imports the registry into a connector surface.
Execution DISABLED throughout; nothing here fetches or connects.

## Already in — cited, not rebuilt

| Surface | Count | Evidence |
|---|---|---|
| Wireless connectors | 15 | `src/wireless-connectors.ts` |
| Public sockets (tap-connect) | 20 | `src/live-connections.ts` `PUBLIC_SOCKETS` |
| MQTT-over-WSS feeds | 5 | `src/hookups-full.ts` `MQTT_FEEDS` |
| RPC catalog | 15 chains (14 EVM + Solana) / 21 endpoints | `src/rpc-api-catalog.ts` |
| Wireless-live RPC legs | 14 chains / 35 legs (separate denominator) | `src/wireless-live.ts` `RPC_LEGS` |
| HTTPS keyless feeds | 32 | `src/live-feeds-keyless.ts` `KEYLESS_FEEDS` |
| HTTPS wireless tap feeds | 26 | `src/wireless-live.ts` `WIRELESS_FEEDS` |
| Connector catalog | 47 = 1 keyless-live GitHub + 46 NOT_CONNECTED | `src/hookups-full.ts` `CONNECTORS` |
| Gateway census | 207 actions / 140 families | `src/gateway-action-census.ts` |
| Wireless/socket/RPC/HTTPS plan | 19 rows, all NOT_CONNECTED/UNMEASURED | `src/wireless-socket-rpc-https-plan.ts` |
| Acquisition queue | derived from 24 master domains | `src/universal-connector-acquisition.ts` |

The test pins each audit count against the real module by live
import, so drift in either direction fails the suite.

## Six connection families

`PUBLIC_API_FEED` (HTTPS REST/GraphQL/RPC), `STREAMING_SOCKET`
(WebSocket/SSE/MQTT-over-WS), `FILE_DATASET` (downloads, bulk data,
tiles), `REPOSITORY_CODE` (git host discovery/code), `DEVICE_LOCAL`
(browser radio/sensor seams, bridged hubs), `MANUAL_IMPORT`
(owner-supplied file/paste/link-out).

## Network layer vs application layer

Network = bytes can move (radio, IP, DNS, TCP, TLS). Application =
the provider protocol answers, authenticates, and licences the data
(REST/WS/MQTT semantics, auth, quota, terms). They fail
independently and are recorded separately (`networkState` /
`applicationState` on every profile): Wi-Fi up + provider 401 is
network-ok/application-blocked; a stored key is
application-unmeasured, not connected. 429 hard-stops that provider
for the run; move once to a distinct fallback.

## GitHub repo rule

A repository route is discovery/code — projects, docs, SDKs,
self-hostable code. It is **not a live-API substitute**: a repo URL
never satisfies an endpoint, freshness, rate-limit, or licence
field, and a `REPOSITORY_CODE` profile can never claim live data
(validator-enforced). A project that also runs a public API gets its
own API/socket profile with its own dated probe (see the split
`github-api` bright profile vs `github-repo-discovery` catalog
profile). Self-hosting repo code is a separate owner ruling.

## Auth classes

- **A** public no-key — wire keyless, dated probe.
- **B** free key, owner tap — owner sign-up + secure paste; registry
  holds the env **NAME** only (`MTI6_...`), value in Netlify only.
- **C** OAuth, owner authorize — secret/token server-side only.
- **D** paid, owner ruling — no spend/card/trial-that-charges
  without a ruling naming provider and ceiling.
- **E** local device — owner chooser/permission tap; selection is
  not connection.
- **F** repository — public discovery; a token is a separate B/C
  profile.
- **G** manual import — owner supplies the data; freshness is the
  import date.

B/C/D stay faded until a dated TEST LIVE passes — stored is not
connected. Bright means exactly `CONNECTED_MEASURED` with dated
health; everything else is faded/inert with a gate note naming what
turns it on.

## Provider registry

20 categories (weather-climate, maps-geo, transport-mobility,
maritime-aviation, space-earth, news-media, finance-markets,
crypto-chain, government-open-data, health, energy-environment,
commerce-selling, communication-social, productivity-files, ai-ml,
code-dev, security-identity, iot-device-wireless,
sports-entertainment, knowledge-education), each naming its valid
connection families.

## No API ≠ rejected

A provider with no lawful API keeps an honest path: `LINK_OUT` to
the official site, `MANUAL_IMPORT`, `CATALOG_ONLY` with the gate
named, or `OFFICIAL_EMBED`. Rejection is only for traps: dead
service, dev-only/no-production terms, paid without a ruling, terms
forbidding the use. Never scrape past login/paywall/captcha.

## Profile fields + validator

Every profile carries: provider, official site, docs, repo,
category, capabilities, coverage, auth class, licence, commercial
use, rate limits, freshness, permissions, fallbacks, health (+ date),
security notes, status — plus family, separate network/application
states, env NAME, no-API path, and gate note. Unknown licence/
commercial use/freshness is recorded `UNKNOWN_NOT_RECORDED`, never
assumed. The validator refuses: secret-shaped values or secret
fields anywhere (env NAME only; values never in GitHub, client JS,
or localStorage), env names on A/E/F/G profiles, missing env names
on B/C/D, repo profiles claiming live API, `CONNECTED_MEASURED`
without dated health, no-API statuses without a path, and dev-only
licences queued as anything but `DO_NOT_GET`.

## Traps, honest

- **NewsAPI.org — DO_NOT_GET.** Dev-only terms, no production;
  recorded SKIP in the acquisition registry. Fallbacks: Guardian/
  other news legs, RSS/GDELT, NO_DATA.
- **AISStream — DEAD_ENDING.** Shutting down 2026-12-31, new keys
  disabled; never a fallback. Digitraffic AIS MQTT (Finland/Baltic)
  is the ship leg; elsewhere NO_DATA, never zero boats.
- **Windy Webcams — keyed, faded here.** Auth B, `MTI6_WINDY_API_KEY`
  name only; recorded measured 2026-12-18 / CONNECTION_TESTED
  2026-12-27 on the gateway `cameras.windy` leg, but this registry
  remeasures nothing, so the profile stays `WAITING_OWNER_TAP` faded
  until a dated recheck on this surface. Stills are NEAR-LIVE dated
  frames with link-back + attribution, no-store, never live video.

## Counts

14 seed profiles (every family and auth class exercised): 4 bright
`CONNECTED_MEASURED` (GitHub API, Open-Meteo, Ethereum public RPC,
Digitraffic AIS MQTT — each with its recorded date), 10 faded
including 2 traps. Seed profiles demonstrate the shape; the full
provider census stays in the master registry/acquisition queue and
is not duplicated here.
