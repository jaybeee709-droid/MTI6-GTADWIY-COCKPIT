/* MTI6-GTADWIY-COCKPIT — Tool router: first registrations (Tool Router
 * build, Step 4 — G2 §3.2, RQ10(a))
 *
 * The 6 Knowledge tools (K1–K6) — the first registrations. Class
 * 'knowledge', riskTier READ_ONLY (inherited), accessKinds [READ,
 * NON_FINANCIAL], permissionRequirement READ_ONLY, approvalRequirement
 * default (true). Registered DISABLED / UNAVAILABLE, grant null —
 * NO grant in this step (RQ10(a)): Knowledge tools first, no
 * financial or media grant in the first build. A registration is
 * not a grant: these tools are recorded so they can be decided
 * about, not so they can be used without approval.
 *
 * knowledgeDomain (G2 §3.2 field, new in Phase 2): K1
 * 'encyclopedia', K2 'worldEngine', K3 'search', K5 'worldEngine'.
 * K4 and K6 carry NO knowledgeDomain — their domain is per-use,
 * passed in the intent object as knowledgeDomain (see decide()).
 *
 * Caveats carried from Lane C §2 (they are part of the record,
 * not footnotes to forget):
 * - K3: navigation/recall only. The web surface is not a bot
 *   tool — it returns a link for the owner to open in a real
 *   browser tab, and is never granted to a bot.
 * - K5: World Engine half only. The dex/bridge/pool-vault
 *   candidate registries are ungated executor-internal stores and
 *   are NOT covered by this registration.
 * - K6: steps 1–2 are KL-gated; steps 3–4 (mission/task store
 *   reads) run a narrower ownership check — the held-set in
 *   resolveMissionRefs (src/knowledge-layer.ts:2188-2400) — not
 *   the full 7-step Knowledge Layer gate, which never runs on
 *   mission/task store reads. The residual gap is the missing
 *   KL-gate coverage, not an open read. This registration covers
 *   the tool but does not close that gap.
 * - K2: frozen-run only in v1.
 *
 * registerKnowledgeTools() validates all six first, then registers
 * all six (fail-closed: if any fails, none registers). Registration
 * runs at module load when this module is imported (the KL's
 * module-load registration pattern), and the barrel imports this
 * module — so importing the router registers the six tools. If
 * import-time registration proves problematic, use an explicit init
 * called from the app entry instead.
 *
 * STAR request path (Step 4, G2 §7.3): requestKnowledgeRead() below
 * requests K4 (the entry-point request) then the domain tool
 * through requestTool() BEFORE knowledgeReadSync. ADVISORY ONLY:
 * it computes + logs the decision, then the caller calls
 * knowledgeReadSync regardless — the KL gate remains the ONLY
 * enforcer for knowledge reads. Never gate STAR's reads on the
 * router decision: the tools are ungranted in this build, so every
 * router decision is currently DENIED not-enabled — gating would
 * break STAR. The decision is visible in the Console audit view;
 * that is the point.
 */

import { getTool, registerTool, validateTool } from "./tool-router-registry";
import type { ToolInput, ToolRecord } from "./tool-router-registry";
import { requestTool } from "./tool-router-decide";
import type { RouterActor, ToolDecision } from "./tool-router-decide";

export const KNOWLEDGE_TOOL_IDS = [
  "encyclopedia-read",
  "world-engine-read",
  "search",
  "knowledge-layer-query",
  "relationship-lookup",
  "reference-resolution",
] as const;

const TESTS = "tool-router-test.mjs group F (K1–K6 registration pins)";

