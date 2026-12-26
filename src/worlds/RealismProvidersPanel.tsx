import React from 'react';
import { REALISM_PROVIDERS } from '../freeroam-drone-realism';

/* Free-Roam + Drone realism, plain (owner Dec 26): what makes each
 * thing look real, and HOW it reaches the phone — HTTPS tiles/API,
 * local CesiumJS, local SIM, socket, wireless, or RPC (never maps).
 * States honest: KEY_STORED is not connected, SIM is not real life,
 * dated imagery is not live. */
const TRANSPORT_LABEL: Record<string, string> = {
  HTTPS_TILES_API: '🌐 HTTPS tiles/API',
  HTTPS_API: '🌐 HTTPS API',
  LOCAL_CESIUMJS: '📱 Local CesiumJS',
  LOCAL_SIM: '🎭 Local SIM',
  WEBSOCKET_LIVE: '🔌 Socket (live)',
  DEVICE_WIRELESS: '📡 Device wireless',
  RPC_NOT_FOR_MAPS: '⛓️ RPC — not maps',
};
const STATE_LABEL: Record<string, string> = {
  KEY_STORED_PREVIEW_ONLY: 'KEY STORED (preview) — tap ULTRA, load unmeasured',
  WIRED_FREE: 'WIRED FREE',
  WIRED_LOCAL: 'WIRED LOCAL',
  WIRED_LOCAL_SIM: 'SIM — not real life',
  RECORDED_LIVE_PAINTED_ON_TAP: 'PAINTED ON TAP — WEATHER SKY, dated data, never invented',
  KEY_STORED_NOT_WIRED: 'KEY STORED — not connected',
  CANDIDATE_NOT_CONNECTED: 'NOT_CONNECTED — candidate',
  OWNER_TAP_ONLY: 'OWNER TAP ONLY',
  NOT_USED_FOR_SCENERY: 'NOT USED FOR SCENERY',
};
const ELEMENT_LABEL: Record<string, string> = {
  BUILDINGS: '🏙️ Buildings', GROUND_TERRAIN: '⛰️ Ground/terrain',
  TREES_NATURE: '🌳 Trees', WATER: '🌊 Water', SKY_SUN: '☀️ Sky/sun',
  WEATHER_CLOUDS: '☁️ Weather/clouds', PEOPLE: '🧍 People',
  ANIMALS: '🐦 Animals', VEHICLES: '🚗 Vehicles',
  STREET_LEVEL: '📷 Street level', NIGHT: '🌃 Night',
  YOUR_POSITION: '🧭 Your position', LIVE_MOVING: '✈️ Live moving',
};
export function RealismProvidersPanel() {
  return (
    <article style={{ border: '3px solid #00B7FF', borderRadius: 14, padding: 14,
      display: 'grid', gap: 10, background: '#050505', color: '#eaf6ff' }}>
      <strong style={{ fontSize: 20 }}>🎬 FREE-ROAM + DRONE — WHAT MAKES IT LOOK REAL</strong>
      <div style={{ fontSize: 15, lineHeight: 1.45 }}>
        Plain: the look is <b>HTTPS tile/API providers + local CesiumJS</b> (sky, sun, water shine).
        People/animals/vehicles moving are <b>SIM</b>, never real life tracked.
        <b> Sockets</b> are only for live ships/planes later — not connected.
        <b> Wireless</b> is your GPS/compass placing you. <b>RPC</b> is crypto chains — it never paints the map.
        Tap <b>ULTRA HD</b> above for Google photoreal buildings/trees (dated photo mesh, not live).
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        {REALISM_PROVIDERS.map((p) => (
          <div key={p.id} style={{ border: '1px solid #33506e', borderRadius: 10, padding: '10px 12px' }}>
            <div style={{ fontSize: 16, fontWeight: 800 }}>
              {ELEMENT_LABEL[p.element] ?? p.element} — {p.provider}
            </div>
            <div style={{ fontSize: 14, opacity: 0.92 }}>
              {TRANSPORT_LABEL[p.transport]} · {STATE_LABEL[p.state] ?? p.state}
              {p.tapOnly ? ' · tap only' : ''}
            </div>
            <div style={{ fontSize: 14, lineHeight: 1.4 }}>{p.truth}</div>
            <div style={{ fontSize: 13, opacity: 0.8 }}>
              Fallback: {p.fallback} · Credit: {p.attribution}
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}
