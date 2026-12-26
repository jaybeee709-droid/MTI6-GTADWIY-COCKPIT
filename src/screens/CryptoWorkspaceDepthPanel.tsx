/* DEX and CEX World workspace depth panel (Wave7 lane B).
 * Observation brief + checklist + related workspaces for one of
 * the 58, derived only from recorded registry/coverage data
 * (src/crypto-workspace-depth.ts). Renders on every workspace
 * detail. Observation only: execution DISABLED, no live figure
 * is derived here, NOT_CONNECTED / OWNER_GATED stay honest. */
import React from 'react';
import { MonoLine, Panel, StatusPill } from './shared';
import {
  relatedWorkspaces,
  workspaceObservationBrief,
} from '../crypto-workspace-depth';

export const CryptoWorkspaceDepthPanel: React.FC<{
  id: string;
  onOpen: (id: string) => void;
  /** Title resolver supplied by the detail screen (already a
   *  pinned encyclopedia-data importer) so this panel does not
   *  become a new direct importer (F2-OPEN-1 pin). */
  majorTitle?: (id: string) => string;
}> = ({ id, onOpen, majorTitle = (mid: string) => mid }) => {
  const brief = workspaceObservationBrief(id);
  if (!brief) return null;
  const related = relatedWorkspaces(id);
  return (
    <Panel title="Observation depth — recorded brief & checklist (DEX and CEX World)">
      <div className="flex flex-wrap items-center gap-2">
        <StatusPill status={brief.dataState} tone={brief.dataState === 'PANEL_OWNED' ? 'neutral' : 'warn'} />
        <StatusPill status={`LADDER TOP ${brief.ladderTop}`} tone="neutral" />
        <StatusPill status="EXECUTION DISABLED" tone="warn" />
        {brief.categoryLabel ? (
          <StatusPill status={brief.categoryLabel.toUpperCase()} tone="neutral" />
        ) : null}
      </div>
      <MonoLine>{brief.dataStateNote}</MonoLine>
      <div className="mt-2 space-y-1.5">
        {brief.checks.map((c) => (
          <p key={c.id} className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
            <span className="text-[#00B7FF]">{c.label.toUpperCase()} [{c.state}]</span>{' '}
            <span className="text-white">{c.detail}</span>
          </p>
        ))}
      </div>
      {related.length > 0 && (
        <div className="mt-3 space-y-1.5">
          <p className="font-mono text-[10px] text-[#00B7FF]">
            RELATED WORKSPACES (RECORDED JOINS ONLY — NOT A LIVE LINK, NOT A RANKING)
          </p>
          {related.map((r) => (
            <button
              key={r.workspaceId}
              type="button"
              onClick={() => onOpen(r.workspaceId)}
              className="block min-h-[44px] w-full rounded border border-white/10 bg-[#050505] px-2.5 py-2 text-left"
            >
              <span className="font-mono text-[11px] text-white">{r.title}</span>
              <span className="block font-mono text-[10px] text-[#B8B8B8]">
                {r.reasons.join(' · ').toUpperCase()}
                {r.sharedMajors.length > 0
                  ? ` — ${r.sharedMajors.map(majorTitle).join(' · ')}`
                  : ''}
              </span>
            </button>
          ))}
        </div>
      )}
    </Panel>
  );
};
