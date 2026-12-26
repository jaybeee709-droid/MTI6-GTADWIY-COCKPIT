// Photoreal exact-tile provider design: stack, honesty, fallbacks.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('map-tile-photoreal');
const m = await loadBundled('src/map-tile-photoreal-design.ts', 'map-tile-photoreal');
const viewer = readFileSync(path.join(WORKTREE, 'src/cesium-viewer.ts'), 'utf8');
check('all provider kinds present', ['PHOTOREAL_3D_MESH','TERRAIN','BUILDINGS','AERIAL_IMAGERY','STREETS_LABELS','ATMOSPHERE_LIGHT','WATER','NIGHT_LIGHTS','STREET_LEVEL']
  .every(k => m.TILE_PROVIDERS.some(p => p.kind === k)));
check('google rank1 mesh, key stored preview only, tap only, no offline cache',
  (() => { const g = m.tileProvider('google-photoreal-3d');
    return g.rank === 1 && g.state === 'KEY_STORED_PREVIEW_ONLY' && g.tapOnly && !g.cacheOffline; })());
check('bing owner choice not wired, mapbox key stored not connected',
  m.tileProvider('bing-aerial').state === 'NOT_WIRED_OWNER_CHOICE'
  && m.tileProvider('mapbox-satellite').state === 'KEY_STORED_NOT_WIRED');
check('esri/gibs/osm wired free with attribution',
  ['esri-world-imagery','nasa-gibs','osm-streets']
    .every(id => m.tileProvider(id).state === 'WIRED_FREE' && m.tileProvider(id).attribution));
check('every tile dated not live, fallback named, violations empty',
  m.TILE_PROVIDERS.every(p => p.datedNotLive && p.fallback)
  && m.tileDesignViolations().length === 0 && m.MAP_TILE_CAN_EXECUTE === false);
check('google tier alone: no double buildings, no ion cache',
  (() => { const d = m.decideTileStack({ultraTap:true,hasToken:true,googleLoaded:true,webgl:true,online:true});
    return d.tier === 'GOOGLE_PHOTOREAL' && !d.layers.includes('osm-buildings') && !d.cacheIonTiles; })());
check('google unavailable steps down terrain+buildings+aerial honest',
  (() => { const d = m.decideTileStack({ultraTap:true,hasToken:true,googleLoaded:false,webgl:true,online:true});
    return d.tier === 'TERRAIN_BUILDINGS_AERIAL' && d.honestLabel.includes('stepped down'); })());
check('no token = free aerial, no webgl = built-in 2d',
  m.decideTileStack({ultraTap:true,hasToken:false,googleLoaded:false,webgl:true,online:true}).tier === 'FREE_AERIAL'
  && m.decideTileStack({ultraTap:true,hasToken:true,googleLoaded:true,webgl:false,online:true}).tier === 'BUILT_IN_2D');
check('viewer wired: esri layer, google alone, fallback tier text',
  viewer.includes('World_Imagery') && viewer.includes('never stacked under it')
  && viewer.includes('terrain+buildings+dated aerial'));
check('no secret hardcoded', !/eyJ[A-Za-z0-9_-]{20,}/.test(viewer));
finish(report);
