// Wave15 lane F — Settings/owner-lock/ScreenLock agreement census.
// Preference != actual; ACTIVE only when held; locks never conflated.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const M = await loadBundled('src/settings-lock-depth15.ts', 'w15-settings');
const H = await loadBundled('src/settings-lock-honesty.ts', 'w15-settings-base');
const { check, report } = makeChecks('wave15-settings-lock');
const c = M.settingsLockDepthCensus();
console.log('settings census:', JSON.stringify(c));
check('screen combos 60 partition', c.screenCombos===60 && Object.values(c.byAgreement).reduce((n,x)=>n+x,0)===60);
check('owner combos 48 partition', c.ownerCombos===48 && c.ownerConsistent+c.ownerContradictory===48);
check('unknown preference half', c.byAgreement.UNKNOWN_PREFERENCE===30);
check('agree awake/sleep present', c.byAgreement.AGREE_AWAKE>0 && c.byAgreement.AGREE_SLEEP_ALLOWED>0);
check('divergent buckets present', c.byAgreement.DIVERGENT_HELD>0 && c.byAgreement.DIVERGENT_RELEASED>0 && c.byAgreement.DENIED_OR_UNSUPPORTED>0);
check('null agreement unknown', M.wakeAgreement(null)==='UNKNOWN_PREFERENCE');
check('violations empty', M.settingsLockDepth15Violations().length===0, M.settingsLockDepth15Violations().join(','));
check('wave11 census still 48', H.ownerLockInputCensus().total===48);
finish(report());
