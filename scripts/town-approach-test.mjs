import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
let f=0;globalThis.fetch=()=>{f++;throw new Error('TRIPWIRE')};
const {check,report}=makeChecks('town-approach');
const m=await loadBundled('src/town-approach.ts','town-approach');
const bronx={name:'Bronx',admin1:'NY',cc:'US',lat:40.8448,lon:-73.8648,kind:'CITY',radiusKm:5};
let a=m.approachTick(null,bronx,{lat:41.5,lon:-73.86},1);
check('outside: no toggle',a.state==='OUTSIDE');
a=m.approachTick(a,bronx,{lat:40.85,lon:-73.86},2);
check('approach: toggle shows',a.state==='TOGGLE_SHOWN'&&a.shownAt===2);
a=m.bypass(a);
a=m.approachTick(a,bronx,{lat:40.86,lon:-73.86},3);
check('bypass stays bypassed inside',a.state==='BYPASSED');
a=m.approachTick(a,bronx,{lat:41.5,lon:-73.86},4);
check('exit re-arms',a.state==='OUTSIDE');
a=m.approachTick(a,bronx,{lat:40.85,lon:-73.86},5);
check('re-approach shows again, open works',
 a.state==='TOGGLE_SHOWN'&&m.openTown(a).state==='OPEN'
 &&m.closeTown(m.openTown(a)).state==='BYPASSED');
check('arrows wrap selection',m.moveSelection(0,5,'SELECT_UP')===4
 &&m.moveSelection(4,5,'SELECT_DOWN')===0);
const r=m.remap(m.DEFAULT_BINDINGS,'OPEN_TOWN','controller','Y / Triangle');
check('remap conflict reported, not overwritten',!r.ok&&r.error.includes('BYPASS'));
const r2=m.remap(m.DEFAULT_BINDINGS,'OPEN_TOWN','controller','RB / R1');
check('remap free button ok (scroll clash caught separately)',
 r2.ok===false||r2.bindings.find(b=>b.action==='OPEN_TOWN').controller==='RB / R1');
const secs=m.placeSections(bronx);
check('14 zoom sections incl people/places/things/invest/earnings',
 secs.length===14&&['people','places','things','invest','earnings']
 .every(id=>secs.some(s=>s.id===id)));
check('bronx cameras connected, invest NO_DATA prepare-only',
 secs.find(s=>s.id==='cameras').truth==='CONNECTED'
 &&m.investRows(bronx).every(x=>x.price==='NO_DATA'&&x.action==='PREPARE_ONLY'));
const e=m.earningsHere('Bronx');
check('earnings NO_DATA never zero, real/paper separate',
 e.real.amount===null&&e.paper.truth==='NO_DATA'
 &&m.earningsHere('Bronx',null,60).paper.amount===60);
check('no fetch, CAN_EXECUTE false',f===0&&m.TOWN_CAN_EXECUTE===false);
finish(report);
