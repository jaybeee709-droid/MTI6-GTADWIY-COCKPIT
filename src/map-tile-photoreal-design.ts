/* Photoreal map-tile design (2026-12-26): every exact tile gets the
 * most real provider layer available for that place/zoom, with an
 * honest step-down — never a fake upscale, never dated imagery
 * claimed live. Pure data + decision helper: NO fetch, NO token
 * value, NO credit use. Google/ion tiles stream only (never cached
 * offline, licence); attribution always visible. CAN_EXECUTE=false:
 * reading tiles is observation, never money. */
export const MAP_TILE_CAN_EXECUTE=false as const;
export type TileLayerKind='PHOTOREAL_3D_MESH'|'TERRAIN'|'BUILDINGS'
 |'AERIAL_IMAGERY'|'STREETS_LABELS'|'ELEVATION'|'ATMOSPHERE_LIGHT'
 |'WATER'|'NIGHT_LIGHTS'|'STREET_LEVEL';
export interface TileProvider{id:string;kind:TileLayerKind;provider:string;
 state:'KEY_STORED_PREVIEW_ONLY'|'WIRED_FREE'|'WIRED_LOCAL'
  |'NOT_WIRED_OWNER_CHOICE'|'KEY_STORED_NOT_WIRED'|'CANDIDATE_NOT_CONNECTED';
 rank:number; /* 1 = most real for its kind */
 tileTruth:string; /* what the exact tile really is */
 fallback:string;attribution:string;cacheOffline:boolean;
 tapOnly:boolean;datedNotLive:boolean}
