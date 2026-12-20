/* Lane 6: tiers 15-28 keyless census — derived counts, disjoint ids,
 * provider overlaps named, nothing connected. */
import { buildSync } from 'esbuild';
let pass=0,fail=0; const check=(n,ok,d='')=>{console.log(`${ok?'PASS':'FAIL'} ${n}${ok||!d?'':` — ${d}`}`);ok?pass++:fail++;};
const out=buildSync({entryPoints:[new URL('../src/api-tiers-15-28-census.ts',import.meta.url).pathname],bundle:true,format:'esm',write:false}).outputFiles[0].text;
const m=await import(`data:text/javascript,${encodeURIComponent(out)}`);
const c=m.apiTiers1528Census();
check('14 tiers (15-28) x 6 = 84 candidates',c.tiers===14&&c.total===84&&c.perTier.every(n=>n===6),JSON.stringify(c.perTier));
check('all 84 keyless NONE_REQUIRED',c.keyless===84);
check('all 84 NOT_CONNECTED (violations empty)',c.notConnected===84&&c.violations.length===0,c.violations.join(','));
check('health: 78 UNMEASURED + 6 tier15 field-missing (missing != measured)',
  c.healthUnmeasured===78&&c.healthFieldMissing.length===6&&c.healthFieldMissing.every(x=>x.startsWith('tier15:')),
  JSON.stringify(c.healthFieldMissing));
check('limits: UNKNOWN + documented = 84, both named',c.limitsUnknown+c.limitsDocumented===84&&c.limitsDocumented>0,
  `${c.limitsUnknown}+${c.limitsDocumented}`);
check('ids disjoint across tiers',c.uniqueIds===84&&c.dupIds.length===0,c.dupIds.join(','));
check('provider overlap named: dog.ceo tier24+tier25 only',
  c.providerOverlaps.length===1&&c.providerOverlaps[0].host==='dog.ceo'
  &&c.providerOverlaps[0].entries.length===2,JSON.stringify(c.providerOverlaps));
check('CAN_EXECUTE false, execution DISABLED',c.canExecute===false&&c.execution==='DISABLED'&&m.CAN_EXECUTE===false);
console.log(`\n${pass}/${pass+fail} api-tiers-15-28-census checks passed`); process.exit(fail?1:0);
