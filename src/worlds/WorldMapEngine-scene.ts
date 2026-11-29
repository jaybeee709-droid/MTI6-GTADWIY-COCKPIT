import { useEffect } from 'react';
import * as THREE from 'three';

import { MTI6_MAP } from '../tokens';
import { buildFloorCanvas } from './WorldMapEngine-floor';
import {
  TILT_FOV_DEG,
  TILT_LAYER_EPS,
  TILT_MIN_PERSP_DEG,
  WORLD,
  halfExtents,
  placePerspCamera,
} from './WorldMapEngine-math';
import { buildNightCanvas } from './WorldMapEngine-night';
import type {
  MapEngineStatus,
  ShadeEntry,
  ThreeRefs,
  TileEntry,
  ViewState,
} from './WorldMapEngine-types';

export interface MapSceneContext {
  glRef: { current: HTMLDivElement | null };
  threeRef: { current: ThreeRefs | null };
  tilesRef: { current: Map<string, TileEntry> };
  shadeRef: { current: Map<string, ShadeEntry> };
  floorMatRef: { current: THREE.MeshBasicMaterial | null };
  nightMeshRef: { current: THREE.Mesh | null };
  nightRef: { current: boolean };
  simTime: number | null;
  setEngineDown: (v: boolean) => void;
  statusRef: { current: MapEngineStatus };
  onStatusChange?: (status: MapEngineStatus) => void;
  viewRef: { current: ViewState };
  sizeRef: { current: { w: number; h: number } };
  tiltRef: { current: number };
  yawRef: { current: number };
}

/** three.js setup (once) + render loop — moved verbatim from WorldMapEngine. */
export function useMapScene(ctx: MapSceneContext): void {
  const {
    glRef,
    threeRef,
    tilesRef,
    shadeRef,
    floorMatRef,
    nightMeshRef,
    nightRef,
    simTime,
    setEngineDown,
    statusRef,
    onStatusChange,
    viewRef,
    sizeRef,
    tiltRef,
    yawRef,
  } = ctx;
  /* ---- three.js setup (once) ---- */
  useEffect(() => {
    const gl = glRef.current;
    if (!gl) return;
    // Capability gate BEFORE touching any canvas: environments with no
    // WebGL interface (jsdom, very old engines) get the honest
    // ENGINE_UNAVAILABLE state without a single context attempt.
    if (typeof window === 'undefined' || !('WebGLRenderingContext' in window)) {
      setEngineDown(true);
      statusRef.current = { ...statusRef.current, base: 'ENGINE_UNAVAILABLE' };
      onStatusChange?.(statusRef.current);
      return;
    }
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      setEngineDown(true);
      statusRef.current = { ...statusRef.current, base: 'ENGINE_UNAVAILABLE' };
      onStatusChange?.(statusRef.current);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    gl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(MTI6_MAP.oceanDeep);
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 1000);
    camera.position.set(0, 0, 100);
    // v239 — the tilt camera is created once beside the
    // orthographic one; the loop positions it per frame.
    const persp = new THREE.PerspectiveCamera(TILT_FOV_DEG, 1, 0.1, 1000);

    // The vector floor.
    const floorCanvas = buildFloorCanvas();
    let floorMat: THREE.MeshBasicMaterial;
    if (floorCanvas) {
      const tex = new THREE.CanvasTexture(floorCanvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      floorMat = new THREE.MeshBasicMaterial({ map: tex });
    } else {
      floorMat = new THREE.MeshBasicMaterial({ color: MTI6_MAP.ocean });
    }
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(WORLD, WORLD), floorMat);
    floor.position.z = 0;
    scene.add(floor);
    floorMatRef.current = floorMat;

    const tileGroup = new THREE.Group();
    scene.add(tileGroup);
    // v222 — hillshade group sits between the floor (z=0) and the
    // raster tiles (z=1): the shade darkens relief without hiding
    // either layer beneath or above it.
    const shadeGroup = new THREE.Group();
    scene.add(shadeGroup);
    // v224 — night plane above the raster (z=1.5): the terminator
    // darkens floor, hillshade and raster alike. DOM markers sit
    // above it and stay lit.
    // v228 — a persisted simulated time drives the first
    // terminator canvas too, not just live time.
    const nightCanvas = buildNightCanvas(new Date(simTime ?? Date.now()));
    if (nightCanvas) {
      const nightTex = new THREE.CanvasTexture(nightCanvas);
      nightTex.colorSpace = THREE.SRGBColorSpace;
      const nightMat = new THREE.MeshBasicMaterial({ map: nightTex, transparent: true, depthWrite: false });
      const nightMesh = new THREE.Mesh(new THREE.PlaneGeometry(WORLD, WORLD), nightMat);
      nightMesh.position.z = 1.5;
      nightMesh.visible = nightRef.current;
      scene.add(nightMesh);
      nightMeshRef.current = nightMesh;
    }
    threeRef.current = { renderer, scene, camera, persp, tileGroup, shadeGroup };

    let raf = 0;
    const loop = () => {
      try {
        const v = viewRef.current;
        const { w, h } = sizeRef.current;
        const tilted = tiltRef.current >= TILT_MIN_PERSP_DEG;
        if (tilted) {
          // v239 — tilt mode: the perspective camera orbits
          // the focus point; the layer stack is re-seated just
          // above the floor, scaled to the camera distance
          // (their absolute z=0.5/1/1.5 offsets belong to the
          // orthographic camera 100 units up).
          const dist = placePerspCamera(persp, v, w, h, tiltRef.current, yawRef.current);
          const eps = dist * TILT_LAYER_EPS;
          tileGroup.position.z = -1 + eps;
          shadeGroup.position.z = -0.5 + eps * 0.5;
          const night = nightMeshRef.current;
          if (night) night.position.z = eps * 1.5;
          renderer.render(scene, persp);
        } else {
          // Top-down: the layer stack back to its absolute seats.
          tileGroup.position.z = 0;
          shadeGroup.position.z = 0;
          const night = nightMeshRef.current;
          if (night) night.position.z = 1.5;
          const { halfW, halfH } = halfExtents(v, w, h);
          camera.left = -halfW;
          camera.right = halfW;
          camera.top = halfH;
          camera.bottom = -halfH;
          camera.position.x = v.cx;
          camera.position.y = v.cy;
          camera.updateProjectionMatrix();
          renderer.render(scene, camera);
        }
      } catch {
        // A renderer that fails mid-flight degrades to the honest
        // ENGINE_UNAVAILABLE state instead of taking the screen down.
        setEngineDown(true);
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      tilesRef.current.forEach((entry) => {
        entry.mesh.geometry.dispose();
        (entry.mesh.material as THREE.MeshBasicMaterial).map?.dispose();
        (entry.mesh.material as THREE.Material).dispose();
      });
      tilesRef.current.clear();
      shadeRef.current.forEach((entry) => {
        entry.mesh.geometry.dispose();
        (entry.mesh.material as THREE.MeshBasicMaterial).map?.dispose();
        (entry.mesh.material as THREE.Material).dispose();
      });
      shadeRef.current.clear();
      floorMat.map?.dispose();
      floorMat.dispose();
      floor.geometry.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === gl) gl.removeChild(renderer.domElement);
      threeRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
