# Transit / geo seams — NOT_CONNECTED record (Wave 7 lane H, 2026-12-15)

Base `e2056f6`. Record only: this lane added **no live call, no
fetcher, no signup, no key, no account, and no screen/panel
mount**. Single home:
`packages/knowledge-data/src/transit-geo-seams.ts` (web shim
`src/transit-geo-seams.ts`), pinned by
`scripts/transit-geo-seams-test.mjs`.

## Honest state (names only, never values)

| Provider | Gateway action(s) | Env var name | Seam state |
| --- | --- | --- | --- |
| Transitland | `transit.stopsNear`, `transit.departures` | `TRANSITLAND_API_KEY` | `NOT_CONNECTED` |
| Geoapify | `geo.geocode` (primary leg) | `MTI6_GEOAPIFY_KEY` | `NOT_CONNECTED` |
| LocationIQ | `geo.geocode` (fallback leg) | `MTI6_LOCATIONIQ_KEY` | `NOT_CONFIGURED` — earlier token **revoked**, never reuse |
| geo.geocode chain | Geoapify → LocationIQ | both names above | `NOT_CONFIGURED` |

Health is `UNMEASURED` and usage is `UNKNOWN` for every seam
(UNKNOWN is never zero; UNMEASURED is not "0 stale").

## KEY STORED != CONNECTED

Ladder: `KEY_STORED → BACKEND_CONFIGURED → CONNECTION_TESTED →
PROVIDER_AVAILABLE → ROUTING_AUTHORIZED`. An env var name on
record, or a gateway presence flag reading true, reaches at
most `KEY_STORED`. It never makes a seam CONNECTED, LIVE,
tested, or available. `deriveTransitGeoState()` encodes this:
for every transit/geo action and every presence value
(true/false/unknown) it returns only `NOT_CONNECTED` or
`NOT_CONFIGURED`, with the rule named in the reason. Only a
future authorized connection test could move a seam further,
and that wave must update this record in the same commit.

Older in-repo records claim a Dec 11, 2026 gateway check for
geocoding. This lane did not re-verify that claim and does not
upgrade any seam on its basis; `NOT_CONFIGURED` above is the
current recorded state, not a live probe result.

## Owner steps (none taken here)

- LocationIQ: Daniel creates a **fresh** token in the
  LocationIQ dashboard and places it directly into Netlify env
  as `MTI6_LOCATIONIQ_KEY` himself — never in chat, code, or
  this repo, and never the revoked token. Even then it is
  `KEY_STORED` only until a connection test passes.
- Geoapify / Transitland: if Daniel places `MTI6_GEOAPIFY_KEY`
  / confirms `TRANSITLAND_API_KEY` in Netlify env himself, that
  is likewise `KEY_STORED` only until tested.

Existing proxy legs in `netlify/functions/` are named as
existing surfaces only; naming them adds no call and claims no
live answer. Wave 6 API-tier files were not touched.
