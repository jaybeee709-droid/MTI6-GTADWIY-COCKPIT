// Anti-Fake-Win / Truthful Gains integrity: net-only accounting,
// qualification blockers, tiers, adjustable thresholds + floors,
// weighted formula, 9PM STAR report, badges, doctrine + UI parity.
// Run from repo root: node scripts/truthful-gains-test.mjs
import { readFileSync } from 'node:fs';
import { makeChecks, loadBundled } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('Truthful Gains');
const tg = await loadBundled('packages/knowledge-data/src/truthful-gains.ts', 'truthful-gains');
const doc = readFileSync('docs/ANTI-FAKE-WIN.md', 'utf8');
const webPanel = readFileSync('src/DailyVictoryPanel.tsx', 'utf8');
const mobilePanel = readFileSync('mobile/src/components/DailyVictoryPanel.tsx', 'utf8');
const settingsWorld = readFileSync('src/worlds/OtherWorlds-settings.tsx', 'utf8');
const mobileSettings = readFileSync('mobile/src/screens/SettingsScreen.tsx', 'utf8');
const pkg = JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'));
const shim = readFileSync('src/truthful-gains.ts', 'utf8');

const day = (d) => ({ startIso: `2026-12-${d}T00:00:00Z`, endIso: `2026-12-${d}T23:59:00Z`, label: `Dec ${d}` });
const rec = (patch = {}) => ({
  id: 'g1', area: 'earnings', grossUsd: 40,
  costs: { feesUsd: 2, gasUsd: 1, taxesEstUsd: 0, subscriptionsUsd: 1, infrastructureUsd: 1 },
  reality: 'VERIFIED', realization: 'REALIZED', period: day('13'),
  baselinePeriod: day('12'), baselineNetUsd: 20, sampleSize: 10,
  spikeSuspected: false, dataError: false, criticalAlertActive: false,
  integrityFailure: false, provenance: 'recorded test fixture', ...patch,
});

check('contract violations empty', tg.truthfulGainsViolations().length === 0,
  tg.truthfulGainsViolations().join(','));
check('net-only: gross minus all five costs', tg.netGain(rec()).netUsd === 35);
check('UNKNOWN cost => UNKNOWN net, never zero', (() => {
  const n = tg.netGain(rec({ costs: { feesUsd: 2, gasUsd: null, taxesEstUsd: 0, subscriptionsUsd: 1, infrastructureUsd: 1 } }));
  return n.state === 'UNKNOWN' && n.netUsd === null && n.missing.includes('gas');
})());
check('taxes-est caps net reality at ESTIMATED', tg.netGain(rec({
  costs: { feesUsd: 2, gasUsd: 1, taxesEstUsd: 3, subscriptionsUsd: 1, infrastructureUsd: 1 },
})).netReality === 'ESTIMATED');
check('verified realized net-positive => FULL_CELEBRATION Silver/Great',
  (() => { const q = tg.qualifyGain(rec()); return q.outcome === 'FULL_CELEBRATION' && q.tier.medal === 'Silver' && q.tier.id === 'great'; })());
check('tiers Bronze5 Silver25 Gold100 Platinum250 Diamond1000',
  tg.VICTORY_TIERS.map((t) => `${t.medal}$${t.minNetUsd}`).join(' ') ===
  'Bronze$5 Silver$25 Gold$100 Platinum$250 Diamond$1000' &&
  tg.tierForNet(1000).id === 'legendary' && tg.tierForNet(4.99) === null && tg.tierForNet(null) === null);
check('estimated => moderate only', tg.qualifyGain(rec({ reality: 'ESTIMATED' })).outcome === 'MODERATE_RECOGNITION');
check('unrealized => small glow only, no tier',
  (() => { const q = tg.qualifyGain(rec({ realization: 'UNREALIZED' })); return q.outcome === 'SMALL_GLOW_ONLY' && q.tier === null; })());
check('simulated/projected blocked', tg.qualifyGain(rec({ reality: 'SIMULATED' })).outcome === 'BLOCKED' &&
  tg.qualifyGain(rec({ reality: 'PROJECTED' })).blockers.includes('PROJECTED'));
check('spike/data-error/critical/integrity blocked',
  tg.qualifyGain(rec({ spikeSuspected: true })).blockers.includes('SPIKE') &&
  tg.qualifyGain(rec({ dataError: true })).blockers.includes('DATA_ERROR') &&
  tg.qualifyGain(rec({ criticalAlertActive: true })).blockers.includes('CRITICAL_ALERT') &&
  tg.qualifyGain(rec({ integrityFailure: true })).blockers.includes('INTEGRITY_FAILURE'));
