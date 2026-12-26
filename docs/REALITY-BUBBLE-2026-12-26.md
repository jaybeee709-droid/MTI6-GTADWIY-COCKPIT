# 💠 Reality Bubble — Adaptive Focus Rendering (2026-12-26)

Owner direction: highest possible visual quality concentrated around
Daniel's character or virtual drone; distant areas lower-detail 3D
until approached. **Render what Daniel sees at the highest quality
his device and available source data support; keep everything else
efficiently rendered in 3D; adapt continuously as he moves.**

## Zones
| Zone | Quality |
|---|---|
| 🔵 Inner Bubble | Highest device-supported: building textures, roads, trees, water, sky, shadows, characters, animals, vehicles |
| 🟣 Middle | Detailed 3D, optimized textures |
| ⚫ Outer | Lower-detail 3D, real geography |
| 🌐 Beyond | Minimal / unloaded until approached |

Camera-facing direction is prioritized (preload ancestors/siblings
ahead of travel). Free-Roam: bubble follows character. Drone:
radius grows with altitude (terrain + large structures high;
streets/buildings/vegetation low) and speed (prepare ahead);
measured fps below target shrinks the bubble when the profile is
smooth-first. Unknown fps never shrinks it.

## Honest renderer reality
CesiumJS gives one tileset one `maximumScreenSpaceError`, so the
bubble drives the real knobs: SSE, `resolutionScale`, tile
`cacheBytes`, preload flags, shadows/atmosphere/water — biased to
the view. It cannot create 8K detail the source lacks, cannot make
dated imagery live, and never auto-loads Google photoreal tiles:
tapping Reality Bubble is the explicit quality tap that runs the
existing quota-guarded ULTRA path (stored preview token, no
re-paste); no token/quota → honest HD free, bubble still adapts.

## 💎 QUALITY selector
In every Cesium Earth surface (World Map/Globe, Crypto, Earnings,
Free-Roam/Drone GTADWIY): built-ins Reality Bubble, My Reality
Bubble, Cinematic World, Maximum Performance, Drone Explorer,
Everyday, Maximum — plus **CUSTOM**: create by typing or speaking
("STAR, max detail around me, distant basic 3D, smooth movement"),
save / rename / duplicate / delete / set default, as many as
practical storage allows (sanitized cap 64, on-device prefs
`mti6.reality-bubble.v1`). STAR command: say/type **bubble**.

## Guardian + STAR/Tribes
Guardian clamps every profile to the measured device (tier caps on
radius/resolution/cache, data-saver kills preload, reduced-motion
forces smooth-first) and names every clamp. The instruction creator
applies only supported settings; unsupported asks (live people,
interiors, 8K everywhere) are named, never pretended enabled.
Appearance only — `affectsCanonical: false`, execution DISABLED.

Code: `src/reality-bubble.ts`, `src/worlds/RealityBubblePanel.tsx`,
viewer `applyBubble` in `src/cesium-viewer.ts`, wired in
`src/worlds/CesiumGlobe.tsx`. Test: `scripts/reality-bubble-test.mjs`.
Rendered Galaxy/tablet proof + hosted CI: UNMEASURED until checked.

## Bubble size slider (owner Dec 26)
💠 **BUBBLE SIZE** slide bar sits under 💎 QUALITY on every Cesium
Earth surface, always visible: slide **◍ Small ↔ ⬤ Big** to make
the high-detail bubble around the drone / character **25%–300%**
of the profile size (100% reset button). It live-applies while
sliding, saves on-device (`mti6.reality-bubble.v1` `sizeScale`),
and shows the approximate inner radius in metres. Bigger bubble =
more detail area and more tile data/cache; smaller = less data.
Sliding never reloads a tier, token, or Google tiles (quota-safe);
Guardian device caps still clamp the base profile, and source
detail remains the limit — no fake 8K.
