/* MTI6-GTADWIY-COCKPIT — World Globe screen
 * Weather from Open-Meteo (no key, browser-direct) and world news
 * from the Hacker News API via the scouts layer. No fake data:
 * if a source fails, the error is shown, not a made-up forecast.
 *
 * Master shell (Build 1): the World Globe is HOME — the whole-platform
 * World Engine, not a crypto-only globe. Crypto World is one world /
 * intelligence layer within it. The five visual modes (ELECTRIC,
 * TERRAIN, BOUNDARIES, INTELLIGENCE, WORLD) are view architecture
 * only: they change how the globe presents itself and state plainly
 * what live data is (or is not) connected. No map, terrain, route, or
 * live-activity data is fabricated to fill a view. Normal map
 * boundaries/routes use electric blue/cyan; alarm red is reserved for
 * a real verified critical alert state, and none exists here.
 *
 * Visual Build Stage 2 (W1 — World Globe): the globe dominates the
 * composition (.globe-stage > .globe-visual, mode class kept), with
 * compact .globe-controls (mode tabs, layer tabs with real-state
 * badges, view zoom, reset, layer toggles, Details panel,
 * full screen via the browser Fullscreen API) and a collapsible
 * .globe-side-panel showing the selected layer's detail. The visual
 * area is a 2D shell, never labelled as a 3D terrain engine.
 *
 * Globe Engine Build 1 (roadmap item 13): js/globe-engine.js renders
 * a local canvas presentation globe inside the visual area and plots
 * one marker per item of the SELECTED intelligence layer — the same
 * layer objects this screen's tabs, badges and Details panel read
 * (getLayerSafe), handed to the engine on every layer/mode refresh.
 * No layer item carries geography anywhere in this platform, so
 * marker anchors are deterministic presentation layout (a
 * Fibonacci-sphere spread in registry order), never locations; the
 * truth label inside the visual says so. If the engine or a 2D
 * canvas context is unavailable, the screen keeps its previous
 * presentation (label only) — nothing here depends on it.
 *
 * Globe Map Build 2 (owner ruling, 2026-11-16): the sphere is
 * replaced by a FLAT world map, drawn locally from vendored
 * public-domain Natural Earth data (js/data/world-map.js): outlines
 * of all countries in the same electric-blue scheme, US state
 * outlines fainter, and country/state/city names faded into the
 * background at their real positions. The map is presentation
 * geography, NOT a live map feed — nothing is fetched. The layer
 * markers remain layout, never locations: a marker does not sit in
 * the country it happens to land on, and the truth label says so.
 *
 * Names-off ruling (owner, 2026-11-16, later the same day): the
 * country/state/city name labels are hidden for now
 * (LABELS_ENABLED = false in js/globe-engine.js). Outlines, city
 * points and layer markers are unchanged, and the vendored label
 * points stay in the data file for when names return.
 *
 * Alert Mode (owner ruling, 2026-11-16: "when there alerts, the
 * world map fades into that [red map]"): while the cockpit's
 * genuine alarm condition holds, the map fades into a red alert
 * presentation and a banner names the real count. The trigger is
 * the ONE existing derivation — GlobeIntelligence.layerHasAlarm(
 * "SECURITY_ALERTS"), the same hasAlarm the shell bubble rail
 * reads: an alert counts only when GlobeIntelligence flagged it
 * (a verified CONFIRMED/ACTIVE-family alert). A DETECTED or
 * VERIFYING alert never triggers it, and this screen never
 * re-derives which states count. Alert records carry no
 * geography, so the mode is a global red presentation of the
 * recorded alert state — no regional hotspots, no arcs, no
 * locations — and the truth label says so while it is on.
 * AngelSecurity has no live detectors; nothing here claims
 * live detection.
 *
 * Live World Build 1 (owner direction, 2026-11-16): the Globe
 * screen becomes the Live World surface, on the local engine
 * enhanced in place (mapping-stack audit Option 1 — no new
 * dependencies, no tiles, no framework):
 * - REAL pan/zoom: the engine holds a view transform (centre +
 *   scale); drag pans, wheel/pinch zoom, + / − / Reset drive it,
 *   and tiers run WORLD → REGION → COUNTRY → LOCAL. The old CSS
 *   "presentation zoom" is gone — zoom now re-projects the
 *   vendored geography. Its honesty limit stands: the outlines
 *   are coarse (110m), so zoom shows them larger; it is not
 *   satellite imagery and there is no street-level detail.
 * - LOCATION CONTEXT: tapping the map inverse-projects the tap
 *   to lon/lat; near a vendored city the context names that city
 *   and its country (real dataset positions), otherwise it shows
 *   coordinates with an honest land/ocean label from the coarse
 *   outlines. The context card states the data truth plainly.
 * - SEARCH THIS AREA queries only what is genuinely available
 *   for the point: live weather from Open-Meteo (keyless, the
 *   same API this screen already uses) as a result card with its
 *   observation time and a SOURCE: Open-Meteo line; a recorded-
 *   layers line that says the cockpit's layers are global state
 *   with no geography; and the MEDIA SELECTOR whose twelve
 *   categories are all honestly NOT_CONNECTED — no provider is
 *   connected yet, so no media results exist and none are
 *   invented. FIND MORE is present in its gated state: discovery
 *   workers are not running yet.
 * - EXPLORE / ME toggle: Explore is the active mode. Me Mode is
 *   LOCATION OFF — it is not wired in this build, no device
 *   location is requested, read or inferred, and Explore never
 *   implies the owner is physically at the place on screen.
 *
 * Full-Screen World Shell (owner direction 2026-11-16): the Globe
 * route is full-bleed and the controls that used to stack in rows
 * under the map now live in two overlay rows ON the visual — a
 * TOP ROLL (layer chips, Explore/Me, view readout + zoom, mode
 * tabs, quick layer toggles, Details, Full screen, mode note) and
 * a BOTTOM ROLL (the recorded-layers readout line, SEARCH THIS
 * AREA / FIND MORE, the Live World note, and the truth label
 * verbatim as the roll's last line). Same elements, same
 * handlers, same honest states — only their parents changed.
 * The Live World panel below the stage keeps the location
 * context card, the search results and the Media Selector.
 *
 * Globe Explore Build (owner direction 2026-11-16, later):
 * - EXACT PLACE: the context card names the US STATE as well
 *   (engine stateAt over the vendored state rings) — "Houston,
 *   Texas, United States of America".
 * - CAPITAL: a state-capitals table (code, below) names the
 *   capital; when the capital is one of the vendored places,
 *   a Zoom-to-capital button centres the view on it at LOCAL
 *   tier. Capitals outside the vendored places are named
 *   without a button — their positions are never invented.
 * - AREA SELECTOR: at COUNTRY tier or deeper (and in Explore)
 *   a chip selector — TRAFFIC · BUSINESS · CITY · TOWN ·
 *   LIVE CAMS · PICS · STREET IMAGERY · SOCIAL. CITY/TOWN are
 *   local lenses over the vendored places (nearest first,
 *   real distances); the places data carries no size field,
 *   so both show the same nearest-places list and say so.
 *   The rest are provider categories in their honest
 *   NOT_CONNECTED state, same discipline as the Media Selector.
 * - EXPLORE: STAR walks the map with the owner — the view
 *   centres on the place at LOCAL tier, STAR's guide card
 *   names the real place under the view, and a tap arrow pad
 *   (or the arrow keys) walks the view in third-of-screen
 *   steps. Presentation only: the guide line is computed from
 *   the vendored data after every step, never narrated.
 *   Vehicle morphing (car/boat/plane/drone) is future owner
 *   direction — nothing for it is built here.
 *
 * World Lens package (World OS directive §§1/9/13; architecture
 * §7): the Globe gains the World OS surfaces, all view state
 * over the ONE location context — never a data fork:
 * - WORLD LENS selector in the top roll: ten lenses (REALITY ·
 *   LIVE · TRAFFIC · TRANSIT · WEATHER · OPPORTUNITIES ·
 *   SECURITY · BOT ACTIVITY · SOURCE COVERAGE · SIMULATOR),
 *   each with a state badge DERIVED from the same layer reads
 *   and wiring the rest of the screen uses. A lens emphasises
 *   its existing layer where one exists; TRAFFIC / TRANSIT /
 *   LIVE / SIMULATOR carry their honest states (SIMULATOR is a
 *   labelled NOT BUILT seat and opens nothing).
 * - COVERAGE readout in the Live World panel: for the current
 *   context, one (kind, state, basis) row per coverage kind,
 *   computed only from vendored presence, the connected
 *   Open-Meteo source, and the platform's GLOBAL layer states
 *   (labelled global, never area coverage) — everything else
 *   is a GAP worded MTI6-relatively ("MTI6 has no … source for
 *   this area"). Land/ocean and tier aware; no heatmap (that
 *   rendering is a future layer), no missions (they open with
 *   the registry + worker runtime).
 * - TRANSPORT ROUTES selector: every mode (DRIVING · WALKING ·
 *   BOAT/FERRY · FLIGHT · RAIL · TRANSIT · DRONE) for any place
 *   — all countries, islands, everywhere. Choosing a mode sets
 *   the on-screen TRAVEL CONTEXT (from = the location context,
 *   to = an owner-picked destination); the guide's line names
 *   the mode (presentation only). Routing is NOT_CONNECTED —
 *   no route line is ever drawn without a routing source.
 * - GEOGRAPHIC ALERT AREAS: a verified-and-active alert
 *   (GlobeIntelligence.isVerifiedActiveAlert) recorded WITH an
 *   area glows red at its REAL coordinates on the map, in
 *   every lens. Area-less alerts keep the v78 global Alert
 *   Mode exactly; DETECTED/VERIFYING alerts never glow.
 * - SKY joins the Area Selector as a labelled NOT_CONNECTED
 *   seat — nothing above the atmosphere is drawn or implied.
 * The module also publishes the session's last location
 * context + travel context as MTI6GlobeContext, the small
 * getter the Security intake's "Use current Globe context"
 * button reads. Observations stay in session state; nothing
 * here writes canonical storage.
 */
