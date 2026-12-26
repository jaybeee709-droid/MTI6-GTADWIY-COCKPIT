/* World Globe — map-view selector + Globe Designer bridge (split from WorldGlobe.tsx, v262).
 * Owns viewSel (persisted to localStorage), floorMode / routeColor / markerPulse
 * (Appearance Studio presets) and the appearance-change listener. */
import { useEffect, useState } from 'react';
import type { MapBaseStyle } from '../world-data';
import type { MapTerrainMode } from './WorldMapEngine';
import { GLOBE_ROUTE_COLORS, MAP_VIEW_SEL_KEY, globeTypeToMap, loadAppearance } from '../appearance';
import type { MapLens, ViewSel } from './WorldGlobe-data';

export function useGlobeView() {
  const readViewSel = (): ViewSel => {
    try {
      const raw = localStorage.getItem(MAP_VIEW_SEL_KEY);
      if (!raw) return { base: 'satellite', terrain: 'hillshade', lens: 'world', night: false, places: false, flights: false, weather: false, cameras: true, quakes: false, disasters: false, streams: false, timeTravel: false, cinematic: false, simTime: null, tilt: 0, yaw: 0 };
      const parsed = JSON.parse(raw) as Partial<{ base: string; terrain: string; lens: string; night: unknown; places: unknown; flights: unknown; weather: unknown; cameras: unknown; quakes: unknown; disasters: unknown; streams: unknown; timeTravel: unknown; cinematic: unknown; simTime: unknown; tilt: unknown; yaw: unknown }>;
      return {
        base: ((parsed as { floorMode?: string }).floorMode === 'landmask' ? 'floor' : 'satellite') as MapBaseStyle, // owner Dec 26: starting view satellite (dated picture + live movement on top); saved landmask still lands landmask; switch any time in VIEW
        terrain: parsed.terrain === 'hillshade' ? 'hillshade' : 'off',
        lens: ['world', 'crypto', 'earnings', 'security', 'transit', 'coverage'].includes(parsed.lens ?? '')
          ? (parsed.lens as MapLens)
          : 'world',
        // Landing normalization (owner Dec 25: "menus/panels but
        // no map"): persisted night/cinematic/tilt/yaw do NOT apply
        // on landing — the map must read bright and flat first.
        // Owner can re-enable each in the MAP VIEW bar this session;
        // base/terrain/layer prefs below still carry over.
        night: false,
        // v226 — POI/business layer, off by default. An old saved
        // selection without the key reads OFF.
        places: parsed.places === true,
        // v227 — flights + weather, off by default.
        flights: true, // live movement on at start (owner Dec 26)
        weather: true,
        // v233 — cameras + quakes, off by default.
        cameras: parsed.cameras === false ? false : true, // Ultra-HD flagship: public cameras on unless owner turned off
        quakes: parsed.quakes === true,
        // v234 — disasters, off by default.
        disasters: parsed.disasters === true,
        // v237 — social live streams (YouTube), off by default.
        streams: true,
        // v228 — time travel, off by default; a persisted
        // simulated time survives reloads. Cinematic: landing
        // normalization above (forced off on entry).
        timeTravel: parsed.timeTravel === true,
        cinematic: false,
        simTime: typeof parsed.simTime === 'number' && Number.isFinite(parsed.simTime) ? parsed.simTime : null,
        // v239 — tilt/orbit: landing normalization above (a
        // persisted floor/tilt view must not greet the owner).
        tilt: 0,
        yaw: 0,
      };
    } catch {
      return { base: 'satellite', terrain: 'hillshade', lens: 'world', night: false, places: false, flights: false, weather: false, cameras: true, quakes: false, disasters: false, streams: false, timeTravel: false, cinematic: false, simTime: null, tilt: 0, yaw: 0 };
    }
  };

  const [viewSel, setViewSelState] = useState(readViewSel);

  const setViewSel = (next: Partial<ViewSel>) => {
    setViewSelState((prev) => {
      const merged = { ...prev, ...next };
      try {
        localStorage.setItem(MAP_VIEW_SEL_KEY, JSON.stringify(merged));
      } catch {
        // Persistence is a nicety — the selection still applies.
      }
      return merged;
    });
  };

  // v223 — Globe Designer bridge: the Appearance Studio's globe
  // type is a preset over these same controls. When the Studio
  // applies one, this listener re-reads the appearance settings
  // and retargets the map (base + terrain + floor mode + route
  // colour / pulse). The MAP VIEW bar stays the live source of
  // truth — changing BASE or TERRAIN there does not rewrite the
  // Studio's stored globe type.
  const [floorMode, setFloorModeState] = useState<'filled' | 'wireframe' | 'landmask'>(() => {
    try {
      const raw = localStorage.getItem(MAP_VIEW_SEL_KEY);
      const saved = raw ? (JSON.parse(raw) as { floorMode?: string }).floorMode : null;
      if (saved === 'landmask') return 'landmask';
      return globeTypeToMap(loadAppearance().globeType).floorMode;
    } catch {
      return 'filled';
    }
  });
  const setFloorMode = (next: 'filled' | 'wireframe' | 'landmask') => {
    setFloorModeState(next);
    try {
      const raw = localStorage.getItem(MAP_VIEW_SEL_KEY);
      const merged = { ...(raw ? JSON.parse(raw) : {}), floorMode: next };
      localStorage.setItem(MAP_VIEW_SEL_KEY, JSON.stringify(merged));
    } catch { /* persistence is a nicety */ }
  };

  const [routeColor, setRouteColor] = useState<string>(() => {
    try {
      return GLOBE_ROUTE_COLORS[loadAppearance().globeRoute];
    } catch {
      return '#00B7FF';
    }
  });

  const [markerPulse, setMarkerPulse] = useState<boolean>(() => {
    try {
      return loadAppearance().routeStyle === 'pulse';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const onAppearance = () => {
      try {
        const a = loadAppearance();
        const m = globeTypeToMap(a.globeType);
        setFloorMode(m.floorMode);
        setRouteColor(GLOBE_ROUTE_COLORS[a.globeRoute]);
        setMarkerPulse(a.routeStyle === 'pulse');
        setViewSelState((prev) => {
          const merged = { ...prev, base: m.base as MapBaseStyle, terrain: m.terrain as MapTerrainMode };
          try {
            localStorage.setItem(MAP_VIEW_SEL_KEY, JSON.stringify(merged));
          } catch {
            // Persistence is a nicety.
          }
          return merged;
        });
      } catch {
        // Appearance read failure leaves the map as-is.
      }
    };
    window.addEventListener('mti6:appearance', onAppearance);
    return () => window.removeEventListener('mti6:appearance', onAppearance);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { viewSel, setViewSel, floorMode, setFloorMode, routeColor, markerPulse };
}
