// Structured-7 immersive focus environments (2026-12-13).
// Verifies: exactly the 7 structured screens get an environment,
// gated seats stay OWNER_GATED with an owner-decision unlock,
// no layer claims LIVE, accents never green/red, presenter
// notes name the canonical assignment + STAR, related screens
// come from recorded joins, dock pin rule is sound, and the
// panel source carries dock/pin/resize + 44px + reduced motion.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, installLocalStorageShim, WORKTREE } from './workforce-test-helpers.mjs';
installLocalStorageShim();

const {
  STRUCTURED_IMMERSIVE, structuredImmersiveFor, structuredImmersiveViolations,
  relatedScreensFor, toggleDockPin, STRUCTURED_DOCK_LAYERS, STAR_VIOLET,
} = await loadBundled('src/structured-immersive.ts', 'structured-immersive');
const { structuredPanelFor, workspacePanelCoverage } =
  await loadBundled('src/workspace-structured-panels.ts', 'workspace-structured-panels-immersive');

const { check, report } = makeChecks('Structured-7 immersive');
const cov = workspacePanelCoverage();
check('counts stay distinct 51 live + 7 structured = 58',
  cov.live === 51 && cov.structured === 7 && cov.total === 58, JSON.stringify(cov));
check('exactly the 7 structured ids have environments',
  JSON.stringify(Object.keys(STRUCTURED_IMMERSIVE).sort()) ===
  JSON.stringify(['encyclopedia', 'gamefi', 'globe', 'identity', 'opportunities', 'risk', 'socialfi']));
check('live workspace has no structured environment', structuredImmersiveFor('lending') === null);
check('kept-A gated seats OWNER_GATED + owner-decision unlock',
  ['identity', 'gamefi', 'socialfi'].every((id) =>
    structuredPanelFor(id).state === 'OWNER_GATED' &&
    STRUCTURED_IMMERSIVE[id].unlock.kind === 'OWNER_DECISION' &&
    /Daniel/.test(STRUCTURED_IMMERSIVE[id].unlock.gate)));
check('recorded-only four stay RECORDED_ONLY',
  ['globe', 'opportunities', 'risk', 'encyclopedia'].every((id) =>
    structuredPanelFor(id).state === 'RECORDED_ONLY'));
check('no depth layer claims LIVE, each screen >=3 layers',
  Object.values(STRUCTURED_IMMERSIVE).every((e) =>
    e.depthLayers.length >= 3 && e.depthLayers.every((l) => l.state !== 'LIVE')));
check('accents never green/red, STAR violet is the supervisor colour',
  STAR_VIOLET === '#8B5CFF' &&
  Object.values(STRUCTURED_IMMERSIVE).every((e) =>
    !/^#(32d74b|ff3b30|e5484d|ff0000)$/i.test(e.accent)));
check('presenter note names assignment principal + STAR',
  Object.values(STRUCTURED_IMMERSIVE).every((e) =>
    e.presenterNote.includes(structuredPanelFor(e.workspaceId).tribe) &&
    e.presenterNote.includes('STAR')));
check('every unlock names its gate + steps',
  Object.values(STRUCTURED_IMMERSIVE).every((e) =>
    e.unlock.gate.trim().length > 20 && e.unlock.steps.length >= 2));
check('related screens recorded-join based, never self',
  Object.keys(STRUCTURED_IMMERSIVE).every((id) => {
    const rel = relatedScreensFor(id);
    return rel.length > 0 && rel.every((r) => r.id !== id && r.basis.trim());
  }));
check('gated seat related basis is honest group peer (no majors)',
  relatedScreensFor('identity').every((r) => /registry group|backbone major/.test(r.basis)));
check('dock has 4 sub-layers', STRUCTURED_DOCK_LAYERS.length === 4);
check('pin toggles without duplicates, unknown layer refused',
  JSON.stringify(toggleDockPin([], 'mission')) === '["mission"]' &&
  JSON.stringify(toggleDockPin(['mission'], 'mission')) === '[]' &&
  JSON.stringify(toggleDockPin(['mission'], 'nope')) === '["mission"]');
check('honesty guard clean', structuredImmersiveViolations().length === 0,
  structuredImmersiveViolations().join(','));

const panel = readFileSync(path.join(WORKTREE, 'src/screens/WorkspaceStructuredPanel.tsx'), 'utf8');
check('panel renders focus environment + dock + pin + resize',
  /STRUCTURED FOCUS ENVIRONMENT/.test(panel) && /PIN LAYER/.test(panel) &&
  /Resize sub-layer dock/.test(panel) && /sessionStorage/.test(panel));
check('panel 44px targets + reduced motion + no green absence',
  (panel.match(/min-h-\[44px\]/g) ?? []).length >= 4 &&
  /motion-reduce:transition-none/.test(panel) && !/#32D74B/i.test(panel));
check('panel keeps honest footer, no execution/signing claim',
  /UNKNOWN IS NEVER ZERO/.test(panel) && /EXECUTION DISABLED/.test(panel));
report();
