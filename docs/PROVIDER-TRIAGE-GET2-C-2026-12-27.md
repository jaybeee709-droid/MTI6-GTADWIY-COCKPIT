# Provider triage Get2-C — 2026-12-27

Base: verified live development 8fcba83 tree
(`get-integrated-1227`), seed **844 unique + 1,256 shortfall
= 2,100**. Main frozen, PR #1 HOLD, execution DISABLED,
DeepSeek excluded, dead providers excluded. No push, no
install, no accounts, no credits from this lane.

## What was added (+52 verified, deduped vs the 844 seed)

Rows live in `VERIFIED_GET2_C_2026_12_27`
(`src/provider-registry-2100.ts`), each with name,
one-sentence function, connection method, free class, lane,
FALLBACK vs COMPLEMENT relation, fallback group, next
provider where a chain exists, and an official repo/docs
evidence URL in the registry `source` field. Licence /
free-access basis was web-checked 2026-12-27 against
project repositories, licence listings and provider docs.

- **19 SELF_HOSTED_FREE** (remaining awesome-selfhosted
  candidates with clean open licences; none installed,
  host decision owed, no licence fee, own-instance auth,
  quota set by owner host): Matrix Synapse (AGPL-3.0),
  BigBlueButton (LGPL-3.0), Standard Notes (AGPL-3.0 /
  GPL-3.0 server, premium editors excluded), Plane
  (AGPL-3.0 Community), OpenProject (GPL-3.0), Taiga
  (MPL-2.0 / AGPL-3.0), ERPNext (GPL-3.0), Firefly III
  (AGPL-3.0), Actual Budget (MIT), Flarum (MIT), Coolify
  (Apache-2.0), Zabbix (AGPL-3.0), Linkwarden (AGPL-3.0),
  Karakeep (AGPL-3.0), LanguageTool (LGPL-2.1), Huginn
  (MIT), RSSHub (AGPL-3.0), Dawarich (AGPL-3.0), Piwigo
  (GPL-2.0). Finance rows are records-only; no money
  movement, no payment execution.
- **27 KEYLESS_VERIFIED** (public reads, no key; quotas /
  terms in each connection text): DOAJ, DBpedia, UK
  Police, Entur, Chicago Data Portal, Treasury Fiscal
  Data, FDIC BankFind, CFPB Consumer Complaints, GDELT,
  Common Crawl, Chess.com, Lichess, OpenDota, AniList,
  Kitsu, MangaDex, Open Trivia Database, JokeAPI, Dog
  CEO, Agify, Genderize, Nationalize (name estimates,
  never facts), CoinLore (observation only), Advice Slip,
  Scryfall, Free Dictionary API, Tatoeba.
- **6 FREE_REGISTRATION_CANDIDATE** (free key/token on
  registration; no account created, no token requested):
  Companies House, GovInfo, Regulations.gov (read only,
  no commenting), UCDP, RAWG, OMDb.

Relations in this batch: 22 FALLBACK (genuine substitutes,
e.g. Plane → OpenProject → Taiga, Firefly III → Actual
Budget, Chess.com → Lichess, CoinLore → CoinPaprika) +
30 COMPLEMENT = 52.

## Skipped honestly (stay UNKNOWN_TRIAGE, not counted)

11 awesome-selfhosted candidates with core/enterprise/
personal-use/proprietary-folder caveats or licence not
verified this pass: Mattermost, Rocket.Chat, Outline
(BSL), Joplin Server (personal-use), Invoice Ninja
(Elastic), Portainer, Dokploy (proprietary folder),
Netdata, Stirling PDF, OwnTracks, PhotoPrism. Jikan was
also excluded (unreachable in a recent independent test;
not claimed alive or dead).

## Counts (computed, sum-checked)

- Seed **896** (844 + 52) + shortfall **1,204** = **2,100**.
- Relations: FALLBACK 246 + COMPLEMENT 650 = 896.
- Free classes sum to 896: SELF_HOSTED_FREE 242
  (223 + 19), KEYLESS_VERIFIED 74 (47 + 27),
  FREE_REGISTRATION_CANDIDATE 52 (46 + 6),
  UNKNOWN_TRIAGE 210 (unchanged, never claimed free),
  KEYLESS_CANDIDATE 222, FREE_REGISTRATION_KEY_STORED 51,
  DEAD_OR_SKIP 5, OWNER_RULING 4, LOCAL_DEVICE 8,
  NEEDS_BRIDGE_OR_HUB 9, APPROVAL_GATED 12,
  FREE_ACCOUNT_EMBED 7.
- Self-hosted census: 91 candidates, 11 fresh
  UNKNOWN_TRIAGE, 80 dedupe, 0 installed; projection only
  896 + 11 = 907, projected shortfall 1,193.

Listing connects and installs nothing. KEY STORED is not
connected; no STAR routing is authorized by this import.

## Files

- `src/provider-registry-2100.ts` — 52-row verified import.
- `src/components/settings/ProviderRegistry2100Panel.tsx` —
  Get2-C paragraph with live counts.
- `src/awesome-selfhosted-triage.ts`,
  `src/provider-triage-lane-d-1227.ts` — census comments
  updated (11 fresh / 80 dedupe / projection 907).
- `scripts/provider-triage-get2-c-test.mjs` — new test;
  count updates in `provider-triage-get-c-test.mjs`,
  `provider-triage-lane-d-test.mjs`,
  `keys-queue-next-d-test.mjs`, `lanes13-16-test.mjs`,
  `lanes21-30-test.mjs`.