check('tiny sample + unknown sample blocked',
  tg.qualifyGain(rec({ sampleSize: 1 })).blockers.includes('TINY_SAMPLE') &&
  tg.qualifyGain(rec({ sampleSize: null })).blockers.includes('TINY_SAMPLE'));
check('net not positive / below threshold no win',
  tg.qualifyGain(rec({ grossUsd: 5 })).blockers.includes('NET_NOT_POSITIVE') &&
  tg.qualifyGain(rec({ grossUsd: 9, baselineNetUsd: 1 })).blockers.includes('BELOW_THRESHOLD'));
check('equal-timeframe only; unequal + no baseline honest',
  tg.compareEqualTimeframe(day('13'), 35, day('12'), 20).state === 'COMPARED' &&
  tg.compareEqualTimeframe(day('13'), 35, { startIso: '2026-12-06T00:00:00Z', endIso: '2026-12-12T23:59:00Z', label: 'week' }, 20).state === 'UNEQUAL_TIMEFRAME' &&
  tg.compareEqualTimeframe(day('13'), 35, null, null).state === 'NO_BASELINE' &&
  tg.compareEqualTimeframe(day('13'), 35, day('12'), 0).state === 'NO_BASELINE');
check('pct criteria 1/5/10/20/record',
  tg.PCT_CRITERIA.map((c) => c.id).join('/') === 'pct-1/pct-5/pct-10/pct-20/record' &&
  tg.compareEqualTimeframe(day('13'), 24, day('12'), 20).criterion === 'pct-20' &&
  tg.compareEqualTimeframe(day('13'), 35, day('12'), 20, 30).criterion === 'record');
check('anti-luck stability: stable vs spike-dominated vs unknown',
  tg.assessStability([5, 6, 5, 6], { minDays: 3, maxLargestDaySharePct: 60 }).stability === 'STABLE' &&
  tg.assessStability([1, 1, 100], { minDays: 3, maxLargestDaySharePct: 60 }).stability === 'FRAGILE' &&
  tg.assessStability([5, null, 5], { minDays: 3, maxLargestDaySharePct: 60 }).stability === 'UNKNOWN');
check('profiles instant switching, mode/report preserved',
  (() => { const c = tg.switchProfile({ ...tg.DEFAULT_VICTORY_SETTINGS, mode: 'POINT', dailyReportTime: '20:30' }, 'CONSERVATIVE');
    return c.profile === 'CONSERVATIVE' && c.minNetUsd === 25 && c.mode === 'POINT' && c.dailyReportTime === '20:30' && c.requireStability; })());
check('anti-manipulation floors clamp custom settings',
  (() => { const s = tg.enforceFloors({ ...tg.DEFAULT_VICTORY_SETTINGS, minSampleSize: 1, maxLargestDaySharePct: 99, minNetUsd: 0 });
    return s.minSampleSize === 3 && s.maxLargestDaySharePct === 80 && s.minNetUsd > 0; })());
check('weights Daniel formula 40/20/15/15/10, validator catches bad sum',
  tg.VICTORY_AREA_WEIGHTS.map((a) => a.weightPct).join('/') === '40/20/15/15/10' &&
  tg.validateVictorySettings({ ...tg.DEFAULT_VICTORY_SETTINGS, areaWeights: { earnings: 50, savings: 20, productivity: 15, bot: 15, platform: 10 } }).length > 0);
check('weighted victory: known math, missing area UNKNOWN never zero-filled',
  (() => { const areas = tg.VICTORY_AREA_WEIGHTS.map((a) => ({ area: a.id, pctChange: 10, reality: 'VERIFIED', qualitative: 'recorded' }));
    const w = tg.weightedVictory(areas);
    const partial = tg.weightedVictory(areas.slice(0, 4));
    return w.state === 'KNOWN' && Math.abs(w.weightedPct - 10) < 1e-9 &&
      partial.state === 'UNKNOWN' && partial.weightedPct === null && partial.missingAreas.includes('platform') &&
      w.note.includes('not a confidence or risk score'); })());
check('points: verified qualifies, simulated blocked, empty UNKNOWN',
  tg.qualifyPoints([{ id: 'p1', points: 150, reality: 'VERIFIED', provenance: 'recorded', sampleSize: 10 }]).outcome === 'FULL_CELEBRATION' &&
  tg.qualifyPoints([{ id: 'p2', points: 999, reality: 'SIMULATED', provenance: 'paper', sampleSize: 10 }]).outcome === 'BLOCKED' &&
  tg.qualifyPoints([]).verifiedPoints === null);
