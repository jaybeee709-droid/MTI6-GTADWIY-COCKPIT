/* Reality Bubble (owner Dec 26): zones, adaptive plan, Guardian
 * clamps, custom profile CRUD, instruction creator honesty. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { makeChecks, loadBundled, WORKTREE } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('Reality Bubble');
const m = await loadBundled('src/reality-bubble.ts', 'reality-bubble');
const { BUBBLE_ZONES, BUBBLE_SURFACES, BUILTIN_PROFILES, zoneForDistance,
  planBubble, guardianClamp, sanitizeBubblePrefs, createCustomProfile,
  renameProfile, duplicateProfile, deleteProfile, setDefaultProfile,
  profileById, settingsFromInstruction, BUBBLE_TRUTH,
  clampBubbleSize, bubbleSizeLabel, setBubbleSizeScale,
  BUBBLE_SIZE_MIN, BUBBLE_SIZE_MAX } = m;
check('4 zones inner→beyond, SSE rises outward',
  BUBBLE_ZONES.map((z) => z.id).join(',') === 'INNER,MID,OUTER,BEYOND' &&
  BUBBLE_ZONES[0].sse < BUBBLE_ZONES[1].sse && BUBBLE_ZONES[1].sse < BUBBLE_ZONES[2].sse);
check('zone by distance', zoneForDistance(10, 400) === 'INNER' &&
  zoneForDistance(200, 400) === 'MID' && zoneForDistance(380, 400) === 'OUTER' &&
  zoneForDistance(900, 400) === 'BEYOND' && zoneForDistance(NaN, 400) === 'BEYOND');
check('6 surfaces incl Free-Roam + Drone', BUBBLE_SURFACES.length === 6 &&
  BUBBLE_SURFACES.includes('FREE_ROAM') && BUBBLE_SURFACES.includes('DRONE'));
check('builtins: Reality Bubble + custom examples from owner spec',
  ['reality-bubble', 'my-reality-bubble', 'cinematic-world',
   'maximum-performance', 'drone-explorer', 'data-saving'].every((id) =>
   BUILTIN_PROFILES.some((p) => p.id === id)));
const saver = BUILTIN_PROFILES.find((p) => p.id === 'data-saving');
check('Data Saving bubble: no preload, tiny bubble/cache, half res',
  saver.settings.preloadAhead === false && saver.settings.innerRadiusM === 120 &&
  saver.settings.cacheMb === 48 && saver.settings.resolutionScale === 0.5 &&
  saver.settings.vegetation === false && saver.settings.shadows === false);
const saverPlan = planBubble({ profile: saver, surface: 'FREE_ROAM',
  altitudeM: 2, fps: 60,
  caps: { cores: 8, memoryGb: 8, dpr: 2, screenW: 1440,
    saveData: false, reducedMotion: false, connection: '4g' } });
check('Data Saving plan fetches nothing ahead',
  saverPlan.preloadAncestors === false && saverPlan.preloadSiblings === false &&
  saverPlan.cacheBytes === 48 * 1024 * 1024);
const phone = { cores: 4, memoryGb: 4, dpr: 2, screenW: 360,
  saveData: false, reducedMotion: false, connection: '4g' };
const ground = planBubble({ profile: BUILTIN_PROFILES[0], surface: 'FREE_ROAM',
  altitudeM: 2, fps: 60, caps: phone });
const drone = planBubble({ profile: BUILTIN_PROFILES[0], surface: 'DRONE',
  altitudeM: 3000, speedMps: 30, fps: 60, caps: phone });
check('bubble grows with altitude + speed (drone prepares ahead)',
  drone.radiusM > ground.radiusM && drone.preloadAncestors === true);
const slow = planBubble({ profile: BUILTIN_PROFILES[0], surface: 'FREE_ROAM',
  altitudeM: 2, fps: 10, caps: phone });
check('fps drop shrinks bubble + raises SSE (smooth first), health <1',
  slow.radiusM < ground.radiusM && slow.sse > ground.sse && slow.health < 1);
const unknownFps = planBubble({ profile: BUILTIN_PROFILES[0], surface: 'FREE_ROAM',
  altitudeM: 2, fps: null, caps: phone });
check('unknown fps never shrinks bubble', unknownFps.health === 1 &&
  unknownFps.radiusM === ground.radiusM);
const weak = { cores: 2, memoryGb: 2, dpr: 1, screenW: 360,
  saveData: true, reducedMotion: true, connection: '3g' };
const g = guardianClamp(BUILTIN_PROFILES.find((p) => p.id === 'maximum').settings, weak);
check('Guardian clamps Maximum to weak device + data saver + reduced motion',
  g.tier === 'LOW' && g.settings.innerRadiusM <= 250 &&
  g.settings.resolutionScale <= 0.6 && g.settings.preloadAhead === false &&
  g.settings.smoothFirst === true && g.clamped.length >= 3);
let prefs = sanitizeBubblePrefs({ activeId: 'nope', custom: [{ id: 'bad id', name: 'x' },
  { id: 'custom-1', name: '  Mine  ', settings: { innerRadiusM: 99999, focus: 7 } }] });
check('prefs sanitize: junk dropped, settings clamped, fallback active',
  prefs.activeId === 'reality-bubble' && prefs.custom.length === 1 &&
  prefs.custom[0].name === 'Mine' && prefs.custom[0].settings.innerRadiusM === 5000 &&
  prefs.custom[0].settings.focus === 1 && prefs.affectsCanonical === false);
prefs = createCustomProfile(prefs, 'Street King', BUILTIN_PROFILES[0].settings);
check('create custom + becomes active', prefs.custom.length === 2 &&
  profileById(prefs, prefs.activeId).name === 'Street King');
prefs = renameProfile(prefs, prefs.activeId, 'Street King 2');
prefs = duplicateProfile(prefs, prefs.activeId);
check('rename + duplicate', prefs.custom.some((c) => c.name === 'Street King 2') &&
  prefs.custom.length === 3);
const dupId = prefs.activeId;
prefs = setDefaultProfile(prefs, dupId);
check('set default', prefs.defaultId === dupId);
prefs = deleteProfile(prefs, dupId);
check('delete resets active/default to Reality Bubble',
  prefs.activeId === 'reality-bubble' && prefs.defaultId === 'reality-bubble' &&
  prefs.custom.length === 2);
const r = settingsFromInstruction(
  'STAR make everything around my character as realistic as my device can handle, '
  + 'distant areas basic 3D, smooth movement, live people and building interiors');
check('instruction creator applies supported, names unsupported',
  r.applied.length >= 3 && r.settings.smoothFirst === true &&
  r.unsupported.length === 2 && r.unsupported.join(' ').includes('NOT_CONNECTED'));
const ds = settingsFromInstruction('data saving please, less data');
check('instruction "data saving" shrinks bubble + kills preload',
  ds.settings.preloadAhead === false && ds.settings.cacheMb <= 48 &&
  ds.settings.innerRadiusM <= 200 && ds.settings.resolutionScale <= 0.5);
check('truth locks', BUBBLE_TRUTH.googleTapQuotaRulesUnchanged === true &&
  BUBBLE_TRUTH.sourceDetailIsTheLimit === true && BUBBLE_TRUTH.execution === 'DISABLED');
const read = (p) => readFileSync(path.join(WORKTREE, p), 'utf8');
check('viewer applies bubble (SSE/cache/preload) + fps adaptation',
  read('src/cesium-viewer.ts').includes('applyBubble') &&
  read('src/cesium-viewer.ts').includes('preloadAncestors=plan.preloadAncestors') &&
  read('src/cesium-viewer.ts').includes('adaptBubble'));
check('panel wired in CesiumGlobe + STAR bubble command',
  read('src/worlds/CesiumGlobe.tsx').includes('<RealityBubblePanel') &&
  read('src/worlds/CesiumGlobe.tsx').includes("q.includes('bubble')") &&
  read('src/worlds/RealityBubblePanel.tsx').includes('CUSTOM'));
/* Bubble size slider (owner Dec 26): big/small around drone
 * or character, 25%..300%, saved, live-applied, quota-safe. */
