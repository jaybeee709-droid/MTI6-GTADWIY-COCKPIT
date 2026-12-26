/* World tile sections (2026-12-26, owner direction): build on each
 * section/tile of the world so everything looks as real as it gets —
 * grass, bugs, vehicles, people, animals, water, sky, all of it.
 * Each section names HOW it gets real (baked photoreal mesh, HTTPS
 * tiles/API, socket feed, local procedural, local render), the
 * altitude band where a human eye can even see it, and a per-device
 * density cap so a Galaxy-class phone steps down instead of dying.
 * TRUTH RULES: bugs/animals/birds/ambient people are SIMULATED
 * decoration, never real live creatures; real moving vehicles need
 * a traffic/AIS/ADS-B feed that is NOT_CONNECTED today; dated mesh
 * and imagery are never claimed live. Pure data + planner + seeded
 * scatter math: NO fetch, NO token, NO credits. CAN_EXECUTE=false. */
export const TILE_SECTIONS_CAN_EXECUTE=false as const;
export type SectionSourceKind='BAKED_IN_MESH'|'HTTPS_TILES'|'HTTPS_API'
 |'SOCKET_FEED'|'LOCAL_PROCEDURAL'|'LOCAL_RENDER';
export type SectionState='BAKED_WHEN_GOOGLE_LOADED'|'WIRED_FREE'|'WIRED_LOCAL'
 |'PROCEDURAL_CANDIDATE'|'CANDIDATE_NOT_CONNECTED';
export type SectionTruth='BAKED_DATED'|'REAL_DATED'|'SIMULATED_AMBIENT'
 |'REAL_LIVE_CANDIDATE';
export type GraphicsTier='LOW'|'MEDIUM'|'HIGH'|'ULTRA';
export interface TileSection{id:string;section:string;
 sourceKind:SectionSourceKind;provider:string;state:SectionState;
 truth:SectionTruth;
 howReal:string; /* what makes this section look real */
 minAltM:number;maxAltM:number; /* camera height band where visible */
 densityCap:Record<GraphicsTier,number>; /* instances per tile section */
 fallback:string;attribution:string}
const cap=(low:number,med:number,high:number,ultra:number)
 :Record<GraphicsTier,number>=>({LOW:low,MEDIUM:med,HIGH:high,ULTRA:ultra});
