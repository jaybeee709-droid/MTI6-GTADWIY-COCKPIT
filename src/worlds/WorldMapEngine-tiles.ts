import { useEffect } from 'react';
import * as THREE from 'three';

import { WorldData, unprojectLat, type MapBaseStyle } from '../world-data';
import { SETTLE_MS, TILE_CACHE_MAX, TILT_MIN_PERSP_DEG, WORLD, halfExtents } from './WorldMapEngine-math';
import {
  TERRAIN_MAX_ZOOM,
  TERRAIN_TILE_URL,
  decodeTerrariumToHillshade,
} from './WorldMapEngine-terrain';
import type {
  MapEngineStatus,
  MapTerrainMode,
  ShadeEntry,
  ThreeRefs,
  TileEntry,
  ViewState,
} from './WorldMapEngine-types';

export interface MapTilesContext {
  threeRef: { current: ThreeRefs | null };
  tilesRef: { current: Map<string, TileEntry> };
  loadingRef: { current: Set<string> };
  failedRef: { current: Set<string> };
  shadeRef: { current: Map<string, ShadeEntry> };
  shadeLoadingRef: { current: Set<string> };
  shadeFailedRef: { current: Set<string> };
  terrainStateRef: { current: MapEngineStatus['terrain'] };
  statusRef: { current: MapEngineStatus };
  viewRef: { current: ViewState };
  sizeRef: { current: { w: number; h: number } };
  baseStyleRef: { current: MapBaseStyle };
  terrainRef: { current: MapTerrainMode };
  lastBaseStyleRef: { current: MapBaseStyle };
  tiltRef: { current: number };
  nightRef: { current: boolean };
  simTimeRef: { current: number | null };
  cinematicRef: { current: boolean };
  view: ViewState;
  size: { w: number; h: number };
  engineDown: boolean;
  baseStyle: MapBaseStyle;
  terrain: MapTerrainMode;
  onStatusChange?: (status: MapEngineStatus) => void;
}

/** Raster + hillshade tile sync (fetch on SETTLE, viewport only).
 * Owns the settle effect, reportStatus, clearTiles, clearShade,
 * syncTiles and syncShade — moved verbatim from WorldMapEngine. */
