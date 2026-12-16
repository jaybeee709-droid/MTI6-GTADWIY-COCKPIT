# API Tier 25 hunt map (Wave49, 2026-12-16)

Base `3f35e5f` (panel 84 keyless + 7 keyed seams, derived in
`api-tier-metadata.ts`; Tier 15-23 candidates NOT_CONNECTED
outside the panel). **Parallel-wave assumption:** Wave42 is
assumed to take the next API tier (Tier 24), so Wave49 takes
the subsequent tier number, **Tier 25**, with candidate ids
disjoint from every Tier 15-23 id/name in base; disjointness
against Wave42's Tier 24 picks must be re-checked at
integration — rename on collision, never double-count.

Six catalog-only candidates, all `NOT_CONNECTED`, health
`UNMEASURED`, docs `UNVERIFIED` / `NOT_CHECKED_THIS_WAVE`,
limits UNKNOWN (never unlimited), no fetcher, no panel leg,
no signup/key/account, counts derived and unchanged:
arXiv paper search (SCHOLARLY), ORCID record search
(SCHOLARLY, personal fields dropped, never identity proof),
Chess.com player profile (SPORTS, explicit username only),
Open Trivia Database questions (CULTURE), PokeAPI lookup
(CULTURE, fictional species never real biology), Dog CEO
breed image (ENVIRONMENT). KEY STORED is not CONNECTED;
DeepSeek excluded. A future authorized wave verifies docs,
probes keyless (429 = hard stop), then wires — only then
any LIVE claim. Seam prep in `api-tier25-seam.ts` derives
its count preview from metadata; no count literals asserted.
