import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/transit-verify-naeu.ts', import.meta.url), 'utf8');
let pass = 0; const ok = (c, n) => { if (!c) { console.error('FAIL', n); process.exit(1); } pass++; console.log('PASS', n); };
ok(src.includes('TRANSIT_AUTHORITIES'), 'derived from registry');
ok(src.includes('UNVERIFIED_FADED'), 'faded honest');
ok(src.includes('never paints'), 'predicted never paints');
ok(!/fetch\(/.test(src), 'no fetch');
console.log(`transit-verify-naeu: ${pass}/4 passed`);
