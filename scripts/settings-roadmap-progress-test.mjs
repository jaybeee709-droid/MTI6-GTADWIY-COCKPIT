/* Settings Roadmap progress: percent derived from item states
 * (phases 0-12), both denominators, bot queue, 95/95 record,
 * snapshot efa9b50, free-signup queue, wallet key rule. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';
const M = await loadBundled('src/settings-roadmap-progress.ts', 'settings-roadmap-progress');
const R = await loadBundled('src/settings-roadmap.ts', 'settings-roadmap');
const { check, report } = makeChecks('Settings roadmap progress');

check('validator clean', M.roadmapProgressProblems().length === 0,
  M.roadmapProgressProblems().join('; '));

const items = R.SETTINGS_ROADMAP.flatMap((p) => p.items);
const by = (s) => items.filter((i) => i.state === s).length;
const o = M.CURRENT_ROADMAP_PROGRESS;
const r1 = (n) => Math.round(n * 10) / 10;

check('counts match roadmap data exactly, sum to total',
  o.total === items.length
  && o.counts.DONE === by('DONE') && o.counts.IN_PROGRESS === by('IN_PROGRESS')
  && o.counts.NEXT === by('NEXT') && o.counts.WAITING_OWNER === by('WAITING_OWNER')
  && o.counts.GATED === by('GATED') && o.counts.PLANNED === by('PLANNED')
  && o.counts.DONE === R.ROADMAP_COUNTS.done
  && o.total === R.ROADMAP_COUNTS.items);
check('overall all-items percent recomputed from states (DONE full only)',
  o.allItems.denominator === o.total
  && o.allItems.percentDoneOnly === r1((100 * by('DONE')) / o.total)
  && o.allItems.percentWeighted
    === r1((100 * (by('DONE') + 0.5 * by('IN_PROGRESS'))) / o.total));
check('overall actionable percent excludes GATED + WAITING_OWNER, both views shown',
  o.actionable.denominator === o.total - by('GATED') - by('WAITING_OWNER')
  && o.actionable.percentDoneOnly
    === r1((100 * by('DONE')) / o.actionable.denominator)
  && o.actionable.percentWeighted
    === r1((100 * (by('DONE') + 0.5 * by('IN_PROGRESS'))) / o.actionable.denominator)
  && o.allItems.view !== o.actionable.view);
check('IN_PROGRESS partial labelled derived-not-measured, weight 0.5',
  M.IN_PROGRESS_WEIGHT === 0.5
  && o.label === 'DERIVED_NOT_MEASURED'
  && o.allItems.label === 'DERIVED_NOT_MEASURED'
  && o.actionable.label === 'DERIVED_NOT_MEASURED'
  && /derived-not-measured/.test(M.ROADMAP_PROGRESS_FORMULA)
  && o.allItems.percentWeighted >= o.allItems.percentDoneOnly);

/* Synthetic roadmap: formula pinned independent of live data. */
const item = (id, state) => ({
  id, label: id, detail: id, state, toggleable: false, botStep: `step ${id}`,
});
const synthetic = [{
  phaseNumber: 0, id: 'synthetic', title: 'Synthetic', icon: '', badge: '',
  items: ['DONE', 'IN_PROGRESS', 'NEXT', 'WAITING_OWNER', 'GATED', 'PLANNED']
    .map((s, i) => item(`s${i}`, s)),
}];
const so = M.overallRoadmapProgress(synthetic);
check('synthetic: 1 of each state -> all 16.7/25.0, actionable 25.0/37.5',
  so.allItems.denominator === 6 && so.allItems.percentDoneOnly === 16.7
  && so.allItems.percentWeighted === 25
  && so.actionable.denominator === 4 && so.actionable.percentDoneOnly === 25
  && so.actionable.percentWeighted === 37.5);
check('synthetic: NEXT/PLANNED/GATED/WAITING never count toward numerator',
  M.overallRoadmapProgress([{
    ...synthetic[0],
    items: [item('a', 'NEXT'), item('b', 'PLANNED')],
  }]).allItems.percentWeighted === 0);

const phases = M.phaseRoadmapProgress();
check('per-phase: 13 phases 0-12, totals sum to overall',
  phases.length === 13
  && phases.map((p) => p.phaseNumber).join(',') === '0,1,2,3,4,5,6,7,8,9,10,11,12'
  && phases.reduce((sum, p) => sum + p.total, 0) === o.total
  && phases.every((p) => p.allItems.denominator === p.total
    && p.actionable.denominator
      === p.total - p.counts.GATED - p.counts.WAITING_OWNER));
const gates = phases.find((p) => p.phaseNumber === 11);
check('phase 11 all GATED/WAITING: actionable percent null (NO_DATA), never 0',
  gates.actionable.denominator === 0
  && gates.actionable.percentDoneOnly === null
  && gates.actionable.percentWeighted === null
  && gates.allItems.percentDoneOnly === 0);

