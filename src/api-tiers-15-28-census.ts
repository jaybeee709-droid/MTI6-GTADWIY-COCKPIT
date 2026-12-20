/* Lane 6 (2026-12-19): API tiers 15-28 keyless candidate census.
 * Derived, never hand-counted: 14 tiers x 6 = 84 candidates, all
 * credentialState NONE_REQUIRED (keyless), all NOT_CONNECTED,
 * health UNMEASURED. This census wires NOTHING: no fetcher, no
 * probe, no signup, no key. Wiring any candidate needs a future
 * authorized wave (docs verify -> keyless probe, 429 hard stop ->
 * governed fetcher+parser -> panel leg -> derived counts same
 * commit). CAN_EXECUTE=false. Pure: fetches nothing. */
import { TIER15_CANDIDATES } from '../packages/knowledge-data/src/api-tier15-candidates';
import { TIER16_CANDIDATES } from '../packages/knowledge-data/src/api-tier16-candidates';
import { TIER17_CANDIDATES } from '../packages/knowledge-data/src/api-tier17-candidates';
import { TIER18_CANDIDATES } from '../packages/knowledge-data/src/api-tier18-candidates';
import { TIER19_CANDIDATES } from '../packages/knowledge-data/src/api-tier19-candidates';
import { TIER20_CANDIDATES } from '../packages/knowledge-data/src/api-tier20-candidates';
import { TIER21_CANDIDATES } from '../packages/knowledge-data/src/api-tier21-candidates';
import { TIER22_CANDIDATES } from '../packages/knowledge-data/src/api-tier22-candidates';
import { TIER23_CANDIDATES } from '../packages/knowledge-data/src/api-tier23-candidates';
import { TIER24_CANDIDATES } from '../packages/knowledge-data/src/api-tier24-candidates';
import { TIER25_CANDIDATES } from '../packages/knowledge-data/src/api-tier25-candidates';
import { TIER26_CANDIDATES } from '../packages/knowledge-data/src/api-tier26-candidates';
import { TIER27_CANDIDATES } from '../packages/knowledge-data/src/api-tier27-candidates';
import { TIER28_CANDIDATES } from '../packages/knowledge-data/src/api-tier28-candidates';
import { CAN_EXECUTE } from './wallet-pipeline.ts';
export { CAN_EXECUTE };

export interface TierCandidateLike {
  id: string; name: string; provider: string; endpoint: string;
  credentialState: string; status: string; healthState?: string;
  verificationState: string; limitsNote: string;
}
export const API_TIERS_15_28: { tier: number; candidates: TierCandidateLike[] }[] = [
  { tier: 15, candidates: TIER15_CANDIDATES },
  { tier: 16, candidates: TIER16_CANDIDATES },
  { tier: 17, candidates: TIER17_CANDIDATES },
  { tier: 18, candidates: TIER18_CANDIDATES },
  { tier: 19, candidates: TIER19_CANDIDATES },
  { tier: 20, candidates: TIER20_CANDIDATES },
  { tier: 21, candidates: TIER21_CANDIDATES },
  { tier: 22, candidates: TIER22_CANDIDATES },
  { tier: 23, candidates: TIER23_CANDIDATES },
  { tier: 24, candidates: TIER24_CANDIDATES },
  { tier: 25, candidates: TIER25_CANDIDATES },
  { tier: 26, candidates: TIER26_CANDIDATES },
  { tier: 27, candidates: TIER27_CANDIDATES },
  { tier: 28, candidates: TIER28_CANDIDATES },
];

const hostOf = (endpoint: string): string => {
  try { return new URL(endpoint.replace(/\{[^}]+\}/g, 'x')).host; }
  catch { return 'UNPARSEABLE'; }
};

export function apiTiers1528Census() {
  const all = API_TIERS_15_28.flatMap((t) => t.candidates.map((c) => ({ ...c, tier: t.tier })));
  const ids = new Set<string>(); const dupIds: string[] = [];
  const byHost = new Map<string, string[]>();
  for (const c of all) {
    if (ids.has(c.id)) dupIds.push(c.id); ids.add(c.id);
    const h = hostOf(c.endpoint);
    byHost.set(h, [...(byHost.get(h) ?? []), `tier${c.tier}:${c.id}`]);
  }
  // Same provider host in 2+ tiers = overlap to resolve before wiring
  // (known: dog.ceo tier24 breed-list + tier25 breed-images — two
  // endpoints, one provider; never double-count as two providers).
  const providerOverlaps = [...byHost.entries()]
    .filter(([, v]) => v.length > 1)
    .map(([host, entries]) => ({ host, entries }));
  const violations: string[] = [];
  for (const t of API_TIERS_15_28)
    if (t.candidates.length !== 6) violations.push(`tier${t.tier}:count=${t.candidates.length}`);
  for (const c of all) {
    if (c.credentialState !== 'NONE_REQUIRED') violations.push(`${c.id}:not-keyless`);
    if (c.status !== 'NOT_CONNECTED') violations.push(`${c.id}:status`);
    if (c.healthState && c.healthState !== 'UNMEASURED') violations.push(`${c.id}:health`);
    if (c.id.toLowerCase().includes('deepseek')) violations.push('deepseek-present');
  }
  return {
    tiers: API_TIERS_15_28.length,
    perTier: API_TIERS_15_28.map((t) => t.candidates.length),
    total: all.length, uniqueIds: ids.size, dupIds,
    keyless: all.filter((c) => c.credentialState === 'NONE_REQUIRED').length,
    notConnected: all.filter((c) => c.status === 'NOT_CONNECTED').length,
    docsVerified: all.filter((c) => c.verificationState === 'DOCS_VERIFIED').length,
    healthUnmeasured: all.filter((c) => c.healthState === 'UNMEASURED').length,
    // Tier 15 predates the healthState field: missing != measured.
    healthFieldMissing: all.filter((c) => !c.healthState).map((c) => `tier${c.tier}:${c.id}`),
    limitsUnknown: all.filter((c) => c.limitsNote.includes('UNKNOWN')).length,
    limitsDocumented: all.filter((c) => !c.limitsNote.includes('UNKNOWN')).length,
    providerOverlaps, violations,
    canExecute: CAN_EXECUTE, execution: 'DISABLED' as const,
    note: '84 keyless candidates across tiers 15-28, ALL NOT_CONNECTED / health UNMEASURED. Census only — nothing wired, probed, or signed up. Provider overlaps must be resolved before any wiring wave counts providers.',
  };
}
