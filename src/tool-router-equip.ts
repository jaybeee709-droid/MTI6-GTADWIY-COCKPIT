/* MTI6-GTADWIY-COCKPIT — Tool Router equipment layer (Lane W, Dec 14 2026)
 *
 * Owner: runtime gate opened; "Making sure they got all the tools...
 * All the tools to work." Architecture (owner-endorsed Dec 14):
 *  - Tool Router = single source of truth for execution rights.
 *  - Truthful capability model: Available/Unavailable per actor,
 *    no phantom integrations — a tool is listed only where a real
 *    seam is wired in code, and its connected state says so.
 *  - Parent-controlled expansion: maxWorkers ceilings per actor
 *    kind (configurable, conservative defaults; micro-worker 0).
 *  - Runtime enforcement at execution time, never UI-only:
 *    Request -> Permission Law -> Tool Router -> Execute or Deny.
 *    enforceToolUse() below is that gate; callers must not run a
 *    tool seam without an ALLOWED verdict from it.
 *  - Four governing systems: Knowledge / Capabilities / Execution /
 *    Control. This module is Capabilities + Control; Knowledge
 *    stays behind knowledgeRead(); Execution stays owner-signed
 *    (CAN_EXECUTE=false — no tool here executes finance).
 *  - Equipment metadata per tool: id/name/provider/version/
 *    connected/disabled/permissions/cost/reliability/risk.
 *    Reliability/risk come ONLY from recorded probe evidence;
 *    otherwise UNKNOWN. No invented scores, ever.
 *  - Capability profile is separate from identity: capabilities
 *    come from this router, never from a name. Tribe principals
 *    are NOT renamed; roles are assignments only.
 *  - Knowledge profile lenses per actor: which KL domains an actor
 *    kind may even ask about (the KL gate still decides the read).
 *
 * Grants remain owner-only by code (validateGrant): this module
 * registers seam tools DISABLED/UNAVAILABLE with grant null and
 * publishes the per-actor grant PROPOSAL matrix. A proposal is
 * not a grant. Angel actors are still DENIED unknown-actor by
 * decide() (RQ5 open) — the matrix records their proposed tools
 * honestly as proposal-only until that ruling lands.
 *
 * Step 5 re-check (runtime gate opened Dec 14): the dependency
 * that blocked Step 5 was the closed runtime/workforce gate.
 * Now unblocked: seam-tool registration, actor capability
 * profiles, ceilings, execution-time enforcement. Still waiting:
 * Angel actor kind (RQ5), owner confirmation of grants, keyed
 * seams (NOT_CONNECTED until owner places keys), wallet address
 * registration (watch-only seam ships NOT_CONNECTED).
 */

import { getTool, listTools, registerTool, validateTool } from "./tool-router-registry";
import type { ToolInput, ToolRecord } from "./tool-router-registry";
import { requestTool } from "./tool-router-decide";
import type { RouterActor, ToolDecision, ToolIntent } from "./tool-router-decide";
import type { Permission } from "./permissions";

export const EQUIP_VERSION = "equip-v1-2026-12-14";

/** Connected truth for a seam tool. WIRED = governed fetcher/seam
 *  exists in code today. NOT_CONNECTED = seam exists, needs owner
 *  key/address. STRUCTURED = records/pipeline only, no live leg. */
export type SeamConnected = "WIRED" | "NOT_CONNECTED" | "STRUCTURED";

export interface ToolEquipment {
  id: string;
  name: string;
  provider: string;
  version: string;
  connected: SeamConnected;
  disabled: boolean;
  permissions: Permission[];
  /** Recorded cost evidence, or UNKNOWN. Never silently zero. */
  cost: string;
  /** Recorded probe evidence only, else UNKNOWN. No scores. */
  reliability: string;
  risk: string;
  governingSystem: "Knowledge" | "Capabilities" | "Execution" | "Control";
}

const TESTS = "tool-router-equip-test.mjs (seam registration + matrix + ceiling pins)";

interface SeamToolDef {
  tool: ToolInput;
  equipment: Omit<ToolEquipment, "id" | "name" | "disabled" | "permissions">;
}

/** Real seams only. Every binding names a module that exists in
 *  this repo today; availability/grant stay fail-closed. */
