/* MTI6-GTADWIY-COCKPIT — IndexedDB data layer
 * No external dependencies. Pure browser-native IndexedDB.
 * All data stays on-device. No network calls are ever made by this file.
 */
(function (global) {
  "use strict";

  const DB_NAME = "mti6_gtadwiy_cockpit";
  // v2 adds the "archived" index on notes (Research Archive) and the "kind"
  // index on expenses (Resource Tracker asset/purchase tracking). Existing
  // installs upgrade in place — onupgradeneeded below adds the new indexes
  // to the stores that already exist rather than recreating them, so no
  // existing data is touched.
  // v3 adds ONLY the "cryptoWorld" store (Crypto World registry foundation,
  // Part 1). The upgrade loop below creates stores that do not exist yet
  // and never deletes or recreates an existing store, so all v2 data
  // survives the upgrade untouched.
  const DB_VERSION = 3;

  const STORES = {
    notes: "id",
    tasks: "id",
    expenses: "id",
    projects: "id",
    milestones: "id",
    activity: "id",
    settings: "key",
    widgets: "id",
    cryptoWorld: "id"
  };

  let dbPromise = null;
  let currentDb = null;
  let connectionState = { status: "IDLE", version: null, message: null, updatedAt: null };
  const connectionListeners = new Set();
  const BLOCKED_TIMEOUT_MS = 10000;
  // Encrypted backups include MTI6 localStorage records, but never live
  // session/authority state. Restoring an unlock flag or permission grant
  // from a file would manufacture authority, so those keys are excluded
  // on both export and import. Provider secrets must never be in
  // localStorage under MTI6 law; the name guard is defence in depth.
  const LOCAL_STORAGE_EXCLUDED = new Set([
    "mti6_owner_lock_unlocked",
    "mti6_permission_grants_v1",
    "mti6_permission_scopes_v1",
    "mti6_permission_temp_v1",
    "mti6_local_hands_scope_v1"
  ]);
  const LOCAL_STORAGE_SECRET_NAME = /(api[_-]?key|secret|password|passphrase|private[_-]?key|seed|token)/i;

  function setConnectionState(status, message, version) {
    connectionState = {
      status,
      version: typeof version === "number" ? version : (currentDb ? currentDb.version : connectionState.version),
      message: message || null,
      updatedAt: new Date().toISOString()
    };
    connectionListeners.forEach((listener) => {
      try { listener({ ...connectionState }); } catch (e) { /* listener only */ }
    });
    if (global.dispatchEvent && typeof CustomEvent !== "undefined") {
      try { global.dispatchEvent(new CustomEvent("mti6:cockpitdb-state", { detail: { ...connectionState } })); } catch (e) { /* non-DOM host */ }
    }
  }

  function isBackupLocalStorageKey(key) {
    return typeof key === "string" && key.startsWith("mti6_") &&
      !LOCAL_STORAGE_EXCLUDED.has(key) && !LOCAL_STORAGE_SECRET_NAME.test(key);
  }

  function snapshotLocalStorage() {
    const values = {};
    try {
      const storage = global.localStorage;
      if (!storage) return values;
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (!isBackupLocalStorageKey(key)) continue;
        const value = storage.getItem(key);
        if (typeof value === "string") values[key] = value;
      }
    } catch (e) { /* storage unavailable: IndexedDB export still proceeds */ }
    return values;
  }

  function restoreLocalStorage(values, merge) {
    if (!values || typeof values !== "object" || Array.isArray(values)) return 0;
    const storage = global.localStorage;
    if (!storage) throw new Error("Backup contains localStorage records, but localStorage is unavailable.");
    const entries = Object.entries(values).filter(([key, value]) =>
      isBackupLocalStorageKey(key) && typeof value === "string");
    // Validate quota-sensitive writes as far as possible before mutating:
    // stage every value, then apply. A storage failure restores prior
    // values for keys already touched.
    const prior = new Map(entries.map(([key]) => [key, storage.getItem(key)]));
    const removed = [];
    try {
      if (!merge) {
        const existing = [];
        for (let i = 0; i < storage.length; i++) {
          const key = storage.key(i);
          if (isBackupLocalStorageKey(key)) existing.push(key);
        }
        existing.forEach((key) => {
          if (!prior.has(key)) prior.set(key, storage.getItem(key));
          storage.removeItem(key);
          removed.push(key);
        });
      }
      entries.forEach(([key, value]) => storage.setItem(key, value));
    } catch (error) {
      prior.forEach((value, key) => {
        try {
          if (value === null) storage.removeItem(key);
          else storage.setItem(key, value);
        } catch (e) { /* best-effort rollback */ }
      });
      throw error;
    }
    return entries.length;
  }

  function openDB() {
    if (dbPromise) return dbPromise;
    setConnectionState("OPENING", null, DB_VERSION);
    let thisPromise;
    thisPromise = new Promise((resolve, reject) => {
      let settled = false;
      let blockedTimer = null;
      const req = indexedDB.open(DB_NAME, DB_VERSION);

      function ensureIndex(store, name, keyPath) {
        if (!store.indexNames.contains(name)) {
          store.createIndex(name, keyPath, { unique: false });
        }
      }
      function finish(error, db) {
        if (settled) {
          if (db) { try { db.close(); } catch (e) { /* late open after timeout */ } }
          return;
        }
        settled = true;
        if (blockedTimer) clearTimeout(blockedTimer);
        if (error) {
          if (dbPromise === thisPromise) dbPromise = null;
          setConnectionState("ERROR", error.message || String(error), DB_VERSION);
          reject(error);
        } else {
          resolve(db);
        }
      }

      req.onupgradeneeded = (event) => {
        const db = req.result;
        const tx = req.transaction;
        Object.keys(STORES).forEach((storeName) => {
          const store = db.objectStoreNames.contains(storeName)
            ? tx.objectStore(storeName)
            : db.createObjectStore(storeName, { keyPath: STORES[storeName] });
          if (storeName === "notes") {
            ensureIndex(store, "category", "category");
            ensureIndex(store, "pinned", "pinned");
            ensureIndex(store, "updatedAt", "updatedAt");
            ensureIndex(store, "archived", "archived");
          }
          if (storeName === "tasks") {
            ensureIndex(store, "status", "status");
            ensureIndex(store, "priority", "priority");
            ensureIndex(store, "dueDate", "dueDate");
          }
          if (storeName === "expenses") {
            ensureIndex(store, "category", "category");
            ensureIndex(store, "date", "date");
            ensureIndex(store, "monthKey", "monthKey");
            ensureIndex(store, "kind", "kind");
          }
          if (storeName === "projects") ensureIndex(store, "status", "status");
          if (storeName === "milestones") ensureIndex(store, "projectId", "projectId");
          if (storeName === "activity") ensureIndex(store, "timestamp", "timestamp");
        });
      };

      req.onsuccess = () => {
        const db = req.result;
        if (settled) { finish(null, db); return; }
        currentDb = db;
        db.onversionchange = () => {
          try { db.close(); } catch (e) { /* already closing */ }
          if (currentDb === db) currentDb = null;
          if (dbPromise === thisPromise) dbPromise = null;
          setConnectionState("CLOSED", "Database version changed in another tab; reopening on next use.", db.version);
        };
        db.onclose = () => {
          if (currentDb === db) currentDb = null;
          if (dbPromise === thisPromise) dbPromise = null;
          setConnectionState("CLOSED", "Database connection closed; reopening on next use.", db.version);
        };
        setConnectionState("CONNECTED", null, db.version);
        finish(null, db);
      };
      req.onerror = () => finish(req.error || new Error("IndexedDB open failed."));
      req.onblocked = () => {
        const message = "Database upgrade blocked by another MTI6 tab. Close other MTI6 tabs, then retry.";
        setConnectionState("BLOCKED", message, DB_VERSION);
        if (!blockedTimer) {
          blockedTimer = setTimeout(() => {
            const error = new Error(message);
            error.name = "BlockedError";
            finish(error);
          }, BLOCKED_TIMEOUT_MS);
        }
      };
    });
    dbPromise = thisPromise;
    // A rejected open must never poison the cache. Identity check avoids
    // clearing a newer connection opened after this attempt failed.
    thisPromise.catch(() => { if (dbPromise === thisPromise) dbPromise = null; });
    return dbPromise;
  }

  async function tx(storeName, mode, retry = true) {
    const db = await openDB();
    try {
      return db.transaction(storeName, mode).objectStore(storeName);
    } catch (error) {
      const closing = error && (error.name === "InvalidStateError" || /connection is closing/i.test(error.message || ""));
      if (!retry || !closing) throw error;
      if (currentDb === db) currentDb = null;
      dbPromise = null;
      try { db.close(); } catch (e) { /* already closing */ }
      setConnectionState("CLOSED", "Database connection closed; reopening.", db.version);
      return tx(storeName, mode, false);
    }
  }

  function transactionComplete(transaction) {
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve(true);
      transaction.onerror = () => reject(transaction.error || new Error("IndexedDB transaction failed."));
      transaction.onabort = () => reject(transaction.error || new Error("IndexedDB transaction aborted; no records were restored."));
    });
  }

  function uuid() {
    if (global.crypto && global.crypto.randomUUID) return global.crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function reqToPromise(req) {
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  const DB = {
    uuid,
    DB_VERSION,
    getConnectionState() { return { ...connectionState }; },
    onConnectionState(listener) {
      connectionListeners.add(listener);
      listener({ ...connectionState });
      return () => connectionListeners.delete(listener);
    },

    async put(storeName, record) {
      const store = await tx(storeName, "readwrite");
      await reqToPromise(store.put(record));
      return record;
    },

    async get(storeName, key) {
      const store = await tx(storeName, "readonly");
      return reqToPromise(store.get(key));
    },

    async getAll(storeName) {
      const store = await tx(storeName, "readonly");
      return reqToPromise(store.getAll());
    },

    async delete(storeName, key) {
      const store = await tx(storeName, "readwrite");
      await reqToPromise(store.delete(key));
      return true;
    },

    async clear(storeName) {
      const store = await tx(storeName, "readwrite");
      await reqToPromise(store.clear());
      return true;
    },

    async clearAll({ preserve = [] } = {}) {
      for (const name of Object.keys(STORES)) {
        if (preserve.includes(name)) continue;
        await this.clear(name);
      }
      return true;
    },

    async exportAll() {
      const data = {};
      for (const name of Object.keys(STORES)) {
        data[name] = await this.getAll(name);
      }
      data.__localStorage = snapshotLocalStorage();
      data.__meta = {
        app: "MTI6-GTADWIY-COCKPIT",
        version: DB_VERSION,
        exportedAt: new Date().toISOString(),
        localStorageKeys: Object.keys(data.__localStorage).length,
        localStorageExcluded: Array.from(LOCAL_STORAGE_EXCLUDED)
      };
      return data;
    },

    async importAll(data, { merge = false } = {}) {
      if (!data || typeof data !== "object") throw new Error("Invalid backup payload");
      // Backup-restore integrity wrapper (Batch B pre-import gate, U5):
      // restored cryptoWorld records must pass the same structural
      // guarantees as the loader gate BEFORE anything is written. The
      // candidate is validated against the complete candidate view —
      // existing store records (merge mode) or the candidate alone
      // (replace mode, since the store is cleared first) — so a restore
      // that reintroduces a parent and its child together passes, while
      // a restore with an orphan fails as a whole. On failure NOTHING is
      // written (no store is cleared, no record is restored): the whole
      // restore is rejected and the caller reports the failure, rather
      // than silently dropping only the bad record and restoring the
      // remainder with broken relationships. Unrelated stores are never
      // touched on a rejected restore. GENERAL cryptoWorld integrity
      // rules apply here — Batch B import-contract fields (importBatch,
      // ownerApprovalStatus, workspace/globeView, strategyKind) are NOT
      // required, so valid historical user data restores unchanged.
      // If the CryptoWorld validation layer is not loaded, there is
      // nothing to validate against and the legacy raw path runs (the
      // app cannot validate without its validator); in the shipped app
      // crypto-world.js always loads before any restore can run.
      if (Array.isArray(data.cryptoWorld) && data.cryptoWorld.length) {
        const CW = global.CryptoWorld;
        if (CW && typeof CW.validateCryptoWorldCandidate === "function") {
          let existingCrypto = [];
          try { existingCrypto = await this.getAll("cryptoWorld"); } catch (e) { existingCrypto = []; }
          const problems = CW.validateCryptoWorldCandidate(data.cryptoWorld, merge ? existingCrypto : []);
          if (problems.length) {
            const shown = problems.slice(0, 5).map((p) => p.id + ": " + p.reasons.join(" ")).join("; ");
            throw new Error("Backup restore blocked: invalid cryptoWorld content (" + problems.length + " record(s)) — " + shown);
          }
        }
      }
      const storeNames = Object.keys(STORES).filter((name) => Array.isArray(data[name]));
      // Prevalidate every key before opening the write transaction, so a
      // malformed record cannot leave a cleared/partial store behind.
      for (const name of storeNames) {
        const keyPath = STORES[name];
        data[name].forEach((record, index) => {
          if (!record || typeof record !== "object" || Array.isArray(record) ||
              !(keyPath in record) || record[keyPath] === null || record[keyPath] === undefined) {
            throw new Error("Backup restore blocked: " + name + "[" + index + "] is missing key '" + keyPath + "'. Nothing was written.");
          }
        });
      }
      if (storeNames.length) {
        const db = await openDB();
        let transaction;
        try {
          transaction = db.transaction(storeNames, "readwrite");
        } catch (error) {
          const closing = error && (error.name === "InvalidStateError" || /connection is closing/i.test(error.message || ""));
          if (!closing) throw error;
          if (currentDb === db) currentDb = null;
          dbPromise = null;
          const reopened = await openDB();
          transaction = reopened.transaction(storeNames, "readwrite");
        }
        const complete = transactionComplete(transaction);
        try {
          for (const name of storeNames) {
            const store = transaction.objectStore(name);
            if (!merge) store.clear();
            for (const record of data[name]) store.put(record);
          }
        } catch (error) {
          try { transaction.abort(); } catch (e) { /* already aborting */ }
          await complete.catch(() => {});
          throw error;
        }
        await complete;
      }
      // localStorage is outside the IndexedDB transaction. Restore it only
      // after the database transaction commits, with its own rollback of
      // touched keys on failure. Authority/session keys are never restored.
      if (data.__localStorage) restoreLocalStorage(data.__localStorage, merge);
      return true;
    },

    async logActivity(type, message, refId) {
      const record = {
        id: uuid(),
        type,
        message,
        refId: refId || null,
        timestamp: new Date().toISOString()
      };
      await this.put("activity", record);
      // keep activity log bounded to the most recent 200 entries
      const all = await this.getAll("activity");
      if (all.length > 200) {
        all.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        const toRemove = all.slice(0, all.length - 200);
        for (const r of toRemove) await this.delete("activity", r.id);
      }
      return record;
    }
  };

  global.CockpitDB = DB;
})(window);
