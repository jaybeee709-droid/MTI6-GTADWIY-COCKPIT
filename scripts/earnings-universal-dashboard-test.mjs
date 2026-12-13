// Universal Dashboard (2026-12-13, Track A): Global Command Deck
// for all Earnings World stores. Asserts: no numeric scores,
// UNKNOWN-never-zero, provenance required, honest empty states,
// canonical names only, D4/no-fake-pins, Anti-Fake-Win earnings.
// Run: node scripts/earnings-universal-dashboard-test.mjs
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const ud = await loadBundled(
  'packages/knowledge-data/src/earnings-universal-dashboard.ts',
  'earnings-universal-dashboard',
);
const { check, report } = makeChecks('Earnings Universal Dashboard');
const NOW = { nowIso: '2026-12-13T12:00:00Z' };
const metric = (dash, id) => dash.metrics.find((m) => m.id === id);

/* Contract guard + store coverage. */
check('honesty guard clean', ud.universalDashboardViolations().length === 0,
  ud.universalDashboardViolations().join(','));
check('all 13 named stores present',
  ud.REQUIRED_STORE_IDS.every((id) => ud.UNIVERSAL_STORES.some((s) => s.id === id)));
check('execution DISABLED', ud.UNIVERSAL_DASHBOARD_EXECUTION_STATE === 'DISABLED');
check('canonical found-by = STAR + 12 Tribe + UNASSIGNED',
  ud.CANONICAL_FOUND_BY.length === 14
  && ['JUDAH', 'REUBEN', 'GAD', 'ASHER', 'NAPHTALI', 'MANASSEH', 'SIMEON',
    'LEVI', 'ISSACHAR', 'ZEBULUN', 'JOSEPH', 'BENJAMIN']
    .every((n) => ud.CANONICAL_FOUND_BY.includes(n)));

/* Empty input: UNKNOWN everywhere, never zero, honest feeds/map. */
const empty = ud.deriveUniversalDashboard({}, NOW);
check('command deck has the 10 required metrics', empty.metrics.length === 10
  && ['Total Opportunities', 'Verified Opportunities', 'Watchlisted',
    'Active Income Streams', 'Risk Alerts', 'Bot Discoveries',
    'Businesses Tracked', 'Locations Tracked']
    .every((label) => empty.metrics.some((m) => m.label === label))
  && empty.metrics.some((m) => m.label.startsWith('Monthly Earnings'))
  && empty.metrics.some((m) => m.label === 'Lifetime Earnings'));
check('UNKNOWN never zero: every empty metric value is null, display UNKNOWN',
  empty.metrics.every((m) => m.value === null && m.display === 'UNKNOWN'));
check('absence never $0 (display values; prose may say "never $0")',
  empty.metrics.every((m) => !m.display.includes('$')));
check('empty feeds NOT_CONNECTED with NO_RECORDED_EVENTS message',
  empty.feeds.length === 4
  && empty.feeds.every((f) => f.state === 'NOT_CONNECTED'
    && f.totalRecorded === null && f.items.length === 0
    && f.emptyMessage.includes('NO_RECORDED_EVENTS')));
check('empty map UNKNOWN, no pins, free-roam preserved',
  empty.map.pinState === 'UNKNOWN' && empty.map.pins.length === 0
  && empty.map.freeRoamPreserved === true && empty.map.mapKind === 'WORLD_ENGINE_MAP');
check('empty stores all NO_DATA', empty.stores.every((s) => s.state === 'NO_DATA'
  && s.opportunities === null && s.lifetimeEarningsUsd === null));

/* Measured-empty registries: counts are a measured 0, money UNKNOWN. */
const measuredEmpty = ud.deriveUniversalDashboard(
  { opportunities: [], earnings: [], riskAlerts: [], events: [] }, NOW);
check('measured-empty counts read 0 recorded (distinct from UNKNOWN)',
  metric(measuredEmpty, 'total-opportunities').value === 0
  && metric(measuredEmpty, 'total-opportunities').display === '0 recorded'
  && metric(measuredEmpty, 'risk-alerts').value === 0);
check('measured-empty money still UNKNOWN, never $0',
  metric(measuredEmpty, 'monthly-earnings').value === null
  && metric(measuredEmpty, 'lifetime-earnings').display === 'UNKNOWN');
check('measured-empty feeds NO_RECORDED_EVENTS (not NOT_CONNECTED)',
  measuredEmpty.feeds.every((f) => f.state === 'NO_RECORDED_EVENTS'
    && f.totalRecorded === 0));
