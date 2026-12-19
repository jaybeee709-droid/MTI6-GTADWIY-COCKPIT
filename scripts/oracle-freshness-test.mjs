/* Lane 8/20 oracle freshness tests. Fixtures only, no network/secrets.
 * Run: node --test oracle-freshness.test.mjs  (from lane08-oracles/) */
import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluateChainlink, evaluatePyth, evaluateRedStone, evaluateApi3,
  evaluateOracle, crossCheck, serveCached, scalePrice,
  handleOracleFreshness } from "../netlify/functions/mti6-oracle-freshness.mjs";

const NOW = 1_800_000_000;
const cl = (over = {}) => evaluateChainlink({ purpose: "EXECUTION_CHECK", tier: "major",
  nowSec: NOW, roundId: "129127208515966899082", answer: "152379122057",
  startedAt: NOW - 10, updatedAt: NOW - 10, answeredInRound: "129127208515966899082",
  decimals: 8, expectedDecimals: 8, description: "ETH / USD",
  expectedDescription: "ETH / USD", heartbeatSec: 3600, quorum: 2, ...over });

/* ---- Chainlink: measured case + fail-closed matrix ---- */
test("CL fresh (age 10s <= 30s major) -> LIVE usable exact price", () => {
  const r = cl(); assert.equal(r.status, "LIVE"); assert.equal(r.usable, true);
  assert.equal(r.price, "1523.79122057"); assert.equal(r.ageSec, 10);
  assert.equal(r.executed, false); assert.equal(r.feedHealthy, true);
});
test("CL measured 598s -> STALE/AGE_EXCEEDS_MAX, healthy, price withheld (EXEC+PAPER)", () => {
  for (const purpose of ["EXECUTION_CHECK", "PAPER"]) {
    const r = cl({ purpose, updatedAt: NOW - 598, startedAt: NOW - 598 });
    assert.equal(r.status, "STALE"); assert.equal(r.reason, "AGE_EXCEEDS_MAX");
    assert.equal(r.feedHealthy, true); assert.equal(r.usable, false);
    assert.equal(r.price, null, purpose + " must withhold stale price");
    assert.equal(r.maxAgeAppliedSec, 30);
  }
});
test("CL 598s DISPLAY shows labeled price+age, still not usable-as-live", () => {
  const r = cl({ purpose: "DISPLAY", updatedAt: NOW - 598, startedAt: NOW - 598 });
  assert.equal(r.status, "LIVE"); // within heartbeat+grace display cap
  assert.equal(r.price, "1523.79122057"); assert.equal(r.ageSec, 598);
  assert.equal(r.maxAgeAppliedSec, 3900);
});
test("CL age > heartbeat+grace -> STALE/FEED_UNHEALTHY even DISPLAY", () => {
  const r = cl({ purpose: "DISPLAY", updatedAt: NOW - 3901, startedAt: NOW - 3901 });
  assert.equal(r.status, "STALE"); assert.equal(r.reason, "FEED_UNHEALTHY");
  assert.equal(r.feedHealthy, false); assert.equal(r.usable, false);
});
test("CL boundary: age == maxAge usable, age == maxAge+1 stale", () => {
  assert.equal(cl({ updatedAt: NOW - 30, startedAt: NOW - 30 }).usable, true);
  assert.equal(cl({ updatedAt: NOW - 31, startedAt: NOW - 31 }).status, "STALE");
});
test("CL caller loosening maxAge is clamped+echoed; tightening honored", () => {
  const loose = cl({ maxAgeSec: 3600, updatedAt: NOW - 598, startedAt: NOW - 598 });
  assert.equal(loose.maxAgeAppliedSec, 30); assert.equal(loose.status, "STALE");
  const tight = cl({ maxAgeSec: 5 });
  assert.equal(tight.maxAgeAppliedSec, 5); assert.equal(tight.status, "STALE");
});
test("CL invalid rounds fail closed with distinct reasons, price null", () => {
  const cases = [
    [{ answer: "0" }, "INVALID_ANSWER"], [{ answer: "-5" }, "INVALID_ANSWER"],
    [{ answer: "abc" }, "INVALID_ANSWER"], [{ updatedAt: 0, startedAt: 0 }, "INCOMPLETE_OR_FUTURE_ROUND"],
    [{ updatedAt: NOW + 31, startedAt: NOW }, "INCOMPLETE_OR_FUTURE_ROUND"],
    [{ startedAt: NOW - 5, updatedAt: NOW - 10 }, "INCOMPLETE_OR_FUTURE_ROUND"],
    [{ answeredInRound: "129127208515966899081" }, "INCOMPLETE_ROUND"],
    [{ decimals: 18 }, "FEED_IDENTITY_MISMATCH"],
    [{ description: "ETH / EUR" }, "FEED_IDENTITY_MISMATCH"],
    [{ minAnswer: "152379122057" }, "ANSWER_AT_BOUND"],
    [{ maxAnswer: "152379122057" }, "ANSWER_AT_BOUND"],
    [{ quorum: 1 }, "RPC_QUORUM_FAIL"],
    [{ upstreamStatus: 429 }, "UPSTREAM_429_RATE_LIMITED"],
    [{ purpose: "TRADE_NOW" }, "UNKNOWN_PURPOSE"],
  ];
  for (const [over, reason] of cases) {
    const r = cl(over);
    assert.equal(r.reason, reason, JSON.stringify(over));
    assert.equal(r.usable, false); assert.equal(r.price, null);
    assert.notEqual(r.status, "LIVE");
  }
});
test("CL sequencer: DOWN/GRACE blocked, UNVERIFIED blocks PAPER/EXEC not DISPLAY", () => {
  assert.equal(cl({ sequencer: "DOWN" }).reason, "SEQUENCER_DOWN");
  assert.equal(cl({ sequencer: "GRACE" }).status, "BLOCKED");
  assert.equal(cl({ sequencer: "UNVERIFIED" }).reason, "SEQUENCER_UNVERIFIED");
  assert.equal(cl({ sequencer: "UNVERIFIED", purpose: "DISPLAY" }).usable, true);
});

