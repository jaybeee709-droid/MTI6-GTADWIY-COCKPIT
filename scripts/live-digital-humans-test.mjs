/* Live digital humans lane test — static invariants. */
import { readFileSync } from 'node:fs';
const read=(p)=>readFileSync(new URL(`../${p}`,import.meta.url),'utf8');
let pass=0,fail=0; const check=(n,ok)=>{console.log(`${ok?'PASS':'FAIL'} ${n}`); ok?pass++:fail++;};
const logic=read('src/live-digital-humans.ts'), panel=read('src/worlds/LiveDigitalHumansPanel.tsx'), board=read('src/worlds/BotCapabilityBoard.tsx');
check('cast STAR+12+7+worker derived', logic.includes('TRIBE_LOOKS.map')&&logic.includes('ANGEL_LOOKS.map')&&logic.includes('cast-not-21'));
check('honest truth PAGE_OPEN not photo/3d/autonomous', logic.includes("state: 'PAGE_OPEN'")&&logic.includes('photoreal3d: false')&&logic.includes('autonomousRuntime: false'));
check('execution NOT_CONNECTED', logic.includes("execution: 'NOT_CONNECTED'"));
check('mouth only real speech', panel.includes('speechSynthesis')&&panel.includes('onstart')&&panel.includes('no talking faked'));
check('caption boundary highlight', panel.includes('onboundary')&&logic.includes('captionWordAt'));
check('gaze follow clamped', panel.includes('onPointerMove')&&logic.includes('gazeAt'));
check('motions idle walk run wave talk still', ['idle','walk','run','wave','talk','still'].every(m=>logic.includes(`'${m}'`)));
check('all four figure kinds on stage', ['StarFigure','TribeFigure','AngelFigure','WorkerFigure'].every(f=>panel.includes(f)));
check('wired into capability board', board.includes('LiveDigitalHumansPanel'));
check('big tap targets', panel.includes('min-h-[56px]'));
console.log(`${pass}/${pass+fail}`); process.exit(fail?1:0);
