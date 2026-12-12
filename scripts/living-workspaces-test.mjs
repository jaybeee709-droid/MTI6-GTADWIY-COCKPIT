// Living World deeper: themed workspaces, presence, tracking, show-bot.
import { readFileSync } from 'node:fs';
import { makeChecks } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('Living Workspaces');
const logic = readFileSync('src/living-workspaces.ts', 'utf8');
const summon = readFileSync('src/living-world.ts', 'utf8');
const ui = readFileSync('src/worlds/ThemedWorkspaces.tsx', 'utf8');
const layer = readFileSync('src/worlds/LivingWorldLayer.tsx', 'utf8');

check('five themed workspaces', ['research', 'builder', 'trading', 'security', 'grocery']
  .every((id) => logic.includes(`id: '${id}'`)));
check('themes named', ['Digital library', 'Engineering lab', 'trading floor', 'Command bunker', 'Grocery store']
  .every((s) => logic.includes(s)));
check('scene is visual identity, activities not claimed',
  logic.includes('VISUAL IDENTITY') && ui.includes('not claimed happening unless recorded'));
check('presence states all six + stationed', ['WALKING', 'RUNNING', 'RIDING', 'FLYING', 'OPERATING', 'COLLABORATING', 'STATIONED']
  .every((s) => logic.includes(s)));
check('riding/flying need provider, never invented',
  logic.includes('vehicleProviderConnected: false') && logic.includes('flightProviderConnected: false')
  && logic.includes('route-presence-without-provider'));
check('running only confirmed active alert', logic.includes('CONFIRMED + ACTIVE recorded alert'));
check('operating only recorded task', logic.includes('Recorded task:') && ui.includes('NO_TASK_RECORDED'));
check('tracking NOT_CONNECTED UNKNOWN fields',
  logic.includes("state: 'NOT_CONNECTED'") && logic.includes("value: 'UNKNOWN'")
  && ui.includes('No fake package locations'));
check('tracking visualization planned on globe',
  logic.includes('route line') && logic.includes('driver pins'));
check('show-bot recorded lines', logic.includes('showBotLines') && logic.includes('UNASSIGNED')
  && ui.includes('SHOW ') && ui.includes('Showing'));
check('summon show/workspace/assemble', summon.includes('show-bot') && summon.includes('show-workspace')
  && summon.includes('assemble') && summon.includes('WORKSPACE_WORDS'));
check('canonical holders, no renamed bots',
  logic.includes('UNASSIGNED POOL') && !logic.includes('Research Bot') && !ui.includes('Risk Bot'));
check('mounted in living layer', layer.includes('ThemedWorkspaces') && layer.includes('showTarget'));
check('walk-in presentation reduced-motion', ui.includes('mti6-walk-in') && ui.includes('prefers-reduced-motion'));
check('violations guard exported', logic.includes('livingWorkspacesViolations'));
report();
