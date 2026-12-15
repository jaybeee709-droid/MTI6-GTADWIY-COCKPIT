// Mining + gift discovery registry (Lane B, 2026-12-14):
// catalogue only, all DISCOVERED never VERIFIED, honest type
// labels, cloud-mining at zero, closed warning with no join
// link, bot pipeline stops at PREPARED, guaranteed-return
// candidates flagged. No install/join/connect anywhere.
// Run: node scripts/mining-gift-discovery-test.mjs
import { buildSync } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bundle = (entry) => {
  const out = buildSync({
    entryPoints: [path.join(ROOT, entry)], bundle: true,
    format: 'esm', platform: 'node', write: false,
  });
  return import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString('base64')}`);
};
const m = await bundle('packages/knowledge-data/src/mining-gift-discovery.ts');

let pass = 0; const fails = [];
const check = (name, cond, detail = '') => {
  if (cond) pass += 1; else fails.push(`${name} ${detail}`);
};

const s = m.miningGiftSummary();
check('16 entries catalogued', s.total === 16, String(s.total));
check('types split honest', s.byType.REAL_MINING === 3 && s.byType.GIFT_REWARDS === 5
  && s.byType.FAUCET === 2 && s.byType.COMPUTE_RENTAL === 1 && s.byType.BANDWIDTH_SHARE === 1
  && s.byType.SOCIAL_MINING_CLAIM === 1 && s.byType.BROWSER_REWARDS === 1
  && s.byType.GAME_MINING_SIM === 1 && s.byType.CLOSED_DO_NOT_JOIN === 1);
check('cloud mining catalogued zero', s.cloudMiningCatalogued === 0
  && s.byType.CLOUD_MINING_CLAIM === 0 && /scam/i.test(m.CLOUD_MINING_STANCE.reason));
check('all DISCOVERED none VERIFIED', s.verified === 0
  && m.MINING_GIFT_ENTRIES.every((x) => x.payoutEvidence === 'DISCOVERED'));
check('joinable PREPARED, none joined', m.MINING_GIFT_ENTRIES
  .filter((x) => x.type !== 'CLOSED_DO_NOT_JOIN').every(
    (x) => x.state === 'PREPARED_FOR_OWNER_REVIEW'
      && x.joinState === 'NOT_JOINED_OWNER_INSTALLS_HIMSELF'));
check('closed entry not joinable in state', (() => {
  const c = m.MINING_GIFT_ENTRIES.find((x) => x.type === 'CLOSED_DO_NOT_JOIN');
  return c.state === 'CLOSED_WARNING_NOT_JOINABLE' && c.joinState === 'DO_NOT_JOIN'
    && c.currencies.length === 0 && c.ownerEligibility === 'NOT_APPLICABLE_CLOSED';
})());
check('unmineable eligibility flagged, not joinable', (() => {
  const u = m.MINING_GIFT_ENTRIES.find((x) => x.id === 'unmineable');
  return u.ownerEligibility === 'REPORTED_EXCLUDED_US'
    && s.eligibilityFlagged === 1 && s.joinable === 14;
})());
check('every entry dated + sourced', m.MINING_GIFT_ENTRIES.every(
  (x) => x.lastChecked === '2026-12-14' && /^https:\/\//.test(x.sourceUrl)
    && x.truth && x.payoutNote && x.costNote && x.riskNotes.length > 0));
check('joinable entries link official https', m.MINING_GIFT_ENTRIES
  .filter((x) => x.type !== 'CLOSED_DO_NOT_JOIN')
  .every((x) => /^https:\/\//.test(x.officialUrl)));
const closed = m.MINING_GIFT_ENTRIES.find((x) => x.type === 'CLOSED_DO_NOT_JOIN');
check('closed entry has no join link', closed && closed.officialUrl === null
  && /CLOSED/.test(closed.name) && /froz/i.test(closed.truth));
check('ids unique', new Set(m.MINING_GIFT_ENTRIES.map((x) => x.id)).size === s.total);
check('no earnings promised', !/guaranteed (income|profit|earnings)|earn \$\d+ (a|per) (day|month) guaranteed/i
  .test(JSON.stringify(m.MINING_GIFT_ENTRIES)));

check('pipeline stops at PREPARED before owner', (() => {
  const stages = m.MINING_DISCOVERY_PIPELINE.map((x) => x.stage);
  return stages.indexOf('PREPARED') === stages.length - 2
    && stages[stages.length - 1] === 'OWNER_DECISION'
    && m.MINING_DISCOVERY_PIPELINE.every((x) => !/JOINED|INSTALLED/.test(x.stage));
})());
check('candidate without provenance rejected',
  m.prepareMiningCandidate({ name: 'X', type: 'FAUCET', officialUrl: '', sourceUrl: '', claimText: '' })
    .state === 'REJECTED_NO_PROVENANCE');
check('guaranteed-return candidate flagged',
  m.prepareMiningCandidate({ name: 'X', type: 'CLOUD_MINING_CLAIM',
    officialUrl: 'https://example.com/', sourceUrl: 'https://example.com/a',
    claimText: 'Guaranteed 3% monthly return, risk-free' }).state === 'FLAGGED_NOT_CATALOGUED');
check('cloud candidate flagged even without guarantee text',
  m.prepareMiningCandidate({ name: 'X', type: 'CLOUD_MINING_CLAIM',
    officialUrl: 'https://example.com/', sourceUrl: 'https://example.com/a',
    claimText: 'Rent hashrate' }).state === 'FLAGGED_NOT_CATALOGUED');
check('clean candidate prepared only',
  m.prepareMiningCandidate({ name: 'X', type: 'GIFT_REWARDS',
    officialUrl: 'https://example.com/', sourceUrl: 'https://example.com/a',
    claimText: 'Points for gift cards' }).state === 'PREPARED_FOR_OWNER_REVIEW');

const webPanel = readFileSync(path.join(ROOT, 'src/worlds/MiningGiftPanel.tsx'), 'utf8');
const mobilePanel = readFileSync(path.join(ROOT, 'mobile/src/components/MiningGiftPanel.tsx'), 'utf8');
check('web panel quest board + pop-up + official link out',
  webPanel.includes('Quest Board') && webPanel.includes('role="dialog"')
  && webPanel.includes('noopener noreferrer') && webPanel.includes('NO JOIN LINK'));
check('web panel renders no green (nothing verified)', !webPanel.includes('#32D74B'));
check('mobile parity panel', mobilePanel.includes('Quest Board')
  && mobilePanel.includes('Linking.openURL') && mobilePanel.includes('NO JOIN LINK'));
check('wired into Earnings web + mobile',
  readFileSync(path.join(ROOT, 'src/worlds/EarningsWorld.tsx'), 'utf8').includes('<MiningGiftPanel />')
  && readFileSync(path.join(ROOT, 'mobile/src/screens/EarningsScreen.tsx'), 'utf8').includes('<MiningGiftPanel />'));
check('shim re-exports single home',
  readFileSync(path.join(ROOT, 'src/mining-gift-discovery.ts'), 'utf8')
    .includes('packages/knowledge-data/src/mining-gift-discovery'));

console.log(`Mining gift discovery: ${pass}/${pass + fails.length} passed`);
if (fails.length) { console.log('FAILURES:\n' + fails.join('\n')); process.exit(1); }
