/* CesiumJS free route + Yahawah World. One shared SCENE3D engine
 * (no 2D flat map), 3D/HD/Ultra HD tiers, NASA GIBS catalog,
 * quota governor, entry grid, cameras, glTF slots.
 * ONE Cesium ion Community account only — duplicate accounts to
 * evade quota are prohibited (Cesium account responsibilities +
 * Google terms); fallback, never rotation. Google Photorealistic
 * tiles: opt-in tap only, never auto-load, never cached offline.
 * Library not bundled (bundle ceiling); seam in infra-candidates.
 * Imagery dated, never live. CAN_EXECUTE=false, NO_DATA≠$0. */
export const CESIUM_YAHAWAH_CAN_EXECUTE=false as const;
export const ACCOUNT_POLICY={accountsAllowed:1,duplicateAccountsForQuota:false,
 strategy:'single-account-quota-governor-plus-fallback',
 note:''} as const;
export type Badge='CONNECTED'|'QUOTA-LIMITED'|'OFFLINE'|'NO_DATA';
/* Surfaces sharing the one engine; earnings:* isolated from crypto. */
export const ENGINE_SURFACES=['WORLD_GLOBE','ULTRA_HD_MAP','EARNINGS','CRYPTO','FREE_ROAM','STORY_TIME'] as const;
export const ENGINE={scene:'SCENE3D',flat2d:false,shared:true,bg:'#050505',blue:'#00B7FF',
 earningsNamespace:'earnings:*',cryptoNamespace:'crypto:*'} as const;
export const canAccessNamespace=(actor:string,ns:string)=>actor==='OWNER'||actor==='STAR'
 ||(actor==='EARNINGS'&&ns.startsWith('earnings:'))||(actor==='CRYPTO'&&ns.startsWith('crypto:'));
/* 3D/HD/Ultra HD on every map. Ultra HD opt-in protects quota. */
export interface Tier{id:string;label:string;sse:number;dynamic:boolean;google:boolean;hideGlobe:boolean;note:string}
export const QUALITY_TIERS:Tier[]=[
 {id:'3D',label:'🌐 3D',sse:16,dynamic:false,google:false,hideGlobe:false,note:''},
 {id:'HD',label:'🛰️ HD',sse:8,dynamic:false,google:false,hideGlobe:false,note:''},
 {id:'ULTRA_HD',label:'🔥 ULTRA HD',sse:3,dynamic:true,google:true,hideGlobe:true,note:''}];
export const tierById=(id:string)=>QUALITY_TIERS.find(t=>t.id===id)??QUALITY_TIERS[0];
/* Quota governor: local estimate, never provider truth. */
export const QUOTA={googleRootMonth:1000,streamGbMonth:15,imagerySessionsMonth:1000,storageGb:10,dailySoftCap:20,warn:.7,critical:.9} as const;
export interface QuotaState{month:string;roots:number;streamGb:number;locked:boolean}
export const QUOTA_KEY='mti6_cesium_quota_v1';
const monthNow=()=>new Date().toISOString().slice(0,7);
export const defaultQuota=():QuotaState=>({month:monthNow(),roots:0,streamGb:0,locked:false});
export function loadQuota():QuotaState{try{const q=JSON.parse(localStorage.getItem(QUOTA_KEY)??'null');
 if(!q||q.month!==monthNow())return defaultQuota();
 return{month:q.month,roots:Math.max(0,+q.roots||0),streamGb:Math.max(0,+q.streamGb||0),locked:!!q.locked};
 }catch{return defaultQuota();}}
export const saveQuota=(q:QuotaState)=>{try{localStorage.setItem(QUOTA_KEY,JSON.stringify(q));}catch{/*noop*/}return q;};
export const quotaRatio=(q:QuotaState)=>Math.max(q.roots/QUOTA.googleRootMonth,q.streamGb/QUOTA.streamGbMonth);
export function googleBadge(q:QuotaState,online=true,token=false):Badge{
 if(!online)return'OFFLINE';if(q.locked||quotaRatio(q)>=1)return'QUOTA-LIMITED';
 if(!token)return'NO_DATA';return'CONNECTED';}
export const canStartGoogle=(q:QuotaState,explicitTap:boolean,online=true,token=false)=>
 explicitTap&&googleBadge(q,online,token)==='CONNECTED';
