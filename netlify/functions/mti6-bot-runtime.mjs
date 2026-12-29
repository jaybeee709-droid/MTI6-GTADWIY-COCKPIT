// MTI6 server bot runtime — Netlify Scheduled Function.
// Daniel, 2026-12-12: "Server bots now." Oracle/Google VPS are
// held on card verification, so the server runtime starts on
// the infrastructure that exists: Netlify Functions + Blobs.
//
// HONEST TRIGGER STATE: Netlify scheduled functions fire only
// on the published production deploy. Production is still the
// initial shell (main, untouched — PR #1 "do not merge yet"),
// so this schedule does NOT auto-fire from Deploy Preview #1.
// Preview ticks run through the governed gateway action
// bots.tick (Muse scheduled worker / manual app button),
// rate-limited in the core. When Daniel rules production or a
// VPS lands, this same tick becomes the always-on schedule
// with no code change.
//
// The tick itself is practice/research only (STAR supervising
// ALL 12 Tribe principals + workers): Jupiter quote observation,
// DexScreener pair research, CoinGecko market research.
// Execution is DISABLED by construction — no keys, no signing,
// no sending, no earnings claimed.
import { runServerBotTick, SCHEDULE_CRON } from "./mti6-bot-runtime-core.mjs";
import { botRuntimeStore } from "./mti6-bot-runtime-store.mjs";
import { handlePaperArena } from "./mti6-paper-arena.mjs";
import { getStore } from "@netlify/blobs";

export default async () => {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  const coingeckoKey =
    (typeof env.MTI6_COINGECKO_API_KEY === "string" && env.MTI6_COINGECKO_API_KEY) ||
    (typeof env.COINGECKO_API_KEY === "string" && env.COINGECKO_API_KEY) ||
    null;
  const result = await runServerBotTick({
    store: botRuntimeStore(),
    trigger: "netlify-schedule",
    deployContext: typeof env.CONTEXT === "string" ? env.CONTEXT : "UNKNOWN",
    deps: { coingeckoKey },
  });
  // PAPER competition tick (same schedule; fires only on published
  // production — preview ticks via paper.arenaTick gateway action).
  try {
    await handlePaperArena("paper.arenaTick", {}, {
      storeFactory: () => getStore({ name: "mti6-paper-arena", consistency: "strong" }),
      coingeckoKey,
    });
  } catch { /* paper tick fail-closed inside handler */ }
  console.log(JSON.stringify({
    source: "mti6-bot-runtime",
    ran: result.ran,
    tickIndex: result.run?.tickIndex ?? null,
    reason: result.reason ?? null,
    // Upstream calls counted against the botsTick budget label
    // (0 when the tick was LOCKED / TOO_SOON and burned nothing).
    budgetLabel: result.budgetLabel ?? null,
    upstreamCalls: result.upstreamCalls ?? null,
  }));
};

export const config = {
  schedule: SCHEDULE_CRON,
};
