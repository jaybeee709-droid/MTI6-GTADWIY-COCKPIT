/* MTI6-GTADWIY-COCKPIT — Star command: Crypto World record lookup and knowledge dispatch
 * Part of the js/star-command.js split. Classic script, no import/export:
 * loaded before js/star-command.js in sw.js APP_SHELL order. Registers its
 * functions on the shared window.__MTI6StarCommand namespace (SC); the
 * barrel assembles the public surface (global.StarCommand (parseCommand/classify/execute/getAuditLog/clearAuditLog/getStatusText/hasTransactionalCapability + constants)). Move-only split —
 * no behavior change. See js/star-command.js for the file header.
 */

(function (global) {
  "use strict";
  var SC = global.__MTI6StarCommand = global.__MTI6StarCommand || {};

  // Shared names defined by earlier siblings (aliases; the
  // definitions live on the shared namespace).
  var bridgeText = SC.bridgeText;
  var result = SC.result;
  var scoutAnswer = SC.scoutAnswer;

  var CRYPTO_BATCH_GLOBALS = ["EncyclopediaBatchA", "EncyclopediaCanonical60", "EncyclopediaBatchB"];

  // The canonical encyclopedia records, merged from the three loaded
  // batch data files in the same order the EncyclopediaBridge merges
  // them (Batch A, canonical 60, Batch B; first record wins on a
  // duplicate id). Returns null when no batch data file is loaded at
  // all — the caller then reports NOT_CONNECTED, never an invented
  // record.

  function cryptoBatchRecords() {
    var records = [];
    var seen = {};
    var loaded = false;
    CRYPTO_BATCH_GLOBALS.forEach(function (name) {
      var b = global[name];
      if (b && Array.isArray(b.records)) {
        loaded = true;
        b.records.forEach(function (r) {
          if (r && typeof r.id === "string" && !seen[r.id]) { seen[r.id] = true; records.push(r); }
        });
      }
    });
    return loaded ? records : null;
  }

  // Name resolution over canonical records, mirroring the bridge's
  // findSubject: exact id / title / alias first, then a substring
  // title / alias hit, preferring the given levels. A lower-ranked
  // (preferred-level) substring match beats a higher-ranked exact
  // match, and ties go to exact: "lending" is an exact alias of the
  // Lending & Borrowing family, but the Major Activity "Asset
  // Lending" is the subject a Types query means. Returns the record
  // or null — never a near miss presented as a match.

  function findCryptoRecord(records, name, preferredLevels) {
    var q = String(name || "").trim().toLowerCase();
    if (!q) return null;
    function rank(r) {
      var i = (preferredLevels || []).indexOf(r.level);
      return i === -1 ? 99 : i;
    }
    var exact = null, sub = null;
    (records || []).forEach(function (r) {
      if (!r || typeof r.title !== "string") return;
      if (r.id === q || r.title.toLowerCase() === q ||
          (r.aliases || []).some(function (a) { return String(a).toLowerCase() === q; })) {
        if (!exact || rank(r) < rank(exact)) exact = r;
      }
    });
    (records || []).forEach(function (r) {
      if (!r || typeof r.title !== "string") return;
      var titleHit = r.title.toLowerCase().indexOf(q) !== -1;
      var aliasHit = (r.aliases || []).some(function (a) { return String(a).toLowerCase().indexOf(q) !== -1; });
      if (titleHit || aliasHit) {
        if (!sub || rank(r) < rank(sub)) sub = r;
      }
    });
    if (exact && (!sub || rank(exact) <= rank(sub))) return exact;
    return sub;
  }

  function cryptoRecordLine(r) {
    return "\u201C" + r.title + "\u201D (" + (r.level || "no level") + ", " +
      (r.verificationStatus || "UNKNOWN") + ")";
  }

  function cryptoRecordSummary(r) {
    return { id: r.id, title: r.title, level: r.level || null,
      verificationStatus: r.verificationStatus || "UNKNOWN" };
  }

  // Types under a Major Activity id. The bridge answers from its own
  // (possibly store-primed) records when it has the Major Activity;
  // otherwise the merged batch records answer. Returns null only when
  // no record source exists at all.

  function cryptoTypesUnder(majorId) {
    var EB = global.EncyclopediaBridge;
    if (EB && typeof EB.typesUnder === "function") {
      try {
        var t = EB.typesUnder(majorId);
        if (t && t.major) return { types: t.types || [], major: t.major, source: t.source || "encyclopedia-bridge" };
      } catch (e) {}
    }
    var records = cryptoBatchRecords();
    if (!records) return null;
    var major = null;
    records.forEach(function (r) { if (r && r.id === majorId) major = r; });
    if (!major) return { types: [], major: null, source: "batch-data" };
    var types = records.filter(function (r) { return r && r.level === "TYPE" && r.parentRef === majorId; });
    return { types: types, major: major, source: "batch-data" };
  }

  // Strategies under a Type id. Same bridge-first, batch-fallback shape.

  function cryptoStrategiesUnder(typeId) {
    var EB = global.EncyclopediaBridge;
    if (EB && typeof EB.strategiesUnder === "function") {
      try {
        var s = EB.strategiesUnder(typeId);
        if (s && s.type) return { strategies: s.strategies || [], type: s.type, source: s.source || "encyclopedia-bridge" };
      } catch (e) {}
    }
    var records = cryptoBatchRecords();
    if (!records) return null;
    var type = null;
    records.forEach(function (r) { if (r && r.id === typeId) type = r; });
    if (!type) return { strategies: [], type: null, source: "batch-data" };
    var strategies = records.filter(function (r) { return r && r.level === "STRATEGY" && r.parentRef === typeId; });
    return { strategies: strategies, type: type, source: "batch-data" };
  }

  // Last resort for a structural list when the batch data files are
  // not loaded but the bridge is: ask the bridge's async structural
  // answer (it resolves the subject name itself, from store-primed
  // records when it has them) and translate found === false into
  // NO_SUCH_*. Returns a result, a Promise of one, or null when the
  // bridge cannot answer at all.

  function cryptoBridgeListFallback(cmd, kind, name, noSuchState, noSuchLabel) {
    var EB = global.EncyclopediaBridge;
    if (!EB || typeof EB.answerStructural !== "function") return null;
    var answered;
    try {
      answered = EB.answerStructural(kind === "types" ?
        ("show types under " + name) : ("show strategies under " + name));
    } catch (e) {
      return null;
    }
    function translate(answer) {
      if (!answer || answer.found === false) {
        var noRes = result(cmd, false, noSuchState,
          "No " + noSuchLabel + " called \u201C" + name + "\u201D is in the loaded Encyclopedia — " + noSuchState + ". Nothing was invented.",
          "no such " + noSuchLabel.toLowerCase());
        return noRes;
      }
      var text = bridgeText(answer);
      var okRes = result(cmd, true, "EXECUTED",
        text || ("Recorded entries for \u201C" + name + "\u201D are listed from the Encyclopedia."));
      okRes.recordIds = (answer && answer.recordIds) || [];
      okRes.source = (answer && answer.source) || "encyclopedia-bridge";
      return okRes;
    }
    if (answered && typeof answered.then === "function") {
      return answered.then(translate).catch(function () {
        return result(cmd, false, "NOT_CONNECTED", "The Encyclopedia bridge could not answer that right now — nothing was invented.");
      });
    }
    if (answered && typeof answered === "object" && answered.found === false) return translate(answered);
    if (bridgeText(answered)) {
      return translate({ found: true, text: bridgeText(answered),
        recordIds: (answered && answered.recordIds) || [], source: "encyclopedia-bridge" });
    }
    return null;
  }

  // The canonical risk dimensions, each with its own state — never
  // one unexplained score. RiskIntelligence answers first when it is
  // loaded (its compareRisk, when present, may carry per-dimension
  // states); otherwise the canonical CryptoWorld dimensions, then
  // OpportunityIntelligence's copy of them. Null when no dimension
  // source is loaded at all.

  function cryptoRiskDimensions() {
    var RI = global.RiskIntelligence;
    if (RI) {
      if (typeof RI.compareRisk === "function") {
        try {
          var compared = RI.compareRisk();
          if (Array.isArray(compared) && compared.length) {
            return { dimensions: compared.map(function (d) {
              if (typeof d === "string") return { dimension: d, state: "UNKNOWN" };
              return { dimension: d.dimension || d.name || String(d), state: d.state || "UNKNOWN" };
            }), source: "RiskIntelligence" };
          }
        } catch (e) {}
      }
      var list = null;
      if (typeof RI.riskDimensions === "function") {
        try { list = RI.riskDimensions(); } catch (e) {}
      }
      if (!list && Array.isArray(RI.RISK_DIMENSIONS)) list = RI.RISK_DIMENSIONS;
      if (Array.isArray(list) && list.length) {
        return { dimensions: list.map(function (d) {
          if (typeof d === "string") return { dimension: d, state: "UNKNOWN" };
          return { dimension: d.dimension || d.name || String(d), state: d.state || "UNKNOWN" };
        }), source: "RiskIntelligence" };
      }
    }
    var CW = global.CryptoWorld;
    if (CW && Array.isArray(CW.RISK_DIMENSIONS) && CW.RISK_DIMENSIONS.length) {
      return { dimensions: CW.RISK_DIMENSIONS.map(function (d) { return { dimension: d, state: "UNKNOWN" }; }),
        source: "CryptoWorld" };
    }
    var OI = global.OpportunityIntelligence;
    if (OI && Array.isArray(OI.RISK_DIMENSIONS) && OI.RISK_DIMENSIONS.length) {
      return { dimensions: OI.RISK_DIMENSIONS.map(function (d) { return { dimension: d, state: "UNKNOWN" }; }),
        source: "OpportunityIntelligence" };
    }
    return null;
  }

  // Finds an opportunity by id (exact first, then substring over the
  // id and the taxonomy / asset refs). Returns { module, opportunity }.

  function findCryptoOpportunity(name) {
    var OI = (global.OpportunityIntelligence &&
      typeof global.OpportunityIntelligence.listOpportunities === "function") ?
      global.OpportunityIntelligence : null;
    if (!OI) return { module: false, opportunity: null };
    var all = [];
    try { all = OI.listOpportunities() || []; } catch (e) { all = []; }
    var needle = String(name || "").trim().toLowerCase();
    var found = null;
    all.forEach(function (o) {
      if (!o || found) return;
      if (String(o.id || "").toLowerCase() === needle) found = o;
    });
    if (!found) {
      all.forEach(function (o) {
        if (!o || found) return;
        var hay = [o.id, o.strategyId, o.typeId, o.majorActivityId,
          o.assetRef && o.assetRef.assetClassId,
          o.assetRef && o.assetRef.chain].join(" ").toLowerCase();
        if (needle && hay.indexOf(needle) !== -1) found = o;
      });
    }
    return { module: true, opportunity: found };
  }

  // Opportunities involving a named asset: the same recorded-only
  // filter the wallet read uses (asset class, chain, strategy, type,
  // major activity, id). None recorded is NO_OPPORTUNITIES, never a
  // fabricated opportunity.

  function cryptoOpportunitiesFor(cmd, asset) {
    var OI = (global.OpportunityIntelligence &&
      typeof global.OpportunityIntelligence.listOpportunities === "function") ?
      global.OpportunityIntelligence : null;
    if (!OI) {
      return result(cmd, false, "NOT_CONNECTED",
        "Opportunity intelligence is not connected, so no opportunities are available — NOT_CONNECTED. No opportunity was invented.");
    }
    var all = [];
    try { all = OI.listOpportunities() || []; } catch (e) { all = []; }
    var needle = String(asset).toLowerCase();
    var matches = all.filter(function (o) {
      if (!o) return false;
      var hay = [
        o.assetRef && o.assetRef.assetClassId,
        o.assetRef && o.assetRef.chain,
        o.strategyId, o.typeId, o.majorActivityId, o.id
      ].join(" ").toLowerCase();
      return hay.indexOf(needle) !== -1;
    });
    if (matches.length === 0) {
      var noneRes = result(cmd, false, "NO_OPPORTUNITIES",
        "No opportunities are recorded involving \u201C" + asset + "\u201D — NO_OPPORTUNITIES. No opportunity was invented.");
      noneRes.asset = asset;
      noneRes.opportunities = [];
      return noneRes;
    }
    var oppLines = matches.map(function (o) {
      var unknown = 0;
      (o.costs || []).forEach(function (c) { if (c && c.state === "UNKNOWN") unknown++; });
      return (o.id || "(no id)") + " — verification: " + (o.verificationStatus || "UNKNOWN") +
        ", freshness: " + (o.freshness || "unknown") +
        ", costs UNKNOWN: " + unknown;
    });
    var oppRes = result(cmd, true, "EXECUTED",
      matches.length + (matches.length === 1 ? " opportunity" : " opportunities") +
      " recorded involving \u201C" + asset + "\u201D: " + oppLines.join("; ") +
      ". Eligibility is not claimed — these are recorded opportunities only, never promised returns.");
    oppRes.asset = asset;
    oppRes.opportunities = matches;
    return oppRes;
  }

  // A money field is UNKNOWN when it is null or undefined; otherwise
  // the sourced amount and currency, never an invented number.

  function cryptoMoneyText(m) {
    if (m === null || m === undefined) return "UNKNOWN";
    if ((typeof m.amount === "number" || typeof m.amount === "string") && m.amount !== "") {
      return m.amount + " " + (m.currency || "");
    }
    return "recorded (no amount)";
  }

  // A truthful one-position explanation from the recorded fields only:
  // references, verification, freshness, and money as UNKNOWN when no
  // sourced value is recorded. Explanation only — never an execution.

  function cryptoPositionText(p) {
    var parts = [];
    parts.push("Position \u201C" + (p.id || "(no id)") + "\u201D");
    parts.push("network: " + (p.networkId || "UNKNOWN"));
    parts.push("assets: " + ((p.assetIds && p.assetIds.length) ? p.assetIds.join(", ") : "none recorded"));
    if (p.protocolId) parts.push("protocol: " + p.protocolId);
    if (p.activityId) parts.push("activity: " + p.activityId);
    if (p.strategyId) parts.push("strategy: " + p.strategyId);
    parts.push("verification: " + (p.verificationStatus || "UNKNOWN"));
    parts.push("freshness: " + (p.freshness || "unknown"));
    parts.push("size: " + cryptoMoneyText(p.size));
    parts.push("current value: " + cryptoMoneyText(p.currentValue));
    parts.push("P&L: " + cryptoMoneyText(p.pnl));
    parts.push("fees: " + cryptoMoneyText(p.fees));
    return parts.join("; ") + ". Explanation only — nothing was executed, and no value was invented.";
  }

  function dispatchKnowledge(cmd, topic, crypto) {
    if (global.EncyclopediaBridge && typeof global.EncyclopediaBridge.answerStructural === "function") {
      var bridged;
      try {
        bridged = global.EncyclopediaBridge.answerStructural(topic);
      } catch (e) {
        return result(cmd, false, "NOT_CONNECTED", "The Encyclopedia bridge could not answer that right now — nothing was invented.");
      }
      if (bridged && typeof bridged.then === "function") {
        // Async bridge: resolve to the same result shape, never a
        // simulated answer. A bridge "no match" (found === false)
        // falls back to saved knowledge before admitting no answer.
        return bridged.then(function (answer) {
          if (answer && answer.found === false) {
            var knownAsync = scoutAnswer(cmd);
            if (knownAsync) return result(cmd, true, "EXECUTED", knownAsync);
          }
          var asyncText = bridgeText(answer);
          if (asyncText) {
            return result(cmd, true, "EXECUTED", asyncText);
          }
          return result(cmd, false, "NOT_EXECUTED",
            "The Encyclopedia has no structural answer for \u201C" + topic + "\u201D yet — nothing was invented.",
            "no answer");
        }).catch(function () {
          return result(cmd, false, "NOT_CONNECTED", "The Encyclopedia bridge could not answer that right now — nothing was invented.");
        });
      }
      if (bridged && typeof bridged === "object" && bridged.found === false) {
        var knownSync = scoutAnswer(cmd);
        if (knownSync) return result(cmd, true, "EXECUTED", knownSync);
      }
      var bridgedText = bridgeText(bridged);
      if (bridgedText) {
        return result(cmd, true, "EXECUTED", bridgedText);
      }
      return result(cmd, false, "NOT_EXECUTED",
        "The Encyclopedia has no structural answer for \u201C" + topic + "\u201D yet — nothing was invented.",
        "no answer");
    }
    var known = scoutAnswer(cmd);
    if (known) return result(cmd, true, "EXECUTED", known);
    if (crypto) {
      return result(cmd, false, "NOT_CONNECTED",
        "The knowledge source is not loaded — the Encyclopedia bridge is not connected, and no saved knowledge answered that, so I have no definition to give and did not invent one.");
    }
    return result(cmd, false, "NOT_CONNECTED",
      "The Encyclopedia bridge is not connected, and no saved knowledge answered that — so I have no answer to give, and I did not invent one.");
  }

  // ---- Wallet commands (Wallet spec W11, step 9) ------------------------
  //
  // Every handler reads only what the real registries hold, through
  // typeof guards, and reports honest empty states. There is no
  // balance source, no asset-holdings source, and no positions source
  // in staging, and no live RPC check — so those reads answer
  // NOT_CONNECTED / UNAVAILABLE / NO_POSITIONS / UNKNOWN, never a
  // fabricated number. Nothing here signs, broadcasts, or executes.

  // Register this sibling's shared names on the namespace.
  SC.cryptoBatchRecords = cryptoBatchRecords;
  SC.cryptoBridgeListFallback = cryptoBridgeListFallback;
  SC.cryptoOpportunitiesFor = cryptoOpportunitiesFor;
  SC.cryptoPositionText = cryptoPositionText;
  SC.cryptoRecordLine = cryptoRecordLine;
  SC.cryptoRecordSummary = cryptoRecordSummary;
  SC.cryptoRiskDimensions = cryptoRiskDimensions;
  SC.cryptoStrategiesUnder = cryptoStrategiesUnder;
  SC.cryptoTypesUnder = cryptoTypesUnder;
  SC.dispatchKnowledge = dispatchKnowledge;
  SC.findCryptoOpportunity = findCryptoOpportunity;
  SC.findCryptoRecord = findCryptoRecord;
})(window);
