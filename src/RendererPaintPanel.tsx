import { Suspense, lazy, useMemo, useState } from 'react';
import { buildRendererPaintPlan, RENDERER_MODES, type RendererMode } from './renderer-paint-20270101';
import type { Footprint } from './interiors-realism-pipeline';
import type { PlaceType } from './drone-floorplans';
const MapMarkerPaintPanel = lazy(() => import('./MapMarkerPaintPanel'));

/* Panel paint (Jan1 2027): transport/swim/interiors sections
 * labelled by mode; no fetch, no fabricated records — absent
 * thunk = LAZY_NOT_LOADED, empty = NO_DATA. Angel QA card is
 * RQ5-gated, loader never called. Map-marker paint + interiors
 * thunk: lazy MapMarkerPaintPanel below (Lane B); globe-engine
 * marker paint still owed. */
export default function RendererPaintPanel({ initialMode = 'LiveEarth', centerLat, centerLon, interiorType, interiorFootprint = null }: {
  initialMode?: RendererMode; centerLat?: number; centerLon?: number;
  interiorType?: PlaceType; interiorFootprint?: Footprint | null;
}) {
  const [mode, setMode] = useState<RendererMode>(initialMode);
  const plan = useMemo(() => buildRendererPaintPlan({ mode }), [mode]);
  const sections = [plan.transport, plan.swim, plan.interiors, plan.angelQa];
  return (
    <section aria-label="Renderer paint" data-renderer="paint-panel"
      style={{ border: '1px solid #00B7FF', borderRadius: 12, padding: 12, margin: '12px 0', background: '#071018' }}>
      <h3 style={{ margin: '0 0 8px', fontSize: 20 }}>🎨 Renderer Paint — {plan.modeLabel}</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {RENDERER_MODES.map((m) => (
          <button key={m.mode} type="button" aria-pressed={mode === m.mode}
            onClick={() => setMode(m.mode)}
            style={{ minHeight: 48, padding: '0 16px', borderRadius: 10, fontWeight: 800,
              border: '1px solid #00B7FF', color: '#fff',
              background: mode === m.mode ? 'rgba(0,183,255,.35)' : 'rgba(0,183,255,.08)' }}>
            {m.label}
          </button>
        ))}
      </div>
      <p style={{ fontFamily: 'monospace', fontSize: 12, color: '#9fd8ff' }}>{plan.label}</p>
      {sections.map((s) => (
        <div key={s.id} data-renderer={`paint-${s.id}`}
          style={{ borderTop: '1px solid rgba(0,183,255,.3)', padding: '8px 0' }}>
          <strong>{s.id}</strong> — {s.state}
          <div style={{ fontSize: 14 }}>{s.label}{s.reason ? ` · ${s.reason}` : ''}</div>
        </div>
      ))}
      <Suspense fallback={null}><MapMarkerPaintPanel mode={mode} centerLat={centerLat} centerLon={centerLon} interiorType={interiorType} interiorFootprint={interiorFootprint} /></Suspense>
      <p style={{ fontSize: 13, color: '#FFB020' }}>
        Map markers + interiors load on tap below; globe-engine marker paint owed. Story never gets real transport.
        Angel QA PLANNED_NOT_ACTIVATED — owner RQ5 ruling. Execution DISABLED.
      </p>
    </section>
  );
}
