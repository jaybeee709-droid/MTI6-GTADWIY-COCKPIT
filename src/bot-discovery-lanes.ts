/* Bot discovery lanes update (2026-12-13) — Tier 9 keyless
 * providers mapped onto governed bot discovery lanes, feeding
 * the EXISTING candidate-discovery intake contract
 * (src/candidate-discovery.ts) instead of a duplicate universe.
 *
 * Law: discovery is not verification. Every proposal built here
 * is a RESOURCE proposal, UNVERIFIED, with source provenance and
 * an actor reference (a canonical Tribe principal assignment —
 * identity permanent, lane work is an assignment; STAR commands
 * and is never a lane worker). DNS/RDAP answers are identity
 * EVIDENCE for review, never a trust verdict; a domain match is
 * never identity proof. Nothing here connects a provider,
 * promotes a record, prepares a transaction, or executes —
 * connection stays with the owner ResourceEngine gate, and the
 * opportunity pipeline still caps at PREPARED.
 *
 * Lane assignment is deterministic rotation over the 12 Tribe
 * principals by provider position, so the roster is stable
 * across reloads and every principal carries discovery work.
 * Lane health is measured counts of Observation statuses the
 * caller supplies — never a score, never fabricated activity:
 * with no observations supplied every lane reads NOT_FETCHED. */
import { TIER9_PROVIDERS, type Tier9Provider } from './live-data-tier9';
import { TRIBE_PRINCIPALS } from './worlds-data';
import {
  validateDiscoveryProposal,
  type DiscoveryProposal,
} from './candidate-discovery';
import type { ObsStatus } from './live-data-core';

export type BotDiscoveryLane =
  | 'CHAIN_OBSERVATION'
  | 'SCHOLARLY'
  | 'DOMAIN_IDENTITY'
  | 'DNS_IDENTITY';

export interface DiscoveryLaneDef {
  lane: BotDiscoveryLane;
  title: string;
  purpose: string;
  /** What a bot may do in this lane — read/review only. */
  allowedActions: string[];
  /** Hard stops, stated on the lane itself. */
  forbidden: string[];
  providerIds: string[];
}

export const BOT_DISCOVERY_LANES: DiscoveryLaneDef[] = [
  {
    lane: 'CHAIN_OBSERVATION',
    title: 'Chain observation',
    purpose: 'Watch NEAR/Cosmos public status legs for liveness/version evidence feeding DEX practice and network intelligence review.',
    allowedActions: ['MONITOR', 'ANALYZE', 'record Observation with provenance', 'propose RESOURCE candidate'],
    forbidden: ['sign', 'broadcast', 'claim a height the endpoint did not report', 'treat node version as verification'],
    providerIds: TIER9_PROVIDERS.filter((p) => p.discoveryLane === 'CHAIN_OBSERVATION').map((p) => p.id),
  },
  {
    lane: 'SCHOLARLY',
    title: 'Scholarly / dataset discovery',
    purpose: 'Find literature and dataset records (Europe PMC, DataCite) as research evidence for encyclopedia and opportunity review.',
    allowedActions: ['search catalogue metadata', 'record hit counts as reported', 'propose RESOURCE candidate'],
    forbidden: ['present citation counts as quality/safety verdicts', 'carry author/creator identity fields', 'medical or investment advice'],
    providerIds: TIER9_PROVIDERS.filter((p) => p.discoveryLane === 'SCHOLARLY').map((p) => p.id),
  },
  {
    lane: 'DOMAIN_IDENTITY',
    title: 'Domain identity evidence',
    purpose: 'Check .com/.net registration records (Verisign RDAP) when a discovered project claims a domain — evidence for owner review.',
    allowedActions: ['lookup RDAP status/events/nameservers', 'attach as evidenceRef on a proposal'],
    forbidden: ['carry registrant/registrar contact entities', 'treat a domain match as identity proof', 'guess a registry for other TLDs'],
    providerIds: TIER9_PROVIDERS.filter((p) => p.discoveryLane === 'DOMAIN_IDENTITY').map((p) => p.id),
  },
  {
    lane: 'DNS_IDENTITY',
    title: 'DNS identity evidence',
    purpose: 'Resolve A/AAAA/CNAME/MX/TXT records via the gateway dns.lookup leg when reviewing a claimed domain or service endpoint.',
    allowedActions: ['lookup validated hostname + allowlisted record type', 'attach answer rows as evidence'],
    forbidden: ['direct-browser DoH claims', 'arbitrary hostname/type input', 'treat DNS answers as trust verdicts'],
    providerIds: TIER9_PROVIDERS.filter((p) => p.discoveryLane === 'DNS_IDENTITY').map((p) => p.id),
  },
];

