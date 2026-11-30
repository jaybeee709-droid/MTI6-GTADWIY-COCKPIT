/* MTI6-GTADWIY-COCKPIT — Global Search (bar session): encyclopedia items, run()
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

  // attachRun(S): attaches this chunk's bar-session functions onto
  // the per-init state object S (built by the barrel's init()).
  G.attachRun = function (S) {


    // Encyclopedia results, best-effort. Resolves to an array of
    // {id, title, level, verificationStatus}, or null when the data did
    // not load at all. Prefers the EncyclopediaBridge; falls back to a
    // direct CryptoWorld store search when the bridge is not loaded.
    // Lives at init level (not inside run) because the local
    // suggestions layer reads the same local source.
    S.encyclopediaItems = function encyclopediaItems(q) {
      if (global.EncyclopediaBridge && typeof global.EncyclopediaBridge.searchEncyclopedia === "function") {
        try {
          var r = global.EncyclopediaBridge.searchEncyclopedia(q);
          if (r && typeof r.then === "function") return r.then(function (items) { return items || []; }).catch(function () { return null; });
          return Promise.resolve(r || []);
        } catch (e) { return Promise.resolve(null); }
      }
      if (global.CryptoWorld && typeof global.CryptoWorld.getAllRecords === "function" && typeof global.CryptoWorld.searchEntries === "function") {
        return global.CryptoWorld.getAllRecords().then(function (records) {
          return global.CryptoWorld.searchEntries(records || [], q).slice(0, 10).map(function (rec) {
            return { id: rec.id, title: rec.title, level: rec.level, registry: rec.registry, verificationStatus: rec.verificationStatus };
          });
        }).catch(function () { return null; });
      }
      return Promise.resolve(null);
    };

    S.run = function run() {
      S.hideSuggestions();
      var raw = S.input.value.trim();
      if (!raw) { S.hide(); return; }
      // §45: an optional leading prefix overrides the source select
      // (the select stays the default). Blocked prefixes never execute.
      var parsed = G.parsePrefix(raw);
      if (parsed.blocked) {
        S.lastQuery = raw; S.lastSource = "auto";
        S.finish('<div class="api-meta">' + S.esc(parsed.reason) + "</div>");
        return;
      }
      var query = parsed.query || raw;
      if (!query) { S.hide(); return; }
      // §9/§10/§33/§34 URL handling, before any search mode runs.
      var cls = G.classifyInput(query);
      if (cls.kind === "onion") {
        S.lastQuery = query; S.lastSource = "page";
        S.openTabForSearch(G.ONION_LABEL, "page");
        // §33-§35 (P1.5): the onion handoff card. The address is
        // classified only — never fetched, never sent to a provider,
        // never opened by MTI6. The only exits are the owner's own:
        // copy the address for Tor Browser, or save it as an
        // UNVERIFIED reference. No Tor opening is claimed.
        S.finish('<div class="search-onion-card" data-onion-card="1">' +
          "<h3>" + S.esc(G.ONION_LABEL) + ' <span class="search-card-verification" data-verification="UNVERIFIED">UNVERIFIED</span></h3>' +
          '<div class="api-meta"><strong>' + S.esc(G.TOR_REQUIRED) + "</strong> — this address was NOT fetched and was NOT sent to any search provider.</div>" +
          '<div class="api-meta">Address: <span id="global-search-onion-address">' + S.esc(query) + "</span></div>" +
          '<div class="api-meta">Tor handoff: copy the address and open it in Tor Browser yourself. MTI6 does not open Tor, does not route through Tor, and did not fetch this address.</div>' +
          '<div><button type="button" class="btn btn-ghost btn-sm" id="global-search-copy-onion">COPY ADDRESS</button> ' +
          '<button type="button" class="btn btn-ghost btn-sm" id="global-search-save-onion">SAVE AS UNVERIFIED REFERENCE</button></div></div>');
        return;
      }
      if (cls.kind === "internal-route" || (cls.kind === "deep-link" && cls.route)) {
        try { location.hash = "#/" + cls.route + (cls.param ? "/" + cls.param : ""); } catch (e) {}
        S.hide();
        return;
      }
      if (cls.kind === "deep-link" || cls.kind === "unknown-scheme") {
        S.lastQuery = query; S.lastSource = "auto";
        S.finish('<div class="api-meta">Cannot open this ' + (cls.kind === "deep-link" ? "deep link" : "scheme") +
          " — \u201C" + S.esc(cls.scheme || cls.label || query) + "\u201D names no known MTI6 screen. Nothing was launched.</div>");
        return;
      }
      if (cls.kind === "https" || cls.kind === "http") {
        S.lastQuery = query; S.lastSource = "page";
        S.openTabForSearch(query, "page");
        S.recordSearchHistory(query, "page");
        var headUrl = "<div class=\"api-meta\">URL — open it externally below. Search never injects anything into the URL; it is used exactly as pasted.</div>";
        if (!global.KnowledgeScout || typeof global.KnowledgeScout.scrapePublicPage !== "function") {
          S.finish(headUrl + '<ul class="price-offer-list"><li><a href="' + S.esc(query) + '" target="_blank" rel="noopener noreferrer">Open externally</a></li></ul>');
          return;
        }
        S.show(headUrl + '<div class="api-meta">Reading public page text…</div>');
        global.KnowledgeScout.scrapePublicPage(query).then(function (r) {
          if (r.status !== "live") {
            S.finish(headUrl + "<div class=\"api-meta\">" + S.esc(r.note) + "</div><ul class=\"price-offer-list\"><li><a href=\"" + S.esc(query) + "\" target=\"_blank\" rel=\"noopener noreferrer\">Open externally</a></li></ul>");
            return;
          }
          S.finish(headUrl + "<h3>" + S.esc(r.title || r.url) + ' <span class="search-origin">ORIGIN: WEB SEARCH</span></h3><div class="web-text">' + S.esc(r.text.slice(0, 1500)) + "</div><ul class=\"price-offer-list\"><li><a href=\"" + S.esc(r.url) + "\" target=\"_blank\" rel=\"noopener noreferrer\">Open externally</a></li></ul>");
        });
        return;
      }
      var picked = G.pickSource(query, parsed.source || (S.select ? S.select.value : "auto"));
      var lower = query.toLowerCase();
      S.lastQuery = query; S.lastSource = picked.mode;
      // §4/§47 AUTO fail-closed: only when the bar is in AUTO (the
      // bot-picked "all" mode). A source the user picked explicitly is
      // their choice, and a plain-text retry bypasses this gate by
      // design — the words are then searched as text, never executed.
      if (!S.plainTextOverride && picked.mode === "all" && G.isFinancialAction(query)) {
        S.finish('<div class="api-meta">That reads as a financial action, not a search. Search never executes financial actions. You can search it as plain text instead.</div>' +
          '<div><button type="button" class="btn btn-ghost btn-sm" id="global-search-plain-text">Search as plain text</button></div>');
        return;
      }
      // Ambiguous non-financial command in AUTO: do not guess — show
      // the source options instead of executing or searching blindly.
      if (!S.plainTextOverride && picked.mode === "all" && global.StarCommand && typeof global.StarCommand.classify === "function") {
        var amb = null;
        try { amb = global.StarCommand.classify(query); } catch (e) { amb = null; }
        if (amb && amb.intent === "APPROVAL_REQUIRED" && amb.permission !== "TRANSACTIONAL") {
          S.finish('<div class="api-meta">That reads as a command, not a search — nothing was executed. Pick a source to search it as text instead, then press Search.</div>' +
            '<div><button type="button" class="btn btn-ghost btn-sm" data-source-pick="app">This app</button> ' +
            '<button type="button" class="btn btn-ghost btn-sm" data-source-pick="web">Web</button> ' +
            '<button type="button" class="btn btn-ghost btn-sm" data-source-pick="encyclopedia">Encyclopedia</button> ' +
            '<button type="button" class="btn btn-ghost btn-sm" data-source-pick="knowledge">Saved knowledge</button></div>');
          return;
        }
      }
      S.plainTextOverride = false;
      S.openTabForSearch(query, picked.mode);
      S.recordSearchHistory(query, picked.mode);
      S.show("<div class=\"api-meta\">Searching for “" + S.esc(query) + "”… Bot picked: " + S.esc(picked.mode) + " — " + S.esc(picked.reason) + "</div>");
      var head = "<div class=\"api-meta\">Bot picked: " + S.esc(picked.mode) + " — " + S.esc(picked.reason) + "</div>";

      function encyclopediaSection(items) {
        return S.section("Encyclopedia", items, function (it) {
          var href = it.id ? "#/encyclopedia/" + it.id : "#/encyclopedia";
          return S.resultCard({ title: it.title, url: href, internal: true,
            type: it.level || "Encyclopedia entry", origin: "ENCYCLOPEDIA",
            verification: it.verificationStatus || "UNVERIFIED", text: it.title });
        }, { origin: "ENCYCLOPEDIA" });
      }
      // Crypto World section (spec C10): normalized results with kind,
      // parent context, and a real route. The Encyclopedia source is
      // kept as-is; entries already shown here are filtered out of it
      // below so the same record is never listed twice.
      function cryptoSection(items) {
        return S.section("Crypto World", items, function (it) {
          // Taxonomy results deep-link to the entry; the stored route
          // field stays "#/encyclopedia" (pinned by the search test),
          // so only the rendered href carries the id. Other kinds
          // keep their real screen route.
          var href = it.route;
          if ((it.kind === "major-activity" || it.kind === "type" || it.kind === "strategy") && it.id) {
            href = "#/encyclopedia/" + it.id;
          }
          return S.resultCard({ title: it.title, url: href, internal: true,
            type: it.kind, snippet: it.subtitle || "", origin: "ENCYCLOPEDIA",
            verification: it.verificationStatus || "UNKNOWN", text: it.subtitle || it.title });
        }, { origin: "ENCYCLOPEDIA" });
      }
      function dedupeEnc(items, cryptoItems) {
        var seen = {};
        (cryptoItems || []).forEach(function (c) { seen[c.id] = true; });
        return (items || []).filter(function (it) { return !seen[it.id]; });
      }
      // The crypto price result as a uniform card: the price is live
      // API data (status/source in the snippet), never verified truth.
      function cryptoPriceSection(r) {
        return S.section("Crypto price", [r], function (pr) {
          return S.resultCard({ title: (pr.name || pr.symbol) + ": $" + Number(pr.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
            url: "", type: "Crypto price", snippet: pr.status + " from " + (pr.source || "—"),
            origin: "API SEARCH", verification: "UNVERIFIED",
            text: (pr.name || pr.symbol) + " price (" + pr.status + ", " + (pr.source || "—") + ")" });
        }, { origin: "API SEARCH", external: true });
      }

      // "This app" searches the local app: vault notes, tasks,
      // projects, expenses AND the local Crypto World encyclopedia
      // (imported records, no prices, no network) — the same real
      // entries AUTO shows. The old branch searched only the four
      // user-data stores, so "bitcoin" (an encyclopedia topic, not a
      // vault note) returned nothing; and `head + section(...) || ...`
      // could never reach its fallback because `head` alone is
      // truthy, so even the "Nothing found" message never appeared.
      if (picked.mode === "app") {
        Promise.all([G.searchAppData(query, lower), S.encyclopediaItems(query), G.searchCryptoWorld(query)]).then(function (parts) {
          var items = parts[0], encItems = parts[1], cryptoItems = parts[2] || [];
          var body = S.section("In this app", items, function (it) {
            return S.resultCard({ title: it.title, url: "#/" + it.route, internal: true,
              type: it.kind, origin: "MANUAL SEARCH", verification: "LOCAL DATA", text: it.title });
          }, { origin: "MANUAL SEARCH" });
          if (encItems === null) {
            body += '<div class="api-meta">Encyclopedia data did not load.</div>';
          } else {
            body += cryptoSection(cryptoItems) + encyclopediaSection(dedupeEnc(encItems, cryptoItems));
          }
          S.finish(head + (body || '<div class="api-meta">Nothing found in the app for “' + S.esc(query) + '”.</div>'));
        });
        return;
      }
      if (picked.mode === "crypto") {
        if (!global.PriceScout) { S.finish(head + "<div class=\"api-meta\">Price Scouts did not load.</div>"); return; }
        global.PriceScout.getCrypto(query.replace(/\s+price$/i, ""), {}).then(function (r) {
          if (!r || r.price === null) { S.finish(head + "<div class=\"api-meta\">No live price for that ticker right now.</div>"); return; }
          S.finish(head + cryptoPriceSection(r));
        }).catch(function () { S.finish(head + "<div class=\"api-meta\">Could not load that price right now.</div>"); });
        return;
      }
      if (picked.mode === "github") {
        if (!global.KnowledgeScout) { S.finish(head + "<div class=\"api-meta\">Scouts layer did not load.</div>"); return; }
        global.KnowledgeScout.getGitHubActivity("jaybeee709-droid", "MTI6-GTADWIY-COCKPIT").then(function (r) {
          if (r.status === "error") { S.finish(head + "<div class=\"api-meta\">" + S.esc(r.note) + "</div>"); return; }
          S.finish(head + S.section("GitHub activity — cockpit repo", r.items, function (it) {
            return S.resultCard({ title: it.label, url: "", type: "GitHub activity",
              snippet: it.actor ? "Actor: " + it.actor : "", origin: "API SEARCH",
              verification: "UNVERIFIED", text: it.label });
          }, { origin: "API SEARCH", external: true }));
        });
        return;
      }
      if (picked.mode === "news") {
        if (!global.KnowledgeScout) { S.finish(head + "<div class=\"api-meta\">Scouts layer did not load.</div>"); return; }
        global.KnowledgeScout.getNews(10).then(function (r) {
          if (r.status === "error") { S.finish(head + "<div class=\"api-meta\">" + S.esc(r.note) + "</div>"); return; }
          var words = lower.split(/\s+/).filter(function (w) { return w.length > 3 && ["news", "headlines", "stories"].indexOf(w) === -1; });
          var items = r.items.filter(function (it) { return !words.length || words.some(function (w) { return it.title.toLowerCase().indexOf(w) !== -1; }); });
          S.finish(head + S.section("News", items.length ? items : r.items, function (it) {
            return S.resultCard({ title: it.title, url: it.url || "", type: "News",
              origin: "API SEARCH", verification: "UNVERIFIED", text: it.title });
          }, { origin: "API SEARCH", external: true }));
        });
        return;
      }
      if (picked.mode === "knowledge") {
        var hits = [];
        try { hits = global.KnowledgeScout ? global.KnowledgeScout.searchKnowledge(query) : []; } catch (e) { hits = []; }
        // Same precedence fix as the app branch: `head + section(...)`
        // is truthy even when the section is empty, so the old `||`
        // fallback could never fire.
        S.finish(head + (S.section("Saved bot knowledge", hits, function (e) {
          return S.resultCard({ title: e.topic, url: e.url || "", type: "Saved knowledge", snippet: "Source: " + (e.source || ""), date: String(e.fetchedAt || "").slice(0, 10) || null, origin: "SAVED KNOWLEDGE", verification: "UNVERIFIED", text: e.text || "" });
        }, { origin: "SAVED KNOWLEDGE" }) || "<div class=\"api-meta\">No saved bot knowledge matched. Scrape and save a page on this topic in the Scouts panel first.</div>"));
        return;
      }
      if (picked.mode === "encyclopedia") {
        Promise.all([S.encyclopediaItems(query), G.searchCryptoWorld(query)]).then(function (parts) {
          var items = parts[0];
          var cryptoItems = parts[1] || [];
          if (items === null) { S.finish(head + "<div class=\"api-meta\">Encyclopedia data did not load.</div>"); return; }
          var body = cryptoSection(cryptoItems) + encyclopediaSection(dedupeEnc(items, cryptoItems));
          S.finish(head + (body || "<div class=\"api-meta\">No entry in the encyclopedia matches “" + S.esc(query) + "” — nothing is recorded, not a guess.</div>"));
        });
        return;
      }
      if (picked.mode === "page") {
        if (G.isUrl(query) && G.isYouTube(query)) { S.finish(head + "<div class=\"api-meta\">YouTube link — no embedded player; open it in your default browser.</div><ul class=\"price-offer-list\"><li><a href=\"" + S.esc(query) + "\" target=\"_blank\" rel=\"noopener\">Open video in default browser</a></li></ul>"); return; }
        if (!G.isUrl(query)) { S.finish(head + "<div class=\"api-meta\">Page mode needs a full URL starting with https://.</div>"); return; }
        if (!global.KnowledgeScout) { S.finish(head + "<div class=\"api-meta\">Scouts layer did not load.</div>"); return; }
        global.KnowledgeScout.scrapePublicPage(query).then(function (r) {
          if (r.status !== "live") {
            S.finish(head + "<div class=\"api-meta\">" + S.esc(r.note) + "</div><ul class=\"price-offer-list\"><li><a href=\"" + S.esc(query) + "\" target=\"_blank\" rel=\"noopener\">Open in default browser</a></li></ul>");
            return;
          }
          S.finish(head + "<h3>" + S.esc(r.title || r.url) + "</h3><div class=\"web-text\">" + S.esc(r.text.slice(0, 1500)) + "</div><ul class=\"price-offer-list\"><li><a href=\"" + S.esc(r.url) + "\" target=\"_blank\" rel=\"noopener\">Open full page in default browser</a></li></ul>");
        });
        return;
      }
      if (picked.mode === "web") {
        G.searchWeb(query).then(function (web) {
          S.finish(head + S.section("Wikipedia", web.wiki, function (w) {
            return S.resultCard({ title: w.title, url: w.url, type: "Wikipedia article", snippet: w.snippet, origin: "API SEARCH", verification: "UNVERIFIED", text: w.snippet });
          }, { origin: "API SEARCH", external: true }) + S.section("Hacker News", web.hn, function (h) {
            return S.resultCard({ title: h.title, url: h.url, type: "Hacker News story", origin: "API SEARCH", verification: "UNVERIFIED", text: h.title });
          }, { origin: "API SEARCH", external: true }) + S.engineLinks(query));
        });
        return;
      }
      // mode "all": app + knowledge + web + crypto-if-ticker, as before.
      var appP = G.searchAppData(query, lower);
      var know = [];
      try { know = global.KnowledgeScout ? global.KnowledgeScout.searchKnowledge(query) : []; } catch (e) { know = []; }
      var webP = G.searchWeb(query);
      var priceP = Promise.resolve(null);
      if (global.PriceScout && /^(btc|eth|sol|doge|xrp|ltc|ada)(\s+price)?$/i.test(query)) {
        priceP = global.PriceScout.getCrypto(query.replace(/\s+price$/i, ""), {}).catch(function () { return null; });
      }
      var encP = S.encyclopediaItems(query);
      var cryptoP = G.searchCryptoWorld(query);
      Promise.all([appP, webP, priceP, encP, cryptoP]).then(function (parts) {
        var appItems = parts[0], web = parts[1], price = parts[2], encItems = parts[3], cryptoItems = parts[4] || [];
        var html = head;
        html += S.section("In this app", appItems, function (it) {
          return S.resultCard({ title: it.title, url: "#/" + it.route, internal: true,
            type: it.kind, origin: "MANUAL SEARCH", verification: "LOCAL DATA", text: it.title });
        }, { origin: "MANUAL SEARCH" });
        if (price && price.price !== null) {
          html += cryptoPriceSection(price);
        }
        html += S.section("Saved bot knowledge", know, function (e) {
          return S.resultCard({ title: e.topic, url: e.url || "", type: "Saved knowledge", snippet: "Source: " + (e.source || ""), date: String(e.fetchedAt || "").slice(0, 10) || null, origin: "SAVED KNOWLEDGE", verification: "UNVERIFIED", text: e.text || "" });
        }, { origin: "SAVED KNOWLEDGE" });
        html += S.section("Wikipedia", web.wiki, function (w) {
          return S.resultCard({ title: w.title, url: w.url, type: "Wikipedia article", snippet: w.snippet, origin: "API SEARCH", verification: "UNVERIFIED", text: w.snippet });
        }, { origin: "API SEARCH", external: true });
        html += S.section("Hacker News", web.hn, function (h) {
          return S.resultCard({ title: h.title, url: h.url, type: "Hacker News story", origin: "API SEARCH", verification: "UNVERIFIED", text: h.title });
        }, { origin: "API SEARCH", external: true });
        if (encItems && encItems.length) html += encyclopediaSection(dedupeEnc(encItems, cryptoItems));
        if (cryptoItems.length) html += cryptoSection(cryptoItems);
        if (G.isUrl(query)) {
          html += "<h3>Link</h3><ul class=\"price-offer-list\"><li>" + (G.isYouTube(query) ? "YouTube link — no embedded player; open it in your default browser." : "Public page link — open the Web window and paste it there to read its text, or open it in your default browser below.") + " <a href=\"" + S.esc(query) + "\" target=\"_blank\" rel=\"noopener\">Open in default browser</a></li></ul>";
        }
        if (html === head) html += "<div class=\"api-meta\">Nothing found for “" + S.esc(query) + "” in the cockpit, saved knowledge, Wikipedia, or Hacker News. The full web search below will find it.</div>";
        html += S.engineLinks(query);
        S.finish(html);
      }).catch(function () {
        S.finish(head + "<div class=\"api-meta\">Search hit an error. Your cockpit data was not changed — try again.</div>");
      });
    };
  };
})(window);