export const TILE_PROVIDERS:TileProvider[]=[
 {id:'google-photoreal-3d',kind:'PHOTOREAL_3D_MESH',rank:1,
  provider:'Google Photorealistic 3D Tiles via Cesium ion (asset 2275207)',
  state:'KEY_STORED_PREVIEW_ONLY',
  tileTruth:'Real photogrammetry mesh: buildings, trees, ground texture baked into 3D tiles. Most real layer that exists; replaces terrain+imagery+buildings in its bubble.',
  fallback:'Cesium World Terrain + OSM Buildings + Esri aerial',
  attribution:'Google via Cesium ion (provider credit, always shown)',
  cacheOffline:false,tapOnly:true,datedNotLive:true},
 {id:'cesium-world-terrain',kind:'TERRAIN',rank:1,
  provider:'Cesium World Terrain (ion asset 1)',
  state:'KEY_STORED_PREVIEW_ONLY',
  tileTruth:'Real elevation mesh draped with imagery; hills/mountains true shape, surface only as real as the imagery on top.',
  fallback:'Ellipsoid (flat) + free imagery',
  attribution:'Cesium ion',cacheOffline:false,tapOnly:true,datedNotLive:true},
 {id:'osm-buildings',kind:'BUILDINGS',rank:2,
  provider:'Cesium OSM Buildings (ion asset 96188)',
  state:'KEY_STORED_PREVIEW_ONLY',
  tileTruth:'Real building footprints extruded to height, plain walls — shape real, surface not photographic. Fallback tier only: never stacked under Google (double buildings).',
  fallback:'Flat imagery, no buildings',
  attribution:'© OpenStreetMap contributors via Cesium ion',
  cacheOffline:false,tapOnly:true,datedNotLive:true},
 {id:'bing-aerial',kind:'AERIAL_IMAGERY',rank:1,
  provider:'Bing Maps Aerial (ion asset 2)',state:'NOT_WIRED_OWNER_CHOICE',
  tileTruth:'Sharp satellite/aerial photo drape on terrain; uses ion imagery sessions. Owner tap choice still open — not wired, not claimed.',
  fallback:'Esri World Imagery (free)',
  attribution:'Bing Maps via Cesium ion',
  cacheOffline:false,tapOnly:true,datedNotLive:true},
 {id:'esri-world-imagery',kind:'AERIAL_IMAGERY',rank:2,
  provider:'Esri World Imagery (Maxar/Earthstar)',state:'WIRED_FREE',
  tileTruth:'Dated satellite photo tiles, keyless; sharpest free exact tile at street zoom where coverage exists, softer where it does not — never upscaled or claimed sharper than served.',
  fallback:'NASA GIBS Blue Marble + OSM streets',
  attribution:'Esri, Maxar, Earthstar Geographics',
  cacheOffline:false,tapOnly:false,datedNotLive:true},
 {id:'mapbox-satellite',kind:'AERIAL_IMAGERY',rank:3,
  provider:'Mapbox Satellite',state:'KEY_STORED_NOT_WIRED',
  tileTruth:'Metered satellite tiles; public token stored Dec 24 but tile leg not wired or tested — KEY_STORED is not connected.',
  fallback:'Esri World Imagery (free)',
  attribution:'© Mapbox © OpenStreetMap',
  cacheOffline:false,tapOnly:true,datedNotLive:true},
 {id:'nasa-gibs',kind:'AERIAL_IMAGERY',rank:4,
  provider:'NASA GIBS Blue Marble / GOES GeoColor',state:'WIRED_FREE',
  tileTruth:'Whole-Earth dated/near-live picture, coarse at street zoom; the far-zoom exact tile, never a street photo.',
  fallback:'Built-in Natural Earth 2D geography',
  attribution:'NASA GIBS',cacheOffline:false,tapOnly:false,datedNotLive:true},
 {id:'osm-streets',kind:'STREETS_LABELS',rank:1,
  provider:'OpenStreetMap raster tiles',state:'WIRED_FREE',
  tileTruth:'Real streets/names/places drawn as map, not photo; labels layer over imagery only where it helps reading.',
  fallback:'Natural Earth labels (built-in)',
  attribution:'© OpenStreetMap contributors',
  cacheOffline:false,tapOnly:false,datedNotLive:true},
 {id:'terrarium-elevation',kind:'ELEVATION',rank:2,
  provider:'Mapzen/AWS Terrarium elevation tiles',
  state:'CANDIDATE_NOT_CONNECTED',
  tileTruth:'Open elevation raster for hillshade/height where ion terrain is absent; candidate only, no leg wired, no claim.',
  fallback:'Cesium World Terrain or flat ellipsoid',
  attribution:'Mapzen / AWS Open Data (verify before wiring)',
  cacheOffline:false,tapOnly:false,datedNotLive:true},
 {id:'cesium-atmosphere',kind:'ATMOSPHERE_LIGHT',rank:1,
  provider:'CesiumJS sky atmosphere + sun/moon lighting',state:'WIRED_LOCAL',
  tileTruth:'Local light/shadow/atmosphere rendering over the exact tile; makes real tiles look real, adds no fake geography.',
  fallback:'Flat lighting, graphics AUTO step-down',
  attribution:'CesiumJS (Apache-2.0)',
  cacheOffline:true,tapOnly:false,datedNotLive:true},
 {id:'globe-water',kind:'WATER',rank:2,
  provider:'Cesium globe water effect + GIBS ocean layers',state:'WIRED_LOCAL',
  tileTruth:'Water shine/normal effect local; ocean colour from dated imagery, never live water.',
  fallback:'Imagery ocean colour only',
  attribution:'CesiumJS / NASA GIBS',
  cacheOffline:true,tapOnly:false,datedNotLive:true},
 {id:'black-marble',kind:'NIGHT_LIGHTS',rank:1,
  provider:'NASA GIBS Black Marble night lights',state:'WIRED_FREE',
  tileTruth:'Dated night-lights composite in the GIBS catalog; city glow picture, not tonight live.',
  fallback:'Night terminator shading (local)',
  attribution:'NASA GIBS',cacheOffline:false,tapOnly:false,datedNotLive:true},
 {id:'panoramax-street',kind:'STREET_LEVEL',rank:2,
  provider:'Panoramax street-level photos',state:'CANDIDATE_NOT_CONNECTED',
  tileTruth:'Open street-level photos where contributors captured them; candidate for ground truth at a pin, coverage gaps stay NO_DATA.',
  fallback:'Photoreal mesh / aerial tile',
  attribution:'Panoramax contributors (verify before wiring)',
  cacheOffline:false,tapOnly:true,datedNotLive:true}];