check('slider clamp 0.25..3, junk -> 100%',
  clampBubbleSize(0) === BUBBLE_SIZE_MIN && clampBubbleSize(99) === BUBBLE_SIZE_MAX
  && clampBubbleSize('junk') === 1 && bubbleSizeLabel(2) === '200%');
const smallB = planBubble({ profile: BUILTIN_PROFILES[0], surface: 'DRONE',
  altitudeM: 100, fps: 60, caps: phone, sizeScale: 0.25 });
const bigB = planBubble({ profile: BUILTIN_PROFILES[0], surface: 'DRONE',
  altitudeM: 100, fps: 60, caps: phone, sizeScale: 3 });
const midB = planBubble({ profile: BUILTIN_PROFILES[0], surface: 'FREE_ROAM',
  altitudeM: 100, fps: 60, caps: phone });
check('slider scales radius around drone/character (12x small->big)',
  bigB.radiusM > midB.radiusM && midB.radiusM > smallB.radiusM
  && Math.abs(bigB.radiusM / smallB.radiusM - 12) < 0.2
  && bigB.label.includes('(300%)') && smallB.cacheBytes < bigB.cacheBytes);
check('slider size persists in prefs, junk sanitized',
  sanitizeBubblePrefs({ sizeScale: 2 }).sizeScale === 2
  && sanitizeBubblePrefs({ sizeScale: 99 }).sizeScale === 3
  && sanitizeBubblePrefs({}).sizeScale === 1
  && setBubbleSizeScale(sanitizeBubblePrefs(null), 0.5).sizeScale === 0.5);
check('slider UI always visible, live onSize, never tier/token reload',
  read('src/worlds/RealityBubblePanel.tsx').includes('BUBBLE SIZE around drone / character')
  && read('src/worlds/RealityBubblePanel.tsx').includes('type="range"')
  && read('src/worlds/CesiumGlobe.tsx').includes('onSize=')
  && read('src/cesium-viewer.ts').includes('sizeScale:loadBubblePrefs().sizeScale'));
report();
