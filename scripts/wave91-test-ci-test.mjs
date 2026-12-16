import assert from 'node:assert'; import fs from 'node:fs';
const s=fs.readFileSync('src/wave91-test-ci.ts','utf8');
assert(s.includes('DISABLED')); assert(s.includes('canExecute:false')); assert(s.includes('NOT_ACTIVATED'));
console.log('wave91 3/3 passed');
