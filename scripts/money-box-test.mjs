// Money box guard: REAL CRYPTO separate from FAKE/PAPER,
// paper set-amount/any-crypto persisted, simulator fed,
// desk labelled never usable, no execution/signing path.
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); };
const box = readFileSync('src/money-box.ts', 'utf8');
const menu = readFileSync('src/MoneyBoxMenu.tsx', 'utf8');
const top = readFileSync('src/app-topbar.tsx', 'utf8');
const sim = readFileSync('src/screens/OpportunityDashboardScreen.tsx', 'utf8');
const desk = readFileSync('src/screens/SwapDeskPanel-core.tsx', 'utf8');
const watch = readFileSync('src/screens/SwapDesk-watch.tsx', 'utf8');

check('top box mounts MoneyBoxMenu', top.includes('<MoneyBoxMenu'));
check('menu has crypto assets section', menu.includes('CRYPTO ASSETS'));
check('menu has FAKE MONEY paper section', menu.includes('B · PAPER CAPITAL — FAKE MONEY / SIMULATION'));
check('real absence never $0.00 claim', menu.includes('never $0.00'));
check('real reads watch wallet', menu.includes('loadWatchWallet'));
check('paper any crypto symbol validated', box.includes('normalizePaperAsset') && box.includes('[A-Z0-9]{2,12}'));
check('paper amount positive bounded', box.includes('normalizePaperAmount') && box.includes('PAPER_MAX_AMOUNT'));
check('selection persisted local', box.includes("mti6_money_box_v1") && box.includes('localStorage.setItem'));
check('paper labelled PAPER amber not green', menu.includes("PAPER") && menu.includes('#FFB020') && !menu.includes('#32D74B'));
check('simulator prefilled from paper', sim.includes('loadMoneyBox') && sim.includes("m.source === 'PAPER'"));
check('desk labels paper cannot prepare/sign', desk.includes('PAPER CANNOT PREPARE, APPROVE, OR SIGN'));
check('no execution/signing in money box', !/signTransaction|broadcastTransaction|privateKey|seedPhrase/.test(box + menu));
check('context label honest', box.includes('SIMULATION ONLY, NOT A BALANCE'));
check('currency info restored in menu', menu.includes('Currency info') && menu.includes("['info'") && menu.includes('detailAsset.profile'));
check('how it earns restored in menu', menu.includes('D · How') && menu.includes("['earns'") && menu.includes('intel.earnSources.map'));
check('earns catalogue honesty kept', menu.includes('nothing is live') && menu.includes('execution is DISABLED'));
check('truth hierarchy four states', ['KNOWN','DATA_UNAVAILABLE','NO_DATA','NOT_CONNECTED'].every((t) => box.includes(t)));
check('hierarchy precedence in code', box.includes("if (!opts.watchSaved) return 'NOT_CONNECTED'") && box.includes("return 'NO_DATA'") && box.includes("return 'DATA_UNAVAILABLE'"));
check('menu labels per-currency truth', menu.includes('BALANCE_TRUTH_LABEL[balanceTruth('));
check('desk distinguishes not connected', watch.includes('BALANCES: NOT CONNECTED'));
check('desk distinguishes data unavailable unread+failed', watch.includes('DATA UNAVAILABLE — WATCH WALLET SAVED, NOT READ YET') && watch.includes('DATA UNAVAILABLE — READ ATTEMPTED'));
check('desk known measured label', watch.includes('BALANCES: KNOWN — MEASURED'));

const hub = readFileSync('src/capital-hub.ts', 'utf8');
check('hub fiat world list', ['USD','EUR','GBP','JPY','CHF','CNY','AED','INR','BRL','MXN','NGN','UAH'].every((c) => hub.includes(`['${c}'`)));
check('hub crypto assets expanded', ['BTC','ETH','SOL','XRP','ADA','AVAX','USDC','USDT','DAI'].every((c) => hub.includes(`['${c}'`)));
check('hub menu sections', menu.includes('CAPITAL INTELLIGENCE COMMAND CENTER') && menu.includes('A · REAL MONEY — FIAT CURRENCIES') && menu.includes('A · REAL CRYPTO ASSETS') && menu.includes('H · BOT COVERAGE'));
check('hub detail tabs info/earns/strategy/risk', ['Currency info','D · How','E · Strategy','F · Risk & Loss','What can make me lose money?'].every((t) => menu.includes(t)));
check('fiat earns routes named', hub.includes('Treasury bills') && hub.includes('UK gilts') && hub.includes('Money market funds'));
check('fx frankfurter reference no fabricated rate', hub.includes("FX_RATE_STATE = 'FRANKFURTER_ECB_REFERENCE'") && hub.includes('FX_SUPPORTED') && !/exchangeRate\s*[:=]\s*[0-9]/.test(hub));
check('no APY figures in hub', !/\d+(\.\d+)?\s*%/.test(hub));
check('bot coverage roles existing', ['Research','Risk','Yield','Routing','Security','Builder'].every((r) => hub.includes(`role: '${r}'`)));
check('bot coverage honesty', menu.includes('server runtime stays HOLD') && hub.includes('never bot identities'));
check('real asset selection persisted', box.includes('realAsset') && menu.includes("realAsset: code"));

