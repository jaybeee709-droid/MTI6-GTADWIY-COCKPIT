/* StarPcConsoleSection — STAR at the top of Bot Operations,
 * laid out like a PC app window (owner Dec 28, 2026): STAR
 * banner first, Muse mascot companion row under STAR, then
 * lanes / chat / capability-ladder panes. Build the bots up
 * toward PC Muse ability, honestly: runtime OFF / shadow,
 * execution DISABLED, approvals are Daniel's taps. The
 * composer only PREPARES a local, session-only queue item —
 * nothing is sent, nothing runs, Daniel approves. Data comes
 * from ../star-pc-console (the one record); this file renders
 * it and keeps no private copy of a lane or capability. */
import { useRef, useState, type FC, type FormEvent } from 'react';
import { StarFigure } from './BotEmbodiment';
import {
  STAR_PC_CAPABILITIES,
  STAR_PC_GATES,
  STAR_PC_LANES,
  STAR_PC_TRUTH,
  starPcCounts,
} from '../star-pc-console';

const stateLabel = (state: string): string => state.replace(/_/g, ' ');

/* Chip colour by honest state word — never green for a thing
 * that is off, shadow, or not connected. */
const stateChipClass = (state: string): string => {
  const s = state.toUpperCase();
  if (s.includes('DISABLED') || s.includes('OFF') || s.includes('NOT'))
    return 'border-red-400/60 bg-red-500/15 text-red-200';
  if (s.includes('SHADOW') || s.includes('PREPARED') || s.includes('NEXT') || s.includes('BUILD'))
    return 'border-amber-300/60 bg-amber-400/15 text-amber-100';
  if (s.includes('READY') || s.includes('TESTED') || s.includes('AVAILABLE') || s.includes('LIVE'))
    return 'border-[#00B7FF]/60 bg-[#00B7FF]/15 text-cyan-100';
  return 'border-[#8B5CFF]/60 bg-[#8B5CFF]/15 text-violet-100';
};

