// Wave31 wallet honesty: pair-state contradiction, source credential/query hygiene, census agreement, NOT_SUMMED, EXECUTE disabled.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const W = await loadBundled('src/wallet-crosscheck-w31.ts','w31-wallet');
const {check,report}=makeChecks('wave31-wallet-honesty');
const now=1_700_000_000_000;
const eth=(over)=>({state:'MEASURED',network:'Ethereum',symbol:'ETH',amount:'1.5',rawUnits:'1500000000000000000',height:100,fetchedAt:now-1000,freshness:'FRESH',source:'https://ethereum-rpc.publicnode.com',note:'measured',...over});
const nc={state:'NOT_CONNECTED',network:'Base',symbol:'ETH',amount:null,rawUnits:null,height:null,fetchedAt:null,freshness:'UNKNOWN',source:'none',note:'no address'};
const clean=W.auditWalletW31([eth({}),nc],now); console.log('clean:',JSON.stringify(clean));
check('clean set honest, census agrees',clean.violations.length===0&&clean.censusAgreement&&clean.honest===2);
check('total NOT_SUMMED, EXECUTE disabled, no address',clean.total===null&&clean.totalState==='NOT_SUMMED'&&clean.canExecute===false&&clean.executeState==='DISABLED'&&clean.addressInvented===false);
check('measured zero clean distinct from NO_DATA',W.walletW31Violations([eth({amount:'0',rawUnits:'0'})],now).length===0);
check('pair MEASURED+NOT_CONNECTED contradiction named',W.auditWalletW31([eth({}),{...nc,network:'Ethereum'}],now).violations.some(v=>v.startsWith('pair-state-contradiction')));
check('source credentials named',W.auditWalletW31([eth({source:'https://user:pass@ethereum-rpc.publicnode.com'})],now).violations.some(v=>v.startsWith('measured-source-not-https')));
check('source query/fragment named',W.auditWalletW31([eth({source:'https://ethereum-rpc.publicnode.com/?key=x'})],now).violations.length>0&&W.auditWalletW31([eth({source:'https://ethereum-rpc.publicnode.com/#x'})],now).violations.length>0);
check('empty set UNMEASURED line never $0 claim',(()=>{const a=W.auditWalletW31([],now);return a.checked===0&&a.line.includes('UNMEASURED');})());
check('violations empty on clean',W.walletW31Violations([eth({}),nc],now).length===0);
finish(report());
