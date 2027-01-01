// Swim scene model (Bot13/30 retry): scene descriptor over the
// vertical-world-layers swim state machine — simulated label +
// honesty always ride along, unknown water = NO_DATA conditions
// (never invented, never 0), junk input sanitized with named
// corrections, actions asked of swimTransition (faded + reason
// when refused, no land→dive teleport), breath meter never
// colour-only, eye-comfort caps blur, deterministic pure output.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('swim-scene-model');
const m = await loadBundled('src/swim-scene-model.ts', 'swim-scene-model');
const v = await loadBundled('src/vertical-world-layers.ts', 'vertical-world-layers');
const src = readFileSync(path.join(WORKTREE, 'src/swim-scene-model.ts'), 'utf8');

const ALL_STATES = ['ON_LAND', 'WADING', 'SURFACE_SWIM', 'SNORKEL',
  'FREE_DIVE', 'SCUBA', 'SURFACING', 'EXHAUSTED'];
const char = (over = {}) => ({ context: 'FREE_ROAM', state: 'ON_LAND',
  depth: 0, oxygen: 100, stamina: 100, scubaGear: false,
  breathMeter: false, log: [], ...over });

check('registry: 5 water kinds, unknown = NO_DATA, presets labelled game',
  m.SWIM_WATER_KINDS.length === 5
  && new Set(m.SWIM_WATER_KINDS.map((w) => w.kind)).size === 5
  && m.swimWater('unknown').clarityM === null
  && m.swimWater('unknown').conditionsTruth === 'NO_DATA'
  && m.SWIM_WATER_KINDS.filter((w) => w.kind !== 'unknown')
    .every((w) => w.conditionsTruth === 'GAME_PRESET'
      && w.label.includes('game preset') && w.clarityM > 0
      && w.current >= 0 && w.current <= 1)
  && m.SWIM_SCENE_CAN_EXECUTE === false && m.NO_DATA === 'NO_DATA');

check('every state: clean scene, label+honesty aboard, zero violations',
  ALL_STATES.every((state) => {
    const s = m.buildSwimScene({
      character: char({ state, depth: state === 'FREE_DIVE' ? 10 : 0,
        scubaGear: true }),
      waterKind: 'ocean',
    });
    return s.state === state && s.label === m.SWIM_SCENE_LABEL
      && s.label.includes('SIMULATED')
      && s.honesty === v.SWIM_HONESTY
      && s.honesty.includes('not a dive computer')
      && s.canExecute === false && s.corrections.length === 0
      && m.swimSceneViolations(s).length === 0;
  }));

check('unknown/junk water: clarity+visibility NO_DATA, never 0 or invented',
  [undefined, 'unknown', 'swamp', 42].every((waterKind) => {
    const s = m.buildSwimScene({
      character: char({ state: 'FREE_DIVE', depth: 8 }), waterKind });
    return s.water.kind === 'unknown'
      && s.water.clarityM === 'NO_DATA'
      && s.atmosphere.visibilityM === 'NO_DATA'
      && s.water.conditionsTruth === 'NO_DATA'
      && s.warnings.some((w) => w.includes('NO_DATA'))
      && m.swimSceneViolations(s).length === 0;
  })
  && m.buildSwimScene({ waterKind: 'swamp' }).corrections
    .some((c) => c.includes('waterKind')));

check('known preset: numeric clarity/visibility, visibility falls with depth+night',
  (() => {
    const shallow = m.buildSwimScene({ waterKind: 'ocean',
      character: char({ state: 'FREE_DIVE', depth: 2 }) });
    const deep = m.buildSwimScene({ waterKind: 'ocean',
      character: char({ state: 'FREE_DIVE', depth: 20 }) });
    const night = m.buildSwimScene({ waterKind: 'ocean', timeOfDay: 'night',
      character: char({ state: 'FREE_DIVE', depth: 2 }) });
    return shallow.water.clarityM === 18
      && typeof shallow.atmosphere.visibilityM === 'number'
      && deep.atmosphere.visibilityM < shallow.atmosphere.visibilityM
      && night.atmosphere.visibilityM < shallow.atmosphere.visibilityM
      && deep.atmosphere.lightLevel < shallow.atmosphere.lightLevel
      && deep.atmosphere.fogDensity > shallow.atmosphere.fogDensity
      && deep.atmosphere.caustics < shallow.atmosphere.caustics;
  })());