check('measured-empty map NO_PINS', measuredEmpty.map.pinState === 'NO_PINS');

/* Recorded fixture: provenance, canonical names, bands, earnings. */
const input = {
  opportunities: [
    { id: 'o1', storeId: 'gold', title: 'Recorded gold dealer listing',
      truthState: 'UNVERIFIED', watchlisted: true, businessId: 'b1',
      placeLabel: 'Bronx, NY', lat: 40.85, lon: -73.87,
      source: 'official dealer page (recorded)', recordedAt: '2026-12-12T10:00:00Z',
      foundBy: 'JUDAH', assignmentRole: 'Research' },
    { id: 'o2', storeId: 'cashback', title: 'Cashback offer', category: 'Cashback',
      truthState: 'VERIFIED', lat: 40.85, lon: -73.87,
      source: 'program terms page (recorded)', recordedAt: '2026-12-11T10:00:00Z',
      foundBy: 'LEVI' },
    { id: 'o3', storeId: 'jobs', title: 'Survey gig', category: 'Survey Opportunities',
      truthState: 'UNVERIFIED', lat: 40.85, lon: -73.87,
      source: 'lawful feed (recorded)', recordedAt: '2026-12-10T10:00:00Z',
      foundBy: 'UNASSIGNED' },
    // Rejected: no provenance.
    { id: 'bad1', storeId: 'gold', title: 'No source', truthState: 'VERIFIED',
      source: '', recordedAt: '2026-12-12T10:00:00Z', foundBy: 'JUDAH' },
    // Rejected: non-canonical found-by (role label is not an identity).
    { id: 'bad2', storeId: 'gold', title: 'Fake bot', truthState: 'UNVERIFIED',
      source: 'somewhere', recordedAt: '2026-12-12T10:00:00Z', foundBy: 'ResearchBot' },
    // Rejected: unknown store.
    { id: 'bad3', storeId: 'moon-rocks', title: 'Unknown store', truthState: 'UNVERIFIED',
      source: 'somewhere', recordedAt: '2026-12-12T10:00:00Z', foundBy: 'GAD' },
  ],
  earnings: [
    { id: 'e1', storeId: 'cashback', title: 'Cashback paid', netAmountUsd: 12.5,
      confidenceClass: 'VERIFIED', realization: 'REALIZED',
      source: 'program statement (recorded)', recordedAt: '2026-12-05T10:00:00Z', foundBy: 'LEVI' },
    { id: 'e2', storeId: 'jobs', title: 'Gig payout (estimated net)', netAmountUsd: 40,
      confidenceClass: 'ESTIMATED', realization: 'REALIZED',
      source: 'payout notice (recorded)', recordedAt: '2026-11-20T10:00:00Z', foundBy: 'ASHER' },
    { id: 'e3', storeId: 'crypto-earnings', title: 'Paper gain', netAmountUsd: 999,
      confidenceClass: 'SIMULATED', realization: 'UNREALIZED',
      source: 'simulation (recorded)', recordedAt: '2026-12-12T10:00:00Z', foundBy: 'STAR' },
  ],
  incomeStreams: [
    { id: 's1', storeId: 'cashback', label: 'Cashback program', state: 'ACTIVE',
      source: 'program terms (recorded)', recordedAt: '2026-12-01T10:00:00Z', foundBy: 'LEVI' },
    { id: 's2', storeId: 'jobs', label: 'Paused gig lane', state: 'PAUSED',
      source: 'owner note (recorded)', recordedAt: '2026-12-01T10:00:00Z', foundBy: 'UNASSIGNED' },
  ],
  riskAlerts: [
    { id: 'r1', storeId: 'gold', title: 'Dealer terms changed', state: 'WATCH',
      severityBand: 'WATCH', source: 'dealer notice (recorded)',
      recordedAt: '2026-12-12T09:00:00Z', foundBy: 'JUDAH' },
  ],
  businesses: [
    { id: 'b1', storeId: 'gold', name: 'Recorded dealer', placeLabel: 'Bronx, NY',
      lat: 40.85, lon: -73.87, source: 'official dealer page (recorded)',
      recordedAt: '2026-12-12T10:00:00Z', foundBy: 'JUDAH' },
  ],
};
const dash = ud.deriveUniversalDashboard(input, NOW);
check('provenance required: 3 bad records rejected and named',
  dash.rejectedRecords === 3
  && dash.rejectionReasons.some((r) => r.includes('missing-provenance'))
  && dash.rejectionReasons.some((r) => r.includes('non-canonical-found-by'))
  && dash.rejectionReasons.some((r) => r.includes('unknown-store')));
