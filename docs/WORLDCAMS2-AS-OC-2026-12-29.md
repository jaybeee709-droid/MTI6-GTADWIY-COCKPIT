# Worldcams2 Lane C — Asia + Oceania (2026-12-29)

Base detached `676d4b0`. Hunted every AS+OC `NO_DATA_GAP`
country in `src/research2928-worldcams.ts` (AS 42 gap of 47,
OC 5 gap of 7 — most gap) for official highway/DOT traffic
cameras, and rechecked AS/OC faded/catalog/wired rows for
keyless wiring. Browser search Dec 29 2026, regional slices
(SE Asia, South Asia, Central Asia/Caucasus, Middle East,
East Asia recheck, Oceania). No signup/key, no scraping past
terms/login/captcha, no face/plate; enforcement/ANPR systems
excluded on purpose. Reachable ≠ licensed; stills are
NEAR-LIVE, never LIVE.

## Counts (parts = sum, per region)

| Region | Total | Wired keyless | Catalog link | Faded keyed | NO_DATA_GAP |
|---|---|---|---|---|---|
| AS | 47 | 3 | 6 | 1 | 37 |
| OC | 7 | 1 | 0 | 1 | 5 |
| **Sum** | **54** | **4** | **6** | **2** | **42** |

Prior: AS wired 3 / catalog 1 (Japan) / faded 1 / gap 42;
OC wired 1 / faded 1 / gap 5. Net change: 5 AS gaps →
catalog (Indonesia, Israel, Malaysia, Thailand, Vietnam).
No country became wired; no new gateway action.

## New catalog (official portal, licence UNVERIFIED, link-out)

- **Indonesia** — BPJT toll CCTV (`bpjt.pu.go.id/cctv/cctv_inframe`),
  Bina Marga CCTV-AI, RTTMC, Jasa Marga Travoy. Stream terms unread.
- **Israel** — Netivei Israel ~280 intercity cameras reported
  broadcast open to public at iroads.co.il (ESG report 2021);
  current portal/terms re-verify owed.
- **Malaysia** — LLM live highway camera feeds on llm.gov.my +
  Tuju/PLUS apps (Dec 2026 statements); explicitly no open feed
  other sites may show.
- **Thailand** — DOH public CCTV/traffic pages, EXAT expressway
  CCTV surface; no stable documented realtime API/licence.
- **Vietnam** — Ho Chi Minh City traffic centre portal
  (giaothong.hochiminhcity.gov.vn) camera map + refreshing
  stills; terms unread, may geo-restrict.
- **Japan** (recheck, stays catalog) — JARTIC is a congestion
  map, not pictures; NEXCO/MLIT stills fragmented/session-gated.

Third-party stream indexes (Argos/GodsView/OpenTrafficCamMap
etc.) were used only as leads, never as licence evidence;
their counts are not wired or quoted as coverage.

## Faded recheck (still keyed, owner-tap queue, inert)

- **South Korea** — ITS `NCCTVInfo` (expressway + national,
  HLS in official record) still needs free service key via
  its.go.kr/opendata / data.go.kr. Public Nuri Type 1.
- **Australia** — NSW Live Traffic Cameras GeoJSON needs an
  application key (stored; `cameras.nsw` dated probe owed).
  QLDTraffic webcams API (CC BY 4.0) needs an `apikey`;
  the shared public key printed in the spec is still a key —
  not embedded; register own by email. Victoria free key.
  No keyless Australian leg.

## Wired recheck (unchanged, not duplicated)

- **Taiwan** `cameras.taiwan`, **Hong Kong** `cameras.hongkong`,
  **Singapore** `cameras.singapore` — keyless confirmed Dec 29
  (Singapore key only raises rate limits).
- **New Zealand** — NZTA states Traffic and Travel APIs need
  no account and include static camera images; map stills
  already wired, no gateway action exists. Terms re-read owed
  (catalogue marks dataset non-open) before any gateway leg —
  reachable ≠ licensed, so no leg added this lane.

## Gap with searched evidence (42)

AS 37: Afghanistan, Armenia, Azerbaijan, Bangladesh, Bhutan,
Brunei, Cambodia, China, Georgia, India, Iran, Iraq, Jordan,
Kazakhstan, Kuwait, Kyrgyzstan, Laos, Lebanon, Mongolia,
Myanmar, Nepal, North Korea, Oman, Pakistan, Palestine,
Philippines, Qatar, Saudi Arabia, Sri Lanka, Syria,
Tajikistan, Timor-Leste, Turkey, Turkmenistan, United Arab
Emirates, Uzbekistan, Yemen.
OC 5: Fiji, New Caledonia, Papua New Guinea, Solomon Is.,
Vanuatu.

Dominant pattern: cameras exist but are enforcement/ANPR/
face-plate (IN, KH, LA, MM, MN, OM, KW, UZ, KZ, KG, TL, PH…)
or internal control-centre monitoring (AE, QA, SA, AZ, TR),
or no official public portal was verifiable (AF, BN, JO, PS,
YE, TM, OC islands). Per-country authority + searched finding
is in `src/worldcams2-as-oc.ts` `evidence`. Uzbekistan's
exposed plate-surveillance system is explicitly NOT a public
feed and was not touched. Iran 141 publishes road status but
its public camera endpoint is reported empty. Pakistan NHMP
advisory is closures/fog, no cameras.

## Files (Lane C only)

- `src/worldcams2-as-oc.ts` — 54 rows, counts/problems helpers.
- `netlify/functions/mti6-proxy-worldcams2-as-oc.mjs` — zero
  actions by design (`NO_NEW_KEYLESS_LEG`); no candidate was
  both keyless and licensed, so nothing is CONFIGURED_UNTESTED.
- `scripts/worldcams2-as-oc-test.mjs` — scoped test.
- This doc.

## Shared changes for integrator (not edited here)

1. `src/research2928-worldcams.ts`: apply catalog overrides
   for Indonesia, Israel, Malaysia, Thailand, Vietnam
   (provider/url/licence/note from Lane C rows); refresh
   South Korea/Australia faded notes and NZ licence note;
   recount (world gap total drops by 5).
2. Gateway dispatch `mti6-proxy.mjs` / guard / census: **no**
   new action to add from Lane C.
3. Panel: catalog rows render link-out/faded-inert per
   availability law; gap rows stay honest NO_DATA.

## Owed

- Licence/terms reads before any catalog → wired promotion:
  BPJT/Bina Marga, iroads.co.il (incl. current-portal check),
  LLM, DOH/EXAT, HCMC portal, NEXCO/MLIT, NZTA API terms.
- Owner-tap queue unchanged: South Korea ITS key; QLDTraffic
  own-key registration; NSW dated probe with stored key.
- Whole-world cameras still NOT done: 42 AS+OC gaps remain.
