// Wave31 MoneyRadar/Opportunities: PREPARED cap matrix, deep stored-figure quarantine, figure-in-text, limit/lane partition. Observation only.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/moneyradar-crosscheck-w31.ts','w31-mr');
const S = await loadBundled('src/opportunity-scanner.ts','w31-scanner');
const {check,report}=makeChecks('wave31-moneyradar-prepared-cap');
const m=M.stageCapMatrix(); console.log('matrix:',JSON.stringify(m));
check('pipeline ends PREPARED, no EXECUTED',m.cap==='PREPARED'&&m.pipeline.at(-1)==='PREPARED'&&!m.pipeline.includes('EXECUTED'));
check('past-cap all cap AT PREPARED flagged',m.pastCap.every(r=>r.stage==='PREPARED'&&r.cappedFrom));
check('unrecognized read DISCOVERED never promoted',m.unrecognized.every(r=>r.stage==='DISCOVERED'));
check('in-pipeline stages clean',m.inPipelineClean===true);
check('execution DISABLED',m.execution==='DISABLED');
const now=Date.now();
localStorage.setItem('mti6_money_radar_signals_v1',JSON.stringify([
 {id:'ok',signalType:'PRICE_SURGE',source:'x',entity:'BTC',asset:'BTC',protocol:null,network:null,poolKey:null,radarType:'Market',boardState:'HOT',observedAt:now-1000,evidence:['e'],evidenceCount:1,sourceCount:1,supportStatus:'OBSERVED',freshness:'CURRENT'},
 {id:'deep',signalType:'PRICE_SURGE',source:'x',entity:'ETH',asset:'ETH',protocol:null,network:null,poolKey:null,radarType:'Market',boardState:'HOT',observedAt:now-1000,evidence:['e'],evidenceCount:1,sourceCount:1,supportStatus:'OBSERVED',freshness:'CURRENT',meta:{nested:{apy:42}}},
 {id:'text',signalType:'PRICE_SURGE',source:'x',entity:'SOL',asset:'SOL',protocol:null,network:null,poolKey:null,radarType:'Market',boardState:'HOT',observedAt:now-1000,evidence:['APY 42% guaranteed'],evidenceCount:1,sourceCount:1,supportStatus:'OBSERVED',freshness:'CURRENT'},
]));
localStorage.setItem('mti6_opportunities_v1',JSON.stringify([
 {id:'bogus',title:'Recorded',pipelineState:'BOGUS_STATE',createdAt:now-1000,radar:{boardState:'READY_FOR_REVIEW',evidenceCount:1,sourceCount:1,supportStatus:'OBSERVED',freshness:'CURRENT'}},
 {id:'exec',title:'Recorded2',pipelineState:'EXECUTED',createdAt:now-1000,radar:{boardState:'READY_FOR_REVIEW',evidenceCount:1,sourceCount:1,supportStatus:'OBSERVED',freshness:'CURRENT'}},
]));
const board=S.scannerBoard(60); console.log('board:',board.entries.map(e=>e.id+':'+e.pipelineStage).join(','),'quarantined',board.quarantinedCount);
check('deep-figure + figure-text signals quarantined',board.quarantinedCount===2&&!board.entries.some(e=>e.id==='sig-deep'||e.id==='sig-text'));
check('bogus stage DISCOVERED with unrecognized label',(()=>{const e=board.entries.find(x=>x.id==='opp-bogus');return e.pipelineStage==='DISCOVERED'&&/unrecognized recorded state/.test(e.detail);})());
check('executed caps PREPARED labelled past-cap',(()=>{const e=board.entries.find(x=>x.id==='opp-exec');return e.pipelineStage==='PREPARED'&&/past the PREPARED cap/.test(e.detail);})());
check('lane sum == shown entries',Object.values(board.laneCounts).reduce((n,x)=>n+x,0)===board.entries.length);
check('limit clamped honest',S.scannerBoard(1).entries.length===1&&Object.values(S.scannerBoard(1).laneCounts).reduce((n,x)=>n+x,0)===1&&S.scannerBoard(Number.NaN).entries.length===0&&S.scannerBoard(-5).entries.length===0);
check('board audit clean',M.auditBoardW31(60).violations.length===0&&M.auditBoardW31(60).laneSum===M.auditBoardW31(60).shown);
check('violations empty',M.moneyRadarW31Violations().length===0,M.moneyRadarW31Violations().join(','));
finish(report());
