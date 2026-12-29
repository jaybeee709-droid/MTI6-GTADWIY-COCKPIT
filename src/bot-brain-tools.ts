/* MTI6 bot brain lane B — tool registry + governed tool use
 * (patch-ready, staged 2026-12-29, NOT applied to the tree).
 *
 * Extends, does not replace:
 *  - src/tool-router-{vocab,registry,scope,decide,equip,grants}.ts
 *    (23 classes, fail-closed grants, owner-only confirm, decision
 *    log, seam equipment WIRED/STRUCTURED/NOT_CONNECTED, advisory
 *    STAR knowledge path — KL gate remains the enforcer there).
 *  - src/gateway-action-census.ts (166 actions / 108 families,
 *    access kinds, execution DISABLED on every entry).
 *  - netlify/functions/mti6-proxy-guard.mjs ACTION_TIERS (166 tiered:
 *    keyless 76, keyed 62, owner 10, status 8, inference 4, always 3,
 *    quote 3) + PROVIDER_BUDGETS (observe mode today; ratecap/
 *    enforce needs a separate Daniel tap — dispatcher clamps mode).
 *
 * What this layer adds: the missing BINDING between a bot-facing
 * tool and the gateway actions it may call, with per-actor budgets
 * and owner gates decided in ONE pure function. A tool's existence
 * never implies permission; a gateway action's existence never
 * implies a bot may call it. Execution (sign/send/swap/move) is
 * structurally absent: no decision value enables it.
 */

import type { BrainActor } from './bot-brain-memory.ts';

export const BRAIN_TOOLS_VERSION = 'bot-brain-tools-v1-2026-12-29';

/* Gateway guard tiers (mti6-proxy-guard.mjs ACTION_TIERS). */
export type GatewayTier = 'status' | 'keyless' | 'keyed' | 'quote' | 'inference' | 'owner' | 'always';

/* Census access kinds (gateway-action-census.ts GatewayAccess). */
export type GatewayAccess =
  | 'READ_ONLY' | 'QUOTE_ONLY' | 'INFERENCE_ONLY' | 'VALIDATOR_ONLY'
  | 'REFUSED_STAGE_0' | 'UPSTREAM_JOB_CREATE' | 'LOCAL_STATE_WRITE'
  | 'PAPER_LEDGER_WRITE';

export interface GatewayActionBinding {
  action: string;            // e.g. 'market.prices' — from the census, never invented
  tier: GatewayTier;
  access: GatewayAccess;
  family: string;
  /** Provider budget label in PROVIDER_BUDGETS, or null = unmetered/internal. */
  budgetLabel: string | null;
}

export interface BrainTool {
  id: string;                // tool-router id, e.g. 'market-data-read'
  classId: string;           // one of the 23 tool classes
  connected: 'WIRED' | 'STRUCTURED' | 'NOT_CONNECTED';
  /** Gateway actions this tool may call when granted. Empty = local-only tool. */
  gatewayActions: GatewayActionBinding[];
  /** Hard ceiling: actors above this kind never get the tool. */
  maxActor: 'owner' | 'star' | 'principal' | 'worker';
  execution: 'DISABLED';     // literal — no other value type-checks
}

/* Financial classes (tool-router-vocab FINANCIAL_CLASSES): granting
 * records consideration only; use is always REQUIRE_APPROVAL and the
 * quote/read leg is the only callable surface. */
export const FINANCIAL_CLASS_IDS = [
  'dex', 'aggregator', 'bridge', 'lending', 'staking',
  'restaking', 'yield', 'derivatives', 'rwa', 'nft',
] as const;

/* ---- Budgets ----------------------------------------------------- */
/* Two independent budget walls, both must pass:
 *  1. Gateway/provider budget (PROVIDER_BUDGETS in the guard):
 *     protects provider allowances; owner reserve is owner-only.
 *  2. Bot budget (this layer): per actor kind + tool, per day and
 *     per mission/tick. UNKNOWN cost is never zero — a tool with
 *     unmeasured cost gets the smallest budget, not an unlimited one.
 * Numbers below are PROPOSED defaults for owner ruling, sized under
 * the guard's per-IP tier caps (status 10/min, keyless 60, keyed 20,
 * quote 10, inference 5, owner 30) and the tick cap (24 upstream
 * calls/tick, botsTick label). */
