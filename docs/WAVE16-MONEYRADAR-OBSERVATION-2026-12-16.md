# Wave16 MoneyRadar / Opportunities observation quarantine (2026-12-16, base a237276)

Relayed boards/rows bypass board-build quarantine, so they are
re-audited whole: `auditRelayedOpportunityEntries`
(`src/opportunity-scanner.ts`) quarantines nested return/APY/score/
earnings figures, stages past the PREPARED cap, out-of-vocab
board/freshness/support, non-integer counts, future observations,
and duplicate ids. `auditRelayedYieldRows`
(`src/lending-yield-honesty.ts`) quarantines nested derived
earnings, `canExecute !== false`, and shape/honesty violations.
Observation only; pipeline cap PREPARED; crypto earning rates stay
NOT_CONNECTED with no APY derived or clamped. No execution path.
