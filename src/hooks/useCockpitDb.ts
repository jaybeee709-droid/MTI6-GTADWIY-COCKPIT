import { useEffect, useState } from 'react';

export type CockpitDbStatus = 'CONNECTED' | 'NO DATA' | 'DISCONNECTED' | 'BLOCKED';

export interface CockpitDbState {
  status: CockpitDbStatus;
  storeCount: number | null;
  error: string | null;
  version: number | null;
}

const DB_NAME = 'mti6_gtadwiy_cockpit';
const CURRENT_VERSION = 3;
// Reader tolerance for a future additive v4: opening without a version
// reads v3 or v4 without requesting an upgrade. v4 is designed but NOT
// approved/live; this probe must never create or migrate it.
const SUPPORTED_VERSIONS = new Set([3, 4]);

export function useCockpitDb(): CockpitDbState {
  const [state, setState] = useState<CockpitDbState>({
    status: 'DISCONNECTED',
    storeCount: null,
    error: null,
    version: null,
  });

  useEffect(() => {
    let cancelled = false;
    let dbInstance: IDBDatabase | null = null;
    let blockedTimer: number | null = null;

    const closeDb = () => {
      if (dbInstance) {
        try {
          dbInstance.close();
        } catch {
          // Ignore close errors during cleanup
        }
        dbInstance = null;
      }
    };

    const connectReadOnly = async () => {
      if (typeof window === 'undefined' || typeof indexedDB === 'undefined') {
        if (!cancelled) {
          setState({
            status: 'DISCONNECTED',
            storeCount: null,
            error: 'IndexedDB is unavailable in this environment.',
            version: null,
          });
        }
        return;
      }

      try {
        if (typeof indexedDB.databases === 'function') {
          const existingDbs = await indexedDB.databases();
          const targetDb = existingDbs.find((db) => db.name === DB_NAME);
          if (!targetDb) {
            if (!cancelled) {
              setState({
                status: 'NO DATA',
                storeCount: 0,
                error: null,
                version: null,
              });
            }
            return;
          }
        }

        const request = indexedDB.open(DB_NAME);

        request.onupgradeneeded = (event) => {
          // Read-only probe: never create or mutate schema (Store 878 / js/db.js / P3 ENTITY_CANDIDATE)
          const tx = request.transaction;
          if (tx) {
            tx.abort();
          }
          if (event.oldVersion === 0 && request.result) {
            request.result.close();
          }
          if (!cancelled) {
            setState({
              status: 'NO DATA',
              storeCount: 0,
              error: null,
              version: null,
            });
          }
        };

        request.onsuccess = () => {
          const db = request.result;
          if (cancelled) {
            db.close();
            return;
          }

          if (blockedTimer !== null) { window.clearTimeout(blockedTimer); blockedTimer = null; }
          dbInstance = db;
          db.onversionchange = () => {
            closeDb();
          };

          const count = db.objectStoreNames.length;
          if (count === 0) {
            setState({
              status: 'NO DATA',
              storeCount: 0,
              error: !SUPPORTED_VERSIONS.has(db.version)
                ? `Database version ${db.version} has no stores (supported v3/v4 reader).`
                : null,
              version: db.version,
            });
            return;
          }

          setState({
            status: 'CONNECTED',
            storeCount: count,
            error: SUPPORTED_VERSIONS.has(db.version)
              ? null
              : `Connected read-only to future v${db.version}; current writer remains v${CURRENT_VERSION}.`,
            version: db.version,
          });
        };

        request.onerror = () => {
          if (cancelled) return;
          const errMsg = request.error?.message || 'Failed to open IndexedDB.';
          if (request.error?.name === 'AbortError') {
            setState({
              status: 'NO DATA',
              storeCount: 0,
              error: null,
              version: null,
            });
          } else {
            setState({
              status: 'DISCONNECTED',
              storeCount: null,
              error: errMsg,
              version: null,
            });
          }
        };

        request.onblocked = () => {
          if (cancelled) return;
          setState({
            status: 'BLOCKED',
            storeCount: null,
            error: 'IndexedDB blocked by another MTI6 tab. Close other MTI6 tabs, then reload.',
            version: null,
          });
          if (blockedTimer === null) {
            blockedTimer = window.setTimeout(() => {
              if (!cancelled) {
                setState({
                  status: 'BLOCKED',
                  storeCount: null,
                  error: 'IndexedDB is still blocked after 10 seconds. Close other MTI6 tabs, then reload.',
                  version: null,
                });
              }
            }, 10000);
          }
        };
      } catch (err) {
        if (!cancelled) {
          setState({
            status: 'DISCONNECTED',
            storeCount: null,
            error: err instanceof Error ? err.message : 'Unknown IndexedDB error.',
            version: null,
          });
        }
      }
    };

    void connectReadOnly();

    return () => {
      cancelled = true;
      if (blockedTimer !== null) window.clearTimeout(blockedTimer);
      closeDb();
    };
  }, []);

  return state;
}
