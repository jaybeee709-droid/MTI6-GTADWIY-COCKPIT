/* Crypto Workspaces — compare view (split from CryptoWorkspacesScreen.tsx,
 * Tier A 2026-11-30).
 *
 * CryptoWorkspaces-compare.tsx — WorkspaceCompare: two workspaces side
 * by side over their recorded coverage (§68, recorded there as a
 * PROPOSED ENHANCEMENT). Moved verbatim out of the index screen; the
 * two selections and their setters arrive as props.
 */
import React from 'react';
import { CRYPTO_WORKSPACES } from '../crypto-workspaces-data';
import { WORKSPACE_COVERAGE } from '../workspace-coverage-data';
import { MonoLine, Panel } from './shared';
import { familyTitle, majorTitle } from './CryptoWorkspaces-detail';
import { compareWorkspaceDepth } from '../crypto-workspace-depth';

export const WorkspaceCompare: React.FC<{
  compareA: string;
  compareB: string;
  onCompareA: (value: string) => void;
  onCompareB: (value: string) => void;
}> = ({ compareA, compareB, onCompareA, onCompareB }) => {
  return (
      <Panel title="Compare workspaces (§68 — recorded coverage, side by side)">
        <div className="flex flex-wrap gap-2">
          {([['A', compareA, onCompareA], ['B', compareB, onCompareB]] as const).map(([label, val, set]) => (
            <label key={label} className="flex min-h-[44px] flex-1 items-center gap-2 rounded border border-white/15 bg-[#050505] px-2">
              <span className="font-mono text-[10px] text-[#00B7FF]">{label}</span>
              <select
                value={val}
                onChange={(e) => set(e.target.value)}
                className="min-h-[44px] w-full bg-transparent font-mono text-[11px] text-white outline-none"
              >
                <option value="" className="bg-[#151515]">CHOOSE A WORKSPACE…</option>
                {CRYPTO_WORKSPACES.map((w) => (
                  <option key={w.id} value={w.id} className="bg-[#151515]">
                    {w.title}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        {compareA && compareB && compareA !== compareB && (() => {
          const a = WORKSPACE_COVERAGE[compareA];
          const b = WORKSPACE_COVERAGE[compareB];
          const wa = CRYPTO_WORKSPACES.find((w) => w.id === compareA);
          const wb = CRYPTO_WORKSPACES.find((w) => w.id === compareB);
          if (!a || !b || !wa || !wb) return null;
          const aMajors = new Set([...a.majors, ...a.secondaryMajors]);
          const bMajors = new Set([...b.majors, ...b.secondaryMajors]);
          const shared = [...aMajors].filter((m) => bMajors.has(m));
          const row = (label: string, va: string, vb: string) => (
            <div className="grid grid-cols-[110px_1fr_1fr] gap-2 border-b border-white/5 py-1.5">
              <span className="font-mono text-[9px] text-[#00B7FF]">{label}</span>
              <span className="font-mono text-[10px] text-white">{va}</span>
              <span className="font-mono text-[10px] text-white">{vb}</span>
            </div>
          );
          const titles = (ids: string[]) => (ids.length ? ids.map(majorTitle).join(' · ') : 'NONE RECORDED');
          return (
            <div className="mt-3">
              <div className="grid grid-cols-[110px_1fr_1fr] gap-2 pb-1">
                <span />
                <span className="text-xs font-semibold">{wa.title}</span>
                <span className="text-xs font-semibold">{wb.title}</span>
              </div>
              {row('STATUS', wa.status, wb.status)}
              {row('LADDER TOP', a.ladderTop || wa.ladderTop, b.ladderTop || wb.ladderTop)}
              {row('WORLD LAYER', a.worldLayer || 'NOT RECORDED', b.worldLayer || 'NOT RECORDED')}
              {row('GATED', wa.gated ? 'YES — OWNER-GATED SEAT' : 'NO', wb.gated ? 'YES — OWNER-GATED SEAT' : 'NO')}
              {row('PRIMARY MAJORS', titles(a.majors), titles(b.majors))}
              {row('SECONDARY', titles(a.secondaryMajors), titles(b.secondaryMajors))}
              {row('FAMILIES', a.families.length ? a.families.map(familyTitle).join(' · ') : 'NONE RECORDED', b.families.length ? b.families.map(familyTitle).join(' · ') : 'NONE RECORDED')}
              {row('ENTITY KINDS', a.entityKinds.join(' · ').toUpperCase() || 'NONE RECORDED', b.entityKinds.join(' · ').toUpperCase() || 'NONE RECORDED')}
              {row('COST CODES', a.costClasses.join(' · ') || 'NONE RECORDED', b.costClasses.join(' · ') || 'NONE RECORDED')}
              {row('RISK CODES', a.riskDimensions.join(' · ') || 'NONE RECORDED', b.riskDimensions.join(' · ') || 'NONE RECORDED')}
              {row('SIMULATOR', a.simulatorTemplate, b.simulatorTemplate)}
              <MonoLine>
                SHARED MAJORS ({shared.length}): {shared.length ? shared.map(majorTitle).join(' · ') : 'NONE — THE TWO WORKSPACES COVER DIFFERENT PARTS OF THE BACKBONE.'}
              </MonoLine>
              {(() => {
                const d = compareWorkspaceDepth(compareA, compareB);
                if (!d) return null;
                const list = (ids: string[]) => (ids.length ? ids.join(' · ') : 'NONE RECORDED');
                return (
                  <>
                    {row('CATEGORY', d.categoryA ?? 'NONE', d.categoryB ?? 'NONE')}
                    {row('DATA STATE', d.dataStateA, d.dataStateB)}
                    {row('ONLY THIS SIDE (MAJORS)', d.onlyAMajors.length ? d.onlyAMajors.map(majorTitle).join(' · ') : 'NONE', d.onlyBMajors.length ? d.onlyBMajors.map(majorTitle).join(' · ') : 'NONE')}
                    {row('SHARED FAMILIES', list(d.sharedFamilies.map(familyTitle)), list(d.sharedFamilies.map(familyTitle)))}
                    {row('SHARED ENTITY KINDS', list(d.sharedEntityKinds.map((k) => k.toUpperCase())), list(d.sharedEntityKinds.map((k) => k.toUpperCase())))}
                    {row('SHARED COST CODES', list(d.sharedCostClasses), list(d.sharedCostClasses))}
                    {row('SHARED RISK CODES', list(d.sharedRiskDimensions), list(d.sharedRiskDimensions))}
                    <MonoLine>
                      SAME GROUP: {d.sameGroup ? 'YES' : 'NO'} · SAME CATEGORY:{' '}
                      {d.sameCategory ? 'YES' : 'NO'} · EXECUTION: DISABLED ON BOTH SIDES —
                      OBSERVATION ONLY.
                    </MonoLine>
                  </>
                );
              })()}
              <MonoLine>
                COMPARISON READS THE RECORDED REGISTRY COVERAGE ONLY — IT RANKS NOTHING AND SCORES
                NOTHING.
              </MonoLine>
            </div>
          );
        })()}
        {compareA && compareB && compareA === compareB && (
          <MonoLine>THE SAME WORKSPACE IS CHOSEN TWICE — PICK TWO DIFFERENT ONES TO COMPARE.</MonoLine>
        )}
      </Panel>
  );
};