check('junk character sanitized with named corrections, never throws',
  [null, undefined, {}, { state: 'FLYING', depth: -3, oxygen: 999,
    stamina: 'x', context: 'MOON' },
   { state: 'FREE_DIVE', depth: Number.NaN, oxygen: -50 }].every((character) => {
    const s = m.buildSwimScene({ character, waterKind: 'pool' });
    return ALL_STATES.includes(s.state)
      && s.depthM >= 0 && s.oxygenPct >= 0 && s.oxygenPct <= 100
      && s.staminaPct >= 0 && s.staminaPct <= 100
      && m.swimSceneViolations(s).length === 0;
  })
  && (() => { const s = m.buildSwimScene({ character:
      { state: 'FLYING', depth: -3, oxygen: 999, context: 'MOON' } });
    return s.state === 'ON_LAND' && s.depthM === 0 && s.oxygenPct === 100
      && s.context === 'FREE_ROAM' && s.corrections.length >= 3; })());

check('depth clamps to the state machine window (free-dive cap 20, land 0)',
  m.buildSwimScene({ character: char({ state: 'FREE_DIVE', depth: 99 }) }).depthM === 20
  && m.buildSwimScene({ character: char({ state: 'ON_LAND', depth: 5 }) }).depthM === 0
  && m.buildSwimScene({ character: char({ state: 'SCUBA', depth: 99, scubaGear: true }) }).depthM === 40);

check('camera + layers + audio follow the state',
  (() => {
    const land = m.buildSwimScene({ character: char(), waterKind: 'lake' });
    const surf = m.buildSwimScene({ waterKind: 'lake',
      character: char({ state: 'SURFACE_SWIM' }) });
    const snorkel = m.buildSwimScene({ waterKind: 'lake',
      character: char({ state: 'SNORKEL', depth: 1 }) });
    const dive = m.buildSwimScene({ waterKind: 'lake',
      character: char({ state: 'FREE_DIVE', depth: 12 }) });
    const rescue = m.buildSwimScene({ waterKind: 'lake',
      character: char({ state: 'EXHAUSTED', depth: 3, oxygen: 0 }) });
    return land.camera.mode === 'LAND' && land.camera.heightAboveSurfaceM === 1.7
      && land.audio.muffle === 0 && land.effects.length === 0
      && surf.camera.mode === 'SURFACE' && surf.audio.splash
      && surf.effects.includes('wake')
      && snorkel.camera.mode === 'HALF_SUBMERGED'
      && snorkel.audio.muffle > 0 && snorkel.audio.muffle < dive.audio.muffle
      && dive.camera.mode === 'UNDERWATER'
      && dive.camera.heightAboveSurfaceM === -12
      && dive.audio.bubbles && dive.effects.includes('breath-meter')
      && rescue.camera.mode === 'RESCUE' && rescue.effects.includes('rescue')
      && dive.layers.map((l) => l.id).join() === 'sky,surface,underwater,floor,hud'
      && !dive.layers[0].visible && dive.layers[4].visible;
  })());

check('breath meter: visible only submerged, icon+text+percent, bands honest',
  (() => {
    const air = m.buildSwimScene({ character: char({ state: 'SURFACE_SWIM' }) });
    const ok = m.buildSwimScene({ character: char({ state: 'FREE_DIVE', depth: 5, oxygen: 80 }) });
    const low = m.buildSwimScene({ character: char({ state: 'FREE_DIVE', depth: 5, oxygen: 20 }) });
    const crit = m.buildSwimScene({ character: char({ state: 'FREE_DIVE', depth: 5, oxygen: 5 }) });
    return !air.breathMeter.visible && air.breathMeter.band === 'HIDDEN'
      && ok.breathMeter.visible && ok.breathMeter.band === 'OK'
      && ok.breathMeter.text.includes('80%')
      && low.breathMeter.band === 'LOW' && low.warnings.length > 0
      && crit.breathMeter.band === 'CRITICAL'
      && crit.breathMeter.icon === '⚠'
      && crit.breathMeter.text.includes('5%')
      && crit.atmosphere.vignette > low.atmosphere.vignette;
  })());

