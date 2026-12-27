/* World Globe X slices panel (Daniel, 2026-12-13; track C):
 * (1) 12 toggleable Layers, (2) Command Mode / Relationship
 * View / Live reality classes + main selector, (3) GTADWIY
 * Free Roam / Story. All truth from the shared contract +
 * slices module (packages/knowledge-data single home, same
 * module mobile/tablet consumes). Honest states only: no fake
 * pins/deliveries/properties, crypto sphere-only (D6),
 * execution DISABLED, GTADWIY SIMULATION-labelled fictional.
 * 44px targets; transitions honour prefers-reduced-motion. */
import React, { useMemo, useState } from 'react';
import {
  GLOBEX_COMMAND_ACTIONS, GLOBEX_COMPANIONS, GLOBEX_MODES,
  GLOBEX_NEVER_FAKE_WORK, GLOBEX_VERBS, type GlobeXLayerId,
} from '../world-globe-x';
import {
  GLOBEX_CHECKPOINT_PLACES, GLOBEX_CITY_SYSTEMS, GLOBEX_EARNINGS_PIN_RULES,
  GLOBEX_GTADWIY_GUARDRAILS, GLOBEX_LIVE_MODES, GLOBEX_MAIN_SELECTOR,
  GLOBEX_REALITY_CLASSES, GLOBEX_SESSION_KEY, GLOBEX_SLICE_COMMANDS,
  GLOBEX_TRAVEL_MODES, GLOBEX_TRAVEL_VERBS,
  GLOBEX_VEHICLES, botLayerRows, defaultGlobeXSession,
  defaultLayerToggles, dispatchGlobeXCommand, gtadwiyModeLines,
  layerRows, relationshipChain, toggleGlobeXLayer,
  validateGlobeXSession, type GlobeXSession,
} from '../world-globe-x-slices';
import { loadAssignments } from '../principal-assignments';
import {
  globeXLayerReadiness, globeXModeLayerAvailability, globeXVerbCoverage,
} from '../meaning-stars-depth';

type Slice = 'layers' | 'command' | 'gtadwiy';
const btn = 'min-h-[44px] rounded-lg border px-2.5 py-1.5 text-left font-mono text-[10px] font-bold transition motion-reduce:transition-none';
const chip = (on: boolean) =>
  `${btn} ${on ? 'border-[#00B7FF] bg-[#00B7FF]/20 text-white' : 'border-white/20 text-[#B8B8B8] hover:border-[#00B7FF]/60 hover:text-white'}`;
const head = 'font-mono text-[10px] font-bold uppercase tracking-wider text-[#00B7FF]';
const body = 'font-mono text-[11px] leading-relaxed text-[#B8B8B8]';

function loadSession(): GlobeXSession {
  try {
    return validateGlobeXSession(JSON.parse(localStorage.getItem(GLOBEX_SESSION_KEY) ?? 'null'));
  } catch { return defaultGlobeXSession(); }
}

