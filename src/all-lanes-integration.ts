/* All safe next lanes integrated (2026-12-23): gateway probes, CI verify,
 * photoreal-3D seam, room-hologram AR seam. Seams built ≠ live/connected.
 * Gated + WAITING_OWNER roadmap rows unchanged, never auto-start. */
import { canExecuteGatewayProbeRun, defaultProbeableIds } from './all-lane-a-gateway-probe-runner.ts';
import { RECORDED_CI_EVIDENCE, ciVerifyGate } from './all-lane-b-ci-verify.ts';
import { validatePhotoreal3d, PHOTOREAL3D_TRUTH } from './all-lane-c-photoreal3d.ts';
import { validateManifest, summarizeManifest, DEFAULT_ASSET_MANIFEST } from './all-lane-c-asset-manifest.ts';
import { validateRoomHologramAr, ROOM_HOLOGRAM_AR_TRUTH } from './all-lane-d-room-hologram-ar.ts';
import { nextFnSummary, gatedRows, waitingOnOwner } from './next-fn-roadmap.ts';

export const ALL_LANES = [
  { id: 'gateway-live-tests', seam: 'BUILT', live: false, note: 'runner built, no real probe run, KEY STORED not connected' },
  { id: 'ci-verify', seam: 'BUILT', live: false, note: 'classifier built, no GitHub evidence recorded, local pass is not green' },
  { id: 'photoreal-3d', seam: 'BUILT', live: false, note: 'readiness/manifest seam, no photoreal asset connected' },
  { id: 'room-hologram-ar', seam: 'BUILT', live: false, note: 'WebXR seam, device UNMEASURED, in-page hologram is not room AR' },
] as const;

export function allLanesSummary() {
  const r = nextFnSummary();
  return {
    lanesBuilt: ALL_LANES.length, liveClaims: 0, execution: 'DISABLED' as const,
    probeableIds: defaultProbeableIds().length,
    recordedCiEvidence: RECORDED_CI_EVIDENCE.length,
    manifestConnected: summarizeManifest(DEFAULT_ASSET_MANIFEST).connected,
    roadmap: r, gated: gatedRows().map((x) => x.id),
    waitingOwner: waitingOnOwner().map((x) => x.id),
  };
}
export function canExecuteAllLanes(): false { return false; }
export function allLanesProblems(): string[] {
  const p: string[] = [];
  if (canExecuteGatewayProbeRun() !== false) p.push('gateway execution');
  if (ciVerifyGate().execution !== 'DISABLED') p.push('ci execution');
  p.push(...validatePhotoreal3d(), ...validateManifest(DEFAULT_ASSET_MANIFEST), ...validateRoomHologramAr());
  if ((PHOTOREAL3D_TRUTH as any).liveFeed === 'CONNECTED') p.push('photoreal live claim');
  if ((ROOM_HOLOGRAM_AR_TRUTH as any).inPageHologramIsRoomAr !== false) p.push('hologram claim');
  const s = allLanesSummary();
  if (s.liveClaims !== 0 || s.manifestConnected !== 0) p.push('live/connected claim');
  if (s.gated.length !== s.roadmap.gated) p.push('gated count');
  return p;
}