check('total/verified/watchlisted from recorded only',
  metric(dash, 'total-opportunities').value === 3
  && metric(dash, 'verified-opportunities').value === 1
  && metric(dash, 'watchlisted').value === 1);
check('active streams: ACTIVE only', metric(dash, 'active-income-streams').value === 1);
check('monthly earnings: verified net only, simulated excluded',
  metric(dash, 'monthly-earnings').value === 12.5
  && metric(dash, 'monthly-earnings').confidenceClass === 'VERIFIED');
check('lifetime earnings: weakest class ESTIMATED, paper 999 excluded',
  metric(dash, 'lifetime-earnings').value === 52.5
  && metric(dash, 'lifetime-earnings').confidenceClass === 'ESTIMATED');
check('risk: WATCH band, zero confirmed-active (red not permitted)',
  metric(dash, 'risk-alerts').value === 0
  && metric(dash, 'risk-alerts').alertBand === 'WATCH');
check('bot discoveries derived from canonical found-by records',
  metric(dash, 'bot-discoveries').value === 2);
check('businesses/locations tracked from recorded state',
  metric(dash, 'businesses-tracked').value === 1
  && metric(dash, 'locations-tracked').value >= 1);
check('feeds carry provenance + canonical found-by on every item',
  dash.feeds.every((f) => f.items.every((i) => i.source.trim()
    && i.recordedAt && ud.isCanonicalFoundBy(i.foundBy))));
check('opportunity/earnings/risk/bot feeds populated from records',
  dash.feeds.every((f) => f.state === 'RECORDED_EVENTS' && f.totalRecorded > 0));
check('map pins: gold record pins; cashback + survey NEVER pin (D4)',
  dash.map.pinState === 'PINS_FROM_RECORDS'
  && dash.map.pins.every((p) => p.storeId === 'gold')
  && dash.map.pins.length >= 1);
check('store filter narrows map seam honestly',
  ud.deriveMapPanelState(input, 'cashback').pinState === 'NO_PINS'
  && ud.deriveMapPanelState(input, 'gold').pins.length >= 1);
check('crypto earnings store NEVER pins and paper gain is not earnings',
  dash.stores.find((s) => s.store.id === 'crypto-earnings').lifetimeEarningsUsd === null
  && ud.UNIVERSAL_STORES.find((s) => s.id === 'crypto-earnings').locationRule === 'NEVER');

/* UNKNOWN amount poisons the total; confirmed risk turns band critical. */
const poisoned = ud.deriveUniversalDashboard({
  earnings: [
    { id: 'x1', storeId: 'jobs', title: 'Known', netAmountUsd: 10,
      confidenceClass: 'VERIFIED', realization: 'REALIZED', source: 's',
      recordedAt: '2026-12-02T00:00:00Z', foundBy: 'GAD' },
    { id: 'x2', storeId: 'jobs', title: 'Unknown amount', netAmountUsd: null,
      confidenceClass: 'VERIFIED', realization: 'REALIZED', source: 's',
      recordedAt: '2026-12-03T00:00:00Z', foundBy: 'GAD' },
  ],
  riskAlerts: [
    { id: 'x3', storeId: 'jobs', title: 'Confirmed scam lane', state: 'CONFIRMED_ACTIVE',
      severityBand: 'CRITICAL', source: 'official warning (recorded)',
      recordedAt: '2026-12-12T00:00:00Z', foundBy: 'SIMEON' },
  ],
}, NOW);
check('UNKNOWN net amount ⇒ total UNKNOWN, never partial sum',
  metric(poisoned, 'lifetime-earnings').value === null
  && metric(poisoned, 'lifetime-earnings').display === 'UNKNOWN');
check('CONFIRMED+ACTIVE ⇒ CRITICAL_CONFIRMED band (only red state)',
  metric(poisoned, 'risk-alerts').value === 1
  && metric(poisoned, 'risk-alerts').alertBand === 'CRITICAL_CONFIRMED');

