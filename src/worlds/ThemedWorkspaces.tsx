/* Themed living workspaces + presence + tracking + show-bot
 * (Daniel Living World spec, deeper pass 2026-12-12).
 * Scene dressing is visual identity, labelled as such; the only
 * activity claimed is a recorded owner assignment. Tracking is
 * NOT_CONNECTED with UNKNOWN fields — no fake pin/route/ETA. */
import React from 'react';
import {
  BOT_PRESENCE_CATALOG, THEMED_WORKSPACES, TRACKING_LAYERS,
  showBotLines, staffWorkspace, themedWorkspace,
  type ThemedWorkspaceId,
} from '../living-workspaces';
import { loadAssignments } from '../principal-assignments';
import { TRIBE_PRINCIPALS } from '../worlds-data';
import { StarFigure, TribeFigure } from './BotEmbodiment';

const WALK_STYLE = `
@keyframes mti6-walk-in { from { transform: translateX(-46px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
.mti6-walk-in { animation: mti6-walk-in .9s ease-out; }
@media (prefers-reduced-motion: reduce) { .mti6-walk-in { animation: none; } }
`;

export interface ShowTarget { workspace?: string; botName?: string; nonce: number }

export const ThemedWorkspaces: React.FC<{
  showTarget: ShowTarget | null;
  collaboratorCount: number;
  onOpenTab: (tab: string) => void;
}> = ({ showTarget, collaboratorCount, onOpenTab }) => {
  const [selected, setSelected] = React.useState<ThemedWorkspaceId>('research');
  const [showBot, setShowBot] = React.useState<string | null>(null);
  const [walkNonce, setWalkNonce] = React.useState(0);
  const assignments = React.useMemo(() => loadAssignments(), [showTarget, selected]);

  React.useEffect(() => {
    if (!showTarget) return;
    if (showTarget.workspace && themedWorkspace(showTarget.workspace))
      setSelected(showTarget.workspace as ThemedWorkspaceId);
    if (showTarget.botName) setShowBot(showTarget.botName);
    setWalkNonce((n) => n + 1);
  }, [showTarget]);

  const [walking, setWalking] = React.useState(false);
  React.useEffect(() => {
    if (!walkNonce) return;
    setWalking(true);
    const id = window.setTimeout(() => setWalking(false), 1000);
    return () => window.clearTimeout(id);
  }, [walkNonce]);

  const ws = themedWorkspace(selected) ?? THEMED_WORKSPACES[0];
  const staffing = staffWorkspace(ws, assignments, {
    collaboratorCount, summonTransition: walking,
  });
  const shownBot = showBot ?? (staffing.holderId ? staffing.holder : 'STAR');

  return (
    <div aria-label="Themed living workspaces" className="space-y-2">
      <style>{WALK_STYLE}</style>
      <p className="font-mono text-[10px] font-bold text-[#8B5CFF]">
        🏙️ LIVING WORKSPACES — SHOW ME THE BOT
      </p>
      <div className="flex flex-wrap gap-1" role="group" aria-label="Choose living workspace">
        {THEMED_WORKSPACES.map((w) => (
          <button key={w.id} type="button" aria-pressed={selected === w.id}
            onClick={() => { setSelected(w.id); setShowBot(null); setWalkNonce((n) => n + 1); }}
            className={`min-h-[44px] rounded-md border px-1.5 font-mono text-[10px] font-bold ${selected === w.id ? 'text-white' : 'border-white/20 text-[#B8B8B8]'}`}
            style={selected === w.id ? { borderColor: w.accent, background: `${w.accent}33` } : undefined}>
            {w.icon} {w.label.toUpperCase()}
          </button>
        ))}
      </div>

      <div aria-label={`${ws.label} workspace scene`}
        className="rounded-xl border p-2"
        style={{ borderColor: `${ws.accent}88`, background: `linear-gradient(160deg, ${ws.accent}26, #050505 62%)` }}>
        <p className="font-mono text-[10px] font-bold text-white">{ws.icon} {ws.label.toUpperCase()} — {ws.theme}</p>
        <p className="font-mono text-[10px] text-[#B8B8B8]">
          SCENE (visual identity): {ws.scene.join(' · ')}
        </p>
        <p className="font-mono text-[10px] text-[#B8B8B8]">
          ROOM IS FOR: {ws.activities.join(' · ')} — not claimed happening unless recorded below.
        </p>
        <div className="mt-1.5 flex items-end gap-2">
          <div key={`${ws.id}-${walkNonce}`} className="mti6-walk-in shrink-0" aria-hidden="true">
            {staffing.holderId
              ? <TribeFigure principalId={staffing.holderId} size={64} expression={staffing.recordedTask ? 'thinking' : 'idle'} />
              : <StarFigure size={64} expression="idle" />}
          </div>
          <div className="min-w-0 font-mono text-[10px] leading-snug text-white">
            <p>
              {staffing.holderId
                ? <><b>{staffing.holder}</b> holds the recorded {ws.role} assignment</>
                : <>STAR supervises · {ws.role} seat: <b>UNASSIGNED POOL</b></>}
            </p>
            <p className="text-[#B8B8B8]">
              {staffing.recordedTask ? `RECORDED TASK: ${staffing.recordedTask}` : 'NO_TASK_RECORDED — no activity claimed'}
            </p>
            <p>
              <span className="rounded border px-1 py-0.5 text-[10px] font-bold"
                style={{ borderColor: ws.accent, color: ws.accent }}
                aria-label={`Bot presence ${staffing.presence.state}`}>
                ● {staffing.presence.state}
              </span>{' '}
              <span className="text-[10px] text-[#B8B8B8]">{staffing.presence.basis}</span>
            </p>
          </div>
        </div>
        <p className="mt-1 font-mono text-[10px] text-[#FFB020]">EVIDENCE NEEDED: {ws.evidenceNeeded}</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          <button type="button" aria-label={`Show bot ${shownBot}`}
            onClick={() => setShowBot(shownBot)}
            className="min-h-[44px] rounded-lg border border-[#8B5CFF]/70 bg-[#8B5CFF]/25 px-2 font-mono text-[10px] font-bold text-white">
            👁 SHOW {shownBot}
          </button>
          <button type="button" aria-label={`Open ${ws.label} on the Globe`}
            onClick={() => onOpenTab(ws.routeTab)}
            className="min-h-[44px] rounded-lg border border-white/25 px-2 font-mono text-[10px] font-bold text-white">
            OPEN ON GLOBE →
          </button>
        </div>
        {showBot && (
          <div aria-label={`Showing ${showBot}`} className="mt-2 rounded-lg border border-[#8B5CFF]/50 bg-[#050505]/80 p-2">
            <div className="flex items-start gap-2">
              <div className="shrink-0" aria-hidden="true">
                {(() => {
                  const p = TRIBE_PRINCIPALS.find((x) => x.displayName === showBot);
                  return p
                    ? <TribeFigure principalId={p.id} size={72} expression="thinking" />
                    : <StarFigure size={72} expression="idle" />;
                })()}
              </div>
              <div className="min-w-0">
                {showBotLines(showBot, assignments).map((l) => (
                  <p key={l} className="font-mono text-[10px] leading-snug text-[#d7f3ff]">· {l}</p>
                ))}
              </div>
            </div>
            <button type="button" onClick={() => setShowBot(null)} aria-label="Close show bot"
              className="mt-1 min-h-[44px] rounded-md border border-white/25 px-2 font-mono text-[10px] font-bold text-white">
              CLOSE
            </button>
          </div>
        )}
      </div>

      <details aria-label="Bot presence states">
        <summary className="flex min-h-[44px] cursor-pointer items-center font-mono text-[10px] font-bold text-[#00B7FF]">
          PRESENCE STATES — WALKING · RUNNING · RIDING · FLYING · OPERATING · COLLABORATING
        </summary>
        {BOT_PRESENCE_CATALOG.map((p) => (
          <p key={p.state} className="font-mono text-[10px] leading-snug text-[#B8B8B8]">
            <b className="text-white">{p.state}</b> — {p.meaning}. Basis: {p.basis}.
          </p>
        ))}
      </details>

      <div aria-label="Real world tracking layer" className="space-y-1.5">
        <p className="font-mono text-[10px] font-bold text-[#00B7FF]">🛰 REAL-WORLD TRACKING LAYER</p>
        {TRACKING_LAYERS.map((t) => (
          <div key={t.id} className="rounded-lg border border-white/15 bg-[#101010] p-1.5">
            <p className="font-mono text-[10px] font-bold text-white">
              {t.icon} {t.label.toUpperCase()}{' '}
              <span className="rounded border border-[#FFB020]/70 px-1 py-0.5 text-[10px] text-[#FFB020]">{t.state}</span>
            </p>
            <p className="font-mono text-[10px] text-[#B8B8B8]">
              {t.fields.map((f) => `${f.label}: ${f.value}`).join(' · ')}
            </p>
            <p className="font-mono text-[10px] text-[#B8B8B8]">{t.visualization}</p>
            <p className="font-mono text-[10px] text-[#FFB020]">NEEDS: {t.providerNeeded}</p>
          </div>
        ))}
        <p className="font-mono text-[10px] text-[#B8B8B8]">
          No fake package locations, driver pins, routes or ETAs — UNKNOWN until a provider connects with Daniel's approval.
        </p>
      </div>
    </div>
  );
};