const SEAM_TOOLS: SeamToolDef[] = [
  {
    tool: {
      id: "market-data-read",
      classId: "market-data",
      name: "Market Data Read",
      description:
        "Governed price/market reads through the live-data seams (DefiLlama, price legs). Read-only observations with provenance and freshness; never a trade, never a fabricated figure.",
      capabilities: ["read", "prices", "markets"],
      accessKinds: ["READ", "NON_FINANCIAL"],
      permissionRequirement: "READ_ONLY",
      approvalRequirement: true,
      owner: "src/live-data-prices.ts",
      implementationBinding: "governed market-data observation seam",
      tests: TESTS,
    },
    equipment: {
      provider: "DefiLlama + keyless price legs",
      version: EQUIP_VERSION,
      connected: "WIRED",
      cost: "UNKNOWN",
      reliability: "Probed keyless Dec 14 2026 (200, CORS *); rate limits UNKNOWN",
      risk: "UNKNOWN",
      governingSystem: "Capabilities",
    },
  },
  {
    tool: {
      id: "dex58-live-read",
      classId: "market-data",
      name: "DEX58 Live Read",
      description:
        "Read legs of the 53 live-leg DEX58 screens (opportunities via DefiLlama yields/dex-volumes, risk via GoPlus contract dimensions). Observation only: candidate-quote and execution legs are NOT_CONNECTED; pipeline caps at PREPARED.",
      capabilities: ["read", "opportunities", "risk-dimensions"],
      accessKinds: ["READ", "NON_FINANCIAL"],
      permissionRequirement: "READ_ONLY",
      approvalRequirement: true,
      owner: "src/dex58-immersive.ts",
      implementationBinding: "DEX58 governed live legs",
      tests: TESTS,
    },
    equipment: {
      provider: "DefiLlama + GoPlus",
      version: EQUIP_VERSION,
      connected: "WIRED",
      cost: "UNKNOWN",
      reliability: "Probed keyless Dec 14 2026 (200, CORS *); rate limits UNKNOWN",
      risk: "UNKNOWN",
      governingSystem: "Capabilities",
    },
  },
  {
    tool: {
      id: "api-panel-read",
      classId: "web",
      name: "API Panel Read",
      description:
        "Keyless public API panel reads (84 providers) through the registry. Keyed seams stay NOT_CONNECTED until the owner places keys; no key fetching, no sign-ups by bots.",
      capabilities: ["read", "public-api"],
      accessKinds: ["READ", "NETWORK", "EXTERNAL"],
      permissionRequirement: "ASSISTED",
      approvalRequirement: true,
      owner: "src/api-registry.ts",
      implementationBinding: "api-registry governed fetch seam",
      tests: TESTS,
    },
    equipment: {
      provider: "84 keyless providers + 7 keyed seams",
      version: EQUIP_VERSION,
      connected: "WIRED",
      cost: "UNKNOWN",
      reliability: "Per-provider probe evidence in registry; limits UNKNOWN where unproven",
      risk: "UNKNOWN",
      governingSystem: "Capabilities",
    },
  },
  {
    tool: {
      id: "earnings-discovery",
      classId: "market-data",
      name: "Earnings Discovery",
      description:
        "Earnings discovery pipeline seams (23) and vault/ventures records. Discovery and preparation only; no live earnings claim, no fabricated yield, PREPARED is terminal.",
      capabilities: ["discover", "prepare"],
      accessKinds: ["READ", "NON_FINANCIAL"],
      permissionRequirement: "READ_ONLY",
      approvalRequirement: true,
      owner: "src/earnings-discovery-seams.ts",
      implementationBinding: "earnings discovery seam records",
      tests: TESTS,
    },
    equipment: {
      provider: "Public discovery sources",
      version: EQUIP_VERSION,
      connected: "STRUCTURED",
      cost: "UNKNOWN",
      reliability: "UNKNOWN",
      risk: "UNKNOWN",
      governingSystem: "Capabilities",
    },
  },
  {
    tool: {
      id: "wallet-watch-read",
      classId: "wallet-data",
      name: "Wallet Watch Read",
      description:
        "Watch-only wallet reads (balances, allowances, NFT ownership, accounting) for an owner-registered public address. Ships NOT_CONNECTED; no signing, no connection by bots, CAN_EXECUTE=false.",
      capabilities: ["read", "balances", "allowances", "nft-ownership"],
      accessKinds: ["READ", "SENSITIVE"],
      permissionRequirement: "READ_ONLY",
      approvalRequirement: true,
      owner: "src/injected-wallets.ts",
      implementationBinding: "wallet watch-only read seam",
      tests: TESTS,
    },
    equipment: {
      provider: "Public chain reads",
      version: EQUIP_VERSION,
      connected: "NOT_CONNECTED",
      cost: "UNKNOWN",
      reliability: "UNKNOWN",
      risk: "UNKNOWN",
      governingSystem: "Capabilities",
    },
  },
  {
    tool: {
      id: "rpc-network-read",
      classId: "rpc-network",
      name: "RPC Network Read",
      description:
        "Blockchain RPC reads through the proxy-primary/direct-fallback seam. Reads only; no contract writes, no signing.",
      capabilities: ["read", "chain-state"],
      accessKinds: ["READ", "NETWORK", "EXTERNAL"],
      permissionRequirement: "ASSISTED",
      approvalRequirement: true,
      owner: "src/live-data-rpc.ts",
      implementationBinding: "rpc governed read seam",
      tests: TESTS,
    },
    equipment: {
      provider: "RPC proxy + direct fallback",
      version: EQUIP_VERSION,
      connected: "WIRED",
      cost: "UNKNOWN",
      reliability: "UNKNOWN",
      risk: "UNKNOWN",
      governingSystem: "Capabilities",
    },
  },
  {
    tool: {
      id: "security-scan-read",
      classId: "security",
      name: "Security Scan Read",
      description:
        "Angel security model reads: evidence-gated alert state, prepare-only remediations. Threat knowledge never becomes transactional; Globe red only for verified active alerts.",
      capabilities: ["read", "alert-state", "prepare-remediation"],
      accessKinds: ["READ", "SENSITIVE"],
      permissionRequirement: "ASSISTED",
      approvalRequirement: true,
      owner: "packages/knowledge-data/src/angel-security-model.ts",
      implementationBinding: "angel security summary seam",
      tests: TESTS,
    },
    equipment: {
      provider: "Angel security registry",
      version: EQUIP_VERSION,
      connected: "STRUCTURED",
      cost: "UNKNOWN",
      reliability: "UNKNOWN",
      risk: "UNKNOWN",
      governingSystem: "Control",
    },
  },
  {
    tool: {
      id: "earnings-live-read",
      classId: "market-data",
      name: "Earnings Live Read",
      description:
        "Earnings-live keyless source reads (8 sources in src/earnings-live.ts). Registered 2026-12-15 alignment P0 so the router can see/grant/deny this seam; fetch path enforcement wiring remains open, grant null, disabled.",
      capabilities: ["read", "listings"],
      accessKinds: ["READ", "NON_FINANCIAL"],
      permissionRequirement: "READ_ONLY",
      approvalRequirement: true,
      owner: "src/earnings-live.ts",
      implementationBinding: "earnings-live governed read seam (enforcement wiring open)",
      tests: TESTS,
    },
    equipment: {
      provider: "Keyless earnings listing sources",
      version: EQUIP_VERSION, connected: "WIRED", cost: "UNKNOWN",
      reliability: "UNKNOWN", risk: "UNKNOWN", governingSystem: "Capabilities",
    },
  },
  {
    tool: {
      id: "globe-read",
      classId: "web",
      name: "Globe Read",
      description:
        "World Engine / globe source reads (alerts, layers, infrastructure). Registered 2026-12-15 alignment P0; community evidence never lights verified pins; grant null, disabled.",
      capabilities: ["read", "globe-layers", "alerts"],
      accessKinds: ["READ", "NETWORK", "EXTERNAL"],
      permissionRequirement: "ASSISTED",
      approvalRequirement: true,
      owner: "src/globe-infrastructure.ts",
      implementationBinding: "globe governed read seam (enforcement wiring open)",
      tests: TESTS,
    },
    equipment: {
      provider: "Globe keyless sources",
      version: EQUIP_VERSION, connected: "WIRED", cost: "UNKNOWN",
      reliability: "UNKNOWN", risk: "UNKNOWN", governingSystem: "Capabilities",
    },
  },
  {
    tool: {
      id: "browser-fetch",
      classId: "web",
      name: "Browser Fetch",
      description:
        "Workforce browser-fetch capability. Registered 2026-12-15 alignment P0 mirroring the shadow grant in workforce/browser-manager honestly as STRUCTURED; not enabled by registration, grant null.",
      capabilities: ["read", "web-fetch"],
      accessKinds: ["READ", "NETWORK", "EXTERNAL"],
      permissionRequirement: "ASSISTED",
      approvalRequirement: true,
      owner: "src/workforce/browser-manager.ts",
      implementationBinding: "browser-fetch shadow seam (enforcement wiring open)",
      tests: TESTS,
    },
    equipment: {
      provider: "In-page fetch",
      version: EQUIP_VERSION, connected: "STRUCTURED", cost: "UNKNOWN",
      reliability: "UNKNOWN", risk: "UNKNOWN", governingSystem: "Capabilities",
    },
  },
];

