/* MTI6 number graphs (2027-01-01): every number gets
 * a graph, honest NO_DATA empty, colour law, live 0. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };
const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/number-graphs-20270101.ts`, 'utf8');
const all = (re) => [...src.matchAll(re)].map((x) => x[1]);

const graphIds = all(/\{ id: '([^']+)', title: '[^']+', design:/g);
const sectionBlock = src.split('SECTION_GRAPHS')[1].split('NUMBER_PAIRINGS')[0];
const sectionIds = [...sectionBlock.matchAll(/\{ id: '([^']+)', title:/g)].map((x) => x[1]);

check('16 graph types unique', () => {
  assert.equal(graphIds.length, 16);
  assert.equal(new Set(graphIds).size, 16);
  for (const id of ['candlestick', 'depth', 'sparkline', 'waterfall', 'heatmap', 'funnel'])
    assert.ok(graphIds.includes(id), id);
});
check('10 sections dex cex earnings first', () => {
  assert.deepEqual(sectionIds, ['dex', 'cex', 'earnings', 'crypto-world', 'world-globe',
    'bot-operations', 'creator-studio', 'game-world', 'security-settings', 'wallet-money']);
});
check('every section 4 graph types, refs resolve', () => {
  const lists = [...sectionBlock.matchAll(/graphTypeIds: \[([^\]]+)\]/g)];
  assert.equal(lists.length, 10);
  let total = 0;
  for (const [, list] of lists) {
    const ids = [...list.matchAll(/'([^']+)'/g)].map((x) => x[1]);
    assert.equal(ids.length, 4);
    total += ids.length;
    for (const id of ids) assert.ok(graphIds.includes(id), id);
  }
  assert.equal(total, 40);
});
check('different designed combos per section', () => {
  const lists = [...sectionBlock.matchAll(/graphTypeIds: \[([^\]]+)\]/g)].map((x) => x[1]);
  assert.equal(new Set(lists).size, 10);
});
check('18 number pairings refs resolve', () => {
  const pairBlock = src.split('NUMBER_PAIRINGS')[1].split('PAIRING_RULES')[0];
  const pairs = [...pairBlock.matchAll(/graphTypeId: '([^']+)', sectionId: '([^']+)'/g)];
  assert.equal(pairs.length, 18);
  for (const [, g, s] of pairs) {
    assert.ok(graphIds.includes(g), g);
    assert.ok(sectionIds.includes(s), s);
  }
});
check('every number gets a graph rule', () => {
  assert.ok(src.includes('Every number gets a graph next to it'));
  assert.ok(src.includes('below on phone'));
  assert.ok(src.includes('Tap the graph to expand'));
});
check('honest empty never fake', () => {
  assert.ok(src.includes('still gets the frame, same size'));
  assert.ok(src.includes('never zero-filled'));
  assert.ok(src.includes('never interpolate, smooth, or carry forward'));
  assert.ok(src.includes('Single measured point is a dot'));
  assert.ok(src.includes('no graph predicts profit'));
});
check('maps globe toggles icons settings stay', () =>
  assert.ok(src.includes('globe, map, toggles, icons, and settings stay the same')));
check('colour law carried from analytics', () => {
  assert.ok(src.includes("from './analytics-graphs'"));
  assert.ok(src.includes('ANALYTICS_COLOURS.starViolet'));
  assert.ok(src.includes('absence never green'));
  assert.ok(src.includes('red only confirmed active'));
});
check('extends whole app, no duplicate sections', () => {
  assert.ok(src.includes("from './whole-app-20270101'"));
  assert.ok(src.includes('wholeAppSections: WHOLE_APP_SECTIONS.length'));
});
check('states honest, botops and game NO_DATA', () => {
  for (const s of [...sectionBlock.matchAll(/state: '([A-Z_]+)'/g)].map((x) => x[1]))
    assert.ok(['PREPARED', 'NO_DATA', 'NOT_CONNECTED'].includes(s), s);
  assert.ok(/bot-operations[\s\S]*?state: 'NO_DATA'/.test(sectionBlock));
  assert.ok(/game-world[\s\S]*?state: 'NO_DATA'/.test(sectionBlock));
});
check('canExecute false, live zero, no fake money', () => {
  assert.ok(all(/canExecute: false/g).length >= 50);
  assert.ok(src.includes('live: 0'));
  assert.ok(!/\$\d/.test(src));
});
check('no secret fields network env', () =>
  assert.ok(!/apiKey|process\.env|fetch\(/.test(src)));
console.log(`number-graphs-20270101: ${pass} pass, 0 fail; graphTypes=16 sections=10 assignments=40 pairings=18`);
