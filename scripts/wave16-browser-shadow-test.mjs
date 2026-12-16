// Wave16 Browser Stage0 shadow: credential-free records (nested),
// sanitized recorded URLs, REFUSED_NOT_STAGE_0 intact, no live fetch.
import { installLocalStorageShim, loadBundled, makeChecks, finish, freshPorts } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = () => { fetchCalls += 1; throw new Error('TRIPWIRE live fetch'); };
const ports = await loadBundled('src/workforce/ports.ts', 'w16-ports');
const B = await loadBundled('src/workforce/browser-manager.ts', 'w16-browser');
const { check, report } = makeChecks('wave16-browser-shadow');
const REPO = 'jaybeee709-droid/MTI6-GTADWIY-COCKPIT';
const GOOD = `https://github.com/${REPO}/tree/development/README.md`;
const honest = { allowed: false, verdict: 'WOULD_ALLOW', mode: 'SHADOW_OBSERVE', execution: 'WITHHELD_SHADOW', refusalCode: null, fetchPlan: null, reason: 'shadow', recordedUrl: GOOD };
const denyRec = { allowed: false, verdict: 'WOULD_DENY', mode: 'SHADOW_OBSERVE', execution: 'REFUSED', refusalCode: 'REFUSED_NOT_STAGE_0', fetchPlan: null, reason: 'not stage 0' };
const clean = B.auditBrowserShadowCredentialFree([honest, denyRec]);
check('honest records credential-free, Stage0 shadow', clean.violations.length === 0 && clean.credentialFree && clean.stage === 'STAGE_0_SHADOW' && clean.liveFetch === false, clean.violations.join(';'));
check('REFUSED_NOT_STAGE_0 intact in vocabulary', clean.refusedNotStage0Intact === true);
const secret = 'ghp_' + 'A'.repeat(24);
const forged = B.auditBrowserShadowCredentialFree([
  { ...honest, headers: { Authorization: 'Bearer x' } },
  { ...honest, session: { cookie: 'a=b' } },
  { ...honest, reason: `leaked ${secret}` },
  { ...honest, recordedUrl: `${GOOD}?token=abc#frag` },
  { ...denyRec, nested: [{ apiKey: 'x' }] },
]);
check('nested credential fields named', forged.violations.filter((v) => v.includes('credential-field')).length >= 3, forged.violations.join(';'));
check('secret-shaped string named, value never echoed', forged.violations.some((v) => v.includes('secret-shaped')) && !JSON.stringify(forged.violations).includes(secret));
check('unsanitized recorded URL named', forged.violations.some((v) => v.includes('recorded-url-not-sanitized')));
check('forged batch not credential-free', forged.credentialFree === false);
// Gate still refuses Stage1/2 scope with REFUSED_NOT_STAGE_0, withheld.
const base = { actor: { kind: 'owner', id: 'owner', verifiedIdentity: false }, missionWorkId: 'work-1', missionApproved: true, missionNamesThisFetch: true, url: GOOD, scope: { actor: 'owner', toolSet: ['browser-fetch', 'sign-in'], accessKinds: ['READ'], missionBinding: 'work-1', notBefore: null, notAfter: null, revoked: false }, counters: { missionFetchesThisHour: 0, actorFetchesToday: 0, hostFetchesThisHour: 0 }, question: 'What does it say?' };
const { permission } = freshPorts(ports);
B.enableBrowserFetchClass(B.BROWSER_FETCH_SHADOW_GRANT);
const g = B.runBrowserFetchGate(base, permission);
check('sign-in scope => WOULD_DENY REFUSED_NOT_STAGE_0, allowed=false', g.verdict === 'WOULD_DENY' && g.refusalCode === 'REFUSED_NOT_STAGE_0' && g.allowed === false);
check('Stage1/2 vocabulary still absent', B.STAGE_1_2_ABSENT.includes('SIGN_IN') && B.STAGE_1_2_ABSENT.includes('SUBMIT_FORM'));
check('fetch tripwire exactly 0', fetchCalls === 0);
finish(report());