/* Future bot-discovered category: provenance-gated, fail-closed location. */
const future = ud.deriveUniversalDashboard({
  futureStores: [
    { id: 'vintage-watches', label: 'Vintage Watches', source: 'lawful feed (recorded)',
      recordedAt: '2026-12-12T00:00:00Z', foundBy: 'BENJAMIN' },
    { id: 'no-provenance', label: 'No Provenance', source: '',
      recordedAt: '2026-12-12T00:00:00Z', foundBy: 'BENJAMIN' },
  ],
  opportunities: [
    { id: 'f1', storeId: 'vintage-watches', title: 'Recorded watch dealer',
      truthState: 'UNVERIFIED', lat: 40.85, lon: -73.87, source: 'dealer page (recorded)',
      recordedAt: '2026-12-12T00:00:00Z', foundBy: 'BENJAMIN' },
  ],
}, NOW);
check('future category admitted with provenance, unprovenanced rejected',
  future.stores.some((s) => s.store.id === 'vintage-watches' && s.store.futureCategory)
  && !future.stores.some((s) => s.store.id === 'no-provenance')
  && future.rejectedRecords >= 1);
check('future category NEVER pins until classified (fail-closed)',
  future.map.pins.length === 0 && future.map.pinState === 'NO_PINS');

/* Adapter from existing recorded Earnings opportunities. */
const adapted = ud.deriveUniversalDashboard(ud.earningsRecordsToDashboardInput([
  { id: 'a1', category: 'Gift Cards', title: 'Recorded gift-card offer',
    source: 'seller page (recorded)', recordedAt: '2026-12-12T00:00:00Z',
    truthState: 'UNVERIFIED' },
]), NOW);
check('adapter: gift-cards store recorded, found-by UNASSIGNED (never invented)',
  adapted.stores.find((s) => s.store.id === 'gift-cards').opportunities === 1
  && adapted.feeds[0].items[0].foundBy === 'UNASSIGNED'
  && metric(adapted, 'lifetime-earnings').value === null);

/* No numeric scores anywhere in output or contract surface. */
const scoreKeys = [];
(function walk(v, path) {
  if (!v || typeof v !== 'object') return;
  for (const [k, val] of Object.entries(v)) {
    if (/score|confidencepct|confidencepercent|trustlevel|risklevel\d/i.test(k)) {
      scoreKeys.push(`${path}.${k}`);
    }
    walk(val, `${path}.${k}`);
  }
})(dash, 'dash');
check('no numeric score fields in derived dashboard', scoreKeys.length === 0,
  scoreKeys.join(','));
const contractSrc = readFileSync(
  'packages/knowledge-data/src/earnings-universal-dashboard.ts', 'utf8');
check('contract declares no score/confidence-percent field',
  !/\b\w*(score|Score)\w*\s*[?:]/.test(contractSrc)
  && !/confidence(Pct|Percent)/.test(contractSrc));
check('qualitative bands only (evidence/risk/freshness enums)',
  dash.stores.every((s) => ['NO_EVIDENCE', 'SINGLE_SOURCE', 'MULTI_SOURCE', 'VERIFIED_EVIDENCE'].includes(s.evidenceBand)
    && ['NO_RECORDED_RISK', 'WATCH', 'ELEVATED', 'CRITICAL_CONFIRMED', 'UNKNOWN'].includes(s.riskBand)
    && ['RECENT', 'AGING', 'STALE', 'UNKNOWN'].includes(s.freshness)));

/* Package export + web shim + UI law. */
const pkg = JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'));
check('package export present',
  pkg.exports['./earnings-universal-dashboard']
    === './src/earnings-universal-dashboard.ts');
check('web shim re-exports single home',
  readFileSync('src/earnings-universal-dashboard.ts', 'utf8')
    .includes("export * from '../packages/knowledge-data/src/earnings-universal-dashboard'"));
const panel = readFileSync('src/worlds/UniversalDashboardPanel.tsx', 'utf8');
check('UI: 44px touch targets + reduced-motion respected',
  panel.includes('min-h-[44px]') && panel.includes('motion-reduce:transition-none'));
check('UI: 10px text floor (no text-[9px] or smaller)',
  !/text-\[[0-9]px\]/.test(panel) && panel.includes('text-[10px]'));
check('UI: colour law tokens present',
  ['#8B5CFF', '#32D74B', '#FFB020', '#00B7FF', '#050505']
    .every((c) => panel.includes(c)));
check('UI wired into Earnings World under the existing map',
  readFileSync('src/worlds/EarningsWorld.tsx', 'utf8')
    .includes('<UniversalDashboardPanel earningsRecords={records} />'));
check('STAR line: he/him, execution disabled, no invented deck',
  /he reports|He watches/.test(empty.starLine + dash.starLine)
  && dash.starLine.includes('DISABLED'));

finish(report());
