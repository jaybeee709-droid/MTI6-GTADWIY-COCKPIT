# Wave22 — Universal Search phase gates

Base a237276. Phases 2–4 remain owner-gated and NOT
implemented: Phase 2 Bot Web Research SHADOW_OWNER_GATED,
Phase 3 Browser/Computer Use GOVERNED_OWNER_GATED, Phase 4
Tor/Onion BLOCKED_NOT_BUILT. Phase 1 manual search + record
index only; web leg link-out, bot capability UNAVAILABLE.

`auditRelayedSearchCapability()` names any relayed claim of
bot research / browser use / onion / fetch-from-search /
executable phases beyond 1. `auditSearchResultDepth()` adds
duplicate-group, group-order, display-cap, band-order, and
blank-target checks. `searchPhaseGateEnvelope()` is the one
verbatim envelope. No fetch, execution DISABLED.
Test: `scripts/wave22-universal-search-gates-test.mjs`.
