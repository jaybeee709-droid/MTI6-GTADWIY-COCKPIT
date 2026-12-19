// Lane6 NVIDIA seam tests — fake fetch only, zero network, NOT_CONNECTED.
// No key/phone/card/paid path. Prototype only; Groq stays STAR primary.
import assert from "node:assert";
import { handleNvidiaChat, readMapboxNvidiaEnv, NVIDIA_MODELS } from "../netlify/functions/mti6-proxy-mapbox-nvidia.mjs";
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
const msg = [{ role: "user", content: "hi" }];
let calls = 0, lastInit = null, lastUrl = null;
const fakeOk = async (url, init) => { calls++; lastUrl = url; lastInit = init; return { ok: true, status: 200, headers: { get: () => null }, json: async () => ({ choices: [{ message: { content: "OK" }, finish_reason: "stop" }], model: NVIDIA_MODELS[0], usage: { prompt_tokens: 3, completion_tokens: 1, total_tokens: 4 } }) }; };
const body = async (r) => r.json();

// Absent / env truth: NOT_CONFIGURED, zero upstream
for (const k of [null, undefined, ""]) { calls = 0; const r = await handleNvidiaChat({ messages: msg }, k, fakeOk); ok(r.status === 503 && (await body(r)).error.code === "NOT_CONFIGURED" && calls === 0, "absent key"); }
ok(readMapboxNvidiaEnv({}).nvidia === null, "env absent null");
ok(readMapboxNvidiaEnv({ MTI6_NVIDIA_API_KEY: "   " }).nvidia === null, "env whitespace null");
ok(readMapboxNvidiaEnv({ MTI6_NVIDIA_API_KEY: 42 }).nvidia === null, "env non-string null");
ok(typeof readMapboxNvidiaEnv({ MTI6_NVIDIA_API_KEY: " test-key " }).nvidia === "string", "env present string");

// Validation before key/upstream (invalid + no key still 400, zero calls)
const bad = [
  [{ messages: msg, model: null }, "MODEL_REFUSED"],
  [{ messages: msg, model: "deepseek/x" }, "MODEL_REFUSED"],
  [{ messages: msg, model: "meta/other" }, "MODEL_REFUSED"],
  [{ messages: msg, maxTokens: null }, "INVALID_REQUEST"],
  [{ messages: msg, maxTokens: 0 }, "INVALID_REQUEST"],
  [{ messages: msg, maxTokens: 257 }, "INVALID_REQUEST"],
  [{ messages: msg, maxTokens: 1.5 }, "INVALID_REQUEST"],
  [{ messages: [] }, "INVALID_REQUEST"],
  [{ messages: Array(21).fill(msg[0]) }, "INVALID_REQUEST"],
  [{ messages: [{ role: "tool", content: "x" }] }, "INVALID_REQUEST"],
  [{ messages: [{ role: "user", content: "   " }] }, "INVALID_REQUEST"],
  [{ messages: [{ role: "user", content: "x".repeat(8001) }] }, "INVALID_REQUEST"],
  [{ messages: Array(4).fill({ role: "user", content: "x".repeat(7000) }) }, "INVALID_REQUEST"], // total >24000
  [{ messages: [{ role: "user", content: "x", extra: 1 }] }, "INVALID_REQUEST"],
  [{ messages: msg, stream: true }, "INVALID_REQUEST"],
  [null, "INVALID_REQUEST"], [[], "INVALID_REQUEST"],
];
for (const [p, code] of bad) { calls = 0; const r = await handleNvidiaChat(p, "k", fakeOk); ok(r.status === 400 && (await body(r)).error.code === code && calls === 0, "bad " + code + " " + JSON.stringify(p)?.slice(0, 60)); }

// Happy fake: fixed upstream, stream false, temp 0, bounded, prototype label, usage
calls = 0;
let r = await handleNvidiaChat({ messages: msg, maxTokens: 16 }, "secret-test-key", fakeOk);
let j = await body(r);
ok(r.status === 200 && j.ok && j.data.state === "REPLY" && j.data.reply === "OK", "fake reply");
ok(j.data.label === "PROTOTYPE_NOT_LIVE_VERIFIED" && j.data.finishReason === "stop", "prototype label");
ok(j.data.usage.totalTokens === 4 && j.data.usage.promptTokens === 3, "usage passthrough");
ok(lastUrl === "https://integrate.api.nvidia.com/v1/chat/completions", "fixed upstream");
const sent = JSON.parse(lastInit.body);
ok(sent.stream === false && sent.temperature === 0 && sent.max_tokens === 16 && sent.model === NVIDIA_MODELS[0], "sent bounds");
ok(!JSON.stringify(j).includes("secret-test-key"), "key never echoed");

// Upstream errors sanitized, raw body/key never echoed
for (const [status, code, out] of [[401, "AUTH_REJECTED", 401], [403, "AUTH_REJECTED", 403], [402, "QUOTA", 402], [404, "NOT_FOUND", 404], [429, "QUOTA", 429], [500, "UPSTREAM_ERROR", 502]]) {
  const f = async () => ({ ok: false, status, headers: { get: (h) => h === "retry-after" ? "30" : null }, json: async () => ({ detail: "raw-upstream-secret" }) });
  const rr = await handleNvidiaChat({ messages: msg }, "secret-test-key", f); const jj = await body(rr);
  ok(rr.status === out && jj.error.code === code && !JSON.stringify(jj).includes("raw-upstream") && !JSON.stringify(jj).includes("secret-test-key"), "upstream " + status);
  if (status === 429) ok(jj.error.retryAfterSec === 30, "429 retryAfter");
}
// Network throw / non-JSON / empty choices
ok((await handleNvidiaChat({ messages: msg }, "k", async () => { throw new Error("boom secret"); })).status === 502, "network throw 502");
ok((await handleNvidiaChat({ messages: msg }, "k", async () => ({ ok: true, status: 200, json: async () => { throw new Error("x"); } }))).status === 502, "non-json 502");
r = await handleNvidiaChat({ messages: msg }, "k", async () => ({ ok: true, status: 200, json: async () => ({ choices: [] }) }));
j = await body(r); ok(j.ok && j.data.state === "NO_DATA" && j.data.reply === null && j.data.label.includes("PROTOTYPE"), "empty choices NO_DATA not live");
// Oversized reply capped
r = await handleNvidiaChat({ messages: msg }, "k", async () => ({ ok: true, status: 200, json: async () => ({ choices: [{ message: { content: "y".repeat(20000) } }] }) }));
j = await body(r); ok(j.data.reply.length === 8000, "reply capped 8000");

console.log(`nvidia-seam ${n}/${n} passed`);