/* ---- Pyth: 401 truth + connected-fixture freshness/confidence ---- */
const py = (over = {}) => evaluatePyth({ purpose: "EXECUTION_CHECK", tier: "major",
  nowSec: NOW, connected: true, price: "152379122057", conf: "100000000",
  expo: -8, publishTime: NOW - 2, ...over });
test("Pyth 401 -> NOT_CONNECTED, never LIVE/STALE, price null (measured truth)", () => {
  const r = py({ upstreamStatus: 401 });
  assert.equal(r.status, "NOT_CONNECTED");
  assert.equal(r.reason, "UPSTREAM_401_NOT_CONNECTED");
  assert.equal(r.usable, false); assert.equal(r.price, null);
});
test("Pyth not connected (no flag) -> NOT_CONNECTED even with fresh fixture price", () => {
  const r = evaluatePyth({ purpose: "PAPER", nowSec: NOW, price: "100", conf: "1", expo: -2, publishTime: NOW });
  assert.equal(r.status, "NOT_CONNECTED"); assert.equal(r.price, null);
});
test("Pyth connected fresh + tight conf -> LIVE; stale -> STALE withheld", () => {
  const ok = py(); assert.equal(ok.status, "LIVE"); assert.equal(ok.price, "1523.79122057");
  assert.equal(ok.feedHealthy, null); // no heartbeat: unknown, not assumed
  const stale = py({ publishTime: NOW - 31 });
  assert.equal(stale.status, "STALE"); assert.equal(stale.price, null);
});
test("Pyth wide confidence (>100bps) -> NO_DATA even when fresh", () => {
  const r = py({ conf: "20000000000" }); // ~13% of price
  assert.equal(r.status, "NO_DATA"); assert.equal(r.reason, "CONFIDENCE_TOO_WIDE");
  assert.ok(r.confBps > 100); assert.equal(r.price, null);
});
test("Pyth bad expo/price/future fail closed", () => {
  assert.equal(py({ expo: 8 }).reason, "INVALID_EXPO");
  assert.equal(py({ price: "0" }).reason, "INVALID_ANSWER");
  assert.equal(py({ publishTime: NOW + 60 }).reason, "INCOMPLETE_OR_FUTURE_ROUND");
});

