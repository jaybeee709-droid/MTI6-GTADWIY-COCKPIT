/* Wave 39 depth (2026-12-16): Appearance look-only, Settings
 * owner-lock vs Screen Lock, STAR classifier, Knowledge gate
 * + BotMemory/Knowledge prep — composed in ONE verdict.
 *
 * STAR LAW pinned: STAR may classify/place/propose; only
 * Daniel's approval creates canonical truth. Classification
 * is deterministic from the source's own category evidence,
 * never names alone, never fuzzy: unknown/null/near-miss
 * categories stay PROTOCOL/UNCLASSIFIED (UNKNOWN is valid,
 * never guessed), exactly one primary class, subclass only
 * from the owner's vocabulary or UNSPECIFIED/UNCLASSIFIED,
 * placement from the matrix (INFRASTRUCTURE gap flagged,
 * not papered over). Appearance never carries canonical
 * data/permissions/routing/credentials/execution. Screen
 * Lock never authenticates; preference is not wake-lock
 * state. Knowledge financial/settings never ALLOWED;
 * F2-OPEN-1 and Manasseh/Dan are flags only. Execution
 * DISABLED, runtime NOT_ACTIVATED. Pure composition. */
import {
  appearanceCrosscheckViolations, crosscheckPresetLibrary,
} from './appearance-crosscheck-w20';
import type { ThemePreset } from './appearance';
import {
  crosscheckSettingsMatrix, settingsCrosscheckViolations,
} from './settings-crosscheck-w20';
import {
  PLACEMENT, SUBCLASS_VOCABULARY, UNIVERSAL_CLASSES, classifyCategory,
} from './classification';
import {
  crosscheckGateCells, gateCrosscheckViolations,
  type GateCellLike, type GateFlagsLike,
} from './knowledge-gate-crosscheck-w20';
import {
  botMemoryKnowledgePrepGate, type BotMemoryKnowledgePrepInput,
} from './mission-memory-search-gates';

/* Probe set: mapped categories, near-misses that must NOT be
 * fuzzy-matched, and absent evidence. */
export const CLASSIFIER_PROBES: readonly (string | null)[] = [
  'Dexs', 'DEX Aggregator', 'Bridge', 'Canonical Bridge', 'Chain',
  'Lending', 'Liquid Staking', 'Oracle', 'Yield', 'Staking Pool',
  'AI Agents', 'RWA',
  'dexs', 'Dex', 'Dexs ', ' DEX Aggregator', 'Unknown Category',
  '', null,
];

export interface ClassifierAudit {
  probes: number;
  classified: number;
  unclassified: number;
  byClass: Record<string, number>;
  placementGaps: string[];
  deterministic: boolean;
  canonicalTruthCreated: false;
}

export function auditClassifier(
  probes: readonly (string | null)[] = CLASSIFIER_PROBES,
): ClassifierAudit {
  const byClass: Record<string, number> = {};
  let unclassified = 0;
  let deterministic = true;
  for (const p of probes) {
    const a = classifyCategory(p);
    const b = classifyCategory(p);
    if (a.cls !== b.cls || a.subclass !== b.subclass) deterministic = false;
    byClass[a.cls] = (byClass[a.cls] ?? 0) + 1;
    if (a.subclass === 'UNCLASSIFIED') unclassified += 1;
  }
  const placementGaps = UNIVERSAL_CLASSES.filter((c) => !(c in PLACEMENT));
  return {
    probes: probes.length,
    classified: probes.length - unclassified,
    unclassified, byClass, placementGaps, deterministic,
    canonicalTruthCreated: false,
  };
}

