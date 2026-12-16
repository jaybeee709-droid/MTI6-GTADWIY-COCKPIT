/* Wave 65 (2026-12-16, base e95dee7): STAR / Appearance /
 * Settings / Knowledge depth.
 *
 * Composes, without changing any of them:
 *  - Wave52 STAR/Appearance/Settings depth whole (Wave39 +
 *    Wave30 appearance hardening + Wave30 settings census +
 *    STAR depth-2 constants: look-only, Screen Lock never
 *    authenticates, classifier no-guess, roles
 *    PROPOSED_NOT_ASSIGNED),
 *  - Wave44 Encyclopedia/Knowledge/Appearance/Settings
 *    verdict whole (encyclopedia structure from supplied
 *    rows or UNMEASURED-no-rows, truth UNVERIFIED,
 *    F2-OPEN-1 flag only, knowledge gate financial/settings
 *    never ALLOWED, appearance look-only, Owner Lock fails
 *    closed).
 * Crosscheck added here: the two legs must agree that
 * appearance is look-only (never canonical data, IDs,
 * taxonomy, provenance, verification, financial state,
 * permissions, authority, routing, credentials, or
 * execution), Screen Lock never authenticates (OFF =
 * request wake lock/keep awake, ON = release/allow sleep;
 * preference is not wake-lock state), STAR creates no
 * canonical truth, and knowledge never allows financial
 * execution. Disagreement is a defect, flagged, never
 * averaged away. Manasseh/Dan flag only, no ruling here.
 * Execution DISABLED, runtime NOT_ACTIVATED, canExecute
 * false. Pure composition. */
import {
  crosscheckWave52, wave52Violations,
  type Wave52Depth, type Wave52Input,
} from './wave52-star-appearance-settings-depth';
import {
  wave44Verdict, wave44Violations,
  type Wave44Input, type Wave44Verdict,
} from './wave44-encyclopedia-knowledge-appearance-settings-depth';

export const WAVE65_EXECUTION = 'DISABLED' as const;
export const WAVE65_RUNTIME = 'NOT_ACTIVATED' as const;

export interface Wave65Input {
  starAppearanceSettings: Wave52Input;
  knowledge?: Wave44Input;
}

export interface Wave65Depth {
  wave52: Wave52Depth;
  wave44: Wave44Verdict;
  agreement: {
    lookOnlyBoth: boolean;
    screenNeverAuthenticatesBoth: boolean;
    starCanonicalTruthCreated: false;
    knowledgeFinancialAllowed: number;
    knowledgeSettingsAllowed: number;
    classifierPartitionExact: boolean;
    agrees: boolean;
  };
  defects: string[];
  flags: string[];
  label: string;
  execution: 'DISABLED';
  canExecute: false;
  runtimeActivation: 'NOT_ACTIVATED';
  lookOnly: true;
}

export function crosscheckWave65(input: Wave65Input): Wave65Depth {
  const wave52 = crosscheckWave52(input.starAppearanceSettings);
  const wave44 = wave44Verdict(input.knowledge ?? {});
  const defects: string[] = [...wave52.defects];
  const flags: string[] = [...wave52.flags];

  const agreement = {
    lookOnlyBoth: wave52.lookOnly === true
      && wave44.appearance.lookOnly === true,
    screenNeverAuthenticatesBoth:
      wave52.wave39.settings.screenNeverAuthenticates === true
      && wave44.settings.screenNeverAuthenticates === true,
    starCanonicalTruthCreated: false as const,
    knowledgeFinancialAllowed: wave44.knowledge.allowedFinancial,
    knowledgeSettingsAllowed: wave44.knowledge.allowedSettings,
    classifierPartitionExact:
      wave52.wave39.classifier.classified
        + wave52.wave39.classifier.unclassified
        === wave52.wave39.classifier.probes
      && wave44.knowledge.classifierProbes
        === wave52.wave39.classifier.probes,
    agrees: false,
  };
  agreement.agrees = agreement.lookOnlyBoth
    && agreement.screenNeverAuthenticatesBoth
    && wave52.star.canonicalTruthCreated === false
    && wave44.knowledge.canonicalTruthCreated === false
    && agreement.knowledgeFinancialAllowed === 0
    && agreement.knowledgeSettingsAllowed === 0
    && agreement.classifierPartitionExact;
  if (!agreement.agrees) {
    defects.push(
      'W65_LEG_DISAGREEMENT — lookOnlyBoth='
      + `${agreement.lookOnlyBoth}, screenNeverAuthenticatesBoth=`
      + `${agreement.screenNeverAuthenticatesBoth}, financialAllowed=`
      + `${agreement.knowledgeFinancialAllowed}, settingsAllowed=`
      + `${agreement.knowledgeSettingsAllowed}, classifierPartition=`
      + `${agreement.classifierPartitionExact}`);
  }
  if (wave44.encyclopedia.truthState !== 'UNVERIFIED') {
    defects.push('W65_ENCYCLOPEDIA_PROMOTED — truth stays UNVERIFIED');
  }
  if (wave44.encyclopedia.state === 'UNMEASURED_NO_ROWS_SUPPLIED') {
    flags.push(
      'ENCYCLOPEDIA_UNMEASURED — no rows supplied to Wave44 leg; '
      + 'absent rows are UNMEASURED, never a zero census');
  }
  flags.push(
    'MANASSEH_DAN_FLAG_ONLY — no ruling taken here; '
    + 'F2-OPEN-1 flag only, never closed here');

  return {
    wave52, wave44, agreement, defects, flags,
    label: `WAVE65 STAR/APPEARANCE/SETTINGS/KNOWLEDGE — appearance `
      + `look-only both legs, settings `
      + `${wave52.settings30.consistent}+${wave52.settings30.contradictory}`
      + `=${wave52.settings30.combos} snapshots, Screen Lock never `
      + `authenticates, STAR classifier `
      + `${wave52.wave39.classifier.classified}+`
      + `${wave52.wave39.classifier.unclassified}=`
      + `${wave52.wave39.classifier.probes} no-guess, roles `
      + `${wave52.star.roleCatalogueState}, knowledge gate `
      + `${wave44.knowledge.gateCells} cells financial/settings `
      + 'never ALLOWED, encyclopedia '
      + `${wave44.encyclopedia.state} UNVERIFIED`
      + (defects.length ? `; ${defects.length} defect(s)` : '')
      + (flags.length ? `; ${flags.length} flag(s)` : ''),
    execution: 'DISABLED',
    canExecute: false,
    runtimeActivation: 'NOT_ACTIVATED',
    lookOnly: true,
  };
}

export function wave65Violations(input: Wave65Input): string[] {
  const c = crosscheckWave65(input);
  const bad: string[] = [...c.defects];
  bad.push(...wave52Violations(input.starAppearanceSettings)
    .map((v) => `wave52:${v}`));
  bad.push(...wave44Violations(input.knowledge ?? {})
    .map((v) => `wave44:${v}`));
  if (!c.agreement.agrees) bad.push('leg-agreement');
  if (c.execution !== 'DISABLED' || c.canExecute !== false)
    bad.push('execution-not-disabled');
  if (c.runtimeActivation !== 'NOT_ACTIVATED') bad.push('runtime-activated');
  if (c.lookOnly !== true) bad.push('not-look-only');
  return bad;
}
