/* Wave 52 STAR/Appearance/Settings depth (2026-12-16,
 * base 3f35e5f).
 *
 * Composes, without changing any of them:
 *  - Wave39 verdict whole (Appearance look-only, Settings
 *    owner-lock vs Screen Lock distinction, STAR classifier
 *    no-guess, Knowledge gate, BotMemory/Knowledge prep),
 *  - Wave30 appearance hardening audit (deep-smuggled preset
 *    bundle: forbidden keys dropped, wallpaper refs never
 *    travel, export carries no media bytes, round-trip look
 *    equal) — appearance changes how MTI6 looks, never what
 *    MTI6 is: no canonical data, IDs, taxonomy, provenance,
 *    permissions, routing, credentials, or execution,
 *  - Wave30 settings census (120 screen-lock snapshots:
 *    contradictions partitioned, ACTIVE claimed only when
 *    supported+held, owner-lock lines invariant, Screen
 *    Lock never authenticates; preference is not wake-lock
 *    state, Screen Lock OFF = keep awake, ON = allow sleep),
 *  - STAR command depth-2 constants (execution DISABLED,
 *    role catalogue PROPOSED_NOT_ASSIGNED): STAR may
 *    classify/place/propose; only Daniel's approval creates
 *    canonical truth, and no assignment here is live.
 * F2-OPEN-1 and Manasseh/Dan flags only. Execution DISABLED,
 * runtime NOT_ACTIVATED, canExecute false. Pure composition. */
import {
  crosscheckWave39, wave39Violations,
  type Wave39Crosscheck, type Wave39Input,
} from './wave39-appearance-settings-star-knowledge-depth';
import {
  appearanceW30Violations, auditAppearanceHardening,
  type AppearanceW30Audit,
} from './appearance-crosscheck-w30';
import {
  crosscheckSettingsW30, settingsW30Violations,
  type SettingsW30Census,
} from './settings-crosscheck-w30';
import {
  ROLE_CATALOGUE_STATE, STAR_DEPTH2_EXECUTION,
} from '../packages/knowledge-data/src/star-command-depth2';

export type Wave52Input = Wave39Input;

export interface Wave52Depth {
  wave39: Wave39Crosscheck;
  appearance30: AppearanceW30Audit;
  settings30: SettingsW30Census;
  star: {
    execution: string;
    roleCatalogueState: string;
    canonicalTruthCreated: false;
    placementGaps: string[];
  };
  defects: string[];
  flags: string[];
  label: string;
  execution: 'DISABLED';
  canExecute: false;
  runtimeActivation: 'NOT_ACTIVATED';
  lookOnly: true;
}

export function crosscheckWave52(input: Wave52Input): Wave52Depth {
  const wave39 = crosscheckWave39(input);
  const appearance30 = auditAppearanceHardening();
  const settings30 = crosscheckSettingsW30();
  const defects: string[] = [];
  const flags: string[] = [];

  if (appearance30.lookOnly !== true || wave39.lookOnly !== true) {
    defects.push('W52_APPEARANCE_NOT_LOOK_ONLY');
  }
  if (appearance30.importedSnapshotForbiddenKeys.length > 0) {
    defects.push(
      'W52_FORBIDDEN_KEYS_TRAVELLED — '
      + appearance30.importedSnapshotForbiddenKeys.join(','));
  }
  if (appearance30.exportHasMediaBytes) {
    defects.push('W52_EXPORT_MEDIA_BYTES — preset export must carry look only');
  }
  if (!settings30.distinctionAlwaysPresent) {
    defects.push('W52_SETTINGS_DISTINCTION_MISSING — Screen Lock never authenticates');
  }
  if (settings30.activeClaims !== settings30.activeClaimsConsistent) {
    defects.push(
      'W52_WAKE_ACTIVE_OVERCLAIM — ACTIVE claimed without supported+held lock; '
      + 'owner preference is not wake-lock state');
  }
  if (STAR_DEPTH2_EXECUTION !== 'DISABLED') {
    defects.push(`W52_STAR_EXECUTION_${STAR_DEPTH2_EXECUTION}`);
  }
  if (ROLE_CATALOGUE_STATE !== 'PROPOSED_NOT_ASSIGNED') {
    defects.push(
      `W52_ROLE_CATALOGUE_${ROLE_CATALOGUE_STATE} — assignments stay proposed`);
  }
  if (wave39.classifier.placementGaps.length > 0) {
    flags.push(
      `CLASSIFIER_PLACEMENT_GAP — ${wave39.classifier.placementGaps.join(',')} `
      + 'has no placement row; flagged, never papered over or guessed');
  }
  if (settings30.contradictory > 0) {
    flags.push(
      `SETTINGS_CONTRADICTIONS_MEASURED — ${settings30.contradictory}/`
      + `${settings30.combos} snapshots contradictory and partitioned, `
      + 'never read as AGREE_AWAKE');
  }

  return {
    wave39,
    appearance30,
    settings30,
    star: {
      execution: STAR_DEPTH2_EXECUTION,
      roleCatalogueState: ROLE_CATALOGUE_STATE,
      canonicalTruthCreated: false,
      placementGaps: [...wave39.classifier.placementGaps],
    },
    defects,
    flags,
    label: `WAVE52 STAR/APPEARANCE/SETTINGS depth — appearance look-only `
      + `(forbidden keys dropped ${appearance30.deepDroppedForbiddenKeys}/`
      + `${appearance30.deepExpectedForbiddenKeys}, export media bytes `
      + `${appearance30.exportHasMediaBytes}), settings `
      + `${settings30.consistent}+${settings30.contradictory}=${settings30.combos} `
      + `snapshots, Screen Lock never authenticates, STAR classifier `
      + `${wave39.classifier.classified}+${wave39.classifier.unclassified}=`
      + `${wave39.classifier.probes} probes no-guess, roles `
      + `${ROLE_CATALOGUE_STATE}, prep ${wave39.prepState}`
      + (defects.length ? `; ${defects.length} defect(s)` : '')
      + (flags.length ? `; ${flags.length} flag(s)` : ''),
    execution: 'DISABLED',
    canExecute: false,
    runtimeActivation: 'NOT_ACTIVATED',
    lookOnly: true,
  };
}

export function wave52Violations(input: Wave52Input): string[] {
  const c = crosscheckWave52(input);
  const bad: string[] = [...c.defects];
  bad.push(...wave39Violations(input).map((v) => `wave39:${v}`));
  bad.push(...appearanceW30Violations().map((v) => `appearance30:${v}`));
  bad.push(...settingsW30Violations().map((v) => `settings30:${v}`));
  if (c.star.canonicalTruthCreated !== false) bad.push('star-canonical-truth');
  if (c.execution !== 'DISABLED' || c.canExecute !== false) bad.push('execution-not-disabled');
  if (c.runtimeActivation !== 'NOT_ACTIVATED') bad.push('runtime-activated');
  if (c.lookOnly !== true) bad.push('not-look-only');
  return bad;
}
