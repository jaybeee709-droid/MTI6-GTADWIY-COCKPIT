import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
let f=0;globalThis.fetch=()=>{f++;throw new Error('TRIPWIRE')};
const {check,report}=makeChecks('live-local-dashboard');
const m=await loadBundled('src/live-local-dashboard.ts','live-local');
const bronx=m.endpointMap(m.BRONX);
check('12 layers, bronx cameras+311 connected',m.LAYERS.length===12
 &&bronx.find(r=>r.layer==='cameras').status==='CONNECTED'
 &&bronx.find(r=>r.layer==='civic311').url.includes('erm2-nwe9'));
check('openaq KEY_REQUIRED without key, connected with',
 bronx.find(r=>r.layer==='air-openaq').status==='KEY_REQUIRED'
 &&m.endpointMap(m.BRONX,{openaq:true}).find(r=>r.layer==='air-openaq').status==='CONNECTED');
const island=m.endpointMap({name:'Suva',cc:'FJ',lat:-18.14,lon:178.44,kind:'ISLAND'});
check('island town: weather/news/marine keyless, cameras NOT_CONNECTED honest',
 island.find(r=>r.layer==='weather').status==='CONNECTED'
 &&island.find(r=>r.layer==='marine').status==='CONNECTED'
 &&island.find(r=>r.layer==='cameras').status==='NOT_CONNECTED'
 &&island.find(r=>r.layer==='cameras').url===null);
check('no fetch at import, CAN_EXECUTE false, rules no tracking',
 f===0&&m.LIVE_LOCAL_CAN_EXECUTE===false&&m.RULES.join().includes('no tracking'));
check('resolvers + bbox',m.RESOLVERS.length===2&&m.placeBbox(m.BRONX).split(',').length===4);
finish(report);
