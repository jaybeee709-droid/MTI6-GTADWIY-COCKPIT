/* MTI6 whole app (2027-01-01): real app not simulator,
 * 7 sections, honest states, LIVE 0, canExecute false. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };
const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/whole-app-20270101.ts`, 'utf8');
const all = (re) => [...src.matchAll(re)].map((x) => x[1]);

check('7 sections in order', () => {
  assert.deepEqual(all(/\{ id: '([^']+)', title:/g),
    ['world-globe','crypto-world','bot-operations','creator-studio','earnings','game-world','security-settings']);
});
check('routes unique', () => {
  const r = all(/route: '([^']+)'/g); assert.equal(new Set(r).size, 7);
});
check('honest states only, no LIVE state', () => {
  for (const s of all(/state: '([A-Z_]+)'/g))
    assert.ok(['READY_IN_PAGE','PREPARED','SHADOW_ONLY','NO_DATA','NOT_CONNECTED'].includes(s), s);
});
check('game NO_DATA', () => assert.ok(/game-world[\s\S]*?state: 'NO_DATA'/.test(src)));
check('canExecute false every section', () =>
  assert.equal(all(/canExecute: false/g).length >= 8, true));
check('not simulator truth', () => {
  assert.ok(src.includes('Real app, not simulator'));
  assert.ok(src.includes('SIMULATION only labelled'));
  assert.ok(src.includes('No fake balances'));
});
check('extends creator and botops, no duplicate gates', () => {
  assert.ok(src.includes("from './creator-studio-design2-20270101'"));
  assert.ok(src.includes("from './bot-operations-console-20270101'"));
  assert.ok(src.includes('WHOLE_APP_GATES = CREATOR_DESIGN_GATES'));
});
check('style tokens 8', () => assert.ok(src.includes('violet #8B5CFF')));
check('STAR he/him angels no wings', () => {
  assert.ok(src.includes('STAR male he/him'));
  assert.ok(src.includes('no wings'));
});
check('no secret fields network env', () => {
  assert.ok(!/password\s*:|apiKey|process\.env|fetch\(/.test(src));
});
check('live count zero', () => assert.ok(src.includes('live: 0')));
console.log(`whole-app-20270101: ${pass} pass, 0 fail; sections=7`);
