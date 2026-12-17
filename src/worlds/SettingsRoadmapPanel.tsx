// Settings Roadmap panel — gamified, classy, professional.
// Presentation only: toggles here are local UI preferences;
// gated items are disabled with the honest gate reason shown.
import React, { useState } from 'react';
import { Check, ChevronRight, Lock, Map } from 'lucide-react';
import {
  SETTINGS_ROADMAP, ROADMAP_COUNTS, ROADMAP_WORKFLOW,
  type RoadmapState,
} from '../settings-roadmap';
import { ProgressRing, ScrollSelector, ToggleSwitch } from '../screens/shared';

const STATE_STYLE: Record<RoadmapState, string> = {
  DONE: 'bg-[#32D74B]/15 text-[#32D74B] border-[#32D74B]/40',
  IN_PROGRESS: 'bg-[#00B7FF]/15 text-[#00B7FF] border-[#00B7FF]/40',
  NEXT: 'bg-[#8B5CFF]/15 text-[#B79CFF] border-[#8B5CFF]/40',
  WAITING_OWNER: 'bg-[#FFB020]/15 text-[#FFB020] border-[#FFB020]/40',
  GATED: 'bg-[#151515] text-[#B8B8B8] border-white/15',
  PLANNED: 'bg-[#151515] text-[#B8B8B8] border-white/10',
};

export const SettingsRoadmapPanel: React.FC = () => {
  const [phaseId, setPhaseId] = useState(SETTINGS_ROADMAP[0].id);
  const [localToggles, setLocalToggles] = useState<Record<string, boolean>>({});
  const phase = SETTINGS_ROADMAP.find((p) => p.id === phaseId) ?? SETTINGS_ROADMAP[0];
  const phaseDone = phase.items.filter((i) => i.state === 'DONE').length;

  return (
    <div className="space-y-4">
      <div className="mti6-clean-card flex items-center gap-4 p-4">
        <ProgressRing percent={ROADMAP_COUNTS.percentDone} label="roadmap done" />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Map className="h-4 w-4 text-[#00B7FF]" />
            <h3 className="text-sm font-semibold">Bot Roadmap — follow phase by phase</h3>
          </div>
          <p className="mt-1 text-xs text-[#B8B8B8]">
            {ROADMAP_COUNTS.done}/{ROADMAP_COUNTS.items} done · {ROADMAP_COUNTS.inProgress} in
            progress · {ROADMAP_COUNTS.waitingOwner} waiting on Daniel · {ROADMAP_COUNTS.gated}{' '}
            gated. Push at 95% (Daniel tap), then save at 95% everywhere
            {ROADMAP_COUNTS.saveAt95Reached ? ' — 95% reached, push then save.' : '.'}
          </p>
          <p className="mt-1 break-words font-mono text-[10px] leading-relaxed text-[#8B5CFF]">
            {ROADMAP_WORKFLOW.join(' → ')}
          </p>
        </div>
      </div>

      <ScrollSelector
        label="Roadmap phase"
        options={SETTINGS_ROADMAP.map((p) => ({
          id: p.id,
          label: `${p.icon} ${p.title}`,
          badge: `${p.items.filter((i) => i.state === 'DONE').length}/${p.items.length}`,
        }))}
        activeId={phaseId}
        onSelect={setPhaseId}
      />

      <div className="mti6-clean-card p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h4 className="min-w-0 break-words text-sm font-semibold">
            {phase.icon} {phase.title}
          </h4>
          <span className="shrink-0 rounded-full border border-[#8B5CFF]/40 bg-[#8B5CFF]/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#B79CFF]">
            {phase.badge} · {phaseDone}/{phase.items.length}
          </span>
        </div>
        <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-[#151515]" aria-hidden="true">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#00B7FF] to-[#8B5CFF]"
            style={{ width: `${phase.items.length ? (phaseDone / phase.items.length) * 100 : 0}%` }}
          />
        </div>
        <ul className="space-y-2">
          {phase.items.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#151515]/70 p-3"
            >
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${STATE_STYLE[item.state]}`}
                aria-hidden="true"
              >
                {item.state === 'DONE' ? (
                  <Check className="h-3.5 w-3.5" />
                ) : item.state === 'GATED' ? (
                  <Lock className="h-3.5 w-3.5" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="break-words text-xs font-semibold">{item.label}</span>
                  <span
                    className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${STATE_STYLE[item.state]}`}
                  >
                    {item.state}
                  </span>
                </div>
                <p className="mt-0.5 break-words text-[11px] leading-relaxed text-[#B8B8B8]">
                  {item.detail}
                </p>
                <p className="mt-0.5 break-words text-[11px] leading-relaxed text-[#8fa3b8]">
                  Bot step: {item.botStep}
                </p>
                {item.gate ? (
                  <p className="mt-0.5 text-[11px] font-medium text-[#FFB020]">{item.gate}</p>
                ) : null}
              </div>
              <ToggleSwitch
                label={item.label}
                checked={item.state === 'DONE' || !!localToggles[item.id]}
                disabled={!item.toggleable}
                onChange={(next) =>
                  setLocalToggles((prev) => ({ ...prev, [item.id]: next }))
                }
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
