# Live video straightened — 2026-12-26

Owner: "Lets get live video straighten out" (21:21 EST).
Base development `f679140`. Main/PR #1/production untouched,
execution DISABLED, no secrets/accounts/credits.

## One taxonomy (`src/live-video.ts`)
Two axes: media kind (LIVE_VIDEO / STILL / DATED_IMAGERY / PHOTO /
LINK_OUT / SIMULATED / NONE) x freshness (LIVE_PLAYING /
LIVE_AT_CHECK / NEAR_LIVE_STILL / DATED / STALE / OFFLINE_AT_CHECK /
UNMEASURED / NO_DATA / NOT_CONNECTED / BLOCKED / NO_FEED).
LIVE only while video actually plays, or a check <=60s old with its
time. Catalog = UNMEASURED + verified date. Still = timestamp + age,
old still = STALE. Every frame: source + attribution + time/age.

## Satellites
No live satellite video of a place exists — GEO weather stills
~10-15 min dated, optical/SAR dated scenes, live only tracking /
planes / ships / cameras / radar. Added the real live-from-space
leg: official NASA ISS stream (tap-to-load nocookie embed in
Settings → Function Hooks → Live video, verified 2026-12-26,
UNMEASURED until playing; black=night, blue=handover, may show
previously-recorded; fallback nasa.gov/live + dated GEO stills).
Census row `nasa-iss-live`; YouTube transport corrected to
EMBED_IFRAME (not HLS).

## Cameras + HLS
48 free authorized sources unchanged in count; media labels fixed
(MoDOT/Montgomery = STILL_OR_VIDEO_LINK, Caltrans = STILL until its
streaming leg is wired, Windy = snapshot tested dated, YouTube =
119-stream inline embed UNMEASURED). Authorized HLS now has a real
player: native HLS where supported, lazy `hls.js@1.5.20` (MSE)
elsewhere — Galaxy Chrome included. Owner-camera HLS uses the same
path and no longer prefetches the manifest before the tap.
Maryland/MoDOT/MCTX video URLs still open at source (UNMEASURED)
until per-camera HLS/CORS is preview-verified — never claimed live.

## Embeds + fallback
One shared click-to-load player (`LiveVideoPlayer.tsx`): nothing
third-party loads until tap, youtube-nocookie + rel=0, minimal
allow, referrerPolicy, open-at-source always. Town + globe stream
surfaces use it. CSP `frame-src` allows only youtube-nocookie +
player.twitch.tv. Fallback chain: authorized HLS -> official embed
-> dated still -> link out -> map marker -> NO_DATA. Blocked and
link-out-only sources never play inline; no scraping around rights.

## Panel
Settings → Function Hooks → **Live video — straightened**: satellite
counts, camera counts by media, embed catalog, ISS player, rules.
Key stored is not connected; Galaxy rendered proof UNMEASURED.
