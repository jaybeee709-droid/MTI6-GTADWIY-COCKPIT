/* MTI6-GTADWIY-COCKPIT — World Globe screen: transport routes, place search, natural events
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


    G.refreshRoutesUI = function refreshRoutesUI(S) {
      G.ROUTE_MODES.forEach(function (m) {
        var b = S.routeChips[m];
        if (!b) return;
        var on = G.travelState.mode === m;
        if (on) b.classList.add("globe-chip--active"); else b.classList.remove("globe-chip--active");
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      S.routeFromLine.textContent = "From: " + (G.travelState.from ? G.travelState.from.label : "— tap the map to set a location context");
      S.routeToLine.textContent = "To: " + (G.travelState.to ? G.travelState.to.label : "(no destination set)");
      S.setDestBtn.textContent = G.travelState.capturing ? "Tap the map for the destination — tap again or Esc to cancel" : "Set destination";
      S.setDestBtn.setAttribute("aria-pressed", G.travelState.capturing ? "true" : "false");
      S.routeLine.textContent = G.travelState.mode
        ? "Route: " + G.travelState.mode + " · " + (G.travelState.from ? G.travelState.from.label : "(no origin set)") +
          " → " + (G.travelState.to ? G.travelState.to.label : "(no destination set)") + " · Routing NOT_CONNECTED"
        : "Route: no mode selected · Routing NOT_CONNECTED";
    }


    G.selectRouteMode = function selectRouteMode(S, m) {
      G.travelState.mode = m;
      if (!G.travelState.from && S.liveState.context) {
        var c = S.liveState.context;
        G.travelState.from = { label: G.placeLabel(S, c), lat: c.lat, lon: c.lon };
      }
      G.refreshRoutesUI(S);
      if (S.walk.active) G.updateGuide(S);
    }


    G.completeDestination = function completeDestination(S, pick) {
      G.travelState.capturing = false;
      if (pick) {
        G.travelState.to = { label: G.placeLabel(S, pick), lat: pick.lat, lon: pick.lon };
        S.liveNote.textContent = "Destination set: " + G.travelState.to.label +
          ". Routing is NOT_CONNECTED — no route line is drawn; the travel context stays on screen.";
      }
      G.refreshRoutesUI(S);
    }


    // Esc cancels a destination capture in progress.
    G.routeKeys = function routeKeys(S, e) {
      if (!G.travelState.capturing) return;
      if (e.key === "Escape") {
        G.travelState.capturing = false;
        G.refreshRoutesUI(S);
        S.liveNote.textContent = "Destination capture cancelled — no destination was set.";
      }
    }

    G.gotoPlace = function gotoPlace(S, o) {
      var lat = o.location.lat, lon = o.location.lon;
      if (S.globeEngine && typeof S.globeEngine.setView === "function") {
        try { S.globeEngine.setView({ lon: lon, lat: lat, scale: 12 }); } catch (e) {}
      }
      var pick = null;
      if (S.globeEngine && typeof S.globeEngine.pickAt === "function" && typeof S.globeEngine.project === "function") {
        try {
          var px = S.globeEngine.project(lon, lat);
          if (px) pick = S.globeEngine.pickAt(px.x, px.y);
        } catch (e) {}
      }
      if (pick) { G.setContextFromPick(S, pick); }
      else {
        var d = describeAt(lon, lat);
        G.setContextFromPick(S, { lat: lat, lon: lon, city: null, country: d.country, state: d.state, land: d.land, tier: "COUNTRY" });
      }
      G.syncViewUI(S);
      S.liveNote.textContent = "Place selected: " + o.value + " — centred on the map; the location context above is set from the map's own vendored data at that point.";
    }

  G.buildRoutes = function buildRoutes(S) {

    // ---- Transport Routes selector (World OS §13 routing seat) ----
    // Modes for any place worldwide. The travel context is kept
    // on screen (panel lines + the bottom-roll line); the guide
    // travels by the chosen mode — presentation only. Routing is
    // NOT_CONNECTED: no route geometry exists anywhere in this
    // build, and none is drawn.
    S.routeModeRow = U.el("div", { class: "globe-selector__chips", role: "group", "aria-label": "Transportation route mode" }, []);
    S.routeChips = {};
    G.ROUTE_MODES.forEach(function (m) {
      var b = U.el("button", { class: "globe-chip", type: "button", "aria-pressed": "false" }, m);
      b.setAttribute("data-route-mode", m);
      b.addEventListener("click", function () { G.selectRouteMode(S, m); });
      S.routeChips[m] = b;
      S.routeModeRow.appendChild(b);
    });
    S.routeFromLine = U.el("div", { class: "api-meta globe-routes__line" }, "");
    S.routeToLine = U.el("div", { class: "api-meta globe-routes__line" }, "");
    S.setDestBtn = U.el("button", { class: "btn", type: "button", "aria-pressed": "false" }, "Set destination");
    S.setDestBtn.addEventListener("click", function () {
      G.travelState.capturing = !G.travelState.capturing;
      G.refreshRoutesUI(S);
      if (G.travelState.capturing) {
        S.liveNote.textContent = "Tap the map to set the destination — or tap Set destination again (or press Esc) to cancel. The tap is consumed as the destination; your location context stays as the origin.";
      }
    });
    S.clearRouteBtn = U.el("button", { class: "btn", type: "button" }, "Clear route");
    S.clearRouteBtn.addEventListener("click", function () {
      G.travelState.mode = null;
      G.travelState.to = null;
      G.travelState.capturing = false;
      G.refreshRoutesUI(S);
      if (S.walk.active) G.updateGuide(S);
    });
    S.routesSection = U.el("div", { class: "globe-routes" }, [
      U.el("h4", { class: "globe-live-media__heading" }, "Transport routes"),
      U.el("div", { class: "api-meta" },
        "A selector for all transportation routes — every mode, for any place: all countries, islands, everywhere. Choosing a mode sets your travel context and the mode STAR travels by in Explore (presentation only — a form grants no capability). Routing itself is NOT_CONNECTED: no routing provider is connected (OSRM is the source-catalog candidate; its demo server is not for production), so no route line is drawn."),
      S.routeModeRow,
      S.routeFromLine,
      S.routeToLine,
      U.el("div", { class: "globe-controls globe-live-actions" }, [S.setDestBtn, S.clearRouteBtn])
    ]);
    S.routeLine = U.el("div", { class: "api-meta globe-roll__route" }, "");
    try { document.addEventListener("keydown", S.routeKeysHandler); } catch (e) {}

    // Place search (v92): name → coordinates through the
    // Capability Router's geocode capability (Open-Meteo
    // Geocoding). Explicit tap only. Choosing a result centres
    // the map there and sets the location context from the map's
    // OWN vendored data at that point (pickAt / describeAt) — the
    // geocoder's coordinates steer the view; the context's place
    // identity still comes from MTI6's own geography.
    S.placeInput = U.el("input", { class: "price-input", type: "text", "aria-label": "Place name to search" });
    S.placeInput.setAttribute("placeholder", "Place name — e.g. Houston, Reykjavík, Kyoto");
    S.placeBtn = U.el("button", { class: "btn", type: "button" }, "Search places");
    S.placeResults = U.el("div", { class: "globe-place-results" }, []);
    S.placeNote = U.el("div", { class: "api-meta" },
      "Place search asks Open-Meteo Geocoding (through the Capability Router) only when you tap Search. Results carry their source; choosing one centres the map and sets the location context from the map's own vendored data.");
    S.placeBtn.addEventListener("click", function () {
      var q = String(S.placeInput.value || "").trim();
      S.placeResults.innerHTML = "";
      if (!q) { S.placeNote.textContent = "Type a place name first — nothing was searched."; return; }
      var PR = global.ProviderRouter;
      if (!PR || !PR.WorldData || typeof PR.WorldData.geocode !== "function") {
        S.placeNote.textContent = "Place search is NOT_CONNECTED — the Capability Router did not load (NOT_LOADED), so no provider was asked.";
        return;
      }
      S.placeNote.textContent = "Asking Open-Meteo Geocoding for “" + q + "”…";
      PR.WorldData.geocode(q).then(function (res) {
        S.placeResults.innerHTML = "";
        if (!res || !res.observations || !res.observations.length) {
          S.placeNote.textContent = res && res.provider
            ? res.provider + " answered with no matching place for “" + q + "”. Nothing was centred and nothing was invented."
            : "Place search could not be answered (" + G.chainSummary(S, res || {}) + "). Nothing was centred and nothing was invented.";
          return;
        }
        S.placeNote.textContent = res.observations.length + " place(s) for “" + q + "” · SOURCE: " + res.provider +
          (res.freshnessState === "LAST_KNOWN" ? " · LAST_KNOWN (cached answer, labelled as such)" : "") + " — tap one to go there.";
        res.observations.forEach(function (o) {
          var d = o.details || {};
          var b = U.el("button", { class: "btn globe-place-result", type: "button" }, [
            U.el("span", {}, o.value + (d.admin1 ? " — " + d.admin1 : "") + (d.country ? ", " + d.country : "")),
            U.el("span", { class: "api-meta" }, " " + o.location.lat + ", " + o.location.lon + (d.population ? " · population " + d.population : ""))
          ]);
          b.addEventListener("click", function () { G.gotoPlace(S, o); });
          S.placeResults.appendChild(b);
        });
      }).catch(function () {
        S.placeNote.textContent = "Place search failed unexpectedly — nothing was centred and nothing was invented.";
      });
    });
    S.placeInput.addEventListener("keydown", function (e) { if (e.key === "Enter") S.placeBtn.click(); });
    S.placeSection = U.el("div", { class: "globe-place-search" }, [
      U.el("h4", { class: "globe-live-media-title" }, "Place search"),
      U.el("div", { class: "globe-route-row" }, [S.placeInput, S.placeBtn]),
      S.placeResults,
      S.placeNote
    ]);  };

  G.buildGeo = function buildGeo(S) {

    // Natural Events (v92): explicit loads through the router.
    // Earthquakes (USGS) feed the EARTHQUAKES layer (real-
    // coordinate DOM markers); NASA EONET natural events — the
    // general Natural Events model: categories, named upstream
    // sources, geometry — are listed here with the sources EONET
    // records for each event. No background fetching — nothing
    // is asked until a button is tapped.
    S.quakeBtn = U.el("button", { class: "btn", type: "button" }, "Load earthquakes");
    S.eventsBtn = U.el("button", { class: "btn", type: "button" }, "Load natural events");
    S.geoStatus = U.el("div", { class: "api-meta" },
      "Earthquakes: USGS real-time feed (M4.5+, past day) through the Capability Router. Natural events: NASA EONET's curated catalogue. Both load only on tap.");
    S.eventsList = U.el("div", { class: "globe-geo-events" }, []);
    S.quakeBtn.addEventListener("click", function () {
      var PR = global.ProviderRouter;
      if (!PR || !PR.WorldData || typeof PR.WorldData.earthquakes !== "function") {
        S.geoStatus.textContent = "Earthquakes are NOT_CONNECTED — the Capability Router did not load (NOT_LOADED), so no provider was asked.";
        return;
      }
      S.geoStatus.textContent = "Asking the USGS earthquake feed…";
      PR.WorldData.earthquakes({ forceFresh: true }).then(function (res) {
        S.quakePoints = (res.observations || []).map(function (o) {
          return { lat: o.location.lat, lon: o.location.lon, label: "M" + o.value + " — " + ((o.details || {}).place || "earthquake") };
        });
        S.quakeLayer.items = (res.observations || []).map(function (o) {
          return { id: o.observationId, label: "M" + o.value + " — " + ((o.details || {}).place || "earthquake"),
            state: "OBSERVED", source: "USGS Earthquake Catalog" };
        });
        S.quakeLayer.count = S.quakeLayer.items.length;
        if (res.observations && res.observations.length) {
          S.quakeLayer.state = res.freshnessState === "LAST_KNOWN" ? "LAST_KNOWN" : "CURRENT";
          S.quakeLayer.note = "USGS real-time feed (M4.5+, past day), feed generated " + G.fmtTime(res.observedAt) +
            " · freshness " + res.freshnessState + (res.fromCache ? " (router cache — original provider and times preserved)" : "") +
            ". Markers sit at the events' real coordinates.";
          S.geoStatus.textContent = S.quakeLayer.items.length + " earthquakes loaded · SOURCE: USGS Earthquake Catalog · feed generated " +
            G.fmtTime(res.observedAt) + " · " + res.freshnessState + ". The Earthquakes layer is selected — markers are at real coordinates.";
          G.selectLayer(S, "EARTHQUAKES");
        } else {
          S.quakeLayer.state = "NO_DATA";
          S.quakeLayer.note = "The earthquake capability returned no data (" + G.chainSummary(S, res) + "). No markers are shown rather than invented.";
          S.geoStatus.textContent = "No earthquake data: " + G.chainSummary(S, res) + ". Nothing was plotted.";
          G.refreshLayerUI(S);
        }
      }).catch(function () {
        S.geoStatus.textContent = "The earthquake capability failed unexpectedly — nothing was plotted.";
      });
    });
    S.eventsBtn.addEventListener("click", function () {
      var PR = global.ProviderRouter;
      if (!PR || !PR.WorldData || typeof PR.WorldData.naturalEvents !== "function") {
        S.geoStatus.textContent = "Natural events are NOT_CONNECTED — the Capability Router did not load (NOT_LOADED), so no provider was asked.";
        return;
      }
      S.geoStatus.textContent = "Asking NASA EONET for open natural events…";
      S.eventsList.innerHTML = "";
      PR.WorldData.naturalEvents({ forceFresh: true }).then(function (res) {
        if (!res.observations || !res.observations.length) {
          S.geoStatus.textContent = res.provider
            ? "NASA EONET answered: no open natural events in the current catalogue window. That is the catalogue's answer, not a claim that nothing is happening on Earth."
            : "Natural events could not be loaded (" + G.chainSummary(S, res) + "). Nothing was listed rather than invented.";
          return;
        }
        S.geoStatus.textContent = res.observations.length + " open natural events · SOURCE: NASA EONET · " + res.freshnessState +
          " — each event names the upstream source EONET records for it; NEAR-LIVE/OBSERVED, never live video.";
        res.observations.slice(0, 12).forEach(function (o) {
          var d = o.details || {};
          S.eventsList.appendChild(U.el("div", { class: "globe-geo-event" }, [
            U.el("span", {}, o.value),
            U.el("span", { class: "api-meta" }, " " + (d.categories || "") + " · " + G.fmtTime(o.observedAt) +
              " · via " + ((d.sources && d.sources.length) ? d.sources.join(", ") : "source not recorded") + " · SOURCE: NASA EONET")
          ]));
        });
        if (res.observations.length > 12) {
          S.eventsList.appendChild(U.el("div", { class: "api-meta" }, "+ " + (res.observations.length - 12) + " more open events in the catalogue window."));
        }
      }).catch(function () {
        S.geoStatus.textContent = "The natural-events capability failed unexpectedly — nothing was listed.";
      });
    });
    S.geoSection = U.el("div", { class: "globe-geo-section" }, [
      U.el("h4", { class: "globe-live-media-title" }, "Natural Events"),
      U.el("div", { class: "globe-route-row" }, [S.quakeBtn, S.eventsBtn]),
      S.geoStatus,
      S.eventsList
    ]);  };
})(window);
