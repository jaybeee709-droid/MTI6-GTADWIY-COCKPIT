/* MTI6-GTADWIY-COCKPIT — resource-engine: vocabulary + secret-key helpers
 * Part of the js/resource-engine.js split (v273). Classic script, no
 * import/export: loaded before js/resource-engine.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6ResourceEngine
 * namespace (NS); the barrel assembles the public surface
 * (global.ResourceEngine). Move-only split — no behavior change. See
 * js/resource-engine.js for the file header.
 */
(function (global) {
  "use strict";
  var NS = global.__MTI6ResourceEngine = global.__MTI6ResourceEngine || {};

  NS.STORE = "cryptoWorld";
  NS.RECORD_KIND = "RESOURCE_CANDIDATE";
  NS.GAP_KIND = "RESOURCE_GAP";
  NS.REGISTRY = "resources";
  NS.STALE_DAYS = 90;

  NS.ACTOR_TYPES = ["OWNER", "STAR", "WORKER"];

  NS.STAGES = ["DISCOVERED", "NORMALIZED", "DEDUPED", "RESEARCHING",
    "TESTED", "SECURITY_REVIEWED", "TERMS_REVIEWED", "PREPARED",
    "OWNER_APPROVED", "CONNECTED"];
  // DEGRADED is a parked state reachable only from CONNECTED (measured
  // health failure) and returnable to CONNECTED only through
  // restoreConnected() with fresh wiring/health evidence.
  NS.PARKED_STAGES = ["DEGRADED"];
  NS.TERMINAL_STAGES = ["REJECTED", "SUPERSEDED"];
  NS.NEXT_STAGE = {
    DISCOVERED: "NORMALIZED",
    NORMALIZED: "DEDUPED",
    DEDUPED: "RESEARCHING",
    RESEARCHING: "TESTED",
    TESTED: "SECURITY_REVIEWED",
    SECURITY_REVIEWED: "TERMS_REVIEWED",
    TERMS_REVIEWED: "PREPARED",
    PREPARED: null,
    OWNER_APPROVED: null,
    CONNECTED: null,
    DEGRADED: null
  };

  NS.CANDIDATE_TYPES = ["SOURCE", "SOFTWARE"];
  NS.RESOURCE_TYPES = ["OFFICIAL_API", "OPEN_DATA", "GITHUB_PROJECT",
    "MCP_SERVER", "PUBLIC_WEB", "EMBED", "FEED", "OWNER_CONNECTED", "SELF_HOSTED"];
  NS.AUTH_TYPES = ["NONE", "API_KEY", "OAUTH", "OWNER_ACCOUNT", "UNKNOWN"];
  // Exact cost classes (secret-governance addendum, 2026-11-16). Never
  // blanket-label a provider FREE_KEYLESS; UNKNOWN stays UNKNOWN.
  NS.COST_STATES = ["FREE_KEYLESS", "FREE_KEY_REQUIRED", "FREE_OAUTH",
    "FREE_WITH_LIMITS", "FREE_WITH_ATTRIBUTION", "FREEMIUM", "PAID",
    "SELF_HOSTABLE", "UNKNOWN"];
  // 8-class cost mapping (P3, mapping contract — maps, never rewrites).
  // Every live cost vocabulary maps into these eight classes; any
  // unknown input maps to UNKNOWN_REQUIRES_VERIFICATION (never
  // invented). Mapping is a pure function: it never rewrites a stored
  // record — the harness proves the seed snapshot is identical after.
  NS.COST_CLASSES_8 = ["FREE_KEYLESS", "FREE_RECURRING", "FREE_MONTHLY_CREDIT", "FREE_TRIAL", "SELF_HOSTED_FREE", "PAID_OPTIONAL", "PAID_REQUIRED", "UNKNOWN_REQUIRES_VERIFICATION"];
  NS.COST_CLASS_MAP = {
    "resource-engine": {
      FREE_KEYLESS: "FREE_KEYLESS",
      FREE_KEY_REQUIRED: "FREE_RECURRING",
      FREE_OAUTH: "FREE_RECURRING",
      FREE_WITH_LIMITS: "FREE_MONTHLY_CREDIT",
      FREE_WITH_ATTRIBUTION: "FREE_MONTHLY_CREDIT",
      FREEMIUM: "PAID_OPTIONAL",
      PAID: "PAID_REQUIRED",
      SELF_HOSTABLE: "SELF_HOSTED_FREE",
      UNKNOWN: "UNKNOWN_REQUIRES_VERIFICATION"
    },
    router: {
      FREE_KEYLESS: "FREE_KEYLESS",
      FREE_KEY_REQUIRED: "FREE_RECURRING",
      FREE_NONCOMMERCIAL: "FREE_KEYLESS"
    },
    src: {
      FREE_KEYLESS: "FREE_KEYLESS",
      FREE_KEY_REQUIRED: "FREE_RECURRING",
      FREE_WITH_LIMITS: "FREE_MONTHLY_CREDIT",
      FREE_WITH_ATTRIBUTION: "FREE_MONTHLY_CREDIT"
    }
  };
  NS.mapCostClass = function mapCostClass(value, vocabulary) {
    var table = NS.COST_CLASS_MAP[vocabulary] || null;
    if (table && Object.prototype.hasOwnProperty.call(table, value)) return table[value];
    return "UNKNOWN_REQUIRES_VERIFICATION";
  }
  NS.CREDENTIAL_STATES = ["NONE_REQUIRED", "NOT_PROVISIONED",
    "KEY_EXISTS_PROVIDER_DASHBOARD", "KEY_IN_PROXY_ENV", "UNKNOWN"];
  NS.OWNER_APPROVAL_STATES = ["NOT_REQUESTED", "PENDING", "APPROVED",
    "REJECTED", "LATER"];
  NS.REVIEW_STATUSES = ["NOT_REVIEWED", "REVIEWED", "TERMS_REVIEW_REQUIRED"];
  NS.DEDUPE_VERDICTS = ["NOT_RUN", "DISTINCT", "DUPLICATE", "VARIANT_OF"];
  NS.EVIDENCE_KINDS = ["OFFICIAL_DOC", "ENDPOINT_PROBE", "TEST", "REVIEW",
    "OWNER_NOTE", "CATALOG", "WIRING"];
  // §15 benefit categories — explainable labels, never scores.
  NS.BENEFIT_LABELS = ["NEW COVERAGE", "BETTER COVERAGE", "BETTER FRESHNESS",
    "BETTER RELIABILITY", "BETTER SOURCE AUTHORITY", "BETTER GEOGRAPHIC COVERAGE",
    "LOWER COST", "NO KEY REQUIRED", "OPEN DATA", "SELF-HOSTABLE",
    "FALLBACK VALUE", "REDUNDANCY", "MOBILE BENEFIT", "WORLD GLOBE BENEFIT",
    "CRYPTO WORLD BENEFIT", "BOT BENEFIT", "DEVICE BENEFIT"];
  NS.GAP_STATUSES = ["OPEN", "ADDRESSED", "CLOSED_BY_OWNER"];

  // Secret-shaped keys are rejected anywhere in a record (recursive,
  // normalized like the entity gate's forbidden-key scan). A resource
  // record may state that a key EXISTS and where it is held — never
  // its value, and never under a key that could hold one.
  NS.SECRET_KEYS = ["seedphrase", "seed", "mnemonic", "privatekey",
    "apikey", "apisecret", "password", "secret", "accesstoken",
    "refreshtoken", "bearertoken", "tokenvalue", "keyvalue",
    "credentialvalue", "credentials"];
  NS.normaliseKey = function normaliseKey(k) {
    return String(k == null ? "" : k).toLowerCase().replace(/[-_]/g, "");
  }
  NS.secretKeyErrors = function secretKeyErrors(obj, path, out) {
    if (!obj || typeof obj !== "object") return out;
    Object.keys(obj).forEach(function (k) {
      var nk = NS.normaliseKey(k);
      if (NS.SECRET_KEYS.indexOf(nk) !== -1) {
        out.push("Secret-shaped field is forbidden in a resource record: " + (path ? path + "." : "") + k + ". Record credential existence and custody only, never a value.");
      }
      if (nk === "score" || nk === "benefitscore" || nk === "qualityscore" || nk === "trustscore") {
        out.push("Numeric scores are forbidden in resource records (§15: explainable labels only): " + (path ? path + "." : "") + k + ".");
      }
      var v = obj[k];
      if (v && typeof v === "object") NS.secretKeyErrors(v, (path ? path + "." : "") + k, out);
    });
    return out;
  }
})(window);