export const GlobeXPanel: React.FC<{
  focusLabel: string | null;
  onSelectWorld?: (world: string) => void;
}> = ({ focusLabel, onSelectWorld }) => {
  const [slice, setSlice] = useState<Slice>('layers');
  const [toggles, setToggles] = useState(defaultLayerToggles);
  const [botId, setBotId] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<string[]>([]);
  const [session, setSession] = useState<GlobeXSession>(loadSession);

  const assignments = useMemo(() => Object.fromEntries(
    Object.entries(loadAssignments()).map(([id, a]) => [id, { role: a.currentRole, task: a.currentTask }]),
  ), []);
  const layers = layerRows(toggles, assignments);
  // Depth: readiness from measured counts only — bot rows are
  // measured from recorded assignments; every other layer is
  // UNKNOWN (unmeasured, never zero, never self-declared LIVE).
  const readiness = globeXLayerReadiness({
    bot: botLayerRows(assignments).filter((b) => b.state === 'RECORDED').length,
  });
  const verbCoverage = globeXVerbCoverage();
  const bots = botLayerRows(assignments);
  const bot = bots.find((b) => b.id === botId);
  const chain = relationshipChain(focusLabel); // root UNKNOWN without provenance; never hardcoded

  const saveSession = (next: GlobeXSession) => {
    setSession(next);
    try { localStorage.setItem(GLOBEX_SESSION_KEY, JSON.stringify(next)); } catch { /* session-only */ }
  };

  return (
    <div className="space-y-3" aria-label="World Globe X — Living World Engine">
      <p className={body}>
        Globe X is a World Operating System, not a places map:{' '}
        {GLOBEX_VERBS.map((v) => v.label).join(' / ')}. {GLOBEX_NEVER_FAKE_WORK}
      </p>

      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Globe X slices">
        {([['layers', '🌐 Layers'], ['command', '🎛 Command'], ["gtadwiy", "🎮 Yahawah's World"]] as [Slice, string][]).map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={slice === id}
            onClick={() => setSlice(id)} className={chip(slice === id)}>{label}</button>
        ))}
      </div>

      <div>
        <p className={head}>Main selector</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {GLOBEX_MAIN_SELECTOR.map((e) => (
            <button key={e.id} type="button" title={e.note}
              aria-label={`${e.label} — ${e.state}. ${e.note}`}
              onClick={() => (e.world ? onSelectWorld?.(e.world) : setSlice('gtadwiy'))}
              className={chip(e.world === null && slice === 'gtadwiy')}>
              {e.label} · {e.state}
            </button>
          ))}
        </div>
      </div>

      {slice === 'layers' && (
        <div className="space-y-2">
          <p className={head}>12 Globe layers — toggle to inspect; nothing pins without a recorded source</p>
          <p className={body}>
            Layer readiness (measured counts only; unmeasured = UNKNOWN, never zero):{' '}
            {readiness.map((r) => `${r.label} ${r.readiness}${
              r.recordedCount === null ? '' : ` (${r.recordedCount})`}`).join(' · ')}
          </p>
          {layers.map((l) => (
            <div key={l.id} className="rounded-lg border border-white/12 p-2">
              <button type="button" aria-pressed={l.on}
                aria-label={`Toggle ${l.label} layer, state ${l.state}`}
                onClick={() => setToggles((t) => toggleGlobeXLayer(t, l.id as GlobeXLayerId))}
                className={`${chip(l.on)} w-full`}>
                {l.icon} {l.label} — {l.on ? 'ON' : 'OFF'} · {l.state} · pins: {l.flatMapPins}
                {' · recorded: '}{l.recordedCount === null ? 'UNKNOWN' : l.recordedCount}
              </button>
              {l.on && <p className={`${body} mt-1.5`}>{l.emptyLine}</p>}
              {l.id === 'earnings' && l.on && GLOBEX_EARNINGS_PIN_RULES.map((r) => (
                <p key={r} className={`${body} mt-1`}>D4 · {r}</p>
              ))}
              {l.id === 'bot' && l.on && (
                <div className="mt-2 space-y-1.5">
                  <p className={body}>Tap a bot — “show me” his workspace. Recorded assignments only; in-app worker runtime NOT_CONNECTED.</p>
                  <div className="flex flex-wrap gap-1.5">
                    {bots.map((b) => (
                      <button key={b.id} type="button" aria-pressed={botId === b.id}
                        aria-label={`Show me ${b.displayName} workspace`}
                        onClick={() => setBotId(botId === b.id ? null : b.id)}
                        className={chip(botId === b.id)}>
                        {b.displayName} · {b.state}
                      </button>
                    ))}
                  </div>
                  {bot && (
                    <p className={body}>
                      {bot.displayName} ({bot.pronouns}): {bot.assignment}. Workspace: {bot.workspace}.
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {slice === 'command' && (
        <div className="space-y-3">
          <div>
            <p className={head}>Modes</p>
            <p className={body}>{GLOBEX_MODES.map((m) => `${m.label} (${m.state})`).join(' · ')}</p>
            <p className={`${head} mt-2`}>Live modes</p>
            {GLOBEX_LIVE_MODES.map((m) => (
              <p key={m.id} className={body}>{m.label} · {m.state} — {m.note}</p>
            ))}
          </div>
          <div>
            <p className={head}>Command Mode — STAR (he/him) prepares; Daniel approves consequential steps</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {GLOBEX_COMMAND_ACTIONS.map((a) => (
                <button key={a.id} type="button"
                  disabled={a.execution === 'DISABLED'}
                  aria-label={`${a.label} — ${a.execution}${a.requiresOwnerApproval ? ', owner approval required' : ''}. ${a.note}`}
                  onClick={() => setOutcome(dispatchGlobeXCommand(a.id, { focusLabel, assignments }).lines)}
                  className={`${chip(false)} disabled:cursor-not-allowed disabled:border-[#FFB020]/50 disabled:text-[#FFB020]`}>
                  {a.label} [{a.execution}{a.requiresOwnerApproval ? ' · owner approval' : ''}]
                </button>
              ))}
              {GLOBEX_SLICE_COMMANDS.map((a) => (
                <button key={a.id} type="button"
                  aria-label={`${a.label} — ${a.execution}${a.requiresOwnerApproval ? ', owner approval required' : ''}. ${a.note}`}
                  onClick={() => setOutcome(dispatchGlobeXCommand(a.id, { focusLabel, assignments }).lines)}
                  className={chip(false)}>
                  {a.label} [{a.execution}{a.requiresOwnerApproval ? ' · owner approval' : ''}]
                </button>
              ))}
            </div>
            <p className={`${body} mt-1.5`}>Assign / Track / Monitor / Research / Investigate / Save / Alert — recorded assignments only; consequential actions await Daniel; Execute DISABLED.</p>
            {outcome.map((line, i) => <p key={`${i}-${line}`} className={`${body} mt-1.5`}>{line}</p>)}
          </div>
          <div>
            <p className={head}>Relationship View — {focusLabel ?? 'UNKNOWN focus'} chain (provenance-gated)</p>
            {chain.map((s) => (
              <p key={s.step} className={body}>
                {s.step === 'root' ? '⬢' : '→'} {s.label} · {s.state} · reality {s.reality} · {s.provenance}
              </p>
            ))}
          </div>
          <div>
            <p className={head}>Live reality classes</p>
            {GLOBEX_REALITY_CLASSES.map((c) => (
              <p key={c.id} className={body}>{c.label}: {c.rule}.</p>
            ))}
            <p className={body}>Live mode is NOT_CONNECTED until a provider connects — never simulated-as-live, red only CONFIRMED + ACTIVE.</p>
            <p className={`${head} mt-2`}>Verb coverage — actions serving each operating verb</p>
            {verbCoverage.map((vc) => (
              <p key={vc.verb} className={body}>
                {vc.label} · {vc.state} · actions:{' '}
                {vc.actionIds.length ? vc.actionIds.join(', ') : 'none wired yet (PLANNED)'}
              </p>
            ))}
            <p className={body}>
              {globeXModeLayerAvailability('mode-live', 'delivery').line}{' '}
              {globeXModeLayerAvailability('mode-free-roam', 'crypto').line}
            </p>
          </div>
        </div>
      )}

      {slice === 'gtadwiy' && (
        <div className="space-y-3">
          <p className={body}>Yahawah's World Free Roam / Story — SIMULATION, fictional only. No real vehicle, person, address or emergency service is touched.</p>
          {GLOBEX_GTADWIY_GUARDRAILS.map((g) => <p key={g} className={body}>· {g}</p>)}
          <div className="flex flex-wrap gap-1.5">
            {(['mode-free-roam', 'mode-story'] as const).map((m) => (
              <button key={m} type="button" aria-pressed={session.mode === m}
                onClick={() => saveSession({ ...session, mode: m })} className={chip(session.mode === m)}>
                {m === 'mode-free-roam' ? 'Free Roam' : 'Story'} · SIMULATION
              </button>
            ))}
          </div>
          <div>
            <p className={head}>Spawn vehicle (SIMULATION)</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {GLOBEX_VEHICLES.map((v) => (
                <button key={v.id} type="button" aria-pressed={session.vehicleId === v.id}
                  aria-label={`Spawn ${v.label} — simulation only`}
                  onClick={() => saveSession({ ...session, vehicleId: session.vehicleId === v.id ? null : v.id })}
                  className={chip(session.vehicleId === v.id)}>{v.label}</button>
              ))}
            </div>
          </div>
          <div>
            <p className={head}>Travel — Drive / Ride / Walk / Fly / Sail (SIMULATION)</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {GLOBEX_TRAVEL_VERBS.map((t) => (
                <button key={t.id} type="button" aria-pressed={session.travelVerbId === t.id}
                  aria-label={`${t.label} (${t.vehicles}) — simulation only. ${t.note}`}
                  onClick={() => saveSession({ ...session, travelVerbId: session.travelVerbId === t.id ? null : t.id })}
                  className={chip(session.travelVerbId === t.id)}>{t.label} · {t.vehicles}</button>
              ))}
            </div>
            <p className={`${head} mt-2`}>Transport routes selector (routing NOT_CONNECTED — context only)</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {GLOBEX_TRAVEL_MODES.map((t) => (
                <button key={t.id} type="button" aria-pressed={session.travelModeId === t.id}
                  onClick={() => saveSession({ ...session, travelModeId: session.travelModeId === t.id ? null : t.id })}
                  className={chip(session.travelModeId === t.id)}>{t.label} · {t.state}</button>
              ))}
            </div>
          </div>
          <div>
            <p className={head}>Checkpoints (fictional places, session-recorded)</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {GLOBEX_CHECKPOINT_PLACES.map((p) => (
                <button key={p.id} type="button" aria-pressed={session.checkpointPlaceId === p.id}
                  aria-label={`Checkpoint ${p.label} — ${p.note}`}
                  onClick={() => saveSession({ ...session, checkpointPlaceId: p.id })}
                  className={chip(session.checkpointPlaceId === p.id)}>{p.label} · {p.state}</button>
              ))}
            </div>
          </div>
          <div>
            <p className={head}>Companion — STAR + canonical 12 Tribe</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {GLOBEX_COMPANIONS.map((c) => (
                <button key={c.id} type="button" aria-pressed={session.companionId === c.id}
                  onClick={() => saveSession({ ...session, companionId: c.id })}
                  className={chip(session.companionId === c.id)}>{c.displayName}</button>
              ))}
            </div>
          </div>
          {gtadwiyModeLines(session).map((line) => <p key={line} className={body}>{line}</p>)}
          <div>
            <p className={head}>Living-city systems</p>
            {GLOBEX_CITY_SYSTEMS.map((s) => (
              <p key={s.id} className={body}>{s.label} · {s.state} — {s.note}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
