# DEX58 Structured-Two Depth — 2026-12-15 (Overnight Lane 15)

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Base e557854. **56/58 live + 2 structured stands.** No count flip:
neither seat has the recorded evidence or owner ruling a flip needs.

## What was added

Flip-criteria dossiers (`packages/knowledge-data/src/structured-two-depth.ts`,
web shim + package export, mobile parity in CryptoWorldScreen, web mount in
WorkspaceStructuredPanel under the pipeline bridge). Per seat, criteria are
derived from bridge/probe records and recorded inputs only, each
MET / NOT_MET / OWNER_RULING_OWED / UNKNOWN with evidence and what satisfies
it. `flipEligible` is false for both seats and stays false even with verified
inputs injected, because the owner flip ruling criterion is unmet — code
cannot flip a seat by itself. UNKNOWN is never zero; no score anywhere.

## Encyclopedia seat

- Recorded base MET: canonical-60 + 2,784 drill records, all UNVERIFIED.
- Probe MET: DefiLlama protocols index probed 2026-12-14, registry-recorded.
- Verified records: recorded zero on web panel (NOT_MET); UNKNOWN when no
  input is injected.
- OWNER_RULING_OWED: per-record-class promotion ruling (exact-match found
  0/2,784; 25/28 families category-mapped) and the flip ruling itself.

## Globe seat

- Recorded base MET: registry counts; verified locations NONE_RECORDED.
- Probe MET: BTC Map reachable keyless (community-mapped, owner-unverified);
  Overpass closed door (egress banned, no mirror-hunting).
- Verified locations NOT_MET (recorded zero); community `verified_at` is
  provenance, never owner verification — `recordedPlaceFocus()` refuses
  non-OWNER_VERIFIED records in code.
- OWNER_RULING_OWED: verified-location threshold / D6 sphere-only lift and
  the flip ruling. No numeric threshold exists in code or docs; the bar is
  per-record provenance. Open question for owner: does one owner-verified
  record (or one ruled record class) flip the seat, or is a coverage
  threshold required before 57/58 may be claimed?

## Honest seams

No genuine keyless live seam exists for either seat under current
governance. BTC Map observes community places, not verified locations;
DefiLlama listing is existence evidence, not record verification. Mounting
either as live coverage would be relabelling. The dossiers make the exact
distance to a legitimate flip visible instead.
