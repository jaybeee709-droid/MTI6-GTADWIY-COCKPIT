// Knowledge gate refusal parity: the shared gate core
// (packages/knowledge-data/src/knowledge-gate.ts) must produce
// the web gate's verdicts. Web re-points to this core with its
// Angel registry as hooks; mobile passes no rows/hooks.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const gate = await loadBundled('packages/knowledge-data/src/knowledge-gate.ts', 'knowledge-gate');
const web = await loadBundled('src/knowledge-layer.ts', 'knowledge-layer');
const { check, report } = makeChecks('knowledge-gate-parity');
const req = (actor, domain, query = { kind: 'counts' }) => ({ actor, domain, query, by: 'owner' });
const cases = [
  ['star encyclopedia ALLOWED', req(gate.STAR_ACTOR, 'encyclopedia')],
  ['star financialExecution DENIED', req(gate.STAR_ACTOR, 'financialExecution', { kind: 'none' })],
  ['unknown principal DENIED', req({ kind: 'principal', principalId: 'nope' }, 'encyclopedia')],
  ['resourceEngine NOT_CONNECTED', req(gate.STAR_ACTOR, 'resourceEngine', { kind: 'status' })],
  ['unregistered NOT_REGISTERED', req(gate.STAR_ACTOR, 'settings')],
  ['laundering unknown beneficiary DENIED', { ...req(gate.STAR_ACTOR, 'encyclopedia'), onBehalfOf: 'nope' }],
];
for (const [name, r] of cases) {
  const a = gate.checkAccess(r, {});
  const b = web.checkAccess(r, {});
  check(name, a.verdict === b.verdict && (a.axis ?? '') === (b.axis ?? '') && (a.reason ?? '') === (b.reason ?? ''), `${a.verdict}/${b.verdict}`);
}
check('secret-shaped refused', gate.findSecretShapedKey({ a: { apiKey: 'x' } }) === 'apiKey');
check('tokenAddress not secret', gate.findSecretShapedKey({ tokenAddress: '0x1' }) === null);
finish(report);
