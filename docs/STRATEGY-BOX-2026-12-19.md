# Strategy Box — 2026-12-19

Owner: "make sure my strategy box is full so we can get thru anything."

- 🧰 Strategy Box button in pinned strip (56px one-tap), lazy panel `src/StrategyBox.tsx`, data `src/strategy-box.ts`.
- 28 playbooks, 7 categories × 4: earning, DEX, risk, cloud, recovery, research, comms.
- Every playbook: when, steps, cap, stop, diversification, bot assignment (STAR/Tribes/Angels), intelligence components (evidence/risk/readiness/cost — never one score).
- Registry derived live: 60 canonical strategies + 3 examples from `session-policy.ts` (caps $2/trade $5/day $10 total, shields, L0–L3 approvals).
- PAPER / PREPARE_ONLY, `CAN_EXECUTE=false`; bots prepare, owner approves/signs. No credentials, login, scraping, or money movement.
- Screens stay 25 (shell surface). Test: `node scripts/strategy-box-test.mjs` 10/10.
