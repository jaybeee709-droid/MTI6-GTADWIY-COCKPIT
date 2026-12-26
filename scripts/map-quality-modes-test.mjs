/* Map quality modes (owner Dec 26, 2026): HD/4K/8K Ultra
 * ladder + profiles + advanced controls, every map screen,
 * device-capped honesty, quota guard preserved. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { makeChecks, loadBundled, WORKTREE, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('Map quality modes');
const m = await loadBundled('src/map-quality-modes.ts', 'map-quality-modes');
const {
  MAP_QUALITY_MODES, MAP_QUALITY_PROFILES, MAP_DISPLAY_MODES,
  MAP_QUALITY_SCREENS, effectiveQuality, applyMapQualityProfile,
  sanitizeMapQualityPrefs,
  sanitizeWorldRendering, saveMapQualityPrefs, loadMapQualityPrefs,
  mapQualityViolations, MAP_QUALITY_EXECUTION,
} = m;

check('8 quality modes in owner order', MAP_QUALITY_MODES.map((q) => q.label).join('|') ===
  'Auto|Standard|HD|Full HD|Ultra HD 4K|Ultra 3D|8K Ultra|Custom');
check('targets HD 720 / Full HD 1080 / 4K / 8K',
  MAP_QUALITY_MODES.find((q) => q.id === 'HD').targetWidth === 1280 &&
  MAP_QUALITY_MODES.find((q) => q.id === 'FULL_HD').targetWidth === 1920 &&
  MAP_QUALITY_MODES.find((q) => q.id === 'ULTRA_HD_4K').targetWidth === 3840 &&
  MAP_QUALITY_MODES.find((q) => q.id === 'ULTRA_8K').targetWidth === 7680);
check('photoreal only ultra tiers, mapped to guarded renderer modes',
  MAP_QUALITY_MODES.filter((q) => q.photoreal).map((q) => q.id).join(',') ===
    'ULTRA_HD_4K,ULTRA_3D,ULTRA_8K' &&
  MAP_QUALITY_MODES.every((q) => q.scaleCap <= 1));
check('14 display modes, nothing removed, axes combine',
  MAP_DISPLAY_MODES.length === 14 &&
  ['flat-2d', 'globe-3d', 'satellite', 'city-3d', 'terrain-3d', 'hd', 'full-hd',
    'ultra-hd-4k', 'ultra-3d', 'ultra-8k', 'photorealistic', 'drone', 'free-roam', 'command']
    .every((id) => MAP_DISPLAY_MODES.some((d) => d.id === id)));
check('5 profiles Everyday/Cinematic/Maximum/Performance/Data Saving',
  MAP_QUALITY_PROFILES.map((p) => p.label).join('|') ===
    'Everyday|Cinematic|Maximum|Performance|Data Saving' &&
  MAP_QUALITY_PROFILES[2].quality === 'ULTRA_8K' &&
  MAP_QUALITY_PROFILES[3].quality === 'STANDARD' &&
  MAP_QUALITY_PROFILES[4].quality === 'STANDARD');
const saverPrefs = applyMapQualityProfile(
  sanitizeMapQualityPrefs({ quality: 'ULTRA_8K', profile: 'maximum' }),
  'data-saving');
check('Data Saving one tap: Standard free, half res, low/off controls',
  saverPrefs.profile === 'data-saving' && saverPrefs.quality === 'STANDARD' &&
  saverPrefs.controls.resolutionScale === 0.5 &&
  saverPrefs.controls.textureQuality === 'LOW' &&
  saverPrefs.controls.vegetationDetail === 'OFF' &&
  saverPrefs.controls.lightingShadows === false &&
  saverPrefs.controls.drawDistanceKm === 10 &&
  saverPrefs.controls.frameRateTarget === 30 &&
  effectiveQuality(saverPrefs.quality,
    { canvasWidth: 360, devicePixelRatio: 2, cores: 8, memoryGb: 4 },
    saverPrefs.controls).photoreal === false &&
  effectiveQuality(saverPrefs.quality,
    { canvasWidth: 360, devicePixelRatio: 2, cores: 8, memoryGb: 4 },
    saverPrefs.controls).resolutionScale === 0.5);
check('6 screens covered', MAP_QUALITY_SCREENS.join(',') ===
  'world-map,world-globe,crypto-world,earnings-world,drone,free-roam');

const phone = { canvasWidth: 360, devicePixelRatio: 2, cores: 8, memoryGb: 4 };
const e8k = effectiveQuality('ULTRA_8K', phone);
check('8K on phone capped + labelled stepped down',
  e8k.cappedByDevice && e8k.effectiveWidth <= 720 &&
  e8k.label.includes('stepped down honestly') && e8k.qMode === 'CINEMATIC_8K');
const desk = { canvasWidth: 3840, devicePixelRatio: 1, cores: 16, memoryGb: 32 };
const e4k = effectiveQuality('ULTRA_HD_4K', desk);
check('4K on 4K device reaches target', !e4k.cappedByDevice && e4k.effectiveWidth === 3840);
const eAutoWeak = effectiveQuality('AUTO', { canvasWidth: 360, devicePixelRatio: 2, cores: 4, memoryGb: 2 });
const eAutoStrong = effectiveQuality('AUTO', desk);
check('AUTO steps down weak device', eAutoWeak.resolutionScale === 0.5 &&
  eAutoStrong.resolutionScale === 0.75);
const eUnknown = effectiveQuality('FULL_HD',
  { canvasWidth: null, devicePixelRatio: null, cores: null, memoryGb: null });
check('unknown device stays UNKNOWN, never claimed',
  eUnknown.effectiveWidth === null && eUnknown.label.includes('UNKNOWN'));

check('prefs sanitize junk to AUTO, execution disabled',
  sanitizeMapQualityPrefs({ quality: 'MEGA', profile: 'nope', display: 'x' }).quality === 'CUSTOM' &&
  sanitizeMapQualityPrefs(null).affectsCanonical === false &&
  MAP_QUALITY_EXECUTION === 'DISABLED');
const c = sanitizeWorldRendering({ resolutionScale: 9, drawDistanceKm: -5,
  textureQuality: 'MEGA', frameRateTarget: 999, lightingShadows: false });
check('advanced controls clamped', c.resolutionScale === 1 && c.drawDistanceKm === 1 &&
  c.textureQuality === 'HIGH' && c.frameRateTarget === 60 && c.lightingShadows === false);
saveMapQualityPrefs({ ...loadMapQualityPrefs(), quality: 'ULTRA_3D', profile: 'cinematic' });
check('prefs persist + broadcast renderer mode',
  loadMapQualityPrefs().quality === 'ULTRA_3D' &&
  localStorage.getItem('mti6_quality_mode_v1') === 'ULTRA_HD');
check('no violations', mapQualityViolations().length === 0);

const read = (p) => readFileSync(path.join(WORKTREE, p), 'utf8');
check('QUALITY selector wired World Map edge + Earnings/Crypto bar + Earth panel',
  read('src/worlds/WorldMapEdgeControls.tsx').includes('MapQualitySelector') &&
  read('src/worlds/UniversalMapEdgeBar.tsx').includes('MapQualitySelector') &&
  read('src/worlds/CesiumGlobe.tsx').includes('MapQualitySelector'));
check('Settings World Rendering mounted in Appearance Studio',
  read('src/components/settings/AppearanceModesSettingsPanel.tsx')
    .includes('WorldRenderingSettingsPanel'));
check('renderer scale override phone-safe capped',
  read('src/cesium-viewer.ts').includes('scaleOverride') &&
  read('src/cesium-viewer.ts').includes('Math.min(1,Math.max(.5,scaleOverride))'));
check('quota guard untouched: ultra entry clamp still in Earth panel',
  read('src/worlds/CesiumGlobe.tsx').includes("entryTier=(t:string)=>t==='ULTRA_HD'||t==='CINEMATIC_8K'?'HD':t"));
report();
