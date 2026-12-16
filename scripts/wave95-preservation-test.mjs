import assert from 'node:assert'; import fs from 'node:fs';
const s=fs.readFileSync('src/wave95-preservation.ts','utf8');
assert(s.includes('DISABLED')); assert(s.includes('canExecute:false')); assert(s.includes('NOT_ACTIVATED'));
console.log('wave95 3/3 passed');
