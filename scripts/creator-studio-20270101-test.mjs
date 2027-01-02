/* MTI6 Creator Studio (2027-01-01): extends Bot Operations
 * Console, 6 core + 8 next screens, 7 worker assignments,
 * 7 workflow steps, 6 self-build steps, 8 best practices,
 * owner gates carried through, honest PREPARED / NO_DATA /
 * NOT_CONNECTED, canExecute false, execution DISABLED. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };

const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/creator-studio-20270101.ts`, 'utf8');
const botops = readFileSync(`${root}src/bot-operations-console-20270101.ts`, 'utf8');

const section = (start, end) => {
  const a = src.indexOf(start);
  assert.ok(a >= 0, `missing section ${start}`);
  const b = end ? src.indexOf(end, a) : src.length;
  assert.ok(b > a, `missing end ${end}`);
  return src.slice(a, b);
};
const screensSrc = section('export const CREATOR_SCREENS', 'export interface CreatorWorker');
const workersSrc = section('export const CREATOR_WORKERS', 'export interface CreatorWorkflowStep');
const workflowSrc = section('export const CREATOR_WORKFLOW', '/* Self-build');
const selfSrc = section('export const CREATOR_SELF_BUILD', '/* The best');
const bestSrc = section('export const CREATOR_BEST', '/* Owner gates');
const truthSrc = section('export const CREATOR_TRUTH', 'export interface CreatorCounts');

const all = (text, re) => [...text.matchAll(re)].map((x) => x[1]);
const screenIds = all(screensSrc, /id: '([^']+)'/g);
const tiers = all(screensSrc, /tier: '([^']+)'/g);
const workerIds = all(workersSrc, /id: '([^']+)'/g);
const workflowIds = all(workflowSrc, /id: '([^']+)'/g);
const selfIds = all(selfSrc, /id: '([^']+)'/g);
const bestIds = all(bestSrc, /id: '([^']+)'/g);
const STATES = ['READY_IN_PAGE', 'PREPARED', 'SHADOW_ONLY', 'NO_DATA', 'NOT_CONNECTED'];
const allStates = all(src, /state: '([A-Z_]+)'/g);
const stateOf = (text, id) => {
  const at = text.indexOf(`id: '${id}'`);
  assert.ok(at >= 0, `missing id ${id}`);
  const m = text.slice(at).match(/state: '([A-Z_]+)'/);
  assert.ok(m, `missing state for ${id}`);
  return m[1];
};

check('extends botops console, does not duplicate it', () => {
  assert.ok(src.includes("from './bot-operations-console-20270101'"));
  assert.ok(src.includes('botOpsCounts'));
  assert.ok(src.includes('BOT_OPS_RESERVED_GATES'));
  assert.match(src, /does not duplicate/);
  assert.ok(botops.includes('BOT_OPS_SECTIONS'));
  assert.ok(!src.includes('export const BOT_OPS_SECTIONS'));
  assert.ok(!src.includes('export const BOT_OPS_LANES'));
});

check('counts: 14 screens (6 core + 8 next), 7 workers, 7 workflow, 6 self-build, 8 best', () => {
  assert.equal(screenIds.length, 14);
  assert.equal(tiers.filter((t) => t === 'core').length, 6);
  assert.equal(tiers.filter((t) => t === 'next').length, 8);
  assert.equal(workerIds.length, 7);
  assert.equal(workflowIds.length, 7);
  assert.equal(selfIds.length, 6);
  assert.equal(bestIds.length, 8);
  assert.equal(new Set(screenIds).size, 14);
});

check('core screens are the relayed six', () => {
  assert.deepEqual(screenIds.slice(0, 6), [
    'creator-home', 'app-builder', 'coding-workspace',
    'visual-design', 'project-manager', 'deployment-center',
  ]);
});

check('next screens are the relayed eight', () => {
  assert.deepEqual(screenIds.slice(6), [
    'game-development', 'automation-agent-builder', 'testing-laboratory',
    'tribe-command', 'asset-library', 'version-recovery',
    'project-settings', 'appearance',
  ]);
});

check('app builder, coding, visual, game, automation, testing, project, deployment all present', () => {
  for (const id of ['app-builder', 'coding-workspace', 'visual-design',
    'game-development', 'automation-agent-builder', 'testing-laboratory',
    'project-manager', 'deployment-center']) {
    assert.ok(screenIds.includes(id), `missing ${id}`);
  }
});

check('STAR he/him coordinates, assignments not identity limits, Angels separate no wings', () => {
  assert.match(src, /STAR is male, he\/him, above the 12/);
  assert.match(workersSrc, /STAR, he\/him, above the 12 Tribe principals/);
  assert.match(src, /assignments only, never limits/);
  assert.match(workersSrc, /Angels monitor separately, never Tribe members, no wings/);
  assert.ok(!/STAR[^.]*\bshe\b/i.test(src));
});

check('owner gates carried through: production, passwords, money, destructive, credentials', () => {
  assert.ok(src.includes('export const CREATOR_OWNER_GATES = BOT_OPS_RESERVED_GATES'));
  for (const id of ['money-signing', 'production', 'passwords', 'destructive', 'credentials']) {
    assert.ok(botops.includes(`id: '${id}'`), `gate ${id} missing upstream`);
  }
  assert.match(src, /production waits for Daniel specific yes/);
});

check('self-build MTI6 authorized workflows, gates never self-approved', () => {
  assert.match(selfSrc, /developing MTI6 itself|Map current platform/);
  assert.match(selfSrc, /never self-approved/);
  assert.match(selfSrc, /one development line/);
  assert.ok(selfIds.includes('self-gates'));
});

check('honest states only, nothing claimed live or ready', () => {
  for (const s of allStates) assert.ok(STATES.includes(s), `bad state ${s}`);
  assert.ok(!allStates.includes('READY_IN_PAGE'));
  assert.equal(stateOf(screensSrc, 'deployment-center'), 'NOT_CONNECTED');
  assert.equal(stateOf(screensSrc, 'testing-laboratory'), 'NO_DATA');
  assert.match(truthSrc, /PREPARED, NO_DATA, or NOT_CONNECTED/);
});

check('no fake activity, tests, balances, or scores', () => {
  assert.match(src, /No fake worker activity/);
  assert.match(src, /no fake test results/);
  assert.match(bestSrc, /UNKNOWN never zero/);
  assert.ok(!/winrate|confidence: \d|score: \d/i.test(src));
});

check('canExecute false on every row, execution DISABLED', () => {
  const rows = screenIds.length + workerIds.length + workflowIds.length
    + selfIds.length + bestIds.length;
  const falses = all(src, /(canExecute: false)/g).length;
  assert.ok(falses >= rows, `canExecute false ${falses} < rows ${rows}`);
  assert.ok(!src.includes('canExecute: true'));
  assert.match(src, /Execution\s*\n?\s*\*?\s*is DISABLED|Execution is DISABLED/);
});

check('no secret fields, network, env, or storage in source', () => {
  assert.ok(!/process\.env|fetch\(|localStorage|indexedDB|apiKey|password:/.test(src));
  assert.match(src, /secrets never in frontend, git, logs, or records/);
});

check('counts function carries botops through, not recounted as new', () => {
  assert.match(src, /ownerGates: CREATOR_OWNER_GATES\.length/);
  assert.match(src, /botOpsSections: botOps\.sections/);
  assert.match(src, /botOpsLanes: botOps\.lanes/);
  assert.match(src, /coreScreens: CREATOR_SCREENS\.filter/);
});

console.log(`creator-studio-20270101: ${pass} pass, 0 fail; screens=14 core=6 next=8 workers=7 workflow=7 selfBuild=6 best=8`);
