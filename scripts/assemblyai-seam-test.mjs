// Run: node --test scripts/assemblyai-seam-test.mjs (fake fetch, no network, no real keys)
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  readAssemblyAiConfig, handleAssemblyAiTranscribe,
  __resetAssemblyAiCountersForTest, ASSEMBLYAI_MAX_JOBS_PER_DAY,
} from "../netlify/functions/mti6-proxy-assemblyai.mjs";

const cfg = () => readAssemblyAiConfig({ MTI6_ASSEMBLYAI_API_KEY: "test-key-not-real" });
const noSleep = async () => {};
const jsonRes = (status, body, headers = {}) => ({
  ok: status >= 200 && status < 300, status,
  headers: { get: (n) => headers[n.toLowerCase()] ?? null },
  json: async () => body,
});

test("absent env = NOT_CONFIGURED 503, zero upstream calls", async () => {
  __resetAssemblyAiCountersForTest();
  let calls = 0;
  const r = await handleAssemblyAiTranscribe(
    { audioUrl: "https://example.com/a.mp3" }, readAssemblyAiConfig({}),
    { fetchImpl: async () => { calls++; throw new Error("must not call"); } });
  assert.equal(r.status, 503);
  const j = await r.json();
  assert.equal(j.error.code, "NOT_CONFIGURED");
  assert.match(j.error.message, /NOT_CONNECTED/);
  assert.equal(calls, 0);
  assert.equal(readAssemblyAiConfig({ MTI6_ASSEMBLYAI_API_KEY: "  " }).configured, false);
});

test("add-ons, webhook, streaming/LLM params refused pre-call", async () => {
  __resetAssemblyAiCountersForTest();
  let calls = 0;
  const fetchImpl = async () => { calls++; throw new Error("must not call"); };
  for (const extra of [
    { webhook_url: "https://example.com/hook" }, { speaker_labels: true },
    { summarization: true }, { redact_pii: true }, { keyterms_prompt: ["x"] },
    { speech_models: ["universal-2"] }, { stream: true }, { model: "llm" },
  ]) {
    const r = await handleAssemblyAiTranscribe(
      { audioUrl: "https://example.com/a.mp3", ...extra }, cfg(), { fetchImpl });
    assert.equal(r.status, 400, JSON.stringify(extra));
    assert.equal((await r.json()).error.code, "INVALID_REQUEST");
  }
  assert.equal(calls, 0);
});

test("non-public / non-https audioUrl and bad language refused pre-call", async () => {
  __resetAssemblyAiCountersForTest();
  let calls = 0;
  const fetchImpl = async () => { calls++; throw new Error("must not call"); };
  for (const p of [
    { audioUrl: "http://example.com/a.mp3" },
    { audioUrl: "https://127.0.0.1/a.mp3" },
    { audioUrl: "https://192.168.1.5/a.mp3" },
    { audioUrl: "https://user:pass@example.com/a.mp3" },
    { audioUrl: "https://example.com:8443/a.mp3" },
    { audioUrl: "https://example.com/a.mp3", languageCode: "xx" },
    { transcriptId: "../etc" },
    { transcriptId: "abc", audioUrl: "https://example.com/a.mp3" },
  ]) {
    const r = await handleAssemblyAiTranscribe(p, cfg(), { fetchImpl });
    assert.equal(r.status, 400, JSON.stringify(p));
  }
  assert.equal(calls, 0);
});

test("submit + poll completes: raw authorization header, 120s truncation, no key echoed", async () => {
  __resetAssemblyAiCountersForTest();
  const seen = [];
  const fetchImpl = async (url, opts) => {
    seen.push({ url, opts });
    if (opts.method === "POST") return jsonRes(200, { id: "t1", status: "queued" });
    return jsonRes(200, { id: "t1", status: "completed", text: "hello world", audio_duration: 9, language_code: "en_us" });
  };
  const r = await handleAssemblyAiTranscribe(
    { audioUrl: "https://example.com/a.mp3", languageCode: "en_us" }, cfg(),
    { fetchImpl, sleep: noSleep });
  const j = await r.json();
  assert.equal(j.data.state, "COMPLETED");
  assert.equal(j.data.text, "hello world");
  assert.equal(j.data.durationSec, 9);
  assert.equal(seen[0].url, "https://api.assemblyai.com/v2/transcript");
  assert.equal(seen[0].opts.headers.authorization, "test-key-not-real"); // raw, no Bearer
  assert.ok(!seen[0].opts.headers.Authorization);
  const body = JSON.parse(seen[0].opts.body);
  assert.deepEqual(Object.keys(body).sort(), ["audio_end_at", "audio_url", "language_code"]);
  assert.equal(body.audio_end_at, 120000);
  assert.equal(seen[1].url, "https://api.assemblyai.com/v2/transcript/t1");
  assert.ok(!JSON.stringify(j).includes("test-key-not-real"));
});

