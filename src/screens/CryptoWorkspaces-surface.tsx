/* Crypto Workspaces — built surface renderer (Phase 2 foundation).
 *
 * WorkspaceSurface is the ONE shared per-workspace surface the later
 * per-group workers build through. It is driven ONLY by the registry
 * detail (via WORKSPACE_COVERAGE, regenerated from the CW-2 registry)
 * joined to the canonical encyclopedia records (ENCYCLOPEDIA_INDEX,
 * whose TYPE/STRATEGY definitions are carried mechanically from the
 * frozen Batch B/C records) and the entity universe. It renders what
 * the generic WorkspaceDetail cannot: for each backbone major, its
 * TYPES and STRATEGIES with their recorded definitions — restricted
 * to the registry's recorded typeScope where one exists — plus entity
 * scope with actual records, a simulator entry, cost/risk vocabulary,
 * bot roles, panelsNote and related workspaces via shared majors.
 *
 * Honesty rules, same as the detail: no invented content, feeds,
 * prices, activity or returns. Execution is DISABLED everywhere.
 * The simulator entry links ONLY to the Opportunities screen, where
 * the real simulator lives (src/simulator.ts, run from opportunity
 * records, SIMULATION_ONLY) — there is no standalone simulator route
 * or path in the app, so no simulator button is offered beyond that
 * real navigation. CEX Intelligence (NOT IMPLEMENTED · NO CANONICAL
 * FEED) renders only the honest shell branch below: no feed is
 * invented for it and its status is never flipped by this surface.
 */
import React from 'react';
import { CRYPTO_WORKSPACES, CRYPTO_WORKSPACE_GROUPS } from '../crypto-workspaces-data';
import { WORKSPACE_COVERAGE } from '../workspace-coverage-data';
import { CANONICAL_60, ENCYCLOPEDIA_INDEX } from '../encyclopedia-data';
import { ENTITY_UNIVERSE } from '../entity-data';
import type { WorldId } from '../app-types';
import { MonoLine, Panel, StatusPill } from './shared';
import { LendingLivePanel } from './LendingLivePanel';
import { Cw6DepthPanel } from './Cw6DepthPanel';
import { WorkspaceLivePanels, DexDepthStrip, WorkspaceModeBar } from './WorkspaceLivePanels';
import { DEXDEPTH_CW6 } from '../live-data-dexdepth';
import { WorkspaceStructuredPanel } from './WorkspaceStructuredPanel';
import { QueuedIntelligencePanel } from './QueuedIntelligencePanel';
import { cw6DepthFor } from '../cw6-routing-derivatives';
import {
  KIND_TO_REGISTRY,
  familyTitle,
  majorTitle,
  ownerRecordsFor,
  statusNote,
  statusTone,
} from './CryptoWorkspaces-detail';

const childrenOf = (pid: string) => ENCYCLOPEDIA_INDEX.filter((e) => e.parent === pid);
const majorDefinition = (id: string): string =>
  CANONICAL_60.find((m) => m.id === id)?.definition ?? '';

function entitiesFor(kind: string) {
  return ENTITY_UNIVERSE.filter((e) => e.registry === (KIND_TO_REGISTRY[kind] ?? kind));
}

/** A workspace counts as built when the registry records it PARTIAL. */
export function isBuiltWorkspace(id: string): boolean {
  return WORKSPACE_COVERAGE[id]?.status === 'PARTIAL';
}

/**
 * Renders the full built surface for one workspace. The caller
 * (WorkspaceDetail) decides when a workspace is built enough to use
 * it; this component itself also renders the honest shell for
 * cex-intelligence, whose status is NO CANONICAL FEED.
 */
