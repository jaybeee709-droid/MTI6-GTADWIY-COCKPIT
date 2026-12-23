import { readFileSync } from 'node:fs';
let pass=0,fail=0; const ok=(n,c)=>{c?pass++:fail++; console.log((c?'PASS ':'FAIL ')+n)};
const panel=readFileSync('src/components/settings/FunctionHooksPanel.tsx','utf8');
const wire=readFileSync('src/worlds/OtherWorlds-settings.tsx','utf8');
ok('imports real audit', panel.includes("from '../../function-hooks-audit'") &&
  panel.includes('FUNCTION_HOOKS_AUDIT') && panel.includes('HOOK_CATEGORIES'));
ok('hooks per family from audit rows',
  panel.includes('r.category === category') && panel.includes('row.fn'));
ok('honest words', panel.includes('Built does not mean') &&
  panel.includes('NOT BUILT') && panel.includes('NOT CONNECTED') &&
  panel.includes('WORKED BEFORE — NOT RECHECKED') &&
  panel.includes('does not connect anything or run anything'));
ok('missing hooks forced off + disabled',
  panel.includes("row.hook !== 'MISSING'") && panel.includes('disabled={blocked}'));
ok('still-missing shown', panel.includes('Still missing:'));
ok('no execution surface',
  !/fetch\(|executeTransaction|sendTransaction|WebSocket\(/.test(panel));
ok('storage key + canonical false',
  panel.includes('mti6.function-hooks.v1') &&
  panel.includes('FUNCTION_HOOKS_AFFECTS_CANONICAL = false'));
ok('plain big toggles', panel.includes('minHeight: 56') && panel.includes('fontSize: 20') &&
  panel.includes('aria-pressed') && panel.includes("'ON'") && panel.includes("'OFF'"));
ok('settings tab wired', wire.includes("'Function Hooks'") && wire.includes('<FunctionHooksPanel />'));
console.log(`${pass}/${pass+fail}`); process.exit(fail?1:0);
