/* Bot Operations chat proper screen.
 * Lane B applied 2026-12-29 on development e4800cd (Daniel
 * Proceed; local patch, not pushed by this lane). Prep base b7c6b15.
 * Mount (minimal touch): BotOperations.tsx after
 * <StarPcConsoleSection />, passing measured activeWorkers=
 * {ops.runningIds.length}. No new route/WorldId (22-route smoke
 * unchanged). Profile/orb/talk-stage preselect via loadBotChatState
 * + setActiveBot + saveBotChatState — one shared active bot.
 *
 * Layout (A-E bands / 4 viewports, see spec §4-viewport checks):
 *  phone portrait: selector = horizontal scroll row on top,
 *    thread fills, composer pinned bottom, 44px targets.
 *  phone landscape: selector rail left (compact), thread right.
 *  tablet: rail + thread, top active-bot bar full width.
 *  desktop/PC: rail + thread + group roster column.
 * Honesty: NOT_CONNECTED chip (never green), measured active count
 * or UNKNOWN, voice switch PLANNED/disabled, replies labelled
 * RECORDED_STATE / NOT_CONNECTED, owner msgs PREPARED only.
 * No wings anywhere; figures reuse BotEmbodiment as-is.
 */
import React from 'react';
import {
  BOT_CHAT_ANGELS, BOT_CHAT_GROUP_KEY, BOT_CHAT_TRIBE, BOT_CHAT_TRUTH,
  BOT_CHAT_WORKERS, activeWorkersLabel, appendOwnerMessage, botChatBot,
  clearBotChatThread, loadBotChatState, saveBotChatState,
  setActiveBot, setCallMode, toggleGroupMember,
  type BotChatBot, type BotChatCallMode, type BotChatState,
} from '../bot-chat';
import { AngelFigure, StarFigure, TribeFigure, WorkerFigure } from './BotEmbodiment';
import { STAR_PC_CAPABILITIES } from '../star-pc-console';
import { ROUTING_AUTHORIZED_PROVIDERS } from '../bot-brain-router';

const chip = 'rounded-full border border-white/20 px-2 py-0.5 text-[11px] tracking-wide text-white/70';
const target = 'min-h-[44px] min-w-[44px]';

function Figure({ bot, size = 44 }: { bot: BotChatBot; size?: number }) {
  if (bot.kind === 'STAR') return <StarFigure size={size} />;
  if (bot.kind === 'ANGEL') return <AngelFigure angelId={bot.id} size={size} />;
  if (bot.kind === 'WORKER') return <WorkerFigure name={bot.name} size={size} />;
  return <TribeFigure principalId={bot.id} size={size} />;
}