export const WorkspaceSurface: React.FC<{
  id: string;
  onOpen: (id: string) => void;
  onOpenWorld?: (id: WorldId) => void;
}> = ({ id, onOpen, onOpenWorld }) => {
  const w = CRYPTO_WORKSPACES.find((x) => x.id === id);
  const cov = WORKSPACE_COVERAGE[id];
  if (!w || !cov) return null;
  const groupLabel = CRYPTO_WORKSPACE_GROUPS.find((g) => g.id === w.group)?.label ?? w.group;
  const majorIds = new Set([...cov.majors, ...cov.secondaryMajors, ...(cov.sharedMajorIds ?? [])]);
  const owner = ownerRecordsFor(majorIds);
  const isNoFeed = w.status.includes('NO CANONICAL FEED');

  const related = Object.entries(WORKSPACE_COVERAGE)
    .filter(([otherId]) => otherId !== id)
    .map(([otherId, oc]) => ({
      otherId,
      shared: [...oc.majors, ...oc.secondaryMajors, ...(oc.sharedMajorIds ?? [])].filter((m) =>
        majorIds.has(m),
      ),
    }))
    .filter((r) => r.shared.length > 0)
    .sort((a, b) => b.shared.length - a.shared.length)
    .slice(0, 8);

  return (
    <div className="space-y-5 text-white">
      <Panel title="Built workspace surface (recorded)">
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill status={w.status} tone={statusTone(w.status)} />
          {w.gated ? <StatusPill status="GATED" tone="warn" /> : null}
        </div>
        <p className="mt-1 text-xs text-[#B8B8B8]">{statusNote(w.status)}</p>
        <MonoLine>
          id: {w.id} · group: {groupLabel} · frame: {cov.frame || w.frame} · default view:{' '}
          {cov.defaultView} · world layer: {cov.worldLayer || 'NOT RECORDED'} · ladder top:{' '}
          {cov.ladderTop || w.ladderTop} · execution: DISABLED
        </MonoLine>
        {cov.panelsNote && <MonoLine>FRAME NOTE (RECORDED): {cov.panelsNote}</MonoLine>}
        {cov.actions.length > 0 && (
          <MonoLine>RECORDED ACTIONS: {cov.actions.join(' · ').toUpperCase()}</MonoLine>
        )}
      </Panel>

      {isNoFeed ? (
        <>
        <Panel title="Honest shell — no canonical feed">
          <MonoLine>
            NO CANONICAL FEED EXISTS FOR THIS WORKSPACE. NOTHING IS SHOWN BELOW BECAUSE THERE IS
            NOTHING RECORDED TO SHOW: NO BACKBONE MAJORS, NO ENTITY KINDS, NO SIMULATOR TEMPLATE.
          </MonoLine>
          <MonoLine>
            A FEED WOULD HAVE TO BE RECORDED IN THE REGISTRY FIRST — A CANONICAL SOURCE THE
            PLATFORM CAN READ. UNTIL THEN THIS SHELL STAYS EMPTY RATHER THAN SHOWING INVENTED
            EXCHANGE DATA, PRICES OR ACTIVITY.
          </MonoLine>
          <MonoLine>
            COST CLASSES (RECORDED CODES): {cov.costClasses.join(' · ') || 'NONE'} · RISK
            DIMENSIONS (RECORDED CODES): {cov.riskDimensions.join(' · ') || 'NONE'} — CODES ONLY,
            AMOUNTS UNKNOWN, NEVER ZERO.
          </MonoLine>
          <MonoLine>
            BOT ROLE CODES (AS RECORDED): {cov.botRoles.join(' · ') || 'NONE'} — WORKERS ACTIVE: 0
            · NOT_CONNECTED.
          </MonoLine>
        </Panel>
        <WorkspaceStructuredPanel key={id} id={id} onOpen={onOpen} />
        </>
      ) : (
        <>
          <WorkspaceModeBar id={id} />
          {id === 'lending' ? <LendingLivePanel /> : null}
          {cw6DepthFor(id) ? <Cw6DepthPanel id={id} /> : null}
          {DEXDEPTH_CW6[id] ? <DexDepthStrip kind={DEXDEPTH_CW6[id]} /> : null}
          {/* Package 2 (2026-12-12): existing governed live panels
              mounted into the workspace details they belong to —
              recorded mapping in src/workspace-live-panels.ts.
              Gated seats and cex-intelligence never reach here with
              a mount (cex renders the honest shell above). */}
          <WorkspaceLivePanels id={id} />
          {/* Package 2 rest: structured honest panel where no
              governed source exists (2 structured workspaces; 53/58 live-leg + 3 gated/no-feed + 0 no-live-leg) — renders
              nothing for live-mounted workspaces. */}
          <WorkspaceStructuredPanel key={id} id={id} onOpen={onOpen} />
          {/* Queued packages (2026-12-12): dependency/cascade,
              tokenomics/treasury/MEV, simulator comparison,
              per-token — renders only where it belongs. */}
          <QueuedIntelligencePanel id={id} />
          <Panel title="Why this workspace (§69 — the recorded chain)">
            <div className="space-y-1.5">
              <MonoLine>
                SHOWN BECAUSE: THE CW-2 REGISTRY RECORDS THIS WORKSPACE IN THE{' '}
                {groupLabel.toUpperCase()} GROUP WITH STATUS {w.status}. ITS FRAME IS THE SHARED
                WORKSPACE FRAME (DEFAULT VIEW {cov.defaultView}) AND ITS LADDER TOPS OUT AT{' '}
                {cov.ladderTop || w.ladderTop} — EXECUTION DISABLED.
              </MonoLine>
              <MonoLine>
                CONTENT DERIVATION: REGISTRY RECORD → CW-1 RESOLVER COVERAGE → {cov.majors.length}{' '}
                PRIMARY + {cov.secondaryMajors.length} SECONDARY BACKBONE MAJORS → THEIR RECORDED
                TYPES AND STRATEGIES, EACH WITH ITS FROZEN DEFINITION. ENTITY SCOPE COMES FROM THE
                RECORDED ENTITY KINDS; COST AND RISK FROM THE RECORDED CODE SETS. NOTHING ON THIS
                SCREEN COMES FROM ANYWHERE ELSE.
              </MonoLine>
              {Object.keys(cov.typeScope ?? {}).length > 0 && (
                <MonoLine>
                  TYPE SCOPE (RECORDED): THIS WORKSPACE COVERS ONLY THE LISTED TYPES OF{' '}
                  {Object.keys(cov.typeScope ?? {})
                    .map(majorTitle)
                    .join(' · ')
                    .toUpperCase()}
                  , NOT EVERY TYPE UNDER THOSE MAJORS — THE SCOPE IS THE REGISTRY&apos;S, NOT AN
                  EDITORIAL CHOICE.
                </MonoLine>
              )}
              {(cov.sharedMajorIds ?? []).length > 0 && (
                <MonoLine>
                  SHARED MAJORS (RECORDED): {cov.sharedMajorIds.map(majorTitle).join(' · ')} — THIS
                  WORKSPACE SHARES THESE MAJORS WITH ANOTHER WORKSPACE&apos;S BACKBONE.
                </MonoLine>
              )}
              {cov.panelsNote && <MonoLine>REGISTRY&apos;S OWN NOTE: {cov.panelsNote}</MonoLine>}
              <MonoLine>
                IF A SECTION READS EMPTY OR NOT RECORDED, THAT IS THE RECORD&apos;S TRUE STATE —
                THE WHY IS NEVER A GAP BEING HIDDEN. ALL RECORDS UNVERIFIED.
              </MonoLine>
            </div>
          </Panel>

          <Panel title="Backbone drill-down — majors, types & strategies with definitions">
            {cov.majors.length === 0 && cov.secondaryMajors.length === 0 ? (
              <MonoLine>
                NO CANONICAL MAJOR ACTIVITY IS RECORDED FOR THIS WORKSPACE
                {w.gated ? ' — OWNER-GATED SEAT; NO ACTIVITY IS INVENTED TO FILL IT.' : '.'}
              </MonoLine>
            ) : (
              <div className="space-y-4">
                {[...cov.majors.map((mid) => ({ mid, role: 'PRIMARY' as const })),
                  ...cov.secondaryMajors.map((mid) => ({ mid, role: 'SECONDARY' as const })),
                ].map(({ mid, role }) => {
                  const scoped = cov.typeScope?.[mid];
                  const allTypes = childrenOf(mid).filter((c) => c.level === 'TYPE');
                  const types = scoped
                    ? scoped
                        .map((tid) => ENCYCLOPEDIA_INDEX.find((e) => e.id === tid))
                        .filter((e): e is (typeof ENCYCLOPEDIA_INDEX)[number] => !!e)
                    : allTypes;
                  const missingScoped = scoped
                    ? scoped.filter((tid) => !ENCYCLOPEDIA_INDEX.some((e) => e.id === tid))
                    : [];
                  const directStrategies = childrenOf(mid).filter((c) => c.level === 'STRATEGY');
                  return (
                    <div key={mid} className="space-y-2 rounded border border-white/10 bg-[#050505] p-3">
                      <p className="font-mono text-[11px] font-semibold text-white">
                        · {majorTitle(mid)} — {role}
                      </p>
                      {majorDefinition(mid) && (
                        <p className="text-[11px] leading-relaxed text-[#B8B8B8]">{majorDefinition(mid)}</p>
                      )}
                      {scoped && (
                        <MonoLine>
                          TYPE SCOPE (RECORDED): {types.length} OF {allTypes.length} TYPES UNDER
                          THIS MAJOR.
                        </MonoLine>
                      )}
                      {missingScoped.map((tid) => (
                        <MonoLine key={tid}>
                          RECORDED TYPE NOT FOUND IN THE ENCYCLOPEDIA INDEX: {tid} — SHOWN, NOT
                          SILENTLY DROPPED.
                        </MonoLine>
                      ))}
                      {types.length === 0 && directStrategies.length === 0 ? (
                        <MonoLine>
                          NO TYPES OR STRATEGIES ARE RECORDED UNDER THIS MAJOR.
                        </MonoLine>
                      ) : (
                        types.map((t) => {
                          const strategies = childrenOf(t.id).filter((c) => c.level === 'STRATEGY');
                          return (
                            <div key={t.id} className="space-y-1.5 rounded border border-white/10 bg-[#151515] p-2.5">
                              <p className="text-xs font-semibold text-white">TYPE — {t.title}</p>
                              <p className="text-[11px] leading-relaxed text-[#B8B8B8]">
                                {t.definition || 'DEFINITION NOT RECORDED FOR THIS TYPE.'}
                              </p>
                              {strategies.length === 0 ? (
                                <MonoLine>NO STRATEGIES RECORDED UNDER THIS TYPE.</MonoLine>
                              ) : (
                                strategies.map((s) => {
                                  const actionCount = childrenOf(s.id).filter(
                                    (c) => c.level === 'ACTION',
                                  ).length;
                                  return (
                                    <div key={s.id} className="space-y-0.5 border-t border-white/10 pt-1.5">
                                      <p className="font-mono text-[11px] text-white">
                                        STRATEGY — {s.title}
                                      </p>
                                      <p className="text-[11px] leading-relaxed text-[#B8B8B8]">
                                        {s.definition || 'DEFINITION NOT RECORDED FOR THIS STRATEGY.'}
                                      </p>
                                      <MonoLine>
                                        ACTIONS RECORDED UNDER THIS STRATEGY: {actionCount}
                                      </MonoLine>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          );
                        })
                      )}
                      {directStrategies.map((s) => (
                        <div key={s.id} className="space-y-0.5 rounded border border-white/10 bg-[#151515] p-2.5">
                          <p className="font-mono text-[11px] text-white">
                            STRATEGY (DIRECT UNDER MAJOR) — {s.title}
                          </p>
                          <p className="text-[11px] leading-relaxed text-[#B8B8B8]">
                            {s.definition || 'DEFINITION NOT RECORDED FOR THIS STRATEGY.'}
                          </p>
                          <MonoLine>
                            ACTIONS RECORDED UNDER THIS STRATEGY:{' '}
                            {childrenOf(s.id).filter((c) => c.level === 'ACTION').length}
                          </MonoLine>
                        </div>
                      ))}
                    </div>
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

          <Panel title="Simulator entry (simulation only)">
            {cov.simulatorTemplate === 'NONE' || !cov.simulatorTemplate ? (
              <MonoLine>
                SIMULATOR TEMPLATE (RECORDED): NONE — NO SIMULATOR IS RECORDED FOR THIS WORKSPACE.
              </MonoLine>
            ) : (
              <div className="space-y-2">
                <MonoLine>
                  SIMULATOR TEMPLATE (RECORDED): {cov.simulatorTemplate} — SIMULATION_ONLY. A
                  SIMULATION NEVER EXECUTES, SIGNS OR MOVES FUNDS; IT RUNS FROM OPPORTUNITY
                  RECORDS ON THE OPPORTUNITIES SCREEN.
                </MonoLine>
                <MonoLine>
                  THERE IS NO STANDALONE SIMULATOR ROUTE IN THE APP — THE SIMULATOR LIVES INSIDE
                  OPPORTUNITIES (RUN SIMULATE ON A RECORD). THE BUTTON BELOW OPENS THAT REAL
                  SCREEN; IT DOES NOT OPEN A SIMULATION ITSELF.
                </MonoLine>
                {onOpenWorld ? (
                  <button
                    type="button"
                    onClick={() => onOpenWorld('opportunities')}
                    className="flex min-h-[44px] items-center rounded-lg border border-[#00B7FF]/50 px-3 font-mono text-[11px] text-white"
                  >
                    OPEN OPPORTUNITIES → SIMULATE ON A RECORD
                  </button>
                ) : (
                  <MonoLine>
                    OPEN THE OPPORTUNITIES SCREEN AND RUN SIMULATE ON A RECORD AGAINST THIS
                    WORKSPACE&apos;S MAJORS.
                  </MonoLine>
                )}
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

          <Panel title="Bots & STAR">
            <MonoLine>
              {cov.botRoles.length > 0
                ? `BOT ROLE CODES (AS RECORDED): ${cov.botRoles.join(' · ')} — ASSIGNMENTS ARE OWNER RECORDS KEPT IN BOT OPERATIONS; WORKERS ACTIVE: 0 · NOT_CONNECTED.`
                : 'BOT ROLES: NONE RECORDED FOR THIS WORKSPACE.'}
            </MonoLine>
            <MonoLine>
              STAR: ASK STAR ABOUT ANY ENTITY, TYPE OR STRATEGY ABOVE BY NAME — HE ANSWERS FROM THE
              SAME RECORDS SHOWN HERE.
            </MonoLine>
          </Panel>

          <Panel title="Related workspaces (shared backbone majors, recorded)">
            {related.length === 0 ? (
              <MonoLine>
                NO OTHER WORKSPACE SHARES A RECORDED MAJOR WITH THIS ONE — IT STANDS ALONE IN THE
                REGISTRY MAPPING.
              </MonoLine>
            ) : (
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
                  RELATIONSHIP = A SHARED RECORDED MAJOR IN THE REGISTRY MAPPING (THE §70
                  DEPENDENCY READING) — NOT A LIVE LINK. SHARED MAJORS RECORDED VIA sharedMajorIds
                  COUNT THE SAME AS PRIMARY/SECONDARY ONES.
                </MonoLine>
              </div>
            )}
          </Panel>

          <Panel title="Owner context on this device (real joins, owner records only)">
            <MonoLine>
              OPPORTUNITY RECORDS AGAINST THIS WORKSPACE&apos;S MAJORS: {owner.opportunities} ·
              POSITION RECORDS AGAINST THEM: {owner.positions} — THESE ARE THE OWNER&apos;S OWN
              LOCAL RECORDS, NOT PLATFORM DATA; THE DISCOVERY FEED AND POSITION FEEDS REMAIN
              NOT_CONNECTED.
            </MonoLine>
          </Panel>
        </>
      )}
    </div>
  );
};
