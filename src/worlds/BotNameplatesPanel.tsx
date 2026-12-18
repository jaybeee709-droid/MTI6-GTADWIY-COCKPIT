/* Bot labels + work board: big nameplates for STAR + 12 Tribe.
 * Daniel-first: >=56px taps, big words, read-to-me, icon+word
 * status (never colour alone). Electric blue / purple STAR /
 * silver / red BLOCKED only. Data: ../bot-nameplates (truth
 * labels consumed; no gateway calls, no fetch, location OFF). */
import React, { useMemo, useState } from 'react';
import {
  buildBotNameplates, nameplateSpeech, rollToNext, type BotNameplate,
} from '../bot-nameplates';

const ICON: Record<BotNameplate['status'], string> = {
  LIVE: '●', WORKING: '▶', 'NEEDS YOUR TAP': '▲',
  NOT_CONNECTED: '○', UNMEASURED: '◐', BLOCKED: '✕',
};
const big = 'min-h-[56px] rounded-xl border px-4 py-3 text-left focus:outline-none focus:ring-2 focus:ring-cyan-300';

function speak(text: string) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.95;
  window.speechSynthesis.speak(u);
}

export function BotNameplatesPanel() {
  const board = useMemo(buildBotNameplates, []);
  const [show, setShow] = useState(true);
  const [sel, setSel] = useState<BotNameplate>(board[0]);
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const summary = `Bot labels. STAR plus 12 Tribe. ` +
    board.map((b) => `${b.name}, ${b.role}, ${b.status}`).join('. ') +
    '. Execution DISABLED. Markets and wallets watch only.';

  return (
    <section aria-label="Bot labels and work board" className="rounded-xl border border-cyan-500/40 bg-black/60 p-4">
      <h4 className="text-xl font-black text-white">★ BOT LABELS — WHO DOES WHAT</h4>
      <p className="mt-1 text-base text-slate-200">
        STAR + 12 Tribe. Tap a bot for its big label. A seat is not proof a bot is
        working — status says the truth. Execution DISABLED · watch-only markets/wallets.
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <button type="button" aria-pressed={show} onClick={() => setShow(!show)}
          className={`${big} border-cyan-300 bg-[#00305c] text-base font-bold text-white`}>
          {show ? 'HIDE BOT LABELS' : 'SHOW BOT LABELS'}
        </button>
        <button type="button" disabled={!canSpeak} onClick={() => speak(summary)}
          className={`${big} border-cyan-400/60 text-base font-bold text-cyan-100 disabled:opacity-60`}>
          {canSpeak ? '▶ READ TO ME' : 'Read-to-me not on this device'}
        </button>
        <button type="button" onClick={() => window.speechSynthesis?.cancel()}
          className={`${big} border-slate-500 text-base font-bold text-slate-100`}>■ STOP</button>
      </div>

      {show && (
        <>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {board.map((b) => (
              <button key={b.id} type="button" aria-pressed={sel.id === b.id}
                onClick={() => setSel(b)}
                className={`${big} ${b.id === 'star'
                  ? 'border-[#8B5CFF] bg-[#1d1040]'
                  : sel.id === b.id ? 'border-cyan-300 bg-[#00305c]' : 'border-slate-600 bg-black/50'}`}>
                <span className={`block text-xl font-black ${b.id === 'star' ? 'text-[#C4B0FF]' : 'text-white'}`}>
                  {b.id === 'star' ? '★ ' : ''}{b.name}
                </span>
                <span className="block text-base font-bold text-cyan-100">{b.role} · {b.area}</span>
                <span className={`block text-base font-bold ${b.status === 'BLOCKED' ? 'text-red-400' : 'text-slate-200'}`}>
                  {ICON[b.status]} {b.status}{b.watchOnly ? ' · EXECUTION DISABLED · WATCH ONLY' : ''}
                </span>
                <span className="block text-base text-slate-300">{b.job}</span>
              </button>
            ))}
          </div>
          <div role="status" aria-live="polite" className="mt-3 rounded-xl border border-cyan-300/60 bg-[#001a33] p-4">
            <p className="text-2xl font-black text-white">{sel.id === 'star' ? '★ ' : ''}{sel.name} — {sel.role}</p>
            <p className="mt-1 text-lg text-slate-100">{ICON[sel.status]} {sel.status} · {sel.area}</p>
            <p className="mt-1 text-lg text-slate-100">{sel.job}</p>
            <p className="mt-1 text-base text-cyan-100">{rollToNext(board, sel.id)}</p>
            {sel.watchOnly && <p className="mt-1 text-base font-bold text-white">Execution DISABLED. Watch only — no trading, no moving money.</p>}
            <button type="button" disabled={!canSpeak} onClick={() => speak(nameplateSpeech(sel, board))}
              className={`${big} mt-3 w-full border-cyan-300 text-base font-bold text-white disabled:opacity-60`}>
              ▶ READ THIS BOT TO ME
            </button>
          </div>
        </>
      )}
    </section>
  );
}