check('actions asked of the state machine: faded+reason, no teleport, gear/oxygen gates',
  (() => {
    const land = m.buildSwimScene({ character: char() });
    const surfNoGear = m.buildSwimScene({
      character: char({ state: 'SURFACE_SWIM' }) });
    const surfGear = m.buildSwimScene({
      character: char({ state: 'SURFACE_SWIM', scubaGear: true }) });
    const surfTired = m.buildSwimScene({
      character: char({ state: 'SURFACE_SWIM', oxygen: 10, scubaGear: true }) });
    const scuba = surfNoGear.actions.find((a) => a.to === 'SCUBA');
    return land.actions.length === 1 && land.actions[0].to === 'WADING'
      && land.actions[0].enabled
      && !land.actions.some((a) => a.to === 'FREE_DIVE')
      && scuba && !scuba.enabled && scuba.reason.includes('gear')
      && surfGear.actions.find((a) => a.to === 'SCUBA').enabled
      && !surfTired.actions.find((a) => a.to === 'FREE_DIVE').enabled
      && surfTired.actions.find((a) => a.to === 'FREE_DIVE')
        .reason.includes('Oxygen')
      && surfNoGear.actions.every((a) => a.reason.length > 0);
  })());

check('eye comfort caps blur; stamina warning at surface; story context kept',
  (() => {
    const deep = { character: char({ state: 'SCUBA', depth: 40, scubaGear: true }),
      waterKind: 'ocean' };
    const plain = m.buildSwimScene(deep);
    const comfy = m.buildSwimScene({ ...deep, eyeComfort: true });
    const tired = m.buildSwimScene({
      character: char({ state: 'SURFACE_SWIM', stamina: 10, context: 'STORY' }) });
    return plain.atmosphere.blurPx === 6 && comfy.atmosphere.blurPx === 2
      && tired.context === 'STORY'
      && tired.warnings.some((w) => w.includes('Stamina'));
  })());

check('deterministic + pure: same input same scene, input not mutated',
  (() => {
    const input = { character: char({ state: 'FREE_DIVE', depth: 9 }),
      waterKind: 'river', timeOfDay: 'dusk' };
    const before = JSON.stringify(input);
    const a = m.buildSwimScene(input);
    const b = m.buildSwimScene(input);
    return JSON.stringify(a) === JSON.stringify(b)
      && JSON.stringify(input) === before
      && a.water.current === 0.45;
  })());

check('swimSceneForCharacter reuses a live state-machine character end to end',
  (() => {
    let c = v.initialSwim('FREE_ROAM');
    c = v.swimTransition(c, 'WADING').character;
    c = v.swimTransition(c, 'SURFACE_SWIM').character;
    c = v.swimTransition(c, 'FREE_DIVE').character;
    const ticked = v.swimTick({ ...c, depth: 6 }).character;
    const s = m.swimSceneForCharacter(ticked, { waterKind: 'ocean' });
    return s.state === 'FREE_DIVE' && s.breathMeter.visible
      && s.oxygenPct === ticked.oxygen
      && m.swimSceneViolations(s).length === 0;
  })());

check('violations audit catches tampered scenes',
  (() => {
    const s = m.buildSwimScene({ character: char({ state: 'FREE_DIVE', depth: 5 }) });
    const fake = { ...s, water: { ...s.water, clarityM: 30 },
      atmosphere: { ...s.atmosphere, visibilityM: 30 } };
    const noLabel = { ...s, label: 'real conditions' };
    const colourOnly = { ...s,
      breathMeter: { ...s.breathMeter, text: 'breath' } };
    return m.swimSceneViolations(s).length === 0
      && m.swimSceneViolations(fake).includes('unknown-water-invented-conditions')
      && m.swimSceneViolations(noLabel).includes('missing-simulated-label')
      && m.swimSceneViolations(colourOnly).includes('breath-meter-colour-only');
  })());

check('source honesty: reuses state machine, no fetch/storage/Date/random/React',
  src.includes("from './vertical-world-layers'")
  && src.includes('swimTransition(c, to)')
  && !/fetch\(|localStorage|IndexedDB|Date\.now|Math\.random|from 'react'/.test(src)
  && !/CAN_EXECUTE\s*=\s*true/.test(src));

finish(report());