export interface BotBudget {
  perDay: number;
  perMission: number;
  /** Inference/token-ish tools also cap by this; null = n/a. */
  perDayUnits: number | null;
}
export const PROPOSED_BUDGETS: Record<string, BotBudget> = {
  // key: `${actorKind}:${toolClassId}` — most specific wins, then class, then default
  'star:inference': { perDay: 200, perMission: 20, perDayUnits: null },
  'principal:inference': { perDay: 50, perMission: 10, perDayUnits: null },
  'star:market-data': { perDay: 1000, perMission: 100, perDayUnits: null },
  'principal:market-data': { perDay: 300, perMission: 50, perDayUnits: null },
  'worker:market-data': { perDay: 100, perMission: 24, perDayUnits: null },
  'star:web': { perDay: 200, perMission: 20, perDayUnits: null },
  'principal:web': { perDay: 60, perMission: 10, perDayUnits: null },
  'default': { perDay: 100, perMission: 20, perDayUnits: null },
};
export function budgetFor(actorKind: string, classId: string): BotBudget {
  return PROPOSED_BUDGETS[`${actorKind}:${classId}`] ?? PROPOSED_BUDGETS['default'];
}

export interface BudgetUsage {
  usedToday: number;       // MEASURED from decision log; unmeasured = pass null upstream
  usedThisMission: number;
}

/* ---- Owner gates -------------------------------------------------- */
/* Gate ladder, strictest wins. Owner approval is a recorded event
 * (grant/scope confirm, or per-use tap), never inferred from chat
 * tone, never carried across tools, missions, or days. */
export type Gate =
  | 'ALLOWED_READ'        // granted + in scope + in budget + read leg
  | 'REQUIRE_APPROVAL'    // owner tap needed for this use
  | 'DENIED_NOT_GRANTED'
  | 'DENIED_NOT_CONNECTED'
  | 'DENIED_BUDGET'
  | 'DENIED_OWNER_ONLY'   // tier 'owner' actions: bots never call, even STAR
  | 'DENIED_EXECUTION'    // financial execution / REFUSED_STAGE_0 — no path exists
  | 'DENIED_CEILING';     // actor above tool ceiling / worker above parent

export interface ToolUseRequest {
  actor: BrainActor;
  tool: BrainTool;
  action: string;                 // gateway action requested, or 'local'
  granted: boolean;               // tool-router grant in force for this actor+scope
  inScope: boolean;               // scope match (tool-router-scope matchScopeForUse)
  usage: BudgetUsage | null;      // null = unmeasured -> fail closed for keyed/inference
  ownerApprovedThisUse: boolean;  // recorded per-use owner tap
}

export interface ToolUseDecision {
  gate: Gate;
  reason: string;
  execution: 'DISABLED';
  /** Decision-log record shape (append via tool-router decision log). */
  log: {
    at: string; actor: string; toolId: string; action: string;
    gate: Gate; budgetLabel: string | null;
  };
}

const ACTOR_RANK: Record<string, number> = {
  owner: 0, star: 1, principal: 2, angel: 2, worker: 3, 'micro-worker': 4,
};