/* The stack, top (most real) to bottom. One winner per exact tile:
 * Google mesh wins its bubble alone; below it terrain+buildings+
 * aerial; free floor is Esri/GIBS/OSM; no-WebGL floor is built-in
 * 2D geography. Layers never double-draw the same buildings. */
export const TILE_STACK=[
 'PHOTOREAL_3D_MESH','TERRAIN','BUILDINGS','AERIAL_IMAGERY',
 'STREETS_LABELS','ATMOSPHERE_LIGHT','WATER','NIGHT_LIGHTS'] as const;
export interface TileStackInput{ultraTap:boolean;hasToken:boolean;
 googleLoaded:boolean;webgl:boolean;online:boolean}
export interface TileStackDecision{tier:'GOOGLE_PHOTOREAL'|'TERRAIN_BUILDINGS_AERIAL'
 |'FREE_AERIAL'|'BUILT_IN_2D';layers:string[];honestLabel:string;
 doubleBuildings:false;cacheIonTiles:false}
export function decideTileStack(i:TileStackInput):TileStackDecision{
 if(!i.webgl)return{tier:'BUILT_IN_2D',doubleBuildings:false,cacheIonTiles:false,
  layers:['natural-earth-2d'],
  honestLabel:'2D MAP — built-in geography only; no live tiles.'};
 if(i.ultraTap&&i.hasToken&&i.online&&i.googleLoaded)
  return{tier:'GOOGLE_PHOTOREAL',doubleBuildings:false,cacheIonTiles:false,
   layers:['google-photoreal-3d','cesium-atmosphere'],
   honestLabel:'Photorealistic 3D tiles — dated imagery, not live.'};
 if(i.ultraTap&&i.hasToken&&i.online)
  return{tier:'TERRAIN_BUILDINGS_AERIAL',doubleBuildings:false,cacheIonTiles:false,
   layers:['cesium-world-terrain','osm-buildings','esri-world-imagery','cesium-atmosphere'],
   honestLabel:'Terrain + buildings + dated aerial — Google photoreal unavailable, stepped down honestly.'};
 return{tier:'FREE_AERIAL',doubleBuildings:false,cacheIonTiles:false,
  layers:['nasa-gibs','esri-world-imagery','osm-streets','cesium-atmosphere'],
  honestLabel:'Free dated satellite/street tiles — not live, not photoreal mesh.'};}
export const tileProvider=(id:string)=>TILE_PROVIDERS.find(p=>p.id===id)??null;
export function tileDesignViolations():string[]{const v:string[]=[];
 const ids=new Set<string>();
 for(const p of TILE_PROVIDERS){
  if(ids.has(p.id))v.push(`dup-${p.id}`);ids.add(p.id);
  if(!p.attribution)v.push(`no-attribution-${p.id}`);
  if(!p.fallback)v.push(`no-fallback-${p.id}`);
  if(!p.datedNotLive)v.push(`live-claim-${p.id}`);
  if((p.id.includes('google')||p.id.includes('bing'))&&p.cacheOffline)
   v.push(`ion-cached-offline-${p.id}`);
  if(p.state==='KEY_STORED_NOT_WIRED'&&!p.tileTruth.includes('not connected'))
   v.push(`key-stored-claimed-connected-${p.id}`);}
 const g=decideTileStack({ultraTap:true,hasToken:true,googleLoaded:true,webgl:true,online:true});
 if(g.layers.includes('osm-buildings'))v.push('double-buildings-under-google');
 if(g.cacheIonTiles)v.push('ion-cache-allowed');
 return v;}
