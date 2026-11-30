/* MTI6-GTADWIY-COCKPIT — Capability Router: world-data providers (weather, alerts, geocode, quakes, events)
 * Part of the js/provider-router.js split. Classic script, no
 * import/export: loaded before js/provider-router.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6ProviderRouter
 * namespace (G); the barrel assembles the public surface.
 * Move-only split — no behavior change. See js/provider-router.js for
 * the file header.
 */
(function (global) {
  "use strict";
  var G = global.__MTI6ProviderRouter = global.__MTI6ProviderRouter || {};


  // ------------------------------------------------------------------
  // Adapters. Provider URLs live HERE and nowhere else.
  // ------------------------------------------------------------------
  G.nwsServiceArea = function nwsServiceArea(lat, lon) {
    // Approximate NWS service boxes (CONUS, Alaska, Hawaii, Puerto
    // Rico, Guam, USVI, American Samoa). A point outside every box
    // is UNSUPPORTED — a chain advance, never an error,
    // and no network call is spent on it. Edge cases the boxes get
    // wrong are settled by NWS itself: a 404 from /points is also
    // classified UNSUPPORTED.
    var boxes = [
      [24.0, 50.0, -125.0, -66.0], [51.0, 72.0, -180.0, -129.0],
      [18.0, 23.0, -161.0, -154.0], [17.8, 18.6, -67.3, -65.5],
      [13.2, 13.7, 144.6, 145.0], [17.6, 18.5, -65.1, -64.5],
      [-14.6, -14.1, -171.0, -169.4]
    ];
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      if (lat >= b[0] && lat <= b[1] && lon >= b[2] && lon <= b[3]) return true;
    }
    return false;
  };

  G.nwsWeather = function nwsWeather(lat, lon) {
    return function (retrievedAtMs) {
      var pointsUrl = "https://api.weather.gov/points/" + lat.toFixed(4) + "," + lon.toFixed(4);
      return G.callProvider("nws", pointsUrl).then(function (points) {
        var props = points && points.properties;
        if (!props || !props.forecast) {
          throw G.failObj("INVALID_RESPONSE", 200, "NWS /points returned no forecast reference for this point");
        }
        return G.callProvider("nws", props.forecast).then(function (fc) {
          var fp = fc && fc.properties;
          var periods = fp && fp.periods;
          if (!Array.isArray(periods) || !periods.length) {
            throw G.failObj("INVALID_RESPONSE", 200, "NWS forecast returned no periods");
          }
          var p = periods[0];
          var rel = props.relativeLocation && props.relativeLocation.properties;
          var observedAt = fp.updated || fp.generatedAt || p.startTime || G.iso(retrievedAtMs);
          var obs = G.observation("weather", lat.toFixed(2) + "," + lon.toFixed(2), {
            value: G.isNum(p.temperature) ? p.temperature : null,
            unit: p.temperatureUnit ? "°" + p.temperatureUnit : null,
            providerName: "National Weather Service",
            originalSource: "National Weather Service",
            observedAt: observedAt,
            retrievedAtMs: retrievedAtMs,
            location: { lat: lat, lon: lon },
            rawReference: props.forecast,
            details: {
              periodName: p.name || null,
              windSpeed: p.windSpeed || null,
              windDirection: p.windDirection || null,
              shortForecast: p.shortForecast || null,
              detailedForecast: p.detailedForecast || null,
              placeName: rel ? ((rel.city || "") + (rel.state ? ", " + rel.state : "")) : null
            }
          });
          return {
            observations: [obs], observedAt: observedAt,
            originalSource: "National Weather Service",
            note: "Forecast period reading from the official US source (NWS) — a snapshot with its source time, not a live feed."
          };
        });
      }, function (err) {
        if (err && err.status === 404) {
          throw G.failObj("UNSUPPORTED", 404, "NWS does not serve this point (outside its US service area)");
        }
        throw err;
      });
    };
  };

  G.openMeteoWeather = function openMeteoWeather(lat, lon) {
    return function (retrievedAtMs) {
      var url = "https://api.open-meteo.com/v1/forecast?latitude=" + encodeURIComponent(lat) +
        "&longitude=" + encodeURIComponent(lon) + "&current_weather=true";
      return G.callProvider("open-meteo", url).then(function (data) {
        var w = data && data.current_weather;
        if (!w || !G.isNum(w.temperature)) {
          throw G.failObj("INVALID_RESPONSE", 200, "Open-Meteo returned no current-conditions reading");
        }
        var obs = G.observation("weather", lat.toFixed(2) + "," + lon.toFixed(2), {
          value: w.temperature,
          unit: "°C",
          providerName: "Open-Meteo",
          originalSource: "Open-Meteo",
          observedAt: w.time || G.iso(retrievedAtMs),
          retrievedAtMs: retrievedAtMs,
          location: { lat: lat, lon: lon },
          rawReference: url,
          details: {
            windSpeedKmh: G.isNum(w.windspeed) ? w.windspeed : null,
            windDirectionDeg: G.isNum(w.winddirection) ? w.winddirection : null,
            weatherCode: (w.weathercode === undefined ? null : w.weathercode)
          }
        });
        return {
          observations: [obs], observedAt: obs.observedAt,
          originalSource: "Open-Meteo",
          note: "Current-conditions snapshot from Open-Meteo — a snapshot with its observation time, not a live feed."
        };
      });
    };
  };

  G.nwsAlerts = function nwsAlerts(lat, lon) {
    return function (retrievedAtMs) {
      var url = "https://api.weather.gov/alerts/active?point=" +
        encodeURIComponent(lat.toFixed(4)) + "," + encodeURIComponent(lon.toFixed(4));
      return G.callProvider("nws", url).then(function (data) {
        if (!data || !Array.isArray(data.features)) {
          throw G.failObj("INVALID_RESPONSE", 200, "NWS alerts returned no feature list");
        }
        var observations = data.features.map(function (f) {
          var p = (f && f.properties) || {};
          return G.observation("alerts", lat.toFixed(2) + "," + lon.toFixed(2), {
            value: p.event || "Weather alert",
            unit: null,
            providerName: "National Weather Service",
            originalSource: "National Weather Service",
            observedAt: p.effective || p.onset || G.iso(retrievedAtMs),
            retrievedAtMs: retrievedAtMs,
            location: { lat: lat, lon: lon },
            rawReference: f.id || p.id || url,
            details: {
              severity: p.severity || null,
              headline: p.headline || null,
              description: p.description || null,
              expires: p.expires || p.ends || null,
              areaDesc: p.areaDesc || null,
              senderName: p.senderName || null
            }
          });
        });
        return {
          observations: observations,
          observedAt: data.updated || G.iso(retrievedAtMs),
          originalSource: "National Weather Service",
          note: observations.length
            ? "Active NWS alerts for this point, as published by the National Weather Service."
            : "NWS answered for this point: there are no active alerts. That statement is NWS's, for this point and moment — not a general claim of safety."
        };
      }, function (err) {
        if (err && err.status === 404) {
          throw G.failObj("UNSUPPORTED", 404, "NWS does not serve this point (outside its US service area)");
        }
        throw err;
      });
    };
  };

  G.openMeteoGeocode = function openMeteoGeocode(query) {
    return function (retrievedAtMs) {
      var url = "https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(query) +
        "&count=10&language=en&format=json";
      return G.callProvider("open-meteo-geocoding", url).then(function (data) {
        if (!data || (data.results !== undefined && !Array.isArray(data.results))) {
          throw G.failObj("INVALID_RESPONSE", 200, "Open-Meteo Geocoding returned an unreadable result set");
        }
        var results = data.results || [];
        var observations = results.map(function (r) {
          return G.observation("geocode", query, {
            value: r.name || null,
            unit: null,
            providerName: "Open-Meteo Geocoding",
            originalSource: "Open-Meteo Geocoding",
            observedAt: G.iso(retrievedAtMs),
            retrievedAtMs: retrievedAtMs,
            location: { lat: r.latitude, lon: r.longitude },
            rawReference: url,
            details: {
              country: r.country || null,
              admin1: r.admin1 || null,
              admin2: r.admin2 || null,
              population: (r.population === undefined ? null : r.population),
              timezone: r.timezone || null,
              featureCode: r.feature_code || null,
              elevation: (r.elevation === undefined ? null : r.elevation)
            }
          });
        });
        return {
          observations: observations,
          observedAt: G.iso(retrievedAtMs),
          originalSource: "Open-Meteo Geocoding",
          note: observations.length
            ? "Place matches from Open-Meteo Geocoding — reference data, labelled with its source."
            : "Open-Meteo Geocoding answered: no place matches that name. That is the provider's answer, not a claim the place does not exist."
        };
      });
    };
  };

  G.USGS_FEED_ID = "4.5_day";
  G.usgsEarthquakes = function usgsEarthquakes() {
    return function (retrievedAtMs) {
      // §9: USGS directs automated real-time display to its
      // pre-generated GeoJSON summary feeds. 4.5_day = every
      // M4.5+ earthquake worldwide in the past day — the
      // significant-events view, bounded and feed-labelled.
      var url = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/" + G.USGS_FEED_ID + ".geojson";
      return G.callProvider("usgs-earthquakes", url).then(function (data) {
        if (!data || !Array.isArray(data.features)) {
          throw G.failObj("INVALID_RESPONSE", 200, "USGS feed returned no feature list");
        }
        var generated = data.metadata && data.metadata.generated
          ? new Date(data.metadata.generated).toISOString() : G.iso(retrievedAtMs);
        var observations = data.features.slice(0, 500).map(function (f) {
          var p = (f && f.properties) || {};
          var coords = (f && f.geometry && f.geometry.coordinates) || [];
          return G.observation("earthquakes", f.id || (p.place || "usgs-event"), {
            value: G.isNum(p.mag) ? p.mag : null,
            unit: "M",
            providerName: "USGS Earthquake Catalog",
            originalSource: "USGS Earthquake Catalog",
            observedAt: G.isNum(p.time) ? new Date(p.time).toISOString() : generated,
            retrievedAtMs: retrievedAtMs,
            freshnessState: "CURRENT",
            location: { lat: coords[1], lon: coords[0] },
            rawReference: p.url || f.id || url,
            details: {
              place: p.place || null,
              depthKm: G.isNum(coords[2]) ? coords[2] : null,
              tsunami: p.tsunami === 1,
              alertLevel: p.alert || null,
              title: p.title || null,
              url: p.url || null
            }
          });
        });
        return {
          observations: observations,
          observedAt: generated,
          originalSource: "USGS Earthquake Catalog",
          note: "USGS real-time GeoJSON summary feed (" + G.USGS_FEED_ID.replace("_", " ") +
            ") — the feed's own generated time is shown; positions are the events' real coordinates."
        };
      });
    };
  };

  G.eonetEvents = function eonetEvents() {
    return function (retrievedAtMs) {
      var url = "https://eonet.gsfc.nasa.gov/api/v3/events?status=open&days=30&limit=100";
      return G.callProvider("nasa-eonet", url).then(function (data) {
        if (!data || !Array.isArray(data.events)) {
          throw G.failObj("INVALID_RESPONSE", 200, "NASA EONET returned no event list");
        }
        var observations = data.events.map(function (ev) {
          var geoms = Array.isArray(ev.geometry) ? ev.geometry : [];
          var latest = geoms.length ? geoms[geoms.length - 1] : null;
          var loc = null;
          if (latest && latest.type === "Point" && Array.isArray(latest.coordinates)) {
            loc = { lat: latest.coordinates[1], lon: latest.coordinates[0] };
          }
          var sources = (ev.sources || []).map(function (s) { return s.id || s; });
          return G.observation("naturalEvents", ev.id || ev.title, {
            value: ev.title || null,
            unit: null,
            providerName: "NASA EONET",
            originalSource: "NASA EONET",
            observedAt: latest && latest.date ? latest.date : G.iso(retrievedAtMs),
            retrievedAtMs: retrievedAtMs,
            location: loc,
            rawReference: ev.link || ev.id || url,
            details: {
              categories: (ev.categories || []).map(function (c) { return c.title || c.id; }),
              sources: sources,
              sourceUrls: (ev.sources || []).map(function (s) { return s.url || null; }),
              status: "open",
              link: ev.link || null
            }
          });
        });
        return {
          observations: observations,
          observedAt: G.iso(retrievedAtMs),
          originalSource: "NASA EONET",
          note: "Curated natural events from NASA EONET — each event keeps the upstream source EONET records for it. Near-live / observed, never 'live video'."
        };
      });
    };
  };
})(window);
