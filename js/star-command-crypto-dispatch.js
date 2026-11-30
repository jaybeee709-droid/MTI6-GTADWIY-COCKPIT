/* MTI6-GTADWIY-COCKPIT — Star command: Crypto World dispatch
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
  var CRYPTO_ACTIONS = SC.CRYPTO_ACTIONS;
  var bridgeText = SC.bridgeText;
  var cryptoBatchRecords = SC.cryptoBatchRecords;
  var cryptoBridgeListFallback = SC.cryptoBridgeListFallback;
  var cryptoOpportunitiesFor = SC.cryptoOpportunitiesFor;
  var cryptoPositionText = SC.cryptoPositionText;
  var cryptoRecordLine = SC.cryptoRecordLine;
  var cryptoRecordSummary = SC.cryptoRecordSummary;
  var cryptoRiskDimensions = SC.cryptoRiskDimensions;
  var cryptoStrategiesUnder = SC.cryptoStrategiesUnder;
  var cryptoTypesUnder = SC.cryptoTypesUnder;
  var dispatchKnowledge = SC.dispatchKnowledge;
  var findCryptoOpportunity = SC.findCryptoOpportunity;
  var findCryptoRecord = SC.findCryptoRecord;
  var result = SC.result;

  function dispatchCrypto(cmd) {
    var action = (cmd.parameters && cmd.parameters.cryptoAction) || "";
    var name, records, rec, res;

    if (action === CRYPTO_ACTIONS.EXPLAIN) {
      var topic = (cmd.parameters && cmd.parameters.topic) || cmd.text;
      return dispatchKnowledge(cmd, topic, true);
    }

    if (action === CRYPTO_ACTIONS.TYPES_UNDER) {
      name = (cmd.parameters && cmd.parameters.activity) || null;
      if (!name) {
        return result(cmd, false, "NEEDS_REVIEW",
          "No Major Activity was named, so I did not guess which one — say which Major Activity, for example \u201Cshow types under asset lending\u201D.",
          "ambiguous");
      }
      records = cryptoBatchRecords();
      if (!records) {
        var fbTypes = cryptoBridgeListFallback(cmd, "types", name, "NO_SUCH_ACTIVITY", "Major Activity");
        if (fbTypes) return fbTypes;
        return result(cmd, false, "NOT_CONNECTED",
          "The Encyclopedia is not loaded — no canonical records are available, so no Types were listed and none were invented.");
      }
      rec = findCryptoRecord(records, name, ["MAJOR_ACTIVITY", "FAMILY"]);
      if (!rec || rec.level !== "MAJOR_ACTIVITY") {
        var notMajor = rec ? (" \u201C" + rec.title + "\u201D is a " + (rec.level || "record") +
          ", not a Major Activity, so no Types belong under it.") : "";
        var noAct = result(cmd, false, "NO_SUCH_ACTIVITY",
          "No Major Activity called \u201C" + name + "\u201D is in the loaded Encyclopedia — NO_SUCH_ACTIVITY." +
          notMajor + " No Types were invented.",
          "no such activity");
        noAct.activity = name;
        return noAct;
      }
      var t = cryptoTypesUnder(rec.id);
      if (!t) {
        return result(cmd, false, "NOT_CONNECTED",
          "The Encyclopedia is not loaded — no canonical records are available, so no Types were listed and none were invented.");
      }
      var types = t.types || [];
      res = result(cmd, true, "EXECUTED",
        cryptoRecordLine(rec) + " has " + types.length + " recorded Type(s)" +
        (types.length ? ": " + types.map(cryptoRecordLine).join("; ") : " — none recorded, not a guess.") +
        ". Every imported record is UNVERIFIED until it meets the verification requirements; imported is not verified.");
      res.majorActivity = { id: rec.id, title: rec.title };
      res.types = types.map(cryptoRecordSummary);
      res.source = t.source;
      return res;
    }

    if (action === CRYPTO_ACTIONS.STRATEGIES_UNDER) {
      name = (cmd.parameters && cmd.parameters.type) || null;
      if (!name) {
        return result(cmd, false, "NEEDS_REVIEW",
          "No Type was named, so I did not guess which one — say which Type, for example \u201Cshow strategies under curated lending vault\u201D.",
          "ambiguous");
      }
      records = cryptoBatchRecords();
      if (!records) {
        var fbStrategies = cryptoBridgeListFallback(cmd, "strategies", name, "NO_SUCH_TYPE", "Type");
        if (fbStrategies) return fbStrategies;
        return result(cmd, false, "NOT_CONNECTED",
          "The Encyclopedia is not loaded — no canonical records are available, so no Strategies were listed and none were invented.");
      }
      rec = findCryptoRecord(records, name, ["TYPE", "MAJOR_ACTIVITY"]);
      if (!rec || rec.level !== "TYPE") {
        var notType = rec ? (" \u201C" + rec.title + "\u201D is a " + (rec.level || "record") +
          ", not a Type, so no Strategies belong under it.") : "";
        var noType = result(cmd, false, "NO_SUCH_TYPE",
          "No Type called \u201C" + name + "\u201D is in the loaded Encyclopedia — NO_SUCH_TYPE." +
          notType + " No Strategies were invented.",
          "no such type");
        noType.type = name;
        return noType;
      }
      var s = cryptoStrategiesUnder(rec.id);
      if (!s) {
        return result(cmd, false, "NOT_CONNECTED",
          "The Encyclopedia is not loaded — no canonical records are available, so no Strategies were listed and none were invented.");
      }
      var strategies = s.strategies || [];
      res = result(cmd, true, "EXECUTED",
        cryptoRecordLine(rec) + " has " + strategies.length + " recorded Strategie(s)" +
        (strategies.length ? ": " + strategies.map(cryptoRecordLine).join("; ") : " — none recorded, not a guess.") +
        ". Every imported record is UNVERIFIED until it meets the verification requirements; imported is not verified.");
      res.type = { id: rec.id, title: rec.title };
      res.strategies = strategies.map(cryptoRecordSummary);
      res.source = s.source;
      return res;
    }

    if (action === CRYPTO_ACTIONS.ASSET_NETWORK) {
      var asset = (cmd.parameters && cmd.parameters.asset) || null;
      if (!asset) {
        return result(cmd, false, "NEEDS_REVIEW",
          "No asset was named — \u201Cthis asset\u201D names no asset on its own, so I did not guess which one. Say which asset, for example \u201Cwhat network is SOL on\u201D.",
          "ambiguous");
      }
      // AssetIntelligence classifies asset descriptors, not networks:
      // a bare ticker alone never identifies an asset, so a class
      // lookup here honestly returns UNKNOWN. The network itself is
      // resolved from NetworkIntelligence's structural example
      // networks, by native-asset ticker or network name — never
      // guessed.
      var assetClass = "UNKNOWN";
      var AI = global.AssetIntelligence;
      if (AI && typeof AI.classify === "function") {
        try {
          var classified = AI.classify({ ticker: asset });
          if (classified && classified.classId) assetClass = classified.classId;
        } catch (e) {}
      }
      var NI = global.NetworkIntelligence;
      if (!NI || !Array.isArray(NI.EXAMPLE_NETWORKS)) {
        var ncRes = result(cmd, false, "NOT_CONNECTED",
          "Network intelligence is not connected, so the network for \u201C" + asset + "\u201D is UNKNOWN — NOT_CONNECTED. No network was guessed.");
        ncRes.asset = asset;
        ncRes.assetClass = assetClass;
        ncRes.network = null;
        return ncRes;
      }
      var needle = String(asset).toLowerCase();
      var net = null;
      NI.EXAMPLE_NETWORKS.forEach(function (n) {
        if (!n || net) return;
        var ticker = n.nativeAsset && n.nativeAsset.ticker ? String(n.nativeAsset.ticker).toLowerCase() : "";
        if (ticker && ticker === needle) net = n;
        else if (String(n.name || "").toLowerCase() === needle) net = n;
        else if (String(n.id || "").toLowerCase() === needle) net = n;
      });
      if (!net) {
        var unkRes = result(cmd, false, "UNKNOWN",
          "No network is recorded for \u201C" + asset + "\u201D — UNKNOWN. The asset is not in the network registry, so no network was guessed.",
          "unknown asset");
        unkRes.asset = asset;
        unkRes.assetClass = assetClass;
        unkRes.network = null;
        return unkRes;
      }
      var netRes = result(cmd, true, "EXECUTED",
        "\u201C" + asset + "\u201D is the native asset of " + net.name + " (" + net.id + "). " +
        "Network verification: " + (net.verificationStatus || "UNKNOWN") +
        " — this is a structural example network, not a live holding and not a live network check. " +
        "Asset class: " + assetClass + " (a ticker alone never identifies an asset).");
      netRes.asset = asset;
      netRes.assetClass = assetClass;
      netRes.network = { id: net.id, name: net.name, verificationStatus: net.verificationStatus || "UNKNOWN" };
      return netRes;
    }

    if (action === CRYPTO_ACTIONS.POSITION) {
      var PI = global.PositionIntelligence;
      if (!PI) {
        return result(cmd, false, "NOT_CONNECTED",
          "Position intelligence is not connected — no positions are recorded, so there is nothing to explain — NOT_CONNECTED. No position was invented.");
      }
      // A position module, if one is loaded, is read only through the
      // shapes it offers: a named position by id, otherwise the
      // recorded list (one recorded position explains itself; several
      // unnamed ones ask which was meant). Money is UNKNOWN when no
      // sourced value is recorded — never an invented number.
      try {
        var posSubject = (cmd.parameters && cmd.parameters.position) || null;
        if (posSubject && typeof PI.getPosition === "function") {
          var one = PI.getPosition(posSubject);
          if (one) {
            var oneRes = result(cmd, true, "EXECUTED", cryptoPositionText(one));
            oneRes.position = one;
            return oneRes;
          }
          var noPos = result(cmd, false, "NO_SUCH_POSITION",
            "No position called \u201C" + posSubject + "\u201D is recorded — NO_SUCH_POSITION. No position was invented.",
            "no such position");
          noPos.position = posSubject;
          return noPos;
        }
        if (typeof PI.listPositions === "function") {
          var positions = PI.listPositions() || [];
          if (!positions.length) {
            return result(cmd, false, "NO_POSITIONS",
              "No positions are recorded — NO_POSITIONS. No position was invented.");
          }
          if (positions.length === 1) {
            var onlyRes = result(cmd, true, "EXECUTED", cryptoPositionText(positions[0]));
            onlyRes.position = positions[0];
            return onlyRes;
          }
          return result(cmd, false, "NEEDS_REVIEW",
            positions.length + " positions are recorded and none was named, so I did not guess which to explain — say which position, for example \u201Cexplain position " + (positions[0].id || "") + "\u201D.",
            "ambiguous");
        }
        if (typeof PI.explainPosition === "function") {
          var explained = PI.explainPosition(posSubject);
          var explainedText = bridgeText(explained);
          if (explainedText) return result(cmd, true, "EXECUTED", explainedText);
        }
      } catch (e) {}
      return result(cmd, false, "NOT_CONNECTED",
        "Position intelligence is loaded but offered no explanation for that position — UNKNOWN. No position was invented.");
    }

    if (action === CRYPTO_ACTIONS.OPPORTUNITIES) {
      var oppAsset = (cmd.parameters && cmd.parameters.asset) || null;
      if (!oppAsset) {
        return result(cmd, false, "NEEDS_REVIEW",
          "No asset was named, so no opportunities can be matched — name an asset, for example \u201Cshow opportunities involving SOL\u201D. No opportunity was invented.",
          "ambiguous");
      }
      return cryptoOpportunitiesFor(cmd, oppAsset);
    }

    if (action === CRYPTO_ACTIONS.RISK_COMPARE) {
      var dims = cryptoRiskDimensions();
      if (!dims) {
        return result(cmd, false, "NOT_CONNECTED",
          "Risk intelligence is not connected and no canonical risk dimensions are loaded, so no risk comparison is available — NOT_CONNECTED. No risk score was invented.");
      }
      var riskRes = result(cmd, true, "EXECUTED",
        "Risk comparison — each dimension is listed separately with its own state; no single score is given, because risk is never one unexplained number: " +
        dims.dimensions.map(function (d) { return d.dimension + ": " + d.state; }).join("; ") +
        ". Source: " + dims.source + ". All states are as recorded — nothing here is a safety claim, and nothing was executed.");
      riskRes.dimensions = dims.dimensions;
      riskRes.source = dims.source;
      return riskRes;
    }

    if (action === CRYPTO_ACTIONS.BLOCKED_REASONS) {
      var oppName = (cmd.parameters && cmd.parameters.opportunity) || null;
      if (!oppName) {
        return result(cmd, false, "NEEDS_REVIEW",
          "No opportunity was named, so I did not guess which one is blocked — say which opportunity, for example \u201Cwhy is <opportunity id> blocked\u201D.",
          "ambiguous");
      }
      var foundOpp = findCryptoOpportunity(oppName);
      if (!foundOpp.module) {
        return result(cmd, false, "NOT_CONNECTED",
          "Opportunity intelligence is not connected, so no opportunity can be checked — NOT_CONNECTED. Nothing was invented.");
      }
      if (!foundOpp.opportunity) {
        var noOpp = result(cmd, false, "NO_SUCH_OPPORTUNITY",
          "No opportunity called \u201C" + oppName + "\u201D is recorded — NO_SUCH_OPPORTUNITY. No blocking reason was invented.",
          "no such opportunity");
        noOpp.opportunity = oppName;
        return noOpp;
      }
      var o = foundOpp.opportunity;
      var reasons = [];
      var verification = o.verificationStatus || "UNKNOWN";
      if (verification !== "VERIFIED") {
        reasons.push("Verification is " + verification + " — the opportunity is not verified, so it is not treated as actionable.");
      } else {
        reasons.push("Verification is VERIFIED — that alone does not make it executable; execution is disabled in this build.");
      }
      var freshness = o.freshness || "unknown";
      if (freshness === "fresh") {
        reasons.push("Freshness is fresh.");
      } else {
        reasons.push("Freshness is " + freshness + " — the record is not confirmed current.");
      }
      var reqs = (o.qualification && o.qualification.requirements) || [];
      var accessNotes = o.qualification && o.qualification.accessNotes;
      if (reqs.length) {
        reasons.push("Eligibility requirements recorded: " + reqs.join("; ") + ". Eligibility is not claimed met — the requirements are only listed.");
      } else {
        reasons.push("Eligibility: no requirements are recorded, so eligibility is UNKNOWN, not established." +
          (accessNotes ? " Access notes: " + accessNotes : ""));
      }
      var TM = global.TreasuryMandates;
      if (TM && typeof TM.summary === "function") {
        try {
          var sum = TM.summary();
          reasons.push("Mandate state: " + (sum ? sum.totalMandates : 0) + " mandate(s) recorded, " +
            (sum ? sum.activeMandates : 0) + " ACTIVE. No mandate in this build authorizes execution.");
        } catch (e) {
          reasons.push("Mandate state: UNKNOWN — the mandate summary could not be read.");
        }
      } else {
        reasons.push("Mandate state: UNKNOWN — no mandate source is connected.");
      }
      reasons.push("Execution is disabled in this build (EXECUTION_DISABLED) — a blocked-or-not answer never becomes an execution.");
      var blockedRes = result(cmd, true, "EXECUTED",
        "Why \u201C" + (o.id || oppName) + "\u201D is not treated as actionable: " + reasons.join(" "));
      blockedRes.opportunity = o;
      blockedRes.blockedReasons = reasons;
      return blockedRes;
    }

    if (action === CRYPTO_ACTIONS.BOT_ASSIGNMENTS) {
      var subject = (cmd.parameters && cmd.parameters.subject) || null;
      var CBA = global.CryptoBotAssignments;
      if (CBA) {
        var assigned = null;
        try {
          if (typeof CBA.assignmentsFor === "function") {
            assigned = CBA.assignmentsFor(subject);
          } else if (typeof CBA.listAssignments === "function") {
            assigned = subject ? CBA.listAssignments({ subjectId: subject }) : CBA.listAssignments();
          }
        } catch (e) { assigned = null; }
        if (Array.isArray(assigned)) {
          var lines = assigned.map(function (a) {
            if (!a) return "(unnamed)";
            return (a.principalId || a.workerId || a.botId || a.id || "(unnamed)") +
              " — role " + (a.roleId || "unknown") + ", status " + (a.status || "UNKNOWN");
          });
          var cbaRes = result(cmd, true, "EXECUTED",
            assigned.length ?
              "Bot assignments for \u201C" + (subject || "this") + "\u201D: " + lines.join("; ") + ". No bot was started and nothing was changed." :
              "No bots are assigned to \u201C" + (subject || "this") + "\u201D — none recorded, not a guess. No bot was started and nothing was changed.");
          cbaRes.subject = subject;
          cbaRes.assignments = assigned;
          return cbaRes;
        }
      }
      // A named opportunity may carry a worker assignment in
      // OpportunityIntelligence; that is the only per-subject
      // assignment record that exists in staging.
      if (subject) {
        var fo = findCryptoOpportunity(subject);
        if (fo.module && fo.opportunity) {
          var OI3 = global.OpportunityIntelligence;
          var workerStatus = "UNASSIGNED";
          try {
            if (typeof OI3.workerStatus === "function") workerStatus = OI3.workerStatus(fo.opportunity);
          } catch (e) {}
          var wa = fo.opportunity.workerAssignment || null;
          var botRes = result(cmd, true, "EXECUTED",
            "Bot assignments for \u201C" + (fo.opportunity.id || subject) + "\u201D: worker status " + workerStatus +
            (wa && wa.workerId ? " — assigned worker " + wa.workerId + " (source: " + (wa.source || "unknown") + ")." :
              " — no worker is assigned.") +
            " No bot was started and nothing was changed.");
          botRes.subject = subject;
          botRes.opportunityId = fo.opportunity.id;
          botRes.workerStatus = workerStatus;
          botRes.workerAssignment = wa;
          return botRes;
        }
      }
      return result(cmd, false, "NOT_CONNECTED",
        "No bot-assignment source is connected — NOT_CONNECTED. No bots are claimed to be analyzing anything, and no worker was invented." +
        (subject ? " (Subject: \u201C" + subject + "\u201D.)" : ""));
    }

    return result(cmd, false, "NOT_EXECUTED",
      "That crypto request was recognised but has no handler, so nothing was run.",
      "unsupported intent");
  }

  // Register this sibling's shared names on the namespace.
  SC.dispatchCrypto = dispatchCrypto;
})(window);
