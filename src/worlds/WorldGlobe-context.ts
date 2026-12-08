/* World Globe — the shared panel context type (split from WorldGlobe.tsx, v262).
 *
 * Every JSX panel receives exactly one prop, { ctx }, typed here: the
 * intersection of all hook returns plus the fields the core owns itself
 * (layers, map/engine state, focus memos, tour, derived labels). Panels
 * read ctx.foo instead of closing over the component's locals, so the
 * component can live in WorldGlobe-core.tsx while the panels live apart.
 * No values here — only the type. */
import type { Dispatch, SetStateAction } from 'react';
import type { WorldId } from '../App';
import type { useCockpitDb } from '../hooks/useCockpitDb';
import type { useProvenanceLog } from '../live-data';
import type { loadAngelStore } from '../angel-security';
import type { loadRawArchive } from '../raw-archive';
import type { MapEngineStatus, MapMarker, MapViewReport } from './WorldMapEngine';
import type { LayerId, LayerMeta, MapLens, PoiRecord } from './WorldGlobe-data';
import type { useGlobeView } from './useGlobeView';
import type { useGlobeTransit } from './useGlobeTransit';
import type { useGlobePoi } from './useGlobePoi';
import type { useGlobeFlights } from './useGlobeFlights';
import type { useGlobeWeather } from './useGlobeWeather';
import type { useGlobeCameras } from './useGlobeCameras';
import type { useGlobeStreams } from './useGlobeStreams';
import type { useGlobeQuakes } from './useGlobeQuakes';
import type { useGlobeDisasters } from './useGlobeDisasters';
import type { useGlobePlace } from './useGlobePlace';

/** Fields owned by the core component itself (not by any hook). */
export interface WorldGlobeCoreCtx {
  onSelectWorld?: (world: WorldId) => void;
  cockpitDb: ReturnType<typeof useCockpitDb>;
  provenance: ReturnType<typeof useProvenanceLog>;
  activeLayers: LayerId[];
  setActiveLayers: Dispatch<SetStateAction<LayerId[]>>;
  focusedLayer: LayerId;
  setFocusedLayer: Dispatch<SetStateAction<LayerId>>;
  sphereOpen: boolean;
  setSphereOpen: Dispatch<SetStateAction<boolean>>;
  mapView: MapViewReport;
  engineStatus: MapEngineStatus;
  setEngineStatus: Dispatch<SetStateAction<MapEngineStatus>>;
  activityLog: string[];
  focusPoint: MapMarker | null;
  nearbyStops: { stop: MapMarker; dist: number }[];
  nearbyPois: { poi: PoiRecord; dist: number }[];
  focusLinks: { id: string; from: { lon: number; lat: number }; to: { lon: number; lat: number } }[];
  areaAlerts: ReturnType<typeof loadAngelStore>['alerts'];
  mapFocus: { lon: number; lat: number; nonce: number } | null;
  setMapFocus: Dispatch<SetStateAction<{ lon: number; lat: number; nonce: number } | null>>;
  simDate: string;
  setSimDate: Dispatch<SetStateAction<string>>;
  simHour: number;
  setSimHour: Dispatch<SetStateAction<number>>;
  archiveAsOf: { total: number; asOf: number; latest: ReturnType<typeof loadRawArchive> };
  tourActive: boolean;
  setTourActive: Dispatch<SetStateAction<boolean>>;
  applyLens: (lens: MapLens) => void;
  toggleLayer: (id: LayerId) => void;
  handleViewChange: (report: MapViewReport) => void;
  focusedMeta: LayerMeta;
  cryptoOn: boolean;
  transitOn: boolean;
  baseLabel: string;
  /** Measured STAR gateway state: null = checking (unmeasured),
   *  true = gateway reports a configured provider, false = not. */
  starConfigured: boolean | null;
}

/** Everything a panel can read: core fields + every hook's return. */
export type WorldGlobeCtx = WorldGlobeCoreCtx &
  ReturnType<typeof useGlobeView> &
  ReturnType<typeof useGlobeTransit> &
  ReturnType<typeof useGlobePoi> &
  ReturnType<typeof useGlobeFlights> &
  ReturnType<typeof useGlobeWeather> &
  ReturnType<typeof useGlobeCameras> &
  ReturnType<typeof useGlobeStreams> &
  ReturnType<typeof useGlobeQuakes> &
  ReturnType<typeof useGlobeDisasters> &
  ReturnType<typeof useGlobePlace>;