export const SEAM_TOOL_IDS = SEAM_TOOLS.map((s) => s.tool.id);

/** Fail-closed registration of the seam tools (all-or-nothing,
 *  like registerKnowledgeTools). Idempotent-safe: already
 *  registered ids are reported, not re-registered. */
export function registerSeamTools(): ToolRecord[] {
  const fresh = SEAM_TOOLS.filter((s) => !getTool(s.tool.id));
  const errors: string[] = [];
  for (const s of fresh) {
    const errs = validateTool(s.tool);
    if (errs.length) errors.push(s.tool.id + ": " + errs.join(" "));
  }
  if (errors.length) {
    throw new Error("Seam tool registration refused (nothing registered): " + errors.join(" | "));
  }
  return fresh.map((s) => registerTool({ ...s.tool }));
}

registerSeamTools();

/** Equipment metadata for every registered tool. Knowledge tools
 *  (K1-K6) get honest defaults; seam tools carry probe evidence. */
export function equipmentFor(toolId: string): ToolEquipment | null {
  const rec = getTool(toolId);
  if (!rec) return null;
  const seam = SEAM_TOOLS.find((s) => s.tool.id === toolId);
  if (seam) {
    return {
      id: rec.id,
      name: rec.name,
      disabled: !rec.enabled,
      permissions: [rec.permissionRequirement],
      ...seam.equipment,
    };
  }
  return {
    id: rec.id,
    name: rec.name,
    provider: rec.owner,
    version: EQUIP_VERSION,
    connected: rec.classId === "knowledge" ? "WIRED" : "STRUCTURED",
    disabled: !rec.enabled,
    permissions: [rec.permissionRequirement],
    cost: "UNKNOWN",
    reliability: "UNKNOWN",
    risk: "UNKNOWN",
    governingSystem: rec.classId === "knowledge" ? "Knowledge" : "Capabilities",
  };
}

