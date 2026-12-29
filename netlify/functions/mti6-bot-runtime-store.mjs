// MTI6 server bot runtime — Netlify Blobs store adapter.
// Site-wide store, STRONG consistency: tick records persist across deploys and are
// readable from Deploy Preview and production alike, which is
// what lets preview-driven ticks (bots.tick) feed the app while
// the Netlify schedule itself only fires on published
// production. Records are practice/research observations only —
// no secrets, no wallet data, nothing personal is stored here.
//
// The conditional-write primitives (onlyIfNew / onlyIfMatch)
// exist for the tick lock in mti6-bot-runtime-core.mjs: claiming
// the lock must be atomic across function instances, which a
// plain read-then-write cannot guarantee. They return whether
// the write actually landed (Blobs { modified }).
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
    // { value, etag } or null when absent/unreadable. The etag is
    // the compare-and-swap token for taking over an expired lock.
    async getJSONWithEtag(key) {
      try {
        const entry = await store.getWithMetadata(key, { type: "json" });
        if (!entry) return null;
        return { value: entry.data ?? null, etag: entry.etag ?? null };
      } catch {
        return null;
      }
    },
    // Atomic claim: writes only if the key does not exist yet.
    async setJSONIfAbsent(key, value) {
      const res = await store.setJSON(key, value, { onlyIfNew: true });
      return Boolean(res && res.modified);
    },
    // Atomic compare-and-swap: writes only if the entry still
    // matches the etag the caller read.
    async setJSONIfMatch(key, value, etag) {
      const res = await store.setJSON(key, value, { onlyIfMatch: etag });
      return Boolean(res && res.modified);
    },
    async delete(key) {
      await store.delete(key);
    },
  };
}
