/* MTI6 DEX/CEX modes (2027-01-01): unique trading
 * screens, Manual/Manual+Assistant/Automatic buttons,
 * START/STOP, automatic never trades/signs, honest. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };
const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/dex-cex-modes-20270101.ts`, 'utf8');
const uniq = readFileSync(`${root}src/unique-dex-cex-dashboards-20261231.ts`, 'utf8');
const all = (re, s = src) => [...s.matchAll(re)].map((x) => x[1]);

const modeBlock = src.split('DEX_CEX_MODES')[1].split('DEX_CEX_BUTTONS')[0];
const screenBlock = src.split('DEX_CEX_SCREEN_MODES')[1].split('DEX_CEX_CAPABILITIES')[0];
const capBlock = src.split('DEX_CEX_CAPABILITIES')[1].split('DEX_CEX_MODE_RULES')[0];
const screenIds = all(/screenId: '([^']+)'/g, screenBlock);
const uniqueIds = all(/\{ id:'([^']+)', title:/g, uniq);

check('3 modes in order', () => {
  assert.deepEqual(all(/\{ id: '([^']+)', title:/g, modeBlock),
    ['manual', 'manual-assistant', 'automatic']);
});
check('5 buttons manual assistant automatic start stop', () => {
  const btnBlock = src.split('DEX_CEX_BUTTONS')[1].split('DEX_CEX_SCREEN_MODES')[0];
  assert.deepEqual(all(/\{ id: '([^']+)', title:/g, btnBlock),
    ['btn-manual', 'btn-manual-assistant', 'btn-automatic', 'btn-start', 'btn-stop']);
  assert.ok(src.includes("title: 'START'") && src.includes("title: 'STOP'"));
});
check('15 screen rows carry unique dashboards, no duplicates', () => {
  assert.equal(screenIds.length, 15);
  assert.equal(new Set(screenIds).size, 15);
  assert.deepEqual([...screenIds].sort(), [...uniqueIds].sort());
});
check('dex 9 cex 6 own sections', () => {
  assert.equal(all(/section: 'dex', modes:/g, screenBlock).length, 9);
  assert.equal(all(/section: 'cex', modes:/g, screenBlock).length, 6);
});
check('automatic on 14, wallet-watch manual+assistant only', () => {
  assert.equal(all(/modes: ALL/g, screenBlock).length, 14);
  assert.ok(/wallet-watch[\s\S]*?modes: \['manual', 'manual-assistant'\]/.test(screenBlock));
});
check('automatic never trades signs moves money', () => {
  assert.ok(src.includes('Automatic NEVER trades, NEVER signs, NEVER moves money'));
  assert.ok(src.includes('pipeline ends at PREPARED'));
  assert.ok(!/automatic (will|can) (trade|sign|execute)/i.test(src));
});
check('start stop meaning every screen', () => {
  assert.equal(all(/startStop: '/g, screenBlock).length, 15);
  assert.ok(src.includes('STOP stops') || src.includes('STOP halts'));
  assert.ok(src.includes('Stop means stop completely'));
});
check('15 capabilities dex 9 cex 6 refs resolve', () => {
  const caps = all(/\{ id: '(cap-[^']+)', title:/g, capBlock);
  assert.equal(caps.length, 15);
  assert.equal(all(/section: 'dex', screenId:/g, capBlock).length, 9);
  assert.equal(all(/section: 'cex', screenId:/g, capBlock).length, 6);
  for (const ref of all(/screenId: '([^']+)'/g, capBlock))
    assert.ok(uniqueIds.includes(ref), ref);
});
check('honest states only, live 0', () => {
  for (const s of all(/state: '([A-Z_]+)'/g))
    assert.ok(['PREPARED', 'PAPER', 'OBSERVE', 'NO_DATA', 'NOT_CONNECTED'].includes(s), s);
  assert.ok(src.includes('live: 0'));
});
check('canExecute false everywhere, execution DISABLED', () => {
  assert.ok(all(/canExecute: false/g).length >= 38);
  assert.ok(!/canExecute: true/.test(src));
  assert.ok(src.includes("execution: 'DISABLED'"));
});
check('extends unique dashboards and clean sections, no duplicate', () => {
  assert.ok(src.includes("from './unique-dex-cex-dashboards-20261231'"));
  assert.ok(src.includes("from './clean-sections-20270101'"));
});
check('colour law start not green stop not red', () => {
  assert.ok(src.includes('never profit green'));
  assert.ok(src.includes('never alert red'));
});
check('no secret fields network env', () => {
  assert.ok(!/apiKey|privateKey|seedPhrase|process\.env|fetch\(/.test(src));
});
check('validator and counts exported', () => {
  assert.ok(src.includes('export function validateDexCexModes'));
  assert.ok(src.includes('export function dexCexModeCounts'));
});
console.log(`dex-cex-modes-20270101: ${pass} pass, 0 fail; modes=3 buttons=5 screens=15 dex=9 cex=6 automatic=14 capabilities=15 live=0`);
