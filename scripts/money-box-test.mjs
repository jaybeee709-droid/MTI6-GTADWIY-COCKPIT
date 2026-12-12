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
check('menu has REAL CRYPTO section', menu.includes('REAL CRYPTO'));
check('menu has FAKE MONEY paper section', menu.includes('FAKE MONEY — PAPER / SIMULATION'));
check('real absence never $0.00 claim', menu.includes('never $0.00'));
check('real reads watch wallet', menu.includes('loadWatchWallet'));
check('paper any crypto symbol validated', box.includes('normalizePaperAsset') && box.includes('[A-Z0-9]{2,12}'));
check('paper amount positive bounded', box.includes('normalizePaperAmount') && box.includes('PAPER_MAX_AMOUNT'));
check('selection persisted local', box.includes("mti6_money_box_v1") && box.includes('localStorage.setItem'));
check('paper labelled PAPER amber not green', menu.includes("PAPER") && menu.includes('#FFB020') && !menu.includes('#32D74B'));
check('simulator prefilled from paper', sim.includes('loadMoneyBox') && sim.includes("m.source === 'PAPER'"));
check('desk labels paper cannot prepare/sign', desk.includes('PAPER CANNOT PREPARE, APPROVE, OR SIGN'));
check('no execution/signing in money box', !/signTransaction|broadcast|privateKey|seedPhrase/.test(box + menu));
check('context label honest', box.includes('SIMULATION ONLY, NOT A BALANCE'));
check('currency info restored in menu', menu.includes('Currency info') && menu.includes("mode: 'info'") && menu.includes('currencyOf(detail.code).info'));
check('how it earns restored in menu', menu.includes('earns on MTI6') && menu.includes("mode: 'earns'") && menu.includes('earnRoutes.map'));
check('earns catalogue honesty kept', menu.includes('nothing is live') && menu.includes('execution is DISABLED'));
check('truth hierarchy four states', ['KNOWN','DATA_UNAVAILABLE','NO_DATA','NOT_CONNECTED'].every((t) => box.includes(t)));
check('hierarchy precedence in code', box.includes("if (!opts.watchSaved) return 'NOT_CONNECTED'") && box.includes("return 'NO_DATA'") && box.includes("return 'DATA_UNAVAILABLE'"));
check('menu labels per-currency truth', menu.includes('BALANCE_TRUTH_LABEL[balanceTruth('));
check('desk distinguishes not connected', watch.includes('BALANCES: NOT CONNECTED'));
check('desk distinguishes data unavailable unread+failed', watch.includes('DATA UNAVAILABLE — WATCH WALLET SAVED, NOT READ YET') && watch.includes('DATA UNAVAILABLE — READ ATTEMPTED'));
check('desk known measured label', watch.includes('BALANCES: KNOWN — MEASURED'));
console.log(`${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);
