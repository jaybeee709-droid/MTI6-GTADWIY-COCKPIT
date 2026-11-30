/* MTI6-GTADWIY-COCKPIT — Opportunity Intelligence: eligibility checks
 * Part of the js/opportunity-intelligence.js split. Classic script, no import/export:
 * loaded before js/opportunity-intelligence.js in sw.js APP_SHELL order. Registers its
 * functions on the shared window.__MTI6OpportunityIntelligence namespace (OP); the
 * barrel assembles the public surface (global.OpportunityIntelligence (api object)). Move-only split —
 * no behavior change. See js/opportunity-intelligence.js for the file header.
 */

(function (global) {
  "use strict";
  var OP = global.__MTI6OpportunityIntelligence = global.__MTI6OpportunityIntelligence || {};

  // Shared names defined by earlier siblings (aliases; the
  // definitions live on the shared namespace).
  var FRESH_DAYS = OP.FRESH_DAYS;
  var WALLET_STATE_ORDER = OP.WALLET_STATE_ORDER;
  var findStoredIndex = OP.findStoredIndex;
  var hasSourcedValue = OP.hasSourcedValue;
  var isNonEmptyString = OP.isNonEmptyString;
  var normalizeOpportunity = OP.normalizeOpportunity;
  var nowIso = OP.nowIso;
  var opportunities = OP.opportunities;
  var resolveOpportunity = OP.resolveOpportunity;

  function walletAtLeast(state, minimum) {
    var WI = global.WalletIntelligence;
    if (WI && typeof WI.stateAtLeast === "function") {
      try { return WI.stateAtLeast(state, minimum); } catch (e) { /* fall through */ }
    }
    if (typeof WALLET_STATE_ORDER[state] !== "number") return false;
    if (typeof WALLET_STATE_ORDER[minimum] !== "number") return false;
    return WALLET_STATE_ORDER[state] >= WALLET_STATE_ORDER[minimum];
  }

  function checkEligibility(opportunityId, context) {
    var ctx = (context && typeof context === "object") ? context : {};
    var checkedAt = nowIso();
    var idx = findStoredIndex(opportunityId);
    if (idx === -1) {
      return { opportunityId: String(opportunityId), checkedAt: checkedAt,
        eligibility: "UNKNOWN",
        reasons: ["Opportunity \"" + String(opportunityId) + "\" was not found: no eligibility check could be performed."],
        evidence: [{ check: "opportunity", status: "UNKNOWN",
          detail: "No stored opportunity matches id \"" + String(opportunityId) + "\".",
          source: "none" }] };
    }
    var op = normalizeOpportunity(opportunities[idx]);
    var evidence = [];
    function ev(check, status, detail, source) {
      evidence.push({ check: check, status: status, detail: detail, source: source });
      return status;
    }

    // Structural checks: network, asset, taxonomy spine. These decide
    // whether the opportunity is applicable at all.
    var structuralUnknown = false;
    var anyFail = false;
    var anyUnknown = false;
    function note(status) {
      if (status === "FAIL") anyFail = true;
      if (status === "UNKNOWN" || status === "NOT_CONNECTED") anyUnknown = true;
    }

    // Network: the caller's network must match the opportunity's
    // network, and the registry must know the network.
    var netStatus;
    if (!isNonEmptyString(ctx.networkId)) {
      netStatus = ev("network", "UNKNOWN",
        "No networkId was supplied, so the opportunity's network \"" +
        op.networkRef.networkId + "\" could not be checked against a wallet or account.",
        "none");
    } else if (ctx.networkId !== op.networkRef.networkId) {
      netStatus = ev("network", "FAIL",
        "Network mismatch: the opportunity is on \"" + op.networkRef.networkId +
        "\" but the supplied network is \"" + ctx.networkId + "\".",
        "caller context vs opportunity record");
    } else {
      var NI = global.NetworkIntelligence;
      var netFound = null;
      if (NI && typeof NI.getExampleNetwork === "function") {
        try { netFound = NI.getExampleNetwork(ctx.networkId); } catch (e) { netFound = null; }
      }
      if (!netFound && NI && Array.isArray(NI.EXAMPLE_NETWORKS)) {
        NI.EXAMPLE_NETWORKS.forEach(function (n) {
          if (n && n.id === ctx.networkId) netFound = n;
        });
      }
      if (netFound) {
        netStatus = ev("network", "PASS",
          "Network \"" + ctx.networkId + "\" matches the opportunity and exists in NetworkIntelligence.",
          "NetworkIntelligence registry");
      } else if (NI) {
        netStatus = ev("network", "FAIL",
          "Network \"" + ctx.networkId + "\" matches the opportunity but does not exist in NetworkIntelligence.",
          "NetworkIntelligence registry");
      } else {
        netStatus = ev("network", "UNKNOWN",
          "Network \"" + ctx.networkId + "\" matches the opportunity, but NetworkIntelligence is not loaded so the network was not confirmed.",
          "none");
      }
    }
    note(netStatus);
    if (netStatus === "UNKNOWN" || netStatus === "NOT_CONNECTED") structuralUnknown = true;

    // Asset: the caller's asset must match the opportunity's asset
    // class, and the registry must know the class. Matching an asset
    // is a structural fact only — it never implies eligibility.
    var assetStatus;
    if (!isNonEmptyString(ctx.assetId)) {
      assetStatus = ev("asset", "UNKNOWN",
        "No assetId was supplied, so the opportunity's asset class \"" +
        op.assetRef.assetClassId + "\" could not be checked.",
        "none");
    } else if (ctx.assetId !== op.assetRef.assetClassId) {
      assetStatus = ev("asset", "FAIL",
        "Asset mismatch: the opportunity is for asset class \"" + op.assetRef.assetClassId +
        "\" but the supplied asset is \"" + ctx.assetId + "\".",
        "caller context vs opportunity record");
    } else {
      var AI = global.AssetIntelligence;
      var cls = null;
      if (AI && typeof AI.getClass === "function") {
        try { cls = AI.getClass(ctx.assetId); } catch (e) { cls = null; }
      }
      if (cls) {
        assetStatus = ev("asset", "PASS",
          "Asset class \"" + ctx.assetId + "\" matches the opportunity and exists in AssetIntelligence.",
          "AssetIntelligence registry");
      } else if (AI) {
        assetStatus = ev("asset", "FAIL",
          "Asset class \"" + ctx.assetId + "\" matches the opportunity but does not exist in AssetIntelligence.",
          "AssetIntelligence registry");
      } else {
        assetStatus = ev("asset", "UNKNOWN",
          "Asset class \"" + ctx.assetId + "\" matches the opportunity, but AssetIntelligence is not loaded so the class was not confirmed.",
          "none");
      }
    }
    note(assetStatus);
    if (assetStatus === "UNKNOWN" || assetStatus === "NOT_CONNECTED") structuralUnknown = true;

    // Taxonomy spine: Major Activity -> Type -> Strategy with
    // parentage, via the same resolution the module already performs.
    var resolved = resolveOpportunity(op);
    var spineStatus;
    var spineNotConnected = resolved.resolved.asset.status === "NOT_CONNECTED" ||
      resolved.resolved.network.status === "NOT_CONNECTED" ||
      resolved.resolved.encyclopedia.majorActivity.status === "NOT_CONNECTED" ||
      resolved.resolved.encyclopedia.type.status === "NOT_CONNECTED" ||
      resolved.resolved.encyclopedia.strategy.status === "NOT_CONNECTED";
    if (spineNotConnected) {
      spineStatus = ev("taxonomy", "UNKNOWN",
        "The encyclopedia spine could not be checked: " + resolved.errors.join(" "),
        "none");
    } else if (resolved.ok) {
      spineStatus = ev("taxonomy", "PASS",
        "Major Activity, Type, and Strategy exist in the encyclopedia with correct parentage.",
        resolved.resolved.encyclopedia.source || "EncyclopediaBridge");
    } else {
      spineStatus = ev("taxonomy", "FAIL",
        "Taxonomy spine check failed: " + resolved.errors.join(" "),
        "EncyclopediaBridge");
    }
    note(spineStatus);
    if (spineStatus === "UNKNOWN" || spineStatus === "NOT_CONNECTED") structuralUnknown = true;

    // Wallet: the wallet must exist, be at least CONNECTED, and list
    // the opportunity's network among its chains (when it records
    // chains at all). A wallet that merely holds the asset proves
    // nothing about the opportunity.
    var walletStatus;
    var WI = global.WalletIntelligence;
    if (!isNonEmptyString(ctx.walletId)) {
      walletStatus = ev("wallet", "UNKNOWN",
        "No walletId was supplied, so no wallet could be checked.",
        "none");
    } else if (!WI || typeof WI.getWallet !== "function") {
      walletStatus = ev("wallet", "UNKNOWN",
        "WalletIntelligence is not loaded, so wallet \"" + ctx.walletId + "\" was not checked.",
        "none");
    } else {
      var wallet = null;
      try { wallet = WI.getWallet(ctx.walletId); } catch (e) { wallet = null; }
      if (!wallet) {
        walletStatus = ev("wallet", "FAIL",
          "Wallet \"" + ctx.walletId + "\" was not found.",
          "WalletIntelligence registry");
      } else if (!walletAtLeast(wallet.state, "CONNECTED")) {
        walletStatus = ev("wallet", "FAIL",
          "Wallet \"" + ctx.walletId + "\" is " + wallet.state +
          ": a wallet must be at least CONNECTED for eligibility.",
          "WalletIntelligence registry");
      } else if (Array.isArray(wallet.chains) && wallet.chains.length > 0 &&
          wallet.chains.indexOf(op.networkRef.networkId) === -1) {
        walletStatus = ev("wallet", "FAIL",
          "Wallet \"" + ctx.walletId + "\" (" + wallet.state + ") does not list network \"" +
          op.networkRef.networkId + "\" among its chains.",
          "WalletIntelligence registry");
      } else if (Array.isArray(wallet.chains) && wallet.chains.length === 0) {
        walletStatus = ev("wallet", "UNKNOWN",
          "Wallet \"" + ctx.walletId + "\" is " + wallet.state +
          " but records no chains, so network support could not be confirmed.",
          "WalletIntelligence registry");
      } else {
        walletStatus = ev("wallet", "PASS",
          "Wallet \"" + ctx.walletId + "\" is " + wallet.state +
          " and lists network \"" + op.networkRef.networkId + "\".",
          "WalletIntelligence registry");
      }
    }
    note(walletStatus);

    // Amount: a supplied, finite, non-negative amount is evidence;
    // a missing amount is unknown, never zero.
    var amountStatus;
    if (ctx.amount === undefined || ctx.amount === null) {
      amountStatus = ev("amount", "UNKNOWN",
        "No amount was supplied, so no amount check could be performed.",
        "none");
    } else if (typeof ctx.amount !== "number" || !isFinite(ctx.amount) || ctx.amount < 0) {
      amountStatus = ev("amount", "FAIL",
        "Supplied amount is not a finite non-negative number: " + String(ctx.amount) + ".",
        "caller context");
    } else {
      amountStatus = ev("amount", "PASS",
        "Amount " + ctx.amount + " was supplied for the check.",
        "caller context");
    }
    note(amountStatus);

    // Protocol: a protocol name with a source is evidence; no
    // protocol recorded is missing evidence, not a pass.
    var protocolStatus = isNonEmptyString(op.protocolRef.name) &&
        isNonEmptyString(op.protocolRef.source) ?
      ev("protocol", "PASS",
        "Protocol \"" + op.protocolRef.name + "\" recorded with source \"" + op.protocolRef.source + "\".",
        op.protocolRef.source) :
      ev("protocol", "UNKNOWN",
        "No protocol is recorded for this opportunity, so protocol eligibility could not be checked.",
        "none");
    note(protocolStatus);

    // Capability: qualification requirements are strings, not
    // verified capabilities. No requirements recorded passes; any
    // recorded requirement is unverified evidence.
    var capabilityStatus = op.qualification.requirements.length === 0 ?
      ev("capability", "PASS",
        "No capability requirements are recorded for this opportunity.",
        "opportunity record") :
      ev("capability", "UNKNOWN",
        "Capability requirements are recorded (" +
        op.qualification.requirements.join("; ") +
        ") but were not verified against wallet evidence.",
        "opportunity record");
    note(capabilityStatus);

    // Access: KYC status supplied by the caller is the evidence.
    // A verified KYC status passes when the opportunity records no
    // restriction; a rejected/denied status fails; anything else is
    // unknown. Jurisdiction is recorded as context only — the
    // opportunity carries no jurisdiction allowlist to check it
    // against, so it is never guessed.
    if (isNonEmptyString(ctx.jurisdiction)) {
      ev("jurisdiction", "INFO",
        "Jurisdiction \"" + ctx.jurisdiction + "\" was supplied; no jurisdiction restriction is recorded on the opportunity, so it was not checked against one.",
        "caller context");
    }
    if (isNonEmptyString(ctx.accountId)) {
      ev("account", "INFO",
        "Account \"" + ctx.accountId + "\" was supplied as context; no account registry is loaded, so it was not checked.",
        "caller context");
    }
    var kyc = typeof ctx.kycStatus === "string" ? ctx.kycStatus.trim().toUpperCase() : "";
    var accessStatus;
    if (kyc === "VERIFIED") {
      accessStatus = ev("access", "PASS",
        "KYC status VERIFIED was supplied and the opportunity records no access restriction.",
        "caller context");
    } else if (kyc === "REJECTED" || kyc === "DENIED" || kyc === "BLOCKED" || kyc === "FAILED") {
      accessStatus = ev("access", "FAIL",
        "KYC status " + kyc + " was supplied: access is not eligible.",
        "caller context");
    } else {
      accessStatus = ev("access", "UNKNOWN",
        "No usable KYC status was supplied, so access could not be checked.",
        "none");
    }
    note(accessStatus);

    // Liquidity: a sourced liquidity record is evidence; anything
    // else is missing evidence.
    var liquidityStatus = hasSourcedValue(op.liquidity) ?
      ev("liquidity", "PASS",
        "Liquidity " + op.liquidity.value + " " + op.liquidity.currency +
        " recorded with source \"" + op.liquidity.source + "\".",
        op.liquidity.source) :
      ev("liquidity", "UNKNOWN",
        "No sourced liquidity is recorded for this opportunity.",
        "none");
    note(liquidityStatus);

    // Fees: every recorded cost must be sourced. Any UNKNOWN cost,
    // or no costs at all, is missing fee evidence.
    var feesStatus;
    if (op.costs.length === 0) {
      feesStatus = ev("fees", "UNKNOWN",
        "No costs are recorded for this opportunity, so fees could not be checked.",
        "none");
    } else {
      var unknownFeeKinds = [];
      op.costs.forEach(function (c) {
        if (c.value === undefined) unknownFeeKinds.push(c.kind);
      });
      feesStatus = unknownFeeKinds.length === 0 ?
        ev("fees", "PASS",
          "All " + op.costs.length + " recorded cost(s) are sourced with currency, source, and checkedAt.",
          "opportunity record") :
        ev("fees", "UNKNOWN",
          "Fee evidence is incomplete: UNKNOWN cost kind(s): " + unknownFeeKinds.join(", ") + ".",
          "opportunity record");
    }
    note(feesStatus);

    // Risk: recorded risk dimensions are evidence. When
    // RiskIntelligence is loaded it is named as the risk source;
    // when it is absent that is recorded too — risk is never
    // assessed from nothing.
    var RI = global.RiskIntelligence;
    var riskStatus;
    if (op.risks.length === 0) {
      riskStatus = ev("risk", "UNKNOWN",
        "No risk dimensions are recorded for this opportunity" +
        (RI ? "." : " and RiskIntelligence is not loaded."),
        RI ? "RiskIntelligence" : "none");
    } else {
      riskStatus = ev("risk", "PASS",
        op.risks.length + " risk dimension(s) recorded: " +
        op.risks.map(function (r) { return r.dimension; }).join("; ") +
        (RI ? " (RiskIntelligence loaded)." : " (RiskIntelligence not loaded; recorded dimensions used)."),
        RI ? "RiskIntelligence" : "opportunity record");
    }
    note(riskStatus);

    // Freshness: only fresh data passes. Aging, stale, or unknown
    // age is missing current evidence, not a failure of the
    // opportunity itself.
    var freshnessStatus = op.freshness === "fresh" ?
      ev("freshness", "PASS",
        "Opportunity data is fresh (checked within " + FRESH_DAYS + " days).",
        "opportunity record") :
      ev("freshness", "UNKNOWN",
        "Opportunity data freshness is \"" + op.freshness + "\": current evidence is missing.",
        "opportunity record");
    note(freshnessStatus);

    // Verification: only VERIFIED or LIVE passes. Anything else is
    // unproven, never a pass.
    var verificationStatus = (op.verificationStatus === "VERIFIED" ||
        op.verificationStatus === "LIVE") ?
      ev("verification", "PASS",
        "Opportunity verification status is " + op.verificationStatus + ".",
        "opportunity record") :
      ev("verification", "UNKNOWN",
        "Opportunity verification status is " + op.verificationStatus + ": not verified.",
        "opportunity record");
    note(verificationStatus);

    // Verdict.
    var reasons = [];
    var eligibility;
    if (anyFail) {
      eligibility = "NOT_ELIGIBLE";
      evidence.forEach(function (e) {
        if (e.status === "FAIL") {
          reasons.push("Check \"" + e.check + "\" failed: " + e.detail);
        }
      });
    } else if (structuralUnknown) {
      eligibility = "UNKNOWN";
      evidence.forEach(function (e) {
        if ((e.check === "network" || e.check === "asset" || e.check === "taxonomy") &&
            (e.status === "UNKNOWN" || e.status === "NOT_CONNECTED")) {
          reasons.push("Check \"" + e.check + "\" has no evidence: " + e.detail);
        }
      });
      if (!reasons.length) {
        reasons.push("A required structural check has no evidence, so eligibility is UNKNOWN (never guessed).");
      }
    } else if (anyUnknown) {
      eligibility = "POSSIBLE";
      evidence.forEach(function (e) {
        if (e.status === "UNKNOWN" || e.status === "NOT_CONNECTED") {
          reasons.push("Check \"" + e.check + "\" has no evidence: " + e.detail);
        }
      });
      reasons.push("The opportunity is structurally applicable (network, asset, and taxonomy match), but eligibility evidence is incomplete.");
    } else {
      eligibility = "ELIGIBLE";
    }

    return { opportunityId: op.id, checkedAt: checkedAt,
      eligibility: eligibility, reasons: reasons, evidence: evidence };
  }

  // ---- Simulator integration (§99-19) -------------------------------------
  // A simulation is a SIMULATION record, never an execution and never
  // real accounting. Costs come from CostIntelligence when it is
  // loaded (defensive: only called when a function exists, inside a
  // guard), else UNKNOWN — never zero, never invented. Risk comes
  // from RiskIntelligence when loaded, else UNKNOWN. Prices come from
  // the opportunity's recorded prices or UNKNOWN, never invented. A
  // simulated gain never appears in real Earnings/Positions
  // accounting: the record carries accountingScope
  // "SIMULATION_ONLY". Creating a simulation advances the
  // opportunity's pipeline to SIMULATED — the only way that stage is
  // reached.

  // Register this sibling's shared names on the namespace.
  OP.checkEligibility = checkEligibility;
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this));
