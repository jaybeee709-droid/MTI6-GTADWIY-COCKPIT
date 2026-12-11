/* MTI6-GTADWIY-COCKPIT — Global Search: input classification, sources, web providers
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


  G.isUrl = function isUrl(text) { return /^https?:\/\//i.test(String(text || "").trim()); };
  G.isYouTube = function isYouTube(text) {
    return /(?:youtube\.com\/watch\?[^#\s]*v=|youtu\.be\/)([A-Za-z0-9_-]{11})/.test(String(text || ""));
  };
  G.stripTags = function stripTags(s) { return String(s || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(); };
  G.record = function record(apiId, ok) {
    try { if (global.ApiRegistry) global.ApiRegistry.record(apiId, !!ok, ok ? 200 : null); } catch (e) {}
  };

  // ---- UNIVERSAL SEARCH — PHASE 1 (manual search only; Phase 2 BOT
  // RESEARCH lives in the React app: src/bot-research.ts + Bot Ops panel) -
  // Pure helpers at module scope so tests can drive them without a DOM.
  // Phases 2, 3 and 4 are NOT built here: the only later-phase content
  // in this file is an honest "not built yet" note. Sessions are plain
  // groupings, never fake browser-process isolation. No new IndexedDB
  // store, no Opportunity creation, no automatic downloads.
  G.ONION_LABEL = (global.SearchUrl && global.SearchUrl.ONION_LABEL) || "ONION SERVICE";
  G.TOR_REQUIRED = (global.SearchUrl && global.SearchUrl.TOR_REQUIRED) || "TOR ACCESS REQUIRED";

  // §45 manual prefixes. "saved:" maps to the existing knowledge mode.
  G.PREFIX_SOURCES = { web: "web", crypto: "crypto", github: "github",
    news: "news", encyclopedia: "encyclopedia", saved: "knowledge" };
  G.parsePrefix = function parsePrefix(raw) {
    var q = String(raw || "").trim();
    var m = /^([A-Za-z][A-Za-z0-9_-]*):\s*(.*)$/.exec(q);
    if (!m) return { source: null, query: q, prefix: null, blocked: false, reason: "" };
    var p = m[1].toLowerCase();
    if (p === "bot") return { source: null, query: m[2], prefix: "bot:", blocked: true,
      reason: "Bot research is Phase 2 — built in Bot Operations (BOT RESEARCH panel, shadow gate). This manual search sent nothing to a bot; use bot: in the React top bar or plan it in Bot Operations." };
    if (p === "onion") return { source: null, query: m[2], prefix: "onion:", blocked: true,
      reason: "Onion/Tor work is Phase 4 — not built yet. The address was not fetched and not sent to any search provider." };
    if (G.PREFIX_SOURCES[p]) return { source: G.PREFIX_SOURCES[p], query: m[2], prefix: p + ":", blocked: false, reason: "" };
    return { source: null, query: q, prefix: null, blocked: false, reason: "" };
  };

  // The 20 known routes (same set as js/app.js ROUTES). Internal-route
  // navigation only ever targets one of these; anything else is a
  // search, never a navigation. Bare words are NOT routes: typing
  // "encyclopedia" searches the encyclopedia — only "#/route" navigates.
  G.KNOWN_ROUTES = ["dashboard", "vault", "tasks", "projects", "expenses",
    "globe", "crypto", "crypto-world", "bot-ops", "wallets", "opportunities",
    "earn", "positions", "encyclopedia", "operations", "accounts", "web",
    "analytics", "security", "settings"];
  G.isOnionText = function isOnionText(text) {
    var t = String(text || "").trim().toLowerCase();
    return /(^|[\/:])[^\/\s]*\.onion(\/|\?|#|$)/.test(t);
  };
  // URL classification. Uses the SearchUrl module when it is loaded
  // (sibling worker's contract); otherwise the local fallback below,
  // which implements the same shape. Never fetches anything.
  G.classifyInput = function classifyInput(text) {
    var t = String(text || "").trim();
    if (global.SearchUrl && typeof global.SearchUrl.classify === "function") {
      try { return global.SearchUrl.classify(t); } catch (e) {}
    }
    if (G.isOnionText(t)) return { kind: "onion", url: t, route: null, param: null, host: null, scheme: null, label: G.ONION_LABEL };
    var hm = /^#\/([A-Za-z0-9-]+)(?:\/([^#\s]*))?$/.exec(t);
    if (hm && G.KNOWN_ROUTES.indexOf(hm[1]) !== -1) {
      return { kind: "internal-route", url: null, route: hm[1], param: hm[2] || null, host: null, scheme: null, label: hm[1] };
    }
    var dm = /^mticockpit:\/\/([A-Za-z0-9-]+)(?:\/([^#\s]*))?$/.exec(t.toLowerCase());
    if (dm) {
      if (G.KNOWN_ROUTES.indexOf(dm[1]) !== -1) return { kind: "deep-link", url: null, route: dm[1], param: dm[2] || null, host: null, scheme: "mticockpit", label: dm[1] };
      return { kind: "deep-link", url: null, route: null, param: null, host: null, scheme: "mticockpit", label: t };
    }
    if (/^https?:\/\//i.test(t)) return { kind: /^https/i.test(t) ? "https" : "http", url: t, route: null, param: null, host: null, scheme: /^https/i.test(t) ? "https" : "http", label: t };
    var sm = /^([a-z][a-z0-9+.-]*):/i.exec(t);
    if (sm) return { kind: "unknown-scheme", url: null, route: null, param: null, host: null, scheme: sm[1].toLowerCase(), label: t };
    return { kind: "text", url: null, route: null, param: null, host: null, scheme: null, label: t };
  };

  // §4/§47 AUTO fail-closed. StarCommand.classify over-triggers on
  // topic words ("Bitcoin staking" is a search topic per §47, and
  // "show staking in the encyclopedia" is an encyclopedia query), so
  // the classifier alone is not the gate: it must ALSO read as a
  // financial ACTION — a leading action verb, an amount being sent,
  // or "cash out". A topic mention never blocks a search.
  G.FINANCIAL_ACTION_RE = /^\s*(buy|sell|swap|send|withdraw|claim|stake|lend|borrow|bridge|cash\s*out)\b/i;
  G.FINANCIAL_AMOUNT_RE = /\b(send|transfer|pay|withdraw|cash\s*out)\b[^a-z0-9]{0,12}\$?\s*\d/i;
  G.isFinancialAction = function isFinancialAction(text) {
    var t = String(text || "").trim();
    if (!t) return false;
    var classified = null;
    if (global.StarCommand && typeof global.StarCommand.classify === "function") {
      try { classified = global.StarCommand.classify(t); } catch (e) { classified = null; }
    }
    var actionShaped = G.FINANCIAL_ACTION_RE.test(t) || G.FINANCIAL_AMOUNT_RE.test(t) || /\bcash\s*out\b/i.test(t);
    if (classified) {
      var transactional = classified.permission === "TRANSACTIONAL" || classified.intent === "APPROVAL_REQUIRED";
      return transactional && actionShaped;
    }
    return actionShaped;
  };

  // §32 wallet-link warning patterns (URL/title of a result). Claim /
  // airdrop / mint / swap / bridge / signature / wallet-connect
  // wording flags a result on its own. "Staking" alone does not: a
  // Wikipedia article titled "Staking" is not a wallet link — staking
  // only flags when it appears with wallet-action wording (connect,
  // claim, mint, airdrop, wallet, sign) in the same result.
  G.WALLET_LINK_RE = /wallet[- ]?connect|claim|airdrop|\bmint\b|swap|bridge|signature|connect (a|your|the) wallet/i;
  G.WALLET_STAKE_RE = /stak/i;
  G.WALLET_ACTION_RE = /connect|claim|wallet|mint|airdrop|sign/i;
  G.walletWarningFor = function walletWarningFor(text) {
    var s = String(text || "");
    if (G.WALLET_LINK_RE.test(s)) return true;
    return G.WALLET_STAKE_RE.test(s) && G.WALLET_ACTION_RE.test(s);
  };

  // §3 source states, via the SearchProviders registry when loaded,
  // else a truthful local fallback (local sources are available;
  // network sources are available only when their scout loaded).
  G.sourceStateFor = function sourceStateFor(sourceId) {
    var id = String(sourceId || "auto").toLowerCase();
    if (global.SearchProviders && typeof global.SearchProviders.sourceState === "function") {
      try { return global.SearchProviders.sourceState(id) || "UNKNOWN"; } catch (e) {}
    }
    if (id === "bot" || id === "onion") return "UNAVAILABLE";
    if (id === "app" || id === "knowledge" || id === "encyclopedia" || id === "page" || id === "auto" || id === "web") return "AVAILABLE";
    if (id === "crypto") return (global.PriceScout ? "AVAILABLE" : "NOT_CONNECTED");
    if (id === "github" || id === "news") return (global.KnowledgeScout ? "AVAILABLE" : "NOT_CONNECTED");
    return "UNKNOWN";
  };

  // Web providers, via the SearchProviders registry when loaded, else
  // the four template providers (no key, plain search URLs).
  G.FALLBACK_WEB_PROVIDERS = [
    { providerId: "duckduckgo", displayName: "DuckDuckGo", searchUrlTemplate: "https://duckduckgo.com/?q={q}" },
    { providerId: "google", displayName: "Google", searchUrlTemplate: "https://www.google.com/search?q={q}" },
    { providerId: "bing", displayName: "Bing", searchUrlTemplate: "https://www.bing.com/search?q={q}" },
    { providerId: "brave", displayName: "Brave", searchUrlTemplate: "https://search.brave.com/search?q={q}" }
  ];
  G.webProviders = function webProviders() {
    if (global.SearchProviders && typeof global.SearchProviders.listWebProviders === "function") {
      try {
        var list = global.SearchProviders.listWebProviders();
        if (Array.isArray(list) && list.length) return list;
      } catch (e) {}
    }
    return G.FALLBACK_WEB_PROVIDERS.slice();
  };
  G.defaultWebProvider = function defaultWebProvider() {
    if (global.SearchProviders && typeof global.SearchProviders.getDefaultWebProvider === "function") {
      try { return global.SearchProviders.getDefaultWebProvider() || "duckduckgo"; } catch (e) {}
    }
    return "duckduckgo";
  };
  G.buildWebSearchUrl = function buildWebSearchUrl(providerId, query) {
    if (global.SearchProviders && typeof global.SearchProviders.buildSearchUrl === "function") {
      try {
        var u = global.SearchProviders.buildSearchUrl(providerId, query);
        if (u) return u;
      } catch (e) {}
    }
    var found = null;
    G.webProviders().forEach(function (p) { if (p.providerId === providerId) found = p; });
    if (!found || !found.searchUrlTemplate) return null;
    return String(found.searchUrlTemplate).replace("{q}", encodeURIComponent(query));
  };
})(window);
