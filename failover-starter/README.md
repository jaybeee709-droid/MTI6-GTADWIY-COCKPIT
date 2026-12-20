# MTI6 Failover Starter (in-repo, not deployed)

Built in this repo — no external download. Read-only status failover only.

- `gateway-worker.mjs` — Cloudflare Worker: primary → secondary → tertiary `/health`, returns ROUTED tier or honest `BACKEND_UNAVAILABLE` (503). Auth placeholder: owner sets `GATEWAY_TOKEN` secret + `PRIMARY_URL`/`SECONDARY_URL`/`TERTIARY_URL` in the provider. **Never commit secrets or backend credentials.**
- `sample-backend.mjs` — local `/health` + `/status` sample (`node failover-starter/sample-backend.mjs`).

Sequence: Cloudflare gateway → persistent mission DB → Railway/Render connections → worker recovery → STAR panel. Test each connection before calling it operational. Free services sleep / have allowances — no 24/7 claim. `CAN_EXECUTE=false`; no wallet/financial routing.
