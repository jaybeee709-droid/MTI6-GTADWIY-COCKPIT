# Usage/credit meters + budget store + CCC health history (2026-12-18)

Daniel "Do all" slice. Server-side only (`netlify/functions/mti6-proxy-meters.mjs`),
never in the client bundle. Guard stays OBSERVE-only; meters deny nothing.

- `gateway.status` now carries `meters`: per-provider observed usedToday /
  creditsUsedToday (1 counted call = 1 credit; provider credit weights
  UNMEASURED), internal cap, owner reserve, providerCap (null = UNMEASURED),
  circuit state, truth `OBSERVED_PER_INSTANCE` / `NO_DATA`.
- Budget store seam `createBudgetStore()`: memory-per-instance today,
  `durable:false`, truth `NOT_CONNECTED` for the durable leg. Netlify Blobs
  injection is a later slice; until then counts are best-effort per warm
  instance, never a global ledger or hard cap.
- Health history: last 50 guard decisions (action/provider/decision/mode/time
  only — never IP, token, or payload), newest 20 in `gateway.status` for the
  Connection Control Center health panel.
- No IndexedDB schema change. No secrets. Ratecap/enforce still need
  Daniel's separate tap.
