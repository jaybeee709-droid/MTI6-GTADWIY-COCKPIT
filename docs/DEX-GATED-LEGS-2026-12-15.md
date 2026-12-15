# Lane F — DEX gated shells: keyless legs researched + wired (2026-12-15)

Base `43bd19d`, branch `lane/dex-gated`, local only, never pushed.
Counts: **53 live-leg + 2 structured + 3 gated/no-feed + 0
no-live-leg = 58, unchanged.** Legs below are rendered evidence
inside their shells; flipping classification is the owner's gate
ruling, not a probe result. CAN_EXECUTE=false throughout.

## Probes (2026-12-15, Origin header, keyless)

| Seat | Endpoint | Result |
|---|---|---|
| ai-compute | `openrouter.ai/api/v1/models` | 200, CORS `*`, 936,208 B, 470 models, per-token pricing on 454, 13 `:free`; no rate headers → FREE_WITH_LIMITS, limit UNKNOWN |
| ai-compute | Akash console `/v1/gpu` | 200, 2,196 B, **CORS-absent** — real GPU data, browser-blocked |
| ai-compute | Vast.ai `/api/v0/bundles/` | 200, 187,228 B, X-RateLimit-Limit 30, **CORS-absent** — browser-blocked |
| modular | Celenium `/v1/head` | 200, CORS `*`, 487 B (height/blobs/namespaces/validators/synced) |
| modular | Celenium `/v1/blob` | 200, CORS `*`, 4,181 B (latest blob size/height/time) |
| modular | Celestia RPC PublicNode `/status` | 200, CORS `*`, 1,102 B (earlier CORS-absent note was another endpoint) |
| modular | Avail Turing RPC | timeout — not wired |
| modular | L2Beat API | shut down 2026-12-15 — never wire |
| cex-intelligence | Coinbase/Kraken/Binance/OKX/Gemini BTC tickers | all 200, CORS-clean, 45–365 B, no rate headers → FREE_WITH_LIMITS |
| cex-intelligence | CoinGecko `/exchanges` | 200, CORS `*` — trust_score is their score, not carried |

## Built (options Deribit pattern)

- `src/live-data-gated.ts` — governed fetchers
  (`gated:ai-compute:openrouter-models` TTL 600s/30s timeout for
  the 936 KB payload, `gated:modular:celestia-da` TTL 120s,
  `gated:cex-intelligence:tickers` TTL 120s), pure parsers,
  client filter (cheapest prompt-priced cap 12 — cheapest is not
  a recommendation), missing = null = UNKNOWN, answered-empty
  is a value. Barrel exports in `src/live-data.ts`.
- `src/screens/Dex58GatedLegPanel.tsx` — seat-scoped child
  strips (fetch fires only on its seat), ProvenanceChip, 44px
  refresh, NO_DATA states, classification-unchanged copy.
  Mounted once in `WorkspaceDetail`; renders nothing elsewhere.
- Dossiers flipped with evidence: `src/dex58-seat-shells.ts`
  (recorded seam = rendered leg + blocked remainder; flip
  evidence now leads with the owner ruling),
  `src/dex58-immersive.ts` weakest-live notes, mount notes in
  `src/workspace-live-panels.ts` (mapping record still not
  counted live).
- `scripts/dex-gated-legs-test.mjs` — parser/null/malformed,
  partition pinned 53+2+3+0, source pins.

## Honesty

OpenRouter observes inference list pricing, not GPU lease price.
Celenium observes the Celestia DA layer only — no sequencing or
settlement figure blended, indexer rows are not a DA proof.
Tickers are not CEX intelligence — no reserve/flow/structure
claim, USDT ≠ USD. No account, key, order, signing, execution.

## Verification

See lane report verbatim (tsc/build/smoke 89 + touched tests).