export const TILE_SECTIONS:TileSection[]=[
 {id:'grass-ground-cover',section:'Grass & ground cover',
  sourceKind:'LOCAL_PROCEDURAL',state:'PROCEDURAL_CANDIDATE',
  provider:'Instanced grass blades scattered on green landcover (local)',
  truth:'SIMULATED_AMBIENT',
  howReal:'Near ground (<300m) thousands of instanced blades with wind sway over the dated aerial/mesh green; above that the baked photo texture IS the grass — blades would be invisible pixels.',
  minAltM:0,maxAltM:300,densityCap:cap(0,2000,8000,20000),
  fallback:'Baked aerial/mesh ground texture',attribution:'Local procedural (no provider)'},
 {id:'trees-vegetation',section:'Trees & vegetation',
  sourceKind:'BAKED_IN_MESH',state:'BAKED_WHEN_GOOGLE_LOADED',
  provider:'Google Photorealistic 3D Tiles via Cesium ion; OSM tree points candidate',
  truth:'BAKED_DATED',
  howReal:'Real tree canopies are already in the photogrammetry mesh; fallback tier adds instanced tree models at OSM-mapped tree positions where contributors recorded them, gaps stay bare — never invented forest.',
  minAltM:0,maxAltM:20000,densityCap:cap(50,200,600,1500),
  fallback:'Aerial canopy texture only',attribution:'Google via Cesium ion / © OpenStreetMap contributors'},
 {id:'flowers-crops',section:'Flowers, crops & fields',
  sourceKind:'HTTPS_API',state:'CANDIDATE_NOT_CONNECTED',
  provider:'ESA WorldCover landcover classes (candidate) + procedural scatter',
  truth:'SIMULATED_AMBIENT',
  howReal:'Field colour/rows come from dated imagery; flower/crop instances only scatter inside landcover polygons that say grassland/cropland, so a parking lot never blooms. Landcover leg not wired yet.',
  minAltM:0,maxAltM:500,densityCap:cap(0,500,2000,5000),
  fallback:'Baked field texture',attribution:'ESA WorldCover (verify licence before wiring)'},
 {id:'bugs-insects',section:'Bugs & insects',
  sourceKind:'LOCAL_PROCEDURAL',state:'PROCEDURAL_CANDIDATE',
  provider:'Local ambient particle insects near camera (butterflies, bees, fireflies at dusk)',
  truth:'SIMULATED_AMBIENT',
  howReal:'Tiny animated specks with wing-flutter paths only within ~120m of the camera in Free-Roam/drone view. There is no live bug feed on Earth — these are labelled simulated life, never real insects at that place.',
  minAltM:0,maxAltM:120,densityCap:cap(0,12,40,90),
  fallback:'Off (invisible from altitude anyway)',attribution:'Local procedural (no provider)'},
 {id:'birds',section:'Birds',
  sourceKind:'LOCAL_PROCEDURAL',state:'PROCEDURAL_CANDIDATE',
  provider:'Local flocking birds (simulated); eBird sightings candidate for real presence',
  truth:'SIMULATED_AMBIENT',
  howReal:'Flocking silhouettes with wingbeats around parks/water at drone height. Real sighting data (eBird) is a candidate leg, NOT_CONNECTED; until then birds are ambient simulation, never claimed real.',
  minAltM:0,maxAltM:2000,densityCap:cap(0,8,24,60),
  fallback:'Off',attribution:'Local procedural; eBird (candidate, verify terms)'},
 {id:'animals',section:'Animals',
  sourceKind:'LOCAL_PROCEDURAL',state:'PROCEDURAL_CANDIDATE',
  provider:'Local ambient animal models in parks/farms (simulated)',
  truth:'SIMULATED_AMBIENT',
  howReal:'Low-poly animated animals only where landcover says park/farm/zoo, at Free-Roam height. No live animal-position feed exists for this; simulated and labelled, never a real animal sighting.',
  minAltM:0,maxAltM:800,densityCap:cap(0,4,12,30),
  fallback:'Off',attribution:'Local procedural (no provider)'},
 {id:'people',section:'People',
  sourceKind:'LOCAL_PROCEDURAL',state:'WIRED_LOCAL',
  provider:'Simulated NPC walkers (24) + STAR/Tribes/Angels figures in viewer',
  truth:'SIMULATED_AMBIENT',
  howReal:'Ambient walkers stroll simulated loops so streets feel alive; photoreal mesh also bakes dated crowd texture. Real people are never tracked, identified, or shown live — simulated only, by design.',
  minAltM:0,maxAltM:5000,densityCap:cap(8,24,60,120),
  fallback:'Baked mesh texture only',attribution:'Local simulation (no provider)'},
 {id:'vehicles-cars',section:'Vehicles (cars & trucks)',
  sourceKind:'BAKED_IN_MESH',state:'BAKED_WHEN_GOOGLE_LOADED',
  provider:'Parked cars baked in photoreal mesh; moving traffic feed candidate (socket)',
  truth:'BAKED_DATED',
  howReal:'Parked vehicles are real in the dated mesh. Moving cars would need a real traffic feed (socket/HTTPS) — CANDIDATE_NOT_CONNECTED — or labelled simulated traffic on OSM road lines; neither is claimed live today.',
  minAltM:0,maxAltM:10000,densityCap:cap(20,80,250,600),
  fallback:'Baked parked cars / aerial texture',attribution:'Google via Cesium ion; traffic feed TBD'},
 {id:'trains-boats-planes',section:'Trains, boats & planes',
  sourceKind:'SOCKET_FEED',state:'CANDIDATE_NOT_CONNECTED',
  provider:'AIS ships (Digitraffic keyless candidate) + ADS-B planes + rail feeds',
  truth:'REAL_LIVE_CANDIDATE',
  howReal:'These CAN be real live positions over socket/HTTPS feeds — that is the one section where live is honest once wired and dated-tested. Today NOT_CONNECTED: nothing shown, no fake ships/planes.',
  minAltM:0,maxAltM:200000,densityCap:cap(30,120,400,1000),
  fallback:'Nothing shown (NO_DATA, never invented)',attribution:'Digitraffic / ADS-B providers (verify before wiring)'},
 {id:'buildings-detail',section:'Buildings detail',
  sourceKind:'BAKED_IN_MESH',state:'BAKED_WHEN_GOOGLE_LOADED',
  provider:'Google photoreal mesh; Cesium OSM Buildings fallback tier',
  truth:'BAKED_DATED',
  howReal:'Real walls/roofs/windows texture in the mesh; fallback is true footprint+height shapes with plain walls. One winner per tile — never double buildings.',
  minAltM:0,maxAltM:50000,densityCap:cap(100,400,1200,3000),
  fallback:'Flat aerial imagery',attribution:'Google / © OpenStreetMap contributors via Cesium ion'},
 {id:'roads-markings',section:'Roads, markings & signs',
  sourceKind:'HTTPS_TILES',state:'WIRED_FREE',
  provider:'OpenStreetMap streets/labels over Esri dated aerial',
  truth:'REAL_DATED',
  howReal:'Road surface and lane markings are in the dated aerial/mesh; OSM adds real street names/geometry. Procedural lane paint only where OSM geometry proves a road.',
  minAltM:0,maxAltM:30000,densityCap:cap(50,200,600,1500),
  fallback:'Aerial texture only',attribution:'© OpenStreetMap contributors; Esri, Maxar, Earthstar Geographics'},
 {id:'water-detail',section:'Water (rivers, lakes, ocean)',
  sourceKind:'LOCAL_RENDER',state:'WIRED_LOCAL',
  provider:'Cesium globe water effect + NASA GIBS ocean colour',
  truth:'REAL_DATED',
  howReal:'Sun glint/wave normal effect over dated ocean/river colour; shoreline truth comes from imagery/mesh. Animated shine is rendering, never claimed live water.',
  minAltM:0,maxAltM:2000000,densityCap:cap(1,1,1,1),
  fallback:'Imagery water colour only',attribution:'CesiumJS / NASA GIBS'},
 {id:'sky-clouds-weather',section:'Sky, clouds & weather',
  sourceKind:'LOCAL_RENDER',state:'WIRED_LOCAL',
  provider:'CesiumJS sky atmosphere + sun/moon; OpenWeather cloud state candidate',
  truth:'SIMULATED_AMBIENT',
  howReal:'Real sun position/shadows/atmosphere locally; cloud cover could read recorded-live OpenWeather (key measured Dec 18) but that tile leg is not wired, so clouds stay labelled simulated until tested.',
  minAltM:0,maxAltM:2000000,densityCap:cap(20,60,150,300),
  fallback:'Clear sky atmosphere only',attribution:'CesiumJS (Apache-2.0); OpenWeather (candidate leg)'},
 {id:'rocks-terrain-detail',section:'Rocks, cliffs & terrain detail',
  sourceKind:'BAKED_IN_MESH',state:'BAKED_WHEN_GOOGLE_LOADED',
  provider:'Photoreal mesh / Cesium World Terrain elevation',
  truth:'BAKED_DATED',
  howReal:'True cliff/rock shape from photogrammetry or elevation mesh draped with dated imagery; procedural rock scatter only on steep slope, never on flat streets.',
  minAltM:0,maxAltM:100000,densityCap:cap(20,80,250,600),
  fallback:'Smooth terrain + imagery',attribution:'Google / Cesium ion'},
 {id:'lights-signs',section:'Street lights & night glow',
  sourceKind:'HTTPS_TILES',state:'WIRED_FREE',
  provider:'NASA GIBS Black Marble night lights; OSM street-lamp points candidate',
  truth:'REAL_DATED',
  howReal:'City glow is the dated Black Marble composite; individual lamp glow at street height would scatter at OSM-mapped lamp points (candidate), gaps stay dark.',
  minAltM:0,maxAltM:2000000,densityCap:cap(20,80,250,600),
  fallback:'Night terminator shading',attribution:'NASA GIBS; © OpenStreetMap contributors'},
 {id:'shadows-lighting',section:'Shadows & lighting',
  sourceKind:'LOCAL_RENDER',state:'WIRED_LOCAL',
  provider:'CesiumJS globe lighting on photoreal tier',
  truth:'SIMULATED_AMBIENT',
  howReal:'Sun-angle lighting/shadow over real tiles is what sells realism; computed locally from real time/place, adds no fake geography.',
  minAltM:0,maxAltM:2000000,densityCap:cap(1,1,1,1),
  fallback:'Flat lighting (graphics AUTO step-down)',attribution:'CesiumJS (Apache-2.0)'}];
