/* World Globe — core component (split from WorldGlobe.tsx, v262).
 *
 * WorldGlobe.tsx was 244,455 bytes — too large for the other chat's tools.
 * It is now modules, each readable on its own (see the barrel for the map).
 * This file holds the component itself: state wiring, the focus memos,
 * time travel + cinematic tour, layer toggling, the derived labels, the
 * { ctx } assembly and the JSX shell that renders the Globe* panels.
 * Existing importers keep importing from './WorldGlobe' — the public API
 * (WorldGlobe + WorldGlobeProps) is unchanged.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Mic, Train } from 'lucide-react';
import { useCockpitDb } from '../hooks/useCockpitDb';
import { SPACE_BG } from '../space-bg';
import type { MapEngineStatus, MapMarker, MapViewReport } from './WorldMapEngine';
import { useProvenanceLog } from '../live-data';
import { loadAngelStore } from '../angel-security';
import { loadRawArchive } from '../raw-archive';
import { fetchStarStatus } from '../star-client';
import { DOMAIN_RADARS, LAYERS, TOUR_START, layerStatusText, haversineM, type LayerId, type MapLens, type WorldGlobeProps } from './WorldGlobe-data';
import { useGlobeView } from './useGlobeView';
import { useGlobeTransit } from './useGlobeTransit';
import { useGlobePoi } from './useGlobePoi';
import { useGlobeFlights } from './useGlobeFlights';
import { useGlobeWeather } from './useGlobeWeather';
import { useGlobeCameras } from './useGlobeCameras';
import { useGlobeStreams } from './useGlobeStreams';
import { useGlobeQuakes } from './useGlobeQuakes';
import { useGlobeDisasters } from './useGlobeDisasters';
import { useGlobePlace } from './useGlobePlace';
import type { WorldGlobeCtx } from './WorldGlobe-context';
import { GlobeHeader } from './GlobeHeader';
import { GlobeMapColumnHead } from './GlobeMapColumnHead';
import { GlobeCoverageBar, GlobeMapViewBar, GlobeTiltBar } from './GlobeMapViewBar';
import { GlobeMapContainer } from './GlobeMapContainer';
import { GlobeGoToPlace, GlobeProviderContracts, GlobeStatusCard } from './GlobeSidebar-1';
import { GlobePlaceIntel } from './GlobePlaceIntel';
import { GlobeActivityCard, GlobeCockpitHealth, GlobeCoverageCard, GlobeProvenanceCard, GlobeWeatherCard } from './GlobeSidebar-2';
import { BotTalkFullScreen } from './BotTalkFullScreen';
import { PlanetaryControlCenter } from './PlanetaryControlCenter';
import { LivingWorldLayer } from './LivingWorldLayer';
import {
  alertTone, bubbleModel, countAlerts, edgeBadges,
  federationRows, focusSummary, isVerifiedActiveAlert as isCanonicalRedAlert, layerRows, roomSummaries,
  shouldAutoCollapse,
} from '../globe-living-depth';
import { sovereignSummary } from '../sovereign-federation';
import { acquisitionSummary } from '../data-acquisition';
import { GlobeDepthBubbles, GlobeDepthPanel } from './GlobeLivingDepth';
import { GlobeInfrastructurePanel } from './GlobeInfrastructurePanel';
import { AgiHeadquarters } from './AgiHeadquarters';
import { GlobeXPanel } from './GlobeXPanel';
import { MeaningStarsLayer } from './MeaningStarsLayer';
import { GlobeViewModeOrb } from './GlobeViewModeOrb';
import { FreeRoamToggle } from './FreeRoamToggle';
import { WorldMapEdgeControls } from './WorldMapEdgeControls';
import { loadWorldMapPrefs, saveWorldMapPrefs, type WorldMapEdgePrefs, type WorldMapLayerId, type WorldMapViewId } from '../world-map-fullscreen';
import type { InfraMeasuredCounts } from '../globe-infrastructure';
import { globeBaseLabel, globeRowsLabel } from '../globe-data-honesty';
import { loadAssignments } from '../principal-assignments';
import { exploreFromRecordedFocus, focusHistorySummary, recordGlobeFocus } from '../globe-focus';
import { loadFocusHistory, saveFocusRecord } from '../globe-focus-store';

// Owner Dec 25 ("menus/panels but no map"): the Cesium Earth is the
// globe-home centrepiece, auto-opened free-tier over the flat map
// (which stays rendered underneath as the never-blank fallback).
// Lazy so CesiumGlobe + viewer stay out of the entry/WorldGlobe chunk.
const CesiumGlobe = React.lazy(() => import('./CesiumGlobe').then((m) => ({ default: m.CesiumGlobe })));

export const WorldGlobe: React.FC<WorldGlobeProps> = ({ onSelectWorld }) => {

  const cockpitDb = useCockpitDb();

  // Measured STAR gateway state for the status chips — same
  // gateway.status read the STAR panel uses. null = checking.
  const [starConfigured, setStarConfigured] = useState<boolean | null>(null);
  useEffect(() => {
    let live = true;
    fetchStarStatus()
      .then((s) => { if (live) setStarConfigured(s.configured); })
      .catch(() => { if (live) setStarConfigured(false); });
    return () => { live = false; };
  }, []);

  const [activeLayers, setActiveLayers] = useState<LayerId[]>(['base']);

  const [focusedLayer, setFocusedLayer] = useState<LayerId>('base');

  const [sphereOpen, setSphereOpen] = useState<boolean>(false);

  const { viewSel, setViewSel, floorMode, setFloorMode, routeColor, markerPulse } = useGlobeView();

  const provenance = useProvenanceLog();

  const [mapFocus, setMapFocus] = useState<{ lon: number; lat: number; nonce: number } | null>(null);

  // Log lines are UI events only (the engine initialized, a layer was
  // toggled, the zoom level changed). No line claims a live feed, a
  // latency, or an alert.
  const [activityLog, setActivityLog] = useState<string[]>([
    '[SYNC] Flat map engine initialized — Natural Earth vector floor',
    '[STATUS] Base imagery: keyless chain — OSM raster over the vector floor',
    '[STATUS] No live feed connected — map layers NOT_CONNECTED',
  ]);

  const [mapView, setMapView] = useState<MapViewReport>({
    lon: 0,
    lat: 18.6,
    zoom: 1.15,
    level: 'World',
    tilt: 0,
    yaw: 0,
  });

  const [engineStatus, setEngineStatus] = useState<MapEngineStatus>({
    base: 'FLOOR',
    tileZoom: 0,
    tilesLoaded: 0,
    tilesFailed: 0,
    overZoom: false,
    nativeTileZoom: 19,
    terrain: 'OFF',
    shadeTiles: 0,
    night: false,
    simTime: null,
    cinematic: false,
  });

  const lastLevelRef = useRef<string>('World');

  const { transitStops, setTransitStops, transitQuery, selectedStop, setSelectedStop, stopKeys, departures, setDepartures, departuresDay, setDeparturesDay, queryDepartures, queryTransitStops } = useGlobeTransit({ mapView });

  const { poiMarkers, setPoiMarkers, poiRecords, setPoiRecords, selectedPoi, setSelectedPoi, poiQuery, queryPlaces } = useGlobePoi({ mapView });

  const { flightMarkers, setFlightMarkers, flightRecords, setFlightRecords, selectedFlight, setSelectedFlight, flightQuery, queryFlights } = useGlobeFlights({ mapView });

  const { weatherData, weatherQuery, queryWeather } = useGlobeWeather({ mapView });

  const { cameraMarkers, setCameraMarkers, cameraRecords, setCameraRecords, selectedCamera, setSelectedCamera, camImgNonce, setCamImgNonce, cameraQuery, queryCameras } = useGlobeCameras({ mapView });

  const { streamMarkers, selectedStream, setSelectedStream, twitchMarkers, selectedTwitch, setSelectedTwitch, twitchLive, twitchLiveQuery, queryTwitchLive } = useGlobeStreams();

  const { quakeMarkers, setQuakeMarkers, quakeRecords, setQuakeRecords, selectedQuake, setSelectedQuake, quakeQuery, queryQuakes } = useGlobeQuakes();

  const { disasterMarkers, setDisasterMarkers, disasterRecords, setDisasterRecords, selectedDisaster, setSelectedDisaster, disasterQuery, queryDisasters } = useGlobeDisasters({ mapView });

  const { placeText, setPlaceText, placeSearch, placeMarker, setPlaceMarker, tappedPoint, setTappedPoint, tapNamed, searchPlace, choosePlace, handleMapTap } = useGlobePlace({ setMapFocus, setSelectedStop, setSelectedPoi, setSelectedFlight, setDepartures, setDeparturesDay });

  // v225 — Place Intelligence: the focus is the selected transit
  // stop, else the placed place. Nearby nodes are transit stops
  // within 1 km, measured by haversine over real coordinates;
  // the map draws a link line from the focus to each one. Alerts
  // match only when an alert's recorded area names this place —
  // area is null unless the owner sets it at intake.
  const streamFocus: MapMarker | null = selectedStream
    ? { id: selectedStream.id, lat: selectedStream.lat, lon: selectedStream.lon, label: `STREAM — ${selectedStream.title}`, color: '#00B7FF' }
    : null;

  // v238 — Twitch focus: only the channel with a verified
  // current city (robcdee, Tokyo) pins and focuses. The
  // others carry no coordinates and focus nothing — their
  // player renders in the STREAMS card, not here, so no
  // invented location ever enters the focus chain.
  const twitchFocus: MapMarker | null = selectedTwitch && selectedTwitch.lat !== null && selectedTwitch.lon !== null && selectedTwitch.place !== null
    ? { id: selectedTwitch.id, lat: selectedTwitch.lat, lon: selectedTwitch.lon, label: `TWITCH — ${selectedTwitch.channel.toUpperCase()} (${selectedTwitch.place.toUpperCase()})`, color: '#00B7FF' }
    : null;

  const focusPoint = selectedStop ?? selectedPoi ?? selectedFlight ?? selectedCamera ?? selectedQuake ?? selectedDisaster ?? streamFocus ?? twitchFocus ?? tappedPoint ?? placeMarker;

  const nearbyStops = useMemo(() => {
    if (!focusPoint) return [];
    return transitStops
      .filter((s) => s.id !== focusPoint.id)
      .map((s) => ({ stop: s, dist: haversineM(focusPoint.lat, focusPoint.lon, s.lat, s.lon) }))
      .filter((d) => d.dist <= 1000)
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 8);
  }, [focusPoint, transitStops]);

  // v231 — nearby places: the same 1 km haversine over the
  // queried POI records, so the answer panel lists businesses
  // near the focus, not only transit stops.
  const nearbyPois = useMemo(() => {
    if (!focusPoint) return [];
    return Object.values(poiRecords)
      .filter((p) => p.id !== focusPoint.id)
      .map((p) => ({ poi: p, dist: haversineM(focusPoint.lat, focusPoint.lon, p.lat, p.lon) }))
      .filter((d) => d.dist <= 1000)
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 8);
  }, [focusPoint, poiRecords]);

  const focusLinks = useMemo(
    () =>
      focusPoint
        ? nearbyStops.map((n) => ({
            id: `link-${n.stop.id}`,
            from: { lon: focusPoint.lon, lat: focusPoint.lat },
            to: { lon: n.stop.lon, lat: n.stop.lat },
          }))
        : [],
    [focusPoint, nearbyStops],
  );

  const areaAlerts = useMemo(() => {
    if (!focusPoint) return [];
    const label = focusPoint.label.toLowerCase();
    return loadAngelStore().alerts.filter(
      (a) =>
        typeof a.area === 'string' &&
        (label.includes(a.area.toLowerCase()) || a.area.toLowerCase().includes(label)),
    );
  }, [focusPoint]);

  // v228 — Time travel + cinematic. The simulated time is a UTC
  // date + hour (the terminator is solar math, so UTC is the
  // honest frame); the inputs edit local state and SET TIME
  // commits them. The archive readout is the app's own fetch
  // history (max 300 entries, this device only) as of the
  // chosen time — live layers never pretend to have history.
  const [simDate, setSimDate] = useState(() => {
    const d = viewSel.simTime !== null ? new Date(viewSel.simTime) : new Date();
    return d.toISOString().slice(0, 10);
  });

  const [simHour, setSimHour] = useState(() => {
    const d = viewSel.simTime !== null ? new Date(viewSel.simTime) : new Date();
    return d.getUTCHours();
  });

  const archiveAsOf = useMemo(() => {
    const all = loadRawArchive();
    const cutoff = viewSel.simTime ?? Date.now();
    const entries = all
      .filter((e) => e.at <= cutoff)
      .sort((a, b) => b.at - a.at);
    return { total: all.length, asOf: entries.length, latest: entries.slice(0, 3) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewSel.simTime, viewSel.timeTravel]);

  // v228 — Cinematic tour: the start address (2773 Reservoir Ave, Bronx)
  // then the current focus, 3 s per stop, gliding while cinematic is on.
  // A drag, a marker tap, or cinematic switching off stops the tour.

  const [tourActive, setTourActive] = useState(false);

  const tourTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!viewSel.cinematic) setTourActive(false);
  }, [viewSel.cinematic]);

  useEffect(() => {
    if (!tourActive) return;
    const stops = [
      TOUR_START,
      ...(focusPoint ? [{ lon: focusPoint.lon, lat: focusPoint.lat, label: focusPoint.label }] : []),
    ];
    let i = 0;
    let cancelled = false;
    const step = () => {
      if (cancelled) return;
      if (i >= stops.length) {
        setTourActive(false);
        return;
      }
      const s = stops[i];
      setMapFocus((f) => ({ lon: s.lon, lat: s.lat, nonce: (f?.nonce ?? 0) + 1 }));
      i += 1;
      tourTimerRef.current = window.setTimeout(step, 3000);
    };
    step();
    return () => {
      cancelled = true;
      if (tourTimerRef.current !== null) window.clearTimeout(tourTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tourActive]);

  const applyLens = (lens: MapLens) => {
    setViewSel({ lens });
    if (lens === 'world' || lens === 'coverage') {
      setFocusedLayer('base');
      return;
    }
    const id = lens as LayerId;
    if (!activeLayers.includes(id)) setActiveLayers([...activeLayers, id]);
    setFocusedLayer(id);
  };

  const toggleLayer = (id: LayerId) => {
    if (id === 'base') {
      setFocusedLayer('base');
      return; // base is always on — it cannot be toggled off
    }
    const on = !activeLayers.includes(id);
    setActiveLayers(on ? [...activeLayers, id] : activeLayers.filter((item) => item !== id));
    setFocusedLayer(on ? id : 'base');
    const meta = LAYERS.find((l) => l.id === id);
    setActivityLog((log) =>
      [
        `[LAYER] ${meta?.label} ${on ? 'ON' : 'OFF'} — ${on && meta ? layerStatusText(meta) : 'layer hidden'}`,
        ...log,
      ].slice(0, 8),
    );
  };

  const handleViewChange = (report: MapViewReport) => {
    setMapView(report);
    if (report.level !== lastLevelRef.current) {
      lastLevelRef.current = report.level;
      setActivityLog((prev) =>
        [`[ZOOM] Level: ${report.level} (z${report.zoom.toFixed(1)})`, ...prev].slice(0, 8),
      );
    }
  };

  const focusedMeta = LAYERS.find((l) => l.id === focusedLayer) ?? LAYERS[0];

  const cryptoOn = activeLayers.includes('crypto');

  const transitOn = activeLayers.includes('transit');

  // Honesty (Wave7): the base chip reports measured tile state,
  // not the menu selection — selecting satellite/OSM proves no
  // tile arrived, and tile imagery date is UNKNOWN, never live.
  const baseLabel = globeBaseLabel({
    selected: viewSel.base,
    engineBase: engineStatus.base,
    tilesLoaded: engineStatus.tilesLoaded,
    tilesFailed: engineStatus.tilesFailed,
  });

  const ctx: WorldGlobeCtx = {
    onSelectWorld,
    cockpitDb,
    provenance,
    activeLayers, setActiveLayers, focusedLayer, setFocusedLayer,
    sphereOpen, setSphereOpen,
    mapView, engineStatus, setEngineStatus, activityLog,
    focusPoint, nearbyStops, nearbyPois, focusLinks, areaAlerts,
    mapFocus, setMapFocus,
    simDate, setSimDate, simHour, setSimHour, archiveAsOf,
    tourActive, setTourActive,
    applyLens, toggleLayer, handleViewChange,
    focusedMeta, cryptoOn, transitOn, baseLabel, starConfigured,
    viewSel, setViewSel, floorMode, setFloorMode, routeColor, markerPulse,
    transitStops, setTransitStops, transitQuery, selectedStop, setSelectedStop, stopKeys, departures, setDepartures, departuresDay, setDeparturesDay, queryDepartures, queryTransitStops,
    poiMarkers, setPoiMarkers, poiRecords, setPoiRecords, selectedPoi, setSelectedPoi, poiQuery, queryPlaces,
    flightMarkers, setFlightMarkers, flightRecords, setFlightRecords, selectedFlight, setSelectedFlight, flightQuery, queryFlights,
    weatherData, weatherQuery, queryWeather,
    cameraMarkers, setCameraMarkers, cameraRecords, setCameraRecords, selectedCamera, setSelectedCamera, camImgNonce, setCamImgNonce, cameraQuery, queryCameras,
    streamMarkers, selectedStream, setSelectedStream, twitchMarkers, selectedTwitch, setSelectedTwitch, twitchLive, twitchLiveQuery, queryTwitchLive,
    quakeMarkers, setQuakeMarkers, quakeRecords, setQuakeRecords, selectedQuake, setSelectedQuake, quakeQuery, queryQuakes,
    disasterMarkers, setDisasterMarkers, disasterRecords, setDisasterRecords, selectedDisaster, setSelectedDisaster, disasterQuery, queryDisasters,
    placeText, setPlaceText, placeSearch, placeMarker, setPlaceMarker, tappedPoint, setTappedPoint, tapNamed, searchPlace, choosePlace, handleMapTap,
  };

  // Full-screen map shell v2 (Daniel 2026-12-12): no scroll
  // past the map (body locked while globe mounted), SMALL edge
  // toggles inside the map opening dropdown options, COLLAPSE
  // ALL, info bubbles, TALK full screen with prior screen
  // faded behind. Chat = floating STAR orb bottom-right (app
  // shell, z above drawers). Drawers overlay, never shrink map.
  const [edges, setEdges] = useState({ top: false, left: false, right: false, bottom: false });
  const [menu, setMenu] = useState<keyof typeof edges | null>(null);
  const [talkOpen, setTalkOpen] = useState(false);
  // Daniel globe spec 2026-12-12: named glowing edge tabs inside
  // the map (left/right), slide-out overlay, auto-collapse.
  type GlobeTab = 'layers'|'intelligence'|'earnings'|'bots'|'alerts'|'sources'|'filters'|'views'|'analytics'|'missions'|'infrastructure'|'globex';
  const [openTab, setOpenTab] = useState<GlobeTab | null>(null);
  // Infrastructure badge state: null = UNMEASURED (panel never
  // opened / gateway unreadable). Only a measured rpc.federation
  // read inside the panel lifts counts here — no probe on load.
  const [infraMeasured, setInfraMeasured] = useState<InfraMeasuredCounts | null>(null);
  // Layer <-> panel sync (recorded toggle state only): turning
  // the Infrastructure layer ON opens its panel; opening the
  // panel turns the layer ON. Closing either never forces the
  // other off, and neither places a pin.
  const infraWasOnRef = useRef(false);
  useEffect(() => {
    const on = activeLayers.includes('infrastructure');
    if (on && !infraWasOnRef.current) setOpenTab('infrastructure');
    infraWasOnRef.current = on;
  }, [activeLayers]);
  useEffect(() => {
    if (openTab === 'infrastructure' && !activeLayers.includes('infrastructure')) {
      setActiveLayers([...activeLayers, 'infrastructure']);
      setFocusedLayer('infrastructure');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openTab]);
  const savedContextRef = useRef<{edges: typeof edges; openTab: GlobeTab | null; zoom: number; lon: number; lat: number} | null>(null);
  const openTalk = () => {
    savedContextRef.current = { edges, openTab, zoom: mapView.zoom, lon: mapView.lon, lat: mapView.lat };
    collapseAll(); setOpenTab(null); setTalkOpen(true);
  };
  const closeTalk = () => {
    setTalkOpen(false);
    const saved = savedContextRef.current;
    if (saved) { setEdges(saved.edges); setOpenTab(saved.openTab); }
    // Map never unmounted under talk stage: zoom/position/focus exact.
  };
  const recordedAlerts = loadAngelStore().alerts;
  // Colour law: red ONLY an ACTIVE alert; CONFIRMED (not active) amber.
  // Depth model tightens it: red requires CONFIRMED + ACTIVE, with
  // the recorded history actually containing the CONFIRMED step.
  const urgentAlerts = recordedAlerts.filter((a) => a.state === 'ACTIVE');
  const confirmedAlerts = recordedAlerts.filter((a) => a.state === 'CONFIRMED');
  const alertCounts = countAlerts(recordedAlerts);
  const redAlerts = urgentAlerts.filter(isCanonicalRedAlert);
  // Recorded federation/acquisition catalog summaries: read once
  // per mount (catalog state, not a live feed); the measured RPC
  // probe counts still update via infraMeasured.
  const federationCatalog = useMemo(() => {
    const v = sovereignSummary();
    return {
      sovereign: { categories: v.categories, withWiredTry: v.withWiredTry, emergencyOnly: v.emergencyOnly.length },
      acquisition: acquisitionSummary(),
    };
  }, []);
  const badges = edgeBadges({
    activeLayerCount: activeLayers.length,
    alertCounts,
    activityCount: activityLog.length,
    provenanceCount: provenance.length,
    focusRecorded: focusPoint !== null,
    infraMeasured,
  });
  // Edge panels auto-collapse after idle time (map back to full
  // screen) unless pinned; interacting with the panel resets it.
  const [pinnedTab, setPinnedTab] = useState(false);
  const edgeTabRefs = useRef<Partial<Record<GlobeTab, HTMLButtonElement | null>>>({});
  const lastOpenTabRef = useRef<GlobeTab | null>(null);
  useEffect(() => {
    if (talkOpen) { lastOpenTabRef.current = null; return; }
    if (openTab) { lastOpenTabRef.current = openTab; return; }
    const prev = lastOpenTabRef.current;
    if (prev) { lastOpenTabRef.current = null; edgeTabRefs.current[prev]?.focus(); }
  }, [openTab, talkOpen]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || talkOpen) return;
      if (menu) { setMenu(null); return; }
      if (openTab) { setOpenTab(null); return; }
      if (edges.top || edges.left || edges.right || edges.bottom)
        setEdges({ top: false, left: false, right: false, bottom: false });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menu, openTab, edges, talkOpen]);
  const tabClockRef = useRef({ openedAt: 0, lastInteractAt: 0 });
  useEffect(() => {
    if (!openTab) { setPinnedTab(false); return; }
    tabClockRef.current = { openedAt: Date.now(), lastInteractAt: Date.now() };
    const id = window.setInterval(() => {
      if (shouldAutoCollapse({
        open: true, pinned: pinnedTab,
        openedAt: tabClockRef.current.openedAt,
        lastInteractAt: tabClockRef.current.lastInteractAt,
        now: Date.now(),
      })) setOpenTab(null);
    }, 5000);
    return () => window.clearInterval(id);
  }, [openTab, pinnedTab]);
  const LEFT_TABS: {id: GlobeTab; icon: string; label: string}[] = [
    {id:'layers',icon:'🌐',label:'Layers'},{id:'intelligence',icon:'📊',label:'Intelligence'},
    {id:'earnings',icon:'💰',label:'Earnings'},{id:'bots',icon:'🤖',label:'Bot Activity'},
    {id:'alerts',icon:'⚠️',label:'Alerts'}];
  const RIGHT_TABS: {id: GlobeTab; icon: string; label: string}[] = [
    {id:'sources',icon:'🛰',label:'Data Sources'},{id:'filters',icon:'🔍',label:'Filters'},
    {id:'views',icon:'🗺',label:'View Modes'},{id:'analytics',icon:'📈',label:'Analytics'},
    {id:'missions',icon:'🎯',label:'Missions'},{id:'infrastructure',icon:'⚙️',label:'Infrastructure'},{id:'globex',icon:'🌐',label:'Globe X'}];
  const edgeTab = (t:{id:GlobeTab;icon:string;label:string}, side:'left'|'right') => (
    <button key={t.id} ref={(el) => { edgeTabRefs.current[t.id] = el; }} type="button" aria-pressed={openTab===t.id} aria-expanded={openTab===t.id} aria-controls="mti6-globe-edge-panel" aria-label={`${t.label} edge tab`}
      onClick={() => setOpenTab(openTab===t.id ? null : t.id)}
      className={`flex min-h-[44px] items-center gap-1 border px-1.5 font-mono text-[9px] font-bold backdrop-blur transition ${side==='left'?'rounded-r-lg border-l-0':'rounded-l-lg border-r-0'} ${t.id==='alerts' && redAlerts.length>0 ? 'border-[#FF3B30] bg-[#FF3B30]/25 text-white shadow-[0_0_14px_rgba(255,59,48,.7)]' : t.id==='alerts' && (confirmedAlerts.length>0 || alertCounts.inconsistent>0) ? 'border-[#FFB020] bg-[#FFB020]/25 text-white shadow-[0_0_14px_rgba(255,176,32,.7)]' : openTab===t.id ? 'border-[#00B7FF] bg-[#00B7FF]/25 text-white shadow-[0_0_14px_rgba(0,183,255,.6)]' : 'border-white/25 bg-[#050505]/82 text-[#B8B8B8] shadow-[0_0_8px_rgba(0,183,255,.25)] hover:border-[#00B7FF]/70 hover:text-white'}`}>
      <span aria-hidden>{t.icon}</span><span className="hidden sm:inline">{t.label}</span>
      {badges[t.id] && (
        <span aria-label={`${t.label} recorded badge ${badges[t.id]!.text}`}
          className={`rounded border px-1 py-0.5 text-[8px] ${badges[t.id]!.tone==='red' ? 'border-[#FF3B30] text-white' : badges[t.id]!.tone==='amber' ? 'border-[#FFB020] text-[#FFB020]' : badges[t.id]!.tone==='violet' ? 'border-[#8B5CFF]/70 text-[#e6dcff]' : 'border-[#00B7FF]/60 text-[#d7f3ff]'}`}>
          {badges[t.id]!.text}
        </span>
      )}
    </button>
  );
  const tabPanel = () => {
    if (!openTab) return null;
    const all=[...LEFT_TABS,...RIGHT_TABS]; const meta=all.find(t=>t.id===openTab)!;
    const left = LEFT_TABS.some(t=>t.id===openTab);
    const honest=(t:string)=><p className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">{t}</p>;
    return (
      <div id="mti6-globe-edge-panel" role="dialog" aria-label={`${meta.label} panel`} onPointerDown={()=>{ tabClockRef.current.lastInteractAt = Date.now(); }} className={`absolute bottom-14 top-14 z-30 w-[min(340px,calc(100vw-3.5rem))] space-y-4 overflow-y-auto rounded-xl border border-[#00B7FF]/40 bg-[#050505]/96 p-3 shadow-[0_0_30px_rgba(0,183,255,.25)] backdrop-blur ${left?'left-12':'right-12'}`}>
        <div className="flex items-center justify-between gap-1.5">
          <span className="font-mono text-[11px] font-bold text-white">{meta.icon} {meta.label.toUpperCase()}</span>
          <span className="flex gap-1.5">
            <button type="button" onClick={()=>setPinnedTab(p=>!p)} aria-pressed={pinnedTab} aria-label={pinnedTab ? `Unpin ${meta.label} panel (auto-collapse resumes)` : `Pin ${meta.label} panel (no auto-collapse)`} className={`flex min-h-[44px] items-center rounded-md border px-2 font-mono text-[9px] font-bold ${pinnedTab ? 'border-[#00B7FF] bg-[#00B7FF]/25 text-white' : 'border-white/25 text-[#B8B8B8]'}`}>{pinnedTab ? 'PINNED' : 'PIN'}</button>
            <button type="button" onClick={()=>setOpenTab(null)} aria-label={`Collapse ${meta.label}`} className="flex h-11 w-11 items-center justify-center rounded-md border border-white/25 font-mono text-white">✕</button>
          </span>
        </div>
        {!pinnedTab && <p className="font-mono text-[9px] text-[#B8B8B8]">Auto-collapses after 45s idle so the map returns full-screen — PIN to keep it open.</p>}
        {openTab==='layers' && <GlobeMapViewBar ctx={ctx} />}
        {openTab==='intelligence' && <><GlobePlaceIntel ctx={ctx} /><GlobeStatusCard ctx={ctx} /></>}
        {openTab==='earnings' && <>{honest(layerStatusText(LAYERS.find(l=>l.id==='earnings') ?? LAYERS[0]))}
          <button type="button" onClick={()=>onSelectWorld?.('earnings')} className="min-h-[44px] w-full rounded-lg border border-[#D9A441]/50 px-3 font-mono text-[11px] font-bold text-[#D9A441] hover:bg-[#D9A441]/10">OPEN EARNINGS WORLD →</button>
          <FreeRoamToggle onSelectWorld={onSelectWorld} /></>}
        {openTab==='bots' && <GlobeActivityCard ctx={ctx} />}
        {openTab==='alerts' && (recordedAlerts.length===0 ? honest('No recorded alerts. Red only when CONFIRMED + ACTIVE; CONFIRMED alone is amber — nothing invented.')
          : recordedAlerts.slice(0,12).map(a=><p key={a.id} className={`rounded-lg border p-2 font-mono text-[11px] ${isCanonicalRedAlert(a)?'border-[#FF3B30]/70 text-white':a.state==='CONFIRMED'?'border-[#FFB020]/70 text-white':alertTone(a).inconsistent?'border-[#FFB020]/70 text-[#FFB020]':'border-white/15 text-[#B8B8B8]'}`}>{alertTone(a).label} · {a.severity} · {a.title}</p>))}
        {openTab==='sources' && <GlobeProviderContracts ctx={ctx} />}
        {openTab==='filters' && <><GlobeGoToPlace ctx={ctx} />{honest(`Focused layer: ${focusedMeta.label} · ${activeLayers.length} layer(s) on. Filters act on recorded map state only.`)}</>}
        {openTab==='views' && <><GlobeTiltBar ctx={ctx} /><GlobeCoverageBar ctx={ctx} /></>}
        {openTab==='analytics' && <><GlobeCoverageCard ctx={ctx} /><GlobeProvenanceCard ctx={ctx} /><GlobeCockpitHealth ctx={ctx} /></>}
        {openTab==='missions' && <>{honest('Recorded missions live in Bot Operations — progress from real recorded work only, never invented XP.')}
          <button type="button" onClick={()=>onSelectWorld?.('bots')} className="min-h-[44px] w-full rounded-lg border border-[#8B5CFF]/60 px-3 font-mono text-[11px] font-bold text-white">OPEN BOT OPERATIONS →</button></>}
        {openTab==='infrastructure' && <GlobeInfrastructurePanel onMeasured={setInfraMeasured} onOpenCrypto={()=>onSelectWorld?.('crypto')} />}
        {openTab==='globex' && <GlobeXPanel focusLabel={focusPoint ? focusPoint.label : null} onSelectWorld={(w)=>onSelectWorld?.(w as Parameters<NonNullable<typeof onSelectWorld>>[0])} />}
      </div>
    );
  };
  // Phone landing: info bubbles off by default so the map itself
  // is what the owner sees first (toggle above brings them back).
  const [bubblesOn, setBubblesOn] = useState(
    () => typeof window === 'undefined' || typeof window.matchMedia !== 'function'
      || !window.matchMedia('(max-width: 639px)').matches);
  const [earthOpen, setEarthOpen] = useState(false); // owner Dec 26: map itself is the screen, satellite start; OPEN EARTH / VIEW globe-3d brings big globe
  // Full-screen display design (owner Dec 26): VIEW / LAYERS edge
  // selectors + one-tap clean map. Prefs persist on-device;
  // cleanMap hides every optional toggle (top bar + STAR orb are
  // app-shell and stay). Views/layers map onto existing seams.
  const [mapPrefs, setMapPrefs] = useState<WorldMapEdgePrefs>(() => loadWorldMapPrefs());
  const [mapViewId, setMapViewId] = useState<WorldMapViewId>(() => floorMode === 'landmask' ? 'landmask' : 'satellite'); // starting view satellite + live movement
  const cleanMap = mapPrefs.cleanMap;
  const applyMapView = (id: WorldMapViewId) => {
    setMapViewId(id);
    if (id === 'flat') { setEarthOpen(false); setFloorMode('filled'); setViewSel({ base: 'floor', terrain: 'off' }); }
    else if (id === 'landmask') { setEarthOpen(false); setFloorMode('landmask'); setViewSel({ base: 'floor', terrain: 'off', night: false }); }
    else if (id === 'satellite') { setEarthOpen(false); setFloorMode('filled'); setViewSel({ base: 'satellite', flights: true, cameras: true, streams: true, weather: true }); void queryFlights(); void queryCameras(); void queryWeather(); }
    else if (id === 'streets') { setEarthOpen(false); setFloorMode('filled'); setViewSel({ base: 'streets' }); }
    else if (id === 'terrain') { setEarthOpen(false); setFloorMode('filled'); setViewSel({ base: 'streets', terrain: 'hillshade' }); }
    else if (id === 'globe-3d' || id === 'city-3d') setEarthOpen(true);
    else if (id === 'command') { setEarthOpen(false); setFloorMode('filled'); setViewSel({ base: 'floor', terrain: 'off', night: false }); }
    else if (id === 'markets') { applyLens('crypto'); setSphereOpen(true); }
    else if (id === 'weather') { setViewSel({ weather: true }); void queryWeather(); }
    else if (id === 'live-activity') setViewSel({ flights: true, cameras: true, streams: true });
    else if (id === 'free-roam' || id === 'drone') onSelectWorld?.('gtadwiy');
    // traffic is NOT_CONNECTED in the registry — never applied.
  };
  const mapLayerOn = (id: WorldMapLayerId): boolean =>
    id === 'aircraft' ? viewSel.flights
    : id === 'trains' || id === 'buses' ? transitOn
    : id === 'cameras' ? viewSel.cameras
    : id === 'weather' ? viewSel.weather
    : id === 'businesses' || id === 'poi' ? viewSel.places
    : id === 'markets' ? cryptoOn
    : id === 'opportunities' ? activeLayers.includes('opportunities')
    : false;
  const toggleMapLayer = (id: WorldMapLayerId) => {
    if (id === 'aircraft') setViewSel({ flights: !viewSel.flights });
    else if (id === 'trains' || id === 'buses') toggleLayer('transit');
    else if (id === 'cameras') setViewSel({ cameras: !viewSel.cameras });
    else if (id === 'weather') setViewSel({ weather: !viewSel.weather });
    else if (id === 'businesses' || id === 'poi') setViewSel({ places: !viewSel.places });
    else if (id === 'markets') toggleLayer('crypto');
    else if (id === 'opportunities') toggleLayer('opportunities');
    // always-on + NOT_CONNECTED rows are disabled in the selector.
  };
  useEffect(() => {
    const html = document.documentElement;
    const prev = {
      htmlOverflow: html.style.overflow, bodyOverflow: document.body.style.overflow,
      htmlOverscroll: html.style.overscrollBehavior, bodyOverscroll: document.body.style.overscrollBehavior,
    };
    html.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';
    document.body.style.overscrollBehavior = 'none';
    return () => {
      html.style.overflow = prev.htmlOverflow;
      document.body.style.overflow = prev.bodyOverflow;
      html.style.overscrollBehavior = prev.htmlOverscroll;
      document.body.style.overscrollBehavior = prev.bodyOverscroll;
    };
  }, []);
  const collapseAll = () => { setEdges({ top: false, left: false, right: false, bottom: false }); setMenu(null); setOpenTab(null); };
  const EDGE_OPTIONS: Record<keyof typeof edges, string[]> = {
    top: ['Header + worlds', 'Map column', 'Map view / lens'],
    left: ['Status / position', 'Provider contracts', 'Go to place'],
    right: ['Place intel', 'Weather', 'Provenance', 'Coverage', 'Cockpit health', 'Activity'],
    bottom: ['Tilt / rotate', 'Coverage bar', 'Domain radars', 'Transit departures'],
  };
  const edgeBtn = (e: keyof typeof edges, label: string, pos: string) => (
    <span key={e} className={`absolute z-40 ${pos}`}>
      <button type="button" aria-pressed={edges[e]} aria-haspopup="menu" aria-expanded={menu === e}
        aria-label={`Toggle ${e.toUpperCase()} panel`}
        onClick={() => setMenu(menu === e ? null : e)}
        className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border px-1.5 font-mono text-[9px] font-bold backdrop-blur ${edges[e] ? 'border-[#00B7FF] bg-[#00B7FF]/25 text-white' : 'border-white/25 bg-[#050505]/80 text-[#B8B8B8] hover:border-[#00B7FF]/70 hover:text-white'}`}>
        {label} {edges[e] ? '▾' : '▸'}
      </button>
      {menu === e && (
        <span role="menu" aria-label={`${e} dropdown options`}
          className="absolute left-1/2 top-full z-50 mt-1 flex w-44 -translate-x-1/2 flex-col gap-1 rounded-lg border border-[#00B7FF]/40 bg-[#050505]/96 p-1.5 shadow-2xl">
          {EDGE_OPTIONS[e].map((opt) => (
            <button key={opt} type="button" role="menuitem"
              onClick={() => { setEdges((v) => ({ ...v, [e]: true })); setMenu(null); }}
              className="min-h-[44px] rounded-md border border-white/12 bg-[#101010] px-2 text-left font-mono text-[10px] text-white hover:border-[#00B7FF]/60">
              {opt}
            </button>
          ))}
          <button type="button" role="menuitem"
            onClick={() => { setEdges((v) => ({ ...v, [e]: false })); setMenu(null); }}
            className="min-h-[44px] rounded-md border border-white/12 px-2 text-left font-mono text-[10px] text-[#B8B8B8]">
            Collapse {e}
          </button>
        </span>
      )}
    </span>
  );
  // Recorded focus (Lane W2-5): the session focus is recorded
  // on-device with provenance + measured evidence, Explore
  // answers from that record, and bounded history persists in
  // localStorage (IndexedDB stays v3). No focus = no record.
  const recordedFocus = useMemo(() => {
    if (!focusPoint) return null;
    const now = new Date().toISOString();
    return recordGlobeFocus({
      id: focusPoint.id, label: focusPoint.label,
      lat: focusPoint.lat, lon: focusPoint.lon,
      level: mapView.level, zoom: mapView.zoom,
      sourceKind: tappedPoint && focusPoint.id === tappedPoint.id ? 'MAP_TAP' : 'MARKER_PICK',
      provenance: 'Recorded on-device from the Globe focus the owner produced; counts measured by haversine over recorded layers.',
      recordedAt: now,
      evidence: {
        nearbyStopCount: nearbyStops.length,
        nearbyPoiCount: nearbyPois.length,
        cameraCount: cameraQuery.state === 'ok' ? cameraMarkers.length : null,
        measuredAt: now,
      },
    }).record;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusPoint?.id]);
  const [focusHistory, setFocusHistory] = useState(() => loadFocusHistory());
  useEffect(() => {
    if (recordedFocus) setFocusHistory(saveFocusRecord(recordedFocus));
  }, [recordedFocus]);
  const recordedExplore = exploreFromRecordedFocus(recordedFocus, new Date());

  // Expandable recorded-state bubbles (depth model): each bubble
  // expands to the recorded lines + reality label behind it.
  const bubbles = bubbleModel({
    level: mapView.level, zoom: mapView.zoom, baseLabel,
    activeLayerCount: activeLayers.length, focusedLayerLabel: focusedMeta.label,
    focusLabel: focusPoint ? focusPoint.label : null,
    nearbyStopCount: nearbyStops.length, nearbyPoiCount: nearbyPois.length,
    areaAlertCounts: countAlerts(areaAlerts),
    starConfigured,
  });

  return (
    <div className="relative h-full min-h-0 overflow-hidden bg-[#050505] text-white" style={SPACE_BG}>
      <div className={`absolute inset-0 transition duration-300 ${talkOpen ? 'scale-[1.02] opacity-40 blur-[3px]' : menu || edges.top || edges.left || edges.right || edges.bottom ? 'opacity-80' : 'opacity-100'}`}>
        <GlobeMapContainer ctx={ctx} />
      </div>
      {/* Earth centrepiece (z-45: above edge tabs z-40 so menus/panels
          never cover the map, below dropdown menus z-50; owner
          Dec 25 screenshot proof). Flat map stays underneath. */}
      {!talkOpen && !cleanMap && earthOpen && (
        <div role="region" aria-label="World map Earth" style={{
          position: 'absolute', left: '50%', top: '54%', transform: 'translate(-50%,-50%)',
          width: 'min(96vw,760px)', maxHeight: '62dvh', overflow: 'auto', zIndex: 45,
          borderRadius: 16, background: '#050505', boxShadow: '0 0 34px rgba(0,183,255,.45)',
        }}>
          <button type="button" onClick={() => setEarthOpen(false)}
            style={{ position: 'sticky', top: 0, zIndex: 1, width: '100%', minHeight: 56,
              fontSize: 20, fontWeight: 800, cursor: 'pointer' }}>
            ✕ CLOSE EARTH — SEE FLAT MAP
          </button>
          <React.Suspense fallback={null}>
            <CesiumGlobe surface="WORLD MAP — EARTH" autoOpen />
          </React.Suspense>
        </div>
      )}
      {!talkOpen && !cleanMap && !earthOpen && (
        <button type="button" onClick={() => setEarthOpen(true)}
          style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', zIndex: 45,
            bottom: 'calc(4rem + env(safe-area-inset-bottom))', minHeight: 56,
            padding: '10px 22px', borderRadius: 999, fontSize: 20, fontWeight: 800, cursor: 'pointer' }}>
          🌐 OPEN EARTH
        </button>
      )}
      {!talkOpen && (
        <WorldMapEdgeControls
          prefs={mapPrefs}
          onPrefs={(next) => setMapPrefs(saveWorldMapPrefs(next))}
          currentView={mapViewId}
          onApplyView={applyMapView}
          layerOn={mapLayerOn}
          onToggleLayer={toggleMapLayer}
          onOpenSettings={() => onSelectWorld?.('settings')}
        />
      )}
      {!talkOpen && !cleanMap && (
        <div className="absolute right-[calc(0.5rem+env(safe-area-inset-right))] top-[calc(21rem+env(safe-area-inset-top))] z-40 flex flex-col gap-2" role="group" aria-label="One Map toggle on the map">
          <button type="button" aria-haspopup="dialog" aria-label="MAPS: switch map view — flat, landmask, satellite, big globe, Free-Roam, Drone. Same place"
            onClick={() => window.dispatchEvent(new CustomEvent('mti6:open-onemap', { detail: 'selector' }))}
            className="flex min-h-[64px] min-w-[64px] items-center justify-center gap-1 rounded-2xl border-2 border-cyan-300 bg-black/85 px-3 text-base font-extrabold text-cyan-100">🗺️ MAPS</button>
          <button type="button" aria-haspopup="dialog" aria-label="GPS: guide and navigate to places — pins, arrows, categories"
            onClick={() => window.dispatchEvent(new CustomEvent('mti6:open-onemap', { detail: 'gps' }))}
            className="flex min-h-[64px] min-w-[64px] items-center justify-center gap-1 rounded-2xl border-2 border-[#32D74B] bg-black/85 px-3 text-base font-extrabold text-green-100">🧭 GPS</button>
        </div>
      )}
      {!cleanMap && (<>
      <PlanetaryControlCenter
        onSelectWorld={(w) => onSelectWorld?.(w)}
        alerts={recordedAlerts.map((a) => ({ id: a.id, category: 'security' as const, title: a.title, state: a.state, verifiedActive: isCanonicalRedAlert(a) }))}
      />
      {edgeBtn('top', 'TOP', 'left-1/2 top-[calc(12.5rem+env(safe-area-inset-top))] -translate-x-1/2')}
      <GlobeViewModeOrb ctx={ctx} />
      <span className="absolute left-0 top-1/2 z-40 flex max-h-[calc(100dvh-7rem)] -translate-y-1/2 flex-col gap-1.5 overflow-y-auto" aria-label="Left globe edge tabs">{LEFT_TABS.map(t=>edgeTab(t,'left'))}</span>
      <span className="absolute right-0 top-1/2 z-40 flex max-h-[calc(100dvh-7rem)] -translate-y-1/2 flex-col items-end gap-1.5 overflow-y-auto" aria-label="Right globe edge tabs">{RIGHT_TABS.map(t=>edgeTab(t,'right'))}</span>
      {tabPanel()}
      {edgeBtn('bottom', 'BOTTOM', 'bottom-[calc(0.5rem+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2')}
      <span className="absolute left-[calc(0.5rem+env(safe-area-inset-left))] top-[calc(16.5rem+env(safe-area-inset-top))] z-40 flex max-w-[calc(100vw-7rem)] flex-wrap gap-1.5">
        <button type="button" onClick={collapseAll} aria-label="Collapse all panels"
          className="flex min-h-[44px] items-center rounded-md border border-white/25 bg-[#050505]/85 px-2 font-mono text-[9px] font-bold text-white backdrop-blur hover:border-[#00B7FF]/70">
          COLLAPSE ALL
        </button>
        <button type="button" onClick={() => setBubblesOn((b) => !b)} aria-pressed={bubblesOn} aria-label="Toggle info bubbles"
          className="flex min-h-[44px] items-center rounded-md border border-white/25 bg-[#050505]/85 px-2 font-mono text-[9px] font-bold text-white backdrop-blur hover:border-[#00B7FF]/70">
          BUBBLES {bubblesOn ? 'ON' : 'OFF'}
        </button>
        <GlobeDepthPanel
          focus={focusSummary({
            focusLabel: focusPoint ? focusPoint.label : null,
            lat: focusPoint ? focusPoint.lat : null,
            lon: focusPoint ? focusPoint.lon : null,
            nearbyStopCount: nearbyStops.length, nearbyPoiCount: nearbyPois.length,
            areaAlertCounts: countAlerts(areaAlerts),
          })}
          layers={layerRows(LAYERS, activeLayers, focusedLayer)}
          rooms={roomSummaries(loadAssignments(), { confirmedActiveAlert: redAlerts.length > 0 })}
          onToggleLayer={(id) => toggleLayer(id as LayerId)}
          onOpenTab={(tab) => setOpenTab(tab as Parameters<typeof setOpenTab>[0])}
          explore={recordedExplore}
          recordedFocusLines={[
            recordedExplore.focusLine,
            ...focusHistorySummary(focusHistory, new Date()).lines.slice(0, 4),
          ]}
          federation={federationRows({ ...federationCatalog, infraMeasured })}
        />
        <AgiHeadquarters
          confirmedActiveAlert={redAlerts.length > 0}
          onOpenTab={(tab) => setOpenTab(tab as Parameters<typeof setOpenTab>[0])}
        />
        <MeaningStarsLayer />
      </span>
      <button type="button" onClick={openTalk} aria-label="Talk to STAR or any bot full screen"
        className="absolute bottom-[calc(0.5rem+env(safe-area-inset-bottom))] left-[calc(0.5rem+env(safe-area-inset-left))] z-40 flex min-h-[44px] items-center rounded-full border border-[#8B5CFF]/70 bg-[#8B5CFF]/25 px-3 font-mono text-[10px] font-bold text-white backdrop-blur hover:bg-[#8B5CFF]/40">
        <Mic className="mr-1.5 h-4 w-4" aria-hidden /> TALK STAR / BOTS
      </button>
      <p className="pointer-events-none absolute bottom-[calc(0.5rem+env(safe-area-inset-bottom))] left-1/2 z-20 hidden -translate-x-1/2 rounded bg-[#050505]/75 px-2 py-1 font-mono text-[9px] text-[#B8B8B8] lg:block">
        DRAG PAN ANYWHERE · SCROLL/PINCH ZOOM ANYWHERE · CHAT = STAR ORB BOTTOM-RIGHT ↘
      </p>
      {bubblesOn && !talkOpen && (
        <span aria-label="Info bubbles — EXECUTION DISABLED · READ-ONLY OBSERVATION">
          <GlobeDepthBubbles bubbles={bubbles} />
        </span>
      )}
      {!talkOpen && (
        <LivingWorldLayer
          activeLayers={activeLayers} focusedLabel={focusedMeta.label}
          level={mapView.level} zoom={mapView.zoom}
          focusLabel={focusPoint ? focusPoint.label : null}
          activityLog={activityLog}
          onOpenTab={(tab) => setOpenTab(tab as Parameters<typeof setOpenTab>[0])}
          onTalk={openTalk} onCollapse={collapseAll}
          onCinematic={(on) => setViewSel({ cinematic: on })}
          onBubbles={setBubblesOn} confirmedActiveAlert={redAlerts.length > 0}
        />
      )}
      </>)}
      {talkOpen && <BotTalkFullScreen onClose={closeTalk} />}
      {!cleanMap && edges.top && (
        <div className="absolute inset-x-2 top-11 z-30 max-h-[68dvh] space-y-3 overflow-y-auto rounded-xl border border-[#00B7FF]/30 bg-[#050505]/95 p-3 backdrop-blur">
          <GlobeHeader ctx={ctx} />
          <GlobeMapColumnHead ctx={ctx} />
          <GlobeMapViewBar ctx={ctx} />
        </div>
      )}
      {!cleanMap && edges.left && (
        <div className="absolute bottom-11 left-11 top-11 z-30 w-[min(340px,calc(100vw-3.5rem))] space-y-4 overflow-y-auto rounded-xl border border-[#00B7FF]/30 bg-[#050505]/95 p-3 backdrop-blur">
          <GlobeStatusCard ctx={ctx} />
          <GlobeProviderContracts ctx={ctx} />
          <GlobeGoToPlace ctx={ctx} />
        </div>
      )}
      {!cleanMap && edges.right && (
        <div className="absolute bottom-11 right-11 top-11 z-30 w-[min(340px,calc(100vw-3.5rem))] space-y-4 overflow-y-auto rounded-xl border border-[#00B7FF]/30 bg-[#050505]/95 p-3 backdrop-blur">
          <GlobePlaceIntel ctx={ctx} />
          <GlobeWeatherCard ctx={ctx} />
          <GlobeProvenanceCard ctx={ctx} />
          <GlobeCoverageCard ctx={ctx} />
          <GlobeCockpitHealth ctx={ctx} />
          <GlobeActivityCard ctx={ctx} />
        </div>
      )}
      {!cleanMap && edges.bottom && (
        <div className="absolute inset-x-2 bottom-11 z-30 max-h-[68dvh] space-y-3 overflow-y-auto rounded-xl border border-[#00B7FF]/30 bg-[#050505]/95 p-3 backdrop-blur">
          <GlobeTiltBar ctx={ctx} />
          <GlobeCoverageBar ctx={ctx} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {DOMAIN_RADARS.map((radar) => (
          <button
            key={radar.id}
            type="button"
            onClick={() => onSelectWorld?.(radar.world)}
            className="text-left rounded-xl border border-white/10 bg-[#101010] hover:border-[#00B7FF]/60 p-3 transition space-y-1"
          >
            <div className="text-xs font-semibold text-white">{radar.label}</div>
            <div className="text-[10px] font-mono text-[#B8B8B8]">{radar.status}</div>
          </button>
        ))}
      </div>
      <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Train className="h-4 w-4 text-[#00B7FF]" />
            <span>Transitland Stop Departures</span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#151515] border border-white/15 text-[#B8B8B8]">
            {departures.state === 'ok'
              ? 'CONNECTED'
              : departures.state === 'loading'
                ? 'QUERYING…'
                : departures.state === 'error'
                  ? 'QUERY FAILED'
                  : transitQuery.state === 'ok'
                    ? 'READY · SELECT A STOP'
                    : 'UNMEASURED — NOT QUERIED'}
          </span>
        </div>
        <div className="rounded-lg border border-white/10 bg-[#151515] p-3 space-y-1">
          {departures.state === 'ok' && departures.rows.length > 0 ? (
            <>
              <p className="text-xs text-[#B8B8B8]">{departures.message}</p>
              {departures.rows.map((r, i) => (
                <p key={i} className="text-[11px] font-mono text-white/70">{r.time} · {r.label}</p>
              ))}
            </>
          ) : (
            <p className="text-xs text-[#B8B8B8]">
              {departures.state === 'idle'
                ? 'Transitland is reachable through the proxy; departures have not been queried yet. Turn on the Transit layer, load stops, and select a stop — no departures are claimed until then.'
                : departures.message}
            </p>
          )}
          <p className="text-[11px] font-mono text-white/60">
            DEPARTURES: {globeRowsLabel(departures.state, departures.rows.length, 'ROWS')} · PROVIDER: TRANSITLAND VIA PROXY (SCHEDULED FEED DATA)
          </p>
        </div>
      </div>
        </div>
      )}
    </div>
  );

};
