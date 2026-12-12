// MTI6 server bot runtime — Netlify Blobs store adapter.
// Site-wide store, STRONG consistency: tick records persist across deploys and are
// readable from Deploy Preview and production alike, which is
// what lets preview-driven ticks (bots.tick) feed the app while
// the Netlify schedule itself only fires on published
// production. Records are practice/research observations only —
// no secrets, no wallet data, nothing personal is stored here.
import { getStore } from "@netlify/blobs";

export function botRuntimeStore() {
  const store = getStore({ name: "mti6-bot-runtime", consistency: "strong" });
  return {
    async getJSON(key) {
      try {
        return await store.get(key, { type: "json" });
      } catch {
        return null;
      }
    },
    async setJSON(key, value) {
      await store.setJSON(key, value);
    },
  };
}