export function tileSection(id:string):TileSection|undefined{
 return TILE_SECTIONS.find(s=>s.id===id);}
export interface SectionPlanInput{altitudeM:number;tier:GraphicsTier;
 mode:'MAP'|'DRONE'|'FREE_ROAM';googleLoaded:boolean;online:boolean}
export interface PlannedSection{id:string;section:string;density:number;
 truth:SectionTruth;state:SectionState}
export interface SectionPlan{active:PlannedSection[];skipped:string[];
 honestLabel:string;simulatedNamed:true}
/* Planner: a section turns on only inside its visible altitude
 * band, under the device density cap, and (for baked sections) only
 * when the photoreal mesh actually loaded. MAP mode never spawns
 * ground-life sections; DRONE/FREE_ROAM may. Simulated sections are
 * always named in the label — ambient life is never sold as real. */
export function planTileSections(i:SectionPlanInput):SectionPlan{
 const active:PlannedSection[]=[],skipped:string[]=[];
 for(const s of TILE_SECTIONS){
  const inBand=i.altitudeM>=s.minAltM&&i.altitudeM<=s.maxAltM;
  const density=s.densityCap[i.tier];
  const bakedOk=s.state!=='BAKED_WHEN_GOOGLE_LOADED'||i.googleLoaded;
  const groundLife=s.maxAltM<=2000;
  const modeOk=i.mode!=='MAP'||!groundLife;
  if(inBand&&density>0&&bakedOk&&modeOk)
   active.push({id:s.id,section:s.section,density,truth:s.truth,state:s.state});
  else skipped.push(s.id);}
 const sim=active.filter(a=>a.truth==='SIMULATED_AMBIENT')
  .map(a=>a.section).join(', ');
 return{active,skipped,simulatedNamed:true,
  honestLabel:`Tile sections at ${Math.round(i.altitudeM)}m (${i.mode}, ${i.tier}): `
   +`${active.length} on. Simulated ambient (not real live): ${sim||'none'}. `
   +`Dated mesh/imagery is never live.`};}
