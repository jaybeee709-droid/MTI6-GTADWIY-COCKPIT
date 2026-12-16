# API Tier 23 hunt map (Wave35, 2026-12-16)

Base `5373c23` (panel 84 keyless + 7 keyed seams, derived in
`api-tier-metadata.ts`; Tier 15-21 candidates NOT_CONNECTED
outside the panel). **Parallel-wave assumption:** Wave28 is
assumed to take the next API tier (Tier 22), so Wave35 takes
the subsequent tier number, **Tier 23**, with candidate ids
disjoint from every Tier 15-21 id/name in base; disjointness
against Wave28's Tier 22 picks must be re-checked at
integration — rename on collision, never double-count.

Six catalog-only candidates, all `NOT_CONNECTED`, health
`UNMEASURED`, docs `UNVERIFIED` / `NOT_CHECKED_THIS_WAVE`,
limits UNKNOWN (never unlimited), no fetcher, no panel leg,
no signup/key/account, counts derived and unchanged:
Gutendex book search (CULTURE), TLE satellite lookup
(SPACE, CORS UNMEASURED), Global Names Resolver
(SCHOLARLY), Packagist package search (DEV), GeoJS IP
geolocation (GEO, explicit-IP only), IMF DataMapper
indicator (MACRO). KEY STORED is not CONNECTED; DeepSeek
excluded. A future authorized wave verifies docs, probes
keyless (429 = hard stop), then wires — only then any LIVE
claim. Seam prep in `api-tier23-seam.ts` derives its count
preview from metadata; no count literals are asserted there.
