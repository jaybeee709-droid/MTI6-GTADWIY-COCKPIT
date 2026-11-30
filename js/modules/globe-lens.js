/* MTI6-GTADWIY-COCKPIT — World Globe screen: World Lens selector and Coverage readout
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


    G.lensLabel = function lensLabel(S, id) {
      for (var i = 0; i < G.LENSES.length; i++) if (G.LENSES[i].id === id) return G.LENSES[i].label;
      return id;
    }


    // [badge text, badge class token], derived at render from
    // the same layer reads and wiring as the rest of the screen.
    G.lensBadgeParts = function lensBadgeParts(S, id) {
      if (id === "REALITY") return global.WorldMapData ? ["AVAILABLE", "AVAILABLE"] : ["NOT_LOADED", "NOT_LOADED"];
      if (id === "LIVE") return ["WEATHER ONLY", "AVAILABLE"];
      if (id === "TRAFFIC" || id === "TRANSIT") return ["NOT_CONNECTED", "NOT_CONNECTED"];
      if (id === "WEATHER") return ["AVAILABLE", "AVAILABLE"];
      if (id === "SOURCE_COVERAGE") {
        return S.liveState.context ? ["AVAILABLE", "AVAILABLE"] : ["NO AREA", "NO_DATA"];
      }
      if (id === "SIMULATOR") return ["NOT BUILT", "NOT_CONNECTED"];
      var layer = G.getLayerSafe(S, G.LENS_LAYER[id]);
      if (!layer) return ["NOT_LOADED", "NOT_LOADED"];
      return [layer.state + " · " + (layer.items ? layer.items.length : 0), layer.state];
    }


    G.lensNote = function lensNote(S, id) {
      switch (id) {
        case "LIVE": return "Live lens: only currently available live or near-live sources — today that is weather (the provider that answers via SEARCH THIS AREA: National Weather Service for US points, Open-Meteo worldwide) and real-coordinate earthquake markers when loaded; every other live category is honestly empty.";
        case "TRAFFIC": return "Traffic lens: NOT_CONNECTED — no traffic source is connected, so nothing is shown as traffic.";
        case "TRANSIT": return "Transit lens: NOT_CONNECTED — no transit source is connected (GTFS / GTFS-RT are catalog candidates).";
        case "WEATHER": return "Weather lens: the weather capability is connected through the Capability Router (National Weather Service for US points, Open-Meteo worldwide) — SEARCH THIS AREA takes this area's reading with the answering provider and observation time shown.";
        case "OPPORTUNITIES": return "Opportunities lens: the Opportunities layer, global recorded state with no geography — its badge is its real state.";
        case "SECURITY": return "Security lens: the Security Alerts layer — alarm red is reserved for verified-and-active alerts; an alert with an area glows at its real point.";
        case "BOT_ACTIVITY": return "Bot activity lens: recorded workforce state only — workers are NOT_CONNECTED, and no bot motion is shown that was not recorded.";
        case "SOURCE_COVERAGE": return "Source coverage lens: the Coverage readout in the Live World panel lists what MTI6 has for this area — and its gaps.";
        case "SIMULATOR": return "Simulator lens: NOT BUILT — a labelled seat for the future derived-world reconstruction (World OS §13/§20).";
        default: return G.modeNote(S.mode);
      }
    }


    G.refreshModeNote = function refreshModeNote(S) {
      S.modeNoteEl.textContent = G.activeLens === "REALITY" ? G.modeNote(S.mode) : G.lensNote(S, G.activeLens);
    }


    G.lensLines = function lensLines(S, id) {
      if (id === "REALITY") return [
        "The base world: vendored country and state outlines and named places at their real positions, with the recorded layers as they stand.",
        "The mode tabs (World / Electric / Terrain / Boundaries / Intelligence) are palettes over this same data — styling only. Terrain renders nothing as terrain: no terrain data is connected."
      ];
      if (id === "LIVE") return [
        "Only currently available live or near-live sources appear under this lens.",
        "Today exactly one live geographic capability is connected: weather, taken explicitly when you tap SEARCH THIS AREA through the capability router — National Weather Service for US points, Open-Meteo worldwide. Earthquakes load on request at real coordinates. Every media category is NOT_CONNECTED, so the Live lens is weather + hazards only — nothing else is presented as live."
      ];
      if (id === "TRAFFIC") return [
        "No traffic provider is connected yet — no traffic results exist for any area and none are invented. The 511/DOT family is a source-catalog CANDIDATE under terms review."
      ];
      if (id === "TRANSIT") return [
        "No transit provider is connected yet — GTFS and GTFS-RT feeds are source-catalog CANDIDATEs. No routes, vehicles or stations are shown."
      ];
      if (id === "WEATHER") return [
        "Weather for the current area comes through the capability router — National Weather Service primary for US points, Open-Meteo worldwide, cache last — a STATIC SNAPSHOT with its observation time and answering source shown, never a live feed.",
        S.liveState.context ? "Use the button below (the same SEARCH THIS AREA path) to take this area's reading." : "Tap the map to set an area first — then SEARCH THIS AREA takes its weather reading."
      ];
      if (id === "OPPORTUNITIES" || id === "BOT_ACTIVITY") {
        var layer = G.getLayerSafe(S, G.LENS_LAYER[id]);
        return [
          G.lensLabel(S, id) + " layer: " + (layer ? layer.state + " · " + (layer.items ? layer.items.length : 0) : "NOT_LOADED") + ".",
          id === "OPPORTUNITIES"
            ? "Global recorded state with no geography — nothing is pinned to this area, and zero records means zero, honestly."
            : "Worker records only — no worker runtime is connected, so no bot activity is live and none is implied."
        ];
      }
      if (id === "SECURITY") {
        var slayer = G.getLayerSafe(S, "SECURITY_ALERTS");
        return [
          "Security Alerts layer: " + (slayer ? slayer.state + " · " + (slayer.items ? slayer.items.length : 0) : "NOT_LOADED") + ".",
          "Alarm red is reserved for verified-and-active alerts (CONFIRMED / ACTIVE / MITIGATING). An alert recorded with an area glows red at its real point on the map; an area-less verified-active alert keeps the global red presentation."
        ];
      }
      if (id === "SOURCE_COVERAGE") return [
        S.liveState.context
          ? "The Coverage readout below lists, for this area, what MTI6 has and what it lacks — each row naming the basis it was computed from."
          : "Tap the map to set an area — the Coverage readout binds to the location context and computes only what can honestly be computed for it."
      ];
      if (id === "SIMULATOR") return [
        "Simulator — NOT_CONNECTED · derived-world reconstruction is a future layer (World OS §13/§20)",
        "Nothing is simulated here yet: no derived world and no uncertainty rendering. The seat is reserved and labelled until the simulator exists."
      ];
      return [];
    }


    G.renderLensCard = function renderLensCard(S) {
      S.lensCardBody.innerHTML = "";
      var parts = G.lensBadgeParts(S, G.activeLens);
      S.lensCardBody.appendChild(U.el("div", { class: "globe-live-card__head" }, [
        U.el("span", { class: "globe-live-card__title" }, "Lens: " + G.lensLabel(S, G.activeLens)),
        U.el("span", { class: G.badgeClassForState(parts[1]) }, parts[0])
      ]));
      G.lensLines(S, G.activeLens).forEach(function (line) {
        S.lensCardBody.appendChild(U.el("div", { class: "api-meta" }, line));
      });
      if (G.activeLens === "WEATHER") {
        var wxBtn = U.el("button", { class: "btn", type: "button" }, "Search this area for weather");
        wxBtn.disabled = !S.liveState.context;
        wxBtn.addEventListener("click", function () { S.searchAreaBtn.click(); });
        S.lensCardBody.appendChild(U.el("div", { class: "globe-controls globe-live-actions" }, [wxBtn]));
      }
    }


    G.refreshLensUI = function refreshLensUI(S) {
      S.lensTabs.innerHTML = "";
      G.LENSES.forEach(function (l) {
        var parts = G.lensBadgeParts(S, l.id);
        var active = l.id === G.activeLens;
        var b = U.el("button", {
          class: "mti6-tab" + (active ? " mti6-tab--active" : ""),
          type: "button",
          "aria-pressed": active ? "true" : "false"
        }, [
          U.el("span", {}, l.label + " "),
          U.el("span", { class: G.badgeClassForState(parts[1]) }, parts[0])
        ]);
        b.setAttribute("data-lens", l.id);
        b.addEventListener("click", function () { G.selectLens(S, l.id); });
        S.lensTabs.appendChild(b);
      });
      G.renderLensCard(S);
      if (G.activeLens === "SOURCE_COVERAGE") S.coverageSection.classList.add("globe-coverage--focus");
      else S.coverageSection.classList.remove("globe-coverage--focus");
    }


    G.selectLens = function selectLens(S, id) {
      G.activeLens = id;
      var layerId = G.LENS_LAYER[id];
      if (layerId && layerId !== S.selectedLayer) G.selectLayer(S, layerId);
      G.refreshLensUI(S);
      G.refreshModeNote(S);
      if (id === "SOURCE_COVERAGE" && S.liveState.context) {
        try {
          if (typeof S.coverageSection.scrollIntoView === "function") S.coverageSection.scrollIntoView();
        } catch (e) {}
      }
    }


    G.coverageRow = function coverageRow(S, name, badgeText, badgeToken, basis) {
      return U.el("div", { class: "globe-live-media-row globe-coverage-row" }, [
        U.el("span", { class: "globe-live-media-row__name" }, name),
        U.el("span", { class: G.badgeClassForState(badgeToken) }, badgeText),
        U.el("span", { class: "api-meta" }, basis)
      ]);
    }


    // The weather capability's recorded outcomes (NWS + Open-Meteo
    // through the Capability Router), read from the ApiRegistry
    // usage journal — measured, never assumed. Returns the most
    // recent outcome across both providers, or null before any call.
    G.weatherUsage = function weatherUsage(S) {
      try {
        if (!global.ApiRegistry || typeof global.ApiRegistry.getUsage !== "function") return null;
        var all = global.ApiRegistry.getUsage();
        var latest = null, calls = 0;
        for (var i = 0; i < all.length; i++) {
          if (all[i].id !== "nws" && all[i].id !== "open-meteo") continue;
          calls += all[i].callsToday || 0;
          if (all[i].lastAt && (!latest || all[i].lastAt > latest.lastAt)) latest = all[i];
        }
        if (!latest) return null;
        latest = { lastOk: latest.lastOk, callsToday: calls };
        return latest;
      } catch (e) {}
      return null;
    }


    G.renderCoverage = function renderCoverage(S) {
      S.coverageBody.innerHTML = "";
      var c = S.liveState.context;
      if (!c) {
        S.coverageSection.classList.add("globe-coverage--hidden");
        return;
      }
      S.coverageSection.classList.remove("globe-coverage--hidden");
      var land = !!c.land;
      // MAP — vendored presence at this point (Input A).
      if (land) {
        S.coverageBody.appendChild(G.coverageRow(S, "MAP", "COVERED", "AVAILABLE",
          "Vendored outlines resolve this point" + (c.country ? " to " + c.country : "") +
          " — local Natural Earth data on this device (coarse 110m outlines)."));
      } else {
        S.coverageBody.appendChild(G.coverageRow(S, "MAP", "BASE WORLD", "STATIC SNAPSHOT",
          "The vendored base map covers this point — open ocean: no land outline contains it."));
      }
      // PLACES — named places only; the data has no businesses.
      var near = G.nearestPlaces(S, c.lon, c.lat, 8);
      var within = near.filter(function (p) { return p.km <= 500; });
      if (within.length) {
        S.coverageBody.appendChild(G.coverageRow(S, "PLACES", "COVERED", "AVAILABLE",
          within.length + " named place(s) in the local data within 500 km — nearest: " + near[0].name +
          ", " + Math.round(near[0].km) + " km. Named places only — the local data holds no business records."));
      } else {
        S.coverageBody.appendChild(G.coverageRow(S, "PLACES", "NO_DATA", "NO_DATA",
          "No named place within 500 km in the local data" +
          (near.length ? " — nearest: " + near[0].name + ", " + Math.round(near[0].km) + " km." : ".")));
      }
      // WEATHER — the connected weather capability (Input B):
      // a capability statement; an observation only on request.
      var om = G.weatherUsage(S);
      var wxBasis = "The weather capability answers any coordinates on Earth (National Weather Service for US points, Open-Meteo worldwide, through the capability router) — coverage, not an observation: tap SEARCH THIS AREA to take this area's reading.";
      if (om && om.callsToday > 0) {
        wxBasis += om.lastOk ? " Last recorded check: OK." : " Last recorded check: FAILED — declared unavailable from the recorded outcome, not assumed.";
      }
      S.coverageBody.appendChild(G.coverageRow(S, "WEATHER", "AVAILABLE", "AVAILABLE", wxBasis));
      S.coverageBody.appendChild(U.el("div", { class: "globe-live-source" }, "SOURCE: National Weather Service (US points) · Open-Meteo (worldwide) — capability router"));
      // WORLD ENGINE KNOWLEDGE — global platform state (Input C),
      // labelled global so it can never pose as area coverage.
      S.coverageBody.appendChild(G.coverageRow(S, "WORLD ENGINE KNOWLEDGE", "GLOBAL", "STATIC SNAPSHOT",
        "Platform-wide recorded state, not coverage of this area: " + G.layerCountsLine(S) +
        ". Layer items carry no geography by design."));
      // GAPS — kinds appropriate to this area with no connected
      // source, worded MTI6-relatively (architecture §3.2).
      var kinds = (land ? G.GAP_KINDS_LAND : G.GAP_KINDS_OCEAN).slice();
      var suppressed = [];
      if (c.tier === "WORLD") {
        kinds = kinds.filter(function (k) {
          if (G.STREET_LEVEL_KINDS.indexOf(k) !== -1) { suppressed.push(k); return false; }
          return true;
        });
      }
      kinds.forEach(function (k) {
        S.coverageBody.appendChild(G.coverageRow(S, k, "NO CONNECTED SOURCE", "NOT_CONNECTED",
          "MTI6 has no " + k.toLowerCase() + " source for this area — a statement about MTI6's coverage, not about the place."));
      });
      // The three world states (directive §12), honestly held.
      S.coverageBody.appendChild(U.el("div", { class: "api-meta" },
        "World states: CACHED BASE WORLD — this base map is vendored locally and works offline · ONLINE WORLD — live sources answer when the network allows · LIVE SOURCES UNAVAILABLE is declared per source from recorded outcomes (weather capability: " +
        (om ? (om.callsToday > 0 ? (om.lastOk ? "last check OK" : "last check FAILED") : "no check recorded yet") : "no registry read available") + ")."));
      // GAPS summary + the gated Find more (no missions yet).
      var gaps = U.el("div", { class: "globe-coverage__gaps" }, []);
      gaps.appendChild(U.el("div", { class: "globe-live-context__heading" }, "Gaps for this area"));
      var gapList = U.el("ul", { class: "price-offer-list" });
      kinds.forEach(function (k) {
        gapList.appendChild(U.el("li", {}, "MTI6 has no " + k.toLowerCase() + " source for this area"));
      });
      gaps.appendChild(gapList);
      if (!land) {
        gaps.appendChild(U.el("div", { class: "api-meta" },
          "Land-only coverage kinds (traffic, transit, street imagery, cameras and the rest) are not listed for open ocean — there is nothing there for them to cover."));
      }
      if (suppressed.length) {
        gaps.appendChild(U.el("div", { class: "api-meta" },
          "Street-level kinds (" + suppressed.join(", ") + ") are not listed at WORLD tier — zoom in and the readout follows the view."));
      }
      gaps.appendChild(U.el("div", { class: "api-meta" },
        "Gap missions open with the World Resource Registry and the worker runtime — neither is built yet, so no mission is opened and no research is simulated. FIND MORE stays in its gated state:"));
      var covFindMore = U.el("button", { class: "btn", type: "button" }, "Find more");
      covFindMore.addEventListener("click", function () { S.findMoreBtn.click(); });
      gaps.appendChild(U.el("div", { class: "globe-controls globe-live-actions" }, [covFindMore]));
      S.coverageBody.appendChild(gaps);
    }

  G.buildLens = function buildLens(S) {

    // ---- World Lens selector (World OS §13) ----------------------
    // View state over the one location context: chips in the top
    // roll (assembled with the rolls below), a card in this panel.
    // Selecting a lens emphasises its existing layer where one
    // exists and NEVER queries a provider or forks data.
    S.lensHeading = U.el("h3", { class: "globe-controls__heading" }, "World Lens");
    S.lensTabs = U.el("div", { class: "mti6-tabs globe-lens-tabs", role: "group", "aria-label": "World Lens selector" }, []);
    S.lensCardBody = U.el("div", { class: "globe-lens-card" }, []);

    // ---- Coverage readout (World OS §§1/9; architecture §3) -------
    // Bound to the location context; hidden until one exists.
    // Rows are (kind, state, basis) triples computed ONLY from
    // vendored presence, the connected Open-Meteo source, and
    // the platform's global layer states — labelled global,
    // never presented as coverage of this area.
    S.coverageBody = U.el("div", { class: "globe-coverage__body" }, []);
    S.coverageSection = U.el("div", { class: "globe-coverage globe-coverage--hidden" }, [
      U.el("h4", { class: "globe-live-media__heading" }, "Coverage here"),
      S.coverageBody
    ]);  };
})(window);
