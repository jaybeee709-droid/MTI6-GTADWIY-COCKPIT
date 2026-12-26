# Universal Map Appearance & Quality Selector — 2026-12-26

Owner direction: keep ALL visual modes — 3D, HD, Ultra 3D, 8K — nothing
removed, on every map screen. Implemented on `development` as an additive
ladder over the existing Cesium renderer modes; quota guards unchanged.

## Three axes that combine

- **3D** = geographic depth/geometry
- **HD / Full HD / 4K / 8K** = render resolution *target*
- **Ultra 3D** = detail/effects · **Photorealistic** = presentation

Example: Satellite + Ultra 3D + 8K + Live Aircraft + Weather.

## Display modes (14, nothing removed)

Flat 2D · 3D Globe · Satellite · 3D City · Terrain 3D · HD · Full HD ·
Ultra HD 4K · Ultra 3D · 8K Ultra · Photorealistic · Drone · Free-Roam ·
Command. Registry: `src/map-quality-modes.ts` (`MAP_DISPLAY_MODES`), each
mapped to its real seam with honest state (WIRED / WIRED_FREE / KEY_STORED).
Satellite imagery is dated, never live. Drone is virtual, never live footage.

## 💎 QUALITY ladder (edge toggle, scrollable, closes on pick)

| Quality | Target | Renderer mode | Photoreal |
|---|---|---|---|
| Auto | device | AUTO | no |
| Standard | 854px | CLEAR | no |
| HD | 1280px (720p) | HD | no |
| Full HD | 1920px (1080p) | HD, scale raised | no |
| Ultra HD 4K | 3840px | ULTRA_HD | explicit tap |
| Ultra 3D | 3840px, sharper SSE | ULTRA_HD | explicit tap |
| 8K Ultra | 7680px | CINEMATIC_8K | explicit tap |
| Custom | advanced controls | HD | no |

Selector: `src/worlds/MapQualitySelector.tsx`, wired into World Map edge
controls (under ◉ VIEW), the shared Earnings/Crypto edge bar, and the Cesium
Earth panel — which is the shared renderer for World Map, Globe, Crypto,
Earnings, Drone and Free-Roam. One shared pref (`mti6.map.quality.v1`)
broadcasts to every mounted Earth.

## Profiles (one tap)

- 🌤️ Everyday — Satellite + HD
- 🎬 Cinematic — Photorealistic + Ultra 3D + 4K
- 👑 Maximum — Photorealistic + Ultra 3D + 8K
- ⚡ Performance — Standard + smooth
- 📉 Data Saving — Standard + no preload (owner Dec 26): one tap applies
  Standard free layers only (never photoreal Google tiles), half
  resolution, LOW texture/terrain/building, vegetation/shadows/water/
  atmosphere/anti-aliasing off, 10km draw distance, 30fps. Pairs with the
  Reality Bubble 📉 Data Saving profile (no preload ahead, 120m bubble,
  48MB tile cache) so tiles fetch only for what Daniel is looking at.
  Picking any other profile/quality restores higher detail; nothing is
  removed.

## Settings → Appearance Studio → World Rendering

Advanced controls: rendering resolution scale, texture/terrain/building
detail, lighting+shadows, water reflections, atmosphere, vegetation detail,
draw distance, anti-aliasing, frame-rate target, auto performance optimize.
Tapping any advanced control sets quality CUSTOM. Prefs persist on-device.

## Honesty rules (test-locked)

- A resolution target never creates detail the source imagery lacks, and
  never renders past the device canvas: effective width is capped and the
  label says "stepped down honestly" (e.g. 8K target on a 360px phone).
- Unknown device facts stay UNKNOWN; no resolution is claimed unmeasured.
- Render scale override is phone-safe capped 0.5–1 in the Cesium viewer.
- Ultra/8K photoreal Google tiles still start only on Daniel's explicit tap
  in the Earth panel (entry clamp + quota governor unchanged), never
  auto-load, never cached offline, never charge. Cesium remains KEY_STORED,
  preview-only, until the dated Deploy Preview ULTRA load test.
- Appearance only: `affectsCanonical: false`, execution DISABLED.

## Verification

`scripts/map-quality-modes-test.mjs` — ladder order/targets, photoreal only
on ultra tiers, 14 display modes, 5 profiles (incl. Data Saving lean
controls), 6 screens, phone 8K cap,
4K-on-4K reach, AUTO weak-device step-down, unknown-device honesty, prefs
sanitize/persist/broadcast, wiring pins, quota-guard pin.
