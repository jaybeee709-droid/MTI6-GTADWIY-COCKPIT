/* World Zoom: public-only layers, honest NO_DATA, no tracking. */
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';
let pass=0,fail=0;
const check=(n,ok,d='')=>{console.log(`${ok?'PASS':'FAIL'} ${n}${ok||!d?'':` — ${d}`}`);ok?pass++:fail++;};
const read=p=>readFileSync(new URL(`../${p}`,import.meta.url),'utf8');
const js=transformSync(read('src/world-zoom.ts'),{loader:'ts',format:'esm'}).code;
const m=await import(`data:text/javascript,${encodeURIComponent(js)}`);
check('10 layers, 18 kinds incl boat/swamp/stream/invest',
 m.WORLD_ZOOM_LAYERS.length===10&&m.WORLD_ZOOM_KINDS.length===18&&
 ['BOAT','SWAMP','STREAM','MOUNTAIN','FOREST','INVEST_SIGNAL'].every(k=>m.WORLD_ZOOM_KINDS.includes(k)));
check('every kind covered by a layer',
 m.WORLD_ZOOM_KINDS.every(k=>m.zoomLayersFor({kind:k}).length>0));
check('no LIVE from registry, tracking/face DISABLED, CAN_EXECUTE false',
 m.worldZoomCoverage().liveFromRegistryAlone===0&&m.worldZoomCoverage().peopleTracking==='DISABLED'&&
 m.worldZoomCoverage().faceId==='DISABLED'&&m.worldZoomCoverage().canExecute===false&&
 m.WORLD_ZOOM_LAYERS.every(x=>x.truth!=='LIVE'));
check('unknown place = NO_DATA honest',m.zoomVerdict('zzzz-nowhere').truth==='NO_DATA');
check('boat layer regional honest, never 0 boats',
 m.zoomLayersFor({kind:'BOAT'}).some(x=>x.coverage.includes('never 0 boats')));
check('invest signals prepare-only never guaranteed',
 m.WORLD_ZOOM_LAYERS.find(x=>x.id==='invest-signals').investNote.includes('CAN_EXECUTE=false'));
check('police tip link-out only, no person tracking',
 m.POLICE_TIP_LINK.url.startsWith('https://')&&m.POLICE_TIP_LINK.note.includes('does not identify'));
check('rules ban GPS/wifi/face/suspect tracking',
 ['NO GPS/WIFI PEOPLE TRACKING','NO FACE ID','NO SUSPECT TRACKING'].every(r=>m.WORLD_ZOOM_RULES.includes(r)));
const ui=read('src/worlds/WorldZoomPanel.tsx');
check('UI: 56px, read-to-me, aria-pressed, police link, NO_DATA',
 ui.includes('minHeight:56')&&ui.includes('READ TO ME')&&ui.includes('aria-pressed')&&
 ui.includes('POLICE_TIP_LINK')&&ui.includes('NO_DATA'));
check('UI+core: no fetch/geolocation/face code',
 !/fetch\(|geolocation|getUserMedia|faceRecognition/i.test(ui+read('src/world-zoom.ts')));
check('wired under World Feeds in Free Roam',
 read('src/worlds/NycFreeRoamPanel.tsx').includes('<WorldZoomPanel />'));
check('description only when clicked, NO_DATA without frame',
 m.describeOnClick('PERSON',false)===null&&m.describeOnClick('PERSON',true).truth==='NO_DATA'&&
 m.describeOnClick('CAR',true).note.includes('no description is invented'));
check('person=clothing colors only, car=color+type, junk filtered',
 m.describeOnClick('PERSON',true,{clothingColors:['Red','blue jacket','x;drop']}).clothingColors.join()=== 'red,blue jacket'&&
 m.describeOnClick('CAR',true,{colors:['silver'],itemType:'sedan'}).itemType==='sedan'&&
 m.CLICK_TARGETS.length===3);
check('UI click-description box present',
 ui.includes('CLICK A PERSON, CAR OR THING')&&ui.includes('describeOnClick'));
check('click gate all kinds null until clicked', ['PERSON','CAR','THING'].every(k=>m.describeOnClick(k,false,{clothingColors:['red'],colors:['white'],itemType:'sedan'})===null));
check('field isolation person clothing car thing color type', (()=>{const p=m.describeOnClick('PERSON',true,{clothingColors:['red jacket'],colors:['white'],itemType:'sedan'});const c=m.describeOnClick('CAR',true,{clothingColors:['red'],colors:['silver'],itemType:'sedan'});return p.colors===null&&p.itemType===null&&c.clothingColors===null;})());
check('no ID plate leak exact keys', (()=>{const a=m.describeOnClick('CAR',true,{colors:['white'],itemType:'plate abc123',plate:'ABC123'});return a.itemType===null&&!JSON.stringify(a).includes('ABC123');})());
check('UI toggle off click only', ui.includes('setClicked(clicked===t.kind?null:t.kind)')&&ui.includes('useState<ClickTargetKind|null>(null)'));
console.log(`\nworld-zoom: ${pass} pass, ${fail} fail`);
process.exit(fail?1:0);