export function listEquipment(): ToolEquipment[] {
  return listTools()
    .map((t) => equipmentFor(t.id))
    .filter((e): e is ToolEquipment => e !== null);
}

/* ---- Actor capability profiles (capability != identity) ---- */

export type ActorKind = "owner" | "star" | "principal" | "angel" | "worker" | "micro-worker";

/** Grant PROPOSALS per actor kind. Not grants: owner confirms via
 *  grantTool. Worker ceiling = parent (enforced in decide());
 *  micro-worker gets knowledge reads only. Angel = proposal-only
 *  until RQ5 gives Angels a router actor kind. */
export const ACTOR_TOOL_PROPOSALS: Record<ActorKind, readonly string[]> = {
  owner: ["*"],
  star: [
    "encyclopedia-read", "world-engine-read", "search", "knowledge-layer-query",
    "relationship-lookup", "reference-resolution",
    "market-data-read", "dex58-live-read", "api-panel-read",
    "earnings-discovery", "wallet-watch-read", "rpc-network-read", "security-scan-read",
    "earnings-live-read", "globe-read", "browser-fetch",
  ],
  principal: [
    "encyclopedia-read", "world-engine-read", "search", "knowledge-layer-query",
    "relationship-lookup", "reference-resolution",
    "market-data-read", "dex58-live-read", "earnings-discovery", "earnings-live-read", "globe-read",
  ],
  angel: ["knowledge-layer-query", "security-scan-read", "search"],
  worker: [
    "encyclopedia-read", "search", "knowledge-layer-query",
    "market-data-read", "earnings-discovery",
  ],
  "micro-worker": ["encyclopedia-read", "search"],
};

/** Knowledge profile lenses: KL domains each actor kind may ask
 *  about. The KL gate still decides every read; a lens never
 *  grants. Domains mirror the registered knowledge tools. */
export const ACTOR_KNOWLEDGE_LENS: Record<ActorKind, readonly string[]> = {
  owner: ["*"],
  star: ["encyclopedia", "worldEngine", "search"],
  principal: ["encyclopedia", "worldEngine", "search"],
  angel: ["search"],
  worker: ["encyclopedia", "search"],
  "micro-worker": ["encyclopedia"],
};

