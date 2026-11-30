/* MTI6-GTADWIY-COCKPIT — Asset Intelligence: lifecycle, asset records and record validation
 * Part of the js/asset-intelligence.js split. Classic script, no import/export:
 * loaded before js/asset-intelligence.js in sw.js APP_SHELL order. Registers its
 * functions on the shared window.__MTI6AssetIntelligence namespace (AI); the
 * barrel assembles the public surface (global.AssetIntelligence (api object)). Move-only split —
 * no behavior change. See js/asset-intelligence.js for the file header.
 */

(function (global) {
  "use strict";
  var AI = global.__MTI6AssetIntelligence = global.__MTI6AssetIntelligence || {};

  // Shared names defined by earlier siblings (aliases; the
  // definitions live on the shared namespace).
  var getClass = AI.getClass;
  var isNonEmptyString = AI.isNonEmptyString;
  var isSecretKey = AI.isSecretKey;
  var knownVerificationStates = AI.knownVerificationStates;

  var LIFECYCLE_STATES = ["DISCOVERED", "IDENTITY_CHECK", "VERIFIED",
    "CLASSIFIED", "SUPPORTED", "STALE", "QUARANTINED", "COMPROMISED",
    "DEPEGGED", "DEPRECATED", "SUPERSEDED", "MIGRATED", "DELISTED",
    "ABANDONED", "REJECTED", "UNKNOWN"];

  // Validated transition table. ABANDONED and REJECTED are terminal:
  // nothing leaves them. Every other state lists only the states it may
  // move to; anything not listed is rejected, never silently allowed.

  var LIFECYCLE_TRANSITIONS = {
    UNKNOWN: ["DISCOVERED", "REJECTED"],
    DISCOVERED: ["IDENTITY_CHECK", "REJECTED"],
    IDENTITY_CHECK: ["VERIFIED", "REJECTED", "UNKNOWN"],
    VERIFIED: ["CLASSIFIED", "STALE", "QUARANTINED", "REJECTED"],
    CLASSIFIED: ["SUPPORTED", "STALE", "QUARANTINED", "DEPRECATED", "REJECTED"],
    SUPPORTED: ["STALE", "QUARANTINED", "COMPROMISED", "DEPEGGED",
      "DEPRECATED", "SUPERSEDED", "MIGRATED", "DELISTED", "ABANDONED"],
    STALE: ["IDENTITY_CHECK", "VERIFIED", "QUARANTINED", "REJECTED", "ABANDONED"],
    QUARANTINED: ["IDENTITY_CHECK", "VERIFIED", "COMPROMISED", "REJECTED", "ABANDONED"],
    COMPROMISED: ["QUARANTINED", "MIGRATED", "SUPERSEDED", "DELISTED", "ABANDONED"],
    DEPEGGED: ["SUPPORTED", "QUARANTINED", "DELISTED", "ABANDONED"],
    DEPRECATED: ["SUPERSEDED", "MIGRATED", "DELISTED", "ABANDONED"],
    SUPERSEDED: ["MIGRATED", "DELISTED", "ABANDONED"],
    MIGRATED: ["DELISTED", "ABANDONED"],
    DELISTED: ["ABANDONED"],
    ABANDONED: [],
    REJECTED: []
  };

  function lifecycleStates() {
    return LIFECYCLE_STATES.slice();
  }

  function allowedTransitions(state) {
    if (typeof state !== "string") return [];
    return (LIFECYCLE_TRANSITIONS[state] || []).slice();
  }

  // Move a registered asset to a new lifecycle state. Returns
  // { ok: true, asset } with a NEW copy of the record (the stored
  // record is updated, with the move appended to lifecycleHistory), or
  // { ok: false, errors } leaving the record untouched. `opts` is
  // optional { by, note } for the history entry; neither is required.

  function transitionAsset(assetId, to, opts) {
    var errors = [];
    if (!isNonEmptyString(assetId)) {
      return { ok: false, errors: ["transitionAsset needs a non-empty assetId."] };
    }
    var stored = ASSETS[assetId];
    if (!stored) {
      return { ok: false, errors: ["Unknown asset id: " + assetId + "."] };
    }
    if (typeof to !== "string" || LIFECYCLE_STATES.indexOf(to) === -1) {
      return { ok: false, errors: ["Unknown lifecycle state: " + to + "."] };
    }
    if (to === stored.lifecycleState) {
      return { ok: false, errors: ["Asset \"" + assetId + "\" is already " + to + "; a transition must change state."] };
    }
    if (allowedTransitions(stored.lifecycleState).indexOf(to) === -1) {
      return { ok: false, errors: ["Lifecycle transition " + stored.lifecycleState + " -> " + to + " is not allowed."] };
    }
    var options = (opts && typeof opts === "object") ? opts : {};
    if (options.by !== undefined && typeof options.by !== "string") {
      errors.push("transition by must be a string.");
    }
    if (options.note !== undefined && typeof options.note !== "string") {
      errors.push("transition note must be a string.");
    }
    if (errors.length) return { ok: false, errors: errors };
    var next = cloneRecord(stored);
    next.lifecycleHistory.push({
      from: stored.lifecycleState,
      to: to,
      by: typeof options.by === "string" ? options.by : "",
      note: typeof options.note === "string" ? options.note : "",
      at: new Date().toISOString()
    });
    next.lifecycleState = to;
    ASSETS[assetId] = next;
    return { ok: true, asset: cloneRecord(next) };
  }

  // TRANSACTIONALLY_AUTHORIZED is always false in this foundation
  // build. There is no state, record, or flag that makes it true:
  // discovery is not trust, verification is not support, and support
  // is not permission to move money. A real authorization path does
  // not exist in this module.

  function isTransactionallyAuthorized(assetId) {
    return false;
  }

  // ---- Asset identity registry -----------------------------------------
  // Risk states for an asset record. There is deliberately no
  // "RISK_FREE" value: no asset is risk-free, and a record claiming
  // RISK_FREE is rejected (see validateAssetRecord). Stablecoin
  // records in particular never carry riskState "RISK_FREE".

  var RISK_STATES = ["UNKNOWN", "LOW", "MEDIUM", "HIGH", "CRITICAL"];

  var FRESHNESS_VALUES = ["fresh", "aging", "stale", "unknown"];

  var CAPABILITY_STATES = (global.CryptoWorld && global.CryptoWorld.MODES) ?
    global.CryptoWorld.MODES.concat(["UNKNOWN"]) :
    ["INFORMATIONAL", "MONITORING", "SIMULATION", "MANUAL", "CONNECTED",
      "TRANSACTIONAL", "DISABLED", "UNKNOWN"];

  var NATIVE_OR_TOKEN = ["native", "token"];

  // NFT relationship classes (closed set). An NFT record never carries
  // isCurrency: true — an NFT is a unique item, not currency.

  var NFT_RELATIONSHIP_CLASSES = ["collectible", "art/media", "game asset",
    "membership/access", "credential", "domain", "tokenized right",
    "financial-position NFT", "unknown"];

  function nftRelationshipClasses() {
    return NFT_RELATIONSHIP_CLASSES.slice();
  }

  // Identity anchors: fields that independently help identify an asset.
  // A symbol/ticker is NOT one of them. registerAsset needs at least
  // two anchors, the same bar classify() applies to descriptors.

  var ASSET_IDENTITY_ANCHORS = ["networkId", "contractAddress",
    "mintAddress", "issuer", "canonicalName", "protocol"];

  // Network family of the four structural-example networks from
  // js/network-intelligence.js, used only to pick the address-shape
  // rule. Any other networkId is family-unknown: its addresses are
  // accepted as non-empty strings without a shape check, and the
  // record says so by leaving networkFamily unset.

  var KNOWN_NETWORK_FAMILIES = {
    "ethereum-mainnet": "ethereum-family",
    "bitcoin-mainnet": "bitcoin-family",
    "solana-mainnet": "solana-family",
    "cosmos-hub": "cosmos-family"
  };

  var ADDRESS_SHAPES = {
    "ethereum-family": /^0x[0-9a-fA-F]{40}$/,
    "solana-family": /^[1-9A-HJ-NP-Za-km-z]{32,44}$/,
    "cosmos-family": /^[a-z0-9]+1[0-9a-z]{38,}$/
  };

  // In-memory registry of asset identity records, keyed by assetId.
  // Records are data, never code: adding an asset never changes this
  // module. No individual asset is hard-coded here.

  var ASSETS = {};

  function cloneRecord(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function unknownOr(value) {
    return isNonEmptyString(value) ? String(value) : "UNKNOWN";
  }

  function networkFamilyFor(record) {
    if (isNonEmptyString(record.networkFamily)) return record.networkFamily;
    if (isNonEmptyString(record.networkId) &&
        KNOWN_NETWORK_FAMILIES[record.networkId]) {
      return KNOWN_NETWORK_FAMILIES[record.networkId];
    }
    return "";
  }

  // Strict gate for an asset identity record. Returns an array of error
  // strings; an empty array means the record passes. Does not throw,
  // never fabricates, never accepts a secret field, never accepts a
  // ticker-only identity, and never accepts a "risk-free" claim.

  function validateAssetRecord(record) {
    var errors = [];
    if (!record || typeof record !== "object" || Array.isArray(record)) {
      return ["Asset record must be an object."];
    }
    Object.keys(record).forEach(function (k) {
      if (isSecretKey(k)) {
        errors.push("Secret-looking field not allowed in an asset record: " + k + ".");
      }
    });
    if (!isNonEmptyString(record.assetId)) {
      errors.push("Asset record needs a non-empty assetId.");
    }
    // Identity: at least two independent anchors. A record with only a
    // symbol (or ticker) and no networkId / contractAddress /
    // mintAddress / issuer is rejected as ticker-only identification.
    var anchors = [];
    ASSET_IDENTITY_ANCHORS.forEach(function (f) {
      if (isNonEmptyString(record[f])) anchors.push(f);
    });
    var hasTicker = isNonEmptyString(record.symbol) || isNonEmptyString(record.ticker);
    if (anchors.length === 0 && hasTicker) {
      errors.push("Ticker-only identification is not sufficient: an asset record needs at least two independent identity anchors (for example networkId plus contractAddress, mintAddress, or issuer).");
    } else if (anchors.length < 2) {
      errors.push("Asset record needs at least two independent identity anchors; only " + anchors.length + " supplied" +
        (anchors.length === 1 ? " (" + anchors[0] + ")" : "") + ".");
    }
    if (record.assetClass !== undefined) {
      if (typeof record.assetClass !== "string" ||
          (!getClass(record.assetClass) && record.assetClass !== "UNKNOWN")) {
        errors.push("Unknown asset class: " + record.assetClass + ".");
      }
    }
    if (record.nativeOrToken !== undefined &&
        NATIVE_OR_TOKEN.indexOf(record.nativeOrToken) === -1) {
      errors.push("nativeOrToken must be \"native\" or \"token\".");
    }
    // A native asset has no contract address (see the native-currency
    // class traits); a contract address on a native record is rejected.
    if (record.nativeOrToken === "native" && isNonEmptyString(record.contractAddress)) {
      errors.push("A native asset has no contract address.");
    }
    // Address shape, per network family, when the network is known.
    // Unknown family: no shape check is possible; the address is
    // accepted as a non-empty string and nothing is claimed about it.
    var family = networkFamilyFor(record);
    if (isNonEmptyString(record.networkFamily) &&
        isNonEmptyString(record.networkId) &&
        KNOWN_NETWORK_FAMILIES[record.networkId] &&
        record.networkFamily !== KNOWN_NETWORK_FAMILIES[record.networkId]) {
      errors.push("networkFamily \"" + record.networkFamily +
        "\" does not match the family of network \"" + record.networkId + "\".");
    }
    if (family === "bitcoin-family") {
      if (isNonEmptyString(record.contractAddress)) {
        errors.push("A Bitcoin-family (UTXO) asset has no contract address.");
      }
      if (isNonEmptyString(record.mintAddress)) {
        errors.push("A Bitcoin-family (UTXO) asset has no mint address.");
      }
    } else if (family === "solana-family") {
      if (isNonEmptyString(record.contractAddress)) {
        errors.push("A Solana-family asset has no contract address; use mintAddress.");
      }
      if (isNonEmptyString(record.mintAddress) &&
          !ADDRESS_SHAPES["solana-family"].test(record.mintAddress)) {
        errors.push("mintAddress does not match the Solana-family address shape.");
      }
    } else if (family === "ethereum-family") {
      if (isNonEmptyString(record.mintAddress)) {
        errors.push("An Ethereum-family asset has no mint address; use contractAddress.");
      }
      if (isNonEmptyString(record.contractAddress) &&
          !ADDRESS_SHAPES["ethereum-family"].test(record.contractAddress)) {
        errors.push("contractAddress does not match the Ethereum-family address shape (0x plus 40 hex characters).");
      }
    } else if (family === "cosmos-family") {
      if (isNonEmptyString(record.mintAddress)) {
        errors.push("A Cosmos-family asset has no mint address; use contractAddress.");
      }
      if (isNonEmptyString(record.contractAddress) &&
          !ADDRESS_SHAPES["cosmos-family"].test(record.contractAddress)) {
        errors.push("contractAddress does not match the Cosmos-family address shape.");
      }
    }
    ["canonicalName", "symbol", "networkId", "contractAddress",
      "mintAddress", "tokenStandard", "issuer", "protocol",
      "underlyingAsset", "referenceAsset", "wrapperRelationship",
      "bridgeRelationship", "collateralModel", "subtype"].forEach(function (f) {
      if (record[f] !== undefined && record[f] !== null &&
          typeof record[f] !== "string") {
        errors.push(f + " must be a string.");
      }
    });
    if (record.verificationStatus !== undefined) {
      if (knownVerificationStates().indexOf(record.verificationStatus) === -1) {
        errors.push("Unknown verification status: " + record.verificationStatus + ".");
      } else if (record.verificationStatus === "VERIFIED") {
        if (!isNonEmptyString(record.source)) {
          errors.push("A VERIFIED asset record needs a source.");
        }
        if (!isNonEmptyString(record.lastChecked) && !isNonEmptyString(record.fetchedAt)) {
          errors.push("A VERIFIED asset record needs a lastChecked/fetchedAt timestamp.");
        }
      }
    }
    if (record.riskState !== undefined) {
      if (record.riskState === "RISK_FREE") {
        errors.push("No asset is risk-free: riskState \"RISK_FREE\" is never accepted.");
      } else if (RISK_STATES.indexOf(record.riskState) === -1) {
        errors.push("Unknown riskState: " + record.riskState + ".");
      }
    }
    if (record.freshness !== undefined &&
        FRESHNESS_VALUES.indexOf(record.freshness) === -1) {
      errors.push("Unknown freshness: " + record.freshness + " (use fresh, aging, stale, or unknown).");
    }
    if (record.lifecycleState !== undefined &&
        LIFECYCLE_STATES.indexOf(record.lifecycleState) === -1) {
      errors.push("Unknown lifecycleState: " + record.lifecycleState + ".");
    }
    if (record.capabilityState !== undefined &&
        CAPABILITY_STATES.indexOf(record.capabilityState) === -1) {
      errors.push("Unknown capabilityState: " + record.capabilityState + ".");
    }
    if (record.assetClass === "nft" && record.isCurrency === true) {
      errors.push("An NFT record must not carry isCurrency: true; an NFT is a unique item, not currency.");
    }
    if (record.nftRelationshipClass !== undefined &&
        NFT_RELATIONSHIP_CLASSES.indexOf(record.nftRelationshipClass) === -1) {
      errors.push("Unknown NFT relationship class: " + record.nftRelationshipClass + ".");
    }
    return errors;
  }

  // Register an asset identity record. Returns { ok: true, asset } on
  // success (a copy of the stored record, with defaults filled) or
  // { ok: false, errors } on failure. Duplicate assetIds are rejected;
  // nothing is overwritten silently. Defaults: verificationStatus
  // UNVERIFIED, freshness "unknown", riskState UNKNOWN, lifecycleState
  // DISCOVERED, capabilityState UNKNOWN.

  function registerAsset(record) {
    var errors = validateAssetRecord(record);
    if (errors.length) return { ok: false, errors: errors };
    if (ASSETS[record.assetId]) {
      return { ok: false, errors: ["An asset with assetId \"" + record.assetId + "\" is already registered."] };
    }
    var stored = cloneRecord(record);
    if (stored.verificationStatus === undefined) stored.verificationStatus = "UNVERIFIED";
    if (stored.freshness === undefined) stored.freshness = "unknown";
    if (stored.riskState === undefined) stored.riskState = "UNKNOWN";
    if (stored.lifecycleState === undefined) stored.lifecycleState = "DISCOVERED";
    if (stored.capabilityState === undefined) stored.capabilityState = "UNKNOWN";
    if (stored.assetClass === "nft") stored.isCurrency = false;
    stored.lifecycleHistory = [];
    ASSETS[stored.assetId] = stored;
    return { ok: true, asset: cloneRecord(stored) };
  }

  function getAsset(assetId) {
    if (typeof assetId !== "string" || !ASSETS[assetId]) return null;
    return cloneRecord(ASSETS[assetId]);
  }

  function listAssets() {
    return Object.keys(ASSETS).map(function (id) { return cloneRecord(ASSETS[id]); });
  }

  function assetIds() {
    return Object.keys(ASSETS);
  }

  // ---- Domain models (record shapes + validators, not live data) ------
  // Each describe* returns null for an unknown asset id, and an
  // UNKNOWN-filled record for a known asset without data. No figures
  // are ever invented: every field the record does not supply is
  // "UNKNOWN" (or "unknown" for freshness). These describe structure;
  // they never claim a price, a backing amount, or a redemption outcome.

  // Register this sibling's shared names on the namespace.
  AI.ASSETS = ASSETS;
  AI.LIFECYCLE_STATES = LIFECYCLE_STATES;
  AI.LIFECYCLE_TRANSITIONS = LIFECYCLE_TRANSITIONS;
  AI.NFT_RELATIONSHIP_CLASSES = NFT_RELATIONSHIP_CLASSES;
  AI.RISK_STATES = RISK_STATES;
  AI.allowedTransitions = allowedTransitions;
  AI.assetIds = assetIds;
  AI.cloneRecord = cloneRecord;
  AI.getAsset = getAsset;
  AI.isTransactionallyAuthorized = isTransactionallyAuthorized;
  AI.lifecycleStates = lifecycleStates;
  AI.listAssets = listAssets;
  AI.nftRelationshipClasses = nftRelationshipClasses;
  AI.registerAsset = registerAsset;
  AI.transitionAsset = transitionAsset;
  AI.unknownOr = unknownOr;
  AI.validateAssetRecord = validateAssetRecord;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this));
