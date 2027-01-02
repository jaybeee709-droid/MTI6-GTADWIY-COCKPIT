import { Suspense, lazy, useState } from 'react';
const CeejlRuntimePanel = lazy(() => import('./CeejlRuntimePanel'));

/* A-N surface (Jan1 2027): each lane module loads only on
 * first expand via dynamic import; C/E/J/L now have runtime
 * consumers (CeejlRuntimePanel -> an-ceejl-runtime-consumers,
 * real validator/parser/selector calls, NO_DATA until records
 * supplied), H empty records = NO_DATA. Counts: 7 wired +
 * 7 panel-chain + 0 inventory-only + 0 unwired = 14.
 * Execution DISABLED. */
const LOADERS: Record<string, () => Promise<Record<string, unknown>>> = {
  A: () => import('../../world-engine-modes'),
  B: () => import('../../world-camera-engine'),
  C: () => import('../../world-geo-entity'),
  D: () => import('../../dex-cex-operational-areas'),
  E: () => import('../../global-source-registry'),
  F: () => import('../../global-database-categories'),
  G: () => import('../../world-camera-network'),
  H: () => import('../../global-news-dexdb'),
  I: () => import('../../universal-connector-registry'),
  J: () => import('../../master-fallback-engine'),
  K: () => import('../../keyless-hookups-20261230'),
  L: () => import('../../method-fetchers'),
  M: () => import('../../global-databases'),
  N: () => import('../../miss-nothing-checklist'),
};
const STATUS: Record<string, string> = {
  A: 'WIRED', B: 'PANEL_CHAIN', C: 'PANEL_CHAIN', D: 'WIRED',
  E: 'PANEL_CHAIN', F: 'WIRED', G: 'PANEL_CHAIN', H: 'WIRED',
  I: 'PANEL_CHAIN', J: 'PANEL_CHAIN', K: 'WIRED',
  L: 'PANEL_CHAIN', M: 'WIRED', N: 'WIRED',
};
export default function AnSurfacePanel() {
  const [open, setOpen] = useState<string | null>(null);
  const [info, setInfo] = useState<Record<string, string>>({});
  const toggle = async (lane: string) => {
    if (open === lane) { setOpen(null); return; }
    setOpen(lane);
    if (!info[lane]) {
      try {
        const mod = await LOADERS[lane]();
        const keys = Object.keys(mod);
        const arrays = keys.filter((k) => Array.isArray(mod[k]))
          .map((k) => `${k}: ${(mod[k] as unknown[]).length}`);
        setInfo((s) => ({ ...s, [lane]: arrays.length ? arrays.slice(0, 8).join(' · ') : 'NO_DATA rows exported' }));
      } catch { setInfo((s) => ({ ...s, [lane]: 'NO_DATA — module failed to load' })); }
    }
  };
  return (
    <section aria-label="A-N world engine surfaces"
      style={{ border: '1px solid #8B5CFF', borderRadius: 12, padding: 12, margin: '12px 0' }}>
      <h3 style={{ margin: '0 0 8px', fontSize: 20 }}>🌐 World Engine A–N Surfaces</h3>
      <p style={{ fontSize: 13 }}>7 wired + 7 panel-chain + 0 inventory-only + 0 unwired = 14.
        C/E/J/L runtime consumers below (NO_DATA until records supplied).
        H records NO_DATA (seed empty).</p>
      {Object.keys(LOADERS).map((lane) => (
        <div key={lane} style={{ borderTop: '1px solid rgba(139,92,255,.3)' }}>
          <button type="button" aria-expanded={open === lane} onClick={() => void toggle(lane)}
            style={{ minHeight: 48, width: '100%', textAlign: 'left', background: 'transparent',
              border: 'none', color: 'inherit', fontWeight: 800, fontSize: 16 }}>
            Lane {lane} — {STATUS[lane]}
          </button>
          {open === lane && <p style={{ fontFamily: 'monospace', fontSize: 12 }}>{info[lane] ?? 'loading…'}</p>}
        </div>
      ))}
      <Suspense fallback={null}><CeejlRuntimePanel /></Suspense>
    </section>
  );
}
