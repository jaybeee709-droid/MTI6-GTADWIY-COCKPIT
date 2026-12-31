# Global News + DEX/CEX Database — Lane H (2026-12-30)

Base `e97ab0f` (includes Lane D's 35 DEX/CEX operational areas).
Repo-first: only the missing layer was built —
`src/global-news-dexdb.ts` + `scripts/global-news-dexdb-test.mjs`.
No shared files edited, no CSS, no installs, nothing fetched,
no sign-up, no key touched. Execution DISABLED; `canExecute`
is `false` on every record and entity type.

## Already in (audited, cited, not rebuilt)

| Module | Status | Note |
|---|---|---|
| `src/local-news.ts` | ALREADY_IN_KEYLESS | Per-place chain: GDELT place query → official RSS catalog → Patch/local link-out; 51 US states+DC, 62 countries, named gaps; headline+link only, NO_DATA honest |
| `src/town-media.ts` | ALREADY_IN_KEYLESS | Town media rows, official-only categories, attribution + licence note |
| Guardian `guardian.search` (`src/api-fallback-lanes/lane-06-guardian.ts`) | KEY_STORED_UNTESTED | Key stored in Netlify 2026-12-24 per `src/api-acquisition-registry.ts`; stored ≠ connected — dated gateway probe still owed, no live claim |
| GNews `gnews.topHeadlines` (`lane-07-gnews.ts`) | TAP_QUEUE_NOT_CONNECTED | Gateway leg wired, no key; email-only ~100/day, owner tap queue |
| MediaStack (`src/api-acquisition-registry.ts`) | TAP_QUEUE_NOT_CONNECTED | Email-only ~100/mo thin garnish; in SIGNUP_ORDER after GNews, no sign-up started |
| NYT `nyt.topStories` (`lane-08-nyt.ts`) | TAP_QUEUE_NOT_CONNECTED | No key; national depth only |
| Patch / local paper / TV | LINK_OUT_ONLY | Official site only, no scraping |
| NewsAPI.org | SKIP | Dev-only terms, never queue |

DEX/CEX already-in cited per entity type in the module:
`src/dex-venues-data.ts` (24 DISCOVERED venue seeds),
`src/dex-registry.ts` / `src/bridge-registry.ts` candidate
stores, `src/contract-registry.ts` roles,
`src/pool-vault-registry.ts`, coin/asset catalogs, strategy
registry schema, mining catalogue, risk modules, and Lane D's
`src/dex-cex-operational-areas.ts` (35 areas) over the
canonical 28 families / 60 majors (`src/encyclopedia-core.ts`,
all UNVERIFIED import records).

## Missing → built: Global News record/filter model

One `GlobalNewsRecord`: headline, feed summary, geo link
(country ISO code/name, admin1, city, optional coordinates,
precision CITY/ADMIN1/COUNTRY/REGION/NONE, and the *basis* —
ABOUT_PLACE / DATELINE / SOURCE_HQ / UNKNOWN — with evidence),
16 subject tags, source attribution (source id/name/domain/
author/canonical https URL), BCP-47 language, published/fetched
times, claim status, corroboration evidence, and licence.

- **News is not a verified fact.** Claim status is exactly
  `UNVERIFIED` / `CORROBORATED` / `DISPUTED` — there is no
  VERIFIED state. CORROBORATED requires ≥2 independent sources
  plus corroborating URLs; DISPUTED requires disputing URLs.
  Display labels say so ("still a reported claim").
- **Licence: link-out vs full text.** Default
  `UNKNOWN_LINK_OUT_ONLY` — headline + attribution + link to
  the publisher, full text dropped by `normalizeNewsRecord`.
  Full text is stored only under `LICENSED_FULL_TEXT` (named
  licence required) or `PUBLIC_DOMAIN`.
- **Filter** (`filterNews`): country / city / subject / source
  / language / claim status / published-time range. UNKNOWN
  never matches a set filter and is never treated as zero —
  a record with unknown time is excluded from time filters,
  unknown geo from country filters.
- Seed is empty (`GLOBAL_NEWS_RECORDS = []`): NO_DATA until a
  wired leg actually fetches and normalizes into this model.

## Missing → built: DEX/CEX database (20 entity types)

`network, token, exchange, dex-venue, pool, pair, strategy,
bot, risk, incident, oracle, bridge, validator, miner,
governance, insurance, rwa, nft, identity, portfolio` — each
mapped to a Lane D operational area and to canonical family/
major ids (validated against the 28/60 source; majors must
belong to a listed family). Types with no canonical major
(network, exchange, risk, incident, identity, portfolio) are
honest DISCOVERED taxonomy gaps, not invented taxonomy —
promotion needs an owner ruling. 83 typed relations connect
the 20 types into one graph (validator proves connectivity,
each type ≥2 relations, no self-relations); entity records
carry typed, evidenced relations and dangling targets are
rejected by `dexDbGraphProblems`.

**No-false-location law.** Decentralized entities (15 of 20:
network, token, dex-venue, pool, pair, strategy, bot, risk,
incident, oracle, bridge, governance, nft, identity,
portfolio) have location `null` / NOT_APPLICABLE — pinning a
DEX, pool, or DAO to a city would be a false claim. A location
may exist only as: evidenced HQ (exchange, insurance
underwriter), evidenced physical asset (rwa), or operator's
own declaration (validator, miner — never inferred from IP/
ASN/hashrate geography). Every location requires a dated
https evidence URL; the validator rejects anything else.

Every type ships faded + inert + `NOT_CONNECTED` with
`canExecute: false` (availability law: no venue hooked up =
no asset works). Seed is empty (`DEXDB_ENTITY_RECORDS = []`):
records arrive through the existing discovery/candidate gates,
never seeded by hand. Truth states stay DISCOVERED/UNVERIFIED
until evidence promotes them; DISCOVERED ≠ VERIFIED ≠
SUPPORTED ≠ TRANSACTIONALLY_AUTHORIZED.

## Wiring status / owed

- **Not wired into any screen** (no shared edits this lane):
  `GLOBAL_NEWS_DEXDB_WIRED = false`. Integration lane should
  import `filterNews`/`newsClaimLabel` where local-news
  headlines render, and the entity specs where DEX/CEX areas
  render, then flip the flag with a rendered check.
- Guardian dated probe, GNews/MediaStack owner taps: unchanged,
  still owed — this lane claims none of them live.
- Normalizers for GDELT/RSS/Guardian payloads into
  `GlobalNewsRecord` are the next build slice once a leg is
  measured; until then the model + validators are the contract.

## Verification

`node scripts/global-news-dexdb-test.mjs` — bundles the module
with esbuild and exercises normalization defaults, licence
dropping, claim-status evidence rules, all filter axes,
derived counts, the 20-type schema against canonical 28/60 +
Lane D 35, graph connectivity, and the location law on
fixtures. Type-check: `tsc --noEmit` on the module.
