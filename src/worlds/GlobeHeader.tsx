/* World Globe — header bar (title, layer count, OPEN CRYPTO / OPEN EARNINGS). (split from WorldGlobe.tsx, v262).
 * Each panel takes { ctx }: { ctx: WorldGlobeCtx } and renders the same JSX
 * the component rendered inline. No behavior change. */
import { Globe } from 'lucide-react';
import { getPosition, useGpsSnapshot } from '../gps/store';
import type { WorldGlobeCtx } from './WorldGlobe-context';
import { GlobeUniverseCards } from './GlobeUniverseCards';
import { GLOBE_DATA_LEGEND } from '../globe-data-honesty';

export function GlobeHeader({ ctx }: { ctx: WorldGlobeCtx }) {
  // GPS position chip: re-renders on any GPS store change.
  useGpsSnapshot();
  const gpsPosition = getPosition();
  const onSelectWorld = ctx.onSelectWorld;
  return (
    <>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border border-[#00B7FF]/25 bg-gradient-to-r from-[#0B1220] via-[#101010] to-[#050505] rounded-xl p-4 shadow-[0_0_24px_rgba(0,183,255,0.08)]">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-[#050505] border border-[#00B7FF]/50 flex items-center justify-center text-[#00B7FF]">
            <Globe className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-semibold tracking-wide text-white">WORLD MAP · MASTER COMMAND</h1>
              <span className="px-2 py-0.5 text-[11px] font-mono rounded bg-[#050505] border border-[#00B7FF]/40 text-[#00B7FF]">
                {ctx.activeLayers.length} LAYER{ctx.activeLayers.length === 1 ? '' : 'S'} ON
              </span>
            </div>
            <p className="text-xs text-[#B8B8B8]">
              One flat map — every world is a layer on it. No second map exists.
            </p>
            <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
              DATA STATES: {GLOBE_DATA_LEGEND.join(' · ')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1.5 rounded-lg border border-white/15 bg-[#151515] text-[#B8B8B8] text-xs font-mono">
            READ-ONLY MAP · QUERIES ARE ONE-SHOT, NOT POLLED
          </span>
          {/* GPS Phase 1: position is UNKNOWN — no live GPS, no
              device tracked. The chip reads the in-memory GPS
              store; it never claims a position that does not exist. */}
          <span
            className="px-3 py-1.5 rounded-lg border border-[#00B7FF]/40 bg-[#151515] text-[#00B7FF] text-xs font-mono"
            title="GPS Phase 1 — no live GPS, no tracking; position stays UNKNOWN until an owner opt-in in a later phase."
          >
            GPS · {gpsPosition.state === 'KNOWN'
              ? `KNOWN ${gpsPosition.lat.toFixed(5)}, ${gpsPosition.lon.toFixed(5)}`
              : 'POSITION UNKNOWN'}
          </span>
          {onSelectWorld && (
            <>
              <button
                type="button"
                onClick={() => onSelectWorld('crypto')}
                className="min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-mono bg-[#151515] border border-[#00B7FF]/40 text-[#00B7FF] hover:bg-[#00B7FF]/10 transition"
              >
                OPEN CRYPTO
              </button>
              <button
                type="button"
                onClick={() => onSelectWorld('earnings')}
                className="min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-mono bg-[#151515] border border-[#D9A441]/40 text-[#D9A441] hover:bg-[#D9A441]/10 transition"
              >
                OPEN EARNINGS
              </button>
            </>
          )}
        </div>
      </div>
      <div className="mt-2">
        <GlobeUniverseCards onSelectWorld={onSelectWorld} />
      </div>
    </>
  );
}
