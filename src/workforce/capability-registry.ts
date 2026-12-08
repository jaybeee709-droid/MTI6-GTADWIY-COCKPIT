/**
 * Capability Registry — the Universal Capability Registry as an
 * OS component (Constitution §3; MAP-WORKFORCE-REGISTRY.md).
 *
 * Rule: draw from the registry, never hard-code. A caller names
 * category + capability, never provider name/key/URL. Resolution
 * at call time via the routing rule (best capable → free capacity
 * → fastest acceptable → privacy permitted → fallback → local).
 * No bot is built around a single model or single provider.
 *
 * Entry fields: name, category (Integration Framework
 * categories), what it does, owner (every tool has an owner),
 * who uses it, permission class (from the Capability Model),
 * ladder level, cost/quota shape, measured health (measured
 * health wins over static listing), provenance.
 *
 * Lifecycle: registration → versioning → discovery → retirement.
 * Retirement never deletes history. A capability with no
 * permission class is not drawable. If a provider dies or goes
 * paid, mark the entry and fall back — the caller never breaks
 * silently.
 *
 * 8-level capability ladder: Observe → Research → Analyze →
 * Create → Operate → Coordinate → Automate → Owner-Gated
 * Execution. Level 8 maps to OWNER/OWNER_ONLY (Daniel only; no
 * bot, Tribe principal, worker, screen, or session holds it).
 *
 * No provider is picked anywhere in this build. The Registry
 * starts EMPTY — entries are registered with an owner, a
 * permission class, and a ladder level, and resolution over an
 * empty Registry is BLOCKED with the missing capability named.
 * DeepSeek is REVOKED — it is never mapped or used; a
 * registration naming DeepSeek is refused.
 *
 * Availability is measured from Resource State; today it is
 * UNKNOWN — not zero, not free. Cost is a recorded estimate
 * until measured spend exists; free-first (D2).
 */
import type { AuditPort, CallEnvelope, PermissionLevel, WorkLedgerPort } from './ports';

export const CAPABILITY_LADDER = [
  'Observe',
  'Research',
  'Analyze',
  'Create',
  'Operate',
  'Coordinate',
  'Automate',
  'Owner-Gated Execution',
] as const;
export type CapabilityLadderLevel = (typeof CAPABILITY_LADDER)[number];

/** Level 8 maps to OWNER/OWNER_ONLY (Daniel only). */
export const LADDER_LEVEL_8_PERMISSION: PermissionLevel = 'OWNER_ONLY';

export function ladderLevelIndex(level: CapabilityLadderLevel): number {
  return CAPABILITY_LADDER.indexOf(level);
}

/** A ladder level never grants a permission level (MAP-
 *  PERMISSION-ENGINE §3.4). Level 8 in capability does not
 *  thereby hold Level 8 authority. */
export function ladderLevelPermission(level: CapabilityLadderLevel): PermissionLevel | 'CAPABILITY_ONLY' {
  if (level === 'Owner-Gated Execution') return 'OWNER_ONLY';
  return 'CAPABILITY_ONLY';
}

export const CAPABILITY_CATEGORIES = [
  'Mapping & World',
  'Knowledge & Search',
  'AI Providers',
  'Browser Automation',
  'Development Platforms',
  'Tools',
  'Devices',
  'Services',
  'Workflows',
  'Intelligence Sources',
] as const;
export type CapabilityCategory = (typeof CAPABILITY_CATEGORIES)[number];

export type CapabilityLifecycle = 'REGISTERED' | 'VERSIONED' | 'DISCOVERABLE' | 'RETIRED';

export interface CapabilityEntry {
  id: string;
  name: string;
  category: CapabilityCategory;
  /** What it does, in words. */
  description: string;
  /** Every tool has an owner, e.g. Issachar Pathfinder →
   *  Browser Tools; Joseph Forge → GitHub Tools; Gad Foundation
   *  → Server Tools; Issachar Logos → Encyclopedia Tools. */
  owner: string;
  /** Who uses it — Tribe / Division / worker kinds. */
  usedBy: string[];
  /** From the Capability Model. A capability with no
   *  permission class is not drawable. */
  permissionClass: PermissionLevel | null;
  ladderLevel: CapabilityLadderLevel;
  costQuotaShape: string;
  /** Measured health wins over static listing. UNKNOWN until
   *  measured — not zero, not free. */
  measuredHealth: 'HEALTHY' | 'DEGRADED' | 'DOWN' | 'UNKNOWN';
  provenance: { source: string; sourceRef: string; note: string };
  lifecycle: CapabilityLifecycle;
  version: number;
  history: { at: number; note: string; actor: string }[];
  /** Set when a provider dies or goes paid — the entry is
   *  marked and callers fall back, never break silently. */
  providerStatus: 'ACTIVE' | 'DIED' | 'WENT_PAID' | 'UNKNOWN';
}

