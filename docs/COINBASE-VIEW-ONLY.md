# Coinbase view-only seam (2026-12-18)

Env-name conflict resolved in code: canonical names are MTI6_-prefixed —
`MTI6_COINBASE_CDP_API_KEY_NAME`, `MTI6_COINBASE_CDP_API_PRIVATE_KEY`,
`MTI6_COINBASE_PORTFOLIO_UUID` (optional), `MTI6_COINBASE_VIEW_ONLY=1`
(hard gate). Unprefixed `COINBASE_CDP_*` / `COINBASE_VIEW_ONLY` are read
as backward fallback only; place canonical names in Netlify Deploy
Previews after Daniel's secure view-only scope check (create/change
nothing). Values server-side only, never chat/source/browser.

Action `coinbase.viewOnly`: GET-only allowlist, scope proof
(can_view=true, can_trade=false, can_transfer=false) before any account
data, trade/transfer/convert/withdraw paths banned, execution DISABLED,
watch-only. Truth NOT_CONNECTED until a view-only key is verified and a
GET succeeds; JWT minting not yet injected, so even with env slots set
the seam answers NOT_CONNECTED and calls nothing. Guard budget:
coinbase 50/day + 10 owner reserve (observe-only).

JWT minter (Lane7, staged, NOT wired): `createCoinbaseJwtMinter` in
`mti6-proxy-coinbase.mjs` — node:crypto only, ECDSA P-256/ES256
(Ed25519/P-384/garbage refused KEY_INVALID), header kid+nonce,
claims sub/iss=cdp/nbf/exp=+120s/uri=`GET api.coinbase.com<path>`,
ieee-p1363 signature, fresh JWT per GET, re-checks GET allowlist
itself, `\n`-escaped PEM accepted, never logs/caches/returns key
or JWT. Dispatch still passes no deps → NOT_CONNECTED, zero calls.
Handler fail-closes OWNER_GATE/NOT_CONNECTED before any mint/fetch
unless the dispatcher passes server-verified `deps.ownerVerified===true`
(payload claims ignored); guard tier is `owner`. Wire mint+fetch ONLY
with that owner-session check for `coinbase.viewOnly`
(gateway auth unenforced, guard observe-only per Daniel) AND after
Daniel's parked phone view-only scope check (Receive OFF is only
provable in the portal, not via key_permissions). No trade/transfer.
