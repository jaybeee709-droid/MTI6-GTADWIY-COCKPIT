import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';
let pass=0,fail=0; const check=(n,ok)=>{console.log(`${ok?'PASS':'FAIL'} ${n}`);ok?pass++:fail++;};
const m=await import(`data:text/javascript,${encodeURIComponent(transformSync(readFileSync(new URL('../src/wireless-encyclopedia.ts',import.meta.url),'utf8'),{loader:'ts',format:'esm'}).code)}`);
check('180 entries 18 categories 10 labels', m.validateWireless().length===0);
check('selector category', m.selectWireless('Wi-Fi').length===10);
check('selector label', m.selectWireless('All','security').length===18);
check('selector both', m.selectWireless('Bluetooth','setup').length===1);
console.log(`wireless-encyclopedia ${pass}/${pass+fail}`); process.exit(fail?1:0);