/* ---- RedStone / API3: unmeasured slots, logic ready ---- */
test("RedStone/API3 default NOT_CONNECTED (unmeasured), fixture cannot fake LIVE", () => {
  assert.equal(evaluateRedStone({ purpose: "PAPER", nowSec: NOW, value: "1523.79",
    timestampMs: NOW * 1000, uniqueSigners: 5 }).status, "NOT_CONNECTED");
  assert.equal(evaluateApi3({ purpose: "PAPER", nowSec: NOW,
    value: "1523791220570000000000", timestampSec: NOW }).status, "NOT_CONNECTED");
});
test("RedStone connected: fresh+signers LIVE, stale STALE, few signers NO_DATA", () => {
  const base = { purpose: "PAPER", tier: "major", nowSec: NOW, connected: true,
    value: "1523.79122057", timestampMs: (NOW - 5) * 1000, uniqueSigners: 5 };
  assert.equal(evaluateRedStone(base).status, "LIVE");
  const stale = evaluateRedStone({ ...base, timestampMs: (NOW - 598) * 1000 });
  assert.equal(stale.status, "STALE"); assert.equal(stale.price, null);
  assert.equal(evaluateRedStone({ ...base, uniqueSigners: 2 }).reason, "INSUFFICIENT_SIGNERS");
  assert.equal(evaluateRedStone({ ...base, value: "-1" }).reason, "INVALID_ANSWER");
});
test("API3 connected: 18dp scaling exact, stale withheld, zero invalid", () => {
  const base = { purpose: "EXECUTION_CHECK", tier: "major", nowSec: NOW,
    connected: true, value: "1523791220570000000000", timestampSec: NOW - 3 };
  const ok = evaluateApi3(base);
  assert.equal(ok.status, "LIVE"); assert.equal(ok.price, "1523.79122057");
  assert.equal(evaluateApi3({ ...base, timestampSec: NOW - 3600 }).status, "STALE");
  assert.equal(evaluateApi3({ ...base, value: "0" }).reason, "INVALID_ANSWER");
});

/* ---- Cross-check + cache + dispatch ---- */
test("crossCheck: agreement LIVE, divergence NO_DATA, unconnected 2nd != agreement", () => {
  const primary = cl();
  assert.equal(crossCheck(primary, py()).status, "LIVE");
  const far = py({ price: "170000000000" });
  const div = crossCheck(primary, far);
  assert.equal(div.status, "NO_DATA"); assert.equal(div.reason, "ORACLE_DIVERGENCE");
  const unconn = py({ upstreamStatus: 401 });
  assert.equal(crossCheck(primary, unconn).reason, "SECONDARY_NOT_USABLE_NOT_AGREEMENT");
  assert.equal(crossCheck(cl({ updatedAt: NOW - 598, startedAt: NOW - 598 }), py()).reason,
    "PRIMARY_NOT_USABLE");
});
test("serveCached: cached LIVE crossing maxAge downgrades STALE, price withheld", () => {
  const cached = { ...cl(), updatedAtSec: NOW - 10 };
  assert.equal(serveCached(cached, NOW).status, "LIVE");
  const later = serveCached(cached, NOW + 25); // age 35 > 30
  assert.equal(later.status, "STALE"); assert.equal(later.price, null);
  assert.equal(later.ageSec, 35); assert.equal(later.usable, false);
});
test("dispatch + scalePrice exactness (no float drift)", () => {
  assert.equal(evaluateOracle("nope", { purpose: "PAPER" }).reason, "UNKNOWN_PROVIDER");
  assert.equal(evaluateOracle("pyth", { purpose: "PAPER", upstreamStatus: 401 }).status, "NOT_CONNECTED");
  assert.equal(scalePrice("100000000", 8), "1");
  assert.equal(scalePrice("1", 8), "0.00000001");
  assert.equal(scalePrice("123", 0), "123");
  assert.equal(scalePrice("x", 8), null);
});
test("invariant sweep: usable => LIVE+price+age<=cap; non-DISPLAY unusable => price null", () => {
  const results = [cl(), cl({ updatedAt: NOW - 598, startedAt: NOW - 598 }), py(),
    py({ upstreamStatus: 401 }), py({ publishTime: NOW - 9999 }),
    evaluateRedStone({ purpose: "PAPER", nowSec: NOW }),
    evaluateApi3({ purpose: "EXECUTION_CHECK", nowSec: NOW, connected: true,
      value: "1000000000000000000", timestampSec: NOW - 9999 })];
  for (const r of results) {
    assert.equal(r.executed, false);
    if (r.usable) { assert.equal(r.status, "LIVE"); assert.notEqual(r.price, null);
      assert.ok(r.ageSec <= r.maxAgeAppliedSec); }
    if (!r.usable && r.purpose !== "DISPLAY") assert.equal(r.price, null);
  }
});