const KNOWLEDGE_TOOLS: ToolInput[] = [
  {
    id: "encyclopedia-read",
    classId: "knowledge",
    name: "Encyclopedia Read",
    description:
      "Reads encyclopedia records through the Knowledge Layer gate (by id, children, title search). Read-only: never writes, never executes, never invents a figure. The gate — not this tool — decides whether the actor may read.",
    capabilities: ["read", "byId", "children", "searchTitle"],
    accessKinds: ["READ", "NON_FINANCIAL"],
    permissionRequirement: "READ_ONLY",
    approvalRequirement: true,
    owner: "src/knowledge-layer.ts",
    implementationBinding: "knowledgeRead:encyclopedia/byId",
    tests: TESTS,
    knowledgeDomain: "encyclopedia",
  },
  {
    id: "world-engine-read",
    classId: "knowledge",
    name: "World Engine Read",
    description:
      "Reads World Engine nodes, relationships, and stats through the Knowledge Layer gate. Frozen-run only in v1. Read-only: never writes, never executes, never invents a figure.",
    capabilities: ["read", "node", "related", "stats"],
    accessKinds: ["READ", "NON_FINANCIAL"],
    permissionRequirement: "READ_ONLY",
    approvalRequirement: true,
    owner: "src/world-engine-bridge.ts",
    implementationBinding: "knowledgeRead:worldEngine/node",
    tests: TESTS,
    knowledgeDomain: "worldEngine",
  },
  {
    id: "search",
    classId: "knowledge",
    name: "Search",
    description:
      "Search across navigation and recall surfaces through the Knowledge Layer gate. Navigation/recall only: the web surface is not a bot tool — it returns a link for the owner to open in a real browser tab, and is never granted to a bot. Read-only: never writes, never executes.",
    capabilities: ["search", "navigation", "recall"],
    accessKinds: ["READ", "NON_FINANCIAL"],
    permissionRequirement: "READ_ONLY",
    approvalRequirement: true,
    owner: "src/knowledge-layer.ts",
    implementationBinding: "knowledgeRead:search/navigation",
    tests: TESTS,
    knowledgeDomain: "search",
  },
  {
    id: "knowledge-layer-query",
    classId: "knowledge",
    name: "Knowledge Layer Query",
    description:
      "The governed entry point itself (knowledgeRead / knowledgeReadSync): demanding a decision on K4 demands a decision before any Knowledge Layer read. Read-only: never writes, never executes; the KL gate remains the only enforcer for the read itself.",
    capabilities: ["query", "read"],
    accessKinds: ["READ", "NON_FINANCIAL"],
    permissionRequirement: "READ_ONLY",
    approvalRequirement: true,
    owner: "src/knowledge-layer.ts",
    implementationBinding: "knowledgeRead/knowledgeReadSync",
    tests: TESTS,
  },
  {
    id: "relationship-lookup",
    classId: "knowledge",
    name: "Relationship Lookup",
    description:
      "Looks up World Engine relationships (graph neighbours) through the Knowledge Layer gate. World Engine half only: the dex/bridge/pool-vault candidate registries are ungated executor-internal stores and are NOT covered by this registration. Read-only: never writes, never executes.",
    capabilities: ["read", "related"],
    accessKinds: ["READ", "NON_FINANCIAL"],
    permissionRequirement: "READ_ONLY",
    approvalRequirement: true,
    owner: "src/world-engine-bridge.ts",
    implementationBinding: "knowledgeRead:worldEngine/related",
    tests: TESTS,
    knowledgeDomain: "worldEngine",
  },
  {
    id: "reference-resolution",
    classId: "knowledge",
    name: "Reference Resolution",
    description:
      "Resolves recorded references to titles through the Knowledge Layer gate (steps 1–2, KL-gated). Steps 3–4 (mission/task store reads) are ungated today — this registration covers the tool but does not close that gap (ownership amendment pending). Read-only: never writes, never executes.",
    capabilities: ["read", "resolveRefs"],
    accessKinds: ["READ", "NON_FINANCIAL"],
    permissionRequirement: "READ_ONLY",
    approvalRequirement: true,
    owner: "src/knowledge-layer.ts",
    implementationBinding: "resolveMissionRefs",
    tests: TESTS,
  },
];

/** Validates all six Knowledge tools first, then registers all
 *  six (fail-closed: if any fails validation — or if any id is
 *  already registered — nothing registers). Returns the six
 *  registered copies (all DISABLED / UNAVAILABLE, grant null). */
export function registerKnowledgeTools(): ToolRecord[] {
  const errors: string[] = [];
  for (const tool of KNOWLEDGE_TOOLS) {
    const errs = validateTool(tool);
    if (errs.length) {
      errors.push(tool.id + ": " + errs.join(" "));
    } else if (getTool(tool.id)) {
      errors.push(tool.id + ": already registered — duplicate registration refused.");
    }
  }
  if (errors.length) {
    throw new Error(
      "Knowledge tool registration refused (nothing registered): " + errors.join(" | "),
    );
  }
  return KNOWLEDGE_TOOLS.map(function (tool) {
    return registerTool({ ...tool });
  });
}

// Registration runs at module load when this module is imported
// (the KL's module-load registration pattern). The barrel imports
// this module, so importing the router registers the six tools.
registerKnowledgeTools();

// ---- STAR request path (Step 4, advisory only — G2 §7.3) -------------------
const DOMAIN_TOOLS: Record<string, string> = {
  encyclopedia: "encyclopedia-read",
  worldEngine: "world-engine-read",
  search: "search",
};

/** Requests the Knowledge Layer read through the router before the
 *  caller performs it via knowledgeReadSync. K4 (the entry-point
 *  request) first, then the domain tool (encyclopedia → K1,
 *  worldEngine → K2, search → K3; any other domain — resourceEngine
 *  etc. — gets K4 only). ADVISORY ONLY: both decisions are computed
 *  + logged, then the caller reads regardless — the KL gate remains
 *  the ONLY enforcer. Returns the domain tool's decision when there
 *  is one, else the K4 (entry-point) decision. */
export function requestKnowledgeRead(
  actor: RouterActor,
  domain: string,
  intentText: string,
): ToolDecision {
  const entry = requestTool(actor, "knowledge-layer-query", {
    text: intentText,
    knowledgeDomain: domain,
  });
  const domainToolId = DOMAIN_TOOLS[domain];
  if (!domainToolId) return entry;
  return requestTool(actor, domainToolId, {
    text: intentText,
    knowledgeDomain: domain,
  });
}
