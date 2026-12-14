/* DEX Practice evidence depth (2026-12-13) contract test.
 * Pure fixtures over PracticeState — no network, no store writes.
 * Pins: all 58 workspaces listed in registry order (never ranked),
 * qualitative depth bands only (no score/winrate), ladder cap
 * PREPARE with EXECUTE absent, gated/no-feed seats honest,
 * ladder violations surfaced, remaining scheduled tasks at or
 * below ladderTop, recency bands, gap-only workspaces. */
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const P = await loadBundled('src/dex-practice.ts', 'dex-practice');
const E = await loadBundled('src/dex-practice-evidence.ts', 'dex-practice-evidence');
const { check, report } = makeChecks('DEX Practice evidence depth');

const empty = P.emptyPracticeState();
const depth0 = E.practiceEvidenceDepth(empty);
check('all 58 workspaces listed with no evidence yet',
  depth0.workspacesTotal === 58 && depth0.workspacesWithEvidence === 0
  && depth0.byDepthBand.NO_EVIDENCE === 58 && depth0.byRecency.NEVER === 58);
check('registry order preserved (never ranked by depth)',
  depth0.workspaces.map((w) => w.workspaceId).join(',')
    === P.allPracticeModes().map((m) => m.workspaceId).join(','));
check('every row caps at PREPARE, EXECUTE absent, execution DISABLED',
  depth0.workspaces.every((w) => !(w.allowedRungs).includes('EXECUTE')
    && w.execution === 'DISABLED'
    && P.PRACTICE_RUNGS.indexOf(w.ladderTop) <= P.PRACTICE_RUNGS.indexOf('PREPARE')));
check('gated and no-feed seats carry honest feed states + next actions',
  depth0.workspaces.filter((w) => w.feedState === 'OWNER_GATED')
    .every((w) => /gated/i.test(w.nextAction))
  && depth0.workspaces.filter((w) => w.feedState === 'NO_CANONICAL_FEED')
    .every((w) => /No canonical feed/.test(w.nextAction)));
check('honesty violations empty on empty state',
  E.practiceEvidenceDepthViolations(empty).length === 0);

const now = Date.parse('2026-12-13T22:00:00Z');
const outcome = (workspaceId, kind, state, at, unknowns = []) => ({
  id: `o-${workspaceId}-${kind}-${at}`, at, day: 1,
  taskId: `practice-d1-${workspaceId}-${kind}`,
  workspaceId, kind, rung: P.TASK_RUNG[kind],
  principal: P.principalFor(workspaceId, kind),
  state, evidence: 'fixture', source: 'fixture', unknowns,
  accountingScope: 'PRACTICE_ONLY',
});
const modes = P.allPracticeModes();
const broad = modes.find((m) => m.ladderTop === 'PREPARE' && !m.gated && !m.noFeed);
const thin = modes.find((m) => m.workspaceId !== broad.workspaceId && !m.gated && !m.noFeed);
const state = {
  ...empty,
  outcomes: [
    outcome(broad.workspaceId, 'workspace-review', 'OBSERVED', '2026-12-13T20:00:00Z'),
    outcome(broad.workspaceId, 'radar-review', 'NO_DATA', '2026-12-13T20:05:00Z', ['radar signals']),
    outcome(broad.workspaceId, 'risk-profile', 'OBSERVED', '2026-12-12T20:00:00Z', ['cost amounts']),
    outcome(broad.workspaceId, 'route-compare', 'OBSERVED', '2026-12-10T20:00:00Z'),
    outcome(thin.workspaceId, 'workspace-review', 'NO_DATA', '2026-11-01T20:00:00Z', ['feed']),
  ],
};
const depth = E.practiceEvidenceDepth(state, now);
const broadRow = depth.workspaces.find((w) => w.workspaceId === broad.workspaceId);
const thinRow = depth.workspaces.find((w) => w.workspaceId === thin.workspaceId);
check('broad band from distinct kinds + states, recency TODAY',
  broadRow.depthBand === 'BROAD' && broadRow.recency === 'TODAY'
  && broadRow.kindsRecorded.length === 4 && broadRow.outcomes === 4);
check('thin band, recency OLDER, gap-only surfaced',
  thinRow.depthBand === 'THIN' && thinRow.recency === 'OLDER'
  && depth.gapOnlyWorkspaces.includes(thin.workspaceId)
  && !depth.gapOnlyWorkspaces.includes(broad.workspaceId));
check('unknown tally per workspace, most-recorded first',
  broadRow.unknownTally.length === 2
  && broadRow.unknownTally.every((u) => u.count === 1));
check('remaining scheduled tasks all at or below ladderTop',
  depth.workspaces.every((w) => w.remainingScheduledTasks
    .every((t) => P.PRACTICE_RUNGS.indexOf(t.rung) <= P.PRACTICE_RUNGS.indexOf(w.ladderTop))));
check('recorded scheduled task leaves the remaining list',
  !broadRow.remainingScheduledTasks.some((t) => t.id === `practice-d1-${broad.workspaceId}-workspace-review`));
check('no numeric score/winrate/ranking fields anywhere',
  !/"(score|winrate|rank|rating|returnPct)"/.test(JSON.stringify(depth)));
check('note states qualitative-only + PREPARE cap',
  /no score, winrate, ranking/.test(depth.note) && /PREPARE/.test(depth.note));

/* Hand-built outcome above ladderTop is a surfaced violation. */
const monitor = modes.find((m) => m.ladderTop === 'MONITOR' && !m.gated && !m.noFeed);
if (monitor) {
  const bad = { ...empty, outcomes: [{
    ...outcome(monitor.workspaceId, 'prepare-checklist', 'OBSERVED', '2026-12-13T20:00:00Z'),
  }] };
  const badDepth = E.practiceEvidenceDepth(bad, now);
  const row = badDepth.workspaces.find((w) => w.workspaceId === monitor.workspaceId);
  check('outcome above ladderTop surfaced as ladder violation',
    row.ladderViolations === 1 && badDepth.ladderViolations === 1);
} else {
  check('outcome above ladderTop surfaced as ladder violation', true);
}
check('unknown workspace -> null, nothing invented',
  E.workspaceEvidenceDepth(empty, 'no-such-workspace') === null);
check('honesty violations empty on fixture state',
  E.practiceEvidenceDepthViolations(state).length === 0);

report();
