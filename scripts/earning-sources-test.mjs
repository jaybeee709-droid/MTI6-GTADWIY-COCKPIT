/* Every Earning Source registry test (Lane AF, Dec 14 2026).
 * Run: node scripts/earning-sources-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const E = await loadBundled('src/earning-sources.ts', 'earning-sources');
const { check, report } = makeChecks('Every Earning Source Registry');
const panel = readFileSync('src/worlds/EarningSourcesPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const mobilePanel = readFileSync('mobile/src/components/EarningSourcesPanel.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
const doc = readFileSync('docs/EARNING-SOURCES.md', 'utf8');

const s = E.earningSourcesSummary();
check('catalogue non-empty, counts derived', s.total === E.EARNING_SOURCES.length && s.total > 40);
check('zero verified, all DISCOVERED evidence',
  s.verified === 0 && E.EARNING_SOURCES.every((x) => x.evidence === 'DISCOVERED'));
check('every category populated',
  Object.keys(E.EARNING_CATEGORY_LABELS).every((c) => (s.byCategory[c] ?? 0) > 0));
check('ids unique', new Set(E.EARNING_SOURCES.map((x) => x.id)).size === s.total);
check('joinable entries have https official URL, no referral params',
  E.EARNING_SOURCES.filter((x) => x.state === 'DISCOVERED').every((x) =>
    x.officialUrl.startsWith('https://') && !/[?&](ref|referral|aff|invite)=/i.test(x.officialUrl)));
check('closed entries offer no join link',
  E.EARNING_SOURCES.filter((x) => x.state === 'CLOSED_DO_NOT_JOIN')
    .every((x) => x.officialUrl === ''));
check('at least one closed do-not-join flagged', s.closedDoNotJoin >= 1);
check('checked date recorded on every entry',
  E.EARNING_SOURCES.every((x) => x.checkedAt === '2026-12-14'));
check('no guaranteed-return / APY claims in catalogue copy',
  !E.EARNING_SOURCES.some((x) => /guaranteed|% APY|per day guaranteed/i.test(
    `${x.description} ${x.payouts}`)));
check('scam shapes flagged separately',
  E.FLAGGED_SCAM_SHAPES.length >= 3
  && E.FLAGGED_SCAM_SHAPES.some((f) => /cloud mining/i.test(f.shape)));
check('prepare gate: provenance required',
  E.prepareEarningCandidate({ name: 'X', officialUrl: 'https://example.com/', provenance: '' }).ok === false);
check('prepare gate: guaranteed return refused',
  E.prepareEarningCandidate({ name: 'X', officialUrl: 'https://example.com/', provenance: 'official site', claimsGuaranteedReturn: true }).ok === false);
check('prepare gate: referral link refused',
  E.prepareEarningCandidate({ name: 'X', officialUrl: 'https://example.com/?ref=abc', provenance: 'official site' }).ok === false);
check('prepare gate: clean candidate PREPARED terminal',
  (() => { const r = E.prepareEarningCandidate({ name: 'X', officialUrl: 'https://example.com/', provenance: 'official site Dec 14' }); return r.ok && r.state === 'PREPARED'; })());
check('web panel mounted in EarningsWorld',
  earnings.includes('<EarningSourcesPanel />') && panel.includes('Every Earning Source'));
check('mobile parity panel mounted, same registry',
  mobileEarnings.includes('<EarningSourcesPanel />')
  && mobilePanel.includes('packages/knowledge-data/src/earning-sources'));
check('colour law: no green in panels (nothing verified)',
  !panel.includes('#32D74B') && !mobilePanel.includes('greenVerified'));
check('doc records honesty law + counts',
  doc.includes('DISCOVERED') && doc.includes('PREPARED'));

report();
