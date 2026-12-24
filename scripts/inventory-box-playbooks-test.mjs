/* Inventory box playbooks: 12/12 boxes + 10/10 gaps filled,
   derived from inventory-dashboard so counts cannot drift. */
import { readFileSync } from 'node:fs';
import { buildSync } from 'esbuild';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const bundle = (entry) => buildSync({
  entryPoints: [new URL(`../${entry}`, import.meta.url).pathname],
  bundle: true, format: 'esm', write: false, logLevel: 'silent',
}).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(bundle('src/inventory-box-playbooks.ts'))}`);
const dash = await import(`data:text/javascript,${encodeURIComponent(bundle('src/inventory-dashboard.ts'))}`);

const counts = m.inventoryBoxPlaybookCounts();
check('12/12 boxes, 10/10 gaps, complete, validator clean',
  counts.boxes === 12 && counts.sections === 12 && counts.boxesCovered === 12 &&
  counts.gaps === 10 && counts.gapQueue === 10 && counts.gapsCovered === 10 &&
  counts.complete === true && m.validateInventoryBoxPlaybooks().length === 0,
  JSON.stringify({ counts, bad: m.validateInventoryBoxPlaybooks() }));
check('box ids match sections exactly, in order (derived, no drift)',
  JSON.stringify(m.INVENTORY_BOX_PLAYBOOKS.map((p) => p.sectionId)) ===
  JSON.stringify(dash.INVENTORY_SECTIONS.map((s) => s.id)));
check('gap ids match gap queue exactly, in order (derived, no drift)',
  JSON.stringify(m.INVENTORY_GAP_PLAYBOOKS.map((p) => p.gapId)) ===
  JSON.stringify(dash.INVENTORY_GAP_QUEUE.map((g) => g.id)));
check('every box filled: job, >=4 steps, >=3 checks, >=3 never, >=2 escalate, >=2 evidence, next action',
  m.INVENTORY_BOX_PLAYBOOKS.every((p) =>
    p.botJob.trim() && p.nextSmartAction.trim() &&
    p.smartSteps.length >= 4 && p.checksBeforeActing.length >= 3 &&
    p.neverDo.length >= 3 && p.escalateToOwnerWhen.length >= 2 &&
    p.successEvidence.length >= 2 &&
    [...p.smartSteps, ...p.checksBeforeActing, ...p.neverDo,
     ...p.escalateToOwnerWhen, ...p.successEvidence].every((x) => x.trim())));
check('smart steps ordered (numbered 1..n)',
  m.INVENTORY_BOX_PLAYBOOKS.every((p) =>
    p.smartSteps.every((s, i) => s.startsWith(`${i + 1}. `))));
check('honestState carried verbatim from section truth, assignedBot/source/total carried',
  m.INVENTORY_BOX_PLAYBOOKS.every((p) => {
    const s = dash.INVENTORY_SECTIONS.find((x) => x.id === p.sectionId);
    return p.honestState === s.truth && p.assignedBot === s.assignedBot &&
      p.source === s.source && p.total === s.total && p.label === s.label;
  }));
check('every gap filled: >=3 prep steps, >=2 never, owner decision carried (or none)',
  m.INVENTORY_GAP_PLAYBOOKS.every((p) => {
    const g = dash.INVENTORY_GAP_QUEUE.find((x) => x.id === p.gapId);
    return p.botPrepSteps.length >= 3 && p.neverDo.length >= 2 &&
      p.botPrepSteps.every((x) => x.trim()) && p.neverDo.every((x) => x.trim()) &&
      p.ownerDecisionNeeded === (g.ownerStep ?? 'none') &&
      p.assignment === g.assignment && p.state === 'PROPOSED_NOT_ASSIGNED';
  }));
check('exactly one gap needs no owner decision (ccc-docs-drift)',
  m.INVENTORY_GAP_PLAYBOOKS.filter((p) => p.ownerDecisionNeeded === 'none')
    .map((p) => p.gapId).join() === 'ccc-docs-drift');
check('execution DISABLED, canExecute false, guaranteedProfit false everywhere',
  [...m.INVENTORY_BOX_PLAYBOOKS, ...m.INVENTORY_GAP_PLAYBOOKS].every((p) =>
    p.execution === 'DISABLED' && p.canExecute === false &&
    p.guaranteedProfit === false));
const authored = JSON.stringify([
  ...m.INVENTORY_BOX_PLAYBOOKS.map(({ honestState, total, ...rest }) => rest),
  ...m.INVENTORY_GAP_PLAYBOOKS,
]);
check('no live/verified overclaim in authored playbook text',
  !/verified live|guaranteed (profit|return|income)|never losing|is live now|currently live|risk[- ]free/i.test(authored));
check('source derives from dashboard (imports, no hardcoded section list)',
  read('src/inventory-box-playbooks.ts').includes("from './inventory-dashboard'") &&
  read('src/inventory-box-playbooks.ts').includes('INVENTORY_SECTIONS.map') &&
  read('src/inventory-box-playbooks.ts').includes('INVENTORY_GAP_QUEUE.map'));
check('no fetch/credential/execution surface in source',
  !/fetch\(|type="password"|canExecute:\s*true|execution:\s*'ENABLED'/i
    .test(read('src/inventory-box-playbooks.ts')));
console.log(`\ninventory-box-playbooks: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
