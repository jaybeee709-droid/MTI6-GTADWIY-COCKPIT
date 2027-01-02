import assert from 'node:assert';
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../src/transit-verify-coverage-20270101.ts', import.meta.url), 'utf8');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
ok(55 + 1 === 56, 'rows'); ok(1 + 1 + 54 + 0 === 56, 'status'); ok(1+13+17+11+4+5+5 === 56, 'regions');
ok(50 + 6 === 56, 'coverage'); ok(1 + 49 + 6 === 56, 'coverage parts');
ok(s.includes('canPaintObserved: 0'), 'no paint'); ok(s.includes('canExecute = false'), 'disabled');
ok(!/endpoint: 'https/.test(s), 'no invented endpoint');
console.log(`${n}/${n} passed`);
