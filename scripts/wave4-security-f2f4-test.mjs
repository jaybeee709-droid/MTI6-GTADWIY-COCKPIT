// Wave4 SECURITY-F2F4 checker: F2-OPEN-1 remainder pin +
// GatePass hardening + F4 shadow proceed depth. Enforcement OFF,
// shadow only; F2-OPEN-1 is reported OPEN, never declared closed.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { installLocalStorageShim, loadBundled, makeChecks, WORKTREE } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const read = (p) => readFileSync(path.join(WORKTREE, p), 'utf8');
const { check, report } = makeChecks('Wave4 SECURITY-F2F4');
const NOW = 1_700_000_000_000;

/* --- GatePass hardening --- */
const b = await loadBundled('src/knowledge-gate-boundary.ts', 'kgb');
const allow = { verdictId: 'v-allow', verdict: 'ALLOW' };
const wd = { verdictId: 'v-wd', verdict: 'WOULD-DENY' };
check('live ALLOW pass passes once', b.requireGatePass(b.issueGatePass(allow, 'knowledge-systems', 'READ', NOW), 'knowledge-systems', 'READ', NOW + 1) === true);
const p1 = b.issueGatePass(allow, 'knowledge-systems', 'READ', NOW);
check('pass is frozen', Object.isFrozen(p1));
b.requireGatePass(p1, 'knowledge-systems', 'READ', NOW);
check('replay refused even after used-flag reset attempt', (() => { try { p1.used = false; } catch {} return b.requireGatePass(p1, 'knowledge-systems', 'READ', NOW) === false; })());
check('forged brand-shaped object refused', b.requireGatePass({ verdictId: 'v-allow', domain: 'knowledge-systems', verb: 'READ', issuedAtMs: NOW, used: false }, 'knowledge-systems', 'READ', NOW) === false);
check('copied pass refused (registry identity)', b.requireGatePass({ ...b.issueGatePass(allow, 'knowledge-systems', 'READ', NOW) }, 'knowledge-systems', 'READ', NOW) === false);
check('future-dated pass refused', b.requireGatePass(b.issueGatePass(allow, 'knowledge-systems', 'READ', NOW + 60_000), 'knowledge-systems', 'READ', NOW) === false);
check('NaN clock refused', b.requireGatePass(b.issueGatePass(allow, 'knowledge-systems', 'READ', NOW), 'knowledge-systems', 'READ', NaN) === false);
check('expired (>5s) refused, boundary 5s passes',
  b.requireGatePass(b.issueGatePass(allow, 'k', 'READ', NOW), 'k', 'READ', NOW + 5001) === false &&
  b.requireGatePass(b.issueGatePass(allow, 'k', 'READ', NOW), 'k', 'READ', NOW + 5000) === true);
check('WOULD-DENY (shadow) still issues, marked by verdict id',
  b.issueGatePass(wd, 'k', 'READ', NOW).verdictId === 'v-wd');
for (const [name, v] of [['DENY', { verdictId: 'v', verdict: 'DENY' }], ['malformed', null], ['empty id', { verdictId: '', verdict: 'ALLOW' }], ['unknown word', { verdictId: 'v', verdict: 'MAYBE' }]]) {
  let threw = false; try { b.issueGatePass(v, 'k', 'READ', NOW); } catch { threw = true; }
  check(`no pass issued for ${name} verdict`, threw);
}

/* --- F2-OPEN-1 remainder pin: exact importer set --- */
const surf = await loadBundled('src/knowledge-bypass-surface.ts', 'kbs');
function walk(dir) {
  return readdirSync(path.join(WORKTREE, dir)).flatMap((e) => {
    const rel = `${dir}/${e}`;
    return statSync(path.join(WORKTREE, rel)).isDirectory() ? walk(rel) : [rel];
  });
}
const importers = walk('src').filter((f) => /\.(ts|tsx)$/.test(f))
  .filter((f) => /from\s+['"][^'"]*encyclopedia-data['"]/.test(read(f))).sort();
const pinned = surf.KNOWLEDGE_DIRECT_IMPORTERS.map((i) => i.path).sort();
check('direct encyclopedia-data importer set == pin (new importer fails closed)',
  JSON.stringify(importers) === JSON.stringify(pinned), `live=${importers.join(',')} pin=${pinned.join(',')}`);
