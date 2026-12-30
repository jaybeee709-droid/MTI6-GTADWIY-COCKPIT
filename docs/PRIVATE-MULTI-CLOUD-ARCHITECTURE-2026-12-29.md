# Private Multi-Cloud Architecture — Dec 29, 2026

Owner directive (Daniel, Dec 29, 2026): MTI6-GTADWIY-COCKPIT hosted in
the cloud, available 24/7, private so outsiders cannot access or observe
the Cockpit, STAR, Tribes, Angels, or operations. **Keep Netlify.**
No Drive/email save until 97% usage (owner instruction Dec 29); repo only.

## Audit of what exists today (verified Dec 29, 2026)

- Netlify frontend: React PWA, Deploy Preview #1 serves `development`.
  Edge gate `netlify/edge-functions/mti6-edge-gate.js` on `/*`, fail-closed
  unarmed, Basic auth for humans, cron-secret header admitted for exactly
  `POST /api/mti6` `bots.tick`/`muse-cron`. Verified live Dec 29:
  unauthenticated preview returns "Authentication required."; authenticated
  tick returned 200, tickCount 1648. A login screen alone was not relied on;
  enforcement is server-side at the edge before assets are delivered.
- Netlify platform visibility is Public (owner accepted Dec 29) because
  platform Private blocks the machine tick before MTI6 code runs, and
  Netlify cannot split preview-public/production-private. Consequence,
  flagged honestly: old production (`main`, no edge gate) dashboard shell
  is openly reachable. Fix paths, owner decision required: gate production
  separately, or an owner-approved production update. PR #1 merge and
  production changes remain reserved gates, not authorized by this package.
- Oracle: Always Free target, signup held at card verification, no VM.
- Google: project exists, free VM held at billing/card, no VM, no payment.
- Azure: free-tier signup held at card form, no subscription/VM.
- AWS: parked by owner, no reminders. OneDrive: parked by owner.

## Target architecture

| Infrastructure | Responsibility | State |
|---|---|---|
| Netlify | Permanent frontend, edge gate, gateway functions | GATE_VERIFIED (preview) |
| Oracle Cloud | Backend, databases, 24/7 bot workers | BLOCKED_OWNER (card) |
| Google Cloud | AI intelligence, data, backup/alerting | BLOCKED_OWNER (card) |
| Microsoft Azure | AI services, speech, orchestration spare | BLOCKED_OWNER (card) |
| STAR | Primary assistant, coordinator | identity contract in code |
| Tribes (12) | Principals + dynamic workers | identity contract in code |
| Angels (4 approved) | Security monitoring, alerts | detection built Dec 29 |
| Daniel | Sole human owner/administrator | — |

Contract code: `src/private-multicloud.ts` (nodes, bot identities,
emergency-shutdown and audit rules, privacy rules). UI:
`src/worlds/PrivateMultiCloudPanel.tsx` in Bot Operations after Secure
Credentials. Test: `scripts/private-multicloud-test.mjs`.

## Mandatory security requirements → status

- Sole owner, no public registration, no anonymous access: gate enforced;
  production exposure flagged above until owner picks a fix path.
- No secrets in frontend JS: server-side env only; UI names/status only.
- Individual bot identities/permissions: contract defined; per-bot
  credential issuance is future server work, not claimed live.
- Angel monitoring/alerts: hack-detection built Dec 29; proposals never
  red, red only confirmed-and-active.
- Emergency shutdown: RECOMMENDATION_ONLY until a server-side halt is
  wired and dated-tested; never claim live before that.
- Audit logging: event contract defined; hash-chained ledger exists in
  parts, full coverage is future work.
- Encrypted connections / private networking: HTTPS everywhere today;
  private backend networking arrives with the Oracle worker tier.
- Providers keep infrastructure-level visibility; minimize exposure,
  never promise invisibility. 24/7 hosting ≠ 24/7 bot execution.

## Cost assessment

Current: $0 added. Netlify existing plan; Oracle/Google/Azure free tiers
targeted, each blocked on Daniel's card verification step; no paid
service, purchase, or subscription authorized by this package. Any paid
step returns for explicit owner approval with exact price first.

## Implementation plan (sequenced, owner-gated)

1. Owner picks production-exposure fix path (gate separately vs approved
   production update). Until then flag stays visible in the panel.
2. Daniel completes one card verification (Oracle first — biggest free
   tier, worker/DB home); Muse provisions, hardens, dated-probes.
3. Worker tier on Oracle: tick/worker services move off the preview
   dependency; private networking to Netlify gateway; per-bot credentials.
4. Google backup/alerting, Azure speech/orchestration as spares, same
   check-first/no-duplicate/no-paid rules.
5. Server-side emergency halt + full audit chain, dated-tested before
   either is called live.

## Verification checklist

- [x] Unauthenticated preview = Authentication required (Dec 29)
- [x] Authenticated tick 200, count 1648 (Dec 29)
- [x] Contract test green (see commit message)
- [ ] Production exposure closed (owner decision)
- [ ] Oracle VM dated probe (owner card step)
- [ ] Per-bot credentials issued server-side
- [ ] Emergency halt dated test
