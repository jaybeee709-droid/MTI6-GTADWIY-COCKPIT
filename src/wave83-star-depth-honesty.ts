/* Wave83 (2026-12-16, base 55a8f4f): STAR depth honesty.
 * Composes Wave65 (Wave52 + Wave44) whole on supplied honest
 * input, unchanged. STAR classifies/places/proposes; only
 * Daniel's approval creates canonical truth — STAR creates
 * none, on either leg. New here: classifier partition
 * rederived (classified + unclassified = probes, no-guess:
 * unclassified stays unclassified, never guessed into a
 * placement), role catalogue PROPOSED_NOT_ASSIGNED (no live
 * assignment), placement gaps flagged never papered over,
 * knowledge financial/settings ALLOWED = 0, appearance
 * look-only and Screen Lock never authenticates carried.
 * Manasseh/Dan and F2-OPEN-1 flags only, no ruling.
 * Execution DISABLED, canExecute false, runtime
 * NOT_ACTIVATED — STAR is governed, not autonomous. Pure. */
import { crosscheckWave65, wave65Violations, type Wave65Input } from './wave65-star-appearance-settings-knowledge-depth';
export const WAVE83_EXECUTION = 'DISABLED' as const;
export const WAVE83_RUNTIME = 'NOT_ACTIVATED' as const;
export type Wave83Input = Wave65Input;
export interface Wave83Depth {
  classifier: { probes: number; classified: number; unclassified: number; partitionExact: boolean; placementGaps: string[] };
  roleCatalogueState: string; canonicalTruthCreated: false;
  knowledgeFinancialAllowed: number; knowledgeSettingsAllowed: number;
  lookOnly: true; screenNeverAuthenticates: boolean; legsAgree: boolean;
  defects: string[]; flags: string[]; label: string;
  execution: 'DISABLED'; canExecute: false; runtimeActivation: 'NOT_ACTIVATED';
}
export function crosscheckWave83(input: Wave83Input): Wave83Depth {
  const w65 = crosscheckWave65(input);
  const clf = w65.wave52.wave39.classifier;
  const defects: string[] = [...w65.defects];
  const flags: string[] = [...w65.flags];
  const partitionExact = clf.classified + clf.unclassified === clf.probes && w65.agreement.classifierPartitionExact;
  if (!partitionExact) defects.push(`W83_CLASSIFIER_PARTITION_BROKEN — ${clf.classified}+${clf.unclassified} vs ${clf.probes}; unclassified is never guessed`);
  if (w65.wave52.star.canonicalTruthCreated !== false || w65.wave44.knowledge.canonicalTruthCreated !== false)
    defects.push('W83_CANONICAL_TRUTH_CREATED — only Daniel approval creates canonical truth');
  if (w65.wave52.star.roleCatalogueState !== 'PROPOSED_NOT_ASSIGNED')
    defects.push(`W83_ROLE_CATALOGUE_${w65.wave52.star.roleCatalogueState} — assignments stay proposed, never live`);
  if (w65.agreement.knowledgeFinancialAllowed !== 0 || w65.agreement.knowledgeSettingsAllowed !== 0)
    defects.push('W83_KNOWLEDGE_ALLOWED — financial/settings never ALLOWED');
  if (!w65.agreement.agrees) defects.push('W83_LEG_DISAGREEMENT — Wave65 legs must agree');
  if (clf.placementGaps.length > 0)
    flags.push(`CLASSIFIER_PLACEMENT_GAP — ${clf.placementGaps.join(',')} flagged, never guessed or papered over`);
  if (clf.unclassified > 0)
    flags.push(`CLASSIFIER_NO_GUESS — ${clf.unclassified}/${clf.probes} probes unclassified and left unclassified`);
  return {
    classifier: { probes: clf.probes, classified: clf.classified, unclassified: clf.unclassified, partitionExact, placementGaps: [...clf.placementGaps] },
    roleCatalogueState: w65.wave52.star.roleCatalogueState,
    canonicalTruthCreated: false,
    knowledgeFinancialAllowed: w65.agreement.knowledgeFinancialAllowed,
    knowledgeSettingsAllowed: w65.agreement.knowledgeSettingsAllowed,
    lookOnly: true, screenNeverAuthenticates: w65.agreement.screenNeverAuthenticatesBoth,
    legsAgree: w65.agreement.agrees, defects, flags,
    label: `WAVE83 STAR depth honesty — classifier ${clf.classified}+${clf.unclassified}=${clf.probes} no-guess, roles ${w65.wave52.star.roleCatalogueState}, no canonical truth created, knowledge financial/settings never ALLOWED, governed not autonomous`
      + (defects.length ? `; ${defects.length} defect(s)` : '') + `; ${flags.length} flag(s)`,
    execution: 'DISABLED', canExecute: false, runtimeActivation: 'NOT_ACTIVATED',
  };
}
export function wave83Violations(input: Wave83Input): string[] {
  const c = crosscheckWave83(input);
  const bad = [...c.defects, ...wave65Violations(input).map((v) => `wave65:${v}`)];
  if (!c.classifier.partitionExact) bad.push('classifier-partition');
  if (c.canonicalTruthCreated !== false) bad.push('canonical-truth-created');
  if (c.execution !== 'DISABLED' || c.canExecute !== false) bad.push('execution-not-disabled');
  if (c.runtimeActivation !== 'NOT_ACTIVATED') bad.push('runtime-activated');
  return [...new Set(bad)];
}
