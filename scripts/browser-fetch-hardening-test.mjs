// Browser-fetch gateway hardening tests: owner session required
// regardless of global gate OFF; other actions unchanged.
import handler, { requireOwnerSessionForBrowserFetch } from "../netlify/functions/mti6-proxy.mjs";

let pass = 0, failCount = 0;
function check(name, cond) {
  if (cond) { pass += 1; console.log("PASS", name); }
  else { failCount += 1; console.log("FAIL", name); }
}
function req(action, payload, token) {
  return new Request("https://example.invalid/api/mti6", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) },
    body: JSON.stringify({ action, payload }),
  });
}
const payload = { url: "https://raw.githubusercontent.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/development/README.md", missionWorkId: "test-mission" };

// 1. Unauthenticated browser.fetch denied 401 before any fetch.
{
  const res = await handler(req("browser.fetch", payload));
  const body = await res.json();
  check("unauthenticated browser.fetch 401", res.status === 401 && body.ok === false);
}
// 2. Other actions unchanged with gate OFF.
{
  const res = await handler(req("gateway.status", {}));
  check("gateway.status unauthenticated unchanged", res.status === 200);
}
// 3. Authenticated harness: Control Plane stub says authenticated.
{
  const stub = async () => Response.json({ ok: true, data: { authenticated: true } });
  const r = await requireOwnerSessionForBrowserFetch(req("browser.fetch", payload, "tok"), { fetchImpl: stub, controlPlaneUrl: "https://cp.invalid" });
  check("authenticated session allowed", r.allowed === true);
}
// 4. Bad/revoked token: stub says not authenticated.
{
  const stub = async () => Response.json({ ok: true, data: { authenticated: false } });
  const r = await requireOwnerSessionForBrowserFetch(req("browser.fetch", payload, "bad"), { fetchImpl: stub, controlPlaneUrl: "https://cp.invalid" });
  check("invalid session denied", r.allowed === false && r.code === "AUTH_REQUIRED");
}
// 5. Control Plane unreachable fails closed.
{
  const stub = async () => { throw new Error("down"); };
  const r = await requireOwnerSessionForBrowserFetch(req("browser.fetch", payload, "tok"), { fetchImpl: stub, controlPlaneUrl: "https://cp.invalid" });
  check("unreachable Control Plane denied", r.allowed === false);
}
// 6. No Control Plane URL configured fails closed.
{
  const r = await requireOwnerSessionForBrowserFetch(req("browser.fetch", payload, "tok"), { controlPlaneUrl: null });
  check("unconfigured Control Plane denied", r.allowed === false);
}
console.log(`\n${pass} passed, ${failCount} failed`);
process.exit(failCount ? 1 : 0);
