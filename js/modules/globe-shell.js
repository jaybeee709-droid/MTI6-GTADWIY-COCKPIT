/* MTI6-GTADWIY-COCKPIT — World Globe screen: live panel assembly, rolls, refreshers, wiring, initial paint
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

    G.rollGroup = function rollGroup(S, children) {
      var g = U.el("div", { class: "globe-roll__group" }, []);
      children.forEach(function (c) { if (c) g.appendChild(c); });
      return g;
    }


    // ---- Overlay anchoring: the roll publishes its height ----------
    // Since the top roll WRAPS, its height is a runtime quantity
    // (one line at wide widths, many on a phone), and the two
    // top-anchored overlays — the Explore guide bar and the Alert
    // Mode banner — cannot be calibrated to a constant. The roll
    // therefore PUBLISHES its measured height as --globe-roll-top-h
    // on the visual (the shared positioning context both overlays
    // anchor to), and their CSS consumes it with the original
    // designed clearances. A ResizeObserver refires exactly when
    // wrapping changes the height (viewport resize, badge text,
    // mode note). The Explore chips row and result card stack
    // inside .globe-explore__top, so they ride the same anchor.
    // If the browser has no ResizeObserver the variable is never
    // set and the CSS px fallbacks reproduce the pre-wrap offsets
    // — no regression path. Standing rule: any future
    // top-anchored Globe overlay consumes --globe-roll-top-h,
    // never a new fixed top constant.
    G.publishRollHeight = function publishRollHeight(S) {
      try {
        var h = S.topRoll.offsetHeight;
        // A not-yet-laid-out roll reads 0; skip it so the CSS
        // fallback stands until a real measurement exists.
        if (h > 0) S.visual.style.setProperty("--globe-roll-top-h", h + "px");
      } catch (e) {}
    }


    // ---- Refreshers ---------------------------------------------------
    // Live World Build 1: the zoom controls drive the engine's
    // REAL view transform (centre + scale over the vendored data).
    // The readout names the current tier and scale and keeps the
    // honesty line: this is view zoom on coarse local outlines —
    // not satellite imagery, not street-level detail. The engine's
    // onViewChange callback keeps the readout true for wheel,
    // drag and pinch zooms too.
    G.syncViewUI = function syncViewUI(S) {
      var v = null;
      try { if (S.globeEngine && typeof S.globeEngine.getView === "function") v = S.globeEngine.getView(); } catch (e) {}
      if (!v) {
        S.zoomReadout.textContent = "Map view unavailable — the map engine did not start.";
        S.zoomOutBtn.disabled = true;
        S.zoomInBtn.disabled = true;
        return;
      }
      S.zoomReadout.textContent = "View: " + v.tier + " tier · " +
        (Math.round(v.scale * 10) / 10) + "× — real view zoom on the local map data (not satellite, not street level)";
      S.zoomOutBtn.disabled = v.scale <= v.minScale;
      S.zoomInBtn.disabled = v.scale >= v.maxScale;
      // The Area Selector follows the view tier (COUNTRY or
      // deeper presents it) — tracked here because every view
      // change, however driven, funnels through this readout.
      if (v.tier !== S.currentTier) {
        S.currentTier = v.tier;
        G.updateSelectorVisibility(S);
      }
      // Alert-area glows track the real view transform.
      G.positionAlertGlows(S);
      // Earthquake markers track it too (real coordinates).
      G.positionQuakeMarkers(S);
    }


    G.refreshModeUI = function refreshModeUI(S) {
      // The mode class rides on the stage as well as the visual, so
      // the existing .globe-mode-<mode> .globe-mode-note descendant
      // rules keep matching the note in the controls row.
      S.stage.className = "globe-stage globe-mode-" + S.mode.toLowerCase();
      S.visual.className = "globe-visual globe-mode-" + S.mode.toLowerCase();
      G.applyTruthLabel(S);
      G.refreshModeNote(S);
      S.modeTabs.querySelectorAll(".mti6-tab").forEach(function (x) {
        var active = x.getAttribute("data-mode") === S.mode;
        // add/remove instead of classList.toggle: identical in a real
        // browser, and works in a minimal stub DOM without toggle.
        if (active) x.classList.add("mti6-tab--active"); else x.classList.remove("mti6-tab--active");
        x.setAttribute("aria-pressed", active ? "true" : "false");
      });
      G.refreshHeader(S);
      G.plotGlobe(S);
      G.refreshAlertMode(S);
    }


    // Layer detail for the side panel. Items come only from
    // GlobeIntelligence (real registries); verified-and-active alerts
    // render alarm red via colorFor, everything else electric blue.
    // Empty layers stay honest empty states — nothing is invented.
    G.renderPanelContent = function renderPanelContent(S) {
      S.panelContent.innerHTML = "";
      var GI = global.GlobeIntelligence;
      if (!GI || typeof GI.getLayer !== "function") {
        S.panelContent.appendChild(G.emptyBlock("Intelligence layers did not load",
          "GlobeIntelligence is not available (NOT_LOADED). No layer data is shown — nothing is invented in its place."));
        return;
      }
      var layer = G.getLayerSafe(S, S.selectedLayer);
      // Keep a direct reference to the close button instead of
      // re-querying for it by tag: a minimal stub DOM may implement
      // only class-based lookup, so a tag query can return null.
      var closeBtn = U.el("button", { class: "btn", type: "button", "aria-label": "Close details panel" }, "✕");
      closeBtn.addEventListener("click", function () { G.setPanelOpen(S, false); });
      var headRow = U.el("div", { class: "globe-controls" }, [
        U.el("h3", { style: "margin:0" }, layer ? layer.label : G.layerLabel(S.selectedLayer)),
        closeBtn
      ]);
      S.panelContent.appendChild(headRow);
      if (!layer) {
        S.panelContent.appendChild(G.emptyBlock("Layer not available",
          "Layer " + S.selectedLayer + " is not available (NOT_CONNECTED)."));
        return;
      }
      S.panelContent.appendChild(U.el("div", { class: "api-meta" },
        layer.label + " — " + layer.state + (layer.note ? " · " + layer.note : "")));
      if (layer.enabled === false) {
        S.panelContent.appendChild(G.emptyBlock(layer.label + " layer is disabled",
          "Enable this layer to view its state. Its recorded state is still " + layer.state + "."));
        return;
      }
      if (!layer.items || layer.items.length === 0) {
        if (layer.id === "SECURITY_ALERTS" && layer.state === "NO_ALERTS") {
          S.panelContent.appendChild(G.emptyBlock("No alerts",
            "No items in this layer (NO_ALERTS). What is missing: no alerts are recorded and no live alert feed is connected. " +
            "Is this expected? Yes — AngelSecurity holds no alerts and no feed is wired in. " +
            "What next: check the Security screen, or connect a real alert feed. " +
            "Is it safe? No verified active alert is known, but with no live feed connected this does not prove nothing is wrong elsewhere."));
        } else {
          S.panelContent.appendChild(G.emptyBlock("No items in this layer",
            "No items in this layer (" + layer.state + "). Nothing is invented to fill it." +
            (layer.note ? " " + layer.note : "")));
        }
        return;
      }
      var list = U.el("ul", { class: "price-offer-list" });
      layer.items.forEach(function (it) {
        var alarm = it.alarm === true;
        var color = "#00BFFF";
        try {
          if (GI.colorFor) color = GI.colorFor(it);
        } catch (e) {}
        list.appendChild(U.el("li", { style: "color:" + color + (alarm ? ";font-weight:700" : "") },
          it.label + " — " + it.state + (it.source ? " · " + it.source : "")));
      });
      S.panelContent.appendChild(list);
    }


    G.refreshLayerUI = function refreshLayerUI(S) {
      // Rebuild the layer tabs so each button carries its live state
      // badge (state + item count from getLayer / listLayers).
      S.layerTabs.innerHTML = "";
      var layers = G.listLayersSafe(S);
      var byId = {};
      if (layers) layers.forEach(function (l) { if (l) byId[l.id] = l; });
      byId.EARTHQUAKES = S.quakeLayer; // module-local layer, merged for the chips
      byId.TRANSIT = S.transitLayer; // module-local layer, merged for the chips
      G.LAYER_BUTTONS.forEach(function (l) {
        var layer = byId[l.id] || null;
        var state = layer ? layer.state : "NOT_LOADED";
        var count = layer && layer.items ? layer.items.length : 0;
        var active = l.id === S.selectedLayer;
        var b = U.el("button", {
          class: "mti6-tab" + (active ? " mti6-tab--active" : ""),
          type: "button",
          "aria-pressed": active ? "true" : "false"
        }, [
          U.el("span", {}, l.label + " "),
          U.el("span", { class: G.badgeClassForState(state) }, state + " · " + count)
        ]);
        b.addEventListener("click", function () { G.selectLayer(S, l.id); });
        S.layerTabs.appendChild(b);
      });
      S.toggleDefs.forEach(function (t) {
        var b = S.toggleBtns[t.id];
        if (b) b.setAttribute("aria-pressed", S.selectedLayer === t.id ? "true" : "false");
      });
      G.renderPanelContent(S);
      G.refreshHeader(S);
      G.plotGlobe(S);
      G.refreshAlertMode(S);
      G.refreshQuakeMarkers(S);
      G.refreshTransitMarkers(S);
      // Lens badges and the coverage GLOBAL row read the same
      // layer states — they refresh with the layers, including
      // the async graph swap, so they can never drift apart.
      G.refreshLensUI(S);
      G.renderCoverage(S);
      // Bottom-roll readout line: the same live derivation the
      // SEARCH THIS AREA layers card uses — never hard-coded.
      try { S.readoutLine.textContent = G.layerCountsLine(S); } catch (e) {}
    }


    G.selectMode = function selectMode(S, id) {
      S.mode = id;
      G.setMode(id);
      G.refreshModeUI(S);
    }


    G.selectLayer = function selectLayer(S, id) {
      S.selectedLayer = id;
      G.refreshLayerUI(S);
    }


    G.setPanelOpen = function setPanelOpen(S, open) {
      S.panelOpen = open;
      // add/remove instead of classList.toggle: identical in a real
      // browser, and works in a minimal stub DOM without toggle.
      if (open) S.panel.classList.add("globe-side-panel--open"); else S.panel.classList.remove("globe-side-panel--open");
      S.detailsBtn.setAttribute("aria-pressed", open ? "true" : "false");
      S.detailsBtn.setAttribute("aria-expanded", open ? "true" : "false");
    }


    // Full screen: the browser Fullscreen API on the stage itself.
    // No second window manager is built; if the API is unavailable
    // the button says so honestly instead of pretending.
    G.syncFsBtn = function syncFsBtn(S) {
      var on = false;
      try { on = document.fullscreenElement === S.stage; } catch (e) {}
      S.fsBtn.setAttribute("aria-pressed", on ? "true" : "false");
      S.fsBtn.textContent = on ? "Exit full screen" : "Full screen";
    }

  G.buildLivePanel = function buildLivePanel(S) {

    S.livePanel = U.el("section", { class: "api-panel globe-live-panel", "aria-label": "Live World" }, [
      U.el("h3", {}, "Live World"),
      S.placeSection,
      U.el("div", { class: "globe-live-context" }, [
        U.el("div", { class: "globe-live-context__heading" }, "Location context"),
        S.liveContextBody
      ]),
      S.lensCardBody,
      S.coverageSection,
      S.selectorSection,
      U.el("div", { class: "globe-controls globe-live-actions" }, [S.searchAreaBtn]),
      S.liveResults,
      U.el("h4", { class: "globe-live-media__heading" }, "Media selector"),
      U.el("div", { class: "api-meta" },
        "Media for an area appears here only from connected providers, every item with its source shown. No media provider is connected yet, so every category is honestly NOT_CONNECTED and shows no results — nothing is invented to fill them, and result counts are never hard-coded."),
      S.mediaList,
      S.routesSection,
      S.geoSection,
      S.transitSection,
      U.el("div", { class: "globe-controls globe-live-actions" }, [S.findMoreBtn]),
      S.liveNote
    ]);
    S.root.appendChild(S.livePanel);  };

  G.buildRolls = function buildRolls(S) {

    // ---- Full-Screen World Shell: the two rolls ON the map ---------
    // Assembled here, once every control exists. The elements are
    // the SAME nodes with the SAME handlers wired below — only
    // their parents change (appendChild reparents). The bottom
    // roll joins the visual BEFORE the top roll and the truth
    // label is its first DOM child, so the truth label keeps its
    // long-standing position as the first .api-meta inside the
    // visual; flex `order` (css/style.css), not DOM order, lays
    // the roll out visually: actions line, note, truth line last.
    S.readoutLine = U.el("div", { class: "globe-roll__layers", role: "status" }, "");
    S.topRoll = U.el("div", { class: "globe-roll globe-roll--top", "aria-label": "Globe controls" }, []);
    S.bottomRoll = U.el("div", { class: "globe-roll globe-roll--bottom", "aria-label": "Live World area actions and readouts" }, []);
    S.bottomRoll.appendChild(S.truthLabel);
    S.bottomRoll.appendChild(U.el("div", { class: "globe-roll__main" }, [S.readoutLine, S.routeLine, S.searchAreaBtn, S.findMoreBtn, S.exploreAreaBtn]));
    S.bottomRoll.appendChild(S.liveNote);
    S.visual.appendChild(S.bottomRoll);
    // Explore overlay rides ON the map, above the canvas and
    // below the rolls (CSS z-order): the guide bar under the
    // top roll, the arrow pad at the right-centre — clear of
    // the STAR launcher (bottom-right) and the Presence card
    // (bottom-left), both of which live at app level.
    S.visual.appendChild(S.exploreOverlay);
    S.topRoll.appendChild(G.rollGroup(S, [S.layerControls.querySelector(".globe-controls__heading"), S.layerTabs]));
    S.topRoll.appendChild(G.rollGroup(S, [S.exploreBtn, S.meBtn]));
    S.topRoll.appendChild(G.rollGroup(S, [S.zoomOutBtn, S.zoomReadout, S.zoomInBtn, S.resetBtn]));
    S.topRoll.appendChild(G.rollGroup(S, [S.modeTabs]));
    S.topRoll.appendChild(G.rollGroup(S, [S.lensHeading, S.lensTabs]));
    S.topRoll.appendChild(G.rollGroup(S, [S.toggleBtns.SECURITY_ALERTS, S.toggleBtns.OPPORTUNITIES, S.toggleBtns.BOT_ACTIVITY]));
    S.topRoll.appendChild(G.rollGroup(S, [S.detailsBtn, S.fsBtn]));
    S.topRoll.appendChild(G.rollGroup(S, [S.modeNoteEl]));
    S.visual.appendChild(S.topRoll);
    G.publishRollHeight(S);
    if (G.rollHeightObserver) {
      try { G.rollHeightObserver.disconnect(); } catch (e) {}
      G.rollHeightObserver = null;
    }
    if (typeof global.ResizeObserver === "function") {
      try {
        G.rollHeightObserver = new global.ResizeObserver(function () { G.publishRollHeight(S); });
        G.rollHeightObserver.observe(S.topRoll);
      } catch (e) { G.rollHeightObserver = null; }
    }
    // The two Live World action wrappers in the panel are empty
    // now (their buttons live in the bottom roll) — remove them
    // so the panel keeps no dead gaps.
    S.livePanel.querySelectorAll(".globe-live-actions").forEach(function (w) {
      if (!w.children.length) w.remove();
    });  };

  G.buildWiring = function buildWiring(S) {

    // ---- Wire the controls --------------------------------------------
    G.MODES.forEach(function (m) {
      var b = U.el("button", {
        class: "mti6-tab" + (m.id === S.mode ? " mti6-tab--active" : ""),
        type: "button",
        "aria-pressed": m.id === S.mode ? "true" : "false"
      }, m.label);
      b.setAttribute("data-mode", m.id);
      b.addEventListener("click", function () { G.selectMode(S, m.id); });
      S.modeTabs.appendChild(b);
    });

    S.toggleDefs.forEach(function (t) {
      S.toggleBtns[t.id].addEventListener("click", function () {
        // Genuine toggle: pressing the active layer's toggle returns
        // to the World layer; pressing another switches to that layer.
        G.selectLayer(S, S.selectedLayer === t.id ? "WORLD" : t.id);
      });
    });

    S.zoomOutBtn.addEventListener("click", function () {
      try { if (S.globeEngine && typeof S.globeEngine.zoomOut === "function") S.globeEngine.zoomOut(); } catch (e) {}
      G.syncViewUI(S);
    });
    S.zoomInBtn.addEventListener("click", function () {
      try { if (S.globeEngine && typeof S.globeEngine.zoomIn === "function") S.globeEngine.zoomIn(); } catch (e) {}
      G.syncViewUI(S);
    });

    S.resetBtn.addEventListener("click", function () {
      S.mode = "WORLD";
      G.setMode("WORLD");
      S.selectedLayer = "WORLD";
      try { if (S.globeEngine && typeof S.globeEngine.resetView === "function") S.globeEngine.resetView(); } catch (e) {}
      G.refreshModeUI(S);
      G.refreshLayerUI(S);
      G.syncViewUI(S);
    });

    S.detailsBtn.addEventListener("click", function () { G.setPanelOpen(S, !S.panelOpen); });
    // The Fullscreen API listener is registered only where the host
    // document actually offers addEventListener (a real browser does;
    // a minimal stub DOM does not) — render must never throw here.
    if (!G.fsListenerAdded && typeof document !== "undefined" && typeof document.addEventListener === "function") {
      G.fsListenerAdded = true;
      document.addEventListener("fullscreenchange", function () {
        try {
          if (document.fullscreenElement === S.stage || !document.fullscreenElement) G.syncFsBtn(S);
        } catch (e) {}
      });
    }
    S.fsBtn.addEventListener("click", function () {
      try {
        if (document.fullscreenElement === S.stage) {
          if (document.exitFullscreen) document.exitFullscreen();
        } else if (S.stage.requestFullscreen) {
          var p = S.stage.requestFullscreen();
          if (p && typeof p.catch === "function") p.catch(function () {
            S.modeNoteEl.textContent = "Full screen was refused by the browser. The stage stays in place.";
          });
        } else {
          S.modeNoteEl.textContent = "Full screen is not available in this browser.";
        }
      } catch (e) {
        S.modeNoteEl.textContent = "Full screen is not available in this browser.";
      }
      G.syncFsBtn(S);
    });

    // ---- Engine interaction wiring (Live World Build 1) --------------
    // Taps on the map set the location context; any view change
    // (buttons, wheel, drag, pinch) keeps the readout truthful.
    if (S.globeEngine && typeof S.globeEngine.setInteractionHandlers === "function") {
      try {
        S.globeEngine.setInteractionHandlers({
          onTap: function (pick) {
            // A destination capture consumes the tap as the
            // route's destination; the location context (the
            // origin) is deliberately left standing.
            if (G.travelState.capturing) { G.completeDestination(S, pick); return; }
            G.setContextFromPick(S, pick);
          },
          onViewChange: function () { G.syncViewUI(S); }
        });
      } catch (e) {}
    }  };

  G.buildFinalize = function buildFinalize(S) {

    // ---- Initial paint --------------------------------------------------
    G.syncViewUI(S);
    G.renderContext(S);
    G.refreshRoutesUI(S);
    G.refreshModeUI(S);
    G.refreshLayerUI(S);

    // Swap in the World Engine graph-derived layers when ready.
    try {
      S.GI9 = global.GlobeIntelligence;
      if (S.GI9 && typeof S.GI9.listLayersLive === "function") {
        S.GI9.listLayersLive().then(function (layers) {
          if (Array.isArray(layers) && layers.length) {
            S.liveLayers = layers;
            G.refreshLayerUI(S);
          }
        }).catch(function () {});
      }
    } catch (e) {}

    // Cold-load consistency (owner fix, 2026-11-15): the graph swap
    // above can collect BEFORE the boot import finishes registering
    // entities — app.js starts EncyclopediaImport.importAll() in the
    // background by design, and registration happens inside that run —
    // leaving this first paint holding a pre-registration snapshot
    // (World 4 / Crypto 38) for the whole session. importAll() hands
    // every concurrent caller the ONE shared in-flight boot run, so
    // awaiting it here uses the existing completion signal: no
    // polling, no timers, no duplicate import. When it settles,
    // re-collect ONCE and swap only if the layers actually changed,
    // so a warm paint is never repainted needlessly. Counts are
    // always derived from the fresh collection — nothing hard-coded.
    try {
      S.EI = global.EncyclopediaImport;
      if (S.EI && typeof S.EI.importAll === "function" &&
          S.GI9 && typeof S.GI9.listLayersLive === "function") {
        S.EI.importAll().then(function () {
          return S.GI9.listLayersLive();
        }).then(function (layers) {
          if (!Array.isArray(layers) || !layers.length) return;
          if (typeof S.root.isConnected === "boolean" && !S.root.isConnected) return;
          var changed = !S.liveLayers || S.liveLayers.length !== layers.length;
          for (var i = 0; !changed && i < layers.length; i++) {
            var a = layers[i], b = S.liveLayers[i];
            if (!a || !b || a.id !== b.id || a.state !== b.state || a.count !== b.count ||
                (a.items || []).length !== (b.items || []).length) changed = true;
          }
          if (changed) {
            S.liveLayers = layers;
            G.refreshLayerUI(S);
          }
        }).catch(function () {});
      }
    } catch (e) {}  };
})(window);
