# Provider triage Get3-C — 2026-12-27

Base: `get2-integrated-1227` tree (live development head
verified 9cccf45 by the parent lane), seed **904 unique +
1,196 shortfall = 2,100**. Main frozen, PR #1 HOLD,
execution DISABLED, DeepSeek excluded, dead/skipped
providers (Ready Player Me, AISStream, NewsAPI, NYT closed)
never re-added. No push, no install, no accounts, no
signups, no cards, no credits from this lane.

## What was added (+56 verified, deduped vs the 904 seed)

Rows live in `VERIFIED_GET3_C_2026_12_27`
(`src/provider-registry-2100.ts`), each with name,
one-sentence function, connection method, free class, lane,
FALLBACK vs COMPLEMENT relation, fallback group, next
provider where a chain exists, and an official repo/docs
evidence URL in the registry `source` field. Licence /
free-access basis was web-checked 2026-12-27 against
project repositories, licence listings and provider docs.

- **42 SELF_HOSTED_FREE** (open-source, clean licences;
  none installed, host decision owed, no licence fee,
  own-instance auth, quota set by owner host; enterprise /
  proprietary folders and paid features excluded where
  named): Zitadel (AGPL-3.0), Weaviate (BSD-3-Clause
  outside the `wl/` enterprise folder), Milvus
  (Apache-2.0), AnythingLLM (MIT), Langflow (MIT),
  Metabase (AGPL-3.0 open-source edition), Redash
  (BSD-2-Clause), JupyterLab (BSD-3-Clause), Gogs (MIT),
  Woodpecker CI (Apache-2.0), Jenkins (MIT), Apache APISIX
  (Apache-2.0), Falco (Apache-2.0, owner hosts only),
  GlitchTip (MIT), Gatus (Apache-2.0), Monica (AGPL-3.0),
  Grocy (MIT), Mealie (AGPL-3.0), WeKan (MIT), Kanboard
  (MIT, maintenance mode noted), Redmine
  (GPL-2.0-or-later), Zammad (AGPL-3.0), FreeScout
  (AGPL-3.0), Chatwoot (MIT core, enterprise folder
  excluded), Mautic (GPL-3.0, no sending authorized),
  Listmonk (AGPL-3.0, no sending authorized), Stalwart
  Mail Server (AGPL-3.0), Seafile (AGPL-3.0 server /
  Apache-2.0 Seahub), Shlink (MIT), Umami (MIT), Matomo
  (GPL-3.0, paid plugins excluded), Funkwhale (AGPL-3.0),
  Ampache (AGPL-3.0), Koel (MIT, paid mobile apps
  excluded), Logseq (AGPL-3.0), AppFlowy (AGPL-3.0),
  Docmost (AGPL-3.0), DokuWiki (GPL-2.0), Trilium Notes
  (AGPL-3.0), Passbolt (AGPL-3.0 Community Edition,
  subscription Pro features excluded), openHAB (EPL-2.0,
  owner devices only), Planka (AGPL-3.0). Media rows are
  owner-owned media only; analytics rows are owner sites
  only.
- **14 KEYLESS_VERIFIED** (public reads, no key; quotas /
  terms in each connection text): OpenF1 (historical data
  only, live and commercial excluded), Jolpica F1
  (non-commercial terms), Launch Library 2 (15
  requests/hour keyless), ChEMBL, RCSB PDB, AlphaFold
  Protein Structure Database (predictions labelled),
  Open Targets Platform, Catalogue of Life ChecklistBank,
  WoRMS, LibriVox, PoetryDB, ECB Data Portal, Bank of
  England Database, JSONPlaceholder (simulated writes,
  test data only).

Relations in this batch: 33 FALLBACK (genuine substitutes,
e.g. Milvus → Weaviate → Qdrant, Metabase → Redash,
Woodpecker CI → Jenkins, Funkwhale → Ampache → Koel →
Navidrome, Planka → WeKan → Kanboard, OpenF1 → Jolpica F1)
+ 23 COMPLEMENT = 56.

## Skipped honestly (stay UNKNOWN_TRIAGE, not counted)

Beszel, Bugzilla, Lychee, Domoticz, ioBroker, Pelias,
Tegola, Windmill and Leantime — licence not verified to a
clean single basis this pass, so not seeded and not
claimed free. The 11 prior awesome-selfhosted caveat
candidates (Mattermost, Rocket.Chat, Outline, Joplin
Server, Invoice Ninja, Portainer, Dokploy, Netdata,
Stirling PDF, OwnTracks, PhotoPrism) also remain
UNKNOWN_TRIAGE and unseeded.

## Counts (computed, sum-checked)

- Seed **966** integrated (904 + 56 get3-C + 6 census-derived get3-B rows) + shortfall **1,134** = **2,100**.
- Relations: FALLBACK 279 + COMPLEMENT 687 = 966.
- Free classes sum to 966: SELF_HOSTED_FREE 284
  (242 + 42), KEYLESS_VERIFIED 88 (74 + 14),
  FREE_REGISTRATION_CANDIDATE 52,
  FREE_REGISTRATION_KEY_STORED 52, UNKNOWN_TRIAGE 217
  (unchanged, never claimed free), KEYLESS_CANDIDATE 222,
  DEAD_OR_SKIP 5, OWNER_RULING 4, LOCAL_DEVICE 8,
  NEEDS_BRIDGE_OR_HUB 9, APPROVAL_GATED 12,
  FREE_ACCOUNT_EMBED 7.
- Self-hosted census unchanged: 91 candidates, 11 fresh
  UNKNOWN_TRIAGE, 80 dedupe, 0 installed; projection only
  966 + 11 = 977, projected shortfall 1,123.

Listing connects and installs nothing. KEY STORED is not
connected; no STAR routing is authorized by this import.

## Files

- `src/provider-registry-2100.ts` — 56-row verified import.
- `src/components/settings/ProviderRegistry2100Panel.tsx` —
  Get3-C paragraph with live counts.
- `src/awesome-selfhosted-triage.ts`,
  `src/provider-triage-lane-d-1227.ts` — census comments
  updated (seed 966, projection 977).
- `scripts/provider-triage-get3-c-test.mjs` — new test;
  count-pin updates in `provider-triage-get-c-test.mjs`,
  `provider-triage-get2-c-test.mjs`,
  `provider-triage-lane-d-test.mjs`,
  `keys-queue-next-d-test.mjs`, `lanes13-16-test.mjs`,
  `lanes21-30-test.mjs` (shared watch files).
