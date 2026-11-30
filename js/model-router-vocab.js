/* MTI6-GTADWIY-COCKPIT — model-router: vocabulary, catalog + small helpers
 * Part of the js/model-router.js split (v273). Classic script, no
 * import/export: loaded before js/model-router.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6ModelRouter
 * namespace (NS); the barrel assembles the public surface
 * (global.ModelRouter). Move-only split — no behavior change. See
 * js/model-router.js for the file header.
 */
(function (global) {
  "use strict";
  var NS = global.__MTI6ModelRouter = global.__MTI6ModelRouter || {};

  // Resolve the global object without assuming a browser: in a page
  // `window` exists; in a bare vm context only `globalThis` does.
  // (The IIFE argument below supplies it; this line is a guard only.)
  var G = global || (typeof globalThis !== "undefined" ? globalThis : {});

  NS.truth = function truth() { return (G.Truth && typeof G.Truth === "object") ? G.Truth : null; }

  NS.knownTruthStates = function knownTruthStates() {
    var t = NS.truth();
    if (t && t.TRUTH_STATES) return t.TRUTH_STATES.slice();
    return ["NOT_CONNECTED", "UNKNOWN", "UNVERIFIED", "STALE",
      "DISABLED", "UNAVAILABLE", "VERIFIED", "LIVE"];
  }

  // ---- Vocabulary -------------------------------------------------
  NS.CAPABILITIES = ["text", "reasoning", "code", "vision",
    "audio", "search", "tools"];

  // Tier labels. Cost/latency: low is better. Privacy: high is
  // better. Context: large is better. Ranks are 1..3 in all cases.
  NS.TIERS = {
    cost: ["low", "medium", "high"],
    latency: ["low", "medium", "high"],
    privacy: ["low", "medium", "high"],
    context: ["small", "medium", "large"]
  };

  NS.tierRank = function tierRank(kind, tier) {
    var list = NS.TIERS[kind] || [];
    var i = list.indexOf(tier);
    return i === -1 ? null : i + 1;
  }

  // Fields that must never appear in a provider or model record:
  // anything credential-like or endpoint-like. These are validation
  // vocabulary only — no such value exists anywhere in this file.
  NS.SECRET_KEY_PARTS = ["seed", "mnemonic", "privatekey", "private_key",
    "apikey", "api_key", "apisecret", "password", "secret", "token",
    "bearer", "credential", "endpoint", "baseurl", "url", "auth"];

  NS.OUTCOMES = ["success", "failure", "partial"];

  // Closed task-class vocabulary for performance tracking. These are
  // kinds of work, not capabilities: a task class names what the
  // work is (analysis, planning, research), while a capability
  // names what a model can do. "other" is the honest bucket for
  // work that fits none of the named classes — never a guess.
  NS.TASK_CLASSES = ["text", "reasoning", "code", "research",
    "vision", "audio", "search", "analysis", "planning", "other"];

  // A required capability that names a task class directly, so
  // route() can infer the task class when the caller does not name
  // one. Only a SINGLE required capability infers a class; several
  // together name no single class, so no inference is made.
  NS.CAPABILITY_TASK_CLASSES = ["text", "reasoning", "code",
    "vision", "audio", "search"];

  // Ranking directions for proposals.
  NS.RANKING_DIRECTIONS = ["promote", "demote"];

  NS.RESULTS_MAX = 200;
  NS.AUDIT_MAX = 200;

  // Performance log: bounded at 500, oldest dropped. Ranking
  // proposals: bounded at 200. One applied proposal moves a model
  // by +/-4 for its task class only; applied adjustments for one
  // model + task class sum to at most +/-8.
  NS.PERFORMANCE_MAX = 500;
  NS.PROPOSALS_MAX = 200;
  NS.RANKING_ADJUSTMENT = 4;
  NS.RANKING_ADJUSTMENT_TOTAL_MAX = 8;

  // Performance signal in route() scoring: bounded to +/-5, so
  // recorded history can break ties and nudge rank, never override
  // capability match, verified quality, or availability.
  NS.PERFORMANCE_SIGNAL_MAX = 5;

  NS.isSecretKey = function isSecretKey(key) {
    var k = String(key || "").toLowerCase().replace(/[-_]/g, "");
    for (var i = 0; i < NS.SECRET_KEY_PARTS.length; i++) {
      var part = NS.SECRET_KEY_PARTS[i].replace(/[-_]/g, "");
      if (k.indexOf(part) !== -1) return true;
    }
    return false;
  }

  NS.asArray = function asArray(value) {
    if (Array.isArray(value)) return value.slice();
    return [];
  }

  NS.clone = function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  NS.newId = function newId(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" +
      Math.random().toString(36).slice(2, 8);
  }

  // ---- Provider registry (metadata only) --------------------------
  // Six slots: five named providers plus an "other approved future
  // provider" extension slot. No endpoints, no keys, no credentials.
  NS.PROVIDERS = [
    {
      id: "openai",
      label: "GPT / OpenAI",
      kinds: ["hosted-api"],
      notes: "Hosted API provider. Metadata only — no key, endpoint, or live connection is recorded here."
    },
    {
      id: "gemini",
      label: "Gemini / Google",
      kinds: ["hosted-api"],
      notes: "Hosted API provider. Metadata only — no key, endpoint, or live connection is recorded here."
    },
    {
      id: "huggingface",
      label: "Hugging Face / open-model providers",
      kinds: ["hosted-api", "open-weights"],
      notes: "Open-model hub and hosted inference providers. Metadata only — no key, endpoint, or live connection is recorded here."
    },
    {
      id: "microsoft-github",
      label: "Microsoft / GitHub capabilities",
      kinds: ["hosted-api"],
      notes: "Microsoft / GitHub hosted model capabilities (including GitHub Models and Copilot-class assistance). Metadata only — no key, endpoint, or live connection is recorded here."
    },
    {
      id: "local",
      label: "Local models",
      kinds: ["local"],
      notes: "Models run on the user's own device. Highest privacy tier by design; no data leaves the device through this router."
    },
    {
      id: "other",
      label: "Other approved future provider",
      kinds: ["hosted-api"],
      notes: "Extension slot for a future provider approved by the owner. No provider is implied by this slot; register a real provider record before routing to it."
    }
  ];

  // ---- Model catalog (metadata only) ------------------------------
  // Capability-class entries for well-known public models. Every
  // entry is metadata only: availability UNKNOWN and verifiedQuality
  // UNKNOWN until a real record exists. Nothing here claims a live
  // connection, a measured quality score, or an MTI6 execution.
  NS.MODELS = [
    {
      providerId: "openai", modelId: "gpt-4o",
      capabilities: ["text", "reasoning", "code", "vision"],
      contextTier: "large", costTier: "high", latencyTier: "medium",
      privacyTier: "low", availability: "UNKNOWN", verifiedQuality: "UNKNOWN",
      notes: "Flagship hosted text model. Availability unconfirmed."
    },
    {
      providerId: "openai", modelId: "gpt-4o-mini",
      capabilities: ["text", "code", "vision"],
      contextTier: "medium", costTier: "low", latencyTier: "low",
      privacyTier: "low", availability: "UNKNOWN", verifiedQuality: "UNKNOWN",
      notes: "Light hosted text model. Availability unconfirmed."
    },
    {
      providerId: "gemini", modelId: "gemini-2.5-pro",
      capabilities: ["text", "reasoning", "code", "vision", "audio"],
      contextTier: "large", costTier: "high", latencyTier: "high",
      privacyTier: "low", availability: "UNKNOWN", verifiedQuality: "UNKNOWN",
      notes: "Flagship hosted multimodal model. Availability unconfirmed."
    },
    {
      providerId: "gemini", modelId: "gemini-2.5-flash",
      capabilities: ["text", "reasoning", "code", "vision"],
      contextTier: "medium", costTier: "low", latencyTier: "low",
      privacyTier: "low", availability: "UNKNOWN", verifiedQuality: "UNKNOWN",
      notes: "Light hosted multimodal model. Availability unconfirmed."
    },
    {
      providerId: "huggingface", modelId: "llama-3.3-70b-instruct",
      capabilities: ["text", "reasoning", "code"],
      contextTier: "large", costTier: "medium", latencyTier: "high",
      privacyTier: "medium", availability: "UNKNOWN", verifiedQuality: "UNKNOWN",
      notes: "Open-weights instruction model. Availability unconfirmed."
    },
    {
      providerId: "huggingface", modelId: "mistral-7b-instruct",
      capabilities: ["text", "code"],
      contextTier: "small", costTier: "low", latencyTier: "low",
      privacyTier: "medium", availability: "UNKNOWN", verifiedQuality: "UNKNOWN",
      notes: "Small open-weights instruction model. Availability unconfirmed."
    },
    {
      providerId: "microsoft-github", modelId: "github-copilot-class",
      capabilities: ["text", "code"],
      contextTier: "medium", costTier: "medium", latencyTier: "medium",
      privacyTier: "low", availability: "UNKNOWN", verifiedQuality: "UNKNOWN",
      notes: "Copilot-class hosted coding assistance. Availability unconfirmed."
    },
    {
      providerId: "local", modelId: "local-small-llm",
      capabilities: ["text"],
      contextTier: "small", costTier: "low", latencyTier: "low",
      privacyTier: "high", availability: "UNKNOWN", verifiedQuality: "UNKNOWN",
      notes: "Small on-device model. Availability unconfirmed; no live check has run."
    },
    {
      providerId: "local", modelId: "local-medium-llm",
      capabilities: ["text", "reasoning", "code"],
      contextTier: "medium", costTier: "low", latencyTier: "medium",
      privacyTier: "high", availability: "UNKNOWN", verifiedQuality: "UNKNOWN",
      notes: "Medium on-device model. Availability unconfirmed; no live check has run."
    }
  ];
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
