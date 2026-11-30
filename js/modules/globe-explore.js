/* MTI6-GTADWIY-COCKPIT — World Globe screen: Explore walk with STAR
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


    G.starFaceSrc = function starFaceSrc(S) {
      var exprs = global.STAR_AVATAR_EXPRESSIONS;
      var s = exprs && typeof exprs.smile === "string" && exprs.smile ? exprs.smile : null;
      if (!s) {
        var idle = global.STAR_AVATAR_SRC;
        s = typeof idle === "string" && idle ? idle : null;
      }
      return s;
    }


    G.arrowBtn = function arrowBtn(S, glyph, label, cls, dx, dy) {
      var b = U.el("button", {
        class: "globe-explore__arrow " + cls, type: "button", "aria-label": label
      }, glyph);
      b.addEventListener("click", function () { G.walkStep(S, dx, dy); });
      return b;
    }


    G.updateGuide = function updateGuide(S) {
      if (!S.globeEngine) return;
      var v = null;
      try { v = S.globeEngine.getView(); } catch (e) {}
      if (!v) return;
      S.guideLine.textContent = "Exploring " + G.descriptorText(S, v.lon, v.lat) +
        " — tap the arrows to walk the map." +
        (G.travelState.mode ? " STAR travels by: " + G.travelState.mode + "." : "");
    }

    G.bobStar = function bobStar(S) {
      S.guideFigure.classList.add("globe-explore__figure--walking");
      if (S.bobTimer) clearTimeout(S.bobTimer);
      S.bobTimer = setTimeout(function () {
        S.guideFigure.classList.remove("globe-explore__figure--walking");
      }, 480);
    }


    G.visibleSpanDeg = function visibleSpanDeg(S) {
      var wpx = 800, hpx = 600;
      try {
        if (S.globeCanvas) {
          wpx = S.globeCanvas.clientWidth || wpx;
          hpx = S.globeCanvas.clientHeight || hpx;
        }
      } catch (e) {}
      var a = S.globeEngine.unproject(0, hpx / 2);
      var b = S.globeEngine.unproject(wpx, hpx / 2);
      var c = S.globeEngine.unproject(wpx / 2, 0);
      var d = S.globeEngine.unproject(wpx / 2, hpx);
      var slon = Math.abs(b.lon - a.lon);
      if (slon > 180) slon = 360 - slon;
      return { lon: slon, lat: Math.abs(c.lat - d.lat) };
    }


    // One walk step: a third of the visible span in that
    // direction, applied directly through the engine's view
    // API (no tweening, like every other view change here).
    G.walkStep = function walkStep(S, dx, dy) {
      if (!S.walk.active || !S.globeEngine) return;
      try {
        if (dx === 0 && dy === 0) {
          var v0 = S.globeEngine.getView();
          S.globeEngine.setView({ lon: S.walk.anchor.lon, lat: S.walk.anchor.lat, scale: v0.scale });
        } else {
          var span = G.visibleSpanDeg(S);
          var v = S.globeEngine.getView();
          S.globeEngine.setView({
            lon: v.lon + dx * span.lon / 3,
            lat: v.lat + dy * span.lat / 3
          });
        }
      } catch (e) {}
      G.bobStar(S);
      G.updateGuide(S);
      G.refreshSelectorArea(S);
      G.renderAreaResults(S);
      G.syncViewUI(S);
    }


    G.exploreKeys = function exploreKeys(S, e) {
      if (!S.walk.active) return;
      var t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" ||
          t.tagName === "SELECT" || t.isContentEditable)) return;
      var dx = 0, dy = 0;
      if (e.key === "ArrowUp") dy = 1;
      else if (e.key === "ArrowDown") dy = -1;
      else if (e.key === "ArrowLeft") dx = -1;
      else if (e.key === "ArrowRight") dx = 1;
      else return;
      if (e.preventDefault) e.preventDefault();
      G.walkStep(S, dx, dy);
    }


    G.enterExplore = function enterExplore(S) {
      var c = S.liveState.context;
      if (!c || !S.globeEngine) {
        S.liveNote.textContent = "Tap or click the map to choose an area first — then Explore walks that place with STAR.";
        return;
      }
      S.walk.anchor = c.city
        ? { lon: c.city.at[0], lat: c.city.at[1] }
        : { lon: c.lon, lat: c.lat };
      S.walk.active = true;
      try { S.globeEngine.setView({ lon: S.walk.anchor.lon, lat: S.walk.anchor.lat, scale: G.EXPLORE_SCALE }); } catch (e) {}
      S.exploreOverlay.classList.remove("globe-explore--hidden");
      try { document.addEventListener("keydown", S.exploreKeysHandler); } catch (e) {}
      G.updateGuide(S);
      G.updateSelectorVisibility(S);
      // The selector pops up with Explore, opened on the
      // places lens so the area immediately shows real content.
      G.selectAreaCategory(S, "CITY");
      G.syncViewUI(S);
      S.liveNote.textContent = "Exploring with STAR: tap the arrows (or use the arrow keys) to walk the map. The guide line and the selector always name the real place under the view.";
    }


    G.exitExplore = function exitExplore(S) {
      S.walk.active = false;
      S.exploreOverlay.classList.add("globe-explore--hidden");
      try { document.removeEventListener("keydown", S.exploreKeysHandler); } catch (e) {}
      G.clearAreaCategory(S);
      G.updateSelectorVisibility(S);
    }


    // Zoom to the state capital: centre the view on the
    // capital's real vendored position at LOCAL tier, then let
    // the engine's own pick name the new context.
    G.zoomToCapital = function zoomToCapital(S, stateName) {
      var cap = G.capitalForState(S, stateName);
      if (!cap || !cap.city || !S.globeEngine) return;
      var lon = cap.city.at[0], lat = cap.city.at[1];
      try {
        S.globeEngine.setView({ lon: lon, lat: lat, scale: G.EXPLORE_SCALE });
        var px = S.globeEngine.project(lon, lat);
        var pick = S.globeEngine.pickAt(px.x, px.y);
        if (pick) G.setContextFromPick(S, pick);
      } catch (e) {}
      G.syncViewUI(S);
    }

  G.buildExplore = function buildExplore(S) {

    // ---- Explore: walk the place with STAR --------------------------
    S.walk = { active: false, anchor: null };
    S.exploreAreaBtn = U.el("button", { class: "btn btn-primary", type: "button" }, "Explore this area");
    S.exploreAreaBtn.disabled = true;
    S.exploreAreaBtn.addEventListener("click", function () { G.enterExplore(S); });

    S.guideLine = U.el("div", { class: "globe-explore__speech" }, "");
    S.guideFigure = U.el("div", { class: "globe-explore__figure" }, []);
    S.faceSrc = G.starFaceSrc(S);
    if (S.faceSrc) {
      S.guideFigure.appendChild(U.el("img", {
        class: "globe-explore__img", src: S.faceSrc, alt: "STAR, your guide"
      }, []));
    } else {
      S.guideFigure.appendChild(U.el("span", { class: "globe-explore__glyph", "aria-hidden": "true" }, "✨"));
    }
    S.exitExploreBtn = U.el("button", { class: "btn", type: "button" }, "Exit explore");
    S.exitExploreBtn.addEventListener("click", function () { G.exitExplore(S); });
    S.exploreBar = U.el("div", { class: "globe-explore__bar" }, [
      S.guideFigure,
      U.el("div", { class: "globe-explore__guide" }, [
        U.el("div", { class: "globe-explore__name" }, "STAR — your guide"),
        S.guideLine
      ]),
      S.exitExploreBtn
    ]);
    S.explorePad = U.el("div", { class: "globe-explore__pad", role: "group", "aria-label": "Walk the map" }, [
      G.arrowBtn(S, "▲", "Walk north", "globe-explore__arrow--up", 0, 1),
      G.arrowBtn(S, "◀", "Walk west", "globe-explore__arrow--left", -1, 0),
      G.arrowBtn(S, "◎", "Back to the explored place", "globe-explore__arrow--centre", 0, 0),
      G.arrowBtn(S, "▶", "Walk east", "globe-explore__arrow--right", 1, 0),
      G.arrowBtn(S, "▼", "Walk south", "globe-explore__arrow--down", 0, -1)
    ]);
    S.exploreChipsHost = U.el("div", { class: "globe-explore__chips" }, [G.buildChipRow(S)]);
    // Bar + selector chips + selector result stack in one top
    // container, so they can never overlap each other at any
    // width; the arrow pad rides the right-centre, clear of
    // the STAR launcher and the Presence card.
    S.exploreTop = U.el("div", { class: "globe-explore__top" }, [
      S.exploreBar, S.exploreChipsHost, S.exploreResult
    ]);
    S.exploreOverlay = U.el("div", {
      class: "globe-explore globe-explore--hidden", "aria-label": "Explore this area with STAR"
    }, [S.exploreTop, S.explorePad]);

    S.bobTimer = null;  };
})(window);