export interface RegisterCapabilityInput {
  name: string;
  category: CapabilityCategory;
  description: string;
  owner: string;
  usedBy: string[];
  permissionClass: PermissionLevel | null;
  ladderLevel: CapabilityLadderLevel;
  costQuotaShape: string;
  provenance: { source: string; sourceRef: string; note: string };
  registeredBy: string;
}

export interface CapabilityResolution {
  outcome: 'RESOLVED' | 'BLOCKED' | 'DEFERRED';
  capability: string;
  category: string;
  /** Ordered candidates, best first, per the routing rule. */
  candidates: { entryId: string; name: string; reason: string }[];
  chosen: { entryId: string; name: string } | null;
  reason: string;
  /** Fallback steps taken, in order — never silent. */
  fallbackStepsTaken: string[];
}

export function createCapabilityRegistry(deps: { ledger: WorkLedgerPort; audit: AuditPort }): {
  registerCapability(input: RegisterCapabilityInput): { entry: CapabilityEntry | null; error: string | null };
  getCapability(id: string): CapabilityEntry | null;
  listCapabilities(): CapabilityEntry[];
  retireCapability(id: string, reason: string, actor: string): { entry: CapabilityEntry | null; error: string | null };
  markProviderStatus(id: string, status: CapabilityEntry['providerStatus'], actor: string): { entry: CapabilityEntry | null; error: string | null };
  resolveCapability(category: string, capability: string): CapabilityResolution;
  isDrawable(entry: CapabilityEntry): { drawable: boolean; reason: string };
} {
  const store = new Map<string, CapabilityEntry>();
  let seq = 0;

  const envelope = (capability: string, result: string): CallEnvelope => ({
    who: 'system',
    whichBot: null,
    whatTask: null,
    whichCapability: capability,
    whichData: 'capability-registry',
    whatAuthority: 'Capability Registry — draw from the registry, never hard-code',
    whatItCost: 'UNMEASURED — no measured spend',
    whatResult: result,
  });

  function isDrawable(entry: CapabilityEntry): { drawable: boolean; reason: string } {
    if (entry.lifecycle === 'RETIRED') return { drawable: false, reason: `Capability ${entry.name} is RETIRED — retirement never deletes history, but the entry is not drawable.` };
    if (entry.permissionClass === null) return { drawable: false, reason: `Capability ${entry.name} has no permission class — a capability with no permission class is not drawable.` };
    if (entry.permissionClass === 'OWNER_ONLY') return { drawable: false, reason: `Capability ${entry.name} is OWNER_ONLY — Daniel only; no bot, Tribe principal, worker, screen, or session holds it.` };
    if (entry.providerStatus === 'DIED' || entry.providerStatus === 'WENT_PAID') {
      return { drawable: false, reason: `Capability ${entry.name} provider ${entry.providerStatus === 'DIED' ? 'died' : 'went paid'} — marked, fall back, never break silently.` };
    }
    return { drawable: true, reason: `Capability ${entry.name} is drawable.` };
  }

  return {
    registerCapability(input: RegisterCapabilityInput): { entry: CapabilityEntry | null; error: string | null } {
      // DeepSeek is REVOKED — never mapped or used.
      if (/deepseek/i.test(input.name) || /deepseek/i.test(input.description) || /deepseek/i.test(input.provenance.source)) {
        const reason = 'Registration refused: DeepSeek is REVOKED — it is not an AI Provider option and must not be mapped or used.';
        deps.audit.emit({
          envelope: envelope(input.name, `REFUSED — ${reason}`),
          action: 'WORKFORCE_REGISTRY_CHANGE',
          target: { kind: 'workforce', component: 'capability-registry' },
          result: 'REFUSED',
          reason,
          approval: null,
          gateType: 'Approval',
        });
        return { entry: null, error: reason };
      }
      if (!input.owner.trim()) return { entry: null, error: 'Registration refused: every tool has an owner — owner is required.' };
      if (!CAPABILITY_CATEGORIES.includes(input.category)) {
        return { entry: null, error: `Unknown capability category: ${input.category}.` };
      }
      seq += 1;
      const id = `cap-${Date.now().toString(36)}-${seq}`;
      const now = Date.now();
      const entry: CapabilityEntry = {
        id,
        name: input.name,
        category: input.category,
        description: input.description,
        owner: input.owner,
        usedBy: [...input.usedBy],
        permissionClass: input.permissionClass,
        ladderLevel: input.ladderLevel,
        costQuotaShape: input.costQuotaShape,
        measuredHealth: 'UNKNOWN',
        provenance: { ...input.provenance },
        lifecycle: 'REGISTERED',
        version: 1,
        history: [{ at: now, note: `Registered by ${input.registeredBy}.`, actor: input.registeredBy }],
        providerStatus: 'UNKNOWN',
      };
      store.set(id, entry);
      deps.audit.emit({
        envelope: envelope(input.name, 'SUCCESS — capability registered.'),
        action: 'WORKFORCE_REGISTRY_CHANGE',
        target: { kind: 'workforce', component: 'capability-registry' },
        result: 'SUCCESS',
        reason: `Capability ${input.name} registered (category ${input.category}, owner ${input.owner}).`,
        approval: null,
        gateType: 'Confirmation',
      });
      return { entry, error: null };
    },

    getCapability(id: string): CapabilityEntry | null {
      return store.get(id) ?? null;
    },

    listCapabilities(): CapabilityEntry[] {
      return [...store.values()];
    },

    retireCapability(id: string, reason: string, actor: string): { entry: CapabilityEntry | null; error: string | null } {
      const entry = store.get(id);
      if (!entry) return { entry: null, error: `Capability not found: ${id}.` };
      if (entry.lifecycle === 'RETIRED') return { entry, error: 'Capability is already RETIRED — retirement never deletes history.' };
      const now = Date.now();
      const retired: CapabilityEntry = {
        ...entry,
        lifecycle: 'RETIRED',
        version: entry.version + 1,
        history: [...entry.history, { at: now, note: `Retired: ${reason}.`, actor }],
      };
      store.set(id, retired);
      deps.audit.emit({
        envelope: envelope(entry.name, `SUCCESS — retired: ${reason}.`),
        action: 'WORKFORCE_REGISTRY_CHANGE',
        target: { kind: 'workforce', component: 'capability-registry' },
        result: 'SUCCESS',
        reason: `Capability ${entry.name} retired: ${reason}. History preserved.`,
        approval: null,
        gateType: 'Confirmation',
      });
      return { entry: retired, error: null };
    },

    markProviderStatus(id: string, status: CapabilityEntry['providerStatus'], actor: string): { entry: CapabilityEntry | null; error: string | null } {
      const entry = store.get(id);
      if (!entry) return { entry: null, error: `Capability not found: ${id}.` };
      const now = Date.now();
      const updated: CapabilityEntry = {
        ...entry,
        providerStatus: status,
        version: entry.version + 1,
        history: [...entry.history, { at: now, note: `Provider status → ${status}. Callers fall back; never break silently.`, actor }],
      };
      store.set(id, updated);
      return { entry: updated, error: null };
    },

    resolveCapability(category: string, capability: string): CapabilityResolution {
      // Draw from the registry, never hard-code: the caller names
      // category + capability, never provider name/key/URL.
      const matches = [...store.values()].filter(
        (e) => e.category === category && e.name === capability,
      );
      if (matches.length === 0) {
        return {
          outcome: 'BLOCKED',
          capability,
          category,
          candidates: [],
          chosen: null,
          reason: `Capability "${capability}" in category "${category}" is not registered — a missing capability is a routing blocker, not a guess.`,
          fallbackStepsTaken: [],
        };
      }
      // Routing rule, in order: best capable → free capacity →
      // fastest acceptable → privacy permitted → fallback → local.
      // Availability is UNKNOWN (Resource State missing) and cost
      // is an estimate until measured — so ordering today is by
      // ladder level and measured health, with UNKNOWN availability
      // recorded, never assumed free.
      const drawable = matches.filter((e) => isDrawable(e).drawable);
      if (drawable.length === 0) {
        return {
          outcome: 'BLOCKED',
          capability,
          category,
          candidates: matches.map((e) => ({ entryId: e.id, name: e.name, reason: isDrawable(e).reason })),
          chosen: null,
          reason: `Capability "${capability}" is registered but no entry is drawable: ${matches.map((e) => isDrawable(e).reason).join(' ')}`,
          fallbackStepsTaken: ['best capable — no drawable entry', 'fallback — none designated', 'local — none available'],
        };
      }
      const ordered = [...drawable].sort((a, b) => {
        const healthRank = (h: CapabilityEntry['measuredHealth']) =>
          h === 'HEALTHY' ? 0 : h === 'UNKNOWN' ? 1 : h === 'DEGRADED' ? 2 : 3;
        return healthRank(a.measuredHealth) - healthRank(b.measuredHealth) ||
          ladderLevelIndex(b.ladderLevel) - ladderLevelIndex(a.ladderLevel);
      });
      const chosen = ordered[0];
      return {
        outcome: 'RESOLVED',
        capability,
        category,
        candidates: ordered.map((e) => ({
          entryId: e.id,
          name: e.name,
          reason: `ladder ${e.ladderLevel}, measured health ${e.measuredHealth} (availability UNKNOWN — Resource State missing; not assumed free).`,
        })),
        chosen: { entryId: chosen.id, name: chosen.name },
        reason: `Resolved from the Registry by category + capability (never a provider name). Availability UNKNOWN — recorded, not assumed.`,
        fallbackStepsTaken: ['best capable'],
      };
    },

    isDrawable,
  };
}
