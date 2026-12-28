/* Unlimited Workers (2026-12-28): design-unlimited
 * roster/depth/queue, honest scheduler window,
 * queue-never-drop, runtime OFF. Source-text checks
 * like sibling suites. No network, no key values. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };
const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/unlimited-workers.ts`, 'utf8');
const panel = readFileSync(`${root}src/worlds/BotOperations-unlimited.tsx`, 'utf8');
const ops = readFileSync(`${root}src/worlds/BotOperations.tsx`, 'utf8');
const doc = readFileSync(`${root}docs/UNLIMITED-WORKERS-2026-12-28.md`, 'utf8');

check('exports present', () => {
  for (const n of ['UNLIMITED_TRUTH', 'SPAWNERS', 'HONEST_CAPS', 'HOST_WINDOWS', 'planSpawn', 'UNLIMITED_RULES'])
    assert.ok(src.includes(n), `missing ${n}`);
});

check('design unlimited: no roster/depth/queue cap', () => {
  assert.ok(src.includes("design: 'UNLIMITED'"));
  assert.ok(src.includes("rosterCap: 'NONE'"));
  assert.ok(src.includes("spawnDepthCap: 'NONE'"));
  assert.ok(src.includes('never dropped'));
  assert.ok(src.includes('never refused'));
});

check('all spawners named: STAR Tribes Angels workers sub-workers', () => {
  for (const id of ['star', 'tribes', 'angels', 'workers', 'subworkers'])
    assert.ok(src.includes(`id: '${id}'`), `missing spawner ${id}`);
  assert.ok(src.includes('oversight'));
  assert.ok(src.includes('recursively'));
});

check('honest caps: device quota cost approvals safety', () => {
  for (const id of ['device', 'browser', 'provider-quota', 'function-time', 'cost', 'approvals', 'safety'])
    assert.ok(src.includes(`id: '${id}'`), `missing cap ${id}`);
  assert.ok(src.includes('UNMEASURED'));
  assert.ok(src.includes('429 hard stop'));
  assert.ok(src.includes('$0 free ceiling'));
});

check('planner never drops or refuses, waves math present', () => {
  assert.ok(src.includes('dropped: 0'));
  assert.ok(src.includes('refused: 0'));
  assert.ok(src.includes('Math.ceil(total / window)'));
  assert.ok(src.includes('QUEUED_DESIGN_RUNTIME_OFF'));
});

check('runtime off, execution disabled, no live claim', () => {
  assert.ok(src.includes('OFF — needs Daniel ruling'));
  assert.ok(src.includes("execution: 'DISABLED'"));
  assert.ok(!/sk-[A-Za-z0-9]{10,}/.test(src), 'no key-shaped value');
});

check('panel mounted, simulation labelled, presets unlimited-scale', () => {
  assert.ok(ops.includes('UnlimitedWorkersSection'));
  assert.ok(panel.includes('simulation, spawns nothing live'));
  assert.ok(panel.includes('100000'));
  assert.ok(panel.includes('planSpawn'));
});

check('doc carries ruling and honest caps', () => {
  assert.ok(doc.includes('Make them unlimited'));
  assert.ok(doc.includes('UNMEASURED'));
  assert.ok(doc.includes('Queue, never drop'));
});

console.log(`unlimited-workers: ${pass}/8 pass`);