export const recordRootStart=(q:QuotaState)=>saveQuota({...q,roots:q.roots+1});
export const effectiveTier=(id:string,q:QuotaState)=>id==='ULTRA_HD'&&quotaRatio(q)>=QUOTA.warn?'HD':id;
/* Quality modes, every map (Drone/Free Roam/game/dashboards):
 * AUTO SMART picks by height+quota; CLEAR fast free; HD free
 * detail; ULTRA HD photorealistic (token, tap); CINEMATIC 8K
 * sharpest render near you only — phone-capped scale, source
 * detail is the limit (never fake 8K everywhere). Steps down
 * free, never charges. Choice remembered on this device. */
export interface QMode{id:string;label:string;sse:number;scale:number;google:boolean;note:string}
export const QUALITY_MODES:QMode[]=[
 {id:'AUTO',label:'🧠 AUTO SMART',sse:8,scale:.75,google:false,note:'picks for your phone + height'},
 {id:'CLEAR',label:'✨ CLEAR',sse:16,scale:.5,google:false,note:'fast + free, whole Earth'},
 {id:'HD',label:'🛰️ HD',sse:8,scale:.75,google:false,note:'free detail, streets + labels'},
 {id:'ULTRA_HD',label:'🔥 ULTRA HD',sse:3,scale:1,google:true,note:'photorealistic places, token tap'},
 {id:'CINEMATIC_8K',label:'🎬 CINEMATIC 8K',sse:1.5,scale:1,google:true,note:'sharpest near you, phone-safe cap'}];
export const QKEY='mti6_quality_mode_v1';
export const loadQMode=()=>{try{const v=localStorage.getItem(QKEY)??'AUTO';
 return QUALITY_MODES.some(m=>m.id===v)?v:'AUTO';}catch{return'AUTO';}};
export const saveQMode=(id:string)=>{try{localStorage.setItem(QKEY,id);
 window.dispatchEvent(new Event('mti6-quality'));}catch{/*noop*/}return id;};
export const qMode=(id:string)=>QUALITY_MODES.find(m=>m.id===id)??QUALITY_MODES[0];
/* Resolve picked mode -> what actually renders now. */
export function resolveQMode(id:string,altKm:number,q:QuotaState,token:boolean):QMode{
 let want=id;
 if(id==='AUTO')want=altKm>50?'CLEAR':altKm>3?'HD':token?'ULTRA_HD':'HD';
 if(want==='CINEMATIC_8K'&&altKm>5)want=token?'ULTRA_HD':'HD'; /* bubble */
 if(qMode(want).google&&(!token||quotaRatio(q)>=QUOTA.warn))want='HD';
 return qMode(want);}
/* NASA GIBS catalog (keyless WMTS). HLS/SAR = slot only, no invented ID. */
const G='id|label|category|layer|dateMode|truth';
const GROWS=[G,
'viirs-true|VIIRS True Color|~VCorrectedReflectance_TrueColor|daily|KEYLESS',
'modis-true|MODIS Terra True Color|~MCorrectedReflectance_TrueColor|daily|KEYLESS',
'precip|Precipitation|IMERG_Precipitation_Rate|near-real-time|KEYLESS',
'cloud-top|Cloud top temp|~MCloud_Top_Temp_Day|daily|KEYLESS',
'aerosol|Aerosol depth|~CValue_Added_AOD|daily|KEYLESS',
'fires-viirs|VIIRS fires|~VThermal_Anomalies_375m_All|daily|VERIFY_ID',
'fires-modis|MODIS fires|~MThermal_Anomalies_All|daily|VERIFY_ID',
'black-marble|Black Marble night|VIIRS_Black_Marble|static|KEYLESS',
'sst|Sea surface temp|GHRSST_L4_MUR_Sea_Surface_Temperature|daily|KEYLESS',
'ice|AMSR2 Sea Ice|AMSRU2_Sea_Ice_Concentration_12km|daily|KEYLESS',
'ndvi|NDVI vegetation|~MNDVI_8Day|8-day|KEYLESS',
'lst|Land surface temp|~MLand_Surface_Temp_Day|daily|KEYLESS',
'blue-marble|Blue Marble|BlueMarble_ShadedRelief_Bathymetry|static|KEYLESS',
'hls|HLS slot||slot|SLOT_ONLY',
'sar|SAR Sentinel-1/OPERA||slot|SLOT_ONLY',
'firms|FIRMS fires||near-real-time|KEY_SLOT'];
export interface GibsLayer{id:string;label:string;layer:string;dateMode:string;truth:string}
export const GIBS_CATALOG:GibsLayer[]=GROWS.slice(1).map(r=>{const[id,label,layer,dateMode,truth]=r.split('|');
 return{id,label,layer:layer.replace('~V','VIIRS_NOAA20_').replace('~M','MODIS_Terra_').replace('~C','MODIS_Combined_'),dateMode,truth};});
