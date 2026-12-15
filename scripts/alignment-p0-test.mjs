// Alignment P0 pins (2026-12-15): DEX58 render-derived honesty,
// Tool Router registration coverage, KL adapter de-export +
// bot-knowledge gated read, worker projection/orphan bucket.
// Run: node scripts/alignment-p0-test.mjs
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
installLocalStorageShim();
const { check, report } = makeChecks('alignment-p0');

// DEX58: 53 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg = 58
const covMod = await loadBundled('src/workspace-structured-panels.ts', 'align-cov');
const cov = covMod.workspacePanelCoverage();
check('DEX58 breakdown sums to 58', cov.live === 53 && cov.structured === 2 &&
  cov.gatedOrNoFeed === 3 && cov.noLiveLeg === 0 &&
  cov.live + cov.structured + cov.gatedOrNoFeed + cov.noLiveLeg === cov.total,
  JSON.stringify(cov));
const part = covMod.dex58Partition();
check('gated/no-feed = ai-compute/modular/cex-intelligence',
  ['ai-compute', 'modular'].every((id) => part.seats.GATED.includes(id)) &&
  part.seats.NO_FEED.join() === 'cex-intelligence');
check('no-live-leg empty; options live on Deribit leg',
  part.seats.NO_LIVE_LEG.length === 0 && part.seats.LIVE_LEG.includes('options'));
const dex = await loadBundled('src/dex58-immersive.ts', 'align-dex');
check('screen states honest', dex.dex58ScreenState('ai-compute') === 'GATED_OR_NO_FEED' &&
  dex.dex58ScreenState('options') === 'LIVE_PANEL' &&
  dex.dex58ScreenState('globe') === 'STRUCTURED' &&
  dex.dex58ScreenState('markets-assets') === 'LIVE_PANEL');

// Tool Router: 16 registered incl. earnings-live/globe/browser-fetch
const router = await loadBundled('src/tool-router.ts', 'align-router');
const tools = router.listTools();
check('16 tools registered, all disabled grant-null', tools.length === 16 &&
  tools.every((t) => t.enabled === false && t.grant === null), String(tools.length));
for (const id of ['earnings-live-read', 'globe-read', 'browser-fetch']) {
  check('seam registered: ' + id, !!router.getTool(id));
}

// KL: adapters de-exported; bot-knowledge reads through gate
const kl = readFileSync(path.join(ROOT, 'src/knowledge-layer.ts'), 'utf8');
check('KL adapters not exported', !/^export (async )?function (encyclopediaById|lendingYields|searchNavigation|lendingBorrow)\b/m.test(kl));
const bk = readFileSync(path.join(ROOT, 'src/bot-knowledge.ts'), 'utf8');
check('bot-knowledge gated, no direct counts import',
  bk.includes('knowledgeReadSync') && !bk.includes("from './encyclopedia-data'"));
// Guard: workforce/STAR/bot files must not import raw indexes.
// Documented exceptions (owner ruling owed): mission-executors,
// worker-runtime-core (full-index audit walks), star entity reads
// (no KL entity domain), command-console existence check.
const guarded = ['src/bot-knowledge.ts', 'src/runtime-core.ts', 'src/worker-adapter.ts'];
for (const f of guarded) {
  const text = readFileSync(path.join(ROOT, f), 'utf8');
  check(f + ' no raw ENCYCLOPEDIA_INDEX/ENTITY_UNIVERSE import',
    !/ENCYCLOPEDIA_INDEX|ENTITY_UNIVERSE/.test(text));
}

// Worker projection + orphan bucket
const adapter = await loadBundled('src/worker-adapter.ts', 'align-adapter');
const base = {
  workerId: 'w1', canonicalName: 'Solomon', parentPrincipalId: 'tribe-judah',
  parentWorkerId: null, missionId: 'm1', autonomyLevel: 'MANUAL',
  deterministic: true, archiveOnly: true, permissions: ['READ_ONLY'],
  toolGrants: [], maxWorkers: 0, lifecycle: 'ACTIVE',
  lastHeartbeatAt: null, createdAt: '2026-12-15T00:00:00Z',
  updatedAt: '2026-12-15T00:00:00Z', archivedAt: null, archiveReason: null, history: [],
};
const proj = adapter.projectWorkers([
  base,
  { ...base, workerId: 'w2', canonicalName: 'Orphan', parentPrincipalId: 'tribe-dan-unknown' },
  { ...base, workerId: 'w3', canonicalName: 'NoMission', missionId: '' },
]);
check('projection records = workers', proj.records.length === 3);
check('orphans bucketed visibly (2)', proj.orphaned.length === 2, JSON.stringify(proj.orphaned));
check('alias pairs equal in projection', proj.records[0].parentPrincipalId === proj.records[0].parentTribeId &&
  proj.records[0].tools.join() === proj.records[0].toolAssignments.join());
const botops = readFileSync(path.join(ROOT, 'src/worlds/BotOperations-registry.tsx'), 'utf8');
check('BotOps registry no hardcoded workers: []', !botops.includes('workers: []'));

report();
finish('alignment-p0');
