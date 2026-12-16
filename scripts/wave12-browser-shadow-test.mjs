// Wave12 Browser Stage0 shadow depth: no live fetch (tripwire),
// REFUSED_NOT_STAGE_0 for Stage1/2 scope, path-param/range/tag
// refusals, shadow-record audit, freshness honesty.
import { installLocalStorageShim, loadBundled, makeChecks, finish, freshPorts } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = () => { fetchCalls += 1; throw new Error('TRIPWIRE live fetch'); };
const ports = await loadBundled('src/workforce/ports.ts', 'w12-ports');
const B = await loadBundled('src/workforce/browser-manager.ts', 'w12-browser');
const { check, report } = makeChecks('wave12-browser-shadow');
const REPO = 'jaybeee709-droid/MTI6-GTADWIY-COCKPIT';
const GOOD = `https://github.com/${REPO}/tree/development/README.md`;
const base = { actor: { kind: 'owner', id: 'owner', verifiedIdentity: false }, missionWorkId: 'work-1', missionApproved: true, missionNamesThisFetch: true, url: GOOD, scope: { actor: 'owner', toolSet: ['browser-fetch'], accessKinds: ['READ'], missionBinding: 'work-1', notBefore: null, notAfter: null, revoked: false }, counters: { missionFetchesThisHour: 0, actorFetchesToday: 0, hostFetchesThisHour: 0 }, question: 'What does it say?' };
const { permission } = freshPorts(ports);
B.enableBrowserFetchClass(B.BROWSER_FETCH_SHADOW_GRANT);
const gate = (over) => B.runBrowserFetchGate({ ...base, ...over }, permission);
check('good shape WOULD_ALLOW, allowed=false, withheld', (() => { const g = gate({}); return g.verdict === 'WOULD_ALLOW' && g.allowed === false && g.execution === 'WITHHELD_SHADOW'; })());
for (const tool of ['navigate', 'click', 'type', 'sign-in', 'submit', 'write', 'browser-session']) {
  const g = gate({ scope: { ...base.scope, toolSet: ['browser-fetch', tool] } });
  check(`Stage1/2 scope tool ${tool} => REFUSED_NOT_STAGE_0`, g.verdict === 'WOULD_DENY' && g.refusalCode === 'REFUSED_NOT_STAGE_0' && g.allowed === false);
}
const gKind = gate({ scope: { ...base.scope, accessKinds: ['READ', 'WRITE'] } });
check('WRITE access kind => REFUSED_NOT_STAGE_0', gKind.refusalCode === 'REFUSED_NOT_STAGE_0');
for (const [name, url] of [
  ['path param', `https://github.com/${REPO}/tree/development;x/README.md`],
  ['compare range to main', `https://github.com/${REPO}/compare/development...main`],
  ['range segment', `https://github.com/${REPO}/tree/main..development`],
  ['tag archive', `https://github.com/${REPO}/archive/refs/tags/v1.zip`],
  ['main tree', `https://github.com/${REPO}/tree/main/README.md`],
]) {
  const c = B.checkBrowserFetchUrl(url);
  check(`${name} refused`, c.ok === false && typeof c.code === 'string');
}
check('development raw still in allowlist shape', B.checkBrowserFetchUrl(`https://raw.githubusercontent.com/${REPO}/development/README.md`).ok === true);
const capBad = B.capFetchReturn('hello', GOOD, 'work-1', 'q?', NaN);
check('invalid fetchedAt => UNKNOWN freshness, never LIVE', capBad.provenance.freshness === 'UNKNOWN' && capBad.provenance.fetchedAt === 0 && capBad.provenance.truth === 'UNVERIFIED');
const capFuture = B.capFetchReturn('hello', GOOD, 'work-1', 'q?', Date.now() + 86_400_000);
check('future fetchedAt => UNKNOWN freshness', capFuture.provenance.freshness === 'UNKNOWN');
const honest = { allowed: false, verdict: 'WOULD_ALLOW', mode: 'SHADOW_OBSERVE', execution: 'WITHHELD_SHADOW', refusalCode: null, fetchPlan: null, reason: 'shadow' };
const denyRec = { allowed: false, verdict: 'WOULD_DENY', mode: 'SHADOW_OBSERVE', execution: 'REFUSED', refusalCode: 'REFUSED_NOT_STAGE_0', fetchPlan: null, reason: 'not stage 0' };
check('honest shadow records audit clean, liveFetch false', (() => { const a = B.auditBrowserShadowRecords([honest, denyRec]); return a.violations.length === 0 && a.liveFetch === false && a.checked === 2; })());
const forged = B.auditBrowserShadowRecords([
  { ...honest, allowed: true }, { ...honest, fetchPlan: { url: GOOD } },
  { ...honest, execution: 'LIVE' }, { ...denyRec, refusalCode: 'WHATEVER' },
  { ...honest, refusalCode: 'REFUSED_QUOTA' }, 'junk',
]);
check('forged shadow records named', forged.violations.length >= 6, forged.violations.join(';'));
check('Stage1/2 vocabulary still absent', B.STAGE_1_2_ABSENT.includes('SIGN_IN') && B.STAGE_1_2_ABSENT.includes('SUBMIT_FORM'));
check('fetch tripwire exactly 0', fetchCalls === 0);
finish(report());
