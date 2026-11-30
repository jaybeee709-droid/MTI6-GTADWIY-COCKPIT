/* MTI6-GTADWIY-COCKPIT — World Globe screen: Live World panel: location context, search, weather cards, media list, weather/headlines panels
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


    G.fmtCoord = function fmtCoord(S, v, pos, neg) {
      return Math.abs(v).toFixed(2) + "° " + (v >= 0 ? pos : neg);
    }


    G.renderContext = function renderContext(S) {
      S.liveContextBody.innerHTML = "";
      var c = S.liveState.context;
      if (S.exploreAreaBtn) S.exploreAreaBtn.disabled = !c;
      if (S.transitBtn) S.transitBtn.disabled = !c; // transit loads need a location context too (v118, D4)
      if (!c) {
        S.liveContextBody.textContent = "No area selected yet — tap or click the map to set a location context.";
        G.updateSelectorVisibility(S);
        G.renderCoverage(S);
        G.refreshLensUI(S);
        return;
      }
      // Exact place (Globe Explore Build): city, STATE, country —
      // the state comes from the engine's stateAt over the
      // vendored state rings (the city's own point first, the
      // tap point as fallback) and is shown only when resolved.
      var stateName = c.city ? (c.city.state || c.state || null) : (c.state || null);
      var title;
      if (c.city) {
        var parts = [c.city.name];
        if (stateName) parts.push(stateName);
        if (c.city.country) parts.push(c.city.country);
        title = parts.join(", ");
      } else if (c.country) {
        title = (stateName ? stateName + ", " : "") + c.country + " — unnamed area";
      } else {
        title = "Open ocean — unnamed area";
      }
      S.liveContextBody.appendChild(U.el("div", { class: "globe-live-context__title" }, title));
      S.liveContextBody.appendChild(U.el("div", { class: "api-meta" },
        "Latitude " + G.fmtCoord(S, c.lat, "N", "S") + " · Longitude " + G.fmtCoord(S, c.lon, "E", "W") +
        " · Zoom tier: " + c.tier));
      if (!c.city) {
        S.liveContextBody.appendChild(U.el("div", { class: "api-meta" },
          c.land
            ? "Land area — no named place in the local map data at this point; the country above comes from the coarse outlines, not from a place lookup."
            : "Open ocean — no land outline in the local map data contains this point."));
      }
      // Capital of the state: named from the capitals table;
      // the Zoom button exists only when the capital resolves
      // to a vendored place — otherwise the line says why not
      // and no position is invented.
      var actionRow = U.el("div", { class: "globe-controls globe-live-actions" }, []);
      if (stateName && G.STATE_CAPITALS[stateName]) {
        var cap = G.capitalForState(S, stateName);
        var capLine = U.el("div", { class: "api-meta globe-live-capital" }, "Capital: " + cap.name);
        if (cap.city) {
          var capBtn = U.el("button", { class: "btn", type: "button" }, "Zoom to capital");
          capBtn.addEventListener("click", function () { G.zoomToCapital(S, stateName); });
          actionRow.appendChild(capBtn);
        } else {
          capLine.textContent = "Capital: " + cap.name +
            " — not one of the local places, so no zoom target is offered; its position is not invented.";
        }
        S.liveContextBody.appendChild(capLine);
      }
      var exploreCtxBtn = U.el("button", { class: "btn btn-primary", type: "button" }, "Explore this area");
      exploreCtxBtn.addEventListener("click", function () { G.enterExplore(S); });
      actionRow.appendChild(exploreCtxBtn);
      S.liveContextBody.appendChild(actionRow);
      S.liveContextBody.appendChild(U.el("div", { class: "api-meta" },
        "Local map data (Natural Earth, public domain) — outlines are coarse (110m); no street-level detail."));
      G.updateSelectorVisibility(S);
      G.renderCoverage(S);
      G.refreshLensUI(S);
    }


    // A short place label for a pick: the vendored city + its
    // state when the tap named one, the state/country otherwise,
    // honest coordinates over open ocean. Used for the travel
    // context's from/to and the published Globe context — always
    // from the pick itself, never from a marker.
    G.placeLabel = function placeLabel(S, pick) {
      if (!pick) return null;
      if (pick.city) {
        var st = pick.city.state || pick.state || null;
        return pick.city.name + (st ? ", " + st : "");
      }
      if (pick.country) return (pick.state ? pick.state + ", " : "") + pick.country;
      return "Open ocean — " + G.fmtCoord(S, pick.lat, "N", "S") + ", " + G.fmtCoord(S, pick.lon, "E", "W");
    }


    G.setContextFromPick = function setContextFromPick(S, pick) {
      if (!pick) return;
      S.liveState.context = pick;
      // The travel context's origin IS the current location
      // context, and the published snapshot follows the pick.
      var label = G.placeLabel(S, pick);
      G.lastGlobeContext = { label: label, lat: pick.lat, lon: pick.lon };
      G.travelState.from = { label: label, lat: pick.lon, lon: pick.lat };
      G.refreshRoutesUI(S);
      S.liveResults.innerHTML = "";
      G.renderContext(S);
      S.liveNote.textContent = "Location context set. Tap SEARCH THIS AREA to ask what is genuinely available for this area.";
    }


    // The recorded-layers line: counts derived live from the same
    // layer reads as the tabs/badges — never hard-coded — with the
    // standing truth that these layers carry no geography.
    G.layerCountsLine = function layerCountsLine(S) {
      var parts = [];
      G.LAYER_BUTTONS.forEach(function (l) {
        var layer = G.getLayerSafe(S, l.id);
        var count = layer && layer.items ? layer.items.length : 0;
        var state = layer ? layer.state : "NOT_LOADED";
        parts.push(l.label + " " + count + " (" + state + ")");
      });
      return parts.join(" · ");
    }


    G.resultCard = function resultCard(S, title, stateLabel, bodyLines, sourceLine) {
      var card = U.el("div", { class: "globe-live-card" }, []);
      var head = [U.el("span", { class: "globe-live-card__title" }, title)];
      if (stateLabel) {
        head.push(U.el("span", { class: G.badgeClassForState(stateLabel) }, stateLabel));
      }
      card.appendChild(U.el("div", { class: "globe-live-card__head" }, head));
      bodyLines.forEach(function (line) {
        card.appendChild(U.el("div", { class: "api-meta" }, line));
      });
      if (sourceLine) {
        card.appendChild(U.el("div", { class: "globe-live-source" }, sourceLine));
      }
      return card;
    }


    // Capability Router result cards (v92, Free-First Fallback
    // Directive): the SOURCE line names the provider that ACTUALLY
    // answered; a fallback is shown when it happened; a cache answer
    // past its freshness is LAST_KNOWN, never relabelled current.
    G.chainSummary = function chainSummary(S, res) {
      if (!res || !res.failures || !res.failures.length) return "";
      return res.failures.map(function (f) { return f.provider + " (" + f.failureState + ")"; }).join(" → ");
    }

    G.weatherCardFromResult = function weatherCardFromResult(S, res, c) {
      if (res && res.observations && res.observations.length) {
        var o = res.observations[0], d = o.details || {};
        var lines = [];
        if (d.shortForecast) {
          lines.push("Now: " + o.value + o.unit + " — " + d.shortForecast + (d.windSpeed ? "; wind " + d.windSpeed + (d.windDirection ? " " + d.windDirection : "") : ""));
        } else {
          lines.push("Now: " + o.value + o.unit + (d.windSpeedKmh != null ? ", wind " + d.windSpeedKmh + " km/h, direction " + d.windDirectionDeg + "°" : ""));
        }
        lines.push("Observed: " + G.fmtTime(o.observedAt) + " (the source's observation time — a snapshot reading, not a live feed)");
        lines.push("Coordinates used: " + c.lat + ", " + c.lon);
        if (res.freshnessState === "LAST_KNOWN") {
          lines.push("The provider chain is OFFLINE for this area right now (" + G.chainSummary(S, res) + ") — this is the LAST KNOWN reading from " + res.provider + ", retrieved " + G.fmtTime(res.retrievedAt) + ", labelled as such and never as current.");
        } else if (res.fromCache) {
          lines.push("Served from the router's cache within its freshness window — original provider and times preserved, never relabelled.");
        }
        if (res.fallbackPosition > 0) {
          lines.push("Fallback: the primary source could not answer (" + G.chainSummary(S, res) + ") — this reading is " + res.provider + "'s, labelled as such.");
        }
        var badge = res.freshnessState === "LAST_KNOWN" ? "LAST_KNOWN" : (res.freshnessState === "STALE" ? "STALE" : "STATIC SNAPSHOT");
        return G.resultCard(S, "Weather — current conditions", badge, lines, "SOURCE: " + res.provider);
      }
      return G.resultCard(S, "Weather — current conditions", "OFFLINE", [
        "No weather provider could answer for this area right now. No weather is shown rather than invented — try again when the connection is back.",
        "Chain attempted: " + (G.chainSummary(S, res) || "no provider answered") + "."
      ], "SOURCE: none answered");
    }

    G.alertsCardFromResult = function alertsCardFromResult(S, res) {
      if (res && res.provider && res.observations) {
        if (!res.observations.length) {
          return G.resultCard(S, "Weather alerts — this point", "NO_ALERTS", [
            "No active NWS alerts for this point — the National Weather Service answered and recorded none.",
            "That is the provider's answer for this point and moment, not a general claim of safety."
          ], "SOURCE: National Weather Service");
        }
        var lines = res.observations.slice(0, 6).map(function (o) {
          var d = o.details || {};
          return (o.value || "Alert") + " — " + (d.severity || "severity not stated") + " · expires " + G.fmtTime(d.expires);
        });
        if (res.observations.length > 6) lines.push("+ " + (res.observations.length - 6) + " more active alerts at this point.");
        lines.push("Headline: " + ((res.observations[0].details || {}).headline || "see the alert text from the source"));
        return G.resultCard(S, "Weather alerts — this point", "ACTIVE ALERTS", lines, "SOURCE: National Weather Service");
      }
      return G.resultCard(S, "Weather alerts — this point", "NO_DATA", [
        "Weather alerts could not be determined for this point: " + (G.chainSummary(S, res) || "no provider answered") + ".",
        "Silence is not claimed as calm — the alerts state here is unknown, not clear."
      ], null);
    }

  G.buildLive = function buildLive(S) {

    // ---- Live World panel (Build 1) ----------------------------------
    // Location context + SEARCH THIS AREA + Media Selector, sitting
    // under the stage like the Weather / Headlines panels. Everything
    // here reads real state only: the context comes from the owner's
    // own tap on the map, weather comes live from Open-Meteo, the
    // recorded-layers line is derived from the same layer reads the
    // tabs use, and the media categories show their genuine
    // NOT_CONNECTED state (no provider connected yet).
    S.liveState = { context: null, searching: false };
    S.liveContextBody = U.el("div", { class: "globe-live-context__body" },
      "No area selected yet — tap or click the map to set a location context.");
    S.liveResults = U.el("div", { class: "globe-live-results" }, []);
    S.liveNote = U.el("div", { class: "api-meta globe-live-note" },
      "Explore mode: you are looking at a place on the map — MTI6 does not take you to be there. Pan, zoom and tap to explore it.");
    S.searchAreaBtn = U.el("button", { class: "btn btn-primary", type: "button" }, "Search this area");
    S.findMoreBtn = U.el("button", { class: "btn", type: "button" }, "Find more");

    // SEARCH THIS AREA (directive §11): an explicit owner tap, and
    // only then are sources asked — panning/zooming/tapping the map
    // queries nothing. Weather now comes through the Capability
    // Router (Free-First Fallback Directive): WorldData.weather
    // runs NWS (US points) → Open-Meteo (worldwide) → cache, and
    // the card names the provider that ACTUALLY answered. For US
    // points the same tap also asks WorldData.alerts (NWS). The
    // recorded-layers line and the Media Selector state their own
    // truths beside it.
    S.searchAreaBtn.addEventListener("click", function () {
      var c = S.liveState.context;
      if (!c) {
        S.liveNote.textContent = "Tap or click the map to choose an area first — then SEARCH THIS AREA queries that area.";
        return;
      }
      if (S.liveState.searching) return;
      S.liveState.searching = true;
      S.liveResults.innerHTML = "";
      var weatherSlot = U.el("div", {}, "Asking the weather capability for the current conditions at the selected point…");
      S.liveResults.appendChild(weatherSlot);
      S.liveResults.appendChild(G.resultCard(S, "MTI6 recorded layers", null, [
        G.layerCountsLine(S),
        "These layers are global recorded state with no geography — they are not results for this area, and their positions on the map are layout, not locations."
      ], null));
      var PR = global.ProviderRouter;
      if (!PR || !PR.WorldData || typeof PR.WorldData.weather !== "function") {
        S.liveState.searching = false;
        weatherSlot.innerHTML = "";
        weatherSlot.appendChild(G.resultCard(S, "Weather — current conditions", "NOT_CONNECTED", [
          "The Capability Router did not load (NOT_LOADED), so no provider was asked. No weather is shown rather than invented."
        ], null));
        return;
      }
      var isUS = c.country === "United States of America";
      var alertsSlot = null;
      if (isUS) {
        alertsSlot = U.el("div", {}, "Asking the National Weather Service for active alerts at this point…");
        S.liveResults.appendChild(alertsSlot);
      }
      PR.WorldData.weather(c.lat, c.lon, { forceFresh: true }).then(function (res) {
        S.liveState.searching = false;
        weatherSlot.innerHTML = "";
        weatherSlot.appendChild(G.weatherCardFromResult(S, res, c));
      }).catch(function () {
        S.liveState.searching = false;
        weatherSlot.innerHTML = "";
        weatherSlot.appendChild(G.resultCard(S, "Weather — current conditions", "OFFLINE", [
          "The weather capability failed unexpectedly. No weather is shown rather than invented."
        ], null));
      });
      if (alertsSlot) {
        PR.WorldData.alerts(c.lat, c.lon, { forceFresh: true }).then(function (res) {
          alertsSlot.innerHTML = "";
          alertsSlot.appendChild(G.alertsCardFromResult(S, res));
        }).catch(function () {
          alertsSlot.innerHTML = "";
          alertsSlot.appendChild(G.alertsCardFromResult(S, null));
        });
      }
    });

    // FIND MORE (directive §12) in its honest gated state: the Web
    // Discovery workers do not exist yet, so the button explains
    // instead of fabricating research.
    S.findMoreBtn.addEventListener("click", function () {
      S.liveNote.textContent = "Discovery workers are not running yet — web research arrives with a later authorized phase. Nothing was searched and nothing was invented.";
    });

    // Explore / Me Mode (directive §§14–15). Explore is active. Me
    // Mode is NOT wired in this build: tapping it explains, keeps
    // LOCATION OFF, and never requests, reads or infers a device
    // location. Explore never implies the owner is at the place.
    S.exploreBtn.addEventListener("click", function () {
      S.exploreBtn.setAttribute("aria-pressed", "true");
      S.meBtn.setAttribute("aria-pressed", "false");
      S.liveNote.textContent = "Explore mode: you are looking at a place on the map — MTI6 does not take you to be there. Pan, zoom and tap to explore it.";
    });
    S.meBtn.addEventListener("click", function () {
      S.exploreBtn.setAttribute("aria-pressed", "true");
      S.meBtn.setAttribute("aria-pressed", "false");
      S.liveNote.textContent = "Me Mode is LOCATION OFF: it needs your explicit device-location permission, and it is not wired in this build — no location was requested, read or inferred. Explore mode never implies you are physically at the place on screen.";
    });

    S.mediaList = U.el("div", { class: "globe-live-media-list" }, []);
    G.MEDIA_CATEGORIES.forEach(function (cat) {
      S.mediaList.appendChild(U.el("div", { class: "globe-live-media-row" }, [
        U.el("span", { class: "globe-live-media-row__name" }, cat),
        U.el("span", { class: G.badgeClassForState("NOT_CONNECTED") }, "NOT_CONNECTED"),
        U.el("span", { class: "api-meta" }, "no provider connected yet")
      ]));
    });  };

  G.buildWeatherPanels = function buildWeatherPanels(S) {

    // ---- Weather (real live public data, via the Capability Router) ---
    // Same panel, same honesty: the reading now comes through
    // WorldData.weather, so US points are answered by the National
    // Weather Service and the output names the provider that
    // ACTUALLY answered — never a hard-coded source.
    S.lat = U.el("input", { class: "price-input", type: "text", value: "40.71", "aria-label": "Latitude" });
    S.lon = U.el("input", { class: "price-input", type: "text", value: "-74.00", "aria-label": "Longitude" });
    S.btn = U.el("button", { class: "btn btn-primary", type: "button" }, "Load weather");
    S.out = U.el("div", { class: "api-meta" }, "Enter latitude/longitude (default: New York City) and tap Load weather.");
    S.btn.addEventListener("click", function () {
      var la = parseFloat(S.lat.value), lo = parseFloat(S.lon.value);
      var PR = global.ProviderRouter;
      if (!PR || !PR.WorldData || typeof PR.WorldData.weather !== "function") {
        S.out.textContent = "Weather is NOT_CONNECTED — the Capability Router did not load (NOT_LOADED), so no provider was asked.";
        return;
      }
      S.out.textContent = "Loading weather…";
      PR.WorldData.weather(la, lo).then(function (res) {
        if (!res || !res.observations || !res.observations.length) {
          S.out.textContent = "No weather data for those coordinates (" + G.chainSummary(S, res || {}) + "). Nothing is shown rather than invented.";
          return;
        }
        var o = res.observations[0], d = o.details || {};
        var reading = d.shortForecast
          ? o.value + o.unit + " — " + d.shortForecast
          : o.value + o.unit + ", wind " + d.windSpeedKmh + " km/h, direction " + d.windDirectionDeg + "°";
        S.out.textContent = "Now: " + reading + " · " + res.provider + " · " + G.fmtTime(o.observedAt) +
          (res.freshnessState === "LAST_KNOWN" ? " · LAST_KNOWN (the chain could not answer just now — this is the last known reading, not current)" : "") +
          (res.fallbackPosition > 0 ? " · fallback (" + G.chainSummary(S, res) + ")" : "");
      }).catch(function () {
        S.out.textContent = "The weather capability failed unexpectedly. Check the coordinates and try again.";
      });
    });
    S.root.appendChild(U.el("div", { class: "api-panel" }, [
      U.el("h3", {}, "Weather"), U.el("div", { class: "price-input-row" }, [S.lat, S.lon, S.btn]), S.out
    ]));

    // ---- World headlines (real live public data, unchanged) -----------
    S.newsBtn = U.el("button", { class: "btn btn-primary", type: "button" }, "Load headlines");
    S.newsOut = U.el("div", { class: "api-meta" }, "Tap Load headlines for Hacker News top stories.");
    S.newsBtn.addEventListener("click", function () {
      S.newsOut.textContent = "Loading…";
      if (!global.KnowledgeScout) { S.newsOut.textContent = "News scout did not load. Reload and try again."; return; }
      global.KnowledgeScout.getNews(8).then(function (r) {
        if (r.status === "error") { S.newsOut.textContent = r.note; return; }
        S.newsOut.innerHTML = "";
        var list = U.el("ul", { class: "price-offer-list" });
        r.items.forEach(function (it) { list.appendChild(U.el("li", {}, it.title + " (" + it.score + " pts) — " + it.url)); });
        S.newsOut.appendChild(list);
      });
    });
    S.root.appendChild(U.el("div", { class: "api-panel" }, [U.el("h3", {}, "World headlines"), S.newsBtn, S.newsOut]));  };
})(window);
