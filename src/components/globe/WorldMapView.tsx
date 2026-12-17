/* Blueprint 5-layer strip over the existing World Map engine.
   Presentation only; route id `globe` and engine unchanged. */
import React from 'react';
import { BLUEPRINT } from '../../blueprint';
import './worldMap.css';

export const WorldMapLayerStrip: React.FC = () => (
  <div className="mti6-worldmap-layers" aria-label="World model layers">
    <div className="mti6-layer-strip">
      {BLUEPRINT.worldLayers.map((l, i) => (
        <span key={l.id} className="mti6-layer-chip" title={l.label}>
          {i + 1}. {l.id}
        </span>
      ))}
    </div>
  </div>
);
export default WorldMapLayerStrip;
