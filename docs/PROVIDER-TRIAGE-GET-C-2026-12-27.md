# Provider triage Get-C — 2026-12-27

Base: development f817772 tree (`next-integrated-1227`), seed
**794 unique + 1,306 shortfall = 2,100**. Main frozen, PR #1
HOLD, execution DISABLED, DeepSeek excluded. No accounts, no
secrets, no push from this lane.

## What was imported

43 providers from the in-repo awesome-selfhosted candidate
records (`src/awesome-selfhosted-triage.ts`, 91 rows: 73 fresh
+ 18 already seeded), licence-checked 2026-12-27 by web
verification against project repositories / licence listings,
deduped against the 794 seed by normalized name. Each row in
`VERIFIED_SELFHOSTED_GET_C_2026_12_27`
(`src/provider-registry-2100.ts`) carries name, one-sentence
function, licence, lane, FALLBACK vs COMPLEMENT relation,
fallback group, next provider where a chain exists, and the
official repo URL as evidence in the registry `source` field.

Evidence basis per row: licence (named in the row) + cost (no
licence fee to self-host; owner hardware/host cost separate
and not authorized) + auth (own-instance accounts) + quota
(set by the owner host, no vendor quota). Free class:
`SELF_HOSTED_FREE`. **None is installed or connected**; every
row still needs a host decision by Daniel before any install.
Listing is not a connection.

Added (43): Nextcloud, Immich, Jellyfin, Navidrome,
Audiobookshelf, Kavita, Paperless-ngx, Vaultwarden, Forgejo,
Gitea, Frigate, Syncthing, Headscale, Pi-hole, AdGuard Home,
Zulip, Mastodon, Lemmy, PeerTube, Owncast, BookStack,
Wiki.js, HedgeDoc, Vikunja, Ghost, WordPress, Discourse,
Nginx Proxy Manager, Uptime Kuma, CrowdSec, Garage, MariaDB,
LibreChat, SearXNG, FreshRSS, Miniflux, Wallabag,
LibreTranslate, Penpot, Excalidraw, Traccar, Komga,
Calibre-Web.

Skipped honestly: candidates with core/enterprise licence
caveats (e.g. Outline BSL, Invoice Ninja Elastic, Mattermost/
Rocket.Chat/Plane/OpenProject/Taiga/ERPNext and others not
licence-verified in this pass) stay `UNKNOWN_TRIAGE` — 30
fresh candidates remain, projection only: 837 + 30 = 867,
projected shortfall 1,233. public-apis / APIs.guru /
Mobility still hold parsers/plans with zero stored provider
rows in-repo, so they contributed 0 this lane.

## Counts (computed, sum-checked)

- Seed **837** + shortfall **1,263** = **2,100**.
- Relations: FALLBACK 224 + COMPLEMENT 613 = 837
  (additions: 22 FALLBACK, 21 COMPLEMENT).
- Free classes sum to 837: UNKNOWN_TRIAGE 202 (unchanged,
  never claimed free), KEYLESS_CANDIDATE 222,
  SELF_HOSTED_FREE 223 (180 + 43), DEAD_OR_SKIP 5,
  FREE_REGISTRATION_CANDIDATE 46,
  FREE_REGISTRATION_KEY_STORED 51, OWNER_RULING 4,
  KEYLESS_VERIFIED 48, LOCAL_DEVICE 8, NEEDS_BRIDGE_OR_HUB 9,
  APPROVAL_GATED 12, FREE_ACCOUNT_EMBED 7.

## Files

- `src/provider-registry-2100.ts` — 43-row verified import.
- `src/components/settings/ProviderRegistry2100Panel.tsx` —
  Get-C paragraph with live counts.
- `src/awesome-selfhosted-triage.ts`,
  `src/provider-triage-lane-d-1227.ts` — census comments
  updated (30 fresh / 61 dedupe / projection 867).
- `scripts/provider-triage-get-c-test.mjs` — new test;
  count updates in `provider-triage-lane-d-test.mjs`,
  `keys-queue-next-d-test.mjs`, `lanes13-16-test.mjs`,
  `lanes21-30-test.mjs`.

## Integrated get wave (2026-12-27)

Counts above are this lane alone (seed 837). Integrated with
get lane B, whose 7 new census rows also seed via the proper
census: derived seed 844 + shortfall 1,256 = 2,100; relations
FALLBACK 224 + COMPLEMENT 620; UNKNOWN_TRIAGE 210 (202 + 7
get-B rows + Openverse deduped into its census-named row,
KEYLESS_VERIFIED 47); projection 844 + 30 = 874, shortfall
after projection 1,226.
