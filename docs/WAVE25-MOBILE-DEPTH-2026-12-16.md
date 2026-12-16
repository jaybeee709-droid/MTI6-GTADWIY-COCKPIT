# Wave 25 — Mobile Depth Tiers + Parity Guard (2026-12-16)

Base `a237276`. Mobile parity **25/25 maintained** — and now
guarded: `mobile/src/data/depthWave25.ts` derives per-section
depth tiers from the section registry and names
`PARITY_DRIFT` if the registry ever stops holding exactly 25
unique sections, so a silent add/remove cannot ride the 25/25
claim.

Tiers (derived, sums to 25):

- `STRUCTURE_ONLY` — shell `NOT_CONNECTED` / `UNAVAILABLE` /
  `DISABLED`: present, not live.
- `RECORDED_SHELL` — shell reads recorded registries
  (`UNVERIFIED`/`UNKNOWN` stay as labelled).
- `MEASURED_LIVE` — only with per-section measured evidence
  (named source + timestamp inside the freshness window).
  Zero by default; stale/future/unsourced evidence is a
  defect and the tier stays at shell honesty. A `LIVE` /
  `VERIFIED` shell state in the registry is itself a
  `SHELL_STATE_OVERCLAIM` defect: live depth is evidence,
  not a label.

Device proof (Galaxy A14 5G install, restart persistence,
rendered 360px) stays **UNMEASURED** and owner-gated; nothing
here claims it. Pure derivation, no fetch/store write.
Execution DISABLED, canExecute false, no provider key on
device. No new section; parity 25/25 unchanged.
