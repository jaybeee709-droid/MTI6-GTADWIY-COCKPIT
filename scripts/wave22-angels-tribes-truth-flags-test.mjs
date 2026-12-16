// Wave22 Angels/Tribes truth flags: Manasseh/Runtime flag-only,
// approval/seat is not activity, relayed claims named.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const P = await loadBundled('src/principal-registry.ts', 'w22-principal');
const T = await loadBundled('src/workforce-truth.ts', 'w22-truth-flags');
const { check, report } = makeChecks('wave22-angels-tribes-truth-flags');
const audit = P.angelsTribesTruthFlagAudit();
check('derived census 12 seats / 7 approved INTACT', audit.tribeSeats === 12 && audit.angelsApproved === 7 && audit.integrity === 'INTACT', audit.violations.join(';'));
check('code record: Manasseh 1 seat, Dan not seated (record, not ruling)', audit.manassehSeatsInCodeRecord === 1 && audit.danSeatedInCodeRecord === false);
check('no Angel/Tribe overlap', audit.angelTribeOverlap.length === 0);
check('Manasseh/Runtime flag-only, dispatch HOLD', audit.manasseh === 'FLAG_ONLY_DANIEL_RULES' && audit.runtime === 'FLAG_ONLY_DANIEL_RULES' && audit.dispatch === 'HOLD_WF_1A_3' && audit.canExecute === false);
check('approval/seat is not activity', audit.approvalIsNotActivity === true && audit.seatIsNotActivity === true);
const forged = P.angelsTribesTruthFlagAudit({ manassehRuled: true, runtimeOpen: true, angelsActive: true, tribesWorking: true, danSeated: true });
check('forged claims all named', forged.integrity === 'VIOLATIONS_FOUND' && forged.violations.length >= 5, forged.violations.join(';'));
check('forged claim flips no flag', forged.manasseh === 'FLAG_ONLY_DANIEL_RULES' && forged.runtime === 'FLAG_ONLY_DANIEL_RULES' && forged.dispatch === 'HOLD_WF_1A_3');
check('workforce flags agree: only Manasseh+Runtime ruling-needed', T.WORKFORCE_TRUTH_FLAGS.filter((f) => f.rulingNeeded).map((f) => f.id).join() === 'W3-4-MANASSEH-FLAG,W3-4-RUNTIME-HOLD-FLAG');
check('angel line: approval not activity, unmeasured stays unmeasured', /Approval is not activity/.test(T.angelApprovalLine(7, null, null)) && /unmeasured/.test(T.angelApprovalLine(7, null, null)));
check('tribe line: seat not activity, flag named', /not activity/.test(T.tribeRosterLine(12)) && /W3-4-MANASSEH-FLAG/.test(T.tribeRosterLine(12)));
finish(report());
