/* Lane A research2928 markets: node-only mock-fetch tests.
 * No network, no deps. Run: node scripts/research2928-markets-test.mjs */
import { readFileSync } from "node:fs";
import { handleResearch2928MarketsLeg, RESEARCH2928_MARKETS_ACTIONS,
  research2928MarketsCanExecute }
  from "../netlify/functions/mti6-proxy-research2928-markets.mjs";

let pass = 0, failCount = 0;
const check = (name, cond) => {
  if (cond) { pass++; console.log(`ok - ${name}`); }
  else { failCount++; console.log(`FAIL - ${name}`); }
};
const jsonRes = (body, status = 200) => ({
  ok: status >= 200 && status < 300, status,
  json: async () => body, text: async () => JSON.stringify(body),
});
const textRes = (body, status = 200) => ({
  ok: status >= 200 && status < 300, status,
  json: async () => { throw new Error("not json"); }, text: async () => body,
});
const body = async (res) => res.json();
const mock = (res, capture = {}) => async (url, opts) => {
  capture.url = String(url); capture.opts = opts; capture.calls = (capture.calls || 0) + 1;
  return typeof res === "function" ? res(url) : res;
};

/* Actions list + unknown + execution */
check("actions list exact", JSON.stringify(RESEARCH2928_MARKETS_ACTIONS) ===
  JSON.stringify(["trifecta.sentiment", "bis.rates", "commodityorigins.index", "fxtrusts.headlines"]));
check("waypoint has no gateway action", !RESEARCH2928_MARKETS_ACTIONS.some((a) => /waypoint/i.test(a)));
check("unknown action returns null",
  await handleResearch2928MarketsLeg("waypoint.status", {}, mock(jsonRes({}))) === null);
check("canExecute false", research2928MarketsCanExecute() === false);

/* Trifecta success (shape from provider docs sample) */
{
  const cap = {};
  const f = mock(jsonRes({ gauge: "Trifecta Fear Gauge", basis: "daily close",
    value: 54.89, zone: "Neutral", asOf: "2026-12-24", prevValue: 48.31,
    prevDate: "2026-12-23", prevZone: "Neutral", change: 6.58,
    components: { momentum: 18.35, volatility: 98.51, safeHaven: 87.8, junk: 75.5, breadth: 12.2, strength: 37.0 },
    recent: [{ date: "2026-12-24", value: 54.89, zone: "Neutral" }],
    series: [["2020-01-02", 78.77]] }), cap);
  const b = await body(await handleResearch2928MarketsLeg("trifecta.sentiment", {}, f));
  check("trifecta fixed host", cap.url === "https://trifectasignals.com/fear-gauge.json" && cap.calls === 1);
  check("trifecta DELAYED + asOf + value", b.data.freshness === "DELAYED"
    && b.data.asOf === "2026-12-24" && b.data.value === 54.89 && b.data.zone === "Neutral");
  check("trifecta credit link + untested + disabled", /trifectasignals\.com/.test(b.data.creditLink)
    && b.data.connection === "CONFIGURED_UNTESTED" && b.data.execution === "DISABLED");
  check("trifecta series not carried", b.data.series === undefined);
  const badRes = await handleResearch2928MarketsLeg("trifecta.sentiment", { x: 1 }, f);
  check("trifecta invalid params 400", badRes.status === 400);
}

/* BIS WS_XRU CSV + WS_EER key building */
{
  const cap = {};
  const csv = "FREQ,REF_AREA,CURRENCY,COLLECTION,TITLE,TIME_PERIOD,OBS_VALUE\n"
    + 'D,JP,JPY,A,"Japan - Yen - Daily",2026-12-08,160.658307\n'
    + "D,JP,JPY,A,Japan - Yen - Daily,2026-12-09,\n";
  const b = await body(await handleResearch2928MarketsLeg("bis.rates",
    { dataset: "WS_XRU", refArea: "jp", currency: "jpy", limit: 3 },
    mock(textRes(csv), cap)));
  check("bis xru fixed host + key", cap.url.startsWith(
    "https://stats.bis.org/api/v1/data/WS_XRU/D.JP.JPY.A?") && cap.url.includes("format=csv"));
  check("bis REFERENCE_DELAYED + obs", b.data.freshness === "REFERENCE_DELAYED"
    && b.data.observations[0].value === 160.658307 && b.data.asOf === "2026-12-09");
  check("bis absent value null never 0", b.data.observations[1].value === null);
  check("bis units-per-USD note + cite", /per 1 US dollar/.test(b.data.note)
    && /Bank for International Settlements/.test(b.data.attribution));

  const cap2 = {};
  const csv2 = "FREQ,EER_TYPE,EER_BASKET,REF_AREA,TITLE,TIME_PERIOD,OBS_VALUE\n"
    + "M,N,B,US,United States - Nominal - Broad,2026-08,101.72\n";
  const b2 = await body(await handleResearch2928MarketsLeg("bis.rates",
    { dataset: "WS_EER" }, mock(textRes(csv2), cap2)));
  check("bis eer default key M.N.B.US", cap2.url.includes("/WS_EER/M.N.B.US?")
    && b2.data.observations[0].value === 101.72);
  const badRes = await handleResearch2928MarketsLeg("bis.rates",
    { dataset: "WS_XRU", eerType: "N" }, mock(textRes(csv)));
  check("bis cross-dataset params 400", badRes.status === 400);
  const bad2 = await handleResearch2928MarketsLeg("bis.rates",
    { dataset: "WS_CBPOL" }, mock(textRes(csv)));
  check("bis non-allowlisted dataset 400", bad2.status === 400);
}

