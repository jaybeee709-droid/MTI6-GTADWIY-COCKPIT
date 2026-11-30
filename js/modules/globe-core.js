/* MTI6-GTADWIY-COCKPIT — World Globe screen: shared namespace, constants, module helpers, MTI6GlobeContext
 * Part of the js/modules/globe.js split (v271). Classic script, no
 * import/export: loaded before js/modules/globe.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6Globe
 * namespace (G); the barrel assembles the public surface
 * (CockpitModules.globe.render + MTI6GlobeContext). Move-only split —
 * no behavior change. See js/modules/globe.js for the file header.
 */
(function (global) {
  "use strict";
  var U = global.U;
  if (!U) return;
  var G = global.__MTI6Globe = global.__MTI6Globe || {};


  G.MODE_KEY = "mti6_globe_mode_v1";

  G.MODES = [
    { id: "WORLD", label: "World", note: "Whole-world overview. Weather and headlines below are live public data; there is no live map feed connected." },
    { id: "ELECTRIC", label: "Electric", note: "Electric view. Map boundaries use electric blue/cyan. The map is vendored public-domain data drawn locally; no live map or route data is connected — styling only." },
    { id: "TERRAIN", label: "Terrain", note: "Terrain view. No terrain data is connected — nothing is rendered as terrain." },
    { id: "BOUNDARIES", label: "Boundaries", note: "Boundaries view. Outlines are vendored public-domain Natural Earth data drawn locally — not a live boundary feed." },
    { id: "INTELLIGENCE", label: "Intelligence", note: "Intelligence layer. No live intelligence feeds are connected — the headlines below are the only live layer." }
  ];


  // Intelligence layer selector (same five layers as GlobeIntelligence).
  G.LAYER_BUTTONS = [
    { id: "WORLD", label: "World" },
    { id: "CRYPTO", label: "Crypto" },
    { id: "OPPORTUNITIES", label: "Opportunities" },
    { id: "BOT_ACTIVITY", label: "Bot Activity" },
    { id: "SECURITY_ALERTS", label: "Security Alerts" },
    // Capability Router addition (v92): earthquakes are genuine
    // geographic observations with real coordinates, so they get
    // their own layer — but the layer is module-local (NOT part of
    // GlobeIntelligence, whose five layers stay canonical) and it
    // starts honestly NO_DATA: items exist only after the owner
    // taps "Load earthquakes" in the Live World panel. Markers are
    // DOM markers at the events' real projected coordinates, never
    // the layout positions the record layers use.
    { id: "EARTHQUAKES", label: "Earthquakes" },
    // Transitland v1 (v118, owner ruling D4): transit stops are
    // genuine geographic observations with real coordinates, so
    // they get their own layer — the same module-local pattern as
    // EARTHQUAKES (NOT part of GlobeIntelligence, whose five
    // layers stay canonical), starting honestly NO_DATA: stops
    // exist only after the owner taps "Load transit near here"
    // in the Live World panel. Markers are DOM markers at the
    // stops' real projected coordinates, never the layout
    // positions the record layers use. Tap-to-load only; no
    // background polling, no SEARCH THIS AREA card, no fares.
    { id: "TRANSIT", label: "Transit" }
  ];


  // Media Selector categories (Live World directive §9). Every
  // category is a view over connected providers' results; no
  // provider is connected yet, so every category renders its
  // honest NOT_CONNECTED state and zero results — counts are
  // never hard-coded and results are never invented.
  G.MEDIA_CATEGORIES = [
    "ALL", "LIVE CAMS", "TRAFFIC CAMS", "PUBLIC CAMS", "WEBCAMS",
    "LIVE VIDEO", "PHOTOS", "STREET IMAGERY", "TIMELAPSES",
    "SOCIAL / PUBLIC VIDEO", "BUSINESS / TOURISM", "OWNER CAMERAS"
  ];


  // US state capitals (Globe Explore Build). Keys are the
  // vendored state names EXACTLY as they appear in
  // js/data/world-map.js (50 states + District of Columbia +
  // Puerto Rico). This table names capitals only — coordinates
  // are NEVER stored here; a capital's position is resolved at
  // runtime from the vendored places (findVendoredCity below),
  // and a capital that is not a vendored place gets no zoom
  // button. The vendored places are world capitals and major
  // metros, so most state capitals honestly do not resolve.
  G.STATE_CAPITALS = {
    "Alabama": "Montgomery", "Alaska": "Juneau", "Arizona": "Phoenix",
    "Arkansas": "Little Rock", "California": "Sacramento", "Colorado": "Denver",
    "Connecticut": "Hartford", "Delaware": "Dover",
    "District of Columbia": "Washington", "Florida": "Tallahassee",
    "Georgia": "Atlanta", "Hawaii": "Honolulu", "Idaho": "Boise",
    "Illinois": "Springfield", "Indiana": "Indianapolis", "Iowa": "Des Moines",
    "Kansas": "Topeka", "Kentucky": "Frankfort", "Louisiana": "Baton Rouge",
    "Maine": "Augusta", "Maryland": "Annapolis", "Massachusetts": "Boston",
    "Michigan": "Lansing", "Minnesota": "Saint Paul", "Mississippi": "Jackson",
    "Missouri": "Jefferson City", "Montana": "Helena", "Nebraska": "Lincoln",
    "Nevada": "Carson City", "New Hampshire": "Concord", "New Jersey": "Trenton",
    "New Mexico": "Santa Fe", "New York": "Albany", "North Carolina": "Raleigh",
    "North Dakota": "Bismarck", "Ohio": "Columbus", "Oklahoma": "Oklahoma City",
    "Oregon": "Salem", "Pennsylvania": "Harrisburg", "Puerto Rico": "San Juan",
    "Rhode Island": "Providence", "South Carolina": "Columbia",
    "South Dakota": "Pierre", "Tennessee": "Nashville", "Texas": "Austin",
    "Utah": "Salt Lake City", "Vermont": "Montpelier", "Virginia": "Richmond",
    "Washington": "Olympia", "West Virginia": "Charleston",
    "Wisconsin": "Madison", "Wyoming": "Cheyenne"
  };


  // Area Selector categories (Globe Explore Build). CITY and
  // TOWN are local lenses over the vendored places; the others
  // are provider categories. AREA_MEDIA_MAP names the Media
  // Selector category each media chip mirrors, so the chip
  // renders that category's exact row.
  G.AREA_CATEGORIES = [
    "TRAFFIC", "BUSINESS", "CITY", "TOWN",
    "LIVE CAMS", "PICS", "STREET IMAGERY", "SOCIAL", "SKY"
  ];

  G.AREA_MEDIA_MAP = {
    "LIVE CAMS": "LIVE CAMS", "PICS": "PHOTOS",
    "STREET IMAGERY": "STREET IMAGERY", "SOCIAL": "SOCIAL / PUBLIC VIDEO"
  };


  // Explore / zoom-to-capital land at LOCAL tier (engine tiers:
  // LOCAL starts at scale 20, max is 40).
  G.EXPLORE_SCALE = 24;


  // World Lens selector (World OS §13): view state over the one
  // location context. LENS_LAYER names the existing layer a lens
  // emphasises; lenses without an entry change no layer. Badges
  // are derived at render from the same reads as everything else
  // on this screen — never hard-coded prose about the world.
  G.LENSES = [
    { id: "REALITY", label: "Reality" },
    { id: "LIVE", label: "Live" },
    { id: "TRAFFIC", label: "Traffic" },
    { id: "TRANSIT", label: "Transit" },
    { id: "WEATHER", label: "Weather" },
    { id: "OPPORTUNITIES", label: "Opportunities" },
    { id: "SECURITY", label: "Security" },
    { id: "BOT_ACTIVITY", label: "Bot activity" },
    { id: "SOURCE_COVERAGE", label: "Source coverage" },
    { id: "SIMULATOR", label: "Simulator" }
  ];

  G.LENS_LAYER = {
    REALITY: "WORLD", WEATHER: "WORLD",
    OPPORTUNITIES: "OPPORTUNITIES", SECURITY: "SECURITY_ALERTS",
    BOT_ACTIVITY: "BOT_ACTIVITY"
  };

  G.activeLens = "REALITY";


  // Transportation Routes (owner direction: all transportation
  // routes, in all countries, islands, everywhere). The travel
  // context is session state: a mode, an origin (the current
  // location context) and an owner-picked destination. Routing
  // itself is NOT_CONNECTED — this state never draws a line.
  G.ROUTE_MODES = ["DRIVING", "WALKING", "BOAT/FERRY", "FLIGHT", "RAIL", "TRANSIT", "DRONE"];

  G.travelState = { mode: null, from: null, to: null, capturing: false };


  // The session's last location context, published for the
  // Security intake's "Use current Globe context" button (the
  // brief's small published getter). Snapshots only — label +
  // real pick coordinates; the full pick stays on the screen.
  G.lastGlobeContext = null;

  global.MTI6GlobeContext = {
    getLocationContext: function () {
      return G.lastGlobeContext
        ? { label: G.lastGlobeContext.label, lat: G.lastGlobeContext.lat, lon: G.lastGlobeContext.lon }
        : null;
    },
    getTravelContext: function () {
      function snap(p) { return p ? { label: p.label, lat: p.lat, lon: p.lon } : null; }
      return {
        mode: G.travelState.mode,
        from: snap(G.travelState.from),
        to: snap(G.travelState.to),
        routing: "NOT_CONNECTED"
      };
    }
  };


  // Coverage kinds with no connected source today (World OS
  // §§1/9). On land all of them are gaps; over open ocean only
  // the marine-appropriate kinds are listed (architecture §3.2:
  // an ocean point generates no traffic/transit/camera gaps).
  G.GAP_KINDS_LAND = [
    "LIVE CAMERAS", "REFRESHED CAMERAS", "STREET IMAGERY", "PUBLIC PHOTOS",
    "LIVESTREAMS", "TRAFFIC", "TRANSIT", "ENVIRONMENTAL SENSORS",
    "SATELLITE / REMOTE OBSERVATIONS", "EVENTS", "GOVERNMENT DATA",
    "DEVICE SENSORS", "OWNER CAMERAS"
  ];

  G.GAP_KINDS_OCEAN = ["ENVIRONMENTAL SENSORS", "SATELLITE / REMOTE OBSERVATIONS", "GOVERNMENT DATA"];

  G.STREET_LEVEL_KINDS = ["STREET IMAGERY", "REFRESHED CAMERAS", "PUBLIC PHOTOS"];


  // One document-level fullscreenchange listener for the whole module
  // (render() can run more than once; never attach it twice).
  G.fsListenerAdded = false;


  // The current render's top-roll ResizeObserver (overlay anchoring,
  // below). render() is this module's whole lifecycle — a new render
  // replaces the screen — so the previous render's observer is
  // disconnected when the next render wires its own.
  G.rollHeightObserver = null;


  // Honest label inside the visual area. TERRAIN gets the explicit
  // 2D-shell disclaimer; every other mode states plainly that no
  // live map feed is connected. Globe Map Build 2: a local engine
  // draws a flat world map from vendored public-domain Natural
  // Earth outlines and city points — they sit at their real
  // positions; country, state and city names are hidden for now
  // by owner direction (2026-11-16; LABELS_ENABLED in
  // js/globe-engine.js). The glowing markers are this cockpit's
  // recorded layers and their positions are presentation layout,
  // not locations (no layer item carries geography). Live World
  // Build 1: pan and zoom are real view controls on this same
  // local data, and weather appears only via SEARCH THIS AREA.
  G.ZOOM_TRUTH = " Drag, scroll or use + / − to pan and zoom: the zoom is a real view zoom on this same local data — the outlines are coarse (110m), so zooming shows them larger, not satellite imagery and not street-level detail. Weather appears only when you search an area, live from the provider that answers (National Weather Service for US points, Open-Meteo worldwide) with its source shown.";


  // Alert Mode truth sentence, appended to the truth label only
  // while the alarm holds: the red presentation reflects RECORDED
  // alerts (AngelSecurity holds no live detectors and none is
  // claimed), and alert records carry no geography.
  G.ALERT_TRUTH_SUFFIX = " Alert mode is on — this red presentation reflects security alerts recorded as confirmed/active; alert records carry no geography, so no marker shows where an alert is, and no live detection feed is connected.";


  G.getMode = function getMode() {
    try {
      var saved = localStorage.getItem(G.MODE_KEY);
      for (var i = 0; i < G.MODES.length; i++) {
        if (G.MODES[i].id === saved) return saved;
      }
    } catch (e) {}
    return "WORLD";
  }


  G.setMode = function setMode(mode) {
    try { localStorage.setItem(G.MODE_KEY, mode); } catch (e) {}
  }


  G.modeNote = function modeNote(id) {
    for (var i = 0; i < G.MODES.length; i++) {
      if (G.MODES[i].id === id) return G.MODES[i].note;
    }
    return "";
  }


  G.modeLabel = function modeLabel(id) {
    for (var i = 0; i < G.MODES.length; i++) {
      if (G.MODES[i].id === id) return G.MODES[i].label;
    }
    return id;
  }


  G.layerLabel = function layerLabel(id) {
    for (var i = 0; i < G.LAYER_BUTTONS.length; i++) {
      if (G.LAYER_BUTTONS[i].id === id) return G.LAYER_BUTTONS[i].label;
    }
    return id;
  }

  G.truthLabelForMode = function truthLabelForMode(mode) {
    if (mode === "TERRAIN") return "2D visual shell — not a 3D terrain engine. No terrain data is connected. A local engine draws a flat world map from public-domain Natural Earth outlines and city points; country, state and city names are hidden for now by owner direction; marker positions are layout, not locations." + G.ZOOM_TRUTH;
    return "No live map feed is connected — a local engine draws this flat world map from public-domain Natural Earth outlines and city points. Country, state and city names are hidden for now by owner direction. The glowing markers are this cockpit's recorded layers; marker positions are layout, not locations." + G.ZOOM_TRUTH;
  }


  G.fmtTime = function fmtTime(iso) {
    try { return new Date(iso).toLocaleString(undefined, { hour: "2-digit", minute: "2-digit", month: "short", day: "numeric" }); }
    catch (e) { return iso || ""; }
  }


  // Badge class follows the Stage 1 convention (bot-ops.js / wallets.js):
  // state lower-cased, underscores to dashes. States without a Stage 1
  // variant (NOT_LOADED, NO_DATA, NO_ALERTS) still render on the base
  // .mti6-badge and the label always carries the real state in text.
  G.badgeClassForState = function badgeClassForState(state) {
    return "mti6-badge mti6-badge--" + String(state || "UNKNOWN").toLowerCase().replace(/_/g, "-");
  }


  G.emptyBlock = function emptyBlock(title, body) {
    return U.el("div", { class: "mti6-empty" }, [
      U.el("div", { class: "mti6-empty__title" }, title),
      U.el("p", { class: "mti6-empty__body" }, body)
    ]);
  }
})(window);
