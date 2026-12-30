// Owner lock mobile input (owner Dec 29): password box would not
// type on the phone and the card overflowed the right edge.
// Regression pins: typing never gated by unreachable, submit makes
// a fresh verify attempt, card/form/input cannot overflow, 16px
// input text (no focus zoom), label tap-focuses the box.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../src/app-popouts.tsx', import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { console.log(`${ok ? 'ok' : 'FAIL'} - ${name}`); ok ? pass++ : fail++; };
check('input not disabled by unreachable', !/disabled=\{busy \|\| unreachable\}/.test(s));
check('submit not dead-ended by unreachable', !/if \(busy \|\| unreachable\) return;/.test(s));
check('unlock button not disabled by unreachable', !/disabled=\{busy \|\| unreachable \|\| password/.test(s));
check('card capped to viewport width', s.includes('max-w-[min(28rem,100%)]') && s.includes('overflow-x-clip'));
check('form indent only when room (sm:pl-7)', s.includes('min-w-0 max-w-full sm:pl-7'));
check('input box-border min-w-0 max-w-full text-base', /box-border min-h-\[48px\] w-full min-w-0 max-w-full[^"]*text-base/.test(s));
check('label htmlFor matches input id', s.includes('htmlFor="mti6-app-password"') && s.includes('id="mti6-app-password"'));
check('no autocapitalize/autocorrect on password', s.includes('autoCapitalize="none"') && s.includes('autoCorrect="off"'));
check('keyboard-safe dvh height', s.includes('min-h-[100dvh]'));
console.log(`owner-lock-mobile-input: ${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);
