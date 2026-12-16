/* World Globe — map column header + status chips row. (split from WorldGlobe.tsx, v262).
 * Each panel takes { ctx }: { ctx: WorldGlobeCtx } and renders the same JSX
 * the component rendered inline. No behavior change. */
import { Radio } from 'lucide-react';
import type { WorldGlobeCtx } from './WorldGlobe-context';
import { WORLD_ENGINE_STATS } from '../world-engine-data';

export function GlobeMapColumnHead({ ctx }: { ctx: WorldGlobeCtx }) {
  return (
    <>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 bg-[#101010]">
        <div className="flex items-center gap-2 text-xs font-mono text-[#00B7FF]">
          <Radio className="h-3.5 w-3.5" />
          <span>FLAT WORLD MAP · WEBGL PLANE — {ctx.mapView.level.toUpperCase()}</span>
        </div>
        <span className="hidden text-[11px] font-mono text-[#B8B8B8] md:inline">DRAG TO PAN · SCROLL TO ZOOM · FETCH ON SETTLE</span>
      </div>
      <div className="flex flex-wrap items-center gap-2 px-4 py-2 border-b border-white/10 bg-[#0b0b0b] text-[11px] font-mono">
        <span className={ctx.transitQuery.state === 'ok' ? "px-2 py-0.5 rounded border border-[#00B7FF]/40 bg-[#00B7FF]/10 text-[#00B7FF]" : "px-2 py-0.5 rounded border border-white/15 bg-[#151515] text-[#B8B8B8]"}>
          Transitland Proxy:{' '}
          {ctx.transitQuery.state === 'ok'
            ? `SNAPSHOT · ${ctx.transitStops.length} STOPS (NOT POLLED)`
            : ctx.transitQuery.state === 'error'
              ? 'QUERY FAILED'
              : 'UNMEASURED — NOT QUERIED (NOT POLLED)'}
        </span>
        <span className="px-2 py-0.5 rounded border border-[#00B7FF]/40 bg-[#00B7FF]/10 text-[#00B7FF]">
          World Engine: {WORLD_ENGINE_STATS.nodeCount} Nodes (frozen)
        </span>
        <span className="px-2 py-0.5 rounded border border-[#00B7FF]/40 bg-[#00B7FF]/10 text-[#00B7FF]">
          Base: {ctx.baseLabel}
        </span>
        <span className={ctx.starConfigured ? "px-2 py-0.5 rounded border border-[#00B7FF]/40 bg-[#00B7FF]/10 text-[#00B7FF]" : "px-2 py-0.5 rounded border border-white/15 bg-[#151515] text-[#B8B8B8]"}>
          STAR Backend: {ctx.starConfigured === null ? 'CHECKING…' : ctx.starConfigured ? 'CONNECTED VIA GATEWAY' : 'NOT CONNECTED'}
        </span>
        <span className="px-2 py-0.5 rounded border border-white/15 bg-[#151515] text-[#B8B8B8]">
          Crypto RPC: NOT CONNECTED
        </span>
        <span title={ctx.cockpitDb.error ?? undefined} className={ctx.cockpitDb.status === 'BLOCKED' ? "px-2 py-0.5 rounded border border-[#FFB020]/50 bg-[#FFB020]/10 text-[#FFB020]" : "px-2 py-0.5 rounded border border-[#00B7FF]/40 bg-[#00B7FF]/10 text-[#00B7FF]"}>CockpitDB: {ctx.cockpitDb.status}{ctx.cockpitDb.version ? ` v${ctx.cockpitDb.version}` : ''} ({ctx.cockpitDb.storeCount ?? 'UNKNOWN'} stores){ctx.cockpitDb.status === 'BLOCKED' ? ' — close other MTI6 tabs' : ''}</span>
      </div>
    </>
  );
}
