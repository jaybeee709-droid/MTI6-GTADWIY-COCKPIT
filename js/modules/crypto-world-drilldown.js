/* MTI6-GTADWIY-COCKPIT — Crypto World screen, part 4/6 of the
 * js/modules/crypto-world.js split (v273). Classic script: load
 * AFTER js/modules/crypto-world-core.js and BEFORE
 * js/modules/crypto-world.js (the barrel), in this order:
 *   crypto-world-core.js crypto-world-builders.js crypto-world-pipeline.js crypto-world-drilldown.js crypto-world-render.js crypto-world.js
 * Drill-down chrome: view-filter button, chips, breadcrumbs,
 * encyclopedia links, and renderActivitiesList.
 * Move-only split — no behaviour, wording, or public-API change.
 * Cross-module calls resolve through window.CryptoWorldParts at
 * call time; shared state lives in CryptoWorldParts.state.
 */
(function (global) {
  "use strict";
  var U = global.U;
  if (!U) return;
  var P = global.CryptoWorldParts;
  if (!P || !P.state) return; // core must have loaded first
  var S = P.state;

  // ---- Render helpers -----------------------------------------------------

  P.filterButton = function filterButton(label, active) {
    var btn = U.el("button", {
      class: "btn " + (active ? "btn-primary" : "btn-secondary"),
      type: "button"
    }, label);
    btn.addEventListener("click", function () {
      P.setViewFilter(label);
      if (S.currentRoot) P.render(S.currentRoot);
    });
    return btn;
  }

  // ---- Drill-down chrome: breadcrumbs, chips, encyclopedia links -----
  // Relationship chips show only real values, and only in ADVANCED /
  // ALL: STANDARD stays titles + counts only, per the filter's
  // contract. A chip is text, never colour alone.
  P.chip = function chip(text) {
    return U.el("span", { class: "mti6-chip" }, text);
  }

  P.chipsRow = function chipsRow(parts) {
    var chips = [];
    (parts || []).forEach(function (p) { if (p) chips.push(P.chip(p)); });
    if (!chips.length) return null;
    return U.el("div", {}, chips);
  }

  P.showDetailChips = function showDetailChips() {
    return S.viewFilter === "ADVANCED" || S.viewFilter === "ALL";
  }

  // Family title for a raw record, resolved through the index's
  // Batch A family titles; the raw family id is the honest fallback.
  P.familyTitleOf = function familyTitleOf(record, index) {
    if (!record || typeof record.primaryFamily !== "string" || !record.primaryFamily) return "";
    return (index.familyTitles && index.familyTitles[record.primaryFamily]) || record.primaryFamily;
  }

  // Chips for one drill-down item (a buildDrillDown item: family is
  // already resolved on it).
  P.itemChips = function itemChips(item) {
    if (!P.showDetailChips()) return null;
    return P.chipsRow([
      item.family ? "Family: " + item.family : "",
      item.verificationStatus ? "Verification: " + item.verificationStatus : "",
      item.source ? "Source: " + item.source : ""
    ]);
  }

  // Chips for a raw parent record (the Major at Types level, the Type
  // at Strategies level). A Type has no family of its own, so an
  // inherited family label from its Major may be passed in.
  P.recordChips = function recordChips(record, index, inheritedFamily) {
    if (!P.showDetailChips() || !record) return null;
    var family = P.familyTitleOf(record, index) || inheritedFamily || "";
    return P.chipsRow([
      family ? "Family: " + family : "",
      record.verificationStatus ? "Verification: " + record.verificationStatus : "",
      record.source ? "Source: " + record.source : ""
    ]);
  }

  // Source / verification panel for one level's parent record: the
  // cited source and the import batch it arrived in. Both fields are
  // ADVANCED / ALL fields, so the panel only renders in those views.
  P.sourcePanel = function sourcePanel(record) {
    if (!P.showDetailChips() || !record) return null;
    return P.meta("Source: " + (record.source || "not recorded") +
      " · Imported by: " + (record.importBatch || "not recorded"));
  }

  P.encyclopediaLink = function encyclopediaLink(id) {
    return U.el("a", {
      class: "btn btn-secondary btn-sm",
      href: "#/encyclopedia/" + encodeURIComponent(id)
    }, "Open in Encyclopedia");
  }

  // Real breadcrumb for the drill-down level: every level above the
  // current one is a clickable button, the current level is plain
  // text. Separators carry .mti6-breadcrumb__sep.
  P.breadcrumbBar = function breadcrumbBar(state, index) {
    var bar = U.el("div", { class: "mti6-breadcrumb" });
    function crumbBtn(label, onPick) {
      var b = U.el("button", { class: "btn btn-secondary btn-sm", type: "button" }, label);
      b.addEventListener("click", function () {
        onPick();
        P.renderActivitiesList(index);
      });
      return b;
    }
    function sep() {
      return U.el("span", { class: "mti6-breadcrumb__sep" }, ">");
    }
    if (state.level === "majors") {
      bar.appendChild(U.el("span", {}, "All Major Activities"));
    } else if (state.level === "types") {
      bar.appendChild(crumbBtn("All Major Activities", function () {
        S.selectedMajorId = null;
        S.selectedTypeId = null;
      }));
      bar.appendChild(sep());
      bar.appendChild(U.el("span", {}, state.major.title || state.major.id));
    } else {
      bar.appendChild(crumbBtn("All Major Activities", function () {
        S.selectedMajorId = null;
        S.selectedTypeId = null;
      }));
      bar.appendChild(sep());
      bar.appendChild(crumbBtn(state.major.title || state.major.id, function () {
        S.selectedTypeId = null;
      }));
      bar.appendChild(sep());
      bar.appendChild(U.el("span", {}, state.type.title || state.type.id));
    }
    return bar;
  }

  // Renders one drill-down level into the activities list box, from
  // the pure buildDrillDown builder. Clicking a row moves one level
  // deeper; the breadcrumb moves back up. Only this box is rebuilt —
  // the filter buttons and search input keep their state.
  P.renderActivitiesList = function renderActivitiesList(index) {
    if (!S.activitiesListBox) return;
    S.activitiesListBox.innerHTML = "";
    var state = P.buildDrillDown(index,
      { majorId: S.selectedMajorId, typeId: S.selectedTypeId }, S.viewFilter, S.searchQuery);
    S.activitiesListBox.appendChild(P.breadcrumbBar(state, index));
    if (state.level === "types" && state.major) {
      S.activitiesListBox.appendChild(U.el("h3", {}, state.major.title || state.major.id));
      if (state.major.definition && (S.viewFilter === "ADVANCED" || S.viewFilter === "ALL")) {
        S.activitiesListBox.appendChild(P.meta(state.major.definition));
      }
      S.activitiesListBox.appendChild(P.meta("Verification: " + (state.major.verificationStatus || "UNKNOWN") +
        " · Types under this Major Activity: " + state.items.length));
      var majorChips = P.recordChips(state.major, index, "");
      if (majorChips) S.activitiesListBox.appendChild(majorChips);
      var majorSource = P.sourcePanel(state.major);
      if (majorSource) S.activitiesListBox.appendChild(majorSource);
    }
    if (state.level === "strategies" && state.type) {
      S.activitiesListBox.appendChild(U.el("h3", {}, state.type.title || state.type.id));
      if (state.type.definition && (S.viewFilter === "ADVANCED" || S.viewFilter === "ALL")) {
        S.activitiesListBox.appendChild(P.meta(state.type.definition));
      }
      S.activitiesListBox.appendChild(P.meta("Verification: " + (state.type.verificationStatus || "UNKNOWN") +
        " · Strategies under this Type: " + state.items.length));
      var typeChips = P.recordChips(state.type, index, P.familyTitleOf(state.major, index));
      if (typeChips) S.activitiesListBox.appendChild(typeChips);
      var typeSource = P.sourcePanel(state.type);
      if (typeSource) S.activitiesListBox.appendChild(typeSource);
    }
    if (state.level === "majors") {
      S.activitiesListBox.appendChild(P.meta(state.items.length + " of " + index.majors.length +
        " Major Activities shown" + (S.searchQuery ? " (filter: \"" + S.searchQuery + "\")" : "") +
        " — one canonical backbone, never a separate taxonomy per view."));
      if (P.showDetailChips()) {
        var verifiedMajors = index.majors.filter(function (m) { return m.verificationStatus === "VERIFIED"; }).length;
        var sources = {};
        index.majors.forEach(function (m) {
          if (typeof m.source === "string" && m.source) sources[m.source] = true;
        });
        var sourceNames = Object.keys(sources);
        S.activitiesListBox.appendChild(P.meta("Verification: " + verifiedMajors + " of " + index.majors.length + " VERIFIED" +
          (sourceNames.length ? " · Source: " + sourceNames.join(", ") : "")));
      }
    }
    if (state.items.length === 0) {
      S.activitiesListBox.appendChild(P.meta(state.level === "majors"
        ? "No Major Activity matches that filter — nothing is recorded under it, not a guess."
        : "Nothing is recorded at this level — not a guess."));
    }
    state.items.forEach(function (item) {
      var label = item.title;
      if (state.level === "majors") {
        label += " — " + item.childCount + " Types · " + (item.strategyCount || 0) + " Strategies";
      } else if (state.level === "types") {
        label += " — " + item.childCount + " Strategies";
      }
      if ((S.viewFilter === "ADVANCED" || S.viewFilter === "ALL") && item.verificationStatus) {
        label += " · " + item.verificationStatus;
      }
      if (state.level === "strategies") {
        S.activitiesListBox.appendChild(U.el("div", { class: "status-row" }, [
          U.el("span", {}, label),
          U.el("span", { class: "status-value" }, item.verificationStatus)
        ]));
        if (item.definition) S.activitiesListBox.appendChild(P.meta(item.definition));
        var sChips = P.itemChips(item);
        if (sChips) S.activitiesListBox.appendChild(sChips);
        S.activitiesListBox.appendChild(U.el("div", { class: "modal-actions", style: "justify-content:flex-start" }, [P.encyclopediaLink(item.id)]));
      } else {
        var btn = U.el("button", { class: "btn btn-secondary", type: "button" }, label);
        btn.addEventListener("click", function () {
          if (state.level === "majors") {
            S.selectedMajorId = item.id;
            S.selectedTypeId = null;
          } else if (state.level === "types") {
            S.selectedTypeId = item.id;
          }
          P.renderActivitiesList(index);
        });
        S.activitiesListBox.appendChild(U.el("div", { class: "modal-actions", style: "justify-content:flex-start" }, [btn]));
        if (item.definition) S.activitiesListBox.appendChild(P.meta(item.definition));
        var iChips = P.itemChips(item);
        if (iChips) S.activitiesListBox.appendChild(iChips);
        var majorActions = [P.encyclopediaLink(item.id)];
        // CW-2 (additive): a Major Activity resolves to its primary
        // workspace through the Screen Registry (§90) — the drill-
        // down keeps its own navigation; this link is the resolver's
        // doorway into the shared workspace frame.
        if (state.level === "majors" && global.CryptoWorkspaceRegistry) {
          var wsRes = global.CryptoWorkspaceRegistry.resolveMajor(item.id);
          var wsObj = wsRes ? global.CryptoWorkspaceRegistry.getWorkspace(wsRes.primary) : null;
          if (wsObj) {
            majorActions.push(U.el("a", {
              class: "btn btn-primary btn-sm",
              href: global.CryptoWorkspaceRegistry.hrefFor(wsObj, item.id)
            }, "Open workspace: " + wsObj.title));
          }
        }
        S.activitiesListBox.appendChild(U.el("div", { class: "modal-actions", style: "justify-content:flex-start" }, majorActions));
      }
    });
    if (state.note) S.activitiesListBox.appendChild(P.meta(state.note));
  }
})(window);
