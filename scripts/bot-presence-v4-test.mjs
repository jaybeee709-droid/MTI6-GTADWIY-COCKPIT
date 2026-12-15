// Bot Presence v4: measured presence, turn engine, AGI unlock
// board, presence-aware picks. Runtime assertions over the real
// bundled logic + surface wiring checks. Identity law: STAR
// he/him Daniel portrait, canonical 12 Tribe, 7 approved Angels, roles are assignments never renames, photoreal Phase 2
// PLANNED, voice mimic consent-only own voice, execution off.
import { readFileSync } from 'node:fs';
import { finish, loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('Bot Presence v4');
/* Logic module imports the angel registry (extensionless), so
 * bundle it like the other suites instead of Node type-stripping. */
const m = await loadBundled('packages/knowledge-data/src/bot-presence-v4.ts', 'bot-presence-v4');
const ui = readFileSync('src/worlds/BotPresenceBoard.tsx', 'utf8');
const ops = readFileSync('src/worlds/BotOperations.tsx', 'utf8');

check('canonical roster 1+12+7 exact', m.CANONICAL_ROSTER.length === 20
  && m.rosterViolations(m.CANONICAL_ROSTER).length === 0
  && m.CANONICAL_TRIBE.join(',') === 'JUDAH,REUBEN,GAD,ASHER,NAPHTALI,MANASSEH,SIMEON,LEVI,ISSACHAR,ZEBULUN,JOSEPH,BENJAMIN'
  && m.APPROVED_ANGELS.join(',') === 'MICHAEL,GABRIEL,RAPHAEL,URIEL,RAGUEL,SARIEL,REMIEL');
check('roster guard catches rename/role-name/angel-as-tribe',
  m.rosterViolations(m.CANONICAL_ROSTER.map((r) => r.name === 'GAD' ? { ...r, name: 'Risk Bot' } : r)).length > 0
  && m.rosterViolations(m.CANONICAL_ROSTER.map((r) => r.name === 'GAD' ? { ...r, name: 'MICHAEL' } : r)).length > 0
  && m.rosterViolations([...m.CANONICAL_ROSTER, { id: 'angel-raguel', name: 'RAGUEL', kind: 'ANGEL' }]).length > 0);

const cold = m.derivePresence({ pageOpen: false, runningBotIds: [], speakingBotId: null,
  joinedBotIds: [], server: { state: null, tickCount: null, lastRunAt: null, latestPrincipals: [] } });
check('unmeasured presence claims nothing', cold.every((r) => r.state === 'PLANNED')
  && m.presenceCounts(cold).PLANNED === 20);
const now = Date.now();
const fresh = m.derivePresence({ pageOpen: true, runningBotIds: ['tribe-gad'],
  speakingBotId: 'star', joinedBotIds: ['star', 'tribe-judah'],
  server: { state: 'RUNNING_VIA_DRIVER', tickCount: 17, lastRunAt: new Date(now - 5 * 60000).toISOString(),
    latestPrincipals: ['JUDAH', 'LEVI'] }, nowMs: now });
check('measured presence LIVE/PAGE_OPEN/SERVER_TICK',
  fresh.find((r) => r.name === 'STAR').state === 'LIVE'
  && fresh.find((r) => r.name === 'GAD').label === 'WORKING_PAGE'
  && fresh.find((r) => r.name === 'LEVI').state === 'SERVER_TICK'
  && fresh.find((r) => r.name === 'JUDAH').state === 'SERVER_TICK'
  && fresh.find((r) => r.name === 'MICHAEL').label === 'SECURITY_STANDBY');
const stale = m.derivePresence({ pageOpen: false, runningBotIds: [], speakingBotId: null,
  joinedBotIds: [], server: { state: 'STALE', tickCount: 17,
    lastRunAt: new Date(now - 3 * 3600000).toISOString(), latestPrincipals: ['JUDAH'] }, nowMs: now });
check('stale tick downgrades to standby', stale.every((r) => r.state !== 'SERVER_TICK'));

const seat = (id, name, level, extra = {}) => ({ id, name, level, rank: 0, joinedAt: 0,
  handRaisedAt: null, turnsTaken: 0, urgentAlert: false, ...extra });
const seats = [seat('star', 'STAR', 'lead'),
  seat('tribe-judah', 'JUDAH', 'active', { turnsTaken: 3 }),
  seat('tribe-gad', 'GAD', 'active', { handRaisedAt: 100 }),
  seat('tribe-levi', 'LEVI', 'muted', { handRaisedAt: 50, urgentAlert: true }),
  seat('tribe-aser', 'ASHER', 'observer')];
check('turn queue hand>lead>fairness, muted/observer excluded',
  m.turnQueue(seats).map((s) => s.name).join(',') === 'GAD,STAR,JUDAH');
check('urgent confirmed alert preempts', m.turnQueue(seats.map((s) =>
  s.name === 'JUDAH' ? { ...s, urgentAlert: true } : s))[0].name === 'JUDAH'
  && m.mayInterrupt(seats[0], { ...seats[1], urgentAlert: true }, 'urgent-alert')
  && !m.mayInterrupt(seats[0], seats[1], 'none')
  && m.mayInterrupt(seats[0], seats[1], 'owner-barge-in'));
check('composeTurn recorded line only, never fabricated',
  m.composeTurn(seats, []) === null
  && m.composeTurn(seats, [{ botId: 'tribe-gad', text: 'Recorded assignment line.',
    source: 'recorded assignment', at: new Date(now).toISOString() }])?.name === 'GAD'
  && m.composeTurn(seats, [{ botId: 'tribe-gad', text: 'Trade executed and signed.',
    source: 'x', at: new Date(now).toISOString() }]) === null);
check('recordTurn fairness + hand lowered',
  m.recordTurn(seats, 'tribe-gad').find((s) => s.name === 'GAD').turnsTaken === 1
  && m.recordTurn(seats, 'tribe-gad').find((s) => s.name === 'GAD').handRaisedAt === null);

const board = Object.fromEntries(m.AGI_UNLOCK_BOARD.map((r) => [r.id, r]));
check('AGI unlock board honest states',
  board['photoreal-phase2'].state === 'PLANNED'
  && board['voice-mimic-own'].state === 'PLANNED'
  && /consent/i.test(board['voice-mimic-own'].ownerGate)
  && board['voice-clone-others'].state === 'NOT_CONNECTED'
  && board.execution.state === 'NOT_CONNECTED'
  && m.AGI_UNLOCK_BOARD.every((r) => r.unlock && r.ownerGate && r.evidenceRequired));

const picks = m.recommendForLane({ lane: 'Research', presence: fresh,
  assignments: { 'tribe-levi': 'Research' }, openTasks: { 'tribe-levi': 2 } });
check('lane picks STAR never, angels security-only, standby honest',
  picks.every((p) => p.name !== 'STAR')
  && picks.every((p) => !m.APPROVED_ANGELS.includes(p.name))
  && m.recommendForLane({ lane: 'Security / Alerts', presence: fresh, assignments: {}, openTasks: {} })
    .some((p) => p.name === 'MICHAEL')
  && m.recommendForLane({ lane: 'Research', presence: cold, assignments: {}, openTasks: {} })
    .every((p) => p.availability === 'STANDBY'));

check('whole-module honesty audit clean', m.presenceHonestyViolations().length === 0,
  m.presenceHonestyViolations().join(','));
check('board wired into Bot Operations + identity copy',
  ops.includes('BotPresenceBoard') && ui.includes("he/him")
  && ui.includes("Daniel's own portrait") && ui.includes('PHOTOREAL PHASE 2: PLANNED')
  && ui.includes('cloning other people stays NOT_CONNECTED')
  && ui.includes('EXECUTION: NOT_CONNECTED') && !ui.includes('Risk Bot'));
finish(report());
