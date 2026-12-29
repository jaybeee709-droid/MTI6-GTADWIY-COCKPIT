/* Bot chat model/screen checks — source-text parsing like the
 * other scripts/*-test.mjs. Destination: scripts/bot-chat-test.mjs.
 * Wire into scripts/run-all-tests.mjs beside star-pc-console-test.
 * NOTE: Angel count is intentionally NOT asserted as 4 or 7 here —
 * identity is derived from angel-registry; the 4-vs-7 discrepancy
 * is Daniel's call (see spec). Assert separation, not the count. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };
const root = new URL('../', import.meta.url).pathname;
const model = readFileSync(`${root}src/bot-chat.ts`, 'utf8');
const screen = readFileSync(`${root}src/worlds/BotChatScreen.tsx`, 'utf8');
const both = model + screen;
/* Code only (comments may name planned wiring / the no-wings law). */
const code = both.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

check('exports: roster, state, append, group, violations', () => {
  for (const n of ['BOT_CHAT_BOTS', 'BOT_CHAT_TRIBE', 'BOT_CHAT_ANGELS',
    'defaultBotChatState', 'sanitizeBotChatState', 'appendOwnerMessage',
    'setActiveBot', 'setCallMode', 'toggleGroupMember', 'botChatViolations']) {
    assert.ok(model.includes(n), `missing ${n}`);
  }
  assert.ok(screen.includes('export const BotChatScreen'));
});

check('roster derived once: TRIBE_PRINCIPALS + ANGEL_LOOKS, no re-typed names', () => {
  assert.ok(model.includes("from './worlds-data'"));
  assert.ok(model.includes('ANGEL_LOOKS'));
  for (const name of ['JUDAH', 'BENJAMIN', 'MICHAEL', 'REMIEL']) {
    assert.ok(!model.includes(`'${name}'`), `${name} re-typed in bot-chat.ts`);
  }
});

check('STAR default, he/him, no feminine STAR copy', () => {
  assert.ok(model.includes("activeBotId: 'star'"));
  assert.ok(both.includes('he/him'));
  assert.ok(!/\b(she|her|hers)\b/i.test(both.replace(/never|other/gi, '')),
    'feminine pronoun found — review manually before failing build');
});

check('DAN alias resolved, never seated; Angels never Tribe', () => {
  assert.ok(model.includes('resolvePrincipalAlias'));
  assert.ok(model.includes("b.name === 'DAN'"));
  assert.ok(screen.includes('separate registry, never Tribe'));
});

check('honest states: NOT_CONNECTED, measured-or-UNKNOWN, PREPARED only', () => {
  assert.ok(both.includes('NOT_CONNECTED'));
  assert.ok(model.includes('activeWorkersLabel')); assert.ok(screen.includes('activeWorkersLabel(activeWorkers)'));
  assert.ok(model.includes("disposition: 'PREPARED'"));
  assert.ok(!both.includes("'EXECUTED'"), 'no EXECUTED disposition may exist');
  assert.ok(!/earnings|balance|profit/i.test(screen), 'no money claims in chat screen');
});

check('voice PLANNED only: disabled switch, no mic/TTS wiring', () => {
  assert.ok(screen.includes("modeBtn('voice', 'Voice', true)"));
  assert.ok(!/from '[^']*(listen-once|voice-profiles)'/.test(code), 'no voice imports');
  assert.ok(!/\b(listenOnce|speakAs)\s*\(/.test(code), 'no voice calls');
  assert.ok(model.includes("mode === 'voice' ? s"));
});

check('no wings design', () => {
  const hits = code.match(/\bwing(s|ed)?\b/gi) ?? [];
  assert.equal(hits.length, 0, `wing mentions in code: ${hits.join(',')}`);
  assert.ok(!/winged|feather/i.test(code));
});

check('group thread: STAR lead cannot leave, join/leave toggles', () => {
  assert.ok(model.includes("botChatBot(id).id === 'star'"));
  assert.ok(screen.includes('toggleGroupMember'));
  assert.ok(model.includes("BOT_CHAT_GROUP_KEY = 'group'"));
});

check('storage: localStorage v1 key, no IndexedDB version touch', () => {
  assert.ok(model.includes("mti6_bot_chat_v1"));
  assert.ok(!both.includes('indexedDB'));
});

check('workers: one dynamic pool entry, no invented roster, WorkerFigure', () => {
  assert.ok(model.includes("BOT_CHAT_WORKERS"));
  assert.ok(model.includes("id: 'workers'"));
  assert.ok(screen.includes('WorkerFigure'));
  assert.ok(screen.includes('dynamic pool, no fixed roster'));
  assert.ok(model.includes('exactly one worker pool entry'));
});

check('tools drawer derived from STAR_PC_CAPABILITIES, states shown', () => {
  assert.ok(screen.includes("from '../star-pc-console'"));
  assert.ok(screen.includes('STAR_PC_CAPABILITIES.map'));
  assert.ok(screen.includes('Tools — honest state per capability'));
});

check('Muse-look thread list + search + local clear; multiline composer', () => {
  assert.ok(screen.includes('Search threads'));
  assert.ok(screen.includes('clearBotChatThread'));
  assert.ok(screen.includes('<textarea'));
  assert.ok(screen.includes('Shift+Enter'));
  assert.ok(screen.includes('Attach · PLANNED'));
  assert.ok(screen.includes('Mic · PLANNED'));
});

check('group v1 STAR+Tribe only (angels/workers excluded on sanitize)', () => {
  assert.ok(model.includes("b.kind === 'STAR' || b.kind === 'TRIBE'"));
});

console.log(`bot-chat-test: ${pass} checks passed`);