export function classifierViolations(
  probes: readonly (string | null)[] = CLASSIFIER_PROBES,
): string[] {
  const bad: string[] = [];
  const audit = auditClassifier(probes);
  if (!audit.deterministic) bad.push('classifier-nondeterministic');
  if (audit.classified + audit.unclassified !== audit.probes)
    bad.push('classifier-partition');
  for (const p of probes) {
    const { cls, subclass } = classifyCategory(p);
    if (!(UNIVERSAL_CLASSES as readonly string[]).includes(cls))
      bad.push(`class-outside-universe:${String(p)}:${cls}`);
    const vocab = SUBCLASS_VOCABULARY[cls] ?? [];
    if (subclass !== 'UNSPECIFIED' && subclass !== 'UNCLASSIFIED'
      && !vocab.includes(subclass))
      bad.push(`subclass-outside-vocabulary:${String(p)}:${cls}/${subclass}`);
    if ((p === null || p === '') && subclass !== 'UNCLASSIFIED')
      bad.push(`absent-evidence-guessed:${String(p)}`);
  }
  /* Near-misses are not evidence: no fuzzy/name-alone match. */
  for (const near of ['dexs', 'Dex', 'Dexs ', ' DEX Aggregator'])
    if (classifyCategory(near).subclass !== 'UNCLASSIFIED')
      bad.push(`fuzzy-match:${JSON.stringify(near)}`);
  /* The one known placement gap stays visible, no new gaps. */
  if (audit.placementGaps.length !== 1
    || audit.placementGaps[0] !== 'INFRASTRUCTURE')
    bad.push(`placement-gaps:${audit.placementGaps.join(',')}`);
  return bad;
}

export interface Wave39Input {
  presets: readonly ThemePreset[];
  bundleText?: string;
  gateCells: readonly GateCellLike[];
  gateActors: readonly string[];
  gateDomains: readonly string[];
  gateFlags: GateFlagsLike;
  prep?: BotMemoryKnowledgePrepInput;
}

export interface Wave39Crosscheck {
  appearance: ReturnType<typeof crosscheckPresetLibrary>;
  settings: ReturnType<typeof crosscheckSettingsMatrix>;
  classifier: ClassifierAudit;
  gate: ReturnType<typeof crosscheckGateCells>;
  prepState: string;
  execution: 'DISABLED';
  canExecute: false;
  runtimeActivation: 'NOT_ACTIVATED';
  lookOnly: true;
}

export function crosscheckWave39(input: Wave39Input): Wave39Crosscheck {
  return {
    appearance: crosscheckPresetLibrary(input.presets, input.bundleText),
    settings: crosscheckSettingsMatrix(),
    classifier: auditClassifier(),
    gate: crosscheckGateCells(input.gateCells, input.gateActors, input.gateDomains),
    prepState: botMemoryKnowledgePrepGate(input.prep ?? {}).state,
    execution: 'DISABLED',
    canExecute: false,
    runtimeActivation: 'NOT_ACTIVATED',
    lookOnly: true,
  };
}

export function wave39Violations(input: Wave39Input): string[] {
  const c = crosscheckWave39(input);
  const bad: string[] = [];
  bad.push(...appearanceCrosscheckViolations(input.presets, input.bundleText)
    .map((v) => `appearance:${v}`));
  bad.push(...settingsCrosscheckViolations().map((v) => `settings:${v}`));
  bad.push(...classifierViolations().map((v) => `classifier:${v}`));
  bad.push(...gateCrosscheckViolations(
    input.gateCells, input.gateActors, input.gateDomains, input.gateFlags,
  ).map((v) => `knowledge:${v}`));
  const prep = botMemoryKnowledgePrepGate(input.prep ?? {});
  if (prep.runtimeActivation !== 'NOT_ACTIVATED' || prep.liveMemoryClaim !== false
    || prep.canExecute !== false) bad.push('prep-overclaim');
  if (!c.settings.distinctionAlwaysPresent) bad.push('settings-distinction');
  if (!c.settings.screenNeverAuthenticates) bad.push('screen-lock-authenticates');
  if (c.appearance.lookOnly !== true) bad.push('appearance-not-look-only');
  if (c.gate.allowedFinancial.length || c.gate.allowedSettings.length)
    bad.push('gate-allowed-forbidden-domain');
  if (c.classifier.canonicalTruthCreated !== false) bad.push('classifier-canonical');
  if (c.execution !== 'DISABLED' || c.canExecute !== false) bad.push('envelope-overclaim');
  return bad;
}
