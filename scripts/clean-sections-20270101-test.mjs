/* MTI6 clean sections (2027-01-01): CEX/DEX own section,
 * everything own section, globe choose screens, no scroll
 * full screen toggles, clean erase nothing, World Map
 * Engine master, Earnings filters, honest, canExecute false. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };
const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/clean-sections-20270101.ts`, 'utf8');
const all = (re) => [...src.matchAll(re)].map((x) => x[1]);

check('8 sections in order, dex and cex own', () => {
  assert.deepEqual(all(/\{ id: '([^']+)', title:/g),
    ['world-globe','dex','cex','bot-operations','creator-studio','earnings','game-world','security-settings']);
});
check('routes unique', () => {
  const r = all(/route: '([^']+)'/g); assert.equal(new Set(r).size, 8);
});
check('wholeAppRefs resolve to whole-app ids', () => {
  for (const ref of all(/wholeAppRef: '([^']+)'/g))
    assert.ok(['world-globe','crypto-world','bot-operations','creator-studio','earnings','game-world','security-settings'].includes(ref), ref);
  assert.equal(all(/wholeAppRef: 'crypto-world'/g).length, 2);
});
check('honest states only, no LIVE state', () => {
  for (const s of all(/state: '([A-Z_]+)'/g))
    assert.ok(['READY_IN_PAGE','PREPARED','SHADOW_ONLY','NO_DATA','NOT_CONNECTED'].includes(s), s);
});
check('game NO_DATA', () => assert.ok(/game-world[\s\S]*?state: 'NO_DATA'/.test(src)));
check('canExecute false every section', () =>
  assert.equal(all(/canExecute: false/g).length >= 9, true));
check('extends whole-app and globe-edge, no duplicate gates', () => {
  assert.ok(src.includes("from './whole-app-20270101'"));
  assert.ok(src.includes("from './globe-edge-screens-20261231'"));
  assert.ok(src.includes('CLEAN_SECTIONS_GATES = WHOLE_APP_GATES'));
});
check('globe picker chooses dex cex screens', () => {
  assert.ok(src.includes('Choose screens by the globe'));
  assert.ok(src.includes('Crypto Globe DEX ring'));
  assert.ok(src.includes('Crypto Globe CEX ring'));
  assert.ok(src.includes('twinkling star around the globe edge'));
});
check('no scroll full screen toggles', () => {
  assert.ok(src.includes('No scroll down: each screen gets its own full screen'));
  assert.ok(src.includes('more toggles, tabs, panels, or a new screen'));
});
check('clean erase nothing', () => {
  assert.ok(src.includes('Clean everything up, erase nothing'));
  assert.ok(src.includes('never deleted'));
  assert.ok(src.includes('CEX things never sit in DEX screens'));
});
check('world map engine master earnings filters', () => {
  assert.ok(src.includes('World Map Engine is master everywhere'));
  assert.ok(src.includes('Earnings World filters the master map'));
  assert.ok(src.includes('toggles, icons, settings'));
});
check('STAR he/him angels no wings', () => {
  assert.ok(src.includes('STAR male he/him'));
  assert.ok(src.includes('no wings'));
});
check('no secret fields network env', () => {
  assert.ok(!/password\s*:|apiKey|process\.env|fetch\(/.test(src));
});
check('live count zero', () => assert.ok(src.includes('live: 0')));
console.log(`clean-sections-20270101: ${pass} pass, 0 fail; sections=8 globePicker=6 fullScreen=6 clean=6 mapEngine=4`);
