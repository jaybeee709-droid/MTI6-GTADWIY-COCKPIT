/* Crypto Workspaces — detail view (split from CryptoWorkspacesScreen.tsx,
 * Tier A 2026-11-30).
 *
 * CryptoWorkspaces-detail.tsx — WorkspaceDetail (one workspace composed
 * from everything the platform records about it) plus the shared
 * lookup helpers majorTitle / familyTitle and the status helpers
 * statusTone / statusNote, which the index and compare modules import
 * from here. KIND_TO_REGISTRY and ownerRecordsFor are detail-only.
 */
import React, { useEffect } from 'react';
import { Layers } from 'lucide-react';
import { CRYPTO_WORKSPACES, CRYPTO_WORKSPACE_GROUPS } from '../crypto-workspaces-data';
import { WORKSPACE_COVERAGE } from '../workspace-coverage-data';
import { CANONICAL_60, ENCYCLOPEDIA_FAMILIES, ENCYCLOPEDIA_INDEX } from '../encyclopedia-data';
import { ENTITY_UNIVERSE } from '../entity-data';
import type { WorldId } from '../app-types';
import { MonoLine, Panel, ScreenHeader, StatusPill } from './shared';
import { WorkspaceSurface, isBuiltWorkspace } from './CryptoWorkspaces-surface';
import { DexPracticePanel } from './DexPracticePanel';
import { WorkspaceStructuredPanel } from './WorkspaceStructuredPanel';
import { QueuedIntelligencePanel } from './QueuedIntelligencePanel';
import { WorkspaceBotPresenter } from './WorkspaceBotPresenter';
import { Dex58ImmersiveShell } from './Dex58ImmersiveShell';
import { WorkspaceModeBar } from './WorkspaceLivePanels';
import { Dex58GatedLegPanel } from './Dex58GatedLegPanel';
import { recordWorkspaceVisit } from '../crypto-progress';
import { CryptoWorkspaceDepthPanel } from './CryptoWorkspaceDepthPanel';

export const majorTitle = (id: string): string =>
  CANONICAL_60.find((m) => m.id === id)?.title ?? id;
export const familyTitle = (id: string): string =>
  ENCYCLOPEDIA_FAMILIES.find((f) => f.id === id)?.title ?? id;

export function statusTone(status: string): 'neutral' | 'warn' | 'bad' | 'live' {
  if (status === 'EXISTS') return 'live'; // built/present is not verified
  if (status === 'PARTIAL') return 'warn';
  if (status.startsWith('OWNER-GATED')) return 'warn';
  return 'neutral';
}

export function statusNote(status: string): string {
  if (status === 'EXISTS') return 'Exists — the workspace surface is built.';
  if (status === 'PARTIAL') return 'Partial — structural shell with governed live panels where recorded (53/58 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg; identity/gamefi/socialfi opened honest-live 2026-12-14); unmounted legs stay NOT_CONNECTED / NO_DATA.';
  if (status.startsWith('OWNER-GATED')) return 'Owner-gated seat — no canonical Major Activity exists; no activity is invented to fill the seat.';
  if (status.includes('NO CANONICAL FEED')) return 'Not implemented — and no canonical feed exists to drive it.';
  return 'Not implemented — structural shell only; no workspace content is claimed.';
}

export const KIND_TO_REGISTRY: Record<string, string> = {
  networks: 'chains',
  assets: 'assets',
  protocols: 'protocols',
};