export const gibsTileUrl=(l:GibsLayer,date:string,z:number,y:number,x:number)=>
 l.layer?`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${l.layer}/default/${date}/GoogleMapsCompatible_Level9/${z}/${y}/${x}.jpg`:null;
/* Yahawah World entry: borderless grid, zero quota on view. */
const EROWS=[
'hero-nyc|🗽 NYC · Brooklyn Bridge POV|hero|NO_DATA owner video slot|google-root-on-tap',
'earth|🌎 Satellite Earth|satellite|GIBS dated|none',
'fires|🔥 Fires + Weather|satellite|thermal/precip|none',
'night|🌃 Night Lights|satellite|Black Marble|none',
'city|🏙️ Photorealistic City|city|Google opt-in|google-root-on-tap',
'roam|🎮 Free Roam|game|Become STAR|none',
'story|📖 Story Time|game|missions|none',
'models|🧊 Model Lab|model|glTF slots|none'];
export interface EntrySlot{id:string;title:string;kind:string;note:string;quotaOnTap:string;quotaOnView:0}
export const ENTRY_SLOTS:EntrySlot[]=EROWS.map(r=>{const[id,title,kind,note,quotaOnTap]=r.split('|');
 return{id,title,kind,note,quotaOnTap,quotaOnView:0 as const};});
export const ENTRY_RULES=['Borderless gap:0 · 10s muted loops, poster first','Entry quota 0; viewer on tap only','Hero media owner slot, never scraped'] as const;
const CROWS=['first|👋 First-Person (hands)|eye-level hands rig|move+look','third|🧍 Third-Person (full)|full character|move+orbit','drone|🚁 Drone|gimbal flyTo|fly+orbit','take|🤖 Bot Take Control|camera swap to bot|command','spectate|👁️ Bot Spectate|follow bot|orbit','pip|📺 Bot Command PiP|floating status/commands|command'];
export const CAMERA_MODES=CROWS.map(r=>{const[id,label,note,controls]=r.split('|');return{id,label,note,controls};});
export const BOT_TEAM_RULES=['One viewer, one Google root — PiP reuses it','Take Control: permission+audit; Spectate read-only'] as const;
/* glTF / 3D Tiles 1.1 / 3DGS slots for crisp street level. */
const MROWS=[
'bridge|🌉 Bridge|glb|25|OPEN_LICENSE','station|⛽ Gas station|glb|25|OPEN_LICENSE',
'sidewalk|🚶 Sidewalk/street props|glb|25|OPEN_LICENSE','vehicle|🚗 Vehicle|glb|25|OPEN_LICENSE',
'avatar|🧍 Avatar/bot|glb|25|OPEN_LICENSE','landmark|🏛️ Showcase landmark|3dgs-3d-tiles|100|UNKNOWN'];
export const MODEL_SLOTS=MROWS.map(r=>{const[id,label,format,maxMbPhone,license]=r.split('|');
 return{id,label,format,maxMbPhone:+maxMbPhone,license,status:'NO_DATA' as Badge,
  note:'Empty owner/CC0 slot'};});
export const validateModelSlot=(mb:number,license:string,phone=true)=>
 license==='UNKNOWN'||license==='BLOCKED'?'BLOCKED_LICENSE':mb>(phone?25:100)?'TOO_BIG':'OK';
export const CESIUM_RULES=['','Ultra never auto-loads; Google never cached','','Google active ⇒ globe hidden','Quota LOCAL_ESTIMATE','','People/vehicles = entity layer','Attribution visible'] as const;
export function cesiumViolations():string[]{const v:string[]=[];
 if(ENGINE.flat2d)v.push('flat2d');if(ACCOUNT_POLICY.duplicateAccountsForQuota)v.push('dup-accounts');
 if(tierById('3D').google)v.push('default-google');if(!tierById('ULTRA_HD').hideGlobe)v.push('hide-globe');
 if(ENTRY_SLOTS.some(s=>s.quotaOnView!==0))v.push('entry-quota');
 if(GIBS_CATALOG.some(l=>l.truth==='SLOT_ONLY'&&l.layer))v.push('invented-gibs-id');
 return v;}
