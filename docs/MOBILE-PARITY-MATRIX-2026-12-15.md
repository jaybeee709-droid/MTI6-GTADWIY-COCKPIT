# Mobile parity matrix (derived from code)

Regenerate: `node scripts/mobile-parity-matrix.mjs > docs/MOBILE-PARITY-MATRIX-2026-12-15.md`
Guard: `node scripts/mobile-parity-matrix.mjs --check`

Base facts at generation time. Galaxy on-device proof (install, restart
persistence, native modules) is Daniel's and is NOT claimed here; a
DEDICATED row means a mobile section exists, not that its data is live —
section states below are the shell states from `mobile/src/data/sections.ts`.

## Census

- Web worlds (`src/app-types.tsx` WORLDS): **25**
- Mobile sections: **23** (4 content tabs + 19 stack; plus the Sections/Deck container, not a section)
- Mobile screen files: **24** · component files: **51**
- Dedicated parity: **23/25** web worlds · embedded-only: **0** · gap: **2**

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
| Web — Bot Work (`web-bot-work`) | GAP | — |
| Data Analytics (`data-analytics`) | GAP | — |
| Crypto Workspaces (`crypto-workspaces`) | DEDICATED | Crypto Workspaces (stack:CryptoWorkspaces, UNVERIFIED) |
| Money Radar (`money-radar`) | DEDICATED | Money Radar (stack:MoneyRadar, NOT_CONNECTED) |
| Opportunity Dashboard (`opportunity-dashboard`) | DEDICATED | Opportunity Dashboard (stack:OpportunityDashboard, UNVERIFIED) |
| GTADWIY (`gtadwiy`) | DEDICATED | GTADWIY (stack:Gtadwiy, UNVERIFIED) |

## Shared packages/knowledge-data

- Modules: **110** · package exports: **110** · unexported: **none**
- Imported by both web and mobile: **78**
- Web-only imports (25): `api-registry-catalog-1`, `api-registry-catalog-2`, `api-registry-catalog-3`, `api-registry-types`, `batch-c-data`, `beacons`, `bot-harvester-rotation`, `bot-verification-pipeline`, `earnings-immersive`, `earnings-sitemap`, `earnings-universal-dashboard`, `encyclopedia-evidence`, `encyclopedia-provenance`, `entity-data`, `globe-explore-selector`, `kl-domain-proposals`, `level-curve`, `live-data-dexdepth`, `mining-catalogue`, `mining-live`, `mission-control`, `opportunity-readiness`, `principal-aliases`, `property-discovery`, `subaction-b-data`
- Mobile-only imports (0): none
- Imported by neither directly (7, may be re-exported internally): `api-tier15-candidates`, `api-tier15-seam`, `api-tier16-candidates`, `api-tier16-seam`, `api-tier17-candidates`, `api-tier17-seam`, `encyclopedia-index`

Web-only here means mobile does not import that module yet — a parity
backlog signal, not proof the surface is missing (it may be covered by
another shared module).

## Mobile truth-label census (occurrences in mobile/src)

- NOT_CONNECTED: 160
- SESSION_ONLY_NOT_PERSISTED: 14
- NO_DATA: 107
- UNMEASURED: 11
- UNVERIFIED: 124
- UNKNOWN: 289
- UNAVAILABLE: 27
- DISABLED: 46
- DEMO: 18
- LIVE: 26
- CACHED: 8

## Parked / Daniel steps

- Galaxy install + restart persistence proof (kv/records/secrets measured
  states are only PERSISTED_NATIVE after a native probe on device).
- Dedicated mobile sections for the GAP/EMBEDDED_ONLY worlds above need
  their own MAP → REVIEW → AUTHORIZE; this matrix does not authorize them.
- No native rebuild, EAS build, push, production, or account step is
  claimed or performed by this sweep.