export interface CapabilityProfile {
  actorKind: ActorKind;
  /** Tools proposed for this kind (owner confirms grants). */
  proposedTools: readonly string[];
  /** Truthful availability right now: proposed AND granted+enabled. */
  availableTools: string[];
  unavailableTools: string[];
  knowledgeLens: readonly string[];
  maxWorkers: number;
  note: string;
}

export function capabilityProfile(kind: ActorKind): CapabilityProfile {
  const proposed = ACTOR_TOOL_PROPOSALS[kind];
  const ids = proposed.includes("*") ? listTools().map((t) => t.id) : [...proposed];
  const available: string[] = [];
  const unavailable: string[] = [];
  for (const id of ids) {
    const rec = getTool(id);
    if (rec && rec.enabled && rec.grant && rec.availability === "AVAILABLE") available.push(id);
    else unavailable.push(id);
  }
  return {
    actorKind: kind,
    proposedTools: proposed,
    availableTools: available,
    unavailableTools: unavailable,
    knowledgeLens: ACTOR_KNOWLEDGE_LENS[kind],
    maxWorkers: maxWorkersFor(kind),
    note:
      kind === "angel"
        ? "Proposal-only: Angels have no router actor kind yet (RQ5); decide() denies Angel actors unknown-actor."
        : "Capability comes from the Tool Router, not identity. Proposals are not grants; owner confirms.",
  };
}

/* ---- Parent-controlled expansion ceilings ---- */

/** Conservative defaults (owner examples: principal 50 / analyst 3
 *  / micro-worker 0 — mechanism implemented, values configurable,
 *  defaults kept conservative until the owner raises them). */
export const DEFAULT_MAX_WORKERS: Record<ActorKind, number> = {
  owner: 0,
  star: 12,
  principal: 10,
  angel: 0,
  worker: 3,
  "micro-worker": 0,
};

let maxWorkersConfig: Record<ActorKind, number> = { ...DEFAULT_MAX_WORKERS };

export function maxWorkersFor(kind: ActorKind): number {
  return maxWorkersConfig[kind];
}

/** Owner-side configuration. Values must be non-negative integers;
 *  micro-worker ceiling can never exceed 0 by mechanism. */
export function configureMaxWorkers(partial: Partial<Record<ActorKind, number>>): Record<ActorKind, number> {
  for (const [kind, value] of Object.entries(partial)) {
    if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
      throw new Error("maxWorkers for " + kind + " must be a non-negative integer.");
    }
    if (kind === "micro-worker" && value !== 0) {
      throw new Error("micro-worker maxWorkers is fixed at 0: micro-workers never spawn.");
    }
    maxWorkersConfig[kind as ActorKind] = value;
  }
  return { ...maxWorkersConfig };
}

/** Spawn check: parent kind + current child count -> allowed? */
export function canSpawnWorker(
  parentKind: ActorKind,
  currentChildren: number,
): { allowed: boolean; ceiling: number; reason: string } {
  const ceiling = maxWorkersFor(parentKind);
  if (currentChildren < 0 || !Number.isInteger(currentChildren)) {
    return { allowed: false, ceiling, reason: "Child count must be a non-negative integer." };
  }
  if (currentChildren >= ceiling) {
    return {
      allowed: false,
      ceiling,
      reason:
        "Parent-controlled ceiling reached: " + parentKind + " maxWorkers=" + ceiling +
        " (current " + currentChildren + "). No runaway spawning.",
    };
  }
  return { allowed: true, ceiling, reason: "Within parent ceiling " + ceiling + "." };
}

/* ---- Runtime enforcement (never UI-only) ---- */

export interface EnforcementVerdict {
  execute: boolean;
  decision: ToolDecision;
  reason: string;
}

/** Request -> Permission Law -> Tool Router -> Execute or Deny.
 *  The ONLY sanctioned path to run a tool seam: execute=true
 *  only on an ALLOWED router decision. REQUIRES_APPROVAL and
 *  DENIED both stop execution; the decision is logged with actor
 *  attribution by requestTool(). */
export function enforceToolUse(
  actor: RouterActor,
  toolId: string,
  intent: ToolIntent,
): EnforcementVerdict {
  const decision = requestTool(actor, toolId, intent);
  if (decision.decision === "ALLOWED") {
    return { execute: true, decision, reason: "Tool Router ALLOWED; seam may run." };
  }
  return {
    execute: false,
    decision,
    reason:
      "Tool Router " + decision.decision + " — execution stopped at the router, not the UI. " +
      (decision.reason ?? ""),
  };
}
