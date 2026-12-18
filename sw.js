/* MTI6-GTADWIY-COCKPIT — LEGACY vanilla-shell service worker.
 * Wave 9 honesty note: this file serves the legacy shell (what
 * main/production still publishes). The React build generates its
 * own worker via vite-plugin-pwa (dist/sw.js); this root file is
 * NOT copied into dist and its claims do not describe that build.
 * It caches this shell's listed files for offline use; live/API
 * data still needs a network. Legacy user data for THIS shell
 * lives in IndexedDB on the device; the React build additionally
 * uses localStorage (this device only), sessionStorage/in-memory
 * session-only state, and probes IndexedDB v3 read-only with no
 * migration. Cache presence is browser-evictable, never a
 * guarantee that every page opens offline.
 */

const CACHE_VERSION = "mti6-gtadwiy-cockpit-v297";
const APP_SHELL = [
  "./",
  "./index.html",
  "./offline.html",
  "./manifest.json",
  "./css/style.css",
  "./js/utils.js",
  "./js/truth.js",
  "./js/star-accountant.js",
  "./js/self-healing.js",
  "./js/asset-intelligence-classes-1.js",
  "./js/asset-intelligence-classes-2.js",
  "./js/asset-intelligence-core.js",
  "./js/asset-intelligence-classify.js",
  "./js/asset-intelligence-records.js",
  "./js/asset-intelligence-describe.js",
  "./js/asset-intelligence.js",
  "./js/network-intelligence.js",
  "./js/api-client.js",
  "./js/db.js",
  "./js/backup.js",
  "./js/star-state.js",
  "./js/star-context.js",
  "./js/star-backend.js",
  "./js/star-router.js",
  "./js/star-command-constants.js",
  "./js/star-command-parse.js",
  "./js/star-command-support.js",
  "./js/star-command-wallet.js",
  "./js/star-command-crypto.js",
  "./js/star-command-crypto-dispatch.js",
  "./js/star-command.js",
  "./js/model-router-vocab.js",
  "./js/model-router-validate.js",
  "./js/model-router-scoring.js",
  "./js/model-router-records.js",
  "./js/model-router.js",
  "./js/learning-engine.js",
  "./js/wallet-intelligence-core.js",
  "./js/wallet-intelligence-validate.js",
  "./js/wallet-intelligence-store.js",
  "./js/wallet-intelligence-transitions.js",
  "./js/wallet-intelligence-accounts.js",
  "./js/wallet-intelligence-freshness.js",
  "./js/wallet-intelligence-providers.js",
  "./js/wallet-intelligence-api.js",
  "./js/wallet-intelligence.js",
  "./js/position-intelligence.js",
  "./js/wallet-providers.js",
  "./js/wallet-ecosystems.js",
  "./js/wallet-health.js",
  "./js/off-ramp.js",
  "./js/cost-intelligence.js",
  "./js/tool-router-vocab.js",
  "./js/tool-router-helpers.js",
  "./js/tool-router-registry.js",
  "./js/tool-router-decide.js",
  "./js/tool-router-assign.js",
  "./js/tool-router.js",
  "./js/autonomy.js",
  "./js/treasury-mandates.js",
  "./js/transaction-preparation.js",
  "./js/api-registry.js",
  "./js/quota-config.js",
  "./js/provider-router-core.js",
  "./js/provider-router-engine.js",
  "./js/provider-router-chain.js",
  "./js/provider-router-world.js",
  "./js/provider-router-defi.js",
  "./js/provider-router-transit.js",
  "./js/provider-router-transit-ops.js",
  "./js/provider-router-api.js",
  "./js/provider-router.js",
  "./js/search-provider-registry.js",
  "./js/search-url.js",
  "./js/search-tabs.js",
  "./js/search-history.js",
  "./js/market-intelligence.js",
  "./js/price-scout.js",
  "./js/knowledge.js",
  "./js/knowledge-model.js",
  "./js/github-dev.js",
  "./js/crypto-world.js",
  "./js/worlds.js",
  "./js/risk-intelligence.js",
  "./js/protocol-intelligence.js",
  "./js/data/encyclopedia-batch-a.js",
  "./js/data/encyclopedia-canonical-60.js",
  "./js/data/encyclopedia-batch-b.js",
  "./js/data/entity-batch-1.js",
  "./js/data/entity-batch-2.js",
  "./js/data/resource-seeds.js",
  "./js/data/bot-naming-pool.js",
  "./js/data/world-map.js",
  "./js/data/star-avatar.js",
  "./js/data/angel-portraits.js",
  "./js/data/tribe-portraits.js",
  "./js/encyclopedia-import-batches.js",
  "./js/encyclopedia-import-batch-b.js",
  "./js/encyclopedia-import-entity.js",
  "./js/encyclopedia-import-store.js",
  "./js/encyclopedia-import.js",
  "./js/provenance.js",
  "./js/entity-candidates.js",
  "./js/entity-gate.js",
  "./js/resource-engine-vocab.js",
  "./js/resource-engine-store.js",
  "./js/resource-engine-validate.js",
  "./js/resource-engine-candidates.js",
  "./js/resource-engine-lifecycle.js",
  "./js/resource-engine-gaps.js",
  "./js/resource-engine.js",
  "./js/shell-bubbles.js",
  "./js/shell-accounts.js",
  "./js/sheet-system.js",
  "./js/shell-chrome.js",
  "./js/wake-lock.js",
  "./js/app.js",
  "./js/modules/star.js",
  "./js/tribes.js",
  "./js/bot-ops-model.js",
  "./js/tribe-principals.js",
  "./js/worker-engine.js",
  "./js/crypto-bot-assignments.js",
  "./js/bot-body.js",
  "./js/angel-security-constants.js",
  "./js/angel-security-helpers.js",
  "./js/angel-security-validate.js",
  "./js/angel-security-store.js",
  "./js/angel-security-alerts.js",
  "./js/angel-security-lifecycle.js",
  "./js/angel-security-holds.js",
  "./js/angel-security.js",
  "./js/angel-identities.js",
  "./js/circuit-breakers.js",
  "./js/nav.js",
  "./js/window-manager.js",
  "./js/participants.js",
  "./js/star-overlay.js",
  "./js/presence.js",
  "./js/bot-profiles.js",
  "./js/bot-presenter.js",
  "./js/modules/prices.js",
  "./js/modules/api-health.js",
  "./js/modules/scouts.js",
  "./js/modules/devcenter.js",
  "./js/modules/crypto-world-core.js",
  "./js/modules/crypto-world-builders.js",
  "./js/modules/crypto-world-pipeline.js",
  "./js/modules/crypto-world-drilldown.js",
  "./js/modules/crypto-world-render.js",
  "./js/modules/crypto-world.js",
  "./js/crypto-workspace-registry.js",
  "./js/crypto-workspace.js",
  "./js/modules/crypto-workspace-helpers.js",
  "./js/modules/crypto-workspace-primary.js",
  "./js/modules/crypto-workspace-core.js",
  "./js/modules/crypto-workspace-trading.js",
  "./js/modules/crypto-workspace-yield.js",
  "./js/modules/crypto-workspace-routing.js",
  "./js/modules/crypto-workspace-infra.js",
  "./js/modules/crypto-workspace-specialized.js",
  "./js/modules/crypto-workspace-panels.js",
  "./js/modules/crypto-workspace-render.js",
  "./js/modules/crypto-workspace.js",
  "./js/modules/encyclopedia.js",
  "./js/encyclopedia-bridge.js",
  "./js/opportunity-intelligence-constants.js",
  "./js/opportunity-intelligence-helpers.js",
  "./js/opportunity-intelligence-validate.js",
  "./js/opportunity-intelligence-normalize.js",
  "./js/opportunity-intelligence-store.js",
  "./js/opportunity-intelligence-resolve.js",
  "./js/opportunity-intelligence-pipeline.js",
  "./js/opportunity-intelligence-eligibility.js",
  "./js/opportunity-intelligence-simulate.js",
  "./js/opportunity-intelligence.js",
  "./js/globe-intelligence.js",
  "./js/world-engine.js",
  "./js/freshness-policy.js",
  "./js/integrity-engine.js",
  "./js/world-query-core.js",
  "./js/world-query-graph.js",
  "./js/world-query-evidence.js",
  "./js/world-query-summaries.js",
  "./js/world-query.js",
  "./js/modules/world-engine-health.js",
  "./js/globe-engine.js",
  "./js/star-world-answers.js",
  "./js/star-world-entity.js",
  "./js/star-world-render.js",
  "./js/star-world-dispatch.js",
  "./js/star-world.js",
  "./js/screens-nav.js",
  "./js/modules/globe-core.js",
  "./js/modules/globe-stage.js",
  "./js/modules/globe-live.js",
  "./js/modules/globe-places.js",
  "./js/modules/globe-explore.js",
  "./js/modules/globe-lens.js",
  "./js/modules/globe-routes.js",
  "./js/modules/globe-transit.js",
  "./js/modules/globe-shell.js",
  "./js/modules/globe.js",
  "./js/modules/crypto.js",
  "./js/modules/accounts.js",
  "./js/modules/earn.js",
  "./js/modules/web.js",
  "./js/modules/security.js",
  "./js/charts.js",
  "./js/modules/analytics.js",
  "./js/global-search-classify.js",
  "./js/global-search-actions.js",
  "./js/global-search-crypto.js",
  "./js/global-search-ui.js",
  "./js/global-search-suggest.js",
  "./js/global-search-session.js",
  "./js/global-search-tabs.js",
  "./js/global-search-run.js",
  "./js/global-search-wire.js",
  "./js/global-search.js",
  "./js/modules/dashboard.js",
  "./js/modules/vault.js",
  "./js/modules/tasks.js",
  "./js/modules/expenses.js",
  "./js/modules/projects.js",
  "./js/modules/settings-shared.js",
  "./js/modules/settings-fields.js",
  "./js/modules/settings-sections.js",
  "./js/modules/settings-dialogs.js",
  "./js/modules/settings-status.js",
  "./js/modules/settings-render.js",
  "./js/modules/settings.js",
  "./js/modules/bot-ops-core.js",
  "./js/modules/bot-ops-principals.js",
  "./js/modules/bot-ops-detail.js",
  "./js/modules/bot-ops-resources.js",
  "./js/modules/bot-ops-hud.js",
  "./js/modules/bot-ops-render.js",
  "./js/modules/bot-ops-panels.js",
  "./js/modules/bot-ops-screen.js",
  "./js/modules/bot-ops.js",
  "./js/modules/bot-profile.js",
  "./js/modules/wallets-helpers.js",
  "./js/modules/wallets-cards.js",
  "./js/modules/wallets-reads.js",
  "./js/modules/wallets-render.js",
  "./js/modules/wallets-sections.js",
  "./js/modules/wallets.js",
  "./js/modules/opportunities.js",
  "./js/modules/positions.js",
  "./js/modules/operations.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-512-maskable.png",
  "./icons/icon.svg",
  "./favicon.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_VERSION).then((cache) => cache.addAll(APP_SHELL)));
  // v13 fix (Oct 31, 2026): the old "wait for the user to tap Reload" design
  // left phones stuck on stale shells (blank screens, missing search bar)
  // across rapid preview pushes. Take over immediately instead; app.js
  // already reloads the page on controllerchange, so the user lands on the
  // new version on their next visit instead of a stuck old one. The update
  // banner in app.js remains as a fallback prompt.
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// The page asks a waiting worker to take over immediately once the user
// accepts the "Reload" banner.
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

// Fetch strategy.
//
// v258 — FIRST-LOAD STALENESS FIX. The previous strategy was cache-first for
// everything: a returning visitor was served the CACHED build while the new
// one downloaded behind it and landed in cache for NEXT time. That is why a
// deploy always needed a reload to become visible — reported repeatedly across
// preview checks.
//
// Now: a NAVIGATION is network-first, with the cache as its fallback, so a new
// deploy is visible on the FIRST load. Everything else (hashed assets, icons)
// stays cache-first — those are immutable per build, so cache-first there is
// both faster and harmless.
//
// Offline behaviour is unchanged and still the promise this shell makes:
// if the network rejects and nothing is cached, `networkFetch` falls back to
// the cached copy, then offline.html for a navigation, then index.html.
// Cross-origin GETs (public APIs such as CoinGecko, GitHub, Hacker News,
// Wikipedia, Open-Meteo) return early and are never cached by this worker.
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isNavigation = req.mode === "navigate";

  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => {
          if (cached) return cached;
          if (isNavigation) return caches.match("./offline.html");
          return caches.match("./index.html");
        });
      // v258: a navigation goes to the network first — the cache is the
      // fallback, not the default — so a fresh deploy shows on first load.
      if (isNavigation) return networkFetch.catch(() => cached);
      return cached || networkFetch;
    })
  );
});