export function useMapTiles(ctx: MapTilesContext): void {
  const {
    threeRef,
    tilesRef,
    loadingRef,
    failedRef,
    shadeRef,
    shadeLoadingRef,
    shadeFailedRef,
    terrainStateRef,
    statusRef,
    viewRef,
    sizeRef,
    baseStyleRef,
    terrainRef,
    lastBaseStyleRef,
    tiltRef,
    nightRef,
    simTimeRef,
    cinematicRef,
    view,
    size,
    engineDown,
    baseStyle,
    terrain,
    onStatusChange,
  } = ctx;
  /* ---- tiles: fetch on SETTLE, viewport only ---- */
  useEffect(() => {
    if (engineDown) return;
    const t = setTimeout(() => {
      syncTiles();
      syncShade();
    }, SETTLE_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, size, engineDown, baseStyle, terrain]);

  const reportStatus = (tileZoom: number, nativeTileZoom: number) => {
    let loaded = 0;
    tilesRef.current.forEach((e) => {
      if (e.loaded) loaded += 1;
    });
    let shadeLoaded = 0;
    shadeRef.current.forEach((e) => {
      if (e.loaded) shadeLoaded += 1;
    });
    const next: MapEngineStatus = {
      base: loaded > 0 ? 'RASTER' : 'FLOOR',
      tileZoom,
      tilesLoaded: loaded,
      tilesFailed: failedRef.current.size,
      overZoom: Math.round(viewRef.current.zoom) > nativeTileZoom,
      nativeTileZoom,
      terrain: terrainStateRef.current,
      shadeTiles: shadeLoaded,
      night: nightRef.current,
      simTime: simTimeRef.current,
      cinematic: cinematicRef.current,
    };
    statusRef.current = next;
    onStatusChange?.(next);
  };

  /** Remove every raster tile mesh (source change or floor mode). */
  const clearTiles = () => {
    const three = threeRef.current;
    if (!three) return;
    tilesRef.current.forEach((entry) => {
      three.tileGroup.remove(entry.mesh);
      entry.mesh.geometry.dispose();
      (entry.mesh.material as THREE.MeshBasicMaterial).map?.dispose();
      (entry.mesh.material as THREE.Material).dispose();
    });
    tilesRef.current.clear();
    loadingRef.current.clear();
  };

  /** Remove every hillshade mesh (terrain off, or a view reset). */
  const clearShade = () => {
    const three = threeRef.current;
    if (!three) return;
    shadeRef.current.forEach((entry) => {
      three.shadeGroup.remove(entry.mesh);
      entry.mesh.geometry.dispose();
      (entry.mesh.material as THREE.MeshBasicMaterial).map?.dispose();
      (entry.mesh.material as THREE.Material).dispose();
    });
    shadeRef.current.clear();
    shadeLoadingRef.current.clear();
  };

  const syncTiles = () => {
    const three = threeRef.current;
    if (!three) return;
    const v = viewRef.current;
    const { w, h } = sizeRef.current;
    if (w === 0 || h === 0) return;
    const style = baseStyleRef.current;
    // A source change invalidates the whole raster cache (same
    // z/x/y keys, different imagery) — clear before syncing.
    if (lastBaseStyleRef.current !== style) {
      lastBaseStyleRef.current = style;
      clearTiles();
    }
    const base = WorldData.baseMapStyle(style);
    // Floor mode: no tiles at all — the vector floor is the map.
    if (style === 'floor' || !base.tileUrlTemplate) {
      clearTiles();
      three.tileGroup.visible = false;
      reportStatus(0, 0);
      return;
    }
    three.tileGroup.visible = true;
    const tz = Math.max(0, Math.min(base.maxTileZoom, Math.round(v.zoom)));
    const n = Math.pow(2, tz);
    const tileSize = WORLD / n;
    // v239 — tilted, the visible ground is a trapezoid reaching
    // far past the top-down viewport toward the horizon, so the
    // fetch box grows with the pitch (capped at 3×). The vector
    // floor covers whatever the tiles do not reach.
    const tiltRad = (tiltRef.current * Math.PI) / 180;
    const fetchGrow = tiltRef.current >= TILT_MIN_PERSP_DEG ? Math.min(3, 1 + Math.tan(tiltRad)) : 1;
    const { halfW: hw, halfH: hh } = halfExtents(v, w, h);
    const halfW = hw * fetchGrow;
    const halfH = hh * fetchGrow;

    const txMin = Math.max(0, Math.floor((v.cx - halfW + 180) / tileSize));
    const txMax = Math.min(n - 1, Math.floor((v.cx + halfW + 180) / tileSize));
    const tyMin = Math.max(0, Math.floor((180 - (v.cy + halfH)) / tileSize));
    const tyMax = Math.min(n - 1, Math.floor((180 - (v.cy - halfH)) / tileSize));

    const needed = new Set<string>();
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');

    for (let tx = txMin; tx <= txMax; tx += 1) {
      for (let ty = tyMin; ty <= tyMax; ty += 1) {
        const key = `${tz}/${tx}/${ty}`;
        needed.add(key);
        if (tilesRef.current.has(key) || loadingRef.current.has(key)) continue;
        loadingRef.current.add(key);
        const url = base.tileUrlTemplate
          .replace('{z}', String(tz))
          .replace('{x}', String(tx))
          .replace('{y}', String(ty));
        const mat = new THREE.MeshBasicMaterial({ transparent: false });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(tileSize, tileSize), mat);
        mesh.position.set(-180 + (tx + 0.5) * tileSize, 180 - (ty + 0.5) * tileSize, 1);
        mesh.visible = false;
        three.tileGroup.add(mesh);
        const entry: TileEntry = { mesh, loaded: false };
        tilesRef.current.set(key, entry);
        loader.load(
          url,
          (tex) => {
            loadingRef.current.delete(key);
            tex.colorSpace = THREE.SRGBColorSpace;
            mat.map = tex;
            mat.needsUpdate = true;
            entry.loaded = true;
            mesh.visible = true;
            reportStatus(tz, base.maxTileZoom);
          },
          undefined,
          () => {
            // A failed tile is not an error state: the vector floor
            // shows through, and the status line says FLOOR.
            loadingRef.current.delete(key);
            failedRef.current.add(key);
            three.tileGroup.remove(mesh);
            mesh.geometry.dispose();
            mat.dispose();
            tilesRef.current.delete(key);
            reportStatus(tz, base.maxTileZoom);
          },
        );
      }
    }

    // Evict far-away tiles beyond the cache cap.
    if (tilesRef.current.size > TILE_CACHE_MAX) {
      tilesRef.current.forEach((entry, key) => {
        if (tilesRef.current.size <= TILE_CACHE_MAX) return;
        if (needed.has(key)) return;
        three.tileGroup.remove(entry.mesh);
        entry.mesh.geometry.dispose();
        (entry.mesh.material as THREE.MeshBasicMaterial).map?.dispose();
        (entry.mesh.material as THREE.Material).dispose();
        tilesRef.current.delete(key);
      });
    }
    reportStatus(tz, base.maxTileZoom);
  };

  /* ---- terrain hillshade: fetch on SETTLE, viewport only ---- */
  const syncShade = () => {
    const three = threeRef.current;
    if (!three) return;
    if (terrainRef.current !== 'hillshade') {
      if (shadeRef.current.size > 0) clearShade();
      if (terrainStateRef.current !== 'OFF') {
        terrainStateRef.current = 'OFF';
        reportStatus(Math.round(viewRef.current.zoom), 19);
      }
      return;
    }
    const v = viewRef.current;
    const { w, h } = sizeRef.current;
    if (w === 0 || h === 0) return;
    // Terrarium serves natively to z15; past that the z15 tile is
    // reused at the larger mesh size (over-zoom, labelled).
    const tz = Math.max(0, Math.min(TERRAIN_MAX_ZOOM, Math.round(v.zoom)));
    const n = Math.pow(2, tz);
    const tileSize = WORLD / n;
    const { halfW, halfH } = halfExtents(v, w, h);
    const txMin = Math.max(0, Math.floor((v.cx - halfW + 180) / tileSize));
    const txMax = Math.min(n - 1, Math.floor((v.cx + halfW + 180) / tileSize));
    const tyMin = Math.max(0, Math.floor((180 - (v.cy + halfH)) / tileSize));
    const tyMax = Math.min(n - 1, Math.floor((180 - (v.cy - halfH)) / tileSize));
    // Ground metres per pixel at this tile zoom (equator figure;
    // latitude-corrected per tile row below via the centre lat).
    const latRad = (unprojectLat(v.cy) * Math.PI) / 180;
    const cellSizeM = (40075016 * Math.cos(latRad)) / Math.pow(2, tz + 8);
    const needed = new Set<string>();
    for (let tx = txMin; tx <= txMax; tx += 1) {
      for (let ty = tyMin; ty <= tyMax; ty += 1) {
        const key = `shade/${tz}/${tx}/${ty}`;
        needed.add(key);
        if (shadeRef.current.has(key) || shadeLoadingRef.current.has(key)) continue;
        shadeLoadingRef.current.add(key);
        const url = TERRAIN_TILE_URL.replace('{z}', String(tz)).replace('{x}', String(tx)).replace('{y}', String(ty));
        const mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(tileSize, tileSize), mat);
        mesh.position.set(-180 + (tx + 0.5) * tileSize, 180 - (ty + 0.5) * tileSize, 0.5);
        mesh.visible = false;
        three.shadeGroup.add(mesh);
        const entry: ShadeEntry = { mesh, loaded: false };
        shadeRef.current.set(key, entry);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          shadeLoadingRef.current.delete(key);
          const shadeCanvas = decodeTerrariumToHillshade(img, cellSizeM);
          if (!shadeCanvas) {
            shadeFailedRef.current.add(key);
            three.shadeGroup.remove(mesh);
            mesh.geometry.dispose();
            mat.dispose();
            shadeRef.current.delete(key);
            terrainStateRef.current = 'FAILED';
            reportStatus(Math.round(viewRef.current.zoom), 19);
            return;
          }
          const tex = new THREE.CanvasTexture(shadeCanvas);
          tex.colorSpace = THREE.SRGBColorSpace;
          mat.map = tex;
          mat.needsUpdate = true;
          entry.loaded = true;
          mesh.visible = true;
          terrainStateRef.current = 'HILLSHADE';
          reportStatus(Math.round(viewRef.current.zoom), 19);
        };
        img.onerror = () => {
          shadeLoadingRef.current.delete(key);
          shadeFailedRef.current.add(key);
          three.shadeGroup.remove(mesh);
          mesh.geometry.dispose();
          mat.dispose();
          shadeRef.current.delete(key);
          terrainStateRef.current = 'FAILED';
          reportStatus(Math.round(viewRef.current.zoom), 19);
        };
        if (terrainStateRef.current === 'OFF') terrainStateRef.current = 'LOADING';
        img.src = url;
      }
    }
    if (shadeRef.current.size > TILE_CACHE_MAX) {
      shadeRef.current.forEach((entry, key) => {
        if (shadeRef.current.size <= TILE_CACHE_MAX) return;
        if (needed.has(key)) return;
        three.shadeGroup.remove(entry.mesh);
        entry.mesh.geometry.dispose();
        (entry.mesh.material as THREE.MeshBasicMaterial).map?.dispose();
        (entry.mesh.material as THREE.Material).dispose();
        shadeRef.current.delete(key);
      });
    }
    reportStatus(Math.round(viewRef.current.zoom), 19);
  };
}
