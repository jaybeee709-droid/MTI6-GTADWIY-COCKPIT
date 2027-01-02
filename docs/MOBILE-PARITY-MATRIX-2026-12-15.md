# Mobile parity matrix (derived from code)

> **2027-01-01 laneD2 recount (c32cb4ef):** Dedicated parity: **25/28**
> web worlds · gap: **3** (stocks, markets, cameras) · component files: **66**.
> Wave6 25/25 values above are history where they differ.

Regenerate: `node scripts/mobile-parity-matrix.mjs > docs/MOBILE-PARITY-MATRIX-2026-12-15.md`
Guard: `node scripts/mobile-parity-matrix.mjs --check`

Base facts at generation time. Galaxy on-device proof (install, restart
persistence, native modules) is Daniel's and is NOT claimed here; a
DEDICATED row means a mobile section exists, not that its data is live —
section states below are the shell states from `mobile/src/data/sections.ts`.

## Census

- Web worlds (`src/app-types.tsx` WORLDS): **25**
- Mobile sections: **25** (4 content tabs + 21 stack; plus the Sections/Deck container, not a section)
- Mobile screen files: **26** · component files: **64**
- Dedicated parity: **25/25** web worlds · embedded-only: **0** · gap: **0**

## Web world → mobile

| Web world | Parity | Mobile |
|---|---|---|
| World Map (`globe`) | DEDICATED | World Globe (tab:Globe, NOT_CONNECTED) |
| Crypto World (`crypto`) | DEDICATED | Crypto World (tab:CryptoWorld, UNVERIFIED) |
| Earnings World (`earnings`) | DEDICATED | Earnings (stack:Earnings, UNAVAILABLE) |
| Bot Operations (`bots`) | DEDICATED | Bot Operations (tab:BotOperations, UNVERIFIED) |
| Urban Wallet (`wallet`) | DEDICATED | Urban Wallet (stack:UrbanWallet, NOT_CONNECTED) |
| Opportunities (`opportunities`) | DEDICATED | Opportunities (tab:Opportunities, UNVERIFIED) |
| Positions & Assets (`positions`) | DEDICATED | Positions & Assets (stack:Positions, NOT_CONNECTED) |
| Encyclopedia (`encyclopedia`) | DEDICATED | Encyclopedia (stack:Encyclopedia, UNVERIFIED) |
| Security World (`security`) | DEDICATED | Security (stack:Security, UNVERIFIED) |
| Settings World (`settings`) | DEDICATED | Settings (stack:Settings, UNKNOWN) |
| Cockpit Status (`cockpit-status`) | DEDICATED | Cockpit Status (stack:CockpitStatus, UNKNOWN) |
| Knowledge (`knowledge`) | DEDICATED | Knowledge (stack:Knowledge, UNVERIFIED) |
| Mission Control Tasks (`mission-tasks`) | DEDICATED | Mission Control Tasks (stack:MissionTasks, NOT_CONNECTED) |
| Mission Control Projects (`mission-projects`) | DEDICATED | Mission Control Projects (stack:MissionProjects, NOT_CONNECTED) |
| Resource Tracker (`resource-tracker`) | DEDICATED | Resource Tracker (stack:ResourceTracker, UNKNOWN) |
| Crypto Market (`crypto-market`) | DEDICATED | Crypto Market (stack:CryptoMarket, NOT_CONNECTED) |
| Bot Profile (`bot-profile`) | DEDICATED | Bot Profile (stack:BotProfile, NOT_CONNECTED) |
| Operations (`operations`) | DEDICATED | Operations (stack:Operations, UNVERIFIED) |
| Accounts & Finance (`accounts-finance`) | DEDICATED | Accounts & Finance (stack:Accounts, NOT_CONNECTED) |
| Web — Bot Work (`web-bot-work`) | DEDICATED | Web — Bot Work (stack:WebBotWork, NOT_CONNECTED) |
| Data Analytics (`data-analytics`) | DEDICATED | Data Analytics (stack:DataAnalytics, NOT_CONNECTED) |
| Crypto Workspaces (`crypto-workspaces`) | DEDICATED | Crypto Workspaces (stack:CryptoWorkspaces, UNVERIFIED) |
| Money Radar (`money-radar`) | DEDICATED | Money Radar (stack:MoneyRadar, NOT_CONNECTED) |
| Opportunity Dashboard (`opportunity-dashboard`) | DEDICATED | Opportunity Dashboard (stack:OpportunityDashboard, UNVERIFIED) |
| GTADWIY (`gtadwiy`) | DEDICATED | GTADWIY (stack:Gtadwiy, UNVERIFIED) |

## Shared packages/knowledge-data

- Modules: **147** · package exports: **138** · unexported: **api-tier24-candidates, api-tier24-seam, api-tier26-candidates, api-tier26-seam, api-tier27-candidates, api-tier27-seam, api-tier28-candidates, api-tier28-seam, knowledge-gate-depth15**
- Imported by both web and mobile: **90**
- Web-only imports (38): `api-registry-catalog-1`, `api-registry-catalog-2`, `api-registry-catalog-3`, `api-registry-types`, `api-tier24-candidates`, `api-tier24-seam`, `api-tier25-candidates`, `api-tier25-seam`, `api-tier26-candidates`, `api-tier26-seam`, `api-tier27-candidates`, `api-tier27-seam`, `api-tier28-candidates`, `api-tier28-seam`, `batch-c-data`, `beacons`, `bot-harvester-rotation`, `bot-verification-pipeline`, `earnings-immersive`, `earnings-sitemap`, `earnings-universal-dashboard`, `encyclopedia-evidence`, `encyclopedia-index`, `encyclopedia-provenance`, `entity-data`, `globe-explore-selector`, `kl-domain-proposals`, `knowledge-gate-census`, `level-curve`, `live-data-dexdepth`, `mining-catalogue`, `mining-live`, `mission-control`, `opportunity-readiness`, `principal-aliases`, `property-discovery`, `subaction-b-data`, `transit-geo-seams`
- Mobile-only imports (0): none
- Imported by neither directly (19, may be re-exported internally): `api-tier15-candidates`, `api-tier15-seam`, `api-tier16-candidates`, `api-tier16-seam`, `api-tier17-candidates`, `api-tier17-seam`, `api-tier18-candidates`, `api-tier18-seam`, `api-tier19-candidates`, `api-tier19-seam`, `api-tier20-candidates`, `api-tier20-seam`, `api-tier21-candidates`, `api-tier21-seam`, `api-tier22-candidates`, `api-tier22-seam`, `api-tier23-candidates`, `api-tier23-seam`, `knowledge-gate-depth15`

Web-only here means mobile does not import that module yet — a parity
backlog signal, not proof the surface is missing (it may be covered by
another shared module).

## Mobile truth-label census (occurrences in mobile/src)

- NOT_CONNECTED: 226
- SESSION_ONLY_NOT_PERSISTED: 19
- NO_DATA: 143
- UNMEASURED: 47
- UNVERIFIED: 145
- UNKNOWN: 336
- UNAVAILABLE: 38
- DISABLED: 86
- DEMO: 21
- LIVE: 44
- CACHED: 19

## Parked / Daniel steps

- Galaxy install + restart persistence proof (kv/records/secrets measured
  states are only PERSISTED_NATIVE after a native probe on device).
- No GAP/EMBEDDED_ONLY worlds remain (25/25 dedicated, Wave 6); a
  DEDICATED row is structure, not live data or on-device proof.
- No native rebuild, EAS build, push, production, or account step is
  claimed or performed by this sweep.

