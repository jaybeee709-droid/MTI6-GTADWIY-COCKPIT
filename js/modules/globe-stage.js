/* MTI6-GTADWIY-COCKPIT — World Globe screen: stage, visual, engine, markers, alert mode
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
  var G = global.__MTI6Globe;
  if (!G) return;
 // [{lat, lon, label, onestopId, name}] real coordinates for the DOM markers

    G.getLayerSafe = function getLayerSafe(S, id) {
      if (id === "EARTHQUAKES") return S.quakeLayer;
      if (id === "TRANSIT") return S.transitLayer;
      if (S.liveLayers) {
        for (var i = 0; i < S.liveLayers.length; i++) {
          if (S.liveLayers[i] && S.liveLayers[i].id === id) return S.liveLayers[i];
        }
      }
      var GI = global.GlobeIntelligence;
      if (!GI || typeof GI.getLayer !== "function") return null;
      try { return GI.getLayer(id); } catch (e) { return null; }
    }


    G.listLayersSafe = function listLayersSafe(S) {
      if (S.liveLayers && S.liveLayers.length) return S.liveLayers;
      var GI = global.GlobeIntelligence;
      if (GI && typeof GI.listLayers === "function") {
        try {
          var layers = GI.listLayers();
          if (Array.isArray(layers) && layers.length) return layers;
        } catch (e) {}
      }
      return null;
    }


    // Header status: current mode + selected layer state, as badges
    // (colour + text label, never colour alone).
    G.refreshHeader = function refreshHeader(S) {
      S.headerStatus.innerHTML = "";
      S.headerStatus.appendChild(U.el("span", { class: "mti6-badge" }, "Mode: " + G.modeLabel(S.mode)));
      var layer = G.getLayerSafe(S, S.selectedLayer);
      if (!global.GlobeIntelligence) {
        S.headerStatus.appendChild(U.el("span", { class: G.badgeClassForState("NOT_LOADED") }, "Layers: NOT_LOADED"));
      } else if (!layer) {
        S.headerStatus.appendChild(U.el("span", { class: G.badgeClassForState("NOT_CONNECTED") }, "Layer: " + G.layerLabel(S.selectedLayer) + " — NOT_CONNECTED"));
      } else {
        S.headerStatus.appendChild(U.el("span", { class: G.badgeClassForState(layer.state) },
          "Layer: " + layer.label + " — " + layer.state + " · " + (layer.items ? layer.items.length : 0)));
      }
    }


    G.refreshQuakeMarkers = function refreshQuakeMarkers(S) {
      S.quakeLayerEl.innerHTML = "";
      if (S.selectedLayer !== "EARTHQUAKES") return;
      S.quakePoints.forEach(function (p) {
        S.quakeLayerEl.appendChild(U.el("span", { class: "globe-quake-marker", title: p.label }, ""));
      });
      G.positionQuakeMarkers(S);
    }


    G.positionQuakeMarkers = function positionQuakeMarkers(S) {
      if (!S.globeEngine || typeof S.globeEngine.project !== "function") return;
      var wpx = 0, hpx = 0;
      try {
        if (S.globeCanvas) { wpx = S.globeCanvas.clientWidth || 0; hpx = S.globeCanvas.clientHeight || 0; }
      } catch (e) {}
      S.quakeLayerEl.querySelectorAll(".globe-quake-marker").forEach(function (m, i) {
        var p = S.quakePoints[i];
        if (!p || S.selectedLayer !== "EARTHQUAKES") { m.style.display = "none"; return; }
        var px = null;
        try { px = S.globeEngine.project(p.lon, p.lat); } catch (e) {}
        if (!px || px.x < 0 || px.y < 0 || px.x > wpx || px.y > hpx) { m.style.display = "none"; return; }
        m.style.display = "";
        m.style.left = px.x + "px";
        m.style.top = px.y + "px";
      });
    }


    G.refreshTransitMarkers = function refreshTransitMarkers(S) {
      S.transitLayerEl.innerHTML = "";
      if (S.selectedLayer !== "TRANSIT") return;
      S.transitPoints.forEach(function (p) {
        var m = U.el("button", { class: "globe-transit-marker", type: "button", title: p.label }, "");
        m.addEventListener("click", function (e) {
          try { if (e && typeof e.stopPropagation === "function") e.stopPropagation(); } catch (err) {}
          G.loadDeparturesForStop(S, p.onestopId, p.name);
        });
        S.transitLayerEl.appendChild(m);
      });
      G.positionTransitMarkers(S);
    }


    G.positionTransitMarkers = function positionTransitMarkers(S) {
      if (!S.globeEngine || typeof S.globeEngine.project !== "function") return;
      var wpx = 0, hpx = 0;
      try {
        if (S.globeCanvas) { wpx = S.globeCanvas.clientWidth || 0; hpx = S.globeCanvas.clientHeight || 0; }
      } catch (e) {}
      S.transitLayerEl.querySelectorAll(".globe-transit-marker").forEach(function (m, i) {
        var p = S.transitPoints[i];
        if (!p || S.selectedLayer !== "TRANSIT") { m.style.display = "none"; return; }
        var px = null;
        try { px = S.globeEngine.project(p.lon, p.lat); } catch (e) {}
        if (!px || px.x < 0 || px.y < 0 || px.x > wpx || px.y > hpx) { m.style.display = "none"; return; }
        m.style.display = "";
        m.style.left = px.x + "px";
        m.style.top = px.y + "px";
      });
    }


    G.alertAreaPoints = function alertAreaPoints(S) {
      var AS = global.AngelSecurity, GI = global.GlobeIntelligence;
      if (!AS || !GI || typeof AS.listAlerts !== "function" ||
          typeof GI.isVerifiedActiveAlert !== "function") return [];
      try {
        return (AS.listAlerts() || []).filter(function (a) {
          return a && a.area && isFinite(a.area.lat) && isFinite(a.area.lon) &&
            GI.isVerifiedActiveAlert(a);
        }).map(function (a) {
          return {
            id: a.id,
            label: (a.area.label || a.title || "Verified active alert"),
            lat: +a.area.lat, lon: +a.area.lon
          };
        });
      } catch (e) { return []; }
    }


    G.positionAlertGlows = function positionAlertGlows(S) {
      if (!S.globeEngine || typeof S.globeEngine.project !== "function") return;
      var wpx = 0, hpx = 0;
      try {
        if (S.globeCanvas) { wpx = S.globeCanvas.clientWidth || 0; hpx = S.globeCanvas.clientHeight || 0; }
      } catch (e) {}
      S.glowLayer.querySelectorAll(".globe-alert-glow").forEach(function (m, i) {
        var p = S.glowPoints[i];
        if (!p) { m.style.display = "none"; return; }
        var px = null;
        try { px = S.globeEngine.project(p.lon, p.lat); } catch (e) {}
        if (!px || (wpx && (px.x < 0 || px.y < 0 || px.x > wpx || px.y > hpx))) {
          m.style.display = "none";
          return;
        }
        m.style.display = "";
        m.style.left = px.x + "px";
        m.style.top = px.y + "px";
      });
    }


    G.refreshAlertAreas = function refreshAlertAreas(S) {
      S.glowPoints = G.alertAreaPoints(S);
      S.glowLayer.innerHTML = "";
      S.glowPoints.forEach(function (p) {
        var m = U.el("div", { class: "globe-alert-glow" }, []);
        m.setAttribute("data-alert-id", String(p.id));
        m.setAttribute("data-lat", String(p.lat));
        m.setAttribute("data-lon", String(p.lon));
        m.setAttribute("title", p.label);
        S.glowLayer.appendChild(m);
      });
      G.positionAlertGlows(S);
    }


    // Hand the engine the screen's current layer + mode. Called on
    // every layer/mode refresh (including both async layer swaps),
    // so the plotted markers always match the badges and the panel.
    G.plotGlobe = function plotGlobe(S) {
      if (!S.globeEngine) return;
      // EARTHQUAKES and TRANSIT never go to the canvas engine:
      // their items are real-coordinate observations drawn as DOM
      // markers, and the engine would plot them at layout
      // positions — wrong geography.
      try { S.globeEngine.setData((S.selectedLayer === "EARTHQUAKES" || S.selectedLayer === "TRANSIT") ? null : G.getLayerSafe(S, S.selectedLayer), S.mode); } catch (e) {}
    }


    // The alarm condition, read ONLY from GlobeIntelligence's own
    // derivation: layerHasAlarm("SECURITY_ALERTS") is the single
    // source the shell bubble rail's red state also comes from,
    // and the count is the number of items that same layer
    // derivation flagged alarm. This screen never inspects alert
    // lifecycle states itself — which states count as an alarm is
    // GlobeIntelligence's decision, made once, there.
    G.currentAlertMode = function currentAlertMode(S) {
      var GI = global.GlobeIntelligence;
      if (!GI || typeof GI.layerHasAlarm !== "function") return { on: false, count: 0 };
      try {
        if (!GI.layerHasAlarm("SECURITY_ALERTS")) return { on: false, count: 0 };
        var count = 0;
        var layer = typeof GI.getLayer === "function" ? GI.getLayer("SECURITY_ALERTS") : null;
        if (layer && Array.isArray(layer.items)) {
          layer.items.forEach(function (it) { if (it && it.alarm === true) count++; });
        }
        return { on: true, count: count };
      } catch (e) { return { on: false, count: 0 }; }
    }


    G.applyTruthLabel = function applyTruthLabel(S) {
      S.truthLabel.textContent = G.truthLabelForMode(S.mode) + (S.alertState.on ? G.ALERT_TRUTH_SUFFIX : "");
    }


    // Push the current alarm state to the banner, the truth
    // label, the visual frame and the engine's palette. Called at
    // the end of every existing refresh (mode, layer, graph
    // swap), so the map's alarm presentation can never disagree
    // with the layer badges the same refresh just painted.
    G.refreshAlertMode = function refreshAlertMode(S) {
      S.alertState = G.currentAlertMode(S);
      if (S.alertState.on) {
        S.alertBanner.textContent = "⚠ ALERT MODE — " + S.alertState.count +
          " confirmed/active security alert(s) recorded";
        S.alertBanner.classList.add("globe-alert-banner--on");
        S.visual.classList.add("globe-visual--alert");
      } else {
        S.alertBanner.textContent = "";
        S.alertBanner.classList.remove("globe-alert-banner--on");
        S.visual.classList.remove("globe-visual--alert");
      }
      G.applyTruthLabel(S);
      if (S.globeEngine && typeof S.globeEngine.setAlertMode === "function") {
        try { S.globeEngine.setAlertMode(S.alertState.on); } catch (e) {}
      }
      // Area glows ride the same refresh: the set of glowing
      // points is re-derived from the alert records every time
      // the alarm presentation is, so the two can never disagree.
      G.refreshAlertAreas(S);
    }

  G.buildStage = function buildStage(S) {
    S.root.innerHTML = "";
    S.root.appendChild(global.ScreensNav ? global.ScreensNav.renderDots("globe") : U.el("div", {}, ""));

    S.mode = G.getMode();
    S.selectedLayer = "WORLD";
    S.panelOpen = false;

    // ---- Screen header (Stage 1 primitives) -------------------------
    S.headerStatus = U.el("div", { class: "mti6-screen-header__status" }, []);
    S.root.appendChild(U.el("header", { class: "mti6-screen-header" }, [
      U.el("span", { class: "mti6-screen-header__icon", "aria-hidden": "true" }, "🌍"),
      U.el("h2", { class: "mti6-screen-header__title" }, "World Globe"),
      U.el("p", { class: "mti6-screen-header__desc" }, "Home of MTI6 — the whole-platform World Engine"),
      S.headerStatus
    ]));

    // Item 9 (capstone): layers derived from the World Engine graph
    // are preferred. The graph collection is async (the Crypto World
    // store lives in IndexedDB), so the screen paints immediately
    // from the synchronous per-registry layers and swaps in the
    // graph-derived layers when collection completes — same states,
    // same counts, one canonical source. If the graph path fails,
    // the synchronous layers simply stay.
    S.liveLayers = null;
    // Module-local EARTHQUAKES layer (see the LAYER_BUTTONS note):
    // observations from WorldData.earthquakes, kept apart from
    // GlobeIntelligence's canonical five layers.
    S.quakeLayer = { id: "EARTHQUAKES", label: "Earthquakes", state: "NO_DATA", items: [], count: 0, enabled: true,
      note: "No earthquakes loaded yet — tap “Load earthquakes” in the Live World panel. Positions will be the events' real coordinates." };
    S.quakePoints = []; // [{lat, lon, label}] real coordinates for the DOM markers
    // Module-local TRANSIT layer (v118, owner ruling D4 — same
    // pattern as EARTHQUAKES above): stops from
    // WorldData.transitStops, kept apart from
    // GlobeIntelligence's canonical five layers.
    S.transitLayer = { id: "TRANSIT", label: "Transit", state: "NO_DATA", items: [], count: 0, enabled: true,
      note: "No transit stops loaded yet — tap “Load transit near here” in the Live World panel. Markers sit at the stops' real coordinates." };
    S.transitPoints = [];

    // ---- Stage: visual + side panel + compact controls --------------
    S.stage = U.el("section", { class: "globe-stage", "aria-label": "World Globe stage" }, []);

    // Visual area: keeps the existing mode class globe-mode-<mode>.
    S.truthLabel = U.el("div", { class: "api-meta globe-roll__truth" }, G.truthLabelForMode(S.mode));
    S.visual = U.el("div", { class: "globe-visual globe-mode-" + S.mode.toLowerCase(), id: "globe-visual" }, [
      S.truthLabel
    ]);
    S.stage.appendChild(S.visual);

    // Alert Mode banner: carries no text and stays hidden unless
    // the genuine alarm condition holds (refreshAlertMode below).
    S.alertBanner = U.el("div", { class: "globe-alert-banner", role: "alert" }, "");
    S.visual.appendChild(S.alertBanner);
    S.alertState = { on: false, count: 0 };

    // Globe Engine: a canvas flat world map inside the visual area
    // (absolutely positioned by CSS; the truth label stays above
    // it). The engine is presentation only — if it or a
    // 2D context is unavailable, the canvas is removed again and the
    // screen is exactly its pre-engine self. The plotted data is
    // handed in by plotGlobe() from this screen's own layer reads.
    S.globeEngine = null;
    try {
      if (global.GlobeEngine && typeof global.GlobeEngine.create === "function") {
        S.globeCanvas = U.el("canvas", { class: "globe-canvas", "aria-hidden": "true" }, []);
        S.visual.appendChild(S.globeCanvas);
        S.globeEngine = global.GlobeEngine.create(S.globeCanvas);
        if (!S.globeEngine) {
          try { S.visual.removeChild(S.globeCanvas); } catch (e) {}
        }
      }
    } catch (e) { S.globeEngine = null; }

    // Geographic alert areas (World Lens package): DOM glow
    // markers inside the visual, one per VERIFIED-ACTIVE alert
    // that carries an area, positioned through the engine's real
    // project() transform at the alert's recorded coordinates.
    // The derivation reads AngelSecurity records directly and
    // qualifies them ONLY through GlobeIntelligence's one
    // isVerifiedActiveAlert — DETECTED/VERIFYING never glow,
    // area-less alerts never gain a point (they keep the global
    // Alert Mode below). Pulse is transform/opacity only.
    S.glowLayer = U.el("div", { class: "globe-glow-layer", "aria-hidden": "true" }, []);
    S.visual.appendChild(S.glowLayer);
    S.glowPoints = [];

    // Earthquake markers (v92): DOM markers at the observations'
    // REAL coordinates, projected exactly like the alert glows.
    // Visible only while the EARTHQUAKES layer is selected and
    // points were actually loaded through the router.
    S.quakeLayerEl = U.el("div", { class: "globe-quake-layer", "aria-hidden": "true" }, []);
    S.visual.appendChild(S.quakeLayerEl);

    // Transit stop markers (v118, D4): DOM markers at the stops'
    // REAL coordinates, projected exactly like the earthquake
    // markers and the alert glows. Visible only while the TRANSIT
    // layer is selected and stops were actually loaded through
    // the router. Each marker is a button: tapping it loads that
    // stop's departures (TODAY + TOMORROW) in the panel below.
    // The stop list in the Live World panel offers the same
    // action without a map tap.
    S.transitLayerEl = U.el("div", { class: "globe-transit-layer", "aria-hidden": "true" }, []);
    S.visual.appendChild(S.transitLayerEl);

    // Side panel: selected layer's detail, beside the visual on wide
    // screens and an overlay sheet on phone (layout is the
    // coordinator's CSS pass). Hidden until the Details button opens it.
    S.panelContent = U.el("div", {}, []);
    S.panel = U.el("aside", {
      class: "globe-side-panel",
      id: "globe-side-panel",
      "aria-label": "Selected intelligence layer details"
    }, [S.panelContent]);
    S.stage.appendChild(S.panel);

    // ---- Controls row 1: mode tabs + mode note as a status line -----
    // (Full-Screen World Shell: the wrapper rows are no longer
    // appended to the stage — their children move into the two
    // overlay rolls assembled after the Live World panel below.)
    S.modeNoteEl = U.el("div", { class: "api-meta globe-mode-note" }, G.modeNote(S.mode));
    S.modeTabs = U.el("div", { class: "mti6-tabs", role: "group", "aria-label": "World Globe visual mode" }, []);
    S.modeControls = U.el("div", { class: "globe-controls" }, [S.modeTabs, S.modeNoteEl]);

    // ---- Controls row 2: layer tabs, each with its real-state badge -
    S.layerTabs = U.el("div", { class: "mti6-tabs", role: "group", "aria-label": "World Globe intelligence layer" }, []);
    S.layerControls = U.el("div", { class: "globe-controls globe-controls--layers" }, [
      U.el("h3", { class: "globe-controls__heading" }, "Intelligence layers"), S.layerTabs
    ]);

    // ---- Controls row 3: zoom, reset, layer toggles, Details, full screen
    S.zoomReadout = U.el("span", { class: "api-meta" }, "");
    S.zoomOutBtn = U.el("button", { class: "btn", type: "button", "aria-label": "Zoom out" }, "−");
    S.zoomInBtn = U.el("button", { class: "btn", type: "button", "aria-label": "Zoom in" }, "+");
    S.resetBtn = U.el("button", { class: "btn", type: "button" }, "Reset view");
    S.detailsBtn = U.el("button", {
      class: "btn", type: "button",
      "aria-pressed": "false", "aria-expanded": "false", "aria-controls": "globe-side-panel"
    }, "Details");
    S.fsBtn = U.el("button", { class: "btn", type: "button", "aria-pressed": "false" }, "Full screen");
    S.toggleDefs = [
      { id: "SECURITY_ALERTS", label: "Alerts" },
      { id: "OPPORTUNITIES", label: "Opportunities" },
      { id: "BOT_ACTIVITY", label: "Bot activity" }
    ];
    S.toggleBtns = {};
    S.actionControls = U.el("div", { class: "globe-controls" }, [
      S.zoomOutBtn, S.zoomReadout, S.zoomInBtn, S.resetBtn
    ]);
    S.toggleDefs.forEach(function (t) {
      var b = U.el("button", { class: "btn", type: "button", "aria-pressed": "false" }, t.label);
      S.toggleBtns[t.id] = b;
      S.actionControls.appendChild(b);
    });
    S.actionControls.appendChild(S.detailsBtn);
    S.actionControls.appendChild(S.fsBtn);
    // Live World mode toggle (directive §§14–15): Explore is the
    // active mode; Me Mode stays LOCATION OFF in this build (its
    // handlers are wired with the Live World panel below).
    S.exploreBtn = U.el("button", { class: "btn", type: "button", "aria-pressed": "true" }, "Explore");
    S.meBtn = U.el("button", { class: "btn", type: "button", "aria-pressed": "false" }, "Me · LOCATION OFF");
    S.actionControls.appendChild(S.exploreBtn);
    S.actionControls.appendChild(S.meBtn);

    S.root.appendChild(S.stage);  };
})(window);