/* Free provider layers improving Cesium, fallback-ordered.
 * access: KEYLESS / ION1 (one account) / SLOT (verify/license).
 * Every chain ends NO_DATA; never duplicate-account rotation. */
const PROWS=[
'esri|Esri Imagery|imagery|KEYLESS|osm>NO_DATA',
'osm|OSM raster/roads|imagery|KEYLESS|natural-earth>NO_DATA',
'openfreemap|OpenFreeMap|imagery|KEYLESS|osm>NO_DATA',
'protomaps|Protomaps|imagery|SLOT|osm>NO_DATA',
'eox|EOX Sentinel-2|imagery|KEYLESS|gibs>NO_DATA',
'gibs|NASA GIBS WMTS|satellite|KEYLESS|blue-marble>NO_DATA',
'usgs|USGS|imagery|SLOT|esri>NO_DATA',
'copernicus|Copernicus|satellite|SLOT|gibs>NO_DATA',
'ion-terrain|Cesium Terrain|terrain|ION1|aws-terrain>ellipsoid>NO_DATA',
'aws-terrain|AWS Terrain Tiles|terrain|KEYLESS|ellipsoid>NO_DATA',
'ellipsoid|Ellipsoid|terrain|LOCAL|NO_DATA',
'ion-bathy|Cesium Bathymetry|water|ION1|gebco>NO_DATA',
'gebco|GEBCO bathymetry|water|SLOT|NO_DATA',
'ion-osm-bldg|OSM Buildings|buildings|ION1|overture>NO_DATA',
'overture|Overture|buildings|KEYLESS|osm>NO_DATA',
'ms-footprints|MS footprints|buildings|SLOT|overture>NO_DATA',
'natural-earth|Natural Earth|labels|KEYLESS|NO_DATA',
'google-3d|Google 3D Tiles|3d|ION1|ion-osm-bldg>NO_DATA',
'sentinel-ion|Sentinel-2|imagery|ION1|eox>gibs>NO_DATA',
'cc0-gltf|CC0 glTF|models|KEYLESS|NO_DATA',
'reearth|ReEarth|terrain|SLOT|aws-terrain>NO_DATA',
'nowcoast|nowCOAST|weather|KEYLESS|gibs>NO_DATA',
'quakes|Quakes|hazards|KEYLESS|NO_DATA',
'panoramax|Panoramax|street|KEYLESS|NO_DATA',
'photon|Photon|search|KEYLESS|NO_DATA',
'valhalla|Valhalla|routing|SLOT|NO_DATA'];
export interface ProviderLayer{id:string;label:string;kind:string;access:string;fallback:string}
export const FREE_PROVIDER_LAYERS:ProviderLayer[]=PROWS.map(r=>{const[id,label,kind,access,fallback]=r.split('|');return{id,label,kind,access,fallback};});
export const providerFallback=(id:string)=>FREE_PROVIDER_LAYERS.find(l=>l.id===id)?.fallback??'NO_DATA';
/* Proximity bubble: Ultra HD only near character (quota saver);
 * outside bubble HD, far 3D. Google tiles never whole-globe. */
export const BUBBLE={ultraM:250,hdM:3000,quotaSaver:true};
export const tierAtDistance=(m:number):Tier['id']=>m<=BUBBLE.ultraM?'ULTRA_HD':m<=BUBBLE.hdM?'HD':'3D';
/* Owner-only custom settings: everything customizable, consent-gated.
 * Voice record/mimic, video/song/movie/pic search: owner consent
 * only, own media/licensed sources, never impersonate others. */
const SROWS='sound|voice|voice-record|voice-mimic|appearance|video|song|movie|pic-search|bots|become-objects|controls|camera|quality|colors|names|weapons|robes|crowns|world|weather|time'.split('|');
export const CUSTOM_SETTINGS=SROWS.map(id=>({id,ownerOnly:true,consent:id.includes('voice')||id==='video'||id==='song'||id==='movie'||id==='pic-search'}));
export const canCustomize=(id:string,owner:boolean,consent:boolean)=>{const c=CUSTOM_SETTINGS.find(x=>x.id===id);return !!c&&owner&&(!c.consent||consent);};
