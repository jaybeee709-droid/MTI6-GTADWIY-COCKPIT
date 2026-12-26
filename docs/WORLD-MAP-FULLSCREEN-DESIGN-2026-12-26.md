# World Map — Full-Screen Display Design (2026-12-26)

Owner design, added to what already existed. **The map is the
screen. Everything else is a small, optional control floating
over it.**

## Already there (preserved, unchanged)

- Full-screen globe shell under the permanent top command bar;
  STAR orb bottom-right (app shell).
- Named glowing edge tabs left/right with slide-out panels,
  auto-collapse, PIN; TOP/BOTTOM dropdown toggles; COLLAPSE ALL;
  info bubbles; TALK full screen; Cesium Earth overlay auto-open
  free tier over the flat map (ULTRA only on explicit tap).
- Markets Globe (OneMapCryptoGlobe) already has its own
  ONE-TAP CLEAN MAP and its separate exchange/currency layers.

## Added this lane

- **◉ VIEW selector** (right edge by default): tap → compact
  scrollable selector → scroll → select → selector closes.
  13 views: Flat Map, Satellite, Streets, Terrain, 3D Globe,
  3D City, Command, Markets, Traffic, Weather, Live Activity,
  Free-Roam, Drone. Each applies through an existing seam
  (base style / terrain / Cesium Earth / crypto lens / weather /
  flights+cameras+streams / GTADWIY). Traffic is NOT_CONNECTED:
  disabled, named honestly, never faked.
- **☷ LAYERS selector** (left edge by default), separate from
  VIEW: 15 layers, several on together (e.g. Satellite view +
  Aircraft + Cameras). Borders/states/towns/streets-buildings
  are always-on base; aircraft/trains/buses/cameras/weather/
  businesses/markets/opportunities/POI toggle existing seams;
  ships + traffic NOT_CONNECTED, disabled.
- **⛶ ONE-TAP CLEAN MAP**: hides every optional toggle, panel,
  bubble and the Earth overlay, leaving the full-screen flat
  map, the permanent top bar, the STAR orb and one tiny
  restore tap. Tap again: controls return exactly as placed.
- **Persisted edge prefs** (`mti6.worldmap.fullscreen.v1`,
  on-device): clean state, VIEW/LAYERS edge placement (⇄ swap),
  icon-only, toggle size 44–64px, opacity, auto-collapse,
  default view. Sanitized on read; `affectsCanonical: false` —
  appearance never changes data, IDs, taxonomy, provenance,
  permissions or execution. Map settings row opens Settings /
  Appearance Studio.

## Honesty

- Live-data views/layers show verified connected feeds only;
  satellite tile date is UNKNOWN, never claimed live.
- Rendered proof on Daniel's Galaxy / 360px remains UNMEASURED
  until he checks Deploy Preview. Hosted CI reported separately
  for the exact pushed head.
