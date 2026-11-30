/* MTI6-GTADWIY-COCKPIT — World Globe screen: vendored places, capitals, area selector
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


    // ---- Globe Explore Build: places, capitals, selector, walk ----
    // Everything below reads the vendored data and the engine's
    // real view only. Distances are computed from the real
    // coordinates; provider categories stay NOT_CONNECTED.

    // Resolve a place name to its vendored record. Exact match
    // first; vendored names sometimes carry a qualifier after a
    // comma ("Washington,  D.C."), so the head name matches too.
    G.findVendoredCity = function findVendoredCity(S, name) {
      var data = global.WorldMapData;
      if (!data || !Array.isArray(data.cities) || !name) return null;
      var i;
      for (i = 0; i < data.cities.length; i++) {
        if (data.cities[i].n === name) return data.cities[i];
      }
      var want = String(name).toLowerCase();
      for (i = 0; i < data.cities.length; i++) {
        var head = String(data.cities[i].n).split(",")[0].replace(/\s+/g, " ").trim().toLowerCase();
        if (head === want) return data.cities[i];
      }
      return null;
    }


    G.capitalForState = function capitalForState(S, stateName) {
      var name = G.STATE_CAPITALS[stateName] || null;
      return { name: name, city: name ? G.findVendoredCity(S, name) : null };
    }


    G.distanceKm = function distanceKm(S, lon1, lat1, lon2, lat2) {
      var R = 6371;
      var dLat = (lat2 - lat1) * Math.PI / 180;
      var dLon = (lon2 - lon1) * Math.PI / 180;
      var s1 = Math.sin(dLat / 2), s2 = Math.sin(dLon / 2);
      var a = s1 * s1 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * s2 * s2;
      return 2 * R * Math.asin(Math.sqrt(a));
    }


    // The vendored places nearest a point, nearest first, with
    // real computed distances. The data carries no size field —
    // this list is the whole CITY/TOWN lens (see areaResultNode).
    G.nearestPlaces = function nearestPlaces(S, lon, lat, limit) {
      var data = global.WorldMapData;
      if (!data || !Array.isArray(data.cities)) return [];
      var out = [];
      for (var i = 0; i < data.cities.length; i++) {
        var c = data.cities[i];
        out.push({ name: c.n, at: [c.at[0], c.at[1]], km: G.distanceKm(S, lon, lat, c.at[0], c.at[1]) });
      }
      out.sort(function (a, b) { return a.km - b.km; });
      return out.slice(0, limit || 8);
    }


    // A truthful one-line description of a point: the nearest
    // vendored place when close, the state/country from the
    // outlines, and an honest between-places / ocean reading
    // otherwise. Drives the STAR guide line and the selector's
    // area label — computed fresh after every step.
    G.descriptorText = function descriptorText(S, lon, lat) {
      var geo = null;
      try { if (S.globeEngine && typeof S.globeEngine.describeAt === "function") geo = S.globeEngine.describeAt(lon, lat); } catch (e) {}
      var near = G.nearestPlaces(S, lon, lat, 1);
      var n0 = near.length ? near[0] : null;
      var state = geo ? geo.state : null;
      var country = geo ? geo.country : null;
      var region = state && country ? state + ", " + country : (country || null);
      if (n0 && n0.km <= 30) {
        return n0.name + (region ? ", " + region : "");
      }
      if (country) {
        return "open country" + (region ? " in " + region : "") + " — between named places" +
          (n0 ? " (nearest: " + n0.name + ", " + Math.round(n0.km) + " km)" : "");
      }
      return "open ocean at " + G.fmtCoord(S, lat, "N", "S") + ", " + G.fmtCoord(S, lon, "E", "W") +
        (n0 ? " (nearest named place: " + n0.name + ", " + Math.round(n0.km) + " km)" : "");
    }


    G.buildChipRow = function buildChipRow(S) {
      var row = U.el("div", { class: "globe-selector__chips", role: "group", "aria-label": "Area selector" }, []);
      G.AREA_CATEGORIES.forEach(function (cat) {
        var b = U.el("button", { class: "globe-chip", type: "button", "aria-pressed": "false" }, cat);
        b.setAttribute("data-area-cat", cat);
        b.addEventListener("click", function () { G.selectAreaCategory(S, cat); });
        row.appendChild(b);
      });
      S.chipRows.push(row);
      return row;
    }


    // The point the selector describes: the view centre while
    // exploring, the location context otherwise.
    G.selectorAnchor = function selectorAnchor(S) {
      if (S.walk.active && S.globeEngine) {
        try { var v = S.globeEngine.getView(); return { lon: v.lon, lat: v.lat }; } catch (e) {}
      }
      var c = S.liveState.context;
      if (!c) return null;
      if (c.city) return { lon: c.city.at[0], lat: c.city.at[1] };
      return { lon: c.lon, lat: c.lat };
    }


    G.mediaRowFor = function mediaRowFor(S, cat) {
      return U.el("div", { class: "globe-live-media-row" }, [
        U.el("span", { class: "globe-live-media-row__name" }, G.AREA_MEDIA_MAP[cat]),
        U.el("span", { class: G.badgeClassForState("NOT_CONNECTED") }, "NOT_CONNECTED"),
        U.el("span", { class: "api-meta" }, "no provider connected yet")
      ]);
    }


    // One result node per category, built fresh from real state
    // every time it renders (both hosts get their own node).
    G.areaResultNode = function areaResultNode(S, cat) {
      var anchor = G.selectorAnchor(S);
      if (!anchor) {
        return U.el("div", { class: "api-meta" }, "Choose an area on the map first.");
      }
      if (cat === "CITY" || cat === "TOWN") {
        // Local lens over the vendored places. The data has no
        // population/size field, so CITY and TOWN cannot be
        // honestly split — both show this same list and say so.
        var card = U.el("div", { class: "globe-live-card" }, []);
        card.appendChild(U.el("div", { class: "globe-live-card__head" }, [
          U.el("span", { class: "globe-live-card__title" }, "Places near here")
        ]));
        card.appendChild(U.el("div", { class: "api-meta" },
          "Nearest places in the local map data — distances computed from the real coordinates."));
        var list = U.el("ul", { class: "price-offer-list" });
        G.nearestPlaces(S, anchor.lon, anchor.lat, 8).forEach(function (p) {
          var suffix = "";
          try {
            if (S.globeEngine && typeof S.globeEngine.describeAt === "function") {
              var g = S.globeEngine.describeAt(p.at[0], p.at[1]);
              var reg = g.state && g.country ? g.state + ", " + g.country : g.country;
              if (reg) suffix = " · " + reg;
            }
          } catch (e) {}
          list.appendChild(U.el("li", {}, p.name + " — " + Math.round(p.km) + " km" + suffix));
        });
        card.appendChild(list);
        card.appendChild(U.el("div", { class: "api-meta" },
          "The local places data does not rank places by size, so CITY and TOWN show this same nearest-places list — no size distinction is invented."));
        return card;
      }
      if (cat === "TRAFFIC" || cat === "BUSINESS") {
        return G.resultCard(S, cat.charAt(0) + cat.slice(1).toLowerCase() + " — this area", "NOT_CONNECTED", [
          "No " + cat.toLowerCase() + " provider is connected yet — no results exist for this area and none are invented, and result counts are never hard-coded."
        ], null);
      }
      if (cat === "SKY") {
        // The labelled sky seat (architecture §7.5): no sky or
        // airspace source is connected, so the seat shows its
        // state and nothing above the atmosphere is drawn,
        // tinted or implied.
        return G.resultCard(S, "Sky — this area", "NOT_CONNECTED", [
          "Sky / airspace sources — NOT_CONNECTED; no provider connected yet.",
          "Satellite and airspace sources are source-catalog candidates, not connected feeds — a satellite observation carries an acquisition time and is never a live feed."
        ], null);
      }
      if (G.AREA_MEDIA_MAP[cat]) {
        var wrap = U.el("div", {}, []);
        wrap.appendChild(U.el("div", { class: "api-meta" },
          "Same honest state as the Media selector — for this area too:"));
        wrap.appendChild(G.mediaRowFor(S, cat));
        return wrap;
      }
      return U.el("div", { class: "api-meta" }, "");
    }


    G.renderAreaResults = function renderAreaResults(S) {
      if (!S.activeAreaCat) return;
      S.selectorResult.innerHTML = "";
      S.selectorResult.appendChild(G.areaResultNode(S, S.activeAreaCat));
      S.exploreResult.innerHTML = "";
      S.exploreResult.appendChild(G.areaResultNode(S, S.activeAreaCat));
    }


    G.selectAreaCategory = function selectAreaCategory(S, cat) {
      S.activeAreaCat = cat;
      S.chipRows.forEach(function (row) {
        row.querySelectorAll(".globe-chip").forEach(function (b) {
          var on = b.getAttribute("data-area-cat") === cat;
          if (on) b.classList.add("globe-chip--active"); else b.classList.remove("globe-chip--active");
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
      });
      G.renderAreaResults(S);
    }


    // Exiting Explore clears the selection entering it set
    // (enterExplore selects CITY): no chip stays lit and no
    // result card lingers under an unselected selector.
    G.clearAreaCategory = function clearAreaCategory(S) {
      S.activeAreaCat = null;
      S.chipRows.forEach(function (row) {
        row.querySelectorAll(".globe-chip").forEach(function (b) {
          b.classList.remove("globe-chip--active");
          b.setAttribute("aria-pressed", "false");
        });
      });
      S.selectorResult.innerHTML = "";
      S.exploreResult.innerHTML = "";
    }


    G.refreshSelectorArea = function refreshSelectorArea(S) {
      var a = G.selectorAnchor(S);
      S.selectorArea.textContent = a ? "Area: " + G.descriptorText(S, a.lon, a.lat) : "";
    }


    // The selector presents when a context exists AND the view
    // is at COUNTRY tier or deeper — or whenever Explore is
    // open (the owner's "selectors pop up" while exploring).
    G.updateSelectorVisibility = function updateSelectorVisibility(S) {
      var show = !!S.liveState.context &&
        (S.walk.active || S.currentTier === "COUNTRY" || S.currentTier === "LOCAL");
      if (show) S.selectorSection.classList.remove("globe-selector--hidden");
      else S.selectorSection.classList.add("globe-selector--hidden");
      if (show) G.refreshSelectorArea(S);
    }

  G.buildPlaces = function buildPlaces(S) {

    // ---- Area Selector ---------------------------------------------
    S.currentTier = "WORLD";
    S.activeAreaCat = null;
    S.chipRows = [];
    S.selectorArea = U.el("div", { class: "api-meta globe-selector__area" }, "");
    S.selectorResult = U.el("div", { class: "globe-selector__result" }, []);
    S.exploreResult = U.el("div", { class: "globe-explore__result" }, []);

    S.selectorSection = U.el("div", { class: "globe-selector globe-selector--hidden" }, [
      U.el("h4", { class: "globe-live-media__heading" }, "Area selector"),
      S.selectorArea,
      G.buildChipRow(S),
      S.selectorResult
    ]);  };
})(window);
