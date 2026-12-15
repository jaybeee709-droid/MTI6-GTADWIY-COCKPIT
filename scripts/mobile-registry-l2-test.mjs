// Mobile Registry Layer 2: canonical shared records via gate,
// honest UNVERIFIED/NOT_CONNECTED, no execution, no copying.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
import { readFileSync, existsSync } from 'node:fs';

const reg = await loadBundled('mobile/src/data/registry.ts', 'mobile-registry-l2');
const { check, report } = makeChecks('mobile-registry-l2');

const cov = reg.readWorkspaceCoverage();
check('coverage gate ok, frozen unverified', cov.ok && cov.freshness === 'FROZEN' && cov.truth === 'UNVERIFIED');
check('58 workspaces', cov.data.total === 58, String(cov.data.total));
check('group split 14/6/2/12/5/8/11', cov.data.byGroup.map((g) => g.count).join('/') === '14/6/2/12/5/8/11', cov.data.byGroup.map((g) => g.count).join('/'));
const status = Object.fromEntries(cov.data.byStatus.map((s) => [s.status, s.count]));
check('status PARTIAL 54 EXISTS 1 gated-seat 2', status.PARTIAL === 54 && status.EXISTS === 1 && status['OWNER-GATED SEAT'] === 2, JSON.stringify(status));
check('no EXECUTE ladderTop', cov.data.rows.every((r) => r.ladderTop !== 'EXECUTE'));

const lc = reg.readLifecycle();
check('lifecycle EXECUTE disabled', lc.data.stages.find((s) => s.id === 'EXECUTE').disabled === true);
check('lifecycle counts derived', lc.data.counts.workspaces === 58 && lc.data.counts.gated === 2);

const angels = reg.readAngels();
check('angels 7 standby 0 not activated 0 active', angels.data.standby === 7 && angels.data.notActivated === 0 && angels.data.active === 0);
check('unverified angels cannot be assigned', angels.data.angels.filter((a) => a.approval === 'UNVERIFIED').every((a) => !a.canBeAssigned && a.status === 'NOT ACTIVATED'));

const api = reg.readApiRegistry();
check('api registry entries present, usage UNKNOWN', api.data.total > 0 && api.data.usage === 'UNKNOWN', String(api.data.total));

const asg = reg.readAssignments();
check('12 principals, assignments NOT_CONNECTED, workers active/recorded —', asg.data.principals.length === 12 && asg.data.assignmentsState === 'NOT_CONNECTED' && asg.data.workersActive === '—' && asg.data.workersRecorded === '—');

const build = reg.readBuildRecord();
const rows = Object.fromEntries(build.data.rows);
check('build record execution DISABLED, web UNKNOWN', rows['Financial execution'] === 'DISABLED' && /UNKNOWN/.test(rows['Web head / cache']));
check('no stale 63461769/v59/826 in build record', !JSON.stringify(build.data.rows).match(/63461769|v59|826/));

// Import audit: facade reads shared package only, no copied data file in mobile.
const facade = readFileSync('mobile/src/data/registry.ts', 'utf8');
check('facade imports shared package', facade.includes('packages/knowledge-data/src/crypto-workspaces-data'));
check('no tribes.ts copy in mobile', !existsSync('mobile/src/data/tribes.ts'));
check('web shims re-export single home', readFileSync('src/crypto-workspaces-data.ts', 'utf8').includes('packages/knowledge-data'));

finish(report);