check('A-I sections labelled', ['A REAL MONEY','B PAPER CAPITAL','C CURRENCY INFO','D HOW IT EARNS','E STRATEGY','F RISK','G COMPARISON','H BOT COVERAGE','I WORLD GLOBE'].every((t) => menu.includes(t)));
check('paper permanent badge restrictions', menu.includes('🟠 PAPER') && menu.includes('no signing, no execution, no broadcasting, no wallet interaction'));
check('real crypto identity truth fields', menu.includes('COST BASIS: NO DATA') && menu.includes('LAST UPDATED:'));
check('currency info identity function ecosystem market', ['Identity:','Function:','Ecosystem:','Market:','Risk overview:','Central bank'].every((t) => menu.includes(t) || hub.includes(t)));
check('how earns source why who pays', hub.includes('whoPays') && menu.includes('who pays') && menu.includes('Where does the return come from?'));
check('strategy full questions', ['Creates returns:','Destroys returns:','Who benefits:','Appropriate when:','Capital:','Complexity:'].every((t) => menu.includes(t)));
check('risk categories and cases', ['Best case:','Expected case:','Stress case:','Failure case:','Smart-contract risk','Bridge risk','Custody risk'].every((t) => menu.includes(t) || hub.includes(t)));
check('comparison table analysis only', hub.includes('CAPITAL_COMPARISON') && menu.includes('BTC Hold') && menu.includes('ETH Stake') && menu.includes('Stablecoin Lending') && menu.includes('not recommendations'));
check('per-asset bot coverage', menu.includes('Bot coverage for') && hub.includes('capitalIntelligenceOf'));
check('globe linkage layers', ['Geographic layer:','Network layer:','Protocol layer:','Risk layer:','Opportunity layer:'].every((t) => menu.includes(t)));
check('no APY figures in intelligence layer', !/\d+(\.\d+)?\s*%/.test(hub) && !menu.includes('expectedReturn'));


const risk = readFileSync('src/risk-command.ts', 'utf8');
check('risk command 36 families', (risk.match(/F\('/g) || []).length === 36 && menu.includes('J · Risk Command (36)'));
check('risk families named', ['Market','Volatility','Liquidity','Portfolio','Counterparty','Custody','Security','Smart Contract','Protocol','Infrastructure','Oracle','Bridge','Stablecoin','Leverage','Liquidation','Regulatory','Legal','Tax','Sovereign','Currency','Inflation','Operational','Human','Information','Data Quality','Governance','Automation','Model','Dependency','Complexity','Opportunity','Reputation','Geographic','Time','Black Swan','Systemic'].every((n) => risk.includes(`'${n}'`)));
check('no single score or confidence percent', !/overallScore|riskScore|confidenceScore|confidencePercent/.test(risk + menu) && risk.includes('NO SINGLE NUMBER') && !/\d+(\.\d+)?\s*%/.test(risk));
check('qualitative states unknown unmeasured', ['UNMEASURED','UNKNOWN','NOT_APPLICABLE','NOT_CONNECTED'].every((t) => risk.includes(t)) && menu.includes('state, never a score'));
check('dependency map and failure paths', risk.includes('dependencyMapOf') && risk.includes('failurePathsOf') && menu.includes('Dependency map') && menu.includes('Failure paths'));
check('concentration measured or paper labelled', risk.includes('concentrationOf') && risk.includes('PAPER (SIMULATION)') && menu.includes('measured or PAPER only'));
check('loss scenarios qualitative', menu.includes('Loss scenarios (qualitative)') && risk.includes('qualitative chains, not probabilities'));
check('bot ownership roles', risk.includes('botOwnership') && menu.includes('Bot ownership (assignment roles'));
check('data quality states', risk.includes('dataQualityOf') && menu.includes('never hide uncertainty'));
check('alerts confirmed only', risk.includes("a.state === 'CONFIRMED'") && menu.includes('CONFIRMED only') && menu.includes('never shown as a threat'));
check('globe risk linkage not connected', menu.includes('live risk hotspots') && risk.includes('NOT_CONNECTED'));
check('commander summary qualitative', risk.includes('commanderSummaryOf') && menu.includes('Commander summary (qualitative)'));

console.log(`${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);
