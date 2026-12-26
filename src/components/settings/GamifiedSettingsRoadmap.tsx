/* Gamified Settings Roadmap = built panel + blueprint summary.
   Config is record only; live counts stay derived in panel. */
import React from 'react';
import config from '../../config/settingsRoadmap.config.json';
import { BLUEPRINT } from '../../blueprint';
import '../../styles/mti6-tokens.css';

export const GamifiedSettingsRoadmap: React.FC = () => (
  <div className="space-y-4">
    <div className="mti6-blueprint-card p-4">
      <h3 className="text-sm font-semibold">Blueprint — 5-layer world model</h3>
      <p className="mt-1 text-xs text-[#B8B8B8]">
        Spatial root {config.spatialRoot} · Crypto = DEX and CEX World, non-crypto
        money = Earnings · unknown = {config.unclassified} · execution{' '}
        {config.execution} · push at {config.pushAtPercent}% · save at {config.saveAtPercent}%
      </p>
      <div className="mti6-layer-strip mt-2" aria-label="Blueprint layers">
        {BLUEPRINT.worldLayers.map((l, i) => (
          <span key={l.id} className="mti6-layer-chip">{i + 1}. {l.id}</span>
        ))}
      </div>
    </div>
  </div>
);
export default GamifiedSettingsRoadmap;
