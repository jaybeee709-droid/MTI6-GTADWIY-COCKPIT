// Lane W — Tool Router equipment layer pins (Dec 14, 2026).
// Seam tools registered DISABLED/grant-null, equipment metadata
// UNKNOWN honesty, actor proposals/lenses, maxWorkers ceilings,
// execution-time enforcement denies ungranted tools, Angel actor
// denied (RQ5), panel source honesty.
// Run: node scripts/tool-router-equip-test.mjs
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  installLocalStorageShim,
  loadBundled,
  makeChecks,
  finish,
} from './workforce-test-helpers.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
installLocalStorageShim();
const router = await loadBundled('src/tool-router.ts', 'tool-router-equip');
const { check, report } = makeChecks('tool-router-equip');

// Registration: K1-K6 + 7 seam tools, all disabled, grant null.
const tools = router.listTools();
check('16 tools registered (6 knowledge + 10 seam)', tools.length === 16, String(tools.length));
check('all tools disabled', tools.every((t) => t.enabled === false));
check('all grants null (proposals are not grants)', tools.every((t) => t.grant === null));
for (const id of router.SEAM_TOOL_IDS) {
  check('seam tool registered: ' + id, !!router.getTool(id));
}

// Equipment metadata honesty.
const eq = router.listEquipment();
check('equipment for every tool', eq.length === tools.length);
check('cost UNKNOWN everywhere (never zero)', eq.every((e) => e.cost === 'UNKNOWN'));
check(
  'reliability UNKNOWN or recorded probe evidence',
  eq.every((e) => e.reliability === 'UNKNOWN' || /[Pp]robed|probe evidence/.test(e.reliability)),
);
check('risk UNKNOWN everywhere (no invented scores)', eq.every((e) => e.risk === 'UNKNOWN'));
check(
  'wallet seam NOT_CONNECTED',
  router.equipmentFor('wallet-watch-read').connected === 'NOT_CONNECTED',
);
check('unknown tool equipment null', router.equipmentFor('nope') === null);

// Actor profiles: capability != identity, truthful availability.
const star = router.capabilityProfile('star');
check('STAR proposed 16 tools', star.proposedTools.length === 16);
check('STAR available 0 until owner grants', star.availableTools.length === 0);
check('STAR unavailable = proposed', star.unavailableTools.length === 16);
const angel = router.capabilityProfile('angel');
check('Angel proposal-only note (RQ5)', /RQ5/.test(angel.note));
check('micro-worker lens encyclopedia only', router.capabilityProfile('micro-worker').knowledgeLens.join() === 'encyclopedia');
check(
  'worker proposals subset of principal (ceiling = parent)',
  router.ACTOR_TOOL_PROPOSALS.worker.every((id) => router.ACTOR_TOOL_PROPOSALS.principal.includes(id)),
);

// Ceilings: conservative defaults, mechanism enforced.
check('principal ceiling default 10', router.maxWorkersFor('principal') === 10);
check('worker ceiling default 3', router.maxWorkersFor('worker') === 3);
check('micro-worker ceiling 0', router.maxWorkersFor('micro-worker') === 0);
check('spawn within ceiling allowed', router.canSpawnWorker('principal', 9).allowed === true);
check('spawn at ceiling denied', router.canSpawnWorker('principal', 10).allowed === false);
check('micro-worker spawn denied', router.canSpawnWorker('micro-worker', 0).allowed === false);
let threw = false;
try { router.configureMaxWorkers({ 'micro-worker': 5 }); } catch { threw = true; }
check('micro-worker ceiling cannot be raised', threw);
router.configureMaxWorkers({ principal: 50 });
check('principal ceiling configurable to owner example 50', router.maxWorkersFor('principal') === 50);
router.configureMaxWorkers({ principal: 10 });

// Runtime enforcement: ungranted tool never executes.
const v1 = router.enforceToolUse({ kind: 'star' }, 'market-data-read', { text: 'read prices' });
check('ungranted seam tool does not execute', v1.execute === false, v1.decision.decision);
const v2 = router.enforceToolUse({ kind: 'angel', angelId: 'angel-michael' }, 'search', { text: 'search' });
check('Angel actor denied (RQ5)', v2.execute === false && v2.decision.decision === 'DENIED');
const v3 = router.enforceToolUse({ kind: 'worker', workerId: 'w1', parentPrincipalId: 'tribe-judah' }, 'wallet-watch-read', { text: 'read wallet' });
check('worker wallet read does not execute ungranted', v3.execute === false);
check('decisions logged with attribution', router.getDecisionLog().length >= 3);

// Panel source honesty.
const panel = readFileSync(path.join(ROOT, 'src/worlds/ToolsBoardPanel.tsx'), 'utf8');
check('panel heading present', panel.includes('TOOLS BOARD'));
check('panel 44px targets', panel.includes('min-h-[44px]'));
check('panel honesty line', panel.includes('REGISTRATION ≠ AUTHORIZATION'));
check('panel no red alert colour', !panel.includes('#FF3B30') && !panel.includes('#FF453A'));
const mount = readFileSync(path.join(ROOT, 'src/worlds/BotOperations-panels.tsx'), 'utf8');
check('panel mounted in BotPanelsSection', mount.includes('<ToolsBoardPanel />'));

finish(report());