check('mode gate money/point/hybrid',
  tg.qualifyByMode(tg.qualifyGain(rec()), null, { ...tg.DEFAULT_VICTORY_SETTINGS, mode: 'MONEY' }) === 'FULL_CELEBRATION' &&
  tg.qualifyByMode(tg.qualifyGain(rec()), null, { ...tg.DEFAULT_VICTORY_SETTINGS, mode: 'POINT' }) === 'NO_VERIFIED_WIN');
check('transparency card names missing inputs + provenance',
  (() => { const r = rec({ costs: { feesUsd: null, gasUsd: 1, taxesEstUsd: 0, subscriptionsUsd: 1, infrastructureUsd: 1 } });
    const card = tg.transparencyCard(r, tg.qualifyGain(r));
    return card.netUsd === null && card.missingInputs.includes('fees') && card.plainLanguage.includes('never shown as $0'); })());
check('STAR audit checklist all-pass only for clean verified win',
  tg.auditPassed(tg.starAuditChecklist(rec(), tg.qualifyGain(rec()))) &&
  !tg.auditPassed(tg.starAuditChecklist(rec({ reality: 'SIMULATED' }), tg.qualifyGain(rec({ reality: 'SIMULATED' })))));
check('9PM report: no records => NO_VERIFIED_WIN, NO_DATA, UNKNOWN confidence',
  (() => { const r = tg.buildStarDailyReport({ dateLabel: 'Today', records: [] });
    return r.reportTime === '21:00' && r.result === 'NO_VERIFIED_WIN' && r.confidenceLabel === 'UNKNOWN' &&
      r.sections.length === 5 && r.sections.every((s) => s.summary.includes('NO_DATA')) &&
      r.celebrationPermitted === 'none' && r.starLine.includes('He reports'); })());
check('9PM report: verified win full celebration, sections labelled',
  (() => { const r = tg.buildStarDailyReport({ dateLabel: 'Today', records: [rec()] });
    return r.result === 'FULL_CELEBRATION' && r.confidenceLabel === 'VERIFIED' &&
      r.celebrationPermitted === 'full' && r.sections[0].reality === 'VERIFIED' &&
      r.sections.map((s) => s.id).join(',') === 'earnings,savings,productivity,bot-performance,system-health'; })());
check('report time configurable', tg.buildStarDailyReport({
  dateLabel: 'Today', records: [], settings: { ...tg.DEFAULT_VICTORY_SETTINGS, dailyReportTime: '20:00' },
}).reportTime === '20:00');
check('Green Victory Badges: 12 canonical, never ranked, verified-only earned',
  (() => { const badges = tg.greenVictoryBadges([{ tribeId: 'tribe-judah', record: rec() },
      { tribeId: 'tribe-reuben', record: rec({ reality: 'SIMULATED' }) }]);
    return badges.length === 12 && badges.every((b) => b.ranked === false) &&
      badges[0].displayName === 'JUDAH' && badges[0].state === 'EARNED' &&
      badges[1].state === 'NOT_EARNED' && badges[2].state === 'UNKNOWN' &&
      badges[11].displayName === 'BENJAMIN'; })());
check('only VERIFIED full celebration in reality classes',
  tg.GAIN_REALITY_CLASSES.filter((c) => c.celebration === 'full').map((c) => c.id).join() === 'VERIFIED' &&
  tg.TRUTHFUL_GAINS_EXECUTION_STATE === 'DISABLED');
check('package export + web shim single home',
  pkg.exports['./truthful-gains'] === './src/truthful-gains.ts' &&
  shim.includes("export * from '../packages/knowledge-data/src/truthful-gains'"));
check('web UI wired Settings -> Victory System, honest empty state',
  settingsWorld.includes("'Victory System'") && settingsWorld.includes('DailyVictoryPanel') &&
  webPanel.includes('NO_BASELINE'));
check('mobile/tablet panel wired in Settings, parity + PLANNED persistence',
  mobileSettings.includes('DailyVictoryPanel') && mobilePanel.includes('tablet') &&
  mobilePanel.includes('PLANNED') && mobilePanel.includes('NO_VERIFIED_WIN'));
check('doctrine: authority, integration point, LIVE vs PLANNED, counts preserved',
  doc.includes('authority') && doc.includes('Meaning Stars') && doc.includes('LIVE vs PLANNED') &&
  doc.includes('51/58') && doc.includes('IndexedDB stays v3'));

report();
