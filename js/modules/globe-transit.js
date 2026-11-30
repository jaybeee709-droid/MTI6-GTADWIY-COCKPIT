/* MTI6-GTADWIY-COCKPIT — World Globe screen: Transitland stops + departures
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
 // the stop whose departures are shown

    G.transitDistance = function transitDistance(S, m) {
      if (m === null || m === undefined || !isFinite(m)) return null;
      if (m < 1000) return Math.round(m) + " m";
      return (m / 1000).toFixed(1) + " km";
    }

    G.transitDayStr = function transitDayStr(S, isoStr, offsetDays) {
      try {
        var d = new Date(isoStr);
        d.setDate(d.getDate() + offsetDays);
        return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      } catch (e) { return null; }
    }

    // Map §12 quota line (the wording the map proposes): this
    // device's count only — the Interline dashboard is
    // authoritative for remaining quota.
    G.transitQuotaLine = function transitQuotaLine(S, q) {
      if (!q) return "";
      return "Transitland Explorer — " + q.used + " calls this device this month · Interline dashboard is authoritative.";
    }

    G.transitStateLine = function transitStateLine(S, res) {
      var parts = [];
      if (res && res.transitState) parts.push("Provider state: " + res.transitState);
      if (res && res.quota) parts.push(G.transitQuotaLine(S, res.quota));
      return parts.join(" · ");
    }


    G.renderTransitStops = function renderTransitStops(S, res) {
      S.transitStopsList.innerHTML = "";
      S.transitDeps.innerHTML = "";
      S.transitSelection.stopKey = null; S.transitSelection.stopName = null;
      var obs = (res && res.observations) || [];
      S.transitPoints = obs.map(function (o) {
        var rec = (o.details || {}).transitRecord || {};
        var loc = o.location || {};
        return { lat: loc.lat, lon: loc.lon, onestopId: rec.onestopId, name: rec.name,
          label: (rec.name || "Stop") + (rec.onestopId ? " (" + rec.onestopId + ")" : "") };
      }).filter(function (p) { return isFinite(p.lat) && isFinite(p.lon); });
      S.transitLayer.items = obs.map(function (o) {
        var rec = (o.details || {}).transitRecord || {};
        var dist = G.transitDistance(S, rec.distanceM);
        return { id: rec.onestopId || o.observationId, label: (rec.name || "Stop") + (dist ? " — " + dist : ""),
          state: "OBSERVED", source: "Transitland REST API" };
      });
      S.transitLayer.count = S.transitLayer.items.length;
      if (obs.length) {
        S.transitLayer.state = res.freshnessState === "LAST_KNOWN" ? "LAST_KNOWN" : "CURRENT";
        S.transitLayer.note = obs.length + " transit stops near this point · SOURCE: Transitland REST API · " +
          "retrieved " + G.fmtTime(res.observedAt || res.retrievedAt) + " · freshness " + res.freshnessState +
          (res.fromCache ? " (router cache — original provider and times preserved)" : "") +
          ". Markers sit at the stops' real coordinates.";
        S.transitStatus.textContent = obs.length + " transit stops loaded · SOURCE: Transitland REST API · " +
          "retrieved " + G.fmtTime(res.observedAt || res.retrievedAt) + " · " + res.freshnessState +
          (res.fromCache ? " (LAST_KNOWN — the last known reading, not current)" : "") +
          ". " + G.transitStateLine(S, res) + " Tap a stop for its departures.";
        obs.forEach(function (o) {
          var rec = (o.details || {}).transitRecord || {};
          var dist = G.transitDistance(S, rec.distanceM);
          var routes = (rec.routesServing || []).map(function (r) { return r.shortName || r.longName || r.onestopId; })
            .filter(function (x) { return !!x; });
          var row = U.el("button", { class: "globe-place-result", type: "button" }, [
            U.el("span", {}, rec.name || "Stop"),
            U.el("span", { class: "api-meta" }, " " + (rec.onestopId || "") + (dist ? " · " + dist : "") +
              (routes.length ? " · routes: " + routes.join(", ") : ""))
          ]);
          row.addEventListener("click", function () { G.loadDeparturesForStop(S, rec.onestopId, rec.name); });
          S.transitStopsList.appendChild(row);
        });
        G.selectLayer(S, "TRANSIT");
      } else {
        S.transitLayer.state = "NO_DATA";
        S.transitLayer.note = "Transitland answered with no stops for this point (" + G.chainSummary(S, res) + "). No markers are shown rather than invented.";
        S.transitStatus.textContent = "No transit stops: " + (res.note || G.chainSummary(S, res) ||
          "the provider answered with no stops in this radius — the provider's answer, not a claim no transit exists here.") +
          " " + G.transitStateLine(S, res) + " Nothing was plotted.";
        G.refreshLayerUI(S);
      }
    }


    G.loadDeparturesForStop = function loadDeparturesForStop(S, onestopId, stopName) {
      var PR = global.ProviderRouter;
      S.transitDeps.innerHTML = "";
      if (!onestopId) {
        S.transitStatus.textContent = "That stop has no Onestop ID, so its departures cannot be asked for — nothing was invented.";
        return;
      }
      if (!PR || !PR.WorldData || typeof PR.WorldData.transitDepartures !== "function") {
        S.transitStatus.textContent = "Transit is NOT_CONNECTED — the Capability Router did not load (NOT_LOADED), so no provider was asked.";
        return;
      }
      S.transitSelection.stopKey = onestopId; S.transitSelection.stopName = stopName || null;
      S.transitStatus.textContent = "Asking Transitland for departures from " + (stopName || onestopId) + " (today + tomorrow)…";
      // SEQUENTIAL, not parallel: the two calls share the
      // router's departures cache key (stopKey only — relative
      // date is not part of it), and the router dedupes concurrent
      // calls on that key, so a parallel TOMORROW call would
      // silently return TODAY's result. Awaiting TODAY first lets
      // the in-flight entry clear before TOMORROW is asked. The
      // router's cache key is a known follow-up (a later router
      // package can key it by stopKey + relativeDate); the
      // render below already groups by each record's own service
      // date and dedupes, so the display stays honest either way.
      PR.WorldData.transitDepartures(onestopId, { relativeDate: "TODAY", limit: 20 }).then(function (todayRes) {
        return PR.WorldData.transitDepartures(onestopId, { relativeDate: "TOMORROW", limit: 20 }).then(function (tomorrowRes) {
          return [{ day: "TODAY", res: todayRes }, { day: "TOMORROW", res: tomorrowRes }];
        }, function () { return [{ day: "TODAY", res: todayRes }, { day: "TOMORROW", res: null }]; });
      }, function () {
        return PR.WorldData.transitDepartures(onestopId, { relativeDate: "TOMORROW", limit: 20 }).then(function (tomorrowRes) {
          return [{ day: "TODAY", res: null }, { day: "TOMORROW", res: tomorrowRes }];
        }, function () { return [{ day: "TODAY", res: null }, { day: "TOMORROW", res: null }]; });
      }).then(function (days) {
        G.renderTransitDepartures(S, onestopId, stopName, days);
      });
    }


    G.renderTransitDepartures = function renderTransitDepartures(S, stopKey, stopName, days) {
      S.transitDeps.innerHTML = "";
      // Group by the record's OWN service date, never by which
      // call returned it: the two relative-date calls share one
      // router cache entry, so a LAST_KNOWN fallback can return
      // one day's departures for the other day's call. A cached
      // tomorrow must never be shown under "Today". A record
      // whose service date is neither day is left out and counted
      // — never relabelled.
      var todayStr = null, tomorrowStr = null;
      days.forEach(function (d) {
        if (d.res && d.res.retrievedAt) {
          if (d.day === "TODAY" && !todayStr) todayStr = G.transitDayStr(S, d.res.retrievedAt, 0);
          if (d.day === "TOMORROW" && !tomorrowStr) tomorrowStr = G.transitDayStr(S, d.res.retrievedAt, 1);
        }
      });
      var groups = { TODAY: [], TOMORROW: [] };
      var freshByDay = { TODAY: null, TOMORROW: null };
      var stateByDay = { TODAY: null, TOMORROW: null };
      var unmatched = 0;
      var seen = {}; // dedupe: the two calls share one router cache
      // entry, so a LAST_KNOWN fallback can return the same
      // departures twice — one record, one row, never a duplicate.
      days.forEach(function (d) {
        var res = d.res;
        if (!res) { stateByDay[d.day] = "PROVIDER_ERROR"; return; }
        freshByDay[d.day] = { state: res.freshnessState, at: res.observedAt || res.retrievedAt, fromCache: !!res.fromCache };
        stateByDay[d.day] = res.transitState || ((res.observations && res.observations.length) ? "PRIMARY_AVAILABLE" : "NO_DATA");
        (res.observations || []).forEach(function (o) {
          var rec = (o.details || {}).transitRecord || null;
          if (!rec) return;
          var key = (rec.routeOnestopId || "") + "|" + (rec.displayTime || "") + "|" + (rec.headsign || "") + "|" + (rec.serviceDate || "");
          if (seen[key]) return;
          seen[key] = true;
          if (rec.serviceDate && todayStr && rec.serviceDate === todayStr) { groups.TODAY.push(rec); return; }
          if (rec.serviceDate && tomorrowStr && rec.serviceDate === tomorrowStr) { groups.TOMORROW.push(rec); return; }
          if (rec.serviceDate) { unmatched++; return; }
          groups[d.day].push(rec); // no service date recorded — the call it came from is the only signal
        });
      });
      S.transitDeps.appendChild(U.el("div", { class: "api-meta" },
        "Departures from " + (stopName || stopKey) + " (" + stopKey + ") — today + tomorrow · SOURCE: Transitland REST API"));
      ["TODAY", "TOMORROW"].forEach(function (day) {
        var label = day === "TODAY" ? "Today" : "Tomorrow";
        var dateStr = day === "TODAY" ? todayStr : tomorrowStr;
        var recs = groups[day];
        var fresh = freshByDay[day];
        S.transitDeps.appendChild(U.el("div", { class: "globe-live-context__title" }, label + (dateStr ? " — " + dateStr : "")));
        var meta = [];
        if (fresh) {
          meta.push(fresh.state === "LAST_KNOWN"
            ? "LAST_KNOWN — retrieved " + G.fmtTime(fresh.at) + " (the last known reading, not current)"
            : "CURRENT — retrieved " + G.fmtTime(fresh.at));
        }
        if (stateByDay[day]) meta.push("Provider state: " + stateByDay[day]);
        if (meta.length) S.transitDeps.appendChild(U.el("div", { class: "api-meta" }, meta.join(" · ")));
        if (!recs.length) {
          S.transitDeps.appendChild(U.el("div", { class: "api-meta" },
            stateByDay[day] === "PROVIDER_ERROR"
              ? "Departures for " + label.toLowerCase() + " could not be loaded — the provider did not answer. Nothing was listed rather than invented."
              : "No departures for " + label.toLowerCase() + " in the returned data — the provider's answer, not a claim no service exists."));
          return;
        }
        var realtime = recs.filter(function (r) { return r.timeKind === "REALTIME"; }).length;
        if (realtime === 0) {
          S.transitDeps.appendChild(U.el("div", { class: "api-meta" }, "Schedule only — no live data for this feed."));
        }
        recs.forEach(function (rec) {
          var routeLabel = rec.routeShortName || rec.routeLongName || rec.routeOnestopId || "Route";
          S.transitDeps.appendChild(U.el("div", { class: "globe-geo-event" }, [
            U.el("span", {}, routeLabel + " → " + (rec.headsign || "—")),
            U.el("span", { class: G.badgeClassForState(rec.timeKind === "REALTIME" ? "CURRENT" : "SCHEDULED") }, rec.timeKind),
            U.el("span", { class: "api-meta" }, " " + (rec.displayTime || "") +
              (rec.agencyName ? " · " + rec.agencyName : ""))
          ]));
        });
      });
      if (unmatched > 0) {
        S.transitDeps.appendChild(U.el("div", { class: "api-meta" },
          unmatched + " departure(s) from an earlier cached day were not shown — their service date is neither today nor tomorrow."));
      }
      S.transitDeps.appendChild(U.el("div", { class: "globe-live-source" },
        "SOURCE: Transitland REST API · Transitland + per-agency data (see the trip's feed)"));
      S.transitStatus.textContent = "Departures from " + (stopName || stopKey) + " loaded (today + tomorrow) · SOURCE: Transitland REST API. " +
        G.transitStateLine(S, days[0].res || days[1].res);
    }

  G.buildTransit = function buildTransit(S) {

    // Transit (v118, owner ruling D4): stops + departures from
    // Transitland through the Capability Router — the Globe's
    // first proxy-routed provider. Tap-to-load only: nothing is
    // asked until "Load transit near here" is tapped, and no
    // background polling or retry loop ever asks again. The load
    // uses the current location context (the owner's own tap on
    // the map). Stops render as DOM markers at their real
    // coordinates on the TRANSIT layer; tapping a stop (marker
    // or list row) loads its departures for TODAY + TOMORROW
    // (D4(d)). Every departure is labelled REALTIME or SCHEDULED
    // from the router's normalized records — a scheduled time is
    // never presented as a live prediction. Cached data is
    // labelled LAST_KNOWN with its retrieval time, never
    // CURRENT. No fares, no agency_fare_url, no journey
    // planning, no SEARCH THIS AREA card — all out of v1 scope
    // (D2/D4/D6). The Globe consumes ONLY the
    // WorldData.transit* capability — never Transitland, the
    // proxy, or MTI6API directly.
    S.transitBtn = U.el("button", { class: "btn", type: "button" }, "Load transit near here");
    S.transitStatus = U.el("div", { class: "api-meta" },
      "Transit: stops + departures from Transitland through the Capability Router. Loads only on tap — no background polling. Tap the map first to set a location context.");
    S.transitStopsList = U.el("div", { class: "globe-geo-events" }, []);
    S.transitDeps = U.el("div", { class: "globe-geo-events" }, []);
    S.transitSelection = { stopKey: null, stopName: null };

    S.transitBtn.addEventListener("click", function () {
      var PR = global.ProviderRouter;
      var c = S.liveState.context;
      if (!c || !isFinite(c.lat) || !isFinite(c.lon)) {
        S.transitStatus.textContent = "No area selected yet — tap the map to set a location context before loading transit.";
        return;
      }
      if (!PR || !PR.WorldData || typeof PR.WorldData.transitStops !== "function") {
        S.transitStatus.textContent = "Transit is NOT_CONNECTED — the Capability Router did not load (NOT_LOADED), so no provider was asked.";
        return;
      }
      S.transitStatus.textContent = "Asking Transitland for stops near this point…";
      // v1 default radius/limit: a walkable 1 km, at most 20 stops
      // — explicit bounds so one tap cannot spend the budget on an
      // unbounded response. The router re-checks both server-side.
      PR.WorldData.transitStops(c.lat, c.lon, { radius: 1000, limit: 20 }).then(function (res) {
        G.renderTransitStops(S, res);
      }).catch(function () {
        S.transitStatus.textContent = "The transit capability failed unexpectedly — nothing was plotted.";
      });
    });

    S.transitSection = U.el("div", { class: "globe-geo-section globe-transit-section" }, [
      U.el("h4", { class: "globe-live-media-title" }, "Transit"),
      U.el("div", { class: "globe-route-row" }, [S.transitBtn]),
      S.transitStatus,
      S.transitStopsList,
      S.transitDeps
    ]);  };
})(window);
