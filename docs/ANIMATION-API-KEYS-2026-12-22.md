# Animation + API keys — Dec 22, 2026

Owner: "Do both" (animation + API signups).

## Animation (procedural, honest)
- `src/bot-animation.ts`: motions idle/walk/run/wave/talk/still,
  `poseAt` (bob/tilt/arm), `strollAt` simulated NPC loops.
- SVG figures (`BotEmbodiment`): idle sway default, walk/run
  bob+tilt (robe hides legs — stroll, not a leg walk-cycle),
  wave = real right-arm rotate, talk arm swing while speaking,
  blink/core pulse kept, `prefers-reduced-motion` disables all.
- Bot Lab: IDLE/WALK/RUN/WAVE/STILL buttons on live preview.
- Cesium globe: bots bob, 24 NPCs stroll simulated loops
  (~10fps throttle), 🎬 ANIM toggle + STAR "anim off/wave",
  request-render only while anim+bots on (battery).
- Regional people: persona 🚶 bob, 👋 wave while greeting speaks.

## APIs wired (owner tap, free/no card)
Settings → Keys & PIN now has big paste boxes + SAVE/TEST LIVE/
REMOVE for YouTube Data API, Guardian, NYT, NASA. Sign-up links
official; key pasted in-app only, stored this device, masked,
removable; TEST LIVE does a real fetch — LIVE only with parsed
headlines/title, else NO_DATA/ERROR/NOT_CONNECTED. 511NY
(submitted, don't re-apply) + OpenAQ (pending) stay status rows.
No accounts created, no keys fetched by Muse. YouTube key should
be restricted to YouTube Data API v3 + the preview site.

Next owner taps, one by one: Guardian → NASA → NYT → YouTube
(each: sign up free → copy key → paste in Settings → TEST LIVE).
