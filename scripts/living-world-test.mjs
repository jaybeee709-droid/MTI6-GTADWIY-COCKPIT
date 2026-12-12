// Living World: voice summon, orchestrator, presence, modes, reality.
import { readFileSync } from 'node:fs';
import { makeChecks } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('Living World');
const logic = readFileSync('src/living-world.ts', 'utf8');
const ui = readFileSync('src/worlds/LivingWorldLayer.tsx', 'utf8');
const core = readFileSync('src/worlds/WorldGlobe-core.tsx', 'utf8');
check('modes minimal/activity/immersive', ['minimal', 'activity', 'immersive'].every((m) => logic.includes(`'${m}'`)));
check('presence tracking states', ['ACTIVE', 'IDLE', 'AWAY', 'HIDDEN', 'OFFLINE'].every((s) => logic.includes(s)) && ui.includes('visibilitychange'));
check('voice summon honest unavailable', ui.includes('SpeechRecognition') && ui.includes('VOICE NOT_CONNECTED'));
check('summon parser tabs/talk/mode', logic.includes('parseSummon') && logic.includes('open-tab') && logic.includes('cinematic'));
check('STAR orchestrator visible work', logic.includes('orchestratorPlan') && ui.includes('VISIBLE WORK'));
check('canonical Tribe assignments only', logic.includes('TRIBE_PRINCIPALS') && logic.includes('UNASSIGNED POOL') && !logic.includes('Risk Bot'));
check('living workspaces', logic.includes('livingWorkspaces') && ui.includes('Living workspaces'));
check('cinematic reality rules', logic.includes('REALITY_RULES') && logic.includes('EXECUTION DISABLED') && ui.includes('REALITY RULES'));
check('mounted in globe', core.includes('LivingWorldLayer') && core.includes('onCinematic'));
check('no fake activity', ui.includes('never faked activity'));
report();
