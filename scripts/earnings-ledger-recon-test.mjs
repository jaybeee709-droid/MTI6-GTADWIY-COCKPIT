/* Earnings ledger reconciliation test (Lane 31, Dec 15 2026).
 * Run: node scripts/earnings-ledger-recon-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const R = await loadBundled('packages/knowledge-data/src/earnings-ledger-recon.ts', 'earnings-ledger-recon');
const { check, report } = makeChecks('Earnings Ledger Recon');
const panel = readFileSync('src/worlds/EarningsLedgerReconPanel.tsx', 'utf8');
const earnings = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const mobilePanel = readFileSync('mobile/src/components/EarningsLedgerReconPanel.tsx', 'utf8');
const mobileEarnings = readFileSync('mobile/src/screens/EarningsScreen.tsx', 'utf8');
const doc = readFileSync('docs/EARNINGS-LEDGER-RECON-2026-12-15.md', 'utf8');
const seam = readFileSync('packages/knowledge-data/src/earnings-ledger-recon.ts', 'utf8');
const pkg = readFileSync('packages/knowledge-data/package.json', 'utf8');

const empty = R.reconcileEarningsLedgers([], []);
check('empty ledgers: payout UNKNOWN never $0, no totals, 0 verified',
  empty.payoutTruth === 'UNKNOWN' && empty.totalsByUnit.length === 0
  && empty.verifiedPayouts === 0 && /UNKNOWN/.test(empty.display)
  && !/\$0/.test(empty.display.replace('never $0', '')), JSON.stringify(empty.display));
check('venture revenue UNKNOWN for all 6 ventures with provenance',
  empty.ventureRevenue.length === 6
  && empty.ventureRevenue.every((v) => v.revenue === 'UNKNOWN' && v.revenueProvenance.length > 0));
check('two ledger sources named with store keys and roles',
  R.LEDGER_RECON_SOURCES.length === 2
  && R.LEDGER_RECON_SOURCES[0].storeKey === 'mti6_mining_earnings_v1'
  && R.LEDGER_RECON_SOURCES[1].storeKey === 'mti6_earnings_opportunities_v1'
  && R.LEDGER_RECON_SOURCES[0].role === 'SOLE_HOME_OF_RECORDED_PAYOUT_AMOUNTS');

const rec = (id, appId, amount, unit, day = '2026-12-15') => ({
  id, appId, kind: 'EARNING', amount, unit, note: '', recordedAt: `${day}T10:00:00.000Z`,
});
const some = R.reconcileEarningsLedgers(
  [rec('a', 'honeygain', 20, 'USD'), rec('b', 'honeygain', 5, 'usd', '2026-12-16'),
   rec('c', 'kryptex', 0.001, 'BTC')],
  [{ id: 'o1', category: 'Cashback', title: 'x', source: 'y', recordedAt: '2026-12-15T00:00:00Z', truthState: 'UNVERIFIED' }],
);
check('recorded payouts RECORDED_UNVERIFIED, totals derived by unit',
  some.payoutTruth === 'RECORDED_UNVERIFIED' && some.recordedPayouts === 3
  && some.totalsByUnit.find((t) => t.unit === 'USD').total === 25
  && some.totalsByUnit.every((t) => t.truthState === 'UNVERIFIED'));
check('refs carry no copied amount (reference only)',
  some.refs.every((r) => !('amount' in r) && r.miningRecordId && r.truthState === 'UNVERIFIED'));
check('unit variant flagged, opportunity records referenced by count',
  some.refs.filter((r) => r.flags.includes('UNIT_VARIANT')).length === 2
  && some.opportunityRecords === 1);

const dup = R.reconcileEarningsLedgers(
  [rec('a', 'honeygain', 20, 'USD'), rec('b', 'honeygain', 20, 'USD'),
   rec('c', 'no-such-app', 1, 'USD'), rec('d', 'freebitcoin-closed', 1, 'BTC')], []);
check('duplicate suspect + orphan + closed-app flagged, never merged',
  dup.refs[1].flags.includes('DUPLICATE_SUSPECT')
  && dup.refs[2].flags.includes('ORPHAN_APP_REF')
  && dup.refs[3].flags.includes('CLOSED_APP_RECORD')
  && dup.recordedPayouts === 4 && dup.flagged === 3, JSON.stringify(dup.refs));

check('no VERIFIED assertion anywhere in seam (green never earned here)',
  !/truthState:\s*'VERIFIED'/.test(seam) && !/verifiedPayouts:\s*[1-9]/.test(seam));
check('web panel mounted in Earnings World, no green/red hex',
  earnings.includes('<EarningsLedgerReconPanel />')
  && !panel.includes('#32D74B') && !panel.includes('#FF3B30')
  && panel.includes('UNKNOWN'));
check('mobile parity mounted, UNKNOWN honest, same registry',
  mobileEarnings.includes('<EarningsLedgerReconPanel />')
  && mobilePanel.includes('earnings-ledger-recon')
  && mobilePanel.includes('UNKNOWN'));
check('package export declared + doc present',
  pkg.includes('"./earnings-ledger-recon"') && doc.includes('by reference'));
check('laws state UNKNOWN-never-zero and green-verified-only',
  R.LEDGER_RECON_LAWS.some((l) => /never \$0/.test(l))
  && R.LEDGER_RECON_LAWS.some((l) => /green is verified/.test(l)));

finish(report());
