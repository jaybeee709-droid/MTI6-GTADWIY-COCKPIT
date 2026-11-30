/* MTI6-GTADWIY-COCKPIT — Crypto Workspace Frame, part: CW-7 infrastructure workspace depth
 *
 * Split of js/modules/crypto-workspace.js (v272): this file holds CW-7 infrastructure workspace depth.
 * Move-only refactor — no behavior change: same function names, same code,
 * same wording. Classic script (IIFE), like the original.
 *
 * Cross-part calls go through the shared namespace
 * global.CryptoWorkspaceParts (P.<name>), resolved at call time, so the
 * parts load in any order. Each part publishes its functions on that
 * namespace at load; only the barrel (js/modules/crypto-workspace.js)
 * registers the public API (CockpitModules["crypto-ws"]) and it must
 * load last. A part defines nothing if global.U never loaded, exactly
 * as the original file returned early without U.
 */
(function (global) {
  "use strict";
  if (!global.U) return;
  var P = global.CryptoWorkspaceParts = global.CryptoWorkspaceParts || {};
  // ---- CW-7 infrastructure depth ----------------------------------------
  //
  // Workspace-specific primary panels for the five non-gated
  // infrastructure workspaces (registry §5). Same honesty rules
  // as CW-3/4/5/6: every venue named below is named because the
  // protocol's own activityRefs record the major; a zero is a
  // measured result and is rendered as itself; no hashrate,
  // uptime, endpoint, capacity or earnings figure exists anywhere
  // in the app, so none is derived or rendered. The three
  // expansion-gated seats (ai-compute, modular, identity) return
  // null: the frame renders their seat state, as for GameFi.

  function infraPanel(ws, data, level) {
    var core = data.core;
    if (!core.infra) return null;
    switch (ws.workspaceId) {
      case "mining": return infraMiningPanel(core, level);
      case "validators": return infraValidatorsPanel(core, level);
      case "nodes": return infraNodesPanel(core, level);
      case "rpc-infrastructure": return infraRpcPanel(core, level);
      case "depin": return infraDepinPanel(core, level);
      default: return null;
    }
  }

  function infraLinkage(c) {
    var out = [];
    if (!c.majors.length) return out;
    c.majors.forEach(function (m) {
      out.push(P.U.el("h4", {}, m.record.title + " (" + m.typeCount + " Types · " + m.strategyCount + " Strategies)"));
      out.push(P.row("Protocols recording this major", m.protocolHits + " of " + c.universeProtocols));
    });
    return out;
  }

  function infraSecondaryLinkage(c) {
    var out = [];
    c.secondaryMajors.forEach(function (m) {
      out.push(P.U.el("h4", {}, "Secondary — " + m.record.title + " (" + m.typeCount + " Types · " + m.strategyCount + " Strategies)"));
      out.push(P.row("Protocols recording this major", m.protocolHits + " of " + c.universeProtocols));
    });
    return out;
  }

  function infraObservationState(c, label, feedNote) {
    return [
      P.U.el("h4", {}, label + " — observation state"),
      P.row("Feed status", "NOT_CONNECTED — " + feedNote),
      P.row("Recorded observations", "0"),
      P.row("Positions", String(c.positionsCount) + (c.positionsLoaded ? " recorded" : " (position store not loaded)")),
      P.row("Opportunities", String(c.scopeOpportunityCount) + " recorded")
    ];
  }

  function infraMiningPanel(core, level) {
    var c = core.infra;
    var kids = [P.meta("Mining is recorded taxonomy and nothing else: the canonical universe holds " + c.universeProtocols +
      " protocols and NONE of them records the Mining & Proof-of-Work Participation major, so no mining venue, pool or operator is listed — a venue would appear here only if a protocol's own activityRefs recorded it.")];
    infraLinkage(c).forEach(function (k) { kids.push(k); });
    kids.push(P.meta(c.bitcoinNetworkRecorded
      ? "bitcoin-mainnet is a recorded network identity in the canonical universe, but no protocol in scope links it to this workspace — it is not presented as a mining venue. The Bitcoin network's participation surface is a knowledge gap: how this cockpit records a chain's miners and pools is a governed-discovery question (discover → dedupe → classify → resolve → owner freeze → gated import), not something this screen invents."
      : "No network record links to this workspace either."));
    kids.push(P.meta("Hashrate, block-reward and hardware-cost observations: no mining telemetry feed exists in the app. Hashrate and any earnings figure are not computed, estimated or implied — the Costs and Risks panels below render UNKNOWN / NO RECORDED PROFILE for this workspace."));
    return P.panel("Primary — Mining / Proof-of-Work (CW-7)", kids.concat(infraObservationState(c, "Mining observations", "no hashrate, block-reward or pool telemetry feed is wired into the app")));
  }

  function infraValidatorsPanel(core, level) {
    var c = core.infra;
    var kids = [P.meta("Validator Operation is recorded taxonomy whose primary major is recorded by NO protocol — 0 of " + c.universeProtocols +
      ". One protocol stands in recorded scope, and only through the secondary Native Staking major: Babylon, whose own activityRefs record Native Staking, and which is labelled that way below — never as a validator venue.")];
    infraLinkage(c).forEach(function (k) { kids.push(k); });
    if (c.venues.length) {
      kids.push(P.U.el("h4", {}, "Protocols in recorded scope (through the secondary major)"));
      c.venues.forEach(function (v) { kids.push(P.venueBox(v, level)); });
    }
    infraSecondaryLinkage(c).forEach(function (k) { kids.push(k); });
    kids.push(P.meta("Recorded scope through Babylon: " + c.scopeNetworks + " network (bitcoin-mainnet) and " + c.scopeAssets +
      " asset (btc-bitcoin) — the Babylon protocol record's own networkRefs and the asset universe, nothing inferred. Slashing, uptime and reward observations: no validator telemetry feed exists in the app. No uptime percentage, reward figure or penalty figure is computed or implied — the Costs and Risks panels below render UNKNOWN / NO RECORDED PROFILE for this workspace."));
    return P.panel("Primary — Validator Center (CW-7)", kids.concat(infraObservationState(c, "Validator observations", "no validator uptime, slashing or reward feed is wired into the app")));
  }

  function infraNodesPanel(core, level) {
    var c = core.infra;
    var kids = [P.meta("Node Operation is recorded taxonomy and nothing else: " + c.universeProtocols +
      " protocols in the universe and NONE of them records the Node Operation major, so no node operator or endpoint is listed — a node would appear here only if a protocol's own activityRefs recorded it.")];
    infraLinkage(c).forEach(function (k) { kids.push(k); });
    infraSecondaryLinkage(c).forEach(function (k) { kids.push(k); });
    kids.push(P.meta("The taxonomy itself names the RPC Node as one of this major's " + (c.majors[0] ? c.majors[0].typeCount : 8) +
      " Types — that recorded Type is why RPC / Infrastructure is a separate workspace, linked to this one through the same major as its secondary. Endpoint, latency and sync observations: no node telemetry feed exists in the app. No node count, endpoint count or latency figure is computed or implied — the Costs and Risks panels below render UNKNOWN / NO RECORDED PROFILE for this workspace."));
    return P.panel("Primary — Node Operations (CW-7)", kids.concat(infraObservationState(c, "Node observations", "no node endpoint, latency or sync feed is wired into the app")));
  }

  function infraRpcPanel(core, level) {
    var c = core.infra;
    var kids = [P.meta("This workspace has NO primary Major Activity of its own — it is a frame over the recorded Node Operation major, which is its one secondary major. " +
      c.universeProtocols + " protocols in the universe and NONE of them records Node Operation, so no RPC endpoint, provider or index is listed — an endpoint would appear here only if a protocol's own activityRefs recorded that major.")];
    infraSecondaryLinkage(c).forEach(function (k) { kids.push(k); });
    kids.push(P.meta("No RPC endpoint observation exists in the app: no endpoint URL, provider, latency or availability figure is stored, computed or implied — the Costs and Risks panels below render UNKNOWN / NO RECORDED PROFILE for this workspace."));
    return P.panel("Primary — RPC / Infrastructure (CW-7)", kids.concat(infraObservationState(c, "RPC / endpoint observations", "no RPC endpoint or provider feed is wired into the app")));
  }

  function infraDepinPanel(core, level) {
    var c = core.infra;
    var kids = [P.meta("DePIN & Decentralized Compute Participation is recorded taxonomy and nothing else: " + c.universeProtocols +
      " protocols in the universe and NONE of them records the DePIN major, so no compute, storage, retrieval, connectivity, sensor, mapping or energy provider is listed — a provider would appear here only if a protocol's own activityRefs recorded it.")];
    infraLinkage(c).forEach(function (k) { kids.push(k); });
    kids.push(P.meta("The AI / Compute seat is gated and reads this same major as its secondary — it lists nothing either, for the same measured reason. Compute, storage and bandwidth observations: no DePIN telemetry feed exists in the app. No capacity, throughput or earnings figure is computed or implied — the Costs and Risks panels below render UNKNOWN / NO RECORDED PROFILE for this workspace."));
    return P.panel("Primary — DePIN (CW-7)", kids.concat(infraObservationState(c, "DePIN observations", "no DePIN capacity, throughput or earnings feed is wired into the app")));
  }

  // Publish this part's functions for the other parts (and the barrel).
  P.infraPanel = infraPanel;
  P.infraLinkage = infraLinkage;
  P.infraSecondaryLinkage = infraSecondaryLinkage;
  P.infraObservationState = infraObservationState;
  P.infraMiningPanel = infraMiningPanel;
  P.infraValidatorsPanel = infraValidatorsPanel;
  P.infraNodesPanel = infraNodesPanel;
  P.infraRpcPanel = infraRpcPanel;
  P.infraDepinPanel = infraDepinPanel;
})(window);
