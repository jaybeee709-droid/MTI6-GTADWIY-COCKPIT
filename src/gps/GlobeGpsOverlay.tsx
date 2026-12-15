/* MTI6 GPS Intelligence — Phase 1 Globe overlay panel.
 *
 * Rendered in the Globe overlay column (GlobeMapContainer) with
 * no WorldGlobeCtx dependency: the GPS store is the single
 * source, read through useGpsSnapshot, and the located-record
 * counts are computed from real sources (see located.ts) on
 * mount and on explicit REFRESH — never polled, matching the
 * explicit-query pattern of the other Globe layers.
 *
 * When nothing has a location — the Phase 1 state — the panel
 * says so honestly ("No located records yet") with the per-source
 * audit trail, instead of rendering pins. Layer toggles are
 * display state only; they cannot conjure records.
 */
import { useMemo, useState } from 'react';
import { coordinateLabel } from './geo';
import { collectLocatedRecords } from './located';
import { getGpsLayerStates, getPosition, toggleGpsLayer, useGpsSnapshot } from './store';
import { GLOBE_LAYERS } from './types';

export function GlobeGpsPanel() {
  // Re-render whenever the GPS store changes (position, toggles, registrations).
  const gpsVersion = useGpsSnapshot();
  const [refreshNonce, setRefreshNonce] = useState(0);
  const data = useMemo(() => collectLocatedRecords(), [gpsVersion, refreshNonce]);
  const position = getPosition();
  const layerStates = getGpsLayerStates();

  return (
    <div className="pointer-events-auto self-start rounded border border-[#00B7FF]/50 bg-[#0b0b0b]/90 px-2.5 py-2 font-mono text-[11px] text-[#B8B8B8] 2xl:self-stretch">
      <div>
        <span className="font-semibold text-[#00B7FF]">GPS — GEOSPATIAL INTELLIGENCE · PHASE 1.</span>{' '}
        {position.state === 'KNOWN'
          ? `POSITION KNOWN (${coordinateLabel(position.lat, position.lon)} — OWNER-SET REFERENCE, NOT LIVE GPS).`
          : 'POSITION: UNKNOWN — NO LIVE GPS, NO DEVICE TRACKED.'}
      </div>

      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {GLOBE_LAYERS.map((layer) => {
          const on = layerStates[layer.id];
          const located = data.locatedByLayer[layer.id];
          return (
            <button
              key={layer.id}
              type="button"
              onClick={() => toggleGpsLayer(layer.id)}
              aria-pressed={on}
              title={layer.blurb}
              className={`flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 font-mono text-[10px] transition ${
                on ? 'text-white' : 'border-white/15 text-[#B8B8B8] hover:border-white/40'
              }`}
              style={on ? { borderColor: layer.accent, backgroundColor: '#0b0b0b' } : undefined}
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: layer.accent }}
              />
              <span className="whitespace-nowrap">{layer.label.toUpperCase()}</span>
              <span className="text-[9px] text-[#B8B8B8]">
                {located} LOCATED · {on ? 'ON' : 'OFF'}
              </span>
            </button>
          );
        })}
      </div>

      {data.totalLocated === 0 ? (
        <div className="mt-1.5">
          <div className="font-semibold text-white">No located records yet.</div>
          <div>
            {data.totalChecked} source records checked, none carries a location:{' '}
            {data.checks.map((c) => `${c.source} ${c.located}/${c.checked}`).join(' · ')}. Layers
            above stay toggleable — they show records only when a real record carries a real
            location. Nothing is pinned, nothing is guessed.
          </div>
          <button
            type="button"
            onClick={() => setRefreshNonce((n) => n + 1)}
            className="mt-1 font-semibold text-white underline decoration-[#00B7FF] underline-offset-2"
          >
            REFRESH COUNTS
          </button>
        </div>
      ) : (
        <div className="mt-1.5 space-y-0.5">
          <div className="font-semibold text-white">
            {data.totalLocated} LOCATED RECORD(S) — {data.totalChecked} SOURCE RECORDS CHECKED.
          </div>
          {data.records
            .filter((r) => layerStates[r.layer])
            .map((r) => (
              <div key={r.id}>
                <span style={{ color: GLOBE_LAYERS.find((l) => l.id === r.layer)?.accent }}>
                  ●
                </span>{' '}
                <span className="text-white">{r.title}</span> · {coordinateLabel(r.lat, r.lon)} ·{' '}
                SOURCE: {r.source}
              </div>
            ))}
          <button
            type="button"
            onClick={() => setRefreshNonce((n) => n + 1)}
            className="mt-1 font-semibold text-white underline decoration-[#00B7FF] underline-offset-2"
          >
            REFRESH COUNTS
          </button>
        </div>
      )}

      <div className="mt-1.5 border-t border-white/10 pt-1">
        NO LIVE GPS · NO TRACKING · NO GEOFENCING · NO LIVE ROUTING · MISSIONS DEFERRED (WF-2).
        ASK STAR: “SHOW OPPORTUNITIES WITHIN 5 MILES”.
      </div>
    </div>
  );
}