/** Deterministic principal assignment for a Tier 9 provider. */
export function principalForTier9Provider(providerId: string): string {
  const idx = Math.max(0, TIER9_PROVIDERS.findIndex((p) => p.id === providerId));
  return TRIBE_PRINCIPALS[idx % TRIBE_PRINCIPALS.length].displayName;
}

export interface Tier9DiscoveryProposal {
  provider: Tier9Provider;
  lane: BotDiscoveryLane;
  principal: string;
  proposal: DiscoveryProposal;
  validation: { ok: boolean; errors: string[]; route: string | null };
}

/** Build governed RESOURCE proposals for every Tier 9 provider.
 * Proposals only — nothing is written, connected, or promoted. */
export function tier9DiscoveryProposals(): Tier9DiscoveryProposal[] {
  return TIER9_PROVIDERS.map((provider) => {
    const principal = principalForTier9Provider(provider.id);
    const proposal: DiscoveryProposal = {
      kind: 'RESOURCE',
      name: provider.name,
      source: `${provider.provider} — live-probed keyless ${provider.probedAt}: ${provider.probeResult}`,
      evidenceRef: provider.endpoint,
      actorRef: principal,
    };
    return {
      provider,
      lane: (provider.discoveryLane ?? 'SCHOLARLY') as BotDiscoveryLane,
      principal,
      proposal,
      validation: validateDiscoveryProposal(proposal),
    };
  });
}

export interface DiscoveryLaneHealth {
  lane: BotDiscoveryLane;
  providers: number;
  /** Measured Observation-status counts supplied by the caller. */
  byStatus: Record<ObsStatus, number>;
  notFetched: number;
  state: 'NOT_FETCHED' | 'MEASURED';
  principalsAssigned: string[];
  note: string;
}

/** Lane health from caller-supplied observations only. With no
 * observations every lane is honestly NOT_FETCHED — bot activity
 * is never invented to fill a lane. */
export function discoveryLaneHealth(
  observations: Partial<Record<string, ObsStatus>> = {},
): DiscoveryLaneHealth[] {
  return BOT_DISCOVERY_LANES.map((def) => {
    const byStatus: Record<ObsStatus, number> = { LIVE: 0, CACHED: 0, STALE: 0, NO_DATA: 0 };
    let notFetched = 0;
    for (const id of def.providerIds) {
      const status = observations[id];
      if (status) byStatus[status] += 1;
      else notFetched += 1;
    }
    return {
      lane: def.lane,
      providers: def.providerIds.length,
      byStatus,
      notFetched,
      state: notFetched === def.providerIds.length ? 'NOT_FETCHED' : 'MEASURED',
      principalsAssigned: [...new Set(def.providerIds.map(principalForTier9Provider))],
      note: 'Measured Observation-status counts only — no lane score, no fabricated bot activity. Discovery proposals stay UNVERIFIED until owner gates.',
    };
  });
}

/** Honesty self-check: returns violations, [] = clean. */
export function botDiscoveryLaneViolations(): string[] {
  const v: string[] = [];
  const assigned = BOT_DISCOVERY_LANES.flatMap((l) => l.providerIds);
  if (assigned.length !== TIER9_PROVIDERS.length)
    v.push(`lane assignment covers ${assigned.length}/${TIER9_PROVIDERS.length} Tier 9 providers`);
  if (new Set(assigned).size !== assigned.length) v.push('a Tier 9 provider is in two lanes');
  for (const p of tier9DiscoveryProposals()) {
    if (!p.validation.ok) v.push(`${p.provider.id} proposal invalid: ${p.validation.errors.join('; ')}`);
    if (p.principal === 'STAR') v.push(`${p.provider.id} assigned to STAR (STAR commands, never a lane)`);
  }
  for (const lane of BOT_DISCOVERY_LANES)
    if (!lane.forbidden.length) v.push(`${lane.lane} states no hard stops`);
  return v;
}
