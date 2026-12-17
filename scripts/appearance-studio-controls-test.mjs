/* Appearance Studio controls expansion 2026-12-16. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';
const M = await loadBundled('src/appearance-studio-controls.ts', 'appearance-studio-controls');
const { check, report } = makeChecks('Appearance studio controls');
const byId = (id) => M.APPEARANCE_STUDIO_CONTROLS.find((c) => c.id === id);

check('validator clean', M.appearanceStudioControlsProblems().length === 0);
check('exact 11-token palette, in order',
  M.PALETTE_HEXES.join(',') ===
  '#050505,#101010,#151515,#00B7FF,#0080FF,#8B5CFF,#FF3B30,#32D74B,#FFFFFF,#B8B8B8,#C8CFD8'
  && M.APPEARANCE_STUDIO_COUNTS.paletteTokens === 11);
check('5 presets match settings-first theme options/default',
  M.APPEARANCE_THEME_PRESETS.map((p) => p.name).join('|') ===
    'Starlight|Electric Blue|Silver Pro|Emerald|Obsidian'
  && byId('appearance.theme-preset').options.join('|') ===
    'Starlight|Electric Blue|Silver Pro|Emerald|Obsidian'
  && byId('appearance.theme-preset').defaultOption === 'Starlight'
  && byId('appearance.card-finish').options.join('|') ===
    'Frosted Slate|Crisp Paper|Matte Graphite'
  && byId('appearance.card-finish').defaultOption === 'Frosted Slate');
check('red only as active-alert token, never preset chrome',
  M.APPEARANCE_PALETTE.find((p) => p.hex === '#FF3B30').token === 'alertActive'
  && M.APPEARANCE_THEME_PRESETS.every((p) =>
    ![p.bg, p.surface, p.surface2, p.accent, p.accentDeep, p.text, p.muted, p.hairline]
      .includes('#FF3B30'))
  && M.APPEARANCE_THEME_PRESETS.every((p) =>
    [p.bg, p.surface, p.surface2, p.accent, p.accentDeep, p.text, p.muted, p.hairline]
      .every((h) => M.PALETTE_HEXES.includes(h))));
check('full control surface present',
  ['appearance.theme-preset', 'appearance.card-finish', 'appearance.density',
    'appearance.font-size', 'appearance.panel-transparency', 'appearance.toggle-style',
    'appearance.selector-style', 'appearance.animation', 'appearance.reduced-motion',
    'appearance.globe', 'appearance.avatar-frame', 'appearance.reset']
    .every((id) => !!byId(id))
  && M.APPEARANCE_STUDIO_COUNTS.controls === 12);
check('every control LOCAL_PREF, appearanceOnly, affectsCanonical false',
  M.APPEARANCE_STUDIO_CONTROLS.every((c) =>
    c.state === 'LOCAL_PREF' && c.appearanceOnly === true && c.affectsCanonical === false));
check('defaults normalize clean, no dropped/corrected',
  (() => { const n = M.normalizeAppearancePrefs(M.DEFAULT_APPEARANCE_PREFS);
    return n.droppedKeys.length === 0 && n.correctedKeys.length === 0
      && JSON.stringify(n.prefs) === JSON.stringify(M.DEFAULT_APPEARANCE_PREFS); })());
check('normalize drops canonical/money/credential keys, corrects bad options',
  (() => { const n = M.normalizeAppearancePrefs({
      themePreset: 'Emerald', density: 'Huge', reducedMotion: 'yes',
      canonicalId: 'x', taxonomy: 'crypto', balance: 9, permissions: ['all'],
      routing: 'r', apiKey: 'k', execution: true, canExecuteTransaction: true });
    return n.prefs.themePreset === 'Emerald'
      && n.prefs.density === 'Standard' && n.prefs.reducedMotion === false
      && n.correctedKeys.join(',') === 'density,reducedMotion'
      && ['canonicalId', 'taxonomy', 'balance', 'permissions', 'routing', 'apiKey',
        'execution', 'canExecuteTransaction'].every((k) => n.droppedKeys.includes(k))
      && !('balance' in n.prefs) && !('apiKey' in n.prefs); })());
check('apply pref pure: new object, input untouched, invalid is no-op with reason',
  (() => { const cur = { ...M.DEFAULT_APPEARANCE_PREFS };
    const ok = M.applyAppearancePref(cur, 'appearance.globe', 'Wireframe');
    const bad = M.applyAppearancePref(cur, 'appearance.globe', 'Moon');
    const unknown = M.applyAppearancePref(cur, 'wallet.execute', true);
    const badToggle = M.applyAppearancePref(cur, 'appearance.reduced-motion', 'on');
    return ok.applied && ok.prefs.globe === 'Wireframe' && cur.globe === 'Realistic'
      && !bad.applied && !!bad.reason && bad.prefs.globe === 'Realistic'
      && !unknown.applied && !badToggle.applied; })());
check('reduced motion overrides animation level',
  (() => { const p = { ...M.DEFAULT_APPEARANCE_PREFS, animation: 'Enhanced', reducedMotion: true };
    return M.effectiveAnimation(p) === 'Off'
      && M.appearanceEngineHints(p).effectsLevel === 'minimal'
      && M.effectiveAnimation({ ...p, reducedMotion: false }) === 'Enhanced'; })());
check('reset reversible: reset then restore returns exact prior prefs',
  (() => { const prior = M.applyAppearancePref(M.DEFAULT_APPEARANCE_PREFS,
      'appearance.theme-preset', 'Obsidian').prefs;
    const reset = M.applyAppearancePref(prior, 'appearance.reset', 'Reset to Defaults');
    const keep = M.applyAppearancePref(prior, 'appearance.reset', 'Keep Current');
    return reset.applied
      && JSON.stringify(reset.prefs) === JSON.stringify(M.resetAppearancePrefs())
      && !keep.applied && keep.prefs.themePreset === 'Obsidian'
      && JSON.stringify(M.restoreAppearancePrefs(prior)) === JSON.stringify(prior); })());
check('engine hints map onto existing appearance.ts fields/clamps',
  (() => { const h = M.appearanceEngineHints({ ...M.DEFAULT_APPEARANCE_PREFS,
      themePreset: 'Electric Blue', fontSize: 'Comfortable',
      panelTransparency: 'Sheer', globe: 'Steel', density: 'Compact' });
    return h.themeId === 'electric-blue' && h.fontScale === 'comfortable'
      && h.windowOpacity === 0.7 && h.windowOpacity >= 0.55 && h.windowOpacity <= 1
      && h.globeType === 'steel' && h.compactDensity === true; })());
const src = readFileSync(path.join(WORKTREE, 'src/appearance-studio-controls.ts'), 'utf8');
check('no storage/DOM/execution hooks in module; DeepSeek absent',
  !/localStorage\.|document\.|window\.|fetch\(/.test(src)
  && !M.APPEARANCE_STUDIO_CONTROLS.some((c) => /deepseek/i.test(c.label + c.detail)));
finish(report);