export function decideToolUse(req: ToolUseRequest, now: Date = new Date()): ToolUseDecision {
  const actorLabel = req.actor.kind === 'principal' ? req.actor.principalId
    : req.actor.kind === 'angel' ? req.actor.angelId : req.actor.kind;
  const binding = req.tool.gatewayActions.find((b) => b.action === req.action) ?? null;
  const done = (gate: Gate, reason: string): ToolUseDecision => ({
    gate, reason, execution: 'DISABLED',
    log: { at: now.toISOString(), actor: actorLabel, toolId: req.tool.id, action: req.action, gate, budgetLabel: binding?.budgetLabel ?? null },
  });

  // 1. Execution is not a gate that opens. Ever, in this build.
  if (binding?.access === 'REFUSED_STAGE_0')
    return done('DENIED_EXECUTION', 'REFUSED_STAGE_0 action: no execution path exists; ladder ends at PREPARED.');
  const financial = (FINANCIAL_CLASS_IDS as readonly string[]).includes(req.tool.classId);
  if (financial && binding && binding.access !== 'READ_ONLY' && binding.access !== 'QUOTE_ONLY' && binding.access !== 'VALIDATOR_ONLY')
    return done('DENIED_EXECUTION', 'Financial tool: only read/quote/validator legs are callable; execution DISABLED.');

  // 2. Owner-tier gateway actions are owner-only (memory.load/save/
  //    clear, bots.tick, cesium.token, coinbase.viewOnly, ...).
  //    STAR supervises bots; he does not inherit owner tier.
  if (binding?.tier === 'owner' && req.actor.kind !== 'owner')
    return done('DENIED_OWNER_ONLY', `Gateway action ${req.action} is owner-tier; bots never call it.`);

  // 3. Ceiling: worker <= parent principal <= STAR <= owner.
  if (ACTOR_RANK[req.actor.kind] > ACTOR_RANK[req.tool.maxActor] && req.actor.kind !== 'owner')
    return done('DENIED_CEILING', `Tool ceiling is ${req.tool.maxActor}; actor ${req.actor.kind} exceeds it.`);
  if (req.actor.kind === 'angel')
    return done('REQUIRE_APPROVAL', 'Angels are proposal-only until owner ruling gives them a router actor kind (RQ5).');

  // 4. Connected truth: NOT_CONNECTED / STRUCTURED never fake a call.
  if (req.tool.connected === 'NOT_CONNECTED')
    return done('DENIED_NOT_CONNECTED', 'Seam NOT_CONNECTED: granting would flip availability without a connected leg.');
  if (req.tool.connected === 'STRUCTURED' && binding)
    return done('DENIED_NOT_CONNECTED', 'STRUCTURED tool has records/pipeline only; no live gateway leg to call.');

  // 5. Grant + scope (tool-router law: existence != permission).
  if (!req.granted || !req.inScope)
    return done('DENIED_NOT_GRANTED', 'No in-force owner-confirmed grant/scope for this actor and tool.');

  // 6. Action must be bound to the tool (no reaching sideways into
  //    the other 165 actions through a granted tool).
  if (req.action !== 'local' && !binding)
    return done('DENIED_NOT_GRANTED', `Action ${req.action} is not bound to tool ${req.tool.id}.`);

  // 7. Budgets: unmeasured usage fails closed for metered tiers.
  const budget = budgetFor(req.actor.kind, req.tool.classId);
  const metered = binding !== null && ['keyed', 'inference', 'quote'].includes(binding.tier);
  if (metered && req.usage === null)
    return done('DENIED_BUDGET', 'Usage unmeasured (UNKNOWN, never zero): metered action fails closed until counted.');
  if (req.usage && (req.usage.usedToday >= budget.perDay || req.usage.usedThisMission >= budget.perMission))
    return done('DENIED_BUDGET', `Bot budget exhausted (day ${req.usage.usedToday}/${budget.perDay}, mission ${req.usage.usedThisMission}/${budget.perMission}). Provider budget is a separate wall.`);

  // 8. Approval-required surfaces: financial consideration, media/
  //    device classes, inference spend, local-state writes.
  const approvalClass = financial || ['voice', 'camera', 'device', 'github-code', 'cloud-compute'].includes(req.tool.classId);
  if ((approvalClass || binding?.tier === 'inference' || binding?.access === 'LOCAL_STATE_WRITE' || binding?.access === 'UPSTREAM_JOB_CREATE')
      && !req.ownerApprovedThisUse && req.actor.kind !== 'owner')
    return done('REQUIRE_APPROVAL', 'Owner tap required for this use (financial/media/device/inference/write surface).');

  return done('ALLOWED_READ', 'Granted, in scope, in budget, read/quote leg. Execution remains DISABLED.');
}

/* ---- Registry validation ------------------------------------------ */
/* Every binding must name a real census action with matching tier;
 * the caller passes the census-derived set so this module never
 * re-types the 166 actions (single home: gateway-action-census.ts +
 * ACTION_TIERS). Drift = validation error, not silent widening. */
export function validateToolRegistry(
  tools: BrainTool[],
  census: Map<string, { tier: GatewayTier; access: GatewayAccess; family: string }>,
): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const t of tools) {
    if (seen.has(t.id)) errors.push(`duplicate tool id ${t.id}`);
    seen.add(t.id);
    if (t.execution !== 'DISABLED') errors.push(`${t.id}: execution must be DISABLED`);
    for (const b of t.gatewayActions) {
      const c = census.get(b.action);
      if (!c) { errors.push(`${t.id}: action ${b.action} not in gateway census (166) — invented or drifted`); continue; }
      if (c.tier !== b.tier) errors.push(`${t.id}: ${b.action} tier ${b.tier} != guard tier ${c.tier}`);
      if (c.access !== b.access) errors.push(`${t.id}: ${b.action} access ${b.access} != census access ${c.access}`);
      if (b.tier === 'owner' && t.maxActor !== 'owner')
        errors.push(`${t.id}: binds owner-tier ${b.action} but ceiling is ${t.maxActor} — owner actions bind only to owner-ceiling tools`);
    }
  }
  return errors;
}

/* Example bindings (shape only; full table is generated from the
 * census at patch time, reviewed family by family — see
 * 02-TOOL-REGISTRY-GOVERNED-USE.md). */
export const EXAMPLE_TOOLS: BrainTool[] = [
  {
    id: 'market-data-read', classId: 'market-data', connected: 'WIRED', maxActor: 'worker',
    execution: 'DISABLED',
    gatewayActions: [
      { action: 'market.prices', tier: 'keyed', access: 'QUOTE_ONLY', family: 'market', budgetLabel: 'coingecko' },
    ],
  },
  {
    id: 'star-inference', classId: 'cloud-compute', connected: 'WIRED', maxActor: 'star',
    execution: 'DISABLED',
    gatewayActions: [
      { action: 'star.chat', tier: 'inference', access: 'INFERENCE_ONLY', family: 'star', budgetLabel: 'star' },
    ],
  },
];
