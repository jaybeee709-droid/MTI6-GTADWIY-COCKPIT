// Workforce Capability Registry test (Workstream D, PLAN §11).
//
// - Ladder 8 levels, Level 8 → OWNER_ONLY; draw-from-registry
//   (no hard-coded provider resolves); entry without permission
//   class not drawable; retirement preserves history; DeepSeek
//   registration refused; provider died/went-paid marks the entry
//   and falls back.
//
// Run:  node scripts/workforce-capability-test.mjs
// Exit code 0 = every check passed; 1 = at least one failed.

import {
  installLocalStorageShim,
  loadBundled,
  makeChecks,
  finish,
  freshPorts,
} from './workforce-test-helpers.mjs';

installLocalStorageShim();

const ports = await loadBundled('src/workforce/ports.ts', 'ports');
const caps = await loadBundled('src/workforce/capability-registry.ts', 'capability-registry');

const { check, report } = makeChecks('workforce-capability');
const { ledger, audit } = freshPorts(ports);
const registry = caps.createCapabilityRegistry({ ledger, audit });

check('ladder has 8 levels in order', JSON.stringify(caps.CAPABILITY_LADDER) === JSON.stringify([
  'Observe', 'Research', 'Analyze', 'Create', 'Operate', 'Coordinate', 'Automate', 'Owner-Gated Execution',
]));
check('Level 8 maps to OWNER_ONLY', caps.LADDER_LEVEL_8_PERMISSION === 'OWNER_ONLY');
check('Level 8 permission is OWNER_ONLY (Daniel only)', caps.ladderLevelPermission('Owner-Gated Execution') === 'OWNER_ONLY');
check('Levels 1–7 are capability only, never a permission', caps.ladderLevelPermission('Automate') === 'CAPABILITY_ONLY');
check('Registry starts empty — no provider picked', registry.listCapabilities().length === 0);

const registered = registry.registerCapability({
  name: 'code-generation', category: 'Development Platforms',
  description: 'Generate code drafts for review.',
  owner: 'Joseph Forge → GitHub Tools', usedBy: ['joseph'],
  permissionClass: 'READ_WRITE', ladderLevel: 'Create',
  costQuotaShape: 'estimate — no measured spend',
  provenance: { source: 'capability-registry', sourceRef: 'map', note: 'test entry' },
  registeredBy: 'owner',
});
check('registration succeeds with owner + permission class + ladder', registered.entry !== null && registered.error === null);
check('registered entry starts UNKNOWN health (not assumed)', registered.entry.measuredHealth === 'UNKNOWN');
check('registration without an owner is refused', registry.registerCapability({
  name: 'x', category: 'Tools', description: 'x', owner: '', usedBy: [],
  permissionClass: 'READ', ladderLevel: 'Observe', costQuotaShape: '',
  provenance: { source: '', sourceRef: '', note: '' }, registeredBy: 'owner',
}).error !== null);
check('DeepSeek registration is refused (REVOKED)', registry.registerCapability({
  name: 'deepseek-chat', category: 'AI Providers', description: 'DeepSeek chat',
  owner: 'nobody', usedBy: [], permissionClass: 'READ', ladderLevel: 'Research',
  costQuotaShape: '', provenance: { source: 'deepseek', sourceRef: '', note: '' }, registeredBy: 'owner',
}).error !== null);

const noClass = registry.registerCapability({
  name: 'unclassified-tool', category: 'Tools', description: 'No permission class.',
  owner: 'Gad Foundation → Server Tools', usedBy: ['gad'],
  permissionClass: null, ladderLevel: 'Observe', costQuotaShape: '',
  provenance: { source: 'test', sourceRef: '', note: '' }, registeredBy: 'owner',
});
check('entry without permission class is registered but not drawable',
  noClass.entry !== null && registry.isDrawable(noClass.entry).drawable === false);
check('draw-from-registry resolves by category + capability', (() => {
  const r = registry.resolveCapability('Development Platforms', 'code-generation');
  return r.outcome === 'RESOLVED' && r.chosen?.name === 'code-generation';
})());
check('resolution over an empty category is BLOCKED with the capability named', (() => {
  const r = registry.resolveCapability('AI Providers', 'no-such-model');
  return r.outcome === 'BLOCKED' && r.reason.includes('not registered');
})());
check('resolution never resolves a provider name', (() => {
  const r = registry.resolveCapability('Development Platforms', 'openrouter');
  return r.outcome === 'BLOCKED';
})());
check('undrawable entry blocks resolution with the reason named', (() => {
  const r = registry.resolveCapability('Tools', 'unclassified-tool');
  return r.outcome === 'BLOCKED' && r.reason.includes('not drawable');
})());

const marked = registry.markProviderStatus(registered.entry.id, 'WENT_PAID', 'owner');
check('provider went-paid marks the entry', marked.entry.providerStatus === 'WENT_PAID');
check('went-paid entry is not drawable (fall back, never break silently)', registry.isDrawable(marked.entry).drawable === false);
const retired = registry.retireCapability(registered.entry.id, 'Provider went paid; entry retired.', 'owner');
check('retirement succeeds', retired.entry !== null && retired.error === null);
check('retirement preserves history', retired.entry.history.length >= 2 && retired.entry.lifecycle === 'RETIRED');
check('retired entry is not drawable', registry.isDrawable(retired.entry).drawable === false);
check('retirement is recorded in the audit port', audit.entries.some((e) => e.action === 'WORKFORCE_REGISTRY_CHANGE'));

finish(report());
