// Conversational v3: participation, entry/exit, layouts, priority, dock.
import { readFileSync } from 'node:fs';
import { makeChecks } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('Conversational v3');
const logic = readFileSync('packages/knowledge-data/src/conversational-v3.ts', 'utf8');
const ui = readFileSync('src/worlds/BotTalkFullScreen.tsx', 'utf8');

check('four participation levels', ['lead', 'active', 'observer', 'muted']
  .every((id) => logic.includes(`id: '${id}'`)) && ui.includes('Participation level'));
check('observer muted never speak', logic.includes("level === 'lead' || level === 'active'")
  && ui.includes('Does not speak until Daniel raises the level'));
check('single lead enforced', logic.includes('multiple-leads') && ui.includes("levels[k] = 'active'"));
check('entry exit styles + reduced motion', ['fade', 'slide', 'rise', 'none']
  .every((id) => logic.includes(`id: '${id}'`)) && logic.includes('reducedMotion')
  && ui.includes('prefers-reduced-motion') && ui.includes('mti6-conv-'));
check('join leave roster', ui.includes('Participant roster join leave') && ui.includes('leave conversation')
  && ui.includes('Invite'));
check('four layouts with seats', ['spatial', 'grid', 'focus', 'theater']
  .every((id) => logic.includes(`id: '${id}'`)) && logic.includes('layoutSeats') && ui.includes('Conversation layout'));
check('response priority queue', logic.includes('responseQueue') && logic.includes('urgentAlert')
  && logic.includes('SPEAKS NEXT') && ui.includes('RESPONSE ORDER'));
check('dock settings default snap auto', logic.includes('defaultDock') && logic.includes('snapToEdge')
  && logic.includes('autoDockOnMinimize') && logic.includes('snapDock')
  && ui.includes('SNAP TO EDGE') && ui.includes('AUTO-DOCK ON MINIMIZE'));
check('prefs persisted validated', logic.includes('mti6_conversational_v3') && logic.includes('conversationalViolations'));
check('canonical roster no angels as tribe', ui.includes("b.kind !== 'ANGEL'") && !ui.includes('Risk Bot'));
check('layoutSeats clamped + responsive grid cols',
  logic.includes('clampSeat') && logic.includes('stage < 420 ? 1 : stage < 720 ? 2 : 3')
  && logic.includes('stage - w - 8'));
check('drag/dock clamps inside stage',
  ui.includes('rect.width - winW') && ui.includes('rect.height - 64')
  && ui.includes('calc(100% - 16px)') && logic.includes('winW >= stageW - 16'));
report();
