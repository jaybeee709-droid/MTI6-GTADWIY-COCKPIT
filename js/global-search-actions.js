/* MTI6-GTADWIY-COCKPIT — Global Search: save to Knowledge, send to STAR, suggestions, open methods
 * Part of the js/global-search.js split. Classic script, no
 * import/export: loaded before js/global-search.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6GlobalSearch
 * namespace (G); the barrel assembles the public surface.
 * Move-only split — no behavior change. See js/global-search.js for
 * the file header.
 */
(function (global) {
  "use strict";
  var G = global.__MTI6GlobalSearch = global.__MTI6GlobalSearch || {};


  // §17 save a result to Knowledge. KnowledgeModel validates first
  // (secret-looking fields are rejected, honestly); KnowledgeScout
  // stamps the saved entry UNVERIFIED — this function never upgrades it.
  G.saveResult = function saveResult(entry) {
    var e = entry || {};
    if (global.KnowledgeModel && typeof global.KnowledgeModel.validateKnowledgeEntry === "function") {
      var errors;
      try { errors = global.KnowledgeModel.validateKnowledgeEntry(e); } catch (err) { errors = ["Validation failed: " + err.message]; }
      if (errors && errors.length) return { ok: false, saved: null, errors: errors, cite: null };
    }
    if (!global.KnowledgeScout || typeof global.KnowledgeScout.addKnowledge !== "function") {
      return { ok: false, saved: null, errors: ["KnowledgeScout did not load — nothing was saved."], cite: null };
    }
    var saved;
    try {
      saved = global.KnowledgeScout.addKnowledge({
        topic: e.title || e.topic || "", url: e.url || "",
        text: e.text || e.snippet || "", source: e.source || "manual-search", kind: "scraped"
      });
    } catch (err) { return { ok: false, saved: null, errors: ["Save failed: " + err.message], cite: null }; }
    var cite = null;
    if (global.KnowledgeModel && typeof global.KnowledgeModel.cite === "function") {
      try { cite = global.KnowledgeModel.cite(saved); } catch (err) { cite = null; }
    }
    return { ok: true, saved: saved, errors: [], cite: cite };
  };

  // §48 minimal honest "Send to STAR": opens the STAR overlay and
  // prefills its input with a reference line (title, URL, origin).
  // The user still sends it themselves — nothing is sent automatically
  // and no tab content is captured (URL/title/origin only).
  G.sendToStar = function sendToStar(title, url, origin) {
    var line = String(title || "Untitled") + " — " + String(url || "") +
      " (origin: " + String(origin || "MANUAL SEARCH") + ", UNVERIFIED unless stated)";
    if (global.StarOverlay && typeof global.StarOverlay.open === "function") {
      try { global.StarOverlay.open(); } catch (e) {}
    }
    var filled = false;
    try {
      var input = document.querySelector ? document.querySelector(".star-input") : null;
      if (input) { input.value = line; filled = true; }
    } catch (e) { filled = false; }
    return { line: line, opened: !!(global.StarOverlay && typeof global.StarOverlay.open === "function"), filled: filled };
  };

  // §46 (P1.3) LOCAL suggestions. Pure builder: every input is data
  // already on this device (route names, encyclopedia matches from
  // the local store, saved-knowledge matches, recent local history).
  // Nothing is transmitted per keystroke — this function performs no
  // fetch and no storage write; the UI glue only ever feeds it local
  // sources. Every suggestion carries its source label so the user
  // can see where it came from.
  G.SUGGESTION_SOURCE_LABELS = {
    route: "ROUTE — THIS APP",
    encyclopedia: "ENCYCLOPEDIA",
    knowledge: "SAVED KNOWLEDGE",
    history: "RECENT HISTORY — LOCAL ONLY"
  };
  G.buildSuggestions = function buildSuggestions(text, sources) {
    var q = String(text || "").trim().toLowerCase();
    if (q.length < 2) return [];
    var s = sources || {};
    var out = [];
    var routeCount = 0;
    (s.routes || []).forEach(function (r) {
      if (routeCount >= 3) return;
      var name = String(r || "");
      if (name && name.toLowerCase().indexOf(q) !== -1) {
        routeCount++;
        out.push({ kind: "route", label: "#/" + name,
          detail: "Go to the " + name + " screen",
          sourceLabel: G.SUGGESTION_SOURCE_LABELS.route, route: name, query: "" });
      }
    });
    (s.encyclopedia || []).slice(0, 3).forEach(function (e) {
      if (!e || !e.title) return;
      out.push({ kind: "encyclopedia", label: e.title,
        detail: e.level || e.registry || "Encyclopedia entry",
        sourceLabel: G.SUGGESTION_SOURCE_LABELS.encyclopedia,
        route: "", query: e.title });
    });
    (s.knowledge || []).slice(0, 2).forEach(function (k) {
      if (!k || !k.topic) return;
      out.push({ kind: "knowledge", label: k.topic, detail: "Saved knowledge",
        sourceLabel: G.SUGGESTION_SOURCE_LABELS.knowledge, route: "", query: k.topic });
    });
    var histCount = 0;
    (s.history || []).forEach(function (h) {
      if (histCount >= 3 || !h || !h.query) return;
      if (String(h.query).toLowerCase().indexOf(q) === -1) return;
      histCount++;
      out.push({ kind: "history", label: h.query,
        detail: "You searched this on this device",
        sourceLabel: G.SUGGESTION_SOURCE_LABELS.history, route: "", query: h.query });
    });
    return out.slice(0, 8);
  };

  // §50 (P1.4) open-method choices for a result. Pure descriptor —
  // the honest labels live here so every surface offers the same
  // three methods with the same wording. MTI6 is a workspace and a
  // launcher, not a browser: no method embeds the page.
  G.openMethodChoices = function openMethodChoices() {
    var tempLabel = (global.SearchTabs && global.SearchTabs.TEMPORARY_LABEL) || "MTI6 TEMPORARY SESSION";
    return [
      { id: "external", label: "External tab (default)",
        note: "Opens in your browser with noopener/noreferrer. MTI6 does not embed pages." },
      { id: "tab", label: "New MTI6 search tab",
        note: "Keeps the address as a tab in this workspace; the page itself still opens externally when you choose." },
      { id: "temporary", label: "Temporary session",
        note: tempLabel + " — keeps no search history in MTI6. It is not Tor Browser and not private/incognito mode." }
    ];
  };

  // Bot source picker. Pure function, tested separately.
  G.pickSource = function pickSource(query, selected) {
    var q = String(query || "").trim();
    var lower = q.toLowerCase();
    if (selected && selected !== "auto") return { mode: selected, reason: "You picked " + selected + " in the toggle." };
    if (/\b(encyclopedia|crypto world)\b/.test(lower)) return { mode: "encyclopedia", reason: "Bot picked Encyclopedia — your query asks about the Crypto World encyclopedia." };
    if (G.isUrl(q)) return { mode: "page", reason: "Bot picked Page — you pasted a URL." };
    if (/^(btc|eth|sol|doge|xrp|ltc|ada)(\s+price)?$/i.test(q)) return { mode: "crypto", reason: "Bot picked Crypto — that looks like a crypto ticker." };
    if (/\b(news|headlines|top stories)\b/.test(lower)) return { mode: "news", reason: "Bot picked News — your query asks for headlines." };
    if (/\b(github|repo|commit|commits)\b/.test(lower)) return { mode: "github", reason: "Bot picked GitHub — your query asks about repo activity." };
    return { mode: "all", reason: "Bot picked All — a general query, so it searched the app, saved knowledge, and the web together." };
  };

  G.searchAppData = function searchAppData(query, lower) {
    if (!global.CockpitDB || typeof global.CockpitDB.getAll !== "function") return Promise.resolve([]);
    var stores = [
      { store: "notes", route: "vault", titleOf: function (x) { return x.title || "(untitled note)"; }, bodyOf: function (x) { return (x.title || "") + " " + (x.body || "") + " " + (x.category || ""); } },
      { store: "tasks", route: "tasks", titleOf: function (x) { return x.title || "(untitled task)"; }, bodyOf: function (x) { return (x.title || "") + " " + (x.notes || ""); } },
      { store: "projects", route: "projects", titleOf: function (x) { return x.name || "(untitled project)"; }, bodyOf: function (x) { return (x.name || "") + " " + (x.description || ""); } },
      { store: "expenses", route: "expenses", titleOf: function (x) { return x.title || x.description || "(expense)"; }, bodyOf: function (x) { return (x.title || "") + " " + (x.description || "") + " " + (x.category || ""); } }
    ];
    return Promise.all(stores.map(function (s) {
      return global.CockpitDB.getAll(s.store).then(function (rows) {
        return (rows || []).filter(function (x) { return s.bodyOf(x).toLowerCase().indexOf(lower) !== -1; })
          .slice(0, 5).map(function (x) { return { kind: s.store, route: s.route, title: s.titleOf(x) }; });
      }).catch(function () { return []; });
    })).then(function (groups) {
      var out = [];
      groups.forEach(function (g) { out = out.concat(g); });
      return out;
    });
  };
})(window);
