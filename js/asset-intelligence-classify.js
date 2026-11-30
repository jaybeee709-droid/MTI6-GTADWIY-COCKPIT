/* MTI6-GTADWIY-COCKPIT — Asset Intelligence: class graph, scoring and classification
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
  var CLASSES = AI.CLASSES;
  var CLASS_BY_ID = AI.CLASS_BY_ID;
  var CLASS_SIGNALS = AI.CLASS_SIGNALS;
  var CONFIDENCES = AI.CONFIDENCES;
  var DEFAULT_MAX_AGE_DAYS = AI.DEFAULT_MAX_AGE_DAYS;
  var FRESH_DAYS = AI.FRESH_DAYS;
  var IDENTITY_FIELDS = AI.IDENTITY_FIELDS;
  var SECRET_KEY_PARTS = AI.SECRET_KEY_PARTS;
  var STANDARD_SIGNALS = AI.STANDARD_SIGNALS;
  var knownVerificationStates = AI.knownVerificationStates;

  function isNonEmptyString(v) {
    return typeof v === "string" && v.trim() !== "";
  }

  function parseDate(value) {
    if (!value) return null;
    var d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }

  function ageDays(descriptor) {
    var d = parseDate((descriptor && (descriptor.fetchedAt || descriptor.lastChecked)) || null);
    if (!d) return null;
    return (Date.now() - d.getTime()) / 86400000;
  }

  function classifyFreshness(descriptor, maxAgeDays) {
    var max = (maxAgeDays === undefined || maxAgeDays === null) ?
      DEFAULT_MAX_AGE_DAYS : Number(maxAgeDays);
    if (!(max >= 0)) max = DEFAULT_MAX_AGE_DAYS;
    var age = ageDays(descriptor);
    if (age === null) return "unknown";
    if (age > max) return "stale";
    if (age <= FRESH_DAYS) return "fresh";
    return "aging";
  }

  function freshnessLabel(freshness) {
    if (freshness === "fresh") return "Fresh";
    if (freshness === "aging") return "Aging";
    if (freshness === "stale") return "Stale";
    return "Unknown age";
  }

  function getClass(classId) {
    if (typeof classId !== "string") return null;
    return CLASS_BY_ID[classId] || null;
  }

  function listClasses() {
    return CLASSES.slice();
  }

  function classIds() {
    return CLASSES.map(function (c) { return c.id; });
  }

  // Direct underlying edges only (type "underlying").

  function underlyingOf(classId) {
    var cls = getClass(classId);
    if (!cls) return [];
    var out = [];
    cls.relationships.forEach(function (r) {
      if (r.type === "underlying" && out.indexOf(r.target) === -1) {
        out.push(r.target);
      }
    });
    return out;
  }

  // Direct split edges only (type "splits"): the classes this class
  // splits into parts.

  function splitSourcesOf(classId) {
    var cls = getClass(classId);
    if (!cls) return [];
    var out = [];
    cls.relationships.forEach(function (r) {
      if (r.type === "splits" && out.indexOf(r.target) === -1) {
        out.push(r.target);
      }
    });
    return out;
  }

  // Derivation edges: "underlying" and "splits" both mean the source
  // class derives from the target. "related" edges never count.

  function derivationTargets(classId) {
    var cls = getClass(classId);
    if (!cls) return [];
    var out = [];
    cls.relationships.forEach(function (r) {
      if ((r.type === "underlying" || r.type === "splits") &&
          out.indexOf(r.target) === -1) {
        out.push(r.target);
      }
    });
    return out;
  }

  // All classes directly derived from the given class.

  function derivedClasses(classId) {
    if (!getClass(classId)) return [];
    return CLASSES.filter(function (c) {
      return derivationTargets(c.id).indexOf(classId) !== -1;
    }).map(function (c) { return c.id; });
  }

  // Transitive derivation check over underlying/splits edges. A class
  // is never its own derivative. Unknown ids are never derivatives.

  function isDerivativeOf(a, b) {
    if (typeof a !== "string" || typeof b !== "string") return false;
    if (a === b) return false;
    if (!getClass(a) || !getClass(b)) return false;
    var visited = {};
    var queue = derivationTargets(a);
    while (queue.length) {
      var current = queue.shift();
      if (current === b) return true;
      if (visited[current]) continue;
      visited[current] = true;
      derivationTargets(current).forEach(function (t) {
        if (!visited[t]) queue.push(t);
      });
    }
    return false;
  }

  function relatedClasses(classId) {
    var cls = getClass(classId);
    if (!cls) return [];
    var out = [];
    cls.relationships.forEach(function (r) {
      if (r.type === "related" && out.indexOf(r.target) === -1) {
        out.push(r.target);
      }
    });
    return out;
  }

  // ---- Identity --------------------------------------------------------
  // Which independent identity signals does this descriptor carry?
  // Ticker / symbol never counts: it is ambiguous and reused.

  function identitySignals(descriptor) {
    var signals = [];
    if (!descriptor || typeof descriptor !== "object") return signals;
    IDENTITY_FIELDS.forEach(function (f) {
      if (isNonEmptyString(descriptor[f]) && signals.indexOf(f) === -1) {
        signals.push(f);
      }
    });
    return signals;
  }

  function isSecretKey(key) {
    var k = String(key || "").toLowerCase().replace(/[-_]/g, "");
    for (var i = 0; i < SECRET_KEY_PARTS.length; i++) {
      var part = SECRET_KEY_PARTS[i].replace(/[-_]/g, "");
      if (k.indexOf(part) !== -1) return true;
    }
    return false;
  }

  // ---- Classification --------------------------------------------------

  function scoreClasses(descriptor) {
    var hints = [];
    if (Array.isArray(descriptor.hints)) {
      descriptor.hints.forEach(function (h) {
        if (typeof h === "string") hints.push(h.toLowerCase().trim());
      });
    }
    var standard = isNonEmptyString(descriptor.standard) ?
      descriptor.standard.toLowerCase().trim() : "";
    var scores = {};
    CLASSES.forEach(function (c) {
      var spec = CLASS_SIGNALS[c.id] || { fields: [], hints: [] };
      var reasons = [];
      spec.fields.forEach(function (f) {
        if (descriptor[f] === true) reasons.push("Field " + f + " is set.");
      });
      spec.hints.forEach(function (h) {
        if (hints.indexOf(h) !== -1) reasons.push("Hint \"" + h + "\" matches.");
      });
      if (standard && STANDARD_SIGNALS[standard] === c.id) {
        reasons.push("Standard " + descriptor.standard + " matches this class.");
      }
      if (isNonEmptyString(descriptor.peg) &&
          (c.id === "stablecoin" || c.id === "distressed-depegged-asset")) {
        reasons.push("A peg target is stated.");
      }
      if (isNonEmptyString(descriptor.underlyingClass) &&
          derivationTargets(c.id).indexOf(descriptor.underlyingClass) !== -1) {
        reasons.push("Underlying class " + descriptor.underlyingClass + " matches this class's derivation.");
      }
      if (reasons.length) scores[c.id] = reasons;
    });
    return scores;
  }

  // Verification status for a classification result. VERIFIED survives
  // only with a source AND a timestamp; anything stale is STALE.
  // Nothing is upgraded to VERIFIED here.

  function resolveVerificationStatus(descriptor, freshness) {
    var claimed = descriptor.verificationStatus;
    var hasProvenance = isNonEmptyString(descriptor.source) &&
      !!parseDate(descriptor.fetchedAt || descriptor.lastChecked);
    if (freshness === "stale") return "STALE";
    if (claimed === "VERIFIED") {
      return hasProvenance ? "VERIFIED" : "UNVERIFIED";
    }
    if (typeof claimed === "string" &&
        knownVerificationStates().indexOf(claimed) !== -1) {
      return claimed;
    }
    return "UNVERIFIED";
  }

  function classify(descriptor) {
    var d = (descriptor && typeof descriptor === "object") ? descriptor : {};
    var freshness = classifyFreshness(d, DEFAULT_MAX_AGE_DAYS);
    var provenance = {
      source: isNonEmptyString(d.source) ? String(d.source) : "",
      fetchedAt: (d.fetchedAt || d.lastChecked) ? String(d.fetchedAt || d.lastChecked) : ""
    };
    var signals = identitySignals(d);
    var hasTickerOnly = (isNonEmptyString(d.ticker) || isNonEmptyString(d.symbol)) &&
      signals.length === 0;

    function result(classId, confidence, reasons, verificationStatus) {
      var cls = getClass(classId);
      return {
        classId: classId,
        classLabel: cls ? cls.label : "Unknown",
        confidence: confidence,
        reasons: reasons,
        verificationStatus: verificationStatus,
        freshness: freshness,
        freshnessLabel: freshnessLabel(freshness),
        identitySignals: signals,
        provenance: provenance
      };
    }

    // Identity gate: fewer than two independent signals is never
    // enough, and a ticker alone is never an identity signal.
    if (signals.length < 2) {
      var identityReason;
      if (hasTickerOnly) {
        identityReason = "Ticker-only identification is not sufficient: a ticker alone never identifies an asset.";
      } else if (signals.length === 0) {
        identityReason = "No identity signals supplied: at least two independent signals are required (for example chain plus contract address, or chain plus name plus source).";
      } else {
        identityReason = "Only one identity signal supplied (" + signals[0] + "): at least two independent signals are required.";
      }
      return result("UNKNOWN", "unknown", [identityReason], "UNVERIFIED");
    }

    var scores = scoreClasses(d);
    var best = null;
    var bestCount = 0;
    var tied = [];
    Object.keys(scores).forEach(function (id) {
      var n = scores[id].length;
      if (n > bestCount) {
        best = id;
        bestCount = n;
        tied = [id];
      } else if (n === bestCount && n > 0) {
        tied.push(id);
      }
    });

    if (!best) {
      return result("UNKNOWN", "unknown",
        ["Identity is sufficient (" + signals.join(", ") + "), but no class-distinguishing traits were supplied."],
        resolveVerificationStatus(d, freshness));
    }

    if (tied.length > 1) {
      return result("UNKNOWN", "low",
        ["Ambiguous: the supplied traits match more than one class (" + tied.join(", ") + "); no class is chosen on a tie."],
        resolveVerificationStatus(d, freshness));
    }

    var reasons = scores[best].slice();
    reasons.unshift("Identity signals: " + signals.join(", ") + ".");
    var confidence = bestCount >= 2 ? "high" : "medium";
    var verificationStatus = resolveVerificationStatus(d, freshness);
    if (verificationStatus === "UNVERIFIED" &&
        d.verificationStatus === "VERIFIED") {
      reasons.push("VERIFIED claim rejected: a VERIFIED classification needs a source and a timestamp.");
    }
    return result(best, confidence, reasons, verificationStatus);
  }

  // ---- Validation ------------------------------------------------------
  // Strict gate for an asset descriptor. Returns an array of error
  // strings; an empty array means the descriptor passes. Does not
  // throw, never fabricates, never accepts a secret field.

  function validateAssetDescriptor(descriptor) {
    var errors = [];
    if (!descriptor || typeof descriptor !== "object") {
      return ["Asset descriptor must be an object."];
    }
    Object.keys(descriptor).forEach(function (k) {
      if (isSecretKey(k)) {
        errors.push("Secret-looking field not allowed in an asset descriptor: " + k + ".");
      }
    });
    var signals = identitySignals(descriptor);
    var hasTicker = isNonEmptyString(descriptor.ticker) ||
      isNonEmptyString(descriptor.symbol);
    if (signals.length === 0 && hasTicker) {
      errors.push("Ticker-only identification is not sufficient: an asset descriptor needs at least two independent identity signals (for example chain plus contract address, or chain plus name plus source).");
    } else if (signals.length < 2) {
      errors.push("Asset descriptor needs at least two independent identity signals; only " + signals.length + " supplied" +
        (signals.length === 1 ? " (" + signals[0] + ")" : "") + ".");
    }
    if (descriptor.classId !== undefined) {
      if (typeof descriptor.classId !== "string" ||
          (!getClass(descriptor.classId) && descriptor.classId !== "UNKNOWN")) {
        errors.push("Unknown asset class: " + descriptor.classId + ".");
      }
    }
    if (descriptor.verificationStatus !== undefined) {
      if (knownVerificationStates().indexOf(descriptor.verificationStatus) === -1) {
        errors.push("Unknown verification status: " + descriptor.verificationStatus + ".");
      }
    }
    if (descriptor.confidence !== undefined &&
        CONFIDENCES.indexOf(String(descriptor.confidence).toLowerCase()) === -1) {
      errors.push("Unknown confidence: " + descriptor.confidence + " (use low, medium, high, or unknown).");
    }
    if (descriptor.verificationStatus === "VERIFIED") {
      if (!descriptor.source) {
        errors.push("A VERIFIED asset descriptor needs a source.");
      }
      if (!descriptor.lastChecked && !descriptor.fetchedAt) {
        errors.push("A VERIFIED asset descriptor needs a lastChecked/fetchedAt timestamp.");
      }
    }
    if (descriptor.hints !== undefined) {
      if (!Array.isArray(descriptor.hints) ||
          descriptor.hints.some(function (h) { return typeof h !== "string"; })) {
        errors.push("hints must be an array of strings.");
      }
    }
    if (descriptor.underlyingClass !== undefined &&
        !getClass(descriptor.underlyingClass)) {
      errors.push("Unknown underlyingClass: " + descriptor.underlyingClass + ".");
    }
    if (descriptor.relationships !== undefined && !Array.isArray(descriptor.relationships)) {
      errors.push("relationships must be an array.");
    }
    return errors;
  }

  // A class record never claims VERIFIED: the registry describes
  // classes, and class definitions carry no provenance. Used by tests
  // and by any future registry import gate.

  function validateClassRecord(cls) {
    var errors = [];
    if (!cls || typeof cls !== "object") return ["Class record must be an object."];
    if (!isNonEmptyString(cls.id)) errors.push("Class record needs an id.");
    if (!isNonEmptyString(cls.label)) errors.push("Class record needs a label.");
    if (!isNonEmptyString(cls.description)) errors.push("Class record needs a one-sentence description.");
    if (!Array.isArray(cls.traits) || !cls.traits.length ||
        cls.traits.some(function (t) { return !isNonEmptyString(t); })) {
      errors.push("Class record needs a non-empty traits array of strings.");
    }
    if (!Array.isArray(cls.relationships)) {
      errors.push("Class record needs a relationships array.");
    } else {
      cls.relationships.forEach(function (r) {
        if (!r || typeof r !== "object") {
          errors.push("Relationship must be an object.");
        } else {
          if (["underlying", "splits", "related"].indexOf(r.type) === -1) {
            errors.push("Unknown relationship type: " + r.type + ".");
          }
          if (!getClass(r.target)) {
            errors.push("Relationship target is not a known class: " + r.target + ".");
          }
        }
      });
    }
    if (cls.verificationStatus === "VERIFIED") {
      errors.push("A class record must not claim VERIFIED: class definitions carry no provenance.");
    }
    return errors;
  }

  // ---- Asset lifecycle (closed set) ------------------------------------
  // DISCOVERED / VERIFIED / SUPPORTED / TRANSACTIONALLY_AUTHORIZED are
  // four different things and are kept distinct on purpose:
  //   DISCOVERED  — the asset has been seen; nothing is known about it.
  //   VERIFIED    — identity/provenance checked (a lifecycle position,
  //                 not a permission).
  //   SUPPORTED   — the platform models/supports the asset class; still
  //                 not permission to move money.
  //   TRANSACTIONALLY_AUTHORIZED — does not exist as a lifecycle state
  //     in this build: isTransactionallyAuthorized() is ALWAYS false.
  //     Discovery is NOT trust, verification is NOT support, support is
  //     NOT permission to move money. INFORMATIONAL never implies
  //     TRANSACTIONAL.

  // Register this sibling's shared names on the namespace.
  AI.classIds = classIds;
  AI.classify = classify;
  AI.classifyFreshness = classifyFreshness;
  AI.derivedClasses = derivedClasses;
  AI.freshnessLabel = freshnessLabel;
  AI.getClass = getClass;
  AI.identitySignals = identitySignals;
  AI.isDerivativeOf = isDerivativeOf;
  AI.isNonEmptyString = isNonEmptyString;
  AI.isSecretKey = isSecretKey;
  AI.listClasses = listClasses;
  AI.relatedClasses = relatedClasses;
  AI.splitSourcesOf = splitSourcesOf;
  AI.underlyingOf = underlyingOf;
  AI.validateAssetDescriptor = validateAssetDescriptor;
  AI.validateClassRecord = validateClassRecord;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this));
