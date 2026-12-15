/* OpsHubSection — JSX section moved verbatim from BotOperations.tsx (v263 split).
 * Receives the whole operations state as `ops` and destructures only
 * the names this section references. No JSX, wording, or behaviour change. */
import { CONSOLE_TABS } from './BotOperations-core';
import type { BotOpsState } from './BotOperations-core';
import { Activity, Compass, Send, Shield, Sliders, Sparkles, Terminal, TrendingUp } from 'lucide-react';
import { TRIBE_PRINCIPALS } from '../worlds-data';
import { ROLE_LABELS, assignRole, assignTask, unassign } from '../principal-assignments';

export function OpsHubSection({ ops }: { ops: BotOpsState }) {
  const { activeTab, setActiveTab, selectedTribe, setSelectedTribe, consoleInput, setConsoleInput, assignments, setAssignments, rolePick, setRolePick, taskText, setTaskText, assignNote, setAssignNote, assignedCount, selectedAssignment, consoleHistory, handleSendCommand } = ops;
  return (
    <>
      {/* 3-Pane Operational Hub */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left Pane: Non-Crypto Opportunity Scanner + Operational Earnings Chart */}
        <div className="xl:col-span-4 space-y-4">
          <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono text-[#00B7FF]">
                <Compass className="h-4 w-4" />
                <span>NON-CRYPTO OPPORTUNITY SCANNER</span>
              </div>
              <span className="text-[10px] font-mono text-[#B8B8B8]">NO_DATA</span>
            </div>
            <div className="space-y-2">
              <div className="p-2.5 rounded-lg bg-[#151515] border border-white/10 space-y-1">
                <p className="text-xs text-[#B8B8B8]">No scanner feed is connected — no opportunities are shown.</p>
                <p className="text-[10px] font-mono text-white/60">OPPORTUNITIES: NO_DATA · FEED: NOT_CONNECTED</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono text-[#B8B8B8]">
                <TrendingUp className="h-4 w-4" />
                <span>OPERATIONAL EARNINGS</span>
              </div>
              <span className="text-[10px] font-mono text-[#B8B8B8]">NO_DATA</span>
            </div>
            <div className="rounded-lg bg-[#050505] border border-white/10 p-3 space-y-1">
              <p className="text-xs text-[#B8B8B8]">No earnings feed is connected — no trend is shown.</p>
              <p className="text-[11px] font-mono text-white/60">EARNINGS: NO_DATA · FEED: NOT_CONNECTED</p>
            </div>
          </div>
        </div>

        {/* Center Pane: Bot Operations Management */}
        <div className="xl:col-span-5 rounded-xl border border-white/10 bg-[#101010] p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono text-[#8B5CFF]">
              <Sliders className="h-4 w-4" />
              <span>BOT OPERATIONS MANAGEMENT</span>
            </div>
            <span className="text-[10px] font-mono text-[#B8B8B8]">
              {TRIBE_PRINCIPALS.length} PRINCIPALS · {assignedCount} ASSIGNED · {TRIBE_PRINCIPALS.length - assignedCount} UNASSIGNED
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CONSOLE_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-2 py-1 rounded text-[10px] font-mono transition ${
                  activeTab === tab
                    ? 'bg-[#00B7FF] text-[#050505] font-semibold'
                    : 'bg-[#151515] text-[#B8B8B8] border border-white/10'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {TRIBE_PRINCIPALS.map((tribe) => {
              const isSelected = tribe.id === selectedTribe;
              return (
                <button
                  key={tribe.id}
                  type="button"
                  onClick={() => setSelectedTribe(tribe.id)}
                  className={`p-3 rounded-lg border text-left transition space-y-1 ${
                    isSelected
                      ? 'bg-[#151515] border-[#8B5CFF]'
                      : 'bg-[#050505] border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">{tribe.displayName}</span>
                    <Shield className="h-3.5 w-3.5 text-[#8B5CFF]" />
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#B8B8B8]">
                    <span>TAB: {activeTab.toUpperCase()}</span>
                    <span>
                      {assignments[tribe.id]?.currentRole ??
                        (assignments[tribe.id]?.currentTask ? 'TASK SET' : 'UNASSIGNED')}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* OWNER ASSIGNMENT — selected principal (v150) */}
          <div className="p-3 rounded-lg bg-[#050505] border border-white/10 space-y-2.5">
            <p className="font-mono text-[10px] text-[#8B5CFF]">
              ASSIGNMENT — {TRIBE_PRINCIPALS.find((t) => t.id === selectedTribe)?.displayName ?? selectedTribe}
            </p>
            <p className="font-mono text-[10px] text-[#B8B8B8]">
              ROLE: {selectedAssignment?.currentRole ?? 'UNASSIGNED'} · TASK:{' '}
              {selectedAssignment?.currentTask ?? 'NONE RECORDED'} · HISTORY:{' '}
              {selectedAssignment?.history.length ?? 0} ENTRIES
            </p>
            <div className="flex flex-wrap gap-2">
              <select
                value={rolePick}
                onChange={(e) => setRolePick(e.target.value)}
                aria-label="Assignment role"
                className="h-9 rounded-lg border border-white/15 bg-[#101010] px-2 text-xs text-white outline-none focus:border-[#8B5CFF]"
              >
                {ROLE_LABELS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setAssignments((m) => assignRole(m, selectedTribe, rolePick, assignNote))}
                className="flex min-h-[44px] items-center rounded-lg bg-[#8B5CFF] px-3 text-xs font-semibold text-[#050505]"
              >
                ASSIGN ROLE
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                value={taskText}
                onChange={(e) => setTaskText(e.target.value)}
                placeholder="Task — e.g. Watch Aave markets on Ethereum"
                aria-label="Assignment task"
                className="h-9 min-w-[180px] flex-1 rounded-lg border border-white/15 bg-[#101010] px-2.5 text-xs text-white outline-none placeholder:text-[#B8B8B8]/70 focus:border-[#8B5CFF]"
              />
              <button
                type="button"
                onClick={() => {
                  if (taskText.trim()) {
                    setAssignments((m) => assignTask(m, selectedTribe, taskText, assignNote));
                    setTaskText('');
                  }
                }}
                className="flex min-h-[44px] items-center rounded-lg border border-[#8B5CFF]/60 px-3 text-xs font-semibold text-white"
              >
                ASSIGN TASK
              </button>
              <button
                type="button"
                onClick={() => setAssignments((m) => unassign(m, selectedTribe, assignNote))}
                className="flex min-h-[44px] items-center rounded-lg border border-white/15 px-3 font-mono text-[10px] text-[#B8B8B8]"
              >
                UNASSIGN
              </button>
            </div>
            <input
              value={assignNote}
              onChange={(e) => setAssignNote(e.target.value)}
              placeholder="Note for the history entry (optional)"
              aria-label="Assignment note"
              className="h-9 w-full rounded-lg border border-white/15 bg-[#101010] px-2.5 text-xs text-white outline-none placeholder:text-[#B8B8B8]/70 focus:border-[#8B5CFF]"
            />
            <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
              ASSIGNMENTS ARE OWNER RECORDS IN THE CANONICAL STORE — THEY SET ROLE AND TASK ONLY,
              NEVER IDENTITY. THE IN-PAGE RUNTIME (BELOW) EXECUTES RUNTIME TASKS FOR REAL WHILE
              THIS PAGE IS OPEN; A REMOTE ALWAYS-ON RUNTIME DOES NOT EXIST.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-[#050505] border border-white/10 text-xs font-mono text-[#B8B8B8] flex items-center gap-2">
            <Activity className="h-3.5 w-3.5 text-[#8B5CFF]" />
            <span>Runtime: READ-ONLY · NOT CONNECTED · Zero autonomous trades or payouts executed.</span>
          </div>
        </div>

        {/* Right Pane: #8B5CFF Purple Command Console (Demo — no AI backend) */}
        <div className="xl:col-span-3 rounded-xl border border-[#8B5CFF]/50 bg-[#101010] p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-[#8B5CFF]/25 pb-2.5">
              <div className="flex items-center gap-2 text-xs font-mono text-[#8B5CFF]">
                <Sparkles className="h-4 w-4" />
                <span>COMMAND CONSOLE — DEMO</span>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#8B5CFF]/15 border border-[#8B5CFF]/40 text-[#8B5CFF]">
                #8B5CFF
              </span>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto font-mono text-[11px]">
              {consoleHistory.map((entry, idx) => (
                <div
                  key={idx}
                  className={`p-2 rounded bg-[#151515] border-l-2 ${
                    entry.startsWith('>') ? 'border-white text-white' : 'border-[#8B5CFF] text-[#B8B8B8]'
                  }`}
                >
                  {entry}
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleSendCommand} className="space-y-2 pt-2 border-t border-white/10">
            <div className="flex items-center gap-2">
              <Terminal className="h-3.5 w-3.5 text-[#8B5CFF] shrink-0" />
              <input
                type="text"
                value={consoleInput}
                onChange={(e) => setConsoleInput(e.target.value)}
                aria-label="Log a note — demo, local only..." placeholder="Log a note — demo, local only..."
                className="w-full px-2.5 py-1.5 rounded bg-[#050505] border border-[#8B5CFF]/40 text-xs text-white placeholder-[#B8B8B8]/70 focus:outline-none focus:border-[#8B5CFF]"
              />
              <button
                type="submit"
                className="p-1.5 rounded bg-[#8B5CFF] text-[#050505] hover:opacity-90 transition"
                aria-label="Log note (demo)"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
