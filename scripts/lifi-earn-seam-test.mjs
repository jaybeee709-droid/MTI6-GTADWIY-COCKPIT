// LI.FI Earn read-only seam tests — fake fetch only, NO live call, no wallet.
import { handleLifiEarnVaults } from "../netlify/functions/mti6-proxy-lifi-earn.mjs";
import { ACTION_TIERS, ACTION_PROVIDER } from "../netlify/functions/mti6-proxy-guard.mjs";
import { readFileSync } from "node:fs";

let pass = 0, failCount = 0;
const check = (name, cond) => { if (cond) { pass++; } else { failCount++; console.log("FAIL", name); } };
const jsonRes = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
const vault = (over = {}) => ({
  chainId: 8453, address: "0x" + "a".repeat(40), protocol: "morpho",
  symbol: "USDC", isTransactional: true,
  transactionRequest: { to: "0xdead", data: "0xbeef" }, steps: [{ x: 1 }],
  analytics: { apy: { total: 0.052, base: 0.04, reward: 0.012 }, apy7d: 0.05, tvl: { usd: 12_000_000 } },
  ...over,
});

// 1 validated success -> LIVE, key header only, exec fields dropped
{
  let seen = null;
  const fetchImpl = async (url, init) => { seen = { url, init }; return jsonRes(200, { data: [vault()] }); };
  const r = await handleLifiEarnVaults({ limit: 5 }, "TESTKEY-NOT-REAL", fetchImpl);
  const b = await r.json();
  check("200 LIVE validated", r.status === 200 && b.data.state === "LIVE" && b.data.validatedCount === 1);
  check("apy/tvl as reported", b.data.vaults[0].apyTotal === 0.052 && b.data.vaults[0].tvlUsd === 12_000_000);
  check("no wallet in upstream URL", !/address|wallet|recipient/i.test(seen.url) && seen.url.includes("sortBy=tvl") && seen.url.includes("limit=5"));
  check("key header only, not echoed", seen.init.headers["x-lifi-api-key"] === "TESTKEY-NOT-REAL" && !JSON.stringify(b).includes("TESTKEY"));
  check("execution fields dropped", !JSON.stringify(b).includes("transactionRequest") && !JSON.stringify(b).includes("isTransactional") && b.data.canExecuteTransaction === false && b.data.execution === "DISABLED");
  check("risk + earnings note", b.data.vaults[0].risk.includes("NOT_GUARANTEED") && /not a promise/.test(b.data.earningsNote));
}
// 2 banned wallet/execution params refused, zero upstream calls
for (const p of [{ wallet: "0x" + "b".repeat(40) }, { toAddress: "x" }, { deposit: true }, { fee: 0.01 }]) {
  let calls = 0;
  const r = await handleLifiEarnVaults(p, "K", async () => { calls++; return jsonRes(200, { data: [] }); });
  check("banned " + Object.keys(p)[0], r.status === 400 && calls === 0);
}
// 3 unknown param + bad limit refused
{
  const r1 = await handleLifiEarnVaults({ sortBy: "apy" }, "K", async () => jsonRes(200, {}));
  const r2 = await handleLifiEarnVaults({ limit: 500 }, "K", async () => jsonRes(200, {}));
  check("unknown/bad-limit 400", r1.status === 400 && r2.status === 400);
}
// 4 no key -> NOT_CONFIGURED, zero calls
{
  let calls = 0;
  const r = await handleLifiEarnVaults({ limit: 5 }, null, async () => { calls++; return jsonRes(200, {}); });
  const b = await r.json();
  check("no key NOT_CONFIGURED", r.status === 503 && b.error.code === "NOT_CONFIGURED" && calls === 0);
}
// 5 401 -> AUTH_REJECTED, 429 -> RATE_LIMITED, exactly one call each
for (const [status, code] of [[401, "AUTH_REJECTED"], [429, "RATE_LIMITED"], [502, "UPSTREAM_ERROR"]]) {
  let calls = 0;
  const r = await handleLifiEarnVaults({}, "K", async () => { calls++; return jsonRes(status, {}); });
  const b = await r.json();
  check("upstream " + status, b.error.code === code && calls === 1);
}
// 6 empty / unvalidated rows -> NO_DATA, never LIVE
{
  const r = await handleLifiEarnVaults({}, "K", async () => jsonRes(200, { data: [] }));
  const b = await r.json();
  const r2 = await handleLifiEarnVaults({}, "K", async () => jsonRes(200, { data: [vault({ analytics: { apy: {}, tvl: {} } })] }));
  const b2 = await r2.json();
  check("empty/unvalidated NO_DATA", b.data.state === "NO_DATA" && b2.data.state === "NO_DATA" && b2.data.vaults[0].apyTotal === null);
}
// 7 malformed shape -> UPSTREAM_ERROR
{
  const r = await handleLifiEarnVaults({}, "K", async () => jsonRes(200, { nope: 1 }));
  const b = await r.json();
  check("malformed not LIVE", r.status === 502 && b.error.code === "UPSTREAM_ERROR");
}
// 8 dispatcher + guard wiring present (text), client bundle untouched by design
{
  const proxy = readFileSync(new URL("../netlify/functions/mti6-proxy.mjs", import.meta.url), "utf8");
  check("dispatcher action+case", proxy.includes('"lifi.earnVaults"') && proxy.includes('case "lifi.earnVaults"'));
  check("guard tier/provider", ACTION_TIERS["lifi.earnVaults"] === "keyed" && ACTION_PROVIDER["lifi.earnVaults"] === "lifi");
}
console.log(`lifi-earn-seam: ${pass} pass, ${failCount} fail`);
process.exit(failCount ? 1 : 0);