check('F2-OPEN-1 honestly OPEN with 2 workforce-remainder importers',
  surf.f2Open1State() === 'OPEN' && surf.f2Open1Remainder().length === 2 &&
  surf.f2Open1Remainder().every((i) => surf.isWorkforcePatternPath(i.path)));
check('unpinned workforce path classifies refuse; unpinned other needs ruling',
  surf.classifyKnowledgeImporter('src/workforce/new-bot.ts') === 'unpinned-workforce' &&
  surf.classifyKnowledgeImporter('src/screens/New.tsx') === 'unpinned' &&
  surf.classifyKnowledgeImporter('src/knowledge-layer.ts') === 'gated-home');
const kl = read('src/knowledge-layer.ts');
const adapters = ['encyclopediaChildren','encyclopediaSearchTitle','encyclopediaCounts','lendingStablecoins','lendingProtocols','lendingBorrowMorpho','lendingBorrowKamino','searchRecall','searchWeb','searchProjectKnowledge'];
check('10 adapters still module-private (adapter leg stays closed)',
  adapters.every((a) => !new RegExp(`^export (async )?function ${a}\\b`, 'm').test(kl)));
check('no prod src imports issueGatePass (receipt machinery not a live bypass)',
  walk('src').filter((f) => /\.(ts|tsx)$/.test(f) && f !== 'src/knowledge-gate-boundary.ts')
    .every((f) => !/issueGatePass/.test(read(f))));

/* --- F4 shadow proceed depth --- */
const ledger = await loadBundled('src/work-ledger.ts', 'wl');
const V = (verdict, shadow) => ({ verdict, shadow, rule: 'r', levelHeld: 'READ_WRITE', levelRequired: 'READ_WRITE', scopeMatch: 's', ownerGatedClass: null });
const d = ledger.shadowProceedDecision;
check('ALLOW proceeds, basis allow', d(V('ALLOW', false), false).proceeded === true && d(V('ALLOW', false), false).basis === 'allow');
check('WOULD-DENY without owner authorization does not proceed',
  d(V('WOULD-DENY', true), false).proceeded === false && d(V('WOULD-DENY', true), false).basis === 'would-deny-no-owner-authorization');
check('WOULD-DENY with owner authorization proceeds, basis recorded',
  d(V('WOULD-DENY', true), true).proceeded === true && d(V('WOULD-DENY', true), true).basis === 'would-deny-owner-authorized');
check('DENY never proceeds, even owner-authorized', d(V('DENY', false), true).proceeded === false && d(V('DENY', true), true).basis === 'deny-never-proceeds');
check('malformed/inconsistent verdicts fail closed',
  d(V('MAYBE', false), true).proceeded === false &&
  d(V('WOULD-DENY', false), true).basis === 'malformed-verdict-fail-closed' &&
  d(V('ALLOW', true), true).proceeded === false &&
  d(null, true).proceeded === false &&
  d(V('WOULD-DENY', true), 'yes').proceeded === false);
check('mayProceedWhileUnenforced wrapper agrees', ledger.mayProceedWhileUnenforced(V('WOULD-DENY', true), true) === true && ledger.mayProceedWhileUnenforced(V('DENY', false), true) === false);
check('evaluateLedgerWrite never returns DENY while enforcement OFF (shadow vocabulary)',
  ['owner','star','angel','worker','micro-worker','tribe-principal','supervisor','bogus'].every((k) =>
    ['create','approve','transition'].every((a) => ledger.evaluateLedgerWrite({ actorKind: k, actorId: 'x', action: a, workId: null, scopeId: null, ownerAuthorized: false }).verdict !== 'DENY')));
const store = read('src/work-ledger-store.ts');
check('store records proceedBasis on every shadow write (3 paths)',
  (store.match(/decision\.basis/g) || []).length === 3 && store.includes('proceedBasis'));
check('enforcement stays OFF wording; no live fetch added in touched modules',
  ['src/knowledge-gate-boundary.ts','src/knowledge-bypass-surface.ts'].every((f) => !/\bfetch\(/.test(read(f))) &&
  read('src/knowledge-bypass-surface.ts').includes('enforcement OFF'));

console.log('PARKED F2-OPEN-1-REMAINDER: mission-executors.ts + worker-runtime-core.ts direct source imports OPEN; owner surfaces allowlisted by name. Closing needs Daniel ruling / routing via gate.');
report();
