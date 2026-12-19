// DEX58 flip intel (2026-12-19 lane): five shown components per
// gated/no-feed seat, no single score, UNKNOWN never zero,
// PROPOSED_NOT_ASSIGNED, execution DISABLED, counts unchanged.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, installLocalStorageShim, WORKTREE } from './workforce-test-helpers.mjs';
installLocalStorageShim();

const m = await loadBundled('src/dex58-flip-intel.ts', 'dex58-flip-intel');
const { check, report } = makeChecks('DEX58 flip intel');
const IDS = ['ai-compute', 'modular', 'cex-intelligence'];

for (const id of IDS) {
  const i = m.dex58FlipIntelFor(id);
  check(`${id} five components present`, !!i &&
    [i.evidence, i.coverage, i.sourceRisk, i.flipRisk].every((s) => s.trim().length > 0) &&
    i.assignment === 'PROPOSED_NOT_ASSIGNED');
  check(`${id} prepare-only, ruling owed`, i.execution === 'DISABLED' &&
    i.canExecute === false && i.rulingOwed === true);
  check(`${id} UNKNOWN kept, no numeric score`, /UNKNOWN/.test(i.sourceRisk) &&
    !Object.values(i).some((v) => typeof v === 'number'));
}
check('non-gated seat has no flip intel', m.dex58FlipIntelFor('options') === null &&
  m.dex58FlipIntelFor('nope') === null);
check('violations empty', m.dex58FlipIntelViolations().length === 0,
  m.dex58FlipIntelViolations().join(','));

const src = readFileSync(path.join(WORKTREE, 'src/dex58-flip-intel.ts'), 'utf8');
check('source has no fetch/key/sign/order surface',
  !/fetch\(|api[_-]?key|signTransaction|placeOrder|privateKey/i.test(src));
const panel = readFileSync(path.join(WORKTREE, 'src/screens/Dex58GatedLegPanel.tsx'), 'utf8');
check('panel renders intel strip, counts line unchanged',
  /FlipIntelStrip/.test(panel) && /53\+2\+3\+0/.test(panel) &&
  /NO SINGLE SCORE/.test(panel));

report();
