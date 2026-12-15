// STAR Command + Bot Ops depth (Lane H): aggregation over real
// recorded state only — DEX 56/58+2 modes 31 bots 58/58, 7
// Angels, Earnings seams NOT_CONNECTED, wallet NOT_CONNECTED,
// Tribe boards UNASSIGNED honesty, read-only mission census,
// WORKERS ACTIVE = 0 NOT_CONNECTED. No fabricated activity.
import { readFileSync } from 'node:fs';
import { finish, loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('STAR Command');
const m = await loadBundled('src/star-command.ts', 'star-command');
const ui = readFileSync('src/worlds/StarCommandPanel.tsx', 'utf8');
const ops = readFileSync('src/worlds/BotOperations.tsx', 'utf8');

check('workers active zero not-connected', m.WORKERS_ACTIVE.count === 0
  && m.WORKERS_ACTIVE.state === 'NOT_CONNECTED'
  && m.STAR_COMMAND_EXECUTION === 'DISABLED');
check('honesty audit clean', m.starCommandHonestyViolations().length === 0);

const cold = m.starCommandSummary({ presence: [], assignments: {}, missions: [] });
check('dex counts preserved 56/58+2 modes31 bots58',
  cold.dex.live === 56 && cold.dex.structured === 2 && cold.dex.total === 58
  && cold.dex.modes === 31 && cold.dex.botsPresent === 58);
check('angels 7 approved separate registry', cold.angels.approved === 7
  && cold.angels.names.join(',') === 'MICHAEL,GABRIEL,RAPHAEL,URIEL,RAGUEL,SARIEL,REMIEL');
check('earnings seams drafted not connected', cold.earnings.seams === 23
  && cold.earnings.connected === 0
  && /NOT_CONNECTED/.test(cold.earnings.display));
check('wallet ships not-connected', cold.wallet.state === 'NOT_CONNECTED');
check('empty missions read NO_DATA never zero-achievement',
  cold.missions.state === 'NO_DATA' && /NO_DATA/.test(cold.missions.display));
check('tribe board canonical 12 all UNASSIGNED unrecorded',
  cold.tribe.length === 12
  && cold.tribe.map((t) => t.name).join(',') ===
    'JUDAH,REUBEN,GAD,ASHER,NAPHTALI,MANASSEH,SIMEON,LEVI,ISSACHAR,ZEBULUN,JOSEPH,BENJAMIN'
  && cold.tribe.every((t) => t.assignment === 'UNASSIGNED' && t.missionsRecorded === 0));
check('quests recorded-count bands honest',
  cold.quests.find((q) => q.id === 'dex-live').band === 'IN_PROGRESS'
  && cold.quests.find((q) => q.id === 'dex-bots').band === 'COMPLETE_RECORDED'
  && cold.quests.find((q) => q.id === 'angels').band === 'COMPLETE_RECORDED'
  && cold.quests.find((q) => q.id === 'tribe-assigned').band === 'NOT_STARTED'
  && cold.quests.find((q) => q.id === 'earnings-seams').band === 'NOT_CONNECTED'
  && cold.quests.find((q) => q.id === 'workers').recorded === 0);

const recorded = m.starCommandSummary({
  presence: [],
  assignments: { 'tribe-judah': { currentRole: 'Research', currentTask: 'DEX scan' } },
  missions: [
    { title: 'A', principalId: 'tribe-judah', state: 'PLANNING', approvalStatus: 'PENDING' },
    { title: 'B', principalId: null, state: 'AVAILABLE', approvalStatus: 'APPROVED' },
  ],
});
check('recorded assignment + mission census read-only',
  recorded.tribe[0].assignment === 'Research'
  && recorded.tribe[0].missionsRecorded === 1
  && recorded.tribe[0].missionsAwaitingOwner === 1
  && recorded.missions.state === 'RECORDED'
  && recorded.missions.total === 2
  && recorded.missions.awaitingOwner === 1
  && recorded.missions.unassigned === 1
  && recorded.quests.find((q) => q.id === 'tribe-assigned').recorded === 1);
check('assignment never renames principal',
  recorded.tribe[0].name === 'JUDAH' && recorded.tribe[0].id === 'tribe-judah');

check('panel mounted in Bot Operations', ops.includes('<StarCommandPanel />'));
check('panel colour law + pop-up + 360px guards',
  ui.includes('#8B5CFF') && ui.includes('role="dialog"')
  && ui.includes('min-h-[44px]') && ui.includes('min-w-0')
  && ui.includes('WORKERS ACTIVE') === false || ui.includes('summary.workers.display'));
check('panel claims no execution/activity',
  !/executed|signed and sent|workers running/i.test(ui));

finish(report());
