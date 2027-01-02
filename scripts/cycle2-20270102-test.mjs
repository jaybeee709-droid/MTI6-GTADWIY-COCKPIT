import assert from 'node:assert'; import fs from 'node:fs';
const s=fs.readFileSync('src/cycle2-20270102.ts','utf8');
assert.match(s,/KEYLESS_CONNECTION_TESTED_DIRECT_PREDICTED/);
assert.match(s,/canPaintObserved:false/); assert.match(s,/cameraGapAfter:52/);
assert.match(s,/propertyGapAfter:6/); assert.match(s,/connectedLive:0/);
assert.doesNotMatch(s,/state:'LIVE'/);
console.log('cycle2 6/6 pass');