export const BotChatScreen: React.FC<{
  /** Measured in-page count (ops.runningIds.length). Omit = UNKNOWN. */
  activeWorkers?: number;
  recordedByBotId?: Record<string, string>;
}> = ({ activeWorkers, recordedByBotId = {} }) => {
  const [state, setState] = React.useState<BotChatState>(loadBotChatState);
  const [draft, setDraft] = React.useState('');
  const [threadQuery, setThreadQuery] = React.useState('');
  const update = (next: BotChatState) => { setState(next); saveBotChatState(next); };

  const active = botChatBot(state.activeBotId);
  const inGroup = state.callMode === 'group';
  const thread = state.threads[inGroup ? BOT_CHAT_GROUP_KEY : state.activeBotId] ?? [];

  const selectorBtn = (bot: BotChatBot) => (
    <button key={bot.id} type="button" aria-pressed={bot.id === state.activeBotId}
      onClick={() => update(setActiveBot(state, bot.id))}
      className={`${target} flex shrink-0 items-center gap-2 rounded-xl border px-2 py-1 text-left ` +
        (bot.id === state.activeBotId
          ? 'border-violet-400 bg-violet-500/20 text-white'
          : 'border-white/10 bg-white/5 text-white/80')}>
      <Figure bot={bot} size={36} />
      <span className="text-sm font-semibold">{bot.name}</span>
      {bot.kind === 'STAR' && <span className="text-[11px] text-white/60">he/him · lead</span>}
    </button>
  );

  const modeBtn = (mode: BotChatCallMode, label: string, planned = false) => (
    <button key={mode} type="button" disabled={planned}
      aria-pressed={state.callMode === mode}
      title={planned ? BOT_CHAT_TRUTH.voice : label}
      onClick={() => update(setCallMode(state, mode))}
      className={`${target} rounded-full border px-3 text-sm ` +
        (planned
          ? 'cursor-not-allowed border-white/10 text-white/60'
          : state.callMode === mode
            ? 'border-violet-400 bg-violet-500/20 text-white'
            : 'border-white/15 text-white/75')}>
      {label}{planned ? ' · PLANNED' : ''}
    </button>
  );

  return (
    <section aria-label="Bot Operations chat"
      className="rounded-2xl border border-white/10 bg-black/40 p-3 text-white md:p-4">
      {/* Active-bot top bar — same state orb/profile/talk read */}
      <header className="flex flex-wrap items-center gap-3">
        <Figure bot={active} size={56} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-bold">
            {inGroup ? 'Group chat' : active.name}
            {active.kind === 'STAR' && !inGroup ? ' · he/him' : ''}
          </h2>
          <p className="text-xs text-white/60">
            Recorded-state replies only · execution DISABLED · bots prepare, Daniel signs
          </p>
        </div>
        <span className={chip}>REMOTE RUNTIME: {BOT_CHAT_TRUTH.remoteRuntime}</span>
        <span className={chip}>
          BRAIN ROUTING: {ROUTING_AUTHORIZED_PROVIDERS.length === 0
            ? 'NONE AUTHORIZED · cloud INFERENCE_GATED (Groq closest, gated)'
            : ROUTING_AUTHORIZED_PROVIDERS.join(', ')}
        </span>
        <span className={chip}>
          ACTIVE NOW: {activeWorkersLabel(activeWorkers)}
        </span>
        <div className="flex gap-2" role="group" aria-label="Call mode">
          {modeBtn('text', 'Text')}
          {modeBtn('voice', 'Voice', true)}
          {modeBtn('group', 'Group')}
        </div>
      </header>

      <div className="mt-3 flex flex-col gap-3 landscape:flex-row md:flex-row">
        {/* Selector rail: STAR + 12 canonical, Angels separate */}
        <nav aria-label="Select bot"
          className="flex gap-2 overflow-x-auto pb-1 md:max-h-[560px] md:w-56 md:flex-col md:overflow-y-auto md:overflow-x-hidden">
          {selectorBtn(botChatBot('star'))}
          {BOT_CHAT_TRIBE.map(selectorBtn)}
          <p className="shrink-0 px-1 pt-2 text-[11px] uppercase tracking-widest text-white/60">
            Workers — dynamic pool, no fixed roster
          </p>
          {selectorBtn(BOT_CHAT_WORKERS)}
          <p className="shrink-0 px-1 pt-2 text-[11px] uppercase tracking-widest text-white/60">
            Angels — separate registry, never Tribe
          </p>
          {BOT_CHAT_ANGELS.map(selectorBtn)}
        </nav>

        <div className="flex min-w-0 flex-1 flex-col">
          {inGroup && (
            <div className="mb-2 flex flex-wrap gap-2" aria-label="Group roster">
              {[botChatBot('star'), ...BOT_CHAT_TRIBE].map((bot) => (
                <button key={bot.id} type="button"
                  disabled={bot.id === 'star'}
                  aria-pressed={state.groupIds.includes(bot.id)}
                  onClick={() => update(toggleGroupMember(state, bot.id))}
                  className={`${target} rounded-full border px-3 text-xs ` +
                    (state.groupIds.includes(bot.id)
                      ? 'border-violet-400 bg-violet-500/20'
                      : 'border-white/15 text-white/60')}>
                  {bot.name}{bot.id === 'star' ? ' (lead)' : state.groupIds.includes(bot.id) ? ' · in' : ' · join'}
                </button>
              ))}
            </div>
          )}

          {/* Muse-look thread list: local records only, searchable */}
          <div className="mb-2 flex flex-wrap items-center gap-2" aria-label="Threads">
            <input value={threadQuery} onChange={(e) => setThreadQuery(e.target.value)}
              placeholder="Search threads" aria-label="Search threads"
              className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-white/15 bg-black/50 px-3 text-sm md:max-w-56" />
            {Object.entries(state.threads)
              .filter(([k, msgs]) => msgs.length > 0 &&
                (k === BOT_CHAT_GROUP_KEY ? 'group chat' : botChatBot(k).name)
                  .toLowerCase().includes(threadQuery.trim().toLowerCase()))
              .map(([k, msgs]) => (
                <button key={k} type="button"
                  onClick={() => update(k === BOT_CHAT_GROUP_KEY
                    ? setCallMode(state, 'group')
                    : setCallMode(setActiveBot(state, k), 'text'))}
                  className="min-h-[44px] rounded-full border border-white/15 px-3 text-xs text-white/75">
                  {k === BOT_CHAT_GROUP_KEY ? 'Group chat' : botChatBot(k).name} · {msgs.length}
                </button>
              ))}
            {thread.length > 0 && (
              <button type="button"
                onClick={() => update(clearBotChatThread(state,
                  inGroup ? BOT_CHAT_GROUP_KEY : state.activeBotId))}
                className="min-h-[44px] rounded-full border border-white/15 px-3 text-xs text-white/60">
                Clear thread (local)
              </button>
            )}
          </div>

          {/* Tools drawer: derived capability states, none execute */}
          <details className="mb-2 rounded-xl border border-white/10 bg-white/5 p-2">
            <summary className="min-h-[44px] cursor-pointer text-sm font-semibold">
              Tools — honest state per capability
            </summary>
            <ul className="mt-1 space-y-1 text-xs text-white/70">
              {STAR_PC_CAPABILITIES.map((c) => (
                <li key={c.id} className="flex flex-wrap gap-2">
                  <span className="font-semibold text-white/85">{c.capability}</span>
                  <span className={chip}>{c.state}</span>
                  <span>{c.starBotsNow}</span>
                </li>
              ))}
            </ul>
          </details>

          {/* Thread */}
          <div className="min-h-[240px] flex-1 space-y-2 overflow-y-auto rounded-xl bg-white/5 p-3"
            aria-live="polite">
            {thread.length === 0 && (
              <p className="text-sm text-white/55">
                No messages recorded in this thread yet. NOT_CONNECTED — no live
                bot activity is claimed; replies come from recorded state only.
              </p>
            )}
            {thread.map((m) => (
              <div key={m.id}
                className={m.authorId === 'daniel' ? 'ml-auto max-w-[85%] text-right' : 'mr-auto max-w-[85%]'}>
                <p className="text-[11px] text-white/50">
                  {m.authorName} · {m.provenance} · {m.disposition}
                </p>
                <p className="inline-block rounded-2xl bg-white/10 px-3 py-2 text-left text-sm">{m.text}</p>
              </div>
            ))}
          </div>

          {/* Composer — PREPARED only, never executes/sends */}
          <form className="mt-2 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!draft.trim()) return;
              update(appendOwnerMessage(state, draft, recordedByBotId));
              setDraft('');
            }}>
            <label className="sr-only" htmlFor="bot-chat-input">
              Message {inGroup ? 'group' : active.name}
            </label>
            <button type="button" disabled title="Attach — PLANNED, not wired"
              className={`${target} cursor-not-allowed rounded-xl border border-white/10 px-3 text-sm text-white/60`}>
              Attach · PLANNED
            </button>
            <textarea id="bot-chat-input" value={draft} rows={2}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  if (draft.trim()) { update(appendOwnerMessage(state, draft, recordedByBotId)); setDraft(''); }
                }
              }}
              placeholder={`Message ${inGroup ? 'the group' : active.name} — saved as PREPARED (Enter sends, Shift+Enter new line)`}
              className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm" />
            <button type="button" disabled title={BOT_CHAT_TRUTH.voice}
              className={`${target} cursor-not-allowed rounded-xl border border-white/10 px-3 text-sm text-white/60`}>
              Mic · PLANNED
            </button>
            <button type="submit" className={`${target} rounded-xl bg-violet-600 px-4 text-sm font-semibold`}>
              Prepare
            </button>
          </form>
          <p className="mt-1 text-[11px] text-white/60">{BOT_CHAT_TRUTH.voice}</p>
        </div>
      </div>
    </section>
  );
};