/* Commodity Origins index filter */
{
  const cap = {};
  const idx = { site: "Commodity Origins", generated_at: "2026-12-06T13:36:47+00:00",
    commodities: [
      { slug: "coffee", name: "Coffee", category: "softs", tier: 1,
        top3: [{ iso3: "BRA", name: "Brazil", share: 30.43 }],
        production_year: 2024, production_unit: "t",
        price: { label: "Arabica", latest_value: 7.05, latest_date: "2026-11-01",
          unit: "$/kg", chg_1m: -4.73, chg_12m: -22.1, source_id: "pinksheet" },
        url: "/commodities/coffee/", json: "/data/commodities/coffee.json" },
      { slug: "copper", name: "Copper", category: "metals", tier: 1, top3: [],
        production_year: 2025, production_unit: "t", price: null,
        url: "/commodities/copper/", json: "/data/commodities/copper.json" },
    ] };
  const b = await body(await handleResearch2928MarketsLeg("commodityorigins.index",
    { slug: "coffee" }, mock(jsonRes(idx), cap)));
  check("commodity fixed host", cap.url === "https://commodityorigins.com/data/index.json");
  check("commodity MONTHLY + vintage + filter", b.data.freshness === "MONTHLY_REFERENCE"
    && b.data.generatedAt.startsWith("2026-12-06") && b.data.count === 1
    && b.data.rows[0].price.latestDate === "2026-11-01"
    && b.data.rows[0].price.sourceId === "pinksheet");
  check("commodity per-source licence null not invented + CC BY",
    b.data.rows[0].price.sourceLicence === null && /CC BY 4\.0/.test(b.data.licence));
  const b2 = await body(await handleResearch2928MarketsLeg("commodityorigins.index",
    { category: "metals" }, mock(jsonRes(idx))));
  check("commodity absent price nulls", b2.data.rows[0].price.latestValue === null);
  const badRes = await handleResearch2928MarketsLeg("commodityorigins.index",
    { slug: "../etc" }, mock(jsonRes(idx)));
  check("commodity invalid slug 400", badRes.status === 400);
}

/* FxTrusts headline/link only */
{
  const cap = {};
  const payload = { ok: true, updatedAt: "2026-12-24T15:12:42Z", cached: true,
    stale: false, totalMatched: 1,
    attribution: "Aggregated via FxTrusts.",
    articles: [{ id: "x", title: "Dollar ETF hits high", summary: "SECRET BODY",
      publishedAt: "2026-12-24T13:54:00Z", url: "https://example.com/a",
      imageUrl: "https://example.com/i.jpg", publisher: "Zacks",
      publisherUrl: "https://www.zacks.com/", tickers: ["USDU"],
      category: "forex", sentiment: "positive",
      insights: [{ ticker: "USDU", sentiment: "positive", reasoning: "SECRET" }] }] };
  const b = await body(await handleResearch2928MarketsLeg("fxtrusts.headlines",
    { category: "forex", limit: 5 }, mock(jsonRes(payload), cap)));
  check("fxtrusts fixed host + params", cap.url.startsWith(
    "https://fxtrusts.com/api/v1/market-news?") && cap.url.includes("category=forex"));
  check("fxtrusts headline row", b.data.freshness === "CACHED_HEADLINES"
    && b.data.rows[0].title === "Dollar ETF hits high"
    && b.data.rows[0].sentiment === "positive");
  const raw = JSON.stringify(b);
  check("fxtrusts summary/insights/image dropped",
    !raw.includes("SECRET") && !raw.includes("imageUrl") && !raw.includes("summary"));
  check("fxtrusts sentiment is not price note", /sentiment is not price/.test(b.data.note));
  const badRes = await handleResearch2928MarketsLeg("fxtrusts.headlines",
    { category: "sports" }, mock(jsonRes(payload)));
  check("fxtrusts invalid category 400", badRes.status === 400);
}

/* 429 / 402 hard stop, one call, no retry — every action */
for (const [action, payload] of [
  ["trifecta.sentiment", {}], ["bis.rates", {}],
  ["commodityorigins.index", {}], ["fxtrusts.headlines", {}],
]) {
  const cap = {};
  const res = await handleResearch2928MarketsLeg(action, payload,
    mock(jsonRes({}, 429), cap));
  const b = await body(res);
  check(`${action} 429 hard stop single call`, res.status === 429
    && b.error.code === "RATE_LIMITED" && cap.calls === 1);
}
{
  const cap = {};
  const res = await handleResearch2928MarketsLeg("fxtrusts.headlines", {},
    mock(jsonRes({}, 402), cap));
  check("402 quota hard stop single call", res.status === 402 && cap.calls === 1);
}

/* Honesty labels in registry file */
{
  const reg = readFileSync(new URL("../src/research2928-markets.ts", import.meta.url), "utf8");
  for (const label of ["CONFIGURED_UNTESTED", "DELAYED", "REFERENCE_DELAYED",
    "MONTHLY_REFERENCE", "CACHED_HEADLINES", "SCHEDULE", "CAN_EXECUTE = false",
    "catalog-only", "never LIVE", "credit link", "CC BY 4.0"])
    check(`registry carries ${label}`, reg.includes(label));
  check("registry waypoint has no action field",
    !/action:\s*'waypoint/.test(reg) && reg.includes("NO gateway action"));
}

console.log(`\n${pass} passed, ${failCount} failed`);
process.exit(failCount ? 1 : 0);