export function ownerRecordsFor(majorIds: Set<string>): { opportunities: number; positions: number } {
  let opportunities = 0;
  let positions = 0;
  try {
    const opps: unknown = JSON.parse(localStorage.getItem('mti6_opportunities_v1') ?? '[]');
    if (Array.isArray(opps))
      opportunities = opps.filter(
        (o) => !!o && typeof o === 'object' && majorIds.has((o as { majorActivityId?: string }).majorActivityId ?? ''),
      ).length;
    const poss: unknown = JSON.parse(localStorage.getItem('mti6_positions_v1') ?? '[]');
    if (Array.isArray(poss))
      positions = poss.filter(
        (p) => !!p && typeof p === 'object' && majorIds.has((p as { activityId?: string }).activityId ?? ''),
      ).length;
  } catch {
    /* unreadable local records count as none recorded here */
  }
  return { opportunities, positions };
}
export const WorkspaceDetail: React.FC<{
  id: string;
  onBack: () => void;
  onOpen: (id: string) => void;
  onOpenWorld?: (id: WorldId) => void;
}> = ({ id, onBack, onOpen, onOpenWorld }) => {
  // Recorded discovery for gamified progress (real visit only).
  useEffect(() => { recordWorkspaceVisit(id); }, [id]);
  const w = CRYPTO_WORKSPACES.find((x) => x.id === id);
  const cov = WORKSPACE_COVERAGE[id];
  if (!w || !cov) return null;
  const majorIds = new Set([...cov.majors, ...cov.secondaryMajors]);
  const owner = ownerRecordsFor(majorIds);
  const childrenOf = (pid: string) => ENCYCLOPEDIA_INDEX.filter((e) => e.parent === pid);
  const majorCounts = (mid: string) => {
    const types = childrenOf(mid).filter((c) => c.level === 'TYPE');
    const direct = childrenOf(mid).filter((c) => c.level === 'STRATEGY').length;
    const under = types.reduce((n, t) => n + childrenOf(t.id).filter((c) => c.level === 'STRATEGY').length, 0);
    return { types: types.length, strategies: direct + under };
  };
  const entitiesFor = (kind: string) =>
    ENTITY_UNIVERSE.filter((e) => e.registry === (KIND_TO_REGISTRY[kind] ?? kind));
  const groupLabel = CRYPTO_WORKSPACE_GROUPS.find((g) => g.id === w.group)?.label ?? w.group;

  return (
    <div className="space-y-5 text-white">
      <button
        type="button"
        onClick={onBack}
        className="flex min-h-[44px] items-center rounded-lg border border-[#00B7FF]/50 px-3 font-mono text-[11px] text-white"
      >
        ← BACK TO WORKSPACE INDEX
      </button>

      <ScreenHeader
        icon={Layers}
        title={w.title}
        subtitle={`Dedicated workspace view — composed from the registry, the backbone, and the entity universe (${groupLabel} group)`}
        note="Everything below is recorded data or a real join over the owner's own records. Sections with nothing recorded say so; nothing is invented to complete the page."
      />

      {/* AGI presenter on EVERY screen (58/58): STAR supervises,
          canonical Tribe presents in rotation, Angel support on
          security screens. Presentation only — no role assigned. */}
      <WorkspaceBotPresenter id={id} />

      {/* Wave7 lane B: observation depth on EVERY workspace (58/58)
          — recorded brief, checklist, related joins. Observation
          only; execution DISABLED; no live figure derived here. */}
      <CryptoWorkspaceDepthPanel id={id} onOpen={onOpen} majorTitle={majorTitle} />

      {/* Phase 2 foundation wiring: built workspaces (registry status PARTIAL)
          delegate their whole content to the shared WorkspaceSurface, which
          drills into types/strategies with definitions. cex-intelligence
          also delegates — the surface renders only its honest no-feed shell
          and never flips its status. Every other workspace keeps the
          generic detail below (counts only, no invented content). */}
      {/* DEX58 immersive stage (2026-12-13): every screen opens
          large in the middle of the one shared shell — truth
          strip with measured counts kept distinct, sub-layer
          dock pin/resize in-session, thin-leg depth note where
          recorded. Presentation only; content below unchanged. */}
      <Dex58ImmersiveShell key={id} id={id} title={w.title}>
      {isBuiltWorkspace(id) || id === 'cex-intelligence' ? (
        <WorkspaceSurface id={id} onOpen={onOpen} onOpenWorld={onOpenWorld} />
      ) : (
        <>
      <Panel title="Workspace frame (recorded)">
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill status={w.status} tone={statusTone(w.status)} />
          {w.gated ? <StatusPill status="GATED" tone="warn" /> : null}
        </div>
        <p className="mt-1 text-xs text-[#B8B8B8]">{statusNote(w.status)}</p>
        <MonoLine>
          id: {w.id} · frame: {cov.frame || w.frame} · default view: {cov.defaultView} · world layer:{' '}
          {cov.worldLayer || 'NOT RECORDED'} · ladder top: {cov.ladderTop || w.ladderTop} · execution:
          DISABLED
        </MonoLine>
        {cov.panelsNote && <MonoLine>FRAME NOTE (RECORDED): {cov.panelsNote}</MonoLine>}
        {cov.actions.length > 0 && (
          <MonoLine>RECORDED ACTIONS: {cov.actions.join(' · ').toUpperCase()}</MonoLine>
        )}
      </Panel>

      <Panel title="Why this workspace (§69 — the recorded chain)">
        <div className="space-y-1.5">
          <MonoLine>
            SHOWN BECAUSE: THE CW-2 REGISTRY RECORDS THIS WORKSPACE IN THE {groupLabel.toUpperCase()}{' '}
            GROUP WITH STATUS {w.status}
            {w.gated ? ' — AN OWNER-GATED SEAT' : ''}. ITS FRAME IS THE SHARED WORKSPACE FRAME
            (DEFAULT VIEW {cov.defaultView}) AND ITS LADDER TOPS OUT AT {cov.ladderTop || w.ladderTop}{' '}
            — EXECUTION DISABLED.
          </MonoLine>
          <MonoLine>
            CONTENT DERIVATION: REGISTRY RECORD → CW-1 RESOLVER COVERAGE → {cov.majors.length} PRIMARY
            + {cov.secondaryMajors.length} SECONDARY BACKBONE MAJORS → THEIR RECORDED TYPES AND
            STRATEGIES. ENTITY SCOPE COMES FROM THE RECORDED ENTITY KINDS; COST AND RISK FROM THE
            RECORDED CODE SETS. NOTHING ON THIS SCREEN COMES FROM ANYWHERE ELSE.
          </MonoLine>
          {cov.panelsNote && <MonoLine>REGISTRY'S OWN NOTE: {cov.panelsNote}</MonoLine>}
          <MonoLine>
            IF A SECTION READS EMPTY OR NOT RECORDED, THAT IS THE RECORD'S TRUE STATE — THE WHY IS
            NEVER A GAP BEING HIDDEN.
          </MonoLine>
        </div>
      </Panel>

      <Panel title="Backbone — activities, types, strategies">
        {cov.majors.length === 0 && cov.secondaryMajors.length === 0 ? (
          <MonoLine>
            NO CANONICAL MAJOR ACTIVITY IS RECORDED FOR THIS WORKSPACE
            {w.gated ? ' — OWNER-GATED SEAT; NO ACTIVITY IS INVENTED TO FILL IT.' : '.'}
          </MonoLine>
        ) : (
          <div className="space-y-1.5">
            {cov.majors.map((mid) => {
              const c = majorCounts(mid);
              return (
                <p key={mid} className="font-mono text-[11px] text-white">
                  · {majorTitle(mid)} — PRIMARY · {c.types} TYPES · {c.strategies} STRATEGIES RECORDED
                </p>
              );
            })}
            {cov.secondaryMajors.map((mid) => {
              const c = majorCounts(mid);
              return (
                <p key={mid} className="font-mono text-[11px] text-[#B8B8B8]">
                  · {majorTitle(mid)} — SECONDARY · {c.types} TYPES · {c.strategies} STRATEGIES RECORDED
                </p>
              );
            })}
            {cov.families.length > 0 && (
              <MonoLine>FAMILIES: {cov.families.map(familyTitle).join(' · ')}</MonoLine>
            )}
          </div>
        )}
      </Panel>

      <Panel title="Entities in scope (recorded kinds, canonical records)">
        {cov.entityKinds.length === 0 ? (
          <MonoLine>NO ENTITY KINDS ARE RECORDED FOR THIS WORKSPACE.</MonoLine>
        ) : (
          <div className="space-y-1.5">
            {cov.entityKinds.map((kind) => {
              const list = entitiesFor(kind);
              return (
                <p key={kind} className="font-mono text-[11px] text-[#B8B8B8]">
                  {kind.toUpperCase()} ({list.length} CANONICAL, ALL UNVERIFIED):{' '}
                  <span className="text-white">{list.map((e) => e.title).join(', ') || 'NONE RECORDED'}</span>
                </p>
              );
            })}
          </div>
        )}
      </Panel>

      <Panel title="Cost & risk (recorded vocabulary)">
        <MonoLine>
          {cov.costClasses.length > 0
            ? `COST CLASSES (CODES AS RECORDED): ${cov.costClasses.join(' · ')} — AMOUNTS UNKNOWN, NEVER ZERO`
            : 'COST CLASSES: NONE RECORDED — COSTS UNKNOWN, NEVER ZERO'}
        </MonoLine>
        <MonoLine>
          {cov.riskDimensions.length > 0
            ? `RISK DIMENSIONS (CODES AS RECORDED): ${cov.riskDimensions.join(' · ')} — PROFILED BY DIMENSION, NEVER ONE SCORE`
            : 'RISK DIMENSIONS: NONE RECORDED'}
        </MonoLine>
      </Panel>

      <Panel title="Simulator, bots & STAR">
        <MonoLine>
          SIMULATOR TEMPLATE (RECORDED): {cov.simulatorTemplate}
          {cov.simulatorTemplate === 'NONE'
            ? ' — NO SIMULATOR IS RECORDED FOR THIS WORKSPACE.'
            : ' — SIMULATIONS RUN FROM OPPORTUNITY RECORDS ON THE OPPORTUNITIES SCREEN (SIMULATION_ONLY, NEVER EXECUTED).'}
        </MonoLine>
        <MonoLine>
          {cov.botRoles.length > 0
            ? `BOT ROLE CODES (AS RECORDED): ${cov.botRoles.join(' · ')} — ASSIGNMENTS ARE OWNER RECORDS KEPT IN BOT OPERATIONS; WORKERS ACTIVE: 0 · NOT_CONNECTED.`
            : 'BOT ROLES: NONE RECORDED FOR THIS WORKSPACE.'}
        </MonoLine>
        <MonoLine>
          STAR: ASK STAR ABOUT ANY ENTITY OR MAJOR ABOVE BY NAME — HE ANSWERS FROM THE SAME
          RECORDS SHOWN HERE.
        </MonoLine>
      </Panel>

      <Panel title="Related workspaces (shared backbone majors, recorded)">
        {(() => {
          const related = Object.entries(WORKSPACE_COVERAGE)
            .filter(([otherId]) => otherId !== id)
            .map(([otherId, oc]) => ({
              otherId,
              shared: [...oc.majors, ...oc.secondaryMajors].filter((m) => majorIds.has(m)),
            }))
            .filter((r) => r.shared.length > 0)
            .sort((a, b) => b.shared.length - a.shared.length)
            .slice(0, 8);
          if (related.length === 0)
            return (
              <MonoLine>
                NO OTHER WORKSPACE SHARES A RECORDED MAJOR WITH THIS ONE — IT STANDS ALONE IN THE
                REGISTRY MAPPING.
              </MonoLine>
            );
          return (
            <div className="space-y-1.5">
              {related.map((r) => (
                <button
                  key={r.otherId}
                  type="button"
                  onClick={() => onOpen(r.otherId)}
                  className="block w-full rounded border border-white/10 bg-[#050505] px-2.5 py-2 text-left"
                >
                  <span className="font-mono text-[11px] text-white">
                    {CRYPTO_WORKSPACES.find((x) => x.id === r.otherId)?.title ?? r.otherId}
                  </span>
                  <span className="block font-mono text-[9px] text-[#B8B8B8]">
                    SHARES {r.shared.length}: {r.shared.map(majorTitle).join(' · ')}
                  </span>
                </button>
              ))}
              <MonoLine>
                RELATIONSHIP = A SHARED RECORDED MAJOR IN THE REGISTRY MAPPING (THE §70 DEPENDENCY
                READING) — NOT A LIVE LINK.
              </MonoLine>
            </div>
          );
        })()}
      </Panel>

      <Panel title="Owner context on this device (real joins, owner records only)">
        <MonoLine>
          OPPORTUNITY RECORDS AGAINST THIS WORKSPACE&apos;S MAJORS: {owner.opportunities} ·
          POSITION RECORDS AGAINST THEM: {owner.positions} — THESE ARE THE OWNER&apos;S OWN LOCAL
          RECORDS, NOT PLATFORM DATA; THE DISCOVERY FEED AND POSITION FEEDS REMAIN NOT_CONNECTED.
        </MonoLine>
      </Panel>
        </>
      )}
      </Dex58ImmersiveShell>
      {/* Lane F (2026-12-15): keyless observation legs rendered
          inside the gated/no-feed shells (ai-compute OpenRouter
          inference pricing, modular Celestia DA, cex 5-venue
          tickers). Classification/counts unchanged — flip is
          the owner ruling. Renders nothing on other seats. */}
      <Dex58GatedLegPanel id={id} />
      {/* DEX Practice on EVERY workspace detail (all 58: built,
          generic, the remaining gated seats ai-compute/modular,
          identity/gamefi/socialfi opened honest-live 2026-12-14,
          and CEX no-feed alike) — practice mode at the recorded
          ladderTop, page-open sessions, outcomes only from
          owner-pressed runs. */}
      {/* Package 2 rest: structured honest panel for workspaces
          with no governed live source (the 2 structured,
          globe/encyclopedia; CEX shell via surface, and built
          structured workspaces via WorkspaceSurface). Renders
          nothing elsewhere. */}
      {!(isBuiltWorkspace(id) || id === 'cex-intelligence') ? (
        <>
          <WorkspaceModeBar id={id} />
          <WorkspaceStructuredPanel key={id} id={id} onOpen={onOpen} />
          <QueuedIntelligencePanel id={id} />
        </>
      ) : null}
      <DexPracticePanel workspaceId={id} />
    </div>
  );
};
