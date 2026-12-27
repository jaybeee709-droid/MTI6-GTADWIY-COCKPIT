# API get3 lane B — next keyless gateway legs (2026-12-27)

Base: `get2-integrated-1227` copy (development verified
`9cccf45` per task; gateway 157 actions / 102 families).
Work tree `get3-b-1227`. No push from this lane. Main
`f785c45` frozen, PR #1 unmerged, execution DISABLED.
No secrets, accounts, signups, browser, or cards.

## Census first

Gateway actions checked (dispatcher + census + guard), not
browser fetchers. Frankfurter (`fx.rates`) and Library of
Congress (`loc.search`) already wired — duplicates.
`openmeteo.current` and `openlibrary.search` exist, so air
quality / geocoding / ISBN join those families as distinct
actions. CoinPaprika existed only inside the sovereign
price chain, not as a gateway action.

Skipped, honestly:

- **REST Countries / exchangerate.host** — key required
  (v5 every endpoint; APILayer `access_key` on every call).
- **Bored API** — original offline; successor is a teaching
  tool, licence unclear, not licence-clear.
- **ipapi.co** — arbitrary-IP geolocation privacy surface,
  tight free cap (~1,000/day).
- **Open Library covers binary** — per-cover rights UNKNOWN,
  binary does not fit the JSON gateway; cover id/URL only.
- **USGS significant-quakes variant** — not distinct from
  `usgs.quakes`.

## Actions wired

Handler `netlify/functions/mti6-proxy-keyless-get3b.mjs`
(`handleKeylessGet3BLeg`), dispatch in `mti6-proxy.mjs`,
guard tier `keyless` + budgets in `mti6-proxy-guard.mjs`
(far below guidance: CoinPaprika free 20,000/month/IP +
10/s, Datamuse 100,000/day, JokeAPI 120/min, Open-Meteo
free 10,000/day), census families, hookup-matrix rows
(`WIRED_KEYLESS_UNTESTED` for the 5 new families;
openmeteo/openlibrary rows stay CONNECTION_TESTED for their
earlier legs with the new legs named CONFIGURED_UNTESTED),
registry `src/api-get3-b-keyless.ts` (fallback per leg),
TwentyLanes panel lists legs + skipped.

| Action | Upstream | Licence / truth |
|---|---|---|
| `nager.holidays` `{countryCode, year, limit?≤60}` | `nagerholidays.com/api/v4/Holidays/{CC}/{year}` | No key; MIT project, hosted API private/non-profit free, commercial needs sponsorship; regional `global=false` |
| `openmeteo.airQuality` `{lat, lon}` | `air-quality-api.open-meteo.com/v1/air-quality` | CC BY 4.0, non-commercial free; CAMS modelled, not station/health advice |
| `openmeteo.geocode` `{query, limit?≤10, countryCode?}` | `geocoding-api.open-meteo.com/v1/search` | CC BY 4.0 / GeoNames CC BY; ambiguous names need country/admin1 |
| `coinpaprika.ticker` `{coinId}` | `api.coinpaprika.com/v1/tickers/{id}?quotes=USD` | Docs: most endpoints keyless, free 20,000/month/IP; personal use, observation only |
| `pokeapi.pokemon` `{nameOrId}` | `pokeapi.co/api/v2/pokemon/{key}` | Keyless fair-use/cache; game IP not licensed, sprites not carried |
| `datamuse.words` `{query, relation?, limit?≤20}` | `api.datamuse.com/words` | Keyless + acknowledgement today; key reportedly required from 2027-02-01 — recheck |
| `jokeapi.joke` `{category?}` | `v2.jokeapi.dev/joke/{category}?safe-mode&blacklistFlags=…` | Official no token, 120/min; safe-mode fixed, Dark not offered, unsafe dropped |
| `openlibrary.isbn` `{isbn}` | `openlibrary.org/isbn/{isbn}.json` | Catalogue metadata; cover rights UNKNOWN, author keys only |

Every leg: one upstream call, fixed host, allowlisted
params, absent = `null` never 0 (reported 0 stays 0),
429/402 hard stop no retry/no fallback hop, normalized
fields only.

## State

All eight: **CONFIGURED_UNTESTED** until a dated Deploy
Preview probe after deploy (one bounded call per action;
429/402 stops that provider). Responses carry
`connection: "CONFIGURED_UNTESTED"`, `execution:
"DISABLED"`. Nothing connected/live/STAR-authorized. No
anonymous live shape check run from this lane; shapes rest
on official docs until the preview probe (Nager v4 field
renames `holidayTypes`/`subdivisionCodes` normalized with
v3 fallbacks).

Counts: **165 gateway actions / 107 census families**
(was 157/102; +8 actions, +5 families). Hookup matrix
146 rows (was 141), WIRED_KEYLESS_UNTESTED 15 (was 10 —
note the get2 doc's "17" did not match the pinned matrix
count of 10; the code count is used here).

Tests: `scripts/api-get3-b-keyless-test.mjs` (fixtures, no
network) + updated census/matrix/proper/master/universal
pins.
