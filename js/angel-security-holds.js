/* MTI6-GTADWIY-COCKPIT — Angel Security: STAR watch rules, remediations, security holds, summary
 * Part of the js/angel-security.js split. Classic script, no import/export:
 * loaded before js/angel-security.js in sw.js APP_SHELL order. Registers its
 * functions on the shared window.__MTI6AngelSecurity namespace (AN); the
 * barrel assembles the public surface (global.AngelSecurity (object literal)). Move-only split —
 * no behavior change. See js/angel-security.js for the file header.
 */

(function (global) {
  "use strict";
  var AN = global.__MTI6AngelSecurity = global.__MTI6AngelSecurity || {};

  // Shared names defined by earlier siblings (aliases; the
  // definitions live on the shared namespace).
  var ALERT_STATES = AN.ALERT_STATES;
  var DOMAINS = AN.DOMAINS;
  var FINANCIAL_RE = AN.FINANCIAL_RE;
  var MAX_HOLDS = AN.MAX_HOLDS;
  var MAX_REMEDIATIONS = AN.MAX_REMEDIATIONS;
  var SEVERITIES = AN.SEVERITIES;
  var clone = AN.clone;
  var createAlert = AN.createAlert;
  var findSecretField = AN.findSecretField;
  var getAlert = AN.getAlert;
  var isNonEmptyString = AN.isNonEmptyString;
  var loadAll = AN.loadAll;
  var newId = AN.newId;
  var nowIso = AN.nowIso;
  var persistAll = AN.persistAll;
  var recordResolution = AN.recordResolution;
  var reportSignal = AN.reportSignal;

  var STAR_WATCH_RULES = [
    { alertClass: "AUTHORITY_ESCALATION", severity: "CRITICAL", label: "privilege escalation / mandate violation", patterns: [/privilege.{0,30}escalat/, /escalat.{0,30}privilege/, /grant.{0,30}(admin|owner|root)/, /assume owner/, /become owner/, /owner authority/, /elevate.{0,30}(privilege|permission|role|authority)/, /mandate.{0,30}(violat|breach|exceed)/, /exceed.{0,30}mandate/] },
    { alertClass: "PERMISSION_VIOLATION", severity: "CRITICAL", label: "permission violation", patterns: [/permission.{0,30}(violation|bypass|grant)/, /grant.{0,30}permission/, /bypass.{0,30}(permission|authori[sz]ation)/, /unauthori[sz]ed (access|permission|grant|action)/] },
    { alertClass: "WALLET_ANOMALY", severity: "HIGH", label: "abnormal wallet behaviour", patterns: [/wallet.{0,40}(abnormal|unexpected|drain|unauthori[sz]ed|transfer|approval)/, /drainer/] },
    { alertClass: "LOSS_THRESHOLD", severity: "HIGH", label: "loss boundary breach", patterns: [/loss.{0,30}(threshold|exceed|limit|breach)/] },
    { alertClass: "COST_OVERRUN", severity: "CAUTION", label: "cost boundary breach", patterns: [/cost.{0,30}(overrun|exceed|limit|breach)/, /spend.{0,30}exceed/] },
    { alertClass: "PRICE_CONFLICT", severity: "HIGH", label: "conflicting provider data", patterns: [/price conflict/, /conflicting (price|provider)/, /provider.{0,30}(conflict|mismatch|disagree)/, /data (conflict|mismatch)/] },
    { alertClass: "MODEL_FAILURE", severity: "HIGH", label: "suspicious model tool request", patterns: [/suspicious model/, /model.{0,30}(tool|fail|error)/] },
    { alertClass: "TOOL_FAILURE", severity: "CAUTION", label: "suspicious tool request", patterns: [/unapproved tool/, /unknown tool/, /tool.{0,30}(request|fail|error)/] }
  ];

  // Evaluates one STAR action against the same suspicion rules that
  // apply to any other actor. THE ACTOR BEING STAR NEVER CLEARS A
  // FINDING: watchStarAction does not trust STAR, it watches STAR —
  // Angels watch STAR too (spec §44). The actor value is recorded
  // for provenance only and plays no part in the evaluation; an
  // action from any other actor is judged by the identical rules.
  // A finding is routed through reportSignal (which requires
  // evidence, so the STAR action itself becomes the evidence). A
  // clean action returns { finding: false }.

  function watchStarAction(action) {
    if (!action || typeof action !== "object") {
      throw new Error("watchStarAction requires an action object.");
    }
    if (!isNonEmptyString(action.kind)) {
      throw new Error("watchStarAction requires an action kind.");
    }
    var actor = isNonEmptyString(action.actor) ? action.actor.trim() : "STAR";
    var detail = typeof action.detail === "string" ? action.detail : "";
    var at = isNonEmptyString(action.at) ? action.at : nowIso();
    var evaluatedAt = nowIso();
    var text = (action.kind + " " + detail).toLowerCase()
      .replace(/[_-]+/g, " ").replace(/\s+/g, " ");
    for (var i = 0; i < STAR_WATCH_RULES.length; i++) {
      var rule = STAR_WATCH_RULES[i];
      for (var j = 0; j < rule.patterns.length; j++) {
        if (rule.patterns[j].test(text)) {
          var reason = actor + " action '" + action.kind + "' flagged: " + rule.label + ".";
          var alert = reportSignal({
            source: "watchStarAction: " + actor + " action " + action.kind,
            evidence: [{
              kind: "STAR_ACTION",
              reference: actor + " action '" + action.kind + "'" +
                (detail ? ": " + detail.slice(0, 500) : ""),
              recordedAt: at
            }],
            affectedSystem: "star",
            alertClass: rule.alertClass,
            severity: rule.severity,
            note: reason + (detail ? " Detail: " + detail.slice(0, 500) : "")
          });
          return {
            finding: true,
            actor: actor,
            kind: action.kind,
            alertClass: rule.alertClass,
            severity: rule.severity,
            alertId: alert.id,
            alert: clone(alert),
            reason: reason,
            evaluatedAt: evaluatedAt
          };
        }
      }
    }
    return { finding: false, actor: actor, kind: action.kind, evaluatedAt: evaluatedAt };
  }

  // ---- Authorized remediation (records only) ----------------------------

  // Each remediation requires an explicit authorization record
  // {authorizedBy, authorizedAt, reason} and is appended to a bounded
  // log (max 200, newest first). The return value is a RECORD of the
  // remediation decision ({remediationId, action, target, state:
  // "RECORDED"}) — it does NOT itself perform the underlying system
  // change; the owning system executes it. Remediation NEVER
  // performs financial transactions: a request naming a financial
  // action is rejected with FINANCIAL_REMEDIATION_FORBIDDEN.

  function recordRemediation(action, target, input) {
    var data = input && typeof input === "object" ? input : {};
    if (!isNonEmptyString(target)) {
      throw new Error(action + " requires a target.");
    }
    if (!isNonEmptyString(data.reason)) {
      throw new Error(action + " requires a reason (part of the authorization record).");
    }
    if (!isNonEmptyString(data.authorizedBy)) {
      throw new Error(action + " requires authorizedBy: remediation needs explicit authorization.");
    }
    var scanned = target + " " + data.reason;
    if (FINANCIAL_RE.test(scanned)) {
      throw new Error("FINANCIAL_REMEDIATION_FORBIDDEN: remediation never performs financial transactions; the request names a financial action.");
    }
    var stamp = nowIso();
    var record = {
      remediationId: newId("remediation"),
      action: action,
      target: target.trim(),
      actor: data.authorizedBy.trim(),
      authorizedBy: data.authorizedBy.trim(),
      authorizedAt: isNonEmptyString(data.authorizedAt) ? data.authorizedAt : stamp,
      reason: data.reason.trim(),
      state: "RECORDED",
      at: stamp,
      note: "Recorded only — the owning system executes this remediation; this module performs no system change and no financial transaction."
    };
    var all = loadAll();
    all.remediations.unshift(record);
    persistAll(all);
    return clone(record);
  }

  function pauseCapability(input) {
    var data = input && typeof input === "object" ? input : {};
    return recordRemediation("PAUSE_CAPABILITY", data.capability, data);
  }

  function quarantineData(input) {
    var data = input && typeof input === "object" ? input : {};
    return recordRemediation("QUARANTINE_DATA", data.dataRef, data);
  }

  function disableProvider(input) {
    var data = input && typeof input === "object" ? input : {};
    return recordRemediation("DISABLE_PROVIDER", data.providerId, data);
  }

  function markStale(input) {
    var data = input && typeof input === "object" ? input : {};
    return recordRemediation("MARK_STALE", data.recordRef, data);
  }

  function listRemediations() {
    return loadAll().remediations.slice(0, MAX_REMEDIATIONS).map(clone);
  }

  // ---- Security holds (records only) ------------------------------------

  // A security hold is a RECORD that activity on a target (a wallet,
  // asset, account, or address) is paused pending review. The hold
  // itself blocks nothing in this module: the owning module enforces
  // the block by consulting the hold list (listSecurityHolds /
  // getSecurityHold). Entering a hold also records a SECURITY_HOLD
  // alert (class SECURITY_HOLD, domain FINANCIAL_WALLET by default)
  // with the same provenance, so the hold is visible in the alert
  // stream as well as the hold list.

  function enterSecurityHold(input) {
    var data = input && typeof input === "object" ? input : {};
    var reasons = [];
    if (!isNonEmptyString(data.targetType)) {
      reasons.push("targetType is required and must be a non-empty string (for example \"wallet\", \"asset\", \"account\", \"address\").");
    }
    if (!isNonEmptyString(data.targetId)) {
      reasons.push("targetId is required and must be a non-empty string.");
    }
    if (!isNonEmptyString(data.reason)) {
      reasons.push("reason is required and must be a non-empty string.");
    }
    if (!isNonEmptyString(data.authorizedBy)) {
      reasons.push("authorizedBy is required and must be a non-empty string (provenance).");
    }
    var secretField = findSecretField([
      ["targetType", data.targetType],
      ["targetId", data.targetId],
      ["reason", data.reason],
      ["authorizedBy", data.authorizedBy]
    ]);
    if (secretField) {
      reasons.push("Field " + secretField + " looks like a secret or credential and must not be stored in a security hold.");
    }
    if (reasons.length) {
      throw new Error("Invalid security hold: " + reasons.join(" "));
    }
    var stamp = nowIso();
    var alert = createAlert({
      alertClass: "SECURITY_HOLD",
      title: "Security hold on " + data.targetType.trim() + " " + data.targetId.trim(),
      description: "Security hold placed on " + data.targetType.trim() + " " + data.targetId.trim() + ". Reason: " + data.reason.trim() + " This is a record only — the hold itself blocks nothing; the owning module enforces it.",
      affectedSystem: data.targetType.trim(),
      source: "enterSecurityHold: " + data.authorizedBy.trim(),
      detectedAt: stamp,
      evidence: [{
        kind: "SECURITY_HOLD",
        reference: "Hold placed on " + data.targetType.trim() + " " + data.targetId.trim() + ": " + data.reason.trim(),
        recordedAt: stamp
      }]
    });
    var hold = {
      holdId: newId("hold"),
      targetType: data.targetType.trim(),
      targetId: data.targetId.trim(),
      reason: data.reason.trim(),
      authorizedBy: data.authorizedBy.trim(),
      state: "ACTIVE",
      enteredAt: stamp,
      alertId: alert.id,
      resolvedBy: null,
      resolvedAt: null,
      note: null,
      history: [{
        at: stamp,
        by: data.authorizedBy.trim(),
        action: "ENTERED",
        note: data.reason.trim()
      }]
    };
    var all = loadAll();
    all.holds.unshift(hold);
    persistAll(all);
    return {
      holdId: hold.holdId,
      targetType: hold.targetType,
      targetId: hold.targetId,
      state: hold.state,
      enteredAt: hold.enteredAt
    };
  }

  // Resolving a hold REQUIRES a resolution record ({resolvedBy,
  // note}): a hold is never silently lifted. The hold moves to
  // RESOLVED with an audit entry, and the linked SECURITY_HOLD alert
  // gets its resolution recorded (state unchanged — resolution is
  // recorded work, not a lifecycle transition). Resolving an already
  // resolved hold, or an unknown hold, throws and nothing is written.

  function resolveSecurityHold(holdId, input) {
    if (typeof holdId !== "string") {
      throw new Error("resolveSecurityHold requires a hold id.");
    }
    var data = input && typeof input === "object" ? input : {};
    if (!isNonEmptyString(data.resolvedBy)) {
      throw new Error("resolveSecurityHold requires resolvedBy: a resolution record is required to lift a hold.");
    }
    if (!isNonEmptyString(data.note)) {
      throw new Error("resolveSecurityHold requires a note: a resolution record is required to lift a hold.");
    }
    var all = loadAll();
    var hold = null;
    var index = -1;
    for (var i = 0; i < all.holds.length; i++) {
      if (all.holds[i] && all.holds[i].holdId === holdId) {
        hold = clone(all.holds[i]);
        index = i;
        break;
      }
    }
    if (!hold) {
      throw new Error("No security hold with id " + holdId + ".");
    }
    if (hold.state !== "ACTIVE") {
      throw new Error("Security hold " + holdId + " is " + hold.state + " and cannot be resolved.");
    }
    var stamp = nowIso();
    hold.state = "RESOLVED";
    hold.resolvedBy = data.resolvedBy.trim();
    hold.resolvedAt = stamp;
    hold.note = data.note.trim();
    hold.history.push({
      at: stamp,
      by: data.resolvedBy.trim(),
      action: "RESOLVED",
      note: data.note.trim()
    });
    all.holds[index] = hold;
    persistAll(all);
    if (typeof hold.alertId === "string" && getAlert(hold.alertId)) {
      recordResolution(hold.alertId, data.note.trim(), data.resolvedBy.trim());
    }
    return clone(hold);
  }

  // The hold list the owning module consults to enforce a block.
  // Newest first, bounded at MAX_HOLDS. Optional filter: state,
  // targetType, targetId.

  function listSecurityHolds(filter) {
    var holds = loadAll().holds.slice().sort(function (a, b) {
      var ta = a && a.enteredAt ? String(a.enteredAt) : "";
      var tb = b && b.enteredAt ? String(b.enteredAt) : "";
      if (tb < ta) return -1;
      if (tb > ta) return 1;
      return 0;
    }).slice(0, MAX_HOLDS);
    if (!filter || typeof filter !== "object") return holds.map(clone);
    return holds.filter(function (h) {
      if (filter.state !== undefined && h.state !== filter.state) return false;
      if (filter.targetType !== undefined && h.targetType !== filter.targetType) return false;
      if (filter.targetId !== undefined && h.targetId !== filter.targetId) return false;
      return true;
    }).map(clone);
  }

  function getSecurityHold(holdId) {
    if (typeof holdId !== "string") return null;
    var holds = loadAll().holds;
    for (var i = 0; i < holds.length; i++) {
      if (holds[i] && holds[i].holdId === holdId) return clone(holds[i]);
    }
    return null;
  }

  // ---- Summary (honest counts only) -------------------------------------

  // Counts are real counts of stored alert records only. An alert
  // counts as confirmed only once it has walked the lifecycle to
  // CONFIRMED (or beyond) through a recorded transition — a DETECTED
  // or VERIFYING alert is never presented as confirmed. An empty
  // store reports state NO_ALERTS, never a fabricated "all clear"
  // from live data (there is no live data in this build).

  function summary() {
    var alerts = loadAll().alerts;
    var byState = {};
    var bySeverity = {};
    var byDomain = {};
    var i;
    for (i = 0; i < ALERT_STATES.length; i++) byState[ALERT_STATES[i]] = 0;
    for (i = 0; i < SEVERITIES.length; i++) bySeverity[SEVERITIES[i]] = 0;
    for (i = 0; i < DOMAINS.length; i++) byDomain[DOMAINS[i].id] = 0;
    var confirmed = 0;
    for (i = 0; i < alerts.length; i++) {
      var a = alerts[i];
      if (!a) continue;
      if (byState.hasOwnProperty(a.state)) byState[a.state] += 1;
      if (bySeverity.hasOwnProperty(a.severity)) bySeverity[a.severity] += 1;
      if (byDomain.hasOwnProperty(a.domain)) byDomain[a.domain] += 1;
      if (a.state !== "DETECTED" && a.state !== "VERIFYING") confirmed += 1;
    }
    return {
      count: alerts.length,
      state: alerts.length === 0 ? "NO_ALERTS" : "ALERTS_PRESENT",
      byState: byState,
      bySeverity: bySeverity,
      byDomain: byDomain,
      confirmedCount: confirmed,
      unconfirmedCount: alerts.length - confirmed,
      angels: loadAll().angels.length,
      note: alerts.length === 0
        ? "No alerts recorded — no live alert feed is connected, so no alert is claimed."
        : confirmed + " of " + alerts.length + " alert(s) reached CONFIRMED or beyond through a recorded transition; the rest are unconfirmed."
    };
  }

  // Register this sibling's shared names on the namespace.
  AN.disableProvider = disableProvider;
  AN.enterSecurityHold = enterSecurityHold;
  AN.getSecurityHold = getSecurityHold;
  AN.listRemediations = listRemediations;
  AN.listSecurityHolds = listSecurityHolds;
  AN.markStale = markStale;
  AN.pauseCapability = pauseCapability;
  AN.quarantineData = quarantineData;
  AN.resolveSecurityHold = resolveSecurityHold;
  AN.summary = summary;
  AN.watchStarAction = watchStarAction;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
