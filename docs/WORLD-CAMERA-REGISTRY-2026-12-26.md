# World Camera Registry — 2026-12-26

Daniel: "Get all cameras feeds all around the world the free ones."
Commercial cameras are last, only when needed, Daniel specific yes.

## What exists

- `src/world-camera-registry.ts` — one registry: every wired map leg
  (derived from `CAMERA_SOURCES`, no drift) + free authorized world
  candidates/link-outs/blocked, each with media kind, honest state,
  access, consumer, docs URL, licence, attribution, refresh, note.
- Settings → Function Hooks → World cameras panel (searchable).
- New map leg: Toronto traffic cameras (City of Toronto open data
  ArcGIS layer 3, IMAGEURL stills, enforcement layers excluded).

## Honest states

WIRED_MAP / WIRED_GATEWAY (code exists, runtime label from fetch
timestamp) · RECORDED_LIVE_DATED (Windy, 2026-12-18) ·
KEY_STORED_NOT_TESTED (NPS) · CANDIDATE_FREE (official free path
verified: DriveBC, Finland, Norway, Spain, Singapore, Hong Kong,
NSW, Queensland) · LINK_OUT (EarthCam, Skyline, explore.org,
YouTube official, SANRAL, Taiwan) · BLOCKED_AGREEMENT (NYCDOT) ·
BLOCKED_APPROVAL (511NY, submitted, do not re-apply) ·
BLOCKED_NO_OFFICIAL_API (Japan unified, Kenya, Brazil) ·
EMPTY_UPSTREAM (Germany Autobahn lists none).

Blocked is a gate until unblocked — not a bad thing, never routed
around. Still/clip is never labelled live video. No private
cameras, no scraping, no face recognition, no people tracking,
enforcement cameras excluded. Source + licence + attribution +
timestamp with every frame; no source = GAP.

## Next consumers (free, in order)

1. NPS webcams gateway leg (key stored) + dated test.
2. Keyless stills: Finland Digitraffic, Hong Kong TD, Spain DGT,
   DriveBC.
3. Free-key stills: Singapore LTA, NSW, Queensland, Norway DATEX.
4. Dated re-tests of wired legs; TfL available-flag check.


## All cameras expansion (owner Dec 26 21:29 EST)
Countries, states, cities, towns, highways, streets, business public — every US state + DC/PR in US_CAMERA_COVERAGE, world regions in WORLD_CAMERA_COVERAGE. New free candidates: Ohio (public domain), NC, AZ, ID, AK, Seattle, King County, Sweden CC0, Austria, Korea, Taiwan keyless, Quebec, Alberta, Manitoba, NB, NL, Yukon. Blocked gates: NV keys paused, WI/PA/TN/VA/DE/Houston agreements, Scotland/Wales, feratel/Panomax partner approval (free). NO_OFFICIAL_FREE_API states/regions named honestly — public map is not a licence, undocumented backends excluded. YouTube: YES official embeds click-to-load youtube-nocookie, NASA ISS/USGS/explore.org/Cornell seeded, IDs resolved from owner only, UNMEASURED until player shows. Business: Windy free wired, EarthCam/Skyline/Surfline commercial link-out, Webcamtaxi discovery only. Private/enforcement/Insecam-style excluded always. Blocked is a gate, still never labelled live video.