const queue = M.nextBotStepQueue();
check('bot queue: only IN_PROGRESS/NEXT/PLANNED, phase order, steps present',
  queue.length === by('IN_PROGRESS') + by('NEXT') + by('PLANNED')
  && queue.every((e) => ['IN_PROGRESS', 'NEXT', 'PLANNED'].includes(e.state)
    && e.botStep.length > 0)
  && queue.every((e, i) => i === 0 || queue[i - 1].phaseNumber <= e.phaseNumber));
check('bot queue: within a phase IN_PROGRESS before NEXT before PLANNED',
  (() => {
    const rank = { IN_PROGRESS: 0, NEXT: 1, PLANNED: 2 };
    return queue.every((e, i) => i === 0
      || queue[i - 1].phaseNumber !== e.phaseNumber
      || rank[queue[i - 1].state] <= rank[e.state]);
  })()
  && M.nextBotStepQueue(R.SETTINGS_ROADMAP, 3).length === 3
  && M.nextBotStepQueue(R.SETTINGS_ROADMAP, 0).length === 0);
const owner = M.ownerStepQueue();
check('owner queue: exactly GATED + WAITING_OWNER, gated carry gate reason',
  owner.length === by('GATED') + by('WAITING_OWNER')
  && owner.every((e) => e.state === 'GATED' || e.state === 'WAITING_OWNER')
  && owner.filter((e) => e.state === 'GATED').every((e) => e.gate)
  && !queue.some((e) => owner.some((w) => w.itemId === e.itemId)));

const t = M.SAVE_PUSH_THRESHOLDS;
check('95/95 record: push at 95 usage, save at 95 after push/build, record only',
  t.pushAtUsagePercent === 95 && t.saveAtUsagePercent === 95
  && t.basis === 'CLAUDE_USAGE_LIMIT_NOT_ROADMAP_PERCENT'
  && t.sequence.join('>') === 'BUILD_EVERYTHING>PUSH_AT_95>SAVE_AT_95_AFTER_PUSH_AND_BUILD'
  && t.recordOnly === true && t.measuresUsage === false
  && t.saveBefore95 === false
  && t.pushRequiresOwnerTap === true && t.execution === 'DISABLED');
check('threshold classifier: unknown UNKNOWN, below 95 below-push, 95 save, triggers nothing',
  M.savePushThresholdState(null).state === 'UNKNOWN'
  && M.savePushThresholdState(undefined).state === 'UNKNOWN'
  && M.savePushThresholdState(101).state === 'UNKNOWN'
  && M.savePushThresholdState(Number.NaN).state === 'UNKNOWN'
  && M.savePushThresholdState(90).state === 'BELOW_PUSH_THRESHOLD'
  && M.savePushThresholdState(94.9).state === 'BELOW_PUSH_THRESHOLD'
  && M.savePushThresholdState(95).state === 'SAVE_THRESHOLD_REACHED_RECORD_ONLY'
  && M.savePushThresholdState(95).recordOnly === true);

const config = JSON.parse(readFileSync(
  path.join(WORKTREE, 'src/config/settingsRoadmap.config.json'), 'utf8'));
check('config phases 0-12; push/save 95 roadmap percents, kept distinct from usage rule',
  config.phases.join(',') === '0,1,2,3,4,5,6,7,8,9,10,11,12'
  && config.pushAtPercent === 95 && config.saveAtPercent === 95
  && config.snapshotBase === 'efa9b50' && config.pushed === false
  && config.saved === false
  && config.freeSignupInProgress.join(',')
    === 'Groq,OpenWeather,DexPaprika,Finnhub,SerpApi,OpenAQ'
  && config.freeSignupKeysInNetlify === false
  && config.walletApiKeys === 'YES_DASHBOARD_TO_NETLIFY_SECRET_ONLY'
  && config.seedPhrase === 'NEVER' && config.privateKey === 'NEVER'
  && config.execution === 'DISABLED'
  && /do not conflate/.test(t.note));
check('snapshot counts derived at efa9b50: 50 items, 44.0/51.0 all, 59.5/68.9 actionable',
  o.total === 50 && o.counts.DONE === 22 && o.counts.IN_PROGRESS === 7
  && o.counts.NEXT === 5 && o.counts.WAITING_OWNER === 6
  && o.counts.GATED === 7 && o.counts.PLANNED === 3
  && o.allItems.percentDoneOnly === 44 && o.allItems.percentWeighted === 51
  && o.actionable.denominator === 37
  && o.actionable.percentDoneOnly === 59.5 && o.actionable.percentWeighted === 68.9
  && R.ROADMAP_SNAPSHOT.base === 'efa9b50' && R.ROADMAP_SNAPSHOT.pushed === false
  && R.FREE_SIGNUP_PROGRESS.map((q) => q.keyInNetlify).join(',') === 'true,true,true,true,false,true' // Dec 26 stored keys; SerpApi phone-blocked
  && R.WALLET_KEY_RULE.seedPhrase === 'NEVER'
  && R.ROADMAP_NEXT_STEPS.length === 7);
check('purity: repeated calls equal, roadmap data unmutated',
  JSON.stringify(M.overallRoadmapProgress()) === JSON.stringify(o)
  && items.length === R.ROADMAP_COUNTS.items);
finish(report);
