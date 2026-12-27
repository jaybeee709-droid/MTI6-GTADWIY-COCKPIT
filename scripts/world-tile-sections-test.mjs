// World tile sections: grass/bugs/vehicles/everything realistic, honest.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('world-tile-sections');
const m = await loadBundled('src/world-tile-sections.ts', 'world-tile-sections');
const viewer = readFileSync(path.join(WORKTREE, 'src/cesium-viewer.ts'), 'utf8');
const ids = m.TILE_SECTIONS.map(s => s.id);
check('owner sections all present: grass bugs vehicles people animals sky water',
  ['grass-ground-cover','bugs-insects','vehicles-cars','people','animals',
   'birds','trees-vegetation','flowers-crops','water-detail','sky-clouds-weather',
   'buildings-detail','roads-markings','trains-boats-planes','rocks-terrain-detail',
   'lights-signs','shadows-lighting'].every(id => ids.includes(id)));
check('living sections simulated, never real live',
  ['bugs-insects','animals','birds','people']
    .every(id => m.tileSection(id).truth === 'SIMULATED_AMBIENT'));
check('only trains/boats/planes can be real live, and it is NOT_CONNECTED candidate',
  m.TILE_SECTIONS.filter(s => s.truth === 'REAL_LIVE_CANDIDATE')
    .every(s => s.id === 'trains-boats-planes' && s.state === 'CANDIDATE_NOT_CONNECTED'
      && s.sourceKind === 'SOCKET_FEED'));
check('source kinds named: baked mesh, https, socket, procedural, local render',
  ['BAKED_IN_MESH','HTTPS_TILES','HTTPS_API','SOCKET_FEED','LOCAL_PROCEDURAL','LOCAL_RENDER']
    .every(k => m.TILE_SECTIONS.some(s => s.sourceKind === k)));
check('violations empty, execution disabled, every section fallback+attribution',
  m.tileSectionViolations().length === 0 && m.TILE_SECTIONS_CAN_EXECUTE === false
  && m.TILE_SECTIONS.every(s => s.fallback && s.attribution && s.howReal));
const ground = m.planTileSections({altitudeM:60,tier:'HIGH',mode:'FREE_ROAM',googleLoaded:true,online:true});
check('free-roam ground: grass+bugs+people+vehicles on, simulated named in label',
  ['grass-ground-cover','bugs-insects','people','vehicles-cars']
    .every(id => ground.active.some(a => a.id === id))
  && ground.honestLabel.includes('Simulated ambient') && ground.simulatedNamed);
const high = m.planTileSections({altitudeM:50000,tier:'HIGH',mode:'MAP',googleLoaded:true,online:true});
check('map altitude: no bugs/grass/animals, buildings/water/sky stay',
  ['bugs-insects','grass-ground-cover','animals'].every(id => high.skipped.includes(id))
  && ['buildings-detail','water-detail','sky-clouds-weather']
    .every(id => high.active.some(a => a.id === id)));
const low = m.planTileSections({altitudeM:60,tier:'LOW',mode:'FREE_ROAM',googleLoaded:false,online:true});
check('LOW device + no google: grass/bugs capped off, baked sections off, people capped',
  low.skipped.includes('grass-ground-cover') && low.skipped.includes('bugs-insects')
  && low.skipped.includes('vehicles-cars')
  && low.active.find(a => a.id === 'people').density === 8);
check('density caps step up with tier, never down',
  m.TILE_SECTIONS.every(s => s.densityCap.LOW <= s.densityCap.MEDIUM
    && s.densityCap.MEDIUM <= s.densityCap.HIGH
    && s.densityCap.HIGH <= s.densityCap.ULTRA));
const a = m.scatterForTile('grass-ground-cover','18/123/456',50);
const b = m.scatterForTile('grass-ground-cover','18/123/456',50);
const c = m.scatterForTile('grass-ground-cover','18/124/456',50);
check('scatter deterministic per tile, differs per tile, unit square',
  JSON.stringify(a) === JSON.stringify(b) && JSON.stringify(a) !== JSON.stringify(c)
  && a.every(p => p.x >= 0 && p.x < 1 && p.y >= 0 && p.y < 1));
check('viewer wired: sectionPlan on handle, registry re-exported, no secret',
  viewer.includes('sectionPlan') && viewer.includes("from './world-tile-sections'")
  && !/eyJ[A-Za-z0-9_-]{20,}/.test(viewer));
const cnt = m.tileSectionCounts();
check('expanded to 40 sections, counts sum to total both ways',
  cnt.total === 40 && m.TILE_SECTIONS.length === 40
  && Object.values(cnt.byState).reduce((a,b)=>a+b,0) === 40
  && Object.values(cnt.byTruth).reduce((a,b)=>a+b,0) === 40
  && Object.values(cnt.byGroup).reduce((a,b)=>a+b,0) === 40
  && new Set(ids).size === 40);
check('new sections present: shrubs signals snow smoke traffic-sim windows',
  ['shrubs-hedges','traffic-signals','snow-ice','smoke-steam',
   'moving-vehicles-sim','windows-glass-glow','sidewalks-crosswalks',
   'bridges-tunnels','airports-runways','rail-tracks-stations',
   'night-stars-moon','power-lines-poles'].every(id => ids.includes(id)));
check('simulated traffic/signals never impersonate live feeds',
  m.tileSection('moving-vehicles-sim').truth === 'SIMULATED_AMBIENT'
  && m.tileSection('traffic-signals').truth === 'SIMULATED_AMBIENT'
  && m.tileSection('power-lines-poles').state === 'CANDIDATE_NOT_CONNECTED');
finish(report);