/* ---- Lane10 fd38262: fail-closed hardening (no throw, never LIVE) ---- */
test("L10 malformed BigInt fields fail closed, never throw (incl. gateway)", () => {
  for (const over of [{ answeredInRound: "abc" }, { roundId: "1.5" },
      { minAnswer: "abc" }, { maxAnswer: "" }, { answer: "0x10" },
      { answer: "" }, { startedAt: "soon" }]) {
    const r = cl(over);
    assert.equal(r.usable, false, JSON.stringify(over));
    assert.equal(r.price, null); assert.notEqual(r.status, "LIVE");
  }
  const g = handleOracleFreshness({ provider: "chainlink", purpose: "PAPER",
    tier: "major", nowSec: NOW, answer: "300000000000", updatedAt: NOW - 5,
    decimals: 8, minAnswer: "abc" });
  assert.equal(g.usable, false); assert.equal(g.evaluation.usable, false);
  assert.equal(scalePrice("", 8), null); assert.equal(scalePrice("0x10", 8), null);
});
test("L10 EXECUTION_CHECK requires quorum>=2 + complete snapshot", () => {
  assert.equal(cl({ quorum: undefined }).reason, "RPC_QUORUM_FAIL");
  assert.equal(cl({ quorum: "2" }).reason, "RPC_QUORUM_FAIL");
  for (const over of [{ roundId: undefined }, { answeredInRound: undefined },
      { startedAt: undefined }, { decimals: undefined, expectedDecimals: undefined }])
    assert.equal(cl(over).reason, "EXECUTION_SNAPSHOT_INCOMPLETE", JSON.stringify(over));
  assert.equal(cl({ sequencer: "down" }).reason, "SEQUENCER_UNVERIFIED");
  assert.equal(cl({ sequencer: "MAYBE" }).usable, false);
  assert.equal(cl({ sequencer: "UP" }).status, "LIVE");
  // Retry lane10: PAPER needs quorum too (was LIVE without it).
  assert.equal(cl({ purpose: "PAPER", quorum: undefined }).reason, "RPC_QUORUM_FAIL");
});
test("L10 unknown tier / invalid caps / invalid upstream fail closed", () => {
  assert.equal(cl({ tier: "longtailX" }).reason, "UNKNOWN_TIER");
  assert.equal(cl({ maxAgeSec: -5 }).reason, "INVALID_MAX_AGE");
  assert.equal(cl({ maxAgeSec: 1.5 }).reason, "INVALID_MAX_AGE");
  assert.equal(cl({ heartbeatSec: 0 }).reason, "INVALID_HEARTBEAT");
  assert.equal(py({ upstreamStatus: "401" }).reason, "UPSTREAM_STATUS_INVALID");
  assert.equal(py({ upstreamStatus: 401 }).status, "NOT_CONNECTED"); // parked
  assert.equal(py({ upstreamStatus: 403 }).status, "NOT_CONNECTED");
});
test("L10 Pyth missing/wide confidence: missing != zero, 100.9bps fails", () => {
  assert.equal(py({ conf: undefined }).reason, "CONFIDENCE_MISSING");
  assert.equal(py({ conf: "abc" }).reason, "INVALID_ANSWER");
  const wide = py({ price: "100000000", conf: "1009000" }); // 100.9 bps
  assert.equal(wide.reason, "CONFIDENCE_TOO_WIDE"); assert.equal(wide.confBps, 101);
  assert.equal(py({ price: "100000000", conf: "1000000" }).status, "LIVE"); // =100
});
test("L10 RedStone signer floor cannot loosen; API3 identity checked", () => {
  const rs = { purpose: "PAPER", tier: "major", nowSec: NOW, connected: true,
    value: "1523.79", timestampMs: (NOW - 5) * 1000 };
  assert.equal(evaluateRedStone({ ...rs, uniqueSigners: 0, minSigners: 0 }).reason,
    "INSUFFICIENT_SIGNERS");
  assert.equal(evaluateRedStone({ ...rs, uniqueSigners: 2, minSigners: 1 }).usable, false);
  assert.equal(evaluateRedStone({ ...rs, uniqueSigners: 5, minSigners: 0 }).status, "LIVE");
  assert.equal(evaluateRedStone({ ...rs, uniqueSigners: 5,
    value: "9".repeat(400) }).reason, "INVALID_ANSWER");
  const a3 = { purpose: "PAPER", tier: "major", nowSec: NOW, connected: true,
    value: "1523791220570000000000", timestampSec: NOW - 3 };
  assert.equal(evaluateApi3({ ...a3, decimals: 0, expectedDecimals: 18 }).reason,
    "FEED_IDENTITY_MISMATCH");
  assert.equal(evaluateApi3({ ...a3, value: "abc" }).reason, "INVALID_ANSWER");
});
test("L10 crossCheck: NaN cap, DISPLAY side, purpose mismatch, 100.9bps", () => {
  assert.equal(crossCheck(cl(), py({ price: "400000000000" }), NaN).reason,
    "INVALID_DIVERGENCE_CAP");
  const disp = cl({ purpose: "DISPLAY", updatedAt: NOW - 598, startedAt: NOW - 598 });
  assert.equal(disp.status, "LIVE"); // display cap only
  assert.equal(crossCheck(disp, py()).reason, "PURPOSE_MISMATCH");
  assert.equal(crossCheck(cl(), cl({ purpose: "PAPER" })).reason, "PURPOSE_MISMATCH");
  assert.equal(crossCheck({ usable: true, price: "100" }, py()).reason,
    "PRIMARY_NOT_USABLE");
  const a = { ...cl(), price: "10000" }, b = { ...py(), price: "10100.9" };
  assert.equal(crossCheck(a, b, 100).reason, "ORACLE_DIVERGENCE");
  assert.equal(crossCheck(cl(), py()).status, "LIVE");
});
test("L10 serveCached: cap-less/future/non-LIVE cached never serves LIVE", () => {
  const cached = { ...cl(), updatedAtSec: NOW - 10 };
  assert.equal(serveCached({ ...cached, maxAgeAppliedSec: undefined },
    NOW + 99999).status, "NO_DATA");
  assert.equal(serveCached({ ...cached, updatedAtSec: NOW + 99999 }, NOW).reason,
    "INCOMPLETE_OR_FUTURE_ROUND");
  const stale = serveCached({ ...cached, status: "STALE", usable: false,
    reason: "AGE_EXCEEDS_MAX" }, NOW);
  assert.equal(stale.status, "STALE"); assert.equal(stale.price, null);
  assert.equal(serveCached(cached, NOW).status, "LIVE");
  assert.equal(serveCached(null, NOW).reason, "CACHE_INVALID");
});
test("L10 dispatch prototype names + null inputs fail closed", () => {
  for (const p of ["__proto__", "constructor", "toString", null, 42]) {
    const r = evaluateOracle(p, { purpose: "PAPER" });
    assert.equal(r.reason, "UNKNOWN_PROVIDER", String(p));
    assert.equal(r.usable, false);
  }
  assert.equal(handleOracleFreshness({ provider: "__proto__",
    purpose: "PAPER" }).usable, false);
  assert.equal(evaluateChainlink(null).usable, false);
  assert.equal(evaluatePyth(null).status, "NOT_CONNECTED");
});
test("L10 gateway: Pyth/RedStone/API3 parked NOT_CONNECTED, usable always false", () => {
  const cases = [
    { provider: "pyth", purpose: "PAPER", tier: "major", nowSec: NOW,
      price: "300000000000", conf: "1", expo: -8, publishTime: NOW },
    { provider: "redstone", purpose: "PAPER", tier: "major", nowSec: NOW,
      value: "3000", timestampMs: NOW * 1000, uniqueSigners: 9 },
    { provider: "api3", purpose: "PAPER", tier: "major", nowSec: NOW,
      value: "3000000000000000000000", timestampSec: NOW },
  ];
  for (const c of cases) {
    const r = handleOracleFreshness(c);
    assert.equal(r.truth, "NOT_CONNECTED", c.provider);
    assert.equal(r.usable, false); assert.equal(r.evaluation.usable, false);
    assert.equal(r.evaluation.price, null); assert.equal(r.executed, false);
  }
});


