// MTI6 usage/credit meters + budget store + CCC health history
// (2026-12-18, Daniel "Do all"). Server-side only: never in the
// client bundle, no secrets, no network, no IndexedDB schema change.
//
// Honest limits: the default store is per-warm-instance memory, so
// counts are OBSERVED usage on this instance, never a global ledger
// and never a hard cap. Durable store (Netlify Blobs) is a later
// injection behind createBudgetStore(); until then durable:false is
// reported in gateway.status so the CCC panel cannot over-claim.
// Guard stays OBSERVE-only: meters measure, they deny nothing.

import { PROVIDER_BUDGETS } from "./mti6-proxy-guard.mjs";

export const METER_TRUTH = "OBSERVED_PER_INSTANCE";
const HISTORY_MAX = 50;

const dayKey = (now) => new Date(now).toISOString().slice(0, 10);

/** Budget store seam. Memory impl today; a durable impl must keep
 *  the same shape and flip durable:true only when truly persisted. */
export function createBudgetStore() {
  const history = [];
  return {
    durable: false,
    kind: "memory-per-instance",
    recordHealth(entry) {
      // action/provider/decision/time only — never IP, token, or payload.
      history.push({
        at: new Date(entry.now ?? Date.now()).toISOString(),
        action: String(entry.action || "unknown"),
        provider: entry.provider ?? null,
        decision: String(entry.decision || "UNKNOWN"),
        mode: String(entry.mode || "observe"),
        // Outcome (Slice A): recorded after dispatch by the
        // dispatcher; null/UNKNOWN until then, never invented.
        outcome: entry.outcome ? String(entry.outcome) : null,
        http: Number.isFinite(entry.http) ? entry.http : null,
        errorCode: entry.errorCode ? String(entry.errorCode) : null,
        latencyMs: Number.isFinite(entry.latencyMs) ? Math.max(0, Math.round(entry.latencyMs)) : null,
      });
      if (history.length > HISTORY_MAX) history.splice(0, history.length - HISTORY_MAX);
    },
    healthHistory(limit = 20) {
      const n = Math.max(0, Math.min(HISTORY_MAX, Math.floor(limit) || 0));
      if (n === 0) return []; // slice(-0) would return ALL rows
      return history.slice(-n).reverse();
    },
  };
}

/** Usage/credit meters from the guard store's own counters.
 *  usedToday is counted by the guard (observe commits); cap/reserve
 *  are the internal guard budgets, providerCap is the provider's
 *  published cap or null=UNMEASURED. Credits: 1 counted call = 1
 *  credit unless the provider budget says otherwise (none do yet),
 *  so creditsUsedToday mirrors calls and is labeled as such. */
export function usageMeters(guardStore, now = Date.now(), budgets = PROVIDER_BUDGETS) {
  const day = dayKey(now);
  const rows = Object.entries(budgets).map(([provider, b]) => {
    const used = guardStore && typeof guardStore.get === "function"
      ? guardStore.get(`prov:${provider}:${day}`) : 0;
    const circuitUntil = guardStore && typeof guardStore.circuitUntil === "function"
      ? guardStore.circuitUntil(provider) : 0;
    const attempted = guardStore && typeof guardStore.get === "function"
      ? guardStore.get(`attempted:${provider}:${day}`) : 0;
    const wouldDeny = guardStore && typeof guardStore.get === "function"
      ? guardStore.get(`woulddeny:${provider}:${day}`) : 0;
    return {
      provider,
      usedToday: used,
      attemptedToday: attempted,
      wouldDenyToday: wouldDeny,
      creditsUsedToday: used,
      creditUnit: "1 counted call = 1 credit (provider credit weights UNMEASURED)",
      internalCapPerDay: b.perDay,
      ownerReservePerDay: b.reservePerDay,
      providerCap: b.providerCap ?? null,
      pctOfInternalCap: b.perDay > 0 ? Math.round((used / b.perDay) * 1000) / 10 : null,
      circuitOpen: circuitUntil > now,
      circuitUntil: circuitUntil > now ? new Date(circuitUntil).toISOString() : null,
      circuitRetryAfterSec: circuitUntil > now ? Math.ceil((circuitUntil - now) / 1000) : null,
      circuitTruth: "OBSERVED_NOT_PROTECTIVE_UNTIL_RATECAP",
      truth: used > 0 ? METER_TRUTH : "NO_DATA",
    };
  });
  return {
    truth: METER_TRUTH,
    day,
    durable: false,
    note: "Per-warm-instance observed counts from the observe-mode guard. Not a global ledger, not a hard cap, denies nothing. Durable budget store not yet injected.",
    providers: rows,
  };
}

export function metersStatus(guardStore, budgetStore, now = Date.now()) {
  return {
    meters: usageMeters(guardStore, now),
    budgetStore: {
      kind: budgetStore ? budgetStore.kind : "none",
      durable: budgetStore ? budgetStore.durable === true : false,
      truth: budgetStore && budgetStore.durable ? "DURABLE" : "NOT_CONNECTED",
      note: "Durable budget store (Netlify Blobs) not injected yet; per-instance memory only.",
    },
    healthHistory: budgetStore ? budgetStore.healthHistory(20) : [],
  };
}