/* Deterministic seeded scatter inside one tile section: same tile
 * key + section always grows the same grass/bugs, so panning back
 * does not reshuffle the world. Points are unit-square [0,1). */
export function scatterForTile(sectionId:string,tileKey:string,count:number)
 :{x:number;y:number;rot:number;scale:number}[]{
 let h=2166136261;const seed=`${sectionId}:${tileKey}`;
 for(let k=0;k<seed.length;k++){h^=seed.charCodeAt(k);h=Math.imul(h,16777619);}
 const rnd=()=>{h=Math.imul(h^h>>>15,2246822519);h^=h>>>13;
  return(h>>>0)/4294967296;};
 const n=Math.max(0,Math.min(count,20000)),out=[];
 for(let k=0;k<n;k++)out.push({x:rnd(),y:rnd(),rot:rnd()*6.283,
  scale:0.7+rnd()*0.6});
 return out;}
export function tileSectionViolations():string[]{
 const v:string[]=[];
 for(const s of TILE_SECTIONS){
  if(s.minAltM<0||s.maxAltM<=s.minAltM)v.push(`${s.id}: bad altitude band`);
  const c=s.densityCap;
  if(!(c.LOW<=c.MEDIUM&&c.MEDIUM<=c.HIGH&&c.HIGH<=c.ULTRA))
   v.push(`${s.id}: density caps not monotonic`);
  if(!s.fallback||!s.attribution||!s.howReal)v.push(`${s.id}: missing truth fields`);
  if(s.truth==='REAL_LIVE_CANDIDATE'&&s.state!=='CANDIDATE_NOT_CONNECTED')
   v.push(`${s.id}: live claimed without candidate gate`);
  if(['bugs-insects','animals','birds','people'].includes(s.id)
   &&s.truth!=='SIMULATED_AMBIENT')
   v.push(`${s.id}: living section not labelled simulated`);}
 return v;}