/* ---- Retry lane10 (7a669b3) ---- */
test("R10 PAPER Chainlink: quorum + complete snapshot + positive round required", () => {
  assert.equal(cl({ purpose: "PAPER" }).status, "LIVE"); // quorum 2 in fixture
  assert.equal(cl({ purpose: "PAPER", quorum: 1 }).reason, "RPC_QUORUM_FAIL");
  assert.equal(cl({ purpose: "PAPER", decimals: undefined, expectedDecimals: undefined }).reason,
    "SNAPSHOT_INCOMPLETE"); // no silent 8dp guess
  assert.equal(cl({ purpose: "PAPER", roundId: "0", answeredInRound: "0" }).reason,
    "SNAPSHOT_INCOMPLETE");
  assert.equal(cl({ purpose: "PAPER", startedAt: 0 }).reason, "INCOMPLETE_OR_FUTURE_ROUND");
  // DISPLAY single-source still labeled display-only.
  assert.equal(cl({ purpose: "DISPLAY", quorum: undefined }).status, "LIVE");
});
test("R10 heartbeat capped 24h: DISPLAY cannot loosen to eons", () => {
  const r = cl({ purpose: "DISPLAY", heartbeatSec: 999999999,
    updatedAt: NOW - 10000000, startedAt: NOW - 10000000 });
  assert.equal(r.reason, "INVALID_HEARTBEAT"); assert.equal(r.usable, false);
  assert.equal(cl({ heartbeatSec: 86400 }).status, "LIVE");
  assert.equal(cl({ heartbeatSec: 86401 }).reason, "INVALID_HEARTBEAT");
});
test("R10 crossCheck: distinct known providers + tighten-only cap", () => {
  assert.equal(crossCheck(cl(), cl()).reason, "PROVIDERS_NOT_DISTINCT");
  assert.equal(crossCheck(cl(), { ...py(), provider: undefined }).reason,
    "PROVIDERS_NOT_DISTINCT");
  assert.equal(crossCheck(cl(), py({ price: "400000000000" }), 100000).reason,
    "INVALID_DIVERGENCE_CAP");
  assert.equal(crossCheck(cl(), py(), 100).status, "LIVE");
  assert.equal(crossCheck(cl(), py(), 0).status, "LIVE"); // identical price
});
test("R10 serveCached: spoofed cap/price/provider never serves usable", () => {
  const cached = { ...cl(), updatedAtSec: NOW - 10 };
  for (const over of [{ maxAgeAppliedSec: 999999 }, { price: "-5" },
      { price: { x: 1 } }, { price: "0" }, { provider: "nope" }]) {
    const r = serveCached({ ...cached, ...over }, NOW);
    assert.equal(r.usable, false, JSON.stringify(over));
    assert.notEqual(r.status, "LIVE"); assert.equal(r.price, null);
  }
  assert.equal(serveCached(cached, NOW).status, "LIVE");
});
test("R10 gateway: caller nowSec ignored, old snapshot cannot time-travel LIVE", () => {
  const old = Math.floor(Date.now() / 1000) - 100000;
  const r = handleOracleFreshness({ provider: "chainlink", purpose: "PAPER",
    tier: "major", nowSec: old + 10, roundId: "10", answer: "300000000000",
    startedAt: old, updatedAt: old, answeredInRound: "10", decimals: 8,
    heartbeatSec: 3600, quorum: 2 });
  assert.notEqual(r.evaluation.status, "LIVE");
  assert.equal(r.usable, false); assert.equal(r.evaluation.usable, false);
  assert.equal(r.evaluation.price, null);
});
