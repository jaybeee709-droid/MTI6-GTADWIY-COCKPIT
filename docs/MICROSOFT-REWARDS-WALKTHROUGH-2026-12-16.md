# Microsoft Rewards walkthrough #14 (Wave35, 2026-12-16)

Base `5373c23`. **Parallel-wave assumption:** the earning
catalogue preparation queue after Fetch #10 orders
InboxDollars (queue 1 = #11), Pawns.app (queue 2 = #12),
FireFaucet (queue 3), Microsoft Rewards (queue 4). Wave28
runs in parallel and is assumed to take the next earning
item (#13 FireFaucet), so Wave35 takes the subsequent queue
item, **#14 Microsoft Rewards** — disjoint subjectId
`microsoft-rewards`, re-check/renumber at integration if
Wave28 picked differently. Queue order is preparation
evidence, never an earnings ranking; profitability UNKNOWN.

Observation-only `NOT_CONNECTED`, execution DISABLED. MTI6
never enrolls, searches, automates searching (recorded as
prohibited), deposits, gambles, spends, or redeems. Recorded
row only: BROWSER_REWARDS, DISCOVERED, Edge/Bing/Xbox,
"Microsoft account + enrollment", risk flags "Region-locked
catalogs; points expire; automated searching prohibited".
Points are not cash; gift-card route only selectable,
sweepstakes redemption recorded-only. Point values/costs/
expiry NOT RECORDED. Recorded payouts NO_DATA, UNKNOWN
never $0. Web + mobile panels share the registry in
`packages/knowledge-data/src/microsoft-rewards-walkthrough.ts`.
