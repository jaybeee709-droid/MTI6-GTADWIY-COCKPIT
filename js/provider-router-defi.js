/* MTI6-GTADWIY-COCKPIT — Capability Router: DeFi providers (DeFiLlama, DEX Screener)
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


  // DefiLlama snapshots: one call serves every protocol / chain —
  // the sweep's instruction is to cache the snapshot, never loop.
  G.defillamaSnapshot = function defillamaSnapshot(kind) {
    var url = kind === "protocols" ? "https://api.llama.fi/protocols" : "https://api.llama.fi/v2/chains";
    var key = "defillama-snapshot:" + kind;
    return function () {
      var cached = G.cacheGet(key);
      if (cached && (G.nowMs() - cached.storedAt) <= 120 * 1000) return Promise.resolve(cached.result);
      if (G.inFlight[key]) return G.inFlight[key];
      var p = G.callProvider("defillama", url).then(function (data) {
        if (!Array.isArray(data)) throw G.failObj("INVALID_RESPONSE", 200, "DefiLlama returned an unreadable snapshot");
        G.cachePut(key, data);
        return data;
      });
      G.inFlight[key] = p;
      p.then(function () { delete G.inFlight[key]; }, function () { delete G.inFlight[key]; });
      return p;
    };
  };

  G.defillamaProtocol = function defillamaProtocol(input) {
    var getSnapshot = G.defillamaSnapshot("protocols");
    return function (retrievedAtMs) {
      return getSnapshot().then(function (list) {
        var raw = String(input || "");
        var cand = raw.replace(/^protocol-/, "");
        var candName = cand.replace(/-/g, " ").toLowerCase();
        var found = null;
        for (var i = 0; i < list.length && !found; i++) {
          var e = list[i];
          if (e.slug === cand || e.slug === raw) found = e;
        }
        if (!found) {
          for (var j = 0; j < list.length && !found; j++) {
            var n = list[j];
            if (n.name && n.name.toLowerCase() === candName) found = n;
          }
        }
        if (!found) {
          return {
            observations: [], observedAt: G.iso(retrievedAtMs),
            originalSource: "DefiLlama",
            note: "DefiLlama's free protocol list contains no entry matching \"" + raw +
              "\" by slug or recorded name — not matched by guesswork, and no other protocol's data is shown in its place."
          };
        }
        var obs = G.observation("protocol", raw, {
          value: G.isNum(found.tvl) ? found.tvl : null,
          unit: "USD",
          providerName: "DefiLlama",
          originalSource: "DefiLlama",
          observedAt: G.iso(retrievedAtMs),
          retrievedAtMs: retrievedAtMs,
          location: null,
          rawReference: "https://api.llama.fi/protocols",
          details: {
            name: found.name || null,
            slug: found.slug || null,
            symbol: found.symbol || null,
            category: found.category || null,
            chains: found.chains || [],
            change_1d: (found.change_1d === undefined ? null : found.change_1d),
            change_7d: (found.change_7d === undefined ? null : found.change_7d),
            methodologyNote: "TVL is DefiLlama's aggregated figure under its own adapter methodology — a sourced aggregate, not an on-chain-verified balance."
          }
        });
        return {
          observations: [obs], observedAt: G.iso(retrievedAtMs),
          originalSource: "DefiLlama",
          note: "Protocol observation from DefiLlama's free API (labelled with fetch time — the free list carries no per-protocol timestamp)."
        };
      });
    };
  };

  G.DEFILLAMA_CHAIN_NAMES = {
    "ethereum-mainnet": "Ethereum", "bitcoin-mainnet": "Bitcoin",
    "solana-mainnet": "Solana", "base-mainnet": "Base",
    "arbitrum-mainnet": "Arbitrum", "bnb-chain-mainnet": "BSC",
    "polygon-mainnet": "Polygon", "avalanche-mainnet": "Avalanche",
    "optimism-mainnet": "OP Mainnet", "dydx-mainnet": "dYdX",
    "cosmos-hub": "CosmosHub"
  };
  G.defillamaChain = function defillamaChain(input) {
    var getSnapshot = G.defillamaSnapshot("chains");
    return function (retrievedAtMs) {
      return getSnapshot().then(function (list) {
        var raw = String(input || "");
        var wanted = G.DEFILLAMA_CHAIN_NAMES[raw] || raw;
        var norm = function (s) { return String(s || "").toLowerCase().replace(/[\s-]+/g, ""); };
        var found = null;
        for (var i = 0; i < list.length && !found; i++) {
          if (list[i].name === wanted || norm(list[i].name) === norm(wanted)) found = list[i];
        }
        if (!found) {
          return {
            observations: [], observedAt: G.iso(retrievedAtMs),
            originalSource: "DefiLlama",
            note: "DefiLlama's free chain list contains no entry matching \"" + raw + "\" — not matched by guesswork."
          };
        }
        var obs = G.observation("chain", raw, {
          value: G.isNum(found.tvl) ? found.tvl : null,
          unit: "USD",
          providerName: "DefiLlama",
          originalSource: "DefiLlama",
          observedAt: G.iso(retrievedAtMs),
          retrievedAtMs: retrievedAtMs,
          location: null,
          rawReference: "https://api.llama.fi/v2/chains",
          details: {
            name: found.name || null,
            tokenSymbol: found.tokenSymbol || null,
            chainId: (found.chainId === undefined ? null : found.chainId),
            methodologyNote: "Chain TVL is DefiLlama's aggregated figure under its own methodology — a sourced aggregate, not an on-chain-verified balance."
          }
        });
        return {
          observations: [obs], observedAt: G.iso(retrievedAtMs),
          originalSource: "DefiLlama",
          note: "Chain observation from DefiLlama's free API (labelled with fetch time)."
        };
      });
    };
  };

  G.DEX_CHAIN_IDS = {
    "ethereum-mainnet": "ethereum", "base-mainnet": "base",
    "arbitrum-mainnet": "arbitrum", "polygon-mainnet": "polygon",
    "bnb-chain-mainnet": "bsc", "solana-mainnet": "solana",
    "avalanche-mainnet": "avalanche", "optimism-mainnet": "optimism"
  };
  G.looksLikeAddress = function looksLikeAddress(q) {
    return /^0x[0-9a-fA-F]{40}$/.test(q) || /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(q);
  };
  G.dexPairs = function dexPairs(addressOrQuery, networkId) {
    return function (retrievedAtMs) {
      var q = String(addressOrQuery || "").trim();
      var url;
      if (G.looksLikeAddress(q) && networkId) {
        var chainId = G.DEX_CHAIN_IDS[networkId];
        if (!chainId) {
          throw G.failObj("UNSUPPORTED", null,
            "no DexScreener chain mapping is recorded for network \"" + networkId + "\" — the mapping is not guessed");
        }
        url = "https://api.dexscreener.com/tokens/v1/" + chainId + "/" + q;
      } else {
        url = "https://api.dexscreener.com/latest/dex/search?q=" + encodeURIComponent(q);
      }
      return G.callProvider("dexscreener", url).then(function (data) {
        var pairs = data && Array.isArray(data.pairs) ? data.pairs : null;
        if (!pairs) throw G.failObj("INVALID_RESPONSE", 200, "DexScreener returned no pair list");
        var sorted = pairs.slice().sort(function (a, b) {
          var la = a.liquidity && G.isNum(a.liquidity.usd) ? a.liquidity.usd : 0;
          var lb = b.liquidity && G.isNum(b.liquidity.usd) ? b.liquidity.usd : 0;
          return lb - la;
        }).slice(0, 10);
        var observations = sorted.map(function (p) {
          return G.observation("dexPairs", q, {
            value: p.priceUsd !== undefined && p.priceUsd !== null ? Number(p.priceUsd) : null,
            unit: "USD",
            providerName: "DexScreener",
            originalSource: "DexScreener",
            observedAt: G.iso(retrievedAtMs),
            retrievedAtMs: retrievedAtMs,
            location: null,
            rawReference: p.url || url,
            details: {
              chainId: p.chainId || null,
              dexId: p.dexId || null,
              pairAddress: p.pairAddress || null,
              baseSymbol: p.baseToken ? p.baseToken.symbol : null,
              quoteSymbol: p.quoteToken ? p.quoteToken.symbol : null,
              liquidityUsd: p.liquidity && G.isNum(p.liquidity.usd) ? p.liquidity.usd : null,
              volume24h: p.volume && G.isNum(p.volume.h24) ? p.volume.h24 : null,
              url: p.url || null,
              indexerNote: "DexScreener is an indexer: a pair appears once a pool exists and trades. Current-state data only — no OHLCV/history."
            }
          });
        });
        return {
          observations: observations,
          observedAt: G.iso(retrievedAtMs),
          originalSource: "DexScreener",
          note: observations.length
            ? "DEX pair observations from DexScreener (current state, labelled with fetch time)."
            : "DexScreener answered: no pairs are indexed for that token/query — the indexer's answer, not a claim no market exists anywhere."
        };
      });
    };
  };
})(window);