(function (global) {
  "use strict";
  var U = global.U;
  if (!U) return;
  var G = global.__MTI6Globe;
  if (!G) return;

  // Split barrel (v271): render() itself lives here; every section it
  // used to contain now lives in a sibling classic script registered
  // on G (see sw.js APP_SHELL order). S is the per-render state that
  // render()'s locals used to be; G holds the module-level constants
  // and state. exploreKeys/routeKeys are passed to add/removeEvent-
  // Listener by reference, so each render binds them once here and
  // the siblings use the same stable object for add and remove.
  async function render(root) {
    var S = { root: root };
    S.exploreKeysHandler = function (e) { G.exploreKeys(S, e); };
    S.routeKeysHandler = function (e) { G.routeKeys(S, e); };
    G.buildStage(S);
    G.buildLive(S);
    G.buildPlaces(S);
    G.buildExplore(S);
    G.buildLens(S);
    G.buildRoutes(S);
    G.buildGeo(S);
    G.buildTransit(S);
    G.buildLivePanel(S);
    G.buildRolls(S);
    G.buildWiring(S);
    G.buildFinalize(S);
    G.buildWeatherPanels(S);
  }

  global.CockpitModules = global.CockpitModules || {};
  global.CockpitModules.globe = { render: render };
})(window);
