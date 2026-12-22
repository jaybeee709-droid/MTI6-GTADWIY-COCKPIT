# CesiumJS Live — 2026-12-21

Real CesiumJS 3D globe in Ultra-HD Earth panel (shared Earth: Crypto
globe, Earnings maps, World Map Engine, Yahawah's World — same place).

## How it loads
- Library (Apache-2.0) lazy-loaded on OPEN 3D GLOBE tap from pinned
  CDN cesium.com releases/1.147. Not bundled: ~1.15 MB gzip would
  break the 1680 KB totalJs ceiling ~3.5x. First open downloads it,
  browser caches after. CDN unreachable = NOT_CONNECTED/NO_DATA.
- Token-free defaults: baseLayerPicker/geocoder off (no ion calls).

## Free layers (no account)
- NASA GIBS Blue Marble dated imagery (z<=8), credit shown.
- OpenStreetMap detail toggle, light use only, attribution shown;
  OSMF tile policy forbids heavy/app-distribution use — not the
  always-on day-and-night basemap.
- Flat ellipsoid terrain until ion token — labelled, never faked.
- Existing 26-layer provider catalog + GIBS catalog unchanged.

## Owner tap: Cesium ion (ONE account)
1. https://cesium.com/ion/signup/ — ONE free Community account.
   Stop if any card screen appears (no-card verify at signup).
2. Access Tokens: create token, assets:read only, restrict URLs.
3. Paste token in-app password box only — never chat/code/GitHub.
   Stored localStorage on that device; REMOVE button clears it.
4. Connects Cesium World Terrain + OSM Buildings. Quota governor
   (15 GB/mo stream, 1000 imagery sessions, 1000 Google roots)
   steps down to free layers; never duplicate accounts/rotation.
- Google Photorealistic 3D Tiles remain opt-in tap, quota-guarded,
  never cached offline (existing tier rules).

## Honest limits
- Preview verification owed: CDN workers/CSP, 360px, credit line.
- All surfaces wired: Yahawah/Ultra-HD, Crypto World, Earnings World,
  World Map Engine — same CesiumGlobe component, shared place state.
- Tiers: 3D SSE16 / HD SSE8+OSM / Ultra SSE3 Google Photorealistic
  (ion token + explicit tap only, globe hidden, quota-guarded).
- Bots on globe: STAR+12 Tribes+7 Angels labelled entities at shared
  place; 24 NPC simulated dots (never real people), toggleable.
- CAN_EXECUTE=false. Imagery dated, never live.
- STAR pill on globe card: text + 🎤 voice (SpeechRecognition where
  available, NO_DATA honest fallback) commands — fly <place>, ultra,
  hd, 3d, bots on/off.

## Quality modes (Dec 22, 2026)
AUTO SMART (default, picks by camera height + quota) · CLEAR (fast free) ·
HD (free detail) · ULTRA HD (photorealistic, token tap) · CINEMATIC 8K
(sharpest near you, SSE 1.5, resolution capped to phone screen for phone;
steps down far away / quota / no token — source detail is the limit,
never fake 8K everywhere). Same picker on every globe surface
(Drone/Free Roam/Yahawah/Crypto/Earnings/World Map Engine) + Settings
Keys & PIN; choice remembered per device; STAR commands: auto/clear/
hd/ultra/cinematic 8k. Steps down free, never charges.
Bodies/sky/waters: STAR+Tribes+Angels render head+body+name, NPC bodies
simulated; sky atmosphere/sun/moon on, fog only in CLEAR, water effect
+ atmosphere lighting in Ultra/Cinematic — worldwide, source-limited.
