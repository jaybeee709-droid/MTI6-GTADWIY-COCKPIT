/* MTI6-GTADWIY-COCKPIT — Crypto World screen, part 3/6 of the
 * js/modules/crypto-world.js split (v273). Classic script: load
 * AFTER js/modules/crypto-world-core.js and BEFORE
 * js/modules/crypto-world.js (the barrel), in this order:
 *   crypto-world-core.js crypto-world-builders.js crypto-world-pipeline.js crypto-world-drilldown.js crypto-world-render.js crypto-world.js
 * Entity pipeline surface (P4): candidate blocks, owner intake,
 * evidence, authority gate, frozen batches, and the pipeline panel.
 * Move-only split — no behaviour, wording, or public-API change.
 * Cross-module calls resolve through window.CryptoWorldParts at
 * call time; shared state lives in CryptoWorldParts.state.
 */
(function (global) {
  "use strict";
  var U = global.U;
  if (!U) return;
  var P = global.CryptoWorldParts;
  if (!P || !P.state) return; // core must have loaded first
  var S = P.state;

  // ---- Entity pipeline surface (P4) ----------------------------------
  // Candidates + the owner authority gate. Everything renders through
  // U.el text paths — candidate names/evidence are user-supplied text
  // and are never injected as HTML (design §28). Actions follow the
  // Item 8 pattern: on failure only the status line changes (inputs
  // survive); on success the screen re-renders from real records.
  P.pipelineFail = function pipelineFail(errors) {
    S.pipelineStatus = "Not done: " + (Array.isArray(errors) ? errors.join(" ") : String(errors));
    if (S.pipelineStatusEl) S.pipelineStatusEl.textContent = S.pipelineStatus;
  }
  P.pipelineDone = function pipelineDone(message) {
    S.pipelineStatus = message;
    if (S.currentRoot) P.render(S.currentRoot);
  }
  P.runPipelineAction = function runPipelineAction(promise, successMessage) {
    Promise.resolve(promise).then(function (res) {
      if (res && res.ok) P.pipelineDone(successMessage);
      else P.pipelineFail(res && res.errors ? res.errors : ["Unknown failure."]);
    }).catch(function (e) { P.pipelineFail([e && e.message ? e.message : String(e)]); });
  }
  P.pipeField = function pipeField(labelText, input) {
    return U.el("div", { class: "api-meta", style: "margin-top:8px" }, [
      U.el("div", {}, labelText), input
    ]);
  }
  P.pipeText = function pipeText(placeholder) {
    return U.el("input", { class: "price-input", type: "text", placeholder: placeholder });
  }
  P.pipeSelect = function pipeSelect(values) {
    var sel = U.el("select", { class: "price-input" }, []);
    values.forEach(function (v) { sel.appendChild(U.el("option", { value: v }, v)); });
    return sel;
  }
  P.pipeBtn = function pipeBtn(label, onClick) {
    var b = U.el("button", { class: "btn btn-secondary btn-sm", type: "button" }, label);
    b.addEventListener("click", onClick);
    return b;
  }
  P.splitList = function splitList(s) {
    return String(s || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
  }

  P.pipelineCandidateBlock = function pipelineCandidateBlock(c) {
    var EC = global.EntityCandidates;
    var kids = [];
    kids.push(U.el("h4", {}, (c.proposedName || c.id) + " — " + (c.proposedKind || "?") + " · " + c.pipelineStage));
    kids.push(P.meta("Candidate: " + c.id + " · Type: " + (c.candidateType || "NEW_ENTITY") +
      (c.targetCanonicalId ? " · Target: " + c.targetCanonicalId : "") +
      " · Truth: " + (c.truthState || "UNVERIFIED") + " (candidates are always UNVERIFIED)"));
    kids.push(P.meta("Proposed canonical id: " + ((c.resolution && c.resolution.canonicalId) || c.proposedId || "not resolved yet") +
      ((c.resolution && c.resolution.confidence) ? " (" + c.resolution.confidence + ")" : "")));
    var dd = c.dedupe || {};
    kids.push(P.meta("Dedupe: " + (dd.verdict || "NOT_RUN") +
      (dd.matchedCanonicalId ? " · matches canonical " + dd.matchedCanonicalId : "") +
      (dd.matchedCandidateId ? " · matches candidate " + dd.matchedCandidateId : "") +
      (dd.checkedBy ? " · checked by " + dd.checkedBy : "")));
    var ev = Array.isArray(c.evidence) ? c.evidence : [];
    kids.push(P.meta("Evidence: " + ev.length + (ev.length
      ? " — " + ev.map(function (e) { return e.kind + ": " + e.ref; }).join("; ")
      : " — none attached. Absence of evidence caps a candidate below PREPARED.")));
    kids.push(P.meta("Identity signals: " + ((c.identitySignals || []).length) +
      " · Discovered by " + (c.discoveredBy ? c.discoveredBy.type + ":" + c.discoveredBy.ref : "UNKNOWN") +
      " at " + (c.discoveredAt || "UNKNOWN") +
      (EC && EC.isStale(c) ? " · STALE (over " + EC.STALE_DAYS + " days in the pipeline)" : "")));
    if (c.pipelineStage === "REJECTED" && c.rejection) {
      kids.push(P.meta("Rejected by " + c.rejection.by + ": " + c.rejection.reason));
    }
    if (c.preparedBatchRef) kids.push(P.meta("Batch: " + c.preparedBatchRef));
    var actions = [];
    function act(label, fn) { actions.push(P.pipeBtn(label, fn)); }
    if (EC) {
      if (c.pipelineStage === "DISCOVERED") {
        act("Mark IDENTIFIED", function () {
          P.runPipelineAction(EC.transitionCandidate(c.id, "IDENTIFIED", P.OWNER_ACTOR, {}), c.id + " is IDENTIFIED.");
        });
      } else if (c.pipelineStage === "IDENTIFIED") {
        act("Run dedupe", function () {
          P.runPipelineAction(EC.runDedupe(c.id, P.OWNER_ACTOR), "Dedupe ran for " + c.id + ".");
        });
      } else if (c.pipelineStage === "DEDUPED") {
        act("Classify", function () {
          P.runPipelineAction(EC.transitionCandidate(c.id, "CLASSIFIED", P.OWNER_ACTOR, {}), c.id + " is CLASSIFIED.");
        });
      } else if (c.pipelineStage === "CLASSIFIED") {
        act("Resolve identity (propose only)", function () {
          P.runPipelineAction(EC.resolveIdentity(c.id, P.OWNER_ACTOR, {}), "Identity proposed for " + c.id + " — propose mode only, nothing registered.");
        });
      } else if (c.pipelineStage === "RESOLVED") {
        var targetsIn = P.pipeText("Draft targets: canonical ids, comma-separated");
        targetsIn.value = (c.networkRefs || []).join(", ");
        kids.push(P.pipeField("Relationship draft targets (existing canonical ids or canonical-60 majors only)", targetsIn));
        act("Map relationships (drafts only)", function () {
          var drafts = P.splitList(targetsIn.value).map(function (t) { return { type: "REF", targetId: t }; });
          P.runPipelineAction(EC.mapRelationships(c.id, drafts, P.OWNER_ACTOR), c.id + " is MAPPED (drafts only — not live edges).");
        });
      } else if (c.pipelineStage === "MAPPED") {
        act("Prepare for the gate", function () {
          P.runPipelineAction(EC.transitionCandidate(c.id, "PREPARED", P.OWNER_ACTOR, {}), c.id + " is PREPARED — it is now in the authority gate review list.");
        });
      } else if (c.pipelineStage === "PREPARED") {
        kids.push(P.meta("PREPARED — waiting in the authority gate review list below. PREPARED is not REGISTERED and not VERIFIED."));
      } else if (c.pipelineStage === "GATED") {
        kids.push(P.meta("GATED — frozen into " + (c.preparedBatchRef || "a batch") + ". Registration happens only when the owner imports that batch through the two-phase gate."));
      } else if (c.pipelineStage === "REGISTERED") {
        kids.push(P.meta("REGISTERED through the two-phase import gate as part of " + (c.preparedBatchRef || "a frozen batch") + ". Truth remains UNVERIFIED."));
      }
    }
    if (actions.length) {
      kids.push(U.el("div", { class: "modal-actions", style: "justify-content:flex-start" }, actions));
    }
    return U.el("div", { class: "api-panel" }, kids);
  }

  P.pipelineIntakePanel = function pipelineIntakePanel() {
    var EC = global.EntityCandidates;
    var nameIn = P.pipeText("Entity name, e.g. Drift Protocol");
    var kindSel = P.pipeSelect(["PROTOCOL", "ASSET", "NETWORK"]);
    var tickerIn = P.pipeText("Ticker (assets only)");
    var categoryIn = P.pipeText("Category (protocols, e.g. DEX, LENDING, BRIDGE)");
    var networksIn = P.pipeText("Network refs, comma-separated canonical ids");
    var aliasesIn = P.pipeText("Aliases, comma-separated");
    var formerIn = P.pipeText("Former name (rebrands only)");
    var anchorAddrIn = P.pipeText("Contract / mint address (optional anchor)");
    var anchorNetIn = P.pipeText("Anchor network ref (required with an address)");
    var anchorKindSel = P.pipeSelect(["contract", "mint"]);
    var signalTypeIn = P.pipeText("Identity signal type"); signalTypeIn.value = "OFFICIAL_DOC";
    var signalValueIn = P.pipeText("Identity signal — what identifies it");
    var signalSourceIn = P.pipeText("Identity signal source (citation)");
    var evKindSel = P.pipeSelect(EC ? EC.EVIDENCE_KINDS : ["OWNER_STATEMENT"]);
    var evRefIn = P.pipeText("Evidence reference — URL, id, or owner note (optional at intake)");
    var submit = P.pipeBtn("Record candidate at DISCOVERED", function () {
      var draft = {
        proposedKind: kindSel.value,
        proposedName: nameIn.value.trim(),
        aliases: P.splitList(aliasesIn.value),
        networkRefs: P.splitList(networksIn.value),
        identitySignals: []
      };
      if (tickerIn.value.trim()) draft.ticker = tickerIn.value.trim();
      if (categoryIn.value.trim()) draft.category = categoryIn.value.trim();
      if (formerIn.value.trim()) draft.formerName = formerIn.value.trim();
      if (anchorAddrIn.value.trim()) {
        draft.contractAnchors = [{ address: anchorAddrIn.value.trim(), networkRef: anchorNetIn.value.trim(), kind: anchorKindSel.value }];
      }
      if (signalValueIn.value.trim()) {
        draft.identitySignals.push({ type: signalTypeIn.value.trim() || "OFFICIAL_DOC", value: signalValueIn.value.trim(), source: signalSourceIn.value.trim() });
      }
      if (evRefIn.value.trim()) {
        draft.evidence = [{ kind: evKindSel.value, ref: evRefIn.value.trim(), capturedBy: "OWNER:owner" }];
      }
      P.runPipelineAction(EC.createCandidate(draft, P.OWNER_ACTOR),
        "Candidate recorded at DISCOVERED. It is a proposal — UNVERIFIED and invisible to every canonical view.");
    });
    return P.panel("Owner candidate intake", [
      P.meta("Record an entity you have identified. Intake creates a candidate at DISCOVERED with your provenance — it registers nothing, verifies nothing, and the candidate stays invisible to the Globe, the World Engine, search, and every canonical count until it passes the whole pipeline and your authority gate."),
      P.pipeField("Name", nameIn),
      P.pipeField("Kind", kindSel),
      P.pipeField("Ticker", tickerIn),
      P.pipeField("Category", categoryIn),
      P.pipeField("Network refs", networksIn),
      P.pipeField("Aliases", aliasesIn),
      P.pipeField("Former name", formerIn),
      P.pipeField("Anchor address", anchorAddrIn),
      P.pipeField("Anchor network ref", anchorNetIn),
      P.pipeField("Anchor kind", anchorKindSel),
      P.pipeField("Identity signal type", signalTypeIn),
      P.pipeField("Identity signal", signalValueIn),
      P.pipeField("Identity signal source", signalSourceIn),
      P.pipeField("Evidence kind", evKindSel),
      P.pipeField("Evidence reference", evRefIn),
      U.el("div", { class: "modal-actions", style: "justify-content:flex-start" }, [submit])
    ]);
  }

  P.pipelineEvidencePanel = function pipelineEvidencePanel(candidates) {
    var EC = global.EntityCandidates;
    var open = (candidates || []).filter(function (c) {
      return c && ["REJECTED", "DUPLICATE", "REGISTERED"].indexOf(c.pipelineStage) === -1;
    });
    var sel = U.el("select", { class: "price-input" }, []);
    open.forEach(function (c) {
      sel.appendChild(U.el("option", { value: c.id }, (c.proposedName || c.id) + " (" + c.pipelineStage + ")"));
    });
    var kindSel = P.pipeSelect(EC ? EC.EVIDENCE_KINDS : ["OWNER_STATEMENT"]);
    var refIn = P.pipeText("Evidence reference — URL, id, or owner note");
    var submit = P.pipeBtn("Attach evidence (append-only)", function () {
      if (!sel.value) { P.pipelineFail(["No open candidate to attach evidence to."]); return; }
      P.runPipelineAction(
        EC.addEvidence(sel.value, { kind: kindSel.value, ref: refIn.value.trim(), capturedBy: "OWNER:owner" }, P.OWNER_ACTOR),
        "Evidence attached to " + sel.value + ". Provenance is append-only — it is never rewritten.");
    });
    return P.panel("Attach evidence", [
      P.meta("Evidence is append-only provenance. Corrections add entries; history is never rewritten. A candidate needs at least one evidence entry before it can be PREPARED."),
      P.pipeField("Candidate", sel),
      P.pipeField("Evidence kind", kindSel),
      P.pipeField("Evidence reference", refIn),
      U.el("div", { class: "modal-actions", style: "justify-content:flex-start" }, [submit])
    ]);
  }

  P.pipelineGatePanel = function pipelineGatePanel(prepared) {
    var EG = global.EntityGate;
    var NI = global.NetworkIntelligence;
    var kids = [
      P.meta("The authority gate. Only the owner can freeze, return, or reject — STAR and workers can prepare candidates, never gate them. FREEZE INTO BATCH builds a frozen batch artifact in the Batch 1/2 shape and pre-validates it against the real import gate: a batch the gate would block is never frozen. Registration then happens only by importing the frozen batch through the two-phase gate (validate all, zero writes on any failure).")
    ];
    if (!prepared.length) {
      kids.push(P.meta("No PREPARED candidates are waiting. The review list is honestly empty."));
      return P.panel("🏛️ Authority gate — review list", kids);
    }
    var block = U.el("div", {}, []);
    prepared.forEach(function (c) {
      var rowKids = [];
      var check = U.el("input", { type: "checkbox" });
      check.checked = true;
      check.setAttribute("data-freeze-id", c.id);
      rowKids.push(U.el("div", { class: "api-meta" }, [
        check,
        U.el("span", {}, " Freeze " + (c.proposedName || c.id) + " → " +
          ((c.resolution && c.resolution.canonicalId) || "?") + " (" + c.proposedKind + ", " +
          ((c.evidence || []).length) + " evidence, dedupe " + ((c.dedupe && c.dedupe.verdict) || "NOT_RUN") + ")")
      ]));
      if (c.proposedKind === "NETWORK") {
        var vmSel = P.pipeSelect(NI && Array.isArray(NI.VM_TYPES) ? NI.VM_TYPES : ["EVM", "SVM", "COSMOS", "UTXO", "MOVE", "SUBSTRATE"]);
        vmSel.setAttribute("data-comp-vm", c.id);
        var chainIn = P.pipeText("EIP-155 chain id (blank = none / non-EVM)");
        chainIn.setAttribute("data-comp-chain", c.id);
        rowKids.push(P.pipeField("VM (owner states it at the gate — the candidate schema does not carry it)", vmSel));
        rowKids.push(P.pipeField("Chain id", chainIn));
      }
      if (c.proposedKind === "ASSET") {
        var notSel = P.pipeSelect(["", "native", "token"]);
        notSel.setAttribute("data-comp-not", c.id);
        var classIn = P.pipeText("Asset class (blank = UNKNOWN)");
        classIn.setAttribute("data-comp-class", c.id);
        rowKids.push(P.pipeField("Native or token (blank = unstated)", notSel));
        rowKids.push(P.pipeField("Asset class", classIn));
      }
      if (c.proposedKind === "PROTOCOL") {
        var actIn = P.pipeText("Activity refs — canonical-60 major ids, comma-separated (drafts also apply)");
        actIn.setAttribute("data-comp-act", c.id);
        rowKids.push(P.pipeField("Activity refs", actIn));
      }
      var noteIn = P.pipeText("Return note — what evidence is needed");
      noteIn.setAttribute("data-return-note", c.id);
      var reasonIn = P.pipeText("Reject reason (required, retained)");
      reasonIn.setAttribute("data-reject-reason", c.id);
      rowKids.push(U.el("div", { class: "modal-actions", style: "justify-content:flex-start" }, [
        P.pipeBtn("RETURN FOR EVIDENCE", function () {
          P.runPipelineAction(EG.returnForEvidence(c.id, P.OWNER_ACTOR, { note: noteIn.value }),
            c.id + " returned for evidence (back to MAPPED).");
        }),
        P.pipeBtn("REJECT", function () {
          P.runPipelineAction(EG.rejectFromGate(c.id, P.OWNER_ACTOR, { reason: reasonIn.value }),
            c.id + " REJECTED at the gate — retained as dedupe memory.");
        })
      ]));
      rowKids.push(P.pipeField("Return note", noteIn));
      rowKids.push(P.pipeField("Reject reason", reasonIn));
      block.appendChild(U.el("div", { class: "api-panel" }, rowKids));
    });
    kids.push(block);
    var freezeBtn = P.pipeBtn("FREEZE INTO BATCH (checked candidates)", function () {
      var ids = [];
      var completions = {};
      block.querySelectorAll("input[data-freeze-id]").forEach(function (box) {
        if (!box.checked) return;
        var id = box.getAttribute("data-freeze-id");
        ids.push(id);
        var comp = {};
        var vm = block.querySelector("[data-comp-vm=\"" + id + "\"]");
        if (vm && vm.value) comp.vm = vm.value;
        var chain = block.querySelector("[data-comp-chain=\"" + id + "\"]");
        if (chain && chain.value.trim()) {
          var n = parseInt(chain.value.trim(), 10);
          comp.chainId = isNaN(n) ? chain.value.trim() : n;
        }
        var not = block.querySelector("[data-comp-not=\"" + id + "\"]");
        if (not && not.value) comp.nativeOrToken = not.value;
        var cls = block.querySelector("[data-comp-class=\"" + id + "\"]");
        if (cls && cls.value.trim()) comp.assetClass = cls.value.trim();
        var act = block.querySelector("[data-comp-act=\"" + id + "\"]");
        if (act && act.value.trim()) comp.activityRefs = P.splitList(act.value);
        completions[id] = comp;
      });
      if (!ids.length) { P.pipelineFail(["No candidate is checked for freezing."]); return; }
      P.runPipelineAction(EG.freezeIntoBatch(ids, P.OWNER_ACTOR, { completions: completions }),
        "Frozen into a new entity batch. Candidates are GATED — registration still requires importing the batch through the two-phase gate below.");
    });
    kids.push(U.el("div", { class: "modal-actions", style: "justify-content:flex-start" }, [freezeBtn]));
    return P.panel("🏛️ Authority gate — review list", kids);
  }

  P.pipelineFrozenPanel = function pipelineFrozenPanel(frozenBatches) {
    var EG = global.EntityGate;
    var kids = [P.meta("Frozen batches are artifacts of the gate, in the exact Batch 1/2 shape. IMPORT runs the existing two-phase import gate — the only path from candidate to canonical. A blocked import writes nothing and leaves the batch FROZEN and its candidates GATED.")];
    if (!frozenBatches.length) {
      kids.push(P.meta("No frozen batches. Nothing has been frozen at the gate yet."));
      return P.panel("❄️ Frozen batches", kids);
    }
    frozenBatches.forEach(function (b) {
      var lines = [
        P.row("Batch", b.batch + " — " + (b.label || "")),
        P.row("Status", b.status),
        P.row("Records", (b.records || []).length + " (" + (b.networks || []).length + " networks, " +
          (b.assets || []).length + " assets, " + (b.protocols || []).length + " protocols)"),
        P.row("Frozen by", (b.frozenBy || "UNKNOWN") + " at " + (b.frozenAt || "UNKNOWN")),
        P.row("Candidates", (b.candidateIds || []).join(", "))
      ];
      if (b.importReport) {
        lines.push(P.row("Last import", "imported " + b.importReport.imported + ", already present " +
          b.importReport.alreadyPresent + (b.importReport.blocked ? ", BLOCKED — zero writes" : "")));
      }
      if (b.status === "FROZEN" && EG) {
        lines.push(U.el("div", { class: "modal-actions", style: "justify-content:flex-start" }, [
          P.pipeBtn("IMPORT THROUGH THE TWO-PHASE GATE", function () {
            P.runPipelineAction(EG.importFrozenBatch(b.batch, P.OWNER_ACTOR),
              b.batch + " imported through the two-phase gate and registered. Truth remains UNVERIFIED.");
          })
        ]));
      }
      kids.push(U.el("div", { class: "api-panel" }, lines));
    });
    return P.panel("❄️ Frozen batches", kids);
  }

  P.buildPipelinePanel = function buildPipelinePanel(candidates, frozenBatches) {
    var EC = global.EntityCandidates, EG = global.EntityGate;
    var kids = [];
    kids.push(P.meta("The governed front door for Entity Universe growth. A candidate is a PROPOSAL, never a canonical entity: candidates and frozen-batch artifacts are excluded from every canonical view (Globe, World Engine, Encyclopedia, Universal Search, registry counts). Discovery is not verification — every candidate is UNVERIFIED at every stage, and PREPARED is not REGISTERED."));
    S.pipelineStatusEl = U.el("div", { class: "api-meta", style: "margin-top:10px" }, S.pipelineStatus || "");
    kids.push(S.pipelineStatusEl);
    if (!EC || !EG) {
      kids.push(P.meta(P.notLoadedLine(!EC ? "EntityCandidates" : "EntityGate", "the entity pipeline")));
      return P.panel("🧬 Entity pipeline — candidates & authority gate", kids);
    }
    var summary = P.buildPipelineSummary(candidates, frozenBatches);
    kids.push(P.row("Candidates recorded", String(summary.total)));
    P.PIPELINE_STAGES.forEach(function (s) {
      if (summary.byStage[s]) kids.push(P.row("Stage " + s, String(summary.byStage[s])));
    });
    kids.push(P.row("Stale candidates (flag only, never auto-rejected)", String(summary.stale)));
    kids.push(P.row("Frozen batches", summary.frozenBatches + " frozen, " + summary.importedBatches + " imported"));
    var stageSel = P.pipeSelect(["ALL"].concat(P.PIPELINE_STAGES));
    stageSel.value = S.pipelineStageFilter;
    stageSel.addEventListener("change", function () { S.pipelineStageFilter = stageSel.value; if (S.currentRoot) P.render(S.currentRoot); });
    var kindSel = P.pipeSelect(["ALL", "NETWORK", "ASSET", "PROTOCOL"]);
    kindSel.value = S.pipelineKindFilter;
    kindSel.addEventListener("change", function () { S.pipelineKindFilter = kindSel.value; if (S.currentRoot) P.render(S.currentRoot); });
    var queryIn = U.el("input", { class: "cw-filter-input", type: "search", placeholder: "Filter candidates by name (this surface only)…", value: S.pipelineQuery, "aria-label": "Filter candidates by name" });
    queryIn.addEventListener("change", function () {
      S.pipelineQuery = queryIn.value || "";
      if (S.currentRoot) P.render(S.currentRoot);
    });
    kids.push(U.el("div", { class: "price-input-row" }, [stageSel, kindSel, queryIn]));
    var filtered = P.pipelineFilterCandidates(candidates);
    if (!filtered.length) {
      kids.push(P.meta(candidates && candidates.length
        ? "No candidate matches this filter — nothing is recorded under it, not a guess."
        : "No candidates are recorded. The pipeline starts empty and gains entries only through intake — nothing is seeded or invented."));
    }
    filtered.forEach(function (c) { kids.push(P.pipelineCandidateBlock(c)); });
    var wrap = P.panel("🧬 Entity pipeline — candidates & authority gate", kids);
    var outer = U.el("div", {}, [wrap, P.pipelineIntakePanel(), P.pipelineEvidencePanel(candidates),
      P.pipelineGatePanel((candidates || []).filter(function (c) { return c && c.pipelineStage === "PREPARED"; })),
      P.pipelineFrozenPanel(frozenBatches)]);
    return outer;
  }
})(window);
