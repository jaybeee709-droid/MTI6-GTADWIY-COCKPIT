/* AGI districts headquarters overlay on the Globe (Daniel
 * 2026-12-13): 8 districts + named facilities as overlay
 * identity only — NO geographic pins, NO fake activity.
 * "STAR, show me the X team" opens that district's
 * headquarters showing actual recorded state only: team from
 * recorded assignments (+ Angel registry for Security),
 * presence measured (page-open / fresh server tick) or
 * UNKNOWN/PLANNED standby, Delivery + Real Estate honestly
 * NOT_CONNECTED. All truth comes from the shared contract
 * src/agi-districts.ts (packages/knowledge-data single home,
 * same module the Expo phone/tablet panel consumes).
 * STAR is he/him and supervises; execution DISABLED. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AGI_DISTRICTS, AGI_DOCTRINE, NEVER_FAKE_WORK_RULE,
  agiDistrictsViolations, agiPanelLayout, allDistrictSummaries,
  districtSummary, parseShowMeTeamQuery, starShowMeTeamLine,
  type DistrictId,
} from '../agi-districts';
import { derivePresence } from '../bot-presence-v4';
import { loadAssignments } from '../principal-assignments';
import { fetchServerBotStatus, type ServerBotStatus } from '../server-bot-runtime';

export const AgiHeadquarters: React.FC<{
  confirmedActiveAlert: boolean;
  onOpenTab: (tab: string) => void;
}> = ({ confirmedActiveAlert, onOpenTab }) => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<DistrictId>('research');
  const [query, setQuery] = useState('');
  const [starLine, setStarLine] = useState<string | null>(null);
  const [showDoctrine, setShowDoctrine] = useState(false);
  const [serverStatus, setServerStatus] = useState<ServerBotStatus | null>(null);
  const [measured, setMeasured] = useState(false);
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 390,
    height: typeof window !== 'undefined' ? window.innerHeight : 844,
  }));
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    const onResize = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  /* Server presence is measured only when Daniel opens the
   * headquarters — no probe on Globe load, no tick claimed
   * before the read lands. */
  useEffect(() => {
    if (!open || measured) return;
    let alive = true;
    fetchServerBotStatus().then((s) => {
      if (alive) { setServerStatus(s); setMeasured(true); }
    });
    return () => { alive = false; };
  }, [open, measured]);

  useEffect(() => {
    if (open) { wasOpen.current = true; return; }
    if (wasOpen.current) { wasOpen.current = false; launcherRef.current?.focus(); }
  }, [open]);

  const layout = agiPanelLayout(viewport.width, viewport.height);
  const inputs = useMemo(() => {
    const assignments = loadAssignments();
    return {
      assignments: Object.fromEntries(
        Object.entries(assignments).map(([id, a]) => [id, a.currentRole])),
      tasks: Object.fromEntries(
        Object.entries(assignments).map(([id, a]) => [id, a.currentTask])),
      presence: derivePresence({
        // Headquarters overlay open in this page = measured
        // page presence; no task/speech is claimed for anyone.
        pageOpen: open, runningBotIds: [], speakingBotId: null, joinedBotIds: [],
        server: {
          state: measured ? serverStatus?.state ?? null : null,
          tickCount: serverStatus?.tickCount ?? null,
          lastRunAt: serverStatus?.lastRunAt ?? null,
          latestPrincipals: serverStatus?.latest?.tasks.map((t) => t.principal) ?? [],
        },
      }),
      openTasks: null,
      confirmedActiveAlert,
    };
  }, [open, measured, serverStatus, confirmedActiveAlert]);

  const summaries = useMemo(() => allDistrictSummaries(inputs), [inputs]);
  const summary = useMemo(() => districtSummary(selected, inputs), [selected, inputs]);
  const violations = agiDistrictsViolations();

  const summon = () => {
    const id = parseShowMeTeamQuery(query);
    if (!id) {
      setStarLine('STAR: I did not match that to a district team — try “STAR, show me the research team” (Research, Security, Crypto, Infrastructure, Delivery, Commerce, Real Estate, Government). Nothing was guessed.');
      return;
    }
    setSelected(id);
    setStarLine(starShowMeTeamLine(districtSummary(id, inputs)));
  };

  if (!open) {
    return (
      <button
        ref={launcherRef}
        type="button"
        aria-expanded={false}
        aria-controls="mti6-agi-headquarters"
        aria-label="Open AGI districts headquarters — 8 districts, recorded team state only"
        onClick={() => setOpen(true)}
        className="flex min-h-[44px] min-w-[44px] items-center rounded-md border border-[#8B5CFF]/60 bg-[#050505]/85 px-2 font-mono text-[10px] font-bold text-white backdrop-blur hover:border-[#8B5CFF]"
      >
        DISTRICTS ▸
      </button>
    );
  }

  const d = summary.district;
  return (
    <section
      id="mti6-agi-headquarters"
      role="dialog"
      aria-label="AGI districts headquarters — recorded state only, no geographic pins"
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } }}
      className="fixed left-2 right-2 top-11 z-40 max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-xl border border-[#8B5CFF]/50 bg-[#050505]/97 p-3 shadow-[0_0_30px_rgba(139,92,255,.3)] backdrop-blur md:left-auto md:w-[min(760px,78vw)]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-bold text-white">
          🏛️ AGI DISTRICTS — HEADQUARTERS OVERLAY · {layout.band.toUpperCase()} · {layout.panes}
        </span>
        <button
          type="button"
          aria-expanded={true}
          aria-label="Close AGI districts headquarters"
          onClick={() => setOpen(false)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-white/25 font-mono text-white"
        >
          ✕
        </button>
      </div>
      <p className="mt-1 font-mono text-[10px] leading-snug text-[#B8B8B8]">
        STAR (he/him) supervises every district. Districts/facilities are headquarters
        identity over the Globe — <strong className="text-white">no geographic pins</strong>,
        no fake activity. Server presence: {!measured ? 'MEASURING…' : `${serverStatus?.state ?? 'UNKNOWN'} · ticks ${serverStatus?.tickCount ?? 'UNKNOWN'}`}.
        Execution DISABLED.
        {violations.length > 0 && <span className="text-[#FFB020]"> HONESTY VIOLATIONS: {violations.join(', ')}</span>}
      </p>

      {/* STAR summon */}
      <div className="mt-2 flex gap-1.5">
        <label className="sr-only" htmlFor="mti6-agi-summon">Ask STAR to show a district team</label>
        <input
          id="mti6-agi-summon"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') summon(); }}
          placeholder="STAR, show me the research team"
          className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-white/25 bg-[#101010] px-2 font-mono text-[11px] text-white placeholder:text-[#B8B8B8]"
        />
        <button
          type="button"
          onClick={summon}
          aria-label="Summon district team via STAR"
          className="min-h-[44px] shrink-0 rounded-lg border border-[#8B5CFF]/70 bg-[#8B5CFF]/20 px-3 font-mono text-[10px] font-bold text-white"
        >
          SHOW TEAM
        </button>
      </div>
      {starLine && (
        <p aria-live="polite" className="mt-2 rounded-lg border border-[#8B5CFF]/50 bg-[#8B5CFF]/10 p-2 font-mono text-[10px] leading-snug text-[#e6dcff]">
          {starLine}
        </p>
      )}

      {/* 8 districts */}
      <div
        className="mt-2 grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${layout.columns}, minmax(0,1fr))` }}
        role="group"
        aria-label="Eight AGI districts"
      >
        {summaries.map((s) => (
          <button
            key={s.district.id}
            type="button"
            aria-pressed={selected === s.district.id}
            aria-label={`${s.district.label} district — ${s.district.state}, team ${s.teamState}`}
            onClick={() => { setSelected(s.district.id); setStarLine(starShowMeTeamLine(s)); }}
            className={`min-h-[44px] rounded-lg border p-2 text-left ${
              s.tone === 'red'
                ? 'border-[#FF3B30] bg-[#FF3B30]/20'
                : selected === s.district.id
                  ? 'border-[#00B7FF]/80 bg-[#00B7FF]/10'
                  : 'border-white/20 bg-[#101010]'
            }`}
          >
            <span className="block font-mono text-[10px] font-bold text-white">
              {s.district.icon} {s.district.label.toUpperCase()}
            </span>
            <span className={`block font-mono text-[10px] ${s.district.state === 'RECORDED' ? 'text-[#d7f3ff]' : 'text-[#FFB020]'}`}>
              {s.district.state} · TEAM {s.teamState === 'UNKNOWN' ? 'UNKNOWN' : s.teamCount}
            </span>
          </button>
        ))}
      </div>

      {/* Headquarters detail */}
      <div
        aria-label={`${d.label} headquarters detail`}
        className={`mt-2 rounded-lg border p-2 ${summary.tone === 'red' ? 'border-[#FF3B30]/80' : 'border-white/20'} bg-[#0b0b0b]`}
      >
        <p className="font-mono text-[11px] font-bold text-white">
          {d.icon} {d.label.toUpperCase()} HEADQUARTERS · {d.state}
          <span className="ml-1 rounded border border-white/25 px-1 py-0.5 text-[10px] text-[#B8B8B8]">
            OVERLAY ONLY · NO PIN
          </span>
        </p>
        <p className="mt-1 font-mono text-[10px] leading-snug text-[#d7f3ff]">{d.purpose}</p>
        {summary.lines.map((line, i) => (
          <p key={i} className="font-mono text-[10px] leading-snug text-[#B8B8B8]">· {line}</p>
        ))}

        {summary.facilities.length > 0 && (
          <div aria-label={`${d.label} facilities`} className="mt-2">
            <p className="font-mono text-[10px] font-bold text-[#00B7FF]">FACILITIES — VIRTUAL HEADQUARTERS ROOMS</p>
            {summary.facilities.map((f) => (
              <p key={f.id} className="mt-1 rounded-lg border border-white/15 bg-[#101010] p-2 font-mono text-[10px] leading-snug text-[#B8B8B8]">
                <span className="font-bold text-white">{f.icon} {f.label} · {f.state}</span>
                {' — '}{f.purpose} {f.stateBasis}
              </p>
            ))}
          </div>
        )}

        <div aria-label={`${d.label} recorded team`} className="mt-2">
          <p className="font-mono text-[10px] font-bold text-[#8B5CFF]">
            TEAM — RECORDED STATE ONLY · SUPERVISOR STAR (he/him)
          </p>
          {summary.team.length === 0 ? (
            <p className="mt-1 font-mono text-[10px] text-[#FFB020]">
              {summary.teamState === 'UNKNOWN'
                ? 'UNKNOWN — assignments not measured here; count is not zero.'
                : 'NO_TEAM_RECORDED — assign a principal a recorded role for this district to seat a team.'}
            </p>
          ) : summary.team.map((m) => (
            <p key={m.id} className="mt-1 rounded-lg border border-white/15 bg-[#101010] p-2 font-mono text-[10px] leading-snug text-[#B8B8B8]">
              <span className="font-bold text-white">{m.name}</span>
              {` · ${m.kind} · assignment: ${m.assignment}`}
              {` · task: ${m.task ?? 'UNKNOWN'} · presence: ${m.presenceState}`}
              {` · open tasks: ${m.openTasks ?? 'UNKNOWN'}`}
              <span className="block">{m.presenceBasis}</span>
            </p>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onOpenTab(d.routeTab)}
          className="mt-2 min-h-[44px] w-full rounded-lg border border-[#00B7FF]/50 px-2 font-mono text-[10px] font-bold text-white"
        >
          OPEN {d.routeTab.toUpperCase()} →
        </button>
      </div>

      {/* Doctrine */}
      <button
        type="button"
        aria-expanded={showDoctrine}
        onClick={() => setShowDoctrine((v) => !v)}
        className="mt-2 min-h-[44px] w-full rounded-lg border border-white/25 px-2 font-mono text-[10px] font-bold text-white"
      >
        AGI DOCTRINE — TRADITIONAL AI vs MTI6 AGI WORLD {showDoctrine ? '▾' : '▸'}
      </button>
      {showDoctrine && (
        <div aria-label="AGI operating model doctrine" className="mt-2 space-y-1.5">
          <p className="rounded-lg border border-[#FFB020]/50 bg-[#FFB020]/10 p-2 font-mono text-[10px] leading-snug text-[#FFB020]">
            {NEVER_FAKE_WORK_RULE}
          </p>
          {AGI_DOCTRINE.map((row) => (
            <div key={row.id} className="rounded-lg border border-white/15 bg-[#101010] p-2">
              <p className="font-mono text-[10px] font-bold text-white">
                {row.topic.toUpperCase()} · {row.state}
              </p>
              <p className="font-mono text-[10px] leading-snug text-[#B8B8B8]">
                Traditional AI: {row.traditionalAi}
              </p>
              <p className="font-mono text-[10px] leading-snug text-[#d7f3ff]">
                MTI6 AGI World: {row.mti6AgiWorld}
              </p>
              <p className="font-mono text-[10px] leading-snug text-[#B8B8B8]">{row.basis}</p>
            </div>
          ))}
          <p className="font-mono text-[10px] text-[#B8B8B8]">
            Full doctrine: docs/AGI-OPERATING-MODEL.md · UNKNOWN never zero · no single score · execution DISABLED.
          </p>
        </div>
      )}
      <p className="mt-2 font-mono text-[10px] text-[#B8B8B8]">
        Districts: {AGI_DISTRICTS.map((x) => x.label).join(' · ')}
      </p>
    </section>
  );
};
