// Private multi-cloud contract checks (text-level, no imports of TS).
import { readFileSync } from 'node:fs';
const c = readFileSync(new URL('../src/private-multicloud.ts', import.meta.url), 'utf8');
const p = readFileSync(new URL('../src/worlds/PrivateMultiCloudPanel.tsx', import.meta.url), 'utf8');
const b = readFileSync(new URL('../src/worlds/BotOperations.tsx', import.meta.url), 'utf8');
let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log(`${cond ? 'PASS' : 'FAIL'} ${name}`); };
for (const n of ['Netlify','Oracle Cloud','Google Cloud','Microsoft Azure'])
  ok(`node ${n}`, c.includes(n));
for (const t of ['JUDAH','REUBEN','GAD','ASHER','NAPHTALI','MANASSEH','SIMEON','LEVI','ISSACHAR','ZEBULUN','JOSEPH','BENJAMIN'])
  ok(`tribe ${t}`, c.includes(`'${t}'`));
for (const a of ['MICHAEL','GABRIEL','RAPHAEL','URIEL']) ok(`angel ${a}`, c.includes(`'${a}'`));
ok('no extra angels', !/RAGUEL|SARIEL|REMIEL/.test(c));
ok('execution disabled', c.includes("execution: 'DISABLED'"));
ok('oracle not claimed live', c.includes('No VM proven'));
ok('production exposure flagged', c.includes('EXPOSED_FLAG'));
ok('no secret-shaped values', !/(sk-|ghp_|AKIA|-----BEGIN)/.test(c + p));
ok('panel mounted', b.includes('<PrivateMultiCloudPanel />'));
ok('panel after secure credentials', b.indexOf('<SecureCredentialsPanel />') < b.indexOf('<PrivateMultiCloudPanel />'));
console.log(`private-multicloud ${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);