test("still processing after bounded polls = PENDING + transcriptId; status re-call makes no new job", async () => {
  __resetAssemblyAiCountersForTest();
  let posts = 0;
  const fetchImpl = async (url, opts) => {
    if (opts.method === "POST") { posts++; return jsonRes(200, { id: "t2", status: "processing" }); }
    return jsonRes(200, { id: "t2", status: "processing" });
  };
  const r = await handleAssemblyAiTranscribe(
    { audioUrl: "https://example.com/a.mp3" }, cfg(), { fetchImpl, sleep: noSleep });
  const j = await r.json();
  assert.equal(j.data.state, "PENDING");
  assert.equal(j.data.transcriptId, "t2");
  const r2 = await handleAssemblyAiTranscribe({ transcriptId: "t2" }, cfg(), { fetchImpl, sleep: noSleep });
  assert.equal((await r2.json()).data.state, "PENDING");
  assert.equal(posts, 1);
});

test("401 = AUTH_REJECTED, 429/403 = QUOTA hard stop, upstream body never echoed", async () => {
  __resetAssemblyAiCountersForTest();
  const mk = (status, headers) => async () =>
    jsonRes(status, { error: "secret-account-detail" }, headers);
  let r = await handleAssemblyAiTranscribe({ audioUrl: "https://example.com/a.mp3" }, cfg(),
    { fetchImpl: mk(401), sleep: noSleep });
  assert.equal((await r.json()).error.code, "AUTH_REJECTED");
  r = await handleAssemblyAiTranscribe({ audioUrl: "https://example.com/a.mp3" }, cfg(),
    { fetchImpl: mk(429, { "retry-after": "30" }), sleep: noSleep });
  let j = await r.json();
  assert.equal(j.error.code, "QUOTA");
  assert.equal(j.error.retryAfterSec, 30);
  assert.ok(!JSON.stringify(j).includes("secret-account-detail"));
  r = await handleAssemblyAiTranscribe({ audioUrl: "https://example.com/a.mp3" }, cfg(),
    { fetchImpl: mk(403), sleep: noSleep });
  assert.equal((await r.json()).error.code, "QUOTA");
});

test("day cap refuses new jobs after limit, status fetch still allowed", async () => {
  __resetAssemblyAiCountersForTest();
  const fetchImpl = async (url, opts) => opts.method === "POST"
    ? jsonRes(200, { id: "t3", status: "completed", text: "ok", audio_duration: 5 })
    : jsonRes(200, { id: "t3", status: "completed", text: "ok", audio_duration: 5 });
  for (let i = 0; i < ASSEMBLYAI_MAX_JOBS_PER_DAY; i++) {
    const r = await handleAssemblyAiTranscribe(
      { audioUrl: "https://example.com/a.mp3" }, cfg(), { fetchImpl, sleep: noSleep });
    assert.equal((await r.json()).data.state, "COMPLETED");
  }
  const over = await handleAssemblyAiTranscribe(
    { audioUrl: "https://example.com/a.mp3" }, cfg(), { fetchImpl, sleep: noSleep });
  assert.equal(over.status, 429);
  assert.equal((await over.json()).error.code, "QUOTA");
  const status = await handleAssemblyAiTranscribe({ transcriptId: "t3" }, cfg(), { fetchImpl, sleep: noSleep });
  assert.equal((await status.json()).data.state, "COMPLETED");
});

test("retry 7a669b3: malformed 200 = 502 not PENDING; localhost./CGNAT refused; status cap", async () => {
  __resetAssemblyAiCountersForTest();
  for (const body of [{}, [], { id: "x1" }, { status: "processing" }, { id: "x1", status: "weird" }]) {
    const r = await handleAssemblyAiTranscribe(
      { audioUrl: "https://example.com/a.mp3" }, cfg(),
      { fetchImpl: async () => jsonRes(200, body), sleep: noSleep });
    assert.equal(r.status, 502, JSON.stringify(body));
    assert.equal((await r.json()).error.code, "UPSTREAM_ERROR");
  }
  __resetAssemblyAiCountersForTest();
  let calls = 0;
  for (const u of ["https://localhost./a.mp3", "https://foo.localhost/a.mp3",
                   "https://100.64.1.1/a.mp3", "https://198.18.0.1/a.mp3"]) {
    const r = await handleAssemblyAiTranscribe({ audioUrl: u }, cfg(),
      { fetchImpl: async () => { calls++; throw new Error("must not call"); } });
    assert.equal(r.status, 400, u);
  }
  assert.equal(calls, 0);
  // Status-fetch cap: 120/day/instance, then 429 with zero further calls.
  __resetAssemblyAiCountersForTest();
  let statusCalls = 0;
  const fetchImpl = async () => { statusCalls++;
    return jsonRes(200, { id: "abc123", status: "processing" }); };
  let last;
  for (let i = 0; i < 121; i++)
    last = await handleAssemblyAiTranscribe({ transcriptId: "abc123" }, cfg(), { fetchImpl, sleep: noSleep });
  assert.equal(last.status, 429);
  assert.equal((await last.json()).error.code, "QUOTA");
  assert.equal(statusCalls, 120);
});
