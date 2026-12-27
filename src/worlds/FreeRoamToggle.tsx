/* Free Roam toggle (2026-12-14, Lane AA).
 * Owner: "You can hit free roam toggle button on the world map
 * Engine section." Lives on the World Map Engine (globe)
 * surface; tapping enters GTADWIY Free Roam — the exploration
 * layer over the World Engine reality layer. GTADWIY is its
 * own major section and a real WorldId (Lane Z, integrated). */
import React, { useState } from 'react';
import type { WorldId } from '../app-types';

export const FreeRoamToggle: React.FC<{
  onSelectWorld?: (id: WorldId) => void;
}> = ({ onSelectWorld }) => {
  const [roaming, setRoaming] = useState(false);
  return (
    <div className="space-y-1.5">
      <button type="button" aria-pressed={roaming}
        aria-label="Free Roam toggle — enter Yahawah's World exploration layer"
        onClick={() => {
          setRoaming(true);
          onSelectWorld?.('gtadwiy');
        }}
        className="min-h-[44px] w-full rounded-lg border border-[#00B7FF]/60 bg-[#001a33] px-3 font-mono text-[11px] font-bold text-white shadow-[0_0_14px_rgba(0,183,255,.35)]">
        🎮 FREE ROAM {roaming ? "· ENTERING YAHAWAH'S WORLD…" : "→ YAHAWAH'S WORLD"}
      </button>
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        World Engine = reality layer. Yahawah's World = free-roam exploration layer on top — same
        Earth, game lens. Recorded places only; interiors NOT_CONNECTED until recorded.
      </p>
    </div>
  );
};
