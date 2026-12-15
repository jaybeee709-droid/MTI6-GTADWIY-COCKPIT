/* BotPanelsSection — JSX section moved verbatim from BotOperations.tsx (v263 split).
 * Receives the whole operations state as `ops` and destructures only
 * the names this section references. No JSX, wording, or behaviour change. */
import type { BotOpsState } from './BotOperations-core';
import { Activity, Cpu, Network, Shield } from 'lucide-react';
import { LessonsPanel } from './LessonsPanel';
import { JobCardsPanel } from './JobCardsPanel';
import { AgiOperatingModelPanel } from './AgiOperatingModelPanel';
import { BotAgiMonitoringPanel } from './BotAgiMonitoringPanel';
import { ApiRegistryPanel } from './ApiRegistryPanel';
import { ToolsBoardPanel } from './ToolsBoardPanel';
import { ApiTierPanel } from './ApiTierPanel';
import { AcquisitionQueuePanel } from './AcquisitionQueuePanel';
import { ProjectKnowledgePanel } from './ProjectKnowledgePanel';
import { AngelsPanel } from './AngelsPanel';
import { BotIntelligencePanel } from './BotIntelligencePanel';
import { MistakeAlertsPanel } from './MistakeAlertsPanel';
import { ExtensionSearchPanel } from './ExtensionSearchPanel';

