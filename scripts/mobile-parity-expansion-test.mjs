// Mobile parity expansion — sheets spec + Expo checklist honesty.
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('mobile-parity-expansion');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/mobile-parity-expansion.ts', 'mobile-parity-expansion');
const x = m.mobileParityExpansion();
console.log('mobile-parity-expansion:', x.structure, x.sheetCounts, x.checklistCounts);

check('structure 25/25, MEASURED_LIVE 0, execution DISABLED',
  x.structure.parity === '25/25' && x.structure.sectionsTotal === 25
  && x.structure.measuredLive === 0 && x.execution === 'DISABLED' && x.canExecute === false);
check('device proof UNMEASURED x3, owner Daniel, owed session named',
  x.device.proof === 'UNMEASURED' && x.device.rendered360px === 'UNMEASURED'
  && x.device.galaxyRestart === 'UNMEASURED' && x.device.previewUnlockApprove === 'UNMEASURED'
  && x.device.owner === 'Daniel' && x.device.ownerSessionOwed.length === 3);
check('25 bottom sheets, every screen has toggle+selector rows, detail behind zoom',
  x.sheets.length === 25 && x.sheetCounts.screens === 25
  && x.sheets.every((s) => s.form === 'bottom-sheet' && s.toggles >= 1 && s.selectors >= 1
    && s.clutterRule === 'detail-behind-zoom' && s.affectsCanonical === false));
check('rows match deck counts; chip-row + list-sheet both used; switch rows for toggles',
  x.sheetCounts.rows === x.sheetCounts.toggles + x.sheetCounts.selectors
  && x.sheetCounts.chipRow > 0 && x.sheetCounts.listSheet > 0
  && x.sheetCounts.chipRow + x.sheetCounts.listSheet === x.sheetCounts.selectors
  && x.sheets.flatMap((s) => s.rows).every((r) => r.kind !== 'toggle' || r.presentation === 'switch-row'));
check('locked/not-connected rows disabled with reason, never default-on; counts >0',
  x.sheetCounts.locked > 0 && x.sheetCounts.notConnected > 0
  && x.sheets.flatMap((s) => s.rows).every((r) =>
    (r.state !== 'LOCKED_GATE' && r.state !== 'NOT_CONNECTED')
    || (r.disabled && r.gateReason && r.defaultOn !== true)));
check('every row: zoom sheet on tap, 48dp spec UNMEASURED, cue NOT_CONNECTED audible',
  x.sheets.flatMap((s) => s.rows).every((r) => r.zoomOnTap && r.zoomForm === 'full-screen-sheet'
    && r.minTouchTargetDp === 48 && r.touchTargetProof === 'UNMEASURED'
    && r.cueAudible === 'NOT_CONNECTED' && r.affectsCanonical === false)
  && x.sonicAudibleMobile === 'NOT_CONNECTED' && x.sonicPacks === 8 && x.universalControls === 12);
const zoom = m.mobileZoomProbe();
check('mobile zoom: sheet form, full tap->open->close path, returns to origin, STAR accessible',
  zoom.form === 'sheet' && zoom.allAccepted && zoom.returnsToOriginOnClose && zoom.starAccessible
  && zoom.path.join('>') === 'closed>illuminated>expanding>open>closing>closed');
check('mobileSheetFor resolves known screen, null for unknown',
  m.mobileSheetFor('globe')?.screenId === 'globe' && m.mobileSheetFor('nope') === null);

// Expo checklist cross-checked against real mobile/package.json + screens dir.
const pkg = JSON.parse(read('mobile/package.json'));
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
check('checklist dependency claims match mobile/package.json exactly',
  x.checklist.every((c) => !c.dependency || (c.dependency in deps) === c.dependencyPresent),
  x.checklist.filter((c) => c.dependency && (c.dependency in deps) !== c.dependencyPresent).map((c) => c.id).join(','));
check('expo-audio/haptics/notifications genuinely absent (sound NOT_CONNECTED is honest)',
  !('expo-audio' in deps) && !('expo-haptics' in deps) && !('expo-notifications' in deps)
  && deps.expo && deps['react-native'] && deps['expo-sqlite'] && deps['react-native-mmkv']);
const screenFiles = readdirSync(path.join(WORKTREE, 'mobile/src/screens'))
  .filter((f) => f.endsWith('Screen.tsx'));
check('mobile screens on disk: 25 section screens + SectionsScreen',
  screenFiles.length === 26 && screenFiles.includes('SectionsScreen.tsx'), screenFiles.join(','));
check('checklist states: structure/spec/not-connected/unmeasured/locked all present, ids unique',
  x.checklistCounts.STRUCTURE_PRESENT >= 8 && x.checklistCounts.SPECIFIED_NOT_WIRED === 3
  && x.checklistCounts.NOT_CONNECTED === 3 && x.checklistCounts.UNMEASURED_DEVICE === 3
  && x.checklistCounts.LOCKED_GATE === 1
  && new Set(x.checklist.map((c) => c.id)).size === x.checklist.length);
check('app.json plugins cover sqlite/secure-store/dev-client, android package set',
  (() => { const a = JSON.parse(read('mobile/app.json')).expo;
    return ['expo-sqlite', 'expo-secure-store', 'expo-dev-client'].every((p) => a.plugins.includes(p))
      && a.android.package === 'com.mti6.cockpit'; })());

// Negative controls: validator must bite on promoted/drifted inputs.
const promoted = x.checklist.map((c) => c.id === 'rendered-360px' ? { ...c, state: 'STRUCTURE_PRESENT' } : c);
check('negative: promoting 360px to measured bites',
  m.mobileParityExpansionProblems(undefined, promoted).includes('360px-proof-promoted'));
const fakeDep = x.checklist.map((c) => c.id === 'sound-cues' ? { ...c, dependencyPresent: true } : c);
check('negative: claiming expo-audio present while NOT_CONNECTED bites',
  m.mobileParityExpansionProblems(undefined, fakeDep).some((v) => v.includes('sound-cues')));
check('negative: dropping a deck breaks 25 sheets and bites',
  m.mobileParityExpansionProblems(x.sheets.slice(1).map((s) => ({
    screenId: s.screenId, label: s.screenId,
    controls: s.rows.map((r) => ({ id: r.controlId, kind: r.kind, label: r.label, detail: '',
      state: r.state, options: r.options ?? undefined, defaultOption: r.defaultOption ?? undefined,
      defaultOn: r.defaultOn ?? undefined, gate: r.gateReason ?? undefined, cue: r.cue, affectsCanonical: false })),
  }))).some((v) => v.includes('sheets 24')));

check('problems empty, pure module, no fetch, doc honest',
  m.mobileParityExpansionProblems().length === 0 && x.violations.length === 0
  && !/from 'node:|fetch\(|process\.env/.test(read('src/mobile-parity-expansion.ts'))
  && fetchCalls === 0
  && read('docs/MOBILE-PARITY-EXPANSION.md').includes('UNMEASURED')
  && read('docs/MOBILE-PARITY-EXPANSION.md').includes('NOT_CONNECTED'),
  m.mobileParityExpansionProblems().join(','));
finish(report());
