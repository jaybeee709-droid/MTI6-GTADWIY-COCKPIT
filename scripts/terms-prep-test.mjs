/* Lane H terms-prep test — node-only, reads TS/doc as text. */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, '..', 'src', 'terms-prep-20261229.ts'), 'utf8');
const doc = readFileSync(join(here, '..', 'docs', 'TERMS-PREP-2026-12-29.md'), 'utf8');
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { ok ? (pass++, console.log(`ok - ${n}`)) : (fail++, console.log(`FAIL - ${n} ${d}`)); };

for (const id of ['alltick','agent-parts','aihubinstead','framehush-pricing','gpyou-inventory','safecli-health','geocodio','counterapi','trees-app','proxybase-peer','proxies-sx-peer'])
  check(`has ${id}`, src.includes(`id: '${id}'`) && doc.includes(id));
check('alltick AVOID redistribution', /id: 'alltick'[\s\S]*?verdict: 'AVOID'/.test(src) && src.includes('REDISTRIBUTION_NOT_PERMITTED'));
check('agent-parts verified limited + permission', src.includes('VERIFIED_LIMITED') && src.includes('COMMERCIAL_DISPLAY_PERMISSION_REQUIRED') && src.includes('NOT_MIT_UI_PARTS'));
for (const id of ['aihubinstead','framehush-pricing','gpyou-inventory','safecli-health'])
  check(`${id} UNVERIFIED`, new RegExp(`id: '${id}'[\\s\\S]*?verdict: 'UNVERIFIED'`).test(src));
check('no VERIFIED full claim', !/verdict: 'VERIFIED'/.test(src));
check('geocodio open/no card/captcha unknown', src.includes('REGISTRATION_OPEN_2026_12_29') && src.includes('CAPTCHA_UNKNOWN_CHECK_LIVE_SCREEN') && src.includes('2,500 lookups/day'));
check('counterapi official resolved + trial warning', src.includes('https://counterapi.dev/signup') && src.includes('TERMS_PRICING_MISMATCH_NO_TRIAL') && src.includes('TOKEN_SHOWN_ONCE'));
check('earning options neutral A/B/C each', (src.match(/optionsForOwner: \[/g) || []).length === 3 && (src.match(/rule NO/g) || []).length >= 3);
check('no recommendation as ruling', src.includes('No option is a ruling or a recommendation'));
check('citations https only', ![...src.matchAll(/'(https?:\/\/[^']+)'/g)].some(m => !m[1].startsWith('https://')));
check('integrator changes all 11', (src.match(/catalogChangeForIntegrator:/g) || []).length >= 11);
check('canExecute/wired false', src.includes('TERMS_PREP_CAN_EXECUTE = false') && src.includes('TERMS_PREP_WIRED = false'));
check('no fetch/signup/wallet code', !/\bfetch\(|XMLHttpRequest|sendTransaction|privateKey|mnemonic/.test(src));
check('doc names owner taps + rulings', doc.includes('OWNER TAPS') && doc.includes('RULINGS OWED') && doc.includes('2026-12-29'));
check('validator+summary present', src.includes('termsPrepProblems') && src.includes('termsPrepSummary'));
console.log(`\nterms-prep: ${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