const StateChip: FC<{ state: string }> = ({ state }) => (
  <span
    className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-sm font-bold leading-none ${stateChipClass(state)}`}
  >
    {stateLabel(state)}
  </span>
);

/* Original companion mascot, drawn here: a friendly round
 * spark. Companion only — STAR leads. */
const MuseMascot: FC<{ size?: number }> = ({ size = 76 }) => (
  <svg
    viewBox="0 0 120 120"
    width={size}
    height={size}
    role="img"
    aria-label="Muse mascot — friendly round spark companion"
    className="shrink-0"
  >
    <defs>
      <radialGradient id="starpc-mascot-body" cx="38%" cy="30%" r="80%">
        <stop offset="0%" stopColor="#7dd7ff" />
        <stop offset="55%" stopColor="#00B7FF" />
        <stop offset="100%" stopColor="#8B5CFF" />
      </radialGradient>
    </defs>
    {/* spark points around the round body */}
    <g fill="#8B5CFF" opacity="0.9">
      <path d="M60 2 L66 20 L54 20 Z" />
      <path d="M60 118 L66 100 L54 100 Z" />
      <path d="M2 60 L20 54 L20 66 Z" />
      <path d="M118 60 L100 54 L100 66 Z" />
      <path d="M18 18 L32 28 L24 36 Z" />
      <path d="M102 18 L96 36 L88 28 Z" />
      <path d="M18 102 L24 84 L32 92 Z" />
      <path d="M102 102 L88 92 L96 84 Z" />
    </g>
    <circle cx="60" cy="60" r="40" fill="url(#starpc-mascot-body)" stroke="#dff6ff" strokeWidth="2.5" />
    <ellipse cx="46" cy="42" rx="14" ry="9" fill="#ffffff" opacity="0.35" />
    {/* eyes + smile */}
    <circle cx="47" cy="56" r="5" fill="#050505" />
    <circle cx="73" cy="56" r="5" fill="#050505" />
    <circle cx="48.5" cy="54" r="1.8" fill="#ffffff" />
    <circle cx="74.5" cy="54" r="1.8" fill="#ffffff" />
    <path d="M48 70 Q60 80 72 70" fill="none" stroke="#050505" strokeWidth="3.5" strokeLinecap="round" />
    {/* cheeks */}
    <ellipse cx="38" cy="68" rx="6" ry="4" fill="#ff9ecb" opacity="0.75" />
    <ellipse cx="82" cy="68" rx="6" ry="4" fill="#ff9ecb" opacity="0.75" />
    {/* little waving arm */}
    <path d="M96 66 Q110 58 108 44" fill="none" stroke="#00B7FF" strokeWidth="7" strokeLinecap="round" />
    <circle cx="108" cy="42" r="6" fill="#7dd7ff" stroke="#dff6ff" strokeWidth="2" />
    {/* tiny star on the forehead */}
    <path
      d="M60 26 L63 34 L71 34 L65 39 L67 47 L60 42 L53 47 L55 39 L49 34 L57 34 Z"
      fill="#ffe27a"
      stroke="#e8b64c"
      strokeWidth="1.2"
    />
  </svg>
);

type PreparedItem = { id: number; laneTitle: string; text: string };

export const StarPcConsoleSection: FC = () => {
  const counts = starPcCounts();
  const [selectedId, setSelectedId] = useState<string>(STAR_PC_LANES[0]?.id ?? '');
  const selected = STAR_PC_LANES.find((lane) => lane.id === selectedId) ?? STAR_PC_LANES[0];
  const [draft, setDraft] = useState('');
  const [queue, setQueue] = useState<PreparedItem[]>([]);
  const nextId = useRef(1);

  const prepare = (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !selected) return;
    setQueue((items) => [...items, { id: nextId.current++, laneTitle: selected.title, text }]);
    setDraft('');
  };

  return (
    <section aria-label="STAR PC console" className="w-full">
      {/* PC app window */}
      <div className="overflow-hidden rounded-3xl border border-[#8B5CFF]/50 bg-[#050505] shadow-[0_0_40px_rgba(139,92,255,0.25)]">
        {/* window chrome */}
        <div className="flex min-h-[52px] flex-wrap items-center gap-3 border-b border-white/10 bg-[#101010] px-4 py-2">
          <span aria-hidden="true" className="flex gap-2">
            <span className="h-3.5 w-3.5 rounded-full bg-[#ff5f57]" />
            <span className="h-3.5 w-3.5 rounded-full bg-[#febc2e]" />
            <span className="h-3.5 w-3.5 rounded-full bg-[#28c840]" />
          </span>
          <p className="text-base font-bold text-white">STAR — Bot Operations</p>
          <p className="ml-auto text-sm text-white/60">PC app look, inside MTI6</p>
        </div>

        {/* STAR banner — very top inside the window */}
        <div className="flex flex-wrap items-center gap-4 border-b border-[#8B5CFF]/40 bg-gradient-to-r from-[#8B5CFF]/25 via-[#101010] to-[#00B7FF]/15 px-4 py-4 sm:px-6">
          <StarFigure size={118} expression="idle" />
          <div className="min-w-[240px] flex-1">
            <p className="text-sm font-bold uppercase tracking-widest text-[#00B7FF]">
              STAR leads the bots
            </p>
            <h2 className="text-5xl font-black leading-none text-white">STAR</h2>
            <p className="mt-2 text-base text-white/85">
              Supervisor of the bot team. Building the bots up toward PC Muse ability, one lane
              at a time.
            </p>
            <p className="mt-2 text-base font-bold text-white">{STAR_PC_TRUTH.headline}</p>
            <ul className="mt-1 space-y-1">
              {STAR_PC_TRUTH.lines.map((line) => (
                <li key={line} className="text-sm text-white/75">
                  {line}
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2">
              <StateChip state="RUNTIME OFF" />
              <StateChip state="SHADOW" />
              <StateChip state="EXECUTION DISABLED" />
              <StateChip state="DANIEL TAPS APPROVALS" />
            </div>
          </div>
        </div>

        {/* Muse mascot row — directly under STAR */}
        <div className="flex flex-wrap items-center gap-4 border-b border-[#00B7FF]/30 bg-[#101010] px-4 py-3 sm:px-6">
          <MuseMascot size={76} />
          <div className="min-w-[220px] flex-1">
            <p className="text-lg font-bold text-white">Muse mascot — companion, STAR leads</p>
            <p className="text-sm text-white/75">
              The mascot sits beside STAR. STAR runs the team. Nothing runs for real until Daniel
              taps approve.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-sm font-bold text-white">
            <span className="rounded-full border border-white/20 bg-white/5 px-3 py-1.5">
              {counts.lanes} lanes
            </span>
            <span className="rounded-full border border-white/20 bg-white/5 px-3 py-1.5">
              {counts.capabilities} capabilities
            </span>
            <span className="rounded-full border border-white/20 bg-white/5 px-3 py-1.5">
              {counts.gates} gates
            </span>
          </div>
        </div>

        {/* 3 panes: lanes | chat | inspector — stack on mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)_400px]">
          {/* left sidebar: lane list */}
          <nav aria-label="Bot lanes" className="border-b border-white/10 bg-[#0a0a0a] lg:border-b-0 lg:border-r">
            <p className="px-4 pt-4 text-sm font-bold uppercase tracking-widest text-white/60">
              Lanes — tap one
            </p>
            <div className="flex gap-2 overflow-x-auto p-3 lg:max-h-[760px] lg:flex-col lg:overflow-x-visible lg:overflow-y-auto">
              {STAR_PC_LANES.map((lane) => {
                const isSelected = selected?.id === lane.id;
                return (
                  <button
                    key={lane.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedId(lane.id)}
                    className={`min-h-[60px] min-w-[210px] shrink-0 rounded-2xl border px-4 py-3 text-left lg:min-w-0 ${
                      isSelected
                        ? 'border-[#8B5CFF] bg-[#8B5CFF]/25 text-white'
                        : 'border-white/15 bg-[#101010] text-white/85 hover:border-[#00B7FF]/60'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span aria-hidden="true" className="text-lg leading-none text-[#00B7FF]">
                        {lane.icon}
                      </span>
                      <span className="flex-1 text-base font-bold">{lane.title}</span>
                    </span>
                    <span className="mt-2 block">
                      <StateChip state={lane.state} />
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* center chat pane */}
          <div className="flex min-w-0 flex-col bg-[#050505]">
            {selected ? (
              <>
                <div className="border-b border-white/10 px-4 py-4 sm:px-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-2xl font-black text-white">{selected.title}</h3>
                    <StateChip state={selected.state} />
                  </div>
                  <p className="mt-1 text-base text-white/80">{selected.summary}</p>
                </div>

                <div className="space-y-4 px-4 py-5 sm:px-6">
                  {/* STAR bubble */}
                  <div className="flex items-start gap-3">
                    <StarFigure size={52} expression="talking" />
                    <div className="max-w-[85%] rounded-3xl rounded-tl-md border border-[#8B5CFF]/60 bg-[#8B5CFF]/15 px-4 py-3">
                      <p className="text-sm font-bold uppercase tracking-wide text-violet-200">
                        STAR — bot does
                      </p>
                      <p className="mt-1 text-base text-white">{selected.botDoes}</p>
                    </div>
                  </div>

                  {/* Daniel tap bubble */}
                  <div className="flex justify-end">
                    <div className="max-w-[85%] rounded-3xl rounded-tr-md border border-[#00B7FF]/60 bg-[#00B7FF]/15 px-4 py-3">
                      <p className="text-sm font-bold uppercase tracking-wide text-cyan-100">
                        Daniel taps
                      </p>
                      <p className="mt-1 text-base text-white">{selected.danielTap}</p>
                    </div>
                  </div>

                  {/* next build bubble */}
                  <div className="flex items-start gap-3">
                    <MuseMascot size={52} />
                    <div className="max-w-[85%] rounded-3xl rounded-tl-md border border-white/20 bg-[#101010] px-4 py-3">
                      <p className="text-sm font-bold uppercase tracking-wide text-white/70">
                        Next build — up toward PC Muse
                      </p>
                      <p className="mt-1 text-base text-white">{selected.nextBuild}</p>
                    </div>
                  </div>
                </div>

                {/* composer + prepared queue */}
                <div className="mt-auto border-t border-white/10 px-4 py-4 sm:px-6">
                  <form onSubmit={prepare} className="flex flex-col gap-2 sm:flex-row">
                    <label htmlFor="starpc-composer" className="sr-only">
                      Type a job for STAR to prepare
                    </label>
                    <input
                      id="starpc-composer"
                      type="text"
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      placeholder={`Ask STAR to prepare a ${selected.title} job…`}
                      className="min-h-[56px] flex-1 rounded-2xl border border-white/25 bg-[#101010] px-4 text-base text-white placeholder:text-white/60 focus:border-[#00B7FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00B7FF]"
                    />
                    <button
                      type="submit"
                      className="min-h-[56px] shrink-0 rounded-2xl bg-[#8B5CFF] px-6 text-base font-black text-[#050505] hover:bg-[#7a4bf0] focus:outline-none focus:ring-2 focus:ring-[#00B7FF]"
                    >
                      Prepare
                    </button>
                  </form>
                  <p className="mt-2 text-sm text-white/65">
                    Prepare only. Session-only list — not sent, not run. Daniel approves before
                    anything happens.
                  </p>

                  <h4 className="mt-4 text-base font-bold text-white">
                    Prepared queue ({queue.length})
                  </h4>
                  {queue.length === 0 ? (
                    <p className="mt-1 text-sm text-white/65">
                      Nothing prepared yet. Type a job above and tap Prepare.
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-2">
                      {queue.map((item) => (
                        <li
                          key={item.id}
                          className="flex flex-wrap items-center gap-3 rounded-2xl border border-amber-300/40 bg-amber-400/10 px-4 py-3"
                        >
                          <div className="min-w-[200px] flex-1">
                            <p className="text-sm font-bold text-amber-100">{item.laneTitle}</p>
                            <p className="text-base text-white">{item.text}</p>
                          </div>
                          <StateChip state="PREPARED" />
                          <button
                            type="button"
                            onClick={() =>
                              setQueue((items) => items.filter((entry) => entry.id !== item.id))
                            }
                            className="min-h-[48px] rounded-xl border border-white/30 px-4 text-sm font-bold text-white hover:border-red-300"
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            ) : (
              <p className="px-6 py-8 text-base text-white/75">
                No lanes recorded yet. Nothing is running.
              </p>
            )}
          </div>

          {/* right inspector: capability ladder + gates */}
          <aside
            aria-label="Capability ladder and gates"
            className="min-w-0 border-t border-white/10 bg-[#0a0a0a] lg:border-l lg:border-t-0"
          >
            <div className="px-4 pt-4 sm:px-5">
              <h3 className="text-xl font-black text-white">Capability ladder</h3>
              <p className="mt-1 text-sm text-white/70">
                PC Muse today → STAR bots now → build up next. Honest state on every row.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {Object.entries(counts.byState).map(([state, count]) => (
                  <span
                    key={state}
                    className={`rounded-full border px-2.5 py-1 text-sm font-bold leading-none ${stateChipClass(state)}`}
                  >
                    {stateLabel(state)}: {count}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-3 max-h-[540px] overflow-x-auto overflow-y-auto px-4 sm:px-5">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/20 text-white/60">
                    <th scope="col" className="py-2 pr-3 font-bold">Capability</th>
                    <th scope="col" className="py-2 pr-3 font-bold">PC Muse</th>
                    <th scope="col" className="py-2 pr-3 font-bold">STAR bots now</th>
                    <th scope="col" className="py-2 pr-3 font-bold">Build up next</th>
                    <th scope="col" className="py-2 font-bold">State</th>
                  </tr>
                </thead>
                <tbody>
                  {STAR_PC_CAPABILITIES.map((row) => (
                    <tr key={row.id} className="border-b border-white/10 align-top">
                      <th scope="row" className="py-3 pr-3 font-bold text-white">
                        {row.capability}
                      </th>
                      <td className="py-3 pr-3 text-white/80">{row.pcMuse}</td>
                      <td className="py-3 pr-3 text-white/80">{row.starBotsNow}</td>
                      <td className="py-3 pr-3 text-cyan-100">{row.buildUpNext}</td>
                      <td className="py-3">
                        <StateChip state={row.state} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-4 py-5 sm:px-5">
              <h3 className="text-xl font-black text-white">Gates — never crossed without Daniel</h3>
              <ul className="mt-3 space-y-2">
                {STAR_PC_GATES.map((gate) => (
                  <li
                    key={gate.id}
                    className="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3"
                  >
                    <p className="text-base font-bold text-white">{gate.label}</p>
                    <p className="mt-0.5 text-sm text-white/80">{gate.rule}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-white/65">
                Runtime OFF / shadow. Execution DISABLED. STAR prepares, Daniel taps, then — and
                only then — a lane can move.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};