export function BotPanelsSection({ ops }: { ops: BotOpsState }) {
  return (
    <>
      {/* EXTENSION SEARCH (v249 part 2) — search the real extension
          stores (Chrome Web Store / Firefox Add-ons) from the app.
          A search opens the real store in a new tab for the owner;
          install happens in desktop Chrome/Firefox, never in the
          app — the app's browser cannot install or run extensions.
          Separate from the governed Bot Browser session above;
          no store host is added to its scope. */}
      <ExtensionSearchPanel />

      {/* LESSONS (v247) — Bot Memory that learns from mistakes: failed
          runs, errors, and corrections recorded as lessons the runtime
          consults before every executor run. Seeded from real project
          history only, each with its evidence. */}
      <LessonsPanel />

      {/* JOB CARDS (v247) — one card per Tribe principal: the job each
          actually does in the app, what it never does, its APIs, its
          limits. Roles are owner-assigned at runtime — no principal
          carries a fixed role in code, and no card invents one. */}
      <JobCardsPanel />

      {/* AGI OPERATING MODEL (2026-12-13) — Daniel -> STAR (he/him,
          gatekeeper) -> 12 Tribe -> specialists (assignments only)
          -> recorded workers -> World Engine; held findings from
          recorded tasks only (NO_FINDINGS said plainly); Solo /
          Assisted / Collaborative / Council derived from the one
          conversational-v3 level store; persistent assignments
          ACTIVE only on real machinery with evidence in hand. */}
      <AgiOperatingModelPanel />

      {/* BOTS / AGI MONITORING (2026-12-13) — one evidence board
          joining persistent assignments, server tick evidence,
          lawful harvester lanes, DEX practice curriculum evidence,
          job cards and Bot Memory/lessons. Canonical 12 in order,
          never ranked; UNKNOWN never zero; execution DISABLED. */}
      <BotAgiMonitoringPanel />

      {/* API REGISTRY (v247) — every API the platform needs, per bot:
          provider, key status (name only), monthly limit, fallback
          order, usage (UNKNOWN unless measured), cost class. */}
      <ApiRegistryPanel />

      {/* TOOLS BOARD (Lane W, Dec 14 2026) — registered tools,
          equipment metadata, per-actor capability profiles and
          maxWorkers ceilings from the Tool Router. Registration
          is not authorization; grants are owner-confirmed;
          enforcement is at run time, never UI-only. */}
      <ToolsBoardPanel />

      {/* KEYLESS API TIERS 1+2 LIVE (2026-12-13) — Tier 1 fetchers
          (Beefy/Open-Meteo AQ-Marine-Flood/EONET/Blockchair) get
          their first UI mount here, alongside new Tier 2 fetchers
          (SWPC Kp/geocoding/elevation/mempool fees/Blockscout/
          Treasury). Fetch-on-demand, governed, provenance per
          figure, UNKNOWN never zero, observation only. */}
      <ApiTierPanel />

      {/* OWNER ACQUISITION QUEUE (Lane 21) — keyless wired, owner
          sign-on steps queued one by one; bots never sign up. */}
      <AcquisitionQueuePanel />

      {/* PROJECT KNOWLEDGE (v247) — the distilled Gmail/Drive feed:
          backup handoffs, key notices, deploy notifications, papers,
          directives. Curated records with a source reference — never
          raw inbox or Drive access, never the personal-details
          archive, never phone messages. */}
      <ProjectKnowledgePanel />

      {/* ANGELS (v247) — the seven approved Angels active on
          security/alert work alongside the Tribe. Separate
          registry, never Tribe members. Status is
          derived from real alert work — ACTIVE only while holding
          open assigned alerts, otherwise STANDBY. */}
      <AngelsPanel />

      {/* BOT INTELLIGENCE (v247) — the super-intelligent bots: the
          web-source learning feed (harvest → Bot Memory, UNVERIFIED),
          relevance-ranked recall, and measured STAR response times.
          Recall is prioritized by relevance and bounded by storage
          and model context — never literally everything at once. */}
      <BotIntelligencePanel />

      {/* MISTAKE ALERTS (v247) — the owner is notified on ANY mistake,
          right away: every mistake records an immediate in-app alert
          alongside its lesson. Delivery is in-app only — no mail
          provider is wired, so no email is sent; email delivery is
          a designed follow-on. */}
      <MistakeAlertsPanel />

      {/* NETWORK EARNING OPS (Gemini family 11 adoption, 2026-11-23):
          the concept's Network Earnings columns — validators, nodes,
          mining, DePIN — as an ops surface. No infrastructure is
          connected: every count is NO DATA, never an invented fleet.
          Mining is an ops column only; no miner is run from here. */}
      <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-mono text-[#00B7FF]">
            <Network className="h-4 w-4" />
            <span>NETWORK EARNING OPS</span>
          </div>
          <span className="text-[10px] font-mono text-[#B8B8B8]">
            VALIDATORS · NODES · MINING · DePIN — ALL NOT CONNECTED
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-4">
          {[
            { name: 'VALIDATORS', icon: Shield, lines: ['ACTIVE: NO DATA', 'UPTIME: NO DATA'] },
            { name: 'NODES', icon: Network, lines: ['RUNNING: NO DATA', 'SYNCED: NO DATA'] },
            { name: 'MINING', icon: Cpu, lines: ['RIGS: NO DATA', 'HASHRATE: NO DATA'] },
            { name: 'DePIN', icon: Activity, lines: ['NODES ONLINE: NO DATA', 'REWARDS: NO DATA'] },
          ].map((c) => (
            <div key={c.name} className="space-y-1.5 rounded-lg border border-white/10 bg-[#151515] p-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  <c.icon className="h-3.5 w-3.5 text-[#00B7FF]" />
                  {c.name}
                </span>
                <span className="rounded border border-white/15 bg-[#050505] px-1.5 py-0.5 font-mono text-[9px] text-[#B8B8B8]">
                  NOT CONNECTED
                </span>
              </div>
              {c.lines.map((l) => (
                <p key={l} className="font-mono text-[10px] text-[#B8B8B8]">{l}</p>
              ))}
            </div>
          ))}
        </div>
        <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
          CONCEPT FLEET COUNTS (VALIDATORS, ANTMINERS, DePIN REWARDS) ARE
          NOT CARRIED OVER — A COUNT APPEARS ONLY WHEN A CONNECTED SOURCE
          REPORTS IT.
        </p>
      </div>
    </>
  );
}
