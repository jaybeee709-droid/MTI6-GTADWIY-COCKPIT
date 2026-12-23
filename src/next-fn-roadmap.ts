/* MTI6 Next-Functions Roadmap — Lane B (2026-12-23).
 * The ordered queue AFTER the function-hooks work completed:
 * 32 hooks PRESENT, 5 MISSING/gated (derived below from
 * function-hooks-audit.ts, never hand-counted here).
 *
 * Truth discipline:
 *  - This registry is a PLAN with honest states. It ran NO
 *    probe, made NO network call, connected NOTHING, and
 *    claims no live result. KEY STORED is not connected;
 *    a recorded-live leg is not re-measured until its row runs.
 *  - DONE = finished and on record. NEXT = a lane may start it
 *    without a new ruling. WAITING_OWNER = blocked on Daniel's
 *    tap / secure card / device. GATED = reserved ruling;
 *    gated rows NEVER auto-start, whatever else rolls.
 *  - ownerTapNeeded is explicit per row; a NEXT row that needs
 *    a tap still cannot auto-start until Daniel taps.
 *  - Execution DISABLED everywhere. canExecuteTransaction()
 *    stays false; no signing, sending, or money movement.
 *    Wallet work here is watch-only public address only —
 *    seed phrases and private keys are never collected.
 *  - No credentials, env values, or URLs with keys here.
 * Erasable TS only (Node type-stripping imports it in tests). */
import { functionHooksSummary } from './function-hooks-audit.ts';

export const NEXT_FN_STATUSES = [
  'DONE', 'NEXT', 'WAITING_OWNER', 'GATED',
] as const;
export type NextFnStatus = (typeof NEXT_FN_STATUSES)[number];

export interface NextFnRow {
  id: string;
  order: number;              // 1-based queue position
  label: string;              // plain words, readable at a glance
  status: NextFnStatus;
  ownerTapNeeded: boolean;    // Daniel must tap / approve / supply
  note: string;               // honest state, what is NOT claimed
  evidence: string[];         // repo-relative files behind the row
  execution: 'DISABLED';
}

type In = Omit<NextFnRow, 'execution'>;
const R = (i: In): NextFnRow => ({ ...i, execution: 'DISABLED' });

/** Baseline derived from the hooks audit — not hand-counted. */
const hooks = functionHooksSummary();
export const HOOKS_BASELINE = {
  total: hooks.total,
  present: hooks.present,
  partial: hooks.partial,
  gatedMissing: hooks.missing,
} as const;

export const NEXT_FN_ROADMAP: NextFnRow[] = [
  R({ id: 'hooks-complete', order: 1, status: 'DONE', ownerTapNeeded: false,
    label: 'Function hooks built',
    note: '32 hooks present, 5 missing/gated stay gated; present hook is not a live connection',
    evidence: ['src/function-hooks-audit.ts', 'src/hooks-complete-a.ts',
      'src/hooks-complete-b.ts', 'src/hooks-complete-c.ts'] }),

  R({ id: 'gateway-live-tests', order: 2, status: 'NEXT', ownerTapNeeded: false,
    label: 'Test gateway connections live',
    note: 'Run dated live probes per provider leg; recorded-live legs are not re-measured until this runs, KEY STORED is not connected',
    evidence: ['src/gateway-live-tests.ts', 'src/connection-control-center.ts'] }),

  R({ id: 'dexpaprika-key', order: 3, status: 'WAITING_OWNER', ownerTapNeeded: true,
    label: 'Finish DexPaprika key',
    note: 'Key created but unused/not connected; Netlify storage unverified — Daniel finishes the held sign-in, value never in chat',
    evidence: ['src/free-signup-queue.ts', 'src/api-key-seam-inventory.ts'] }),
  R({ id: 'openaq-key', order: 4, status: 'WAITING_OWNER', ownerTapNeeded: true,
    label: 'Finish OpenAQ key',
    note: 'Password reset / stronger password still open on a secure card; no key stored or connected yet',
    evidence: ['src/free-signup-queue.ts', 'src/api-key-seam-inventory.ts'] }),
  R({ id: 'coinbase-key', order: 5, status: 'WAITING_OWNER', ownerTapNeeded: true,
    label: 'Finish Coinbase key',
    note: 'Email/password route (not Google); account existence unverified, no key stored, no money movement',
    evidence: ['src/free-signup-queue.ts', 'src/wallet-api-key-seams.ts'] }),
  R({ id: 'uphold-key', order: 6, status: 'WAITING_OWNER', ownerTapNeeded: true,
    label: 'Finish Uphold key',
    note: 'Sign-up/key still open; nothing stored or connected, no money movement',
    evidence: ['src/free-signup-queue.ts', 'src/wallet-api-key-seams.ts'] }),
  R({ id: 'tailscale-join', order: 7, status: 'WAITING_OWNER', ownerTapNeeded: true,
    label: 'Join Tailscale',
    note: 'Seam present, NOT_CONNECTED: no join or tailnet measured until Daniel signs in on the device',
    evidence: ['src/wireless-tailscale-adoption.ts', 'src/wireless-device-rpc-seams.ts'] }),

  R({ id: 'preview-unlock', order: 8, status: 'WAITING_OWNER', ownerTapNeeded: true,
    label: 'Unlock the preview',
    note: 'Deploy Preview loads to the owner lock; Daniel unlock-and-approve click is still unproven',
    evidence: ['src/owner-lock.ts', 'src/function-hooks-audit.ts'] }),
  R({ id: 'device-proof', order: 9, status: 'WAITING_OWNER', ownerTapNeeded: true,
    label: 'Prove it on the phone',
    note: 'Galaxy restart persistence and rendered small-screen check are Daniel-device proof, UNMEASURED until he runs them',
    evidence: ['src/hooks/useCockpitDb.ts', 'src/pwa-offline-truth.ts'] }),

  R({ id: 'ci-verify', order: 10, status: 'NEXT', ownerTapNeeded: false,
    label: 'Verify CI is green',
    note: 'Local checks passing is not GitHub CI green; verify the workflow result at the exact head before claiming it',
    evidence: ['src/ci-gate-depth.ts', '.github/workflows/workforce-ci.yml'] }),
  R({ id: 'save-exact-code', order: 11, status: 'WAITING_OWNER', ownerTapNeeded: true,
    label: 'Save the exact code',
    note: 'Exact code to Drive/OneDrive with an email record pointing to it; each leg named done or not done, never "all saved" unverified',
    evidence: ['src/preservation-automation-prep.ts', 'src/preservation-handoff-prep.ts'] }),

  R({ id: 'photoreal-3d', order: 12, status: 'NEXT', ownerTapNeeded: false,
    label: 'Photoreal 3D world',
    note: 'Build lane on development; appearance never changes canonical data, and no live feed is claimed by a prettier render',
    evidence: ['src/cesium-viewer.ts', 'src/mti6-globe-geometry.ts'] }),
  R({ id: 'room-hologram-ar', order: 13, status: 'NEXT', ownerTapNeeded: false,
    label: 'Room hologram AR',
    note: 'After photoreal 3D; device AR capability is UNMEASURED until proven on Daniel hardware, no hologram claimed before then',
    evidence: ['src/living-workspaces.ts', 'src/appearance-modes.ts'] }),

  R({ id: 'workforce-runtime', order: 14, status: 'GATED', ownerTapNeeded: true,
    label: 'Workforce runtime',
    note: 'GATED: workers are design, not a running workforce; runtime/enforcement stay OFF until Daniel rules separately',
    evidence: ['src/workforce-truth.ts', 'src/workforce-roadmap-execution.ts'] }),
  R({ id: 'wallet-watch-only-address', order: 15, status: 'WAITING_OWNER', ownerTapNeeded: true,
    label: 'Wallet watch-only address',
    note: 'Daniel supplies a public address only, watch-only; seed phrases/private keys never collected, no address invented, execution DISABLED',
    evidence: ['src/master-wallet-stack.ts', 'src/reown-walletconnect.ts'] }),

  R({ id: 'ruling-manasseh', order: 16, status: 'GATED', ownerTapNeeded: true,
    label: 'Manasseh name ruling',
    note: 'GATED: Manasseh-canonical vs Dan-kept is unruled by Daniel; leave naming alone until he rules',
    evidence: ['src/principal-aliases.ts', 'src/principal-registry.ts'] }),
  R({ id: 'ruling-runtime', order: 17, status: 'GATED', ownerTapNeeded: true,
    label: 'Runtime ruling',
    note: 'GATED: the ruling itself is Daniel-only and separate from building the workforce runtime row above',
    evidence: ['src/workforce-truth.ts', 'src/decision-board.ts'] }),
  R({ id: 'ruling-dex', order: 18, status: 'GATED', ownerTapNeeded: true,
    label: 'DEX ruling',
    note: 'GATED: coin/contract data stays observation-only; the safety-stopped API/DEX one-shot is not restarted or worked around',
    evidence: ['src/dex-registry.ts', 'src/live-data-dex.ts'] }),
];

export const NEXT_FN_DATE = '2026-12-23';
export const NEXT_FN_EXECUTION = 'DISABLED' as const;

/** Execution stays disabled by design; this roadmap changes nothing. */
export function canExecuteTransaction(): false { return false; }

/** A row may auto-start only as a tap-free NEXT lane.
 *  GATED, WAITING_OWNER, and DONE rows never auto-start. */
export function canAutoStart(row: NextFnRow): boolean {
  return row.status === 'NEXT' && !row.ownerTapNeeded;
}

export interface NextFnSummary {
  total: number;
  done: number; next: number; waitingOwner: number; gated: number;
  ownerTapNeeded: number;
  autoStartable: number;
  hooksPresent: number; hooksGatedMissing: number;
}

/** All counts derived from the rows / hooks audit, none stored. */
export function nextFnSummary(
  rows: NextFnRow[] = NEXT_FN_ROADMAP,
): NextFnSummary {
  const s: NextFnSummary = {
    total: rows.length, done: 0, next: 0, waitingOwner: 0, gated: 0,
    ownerTapNeeded: 0, autoStartable: 0,
    hooksPresent: HOOKS_BASELINE.present,
    hooksGatedMissing: HOOKS_BASELINE.gatedMissing,
  };
  for (const r of rows) {
    if (r.status === 'DONE') s.done += 1;
    else if (r.status === 'NEXT') s.next += 1;
    else if (r.status === 'WAITING_OWNER') s.waitingOwner += 1;
    else s.gated += 1;
    if (r.ownerTapNeeded) s.ownerTapNeeded += 1;
    if (canAutoStart(r)) s.autoStartable += 1;
  }
  return s;
}

/** First NEXT row in queue order, or null when none is queued. */
export function nextUp(rows: NextFnRow[] = NEXT_FN_ROADMAP): NextFnRow | null {
  return [...rows].sort((a, b) => a.order - b.order)
    .find((r) => r.status === 'NEXT') ?? null;
}

export function waitingOnOwner(rows: NextFnRow[] = NEXT_FN_ROADMAP): NextFnRow[] {
  return rows.filter((r) => r.status === 'WAITING_OWNER');
}

export function gatedRows(rows: NextFnRow[] = NEXT_FN_ROADMAP): NextFnRow[] {
  return rows.filter((r) => r.status === 'GATED');
}

/** Honesty validator: returns problems, [] = clean. */
export function nextFnProblems(
  rows: NextFnRow[] = NEXT_FN_ROADMAP,
): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  const orders = new Set<number>();
  for (const r of rows) {
    if (seen.has(r.id)) problems.push(`duplicate id ${r.id}`);
    seen.add(r.id);
    if (orders.has(r.order)) problems.push(`duplicate order ${r.order}`);
    orders.add(r.order);
    if (!NEXT_FN_STATUSES.includes(r.status)) {
      problems.push(`${r.id}: bad status`);
    }
    if (!r.label.trim()) problems.push(`${r.id}: plain label required`);
    if (!r.note.trim()) problems.push(`${r.id}: honest note required`);
    if (!r.evidence.length) problems.push(`${r.id}: no evidence file`);
    if (r.execution !== 'DISABLED') {
      problems.push(`${r.id}: execution must be DISABLED`);
    }
    if ((r.status === 'GATED' || r.status === 'WAITING_OWNER')
      && !r.ownerTapNeeded) {
      problems.push(`${r.id}: ${r.status} must need an owner tap`);
    }
    if (r.status === 'DONE' && r.ownerTapNeeded) {
      problems.push(`${r.id}: DONE cannot still need an owner tap`);
    }
    if (r.status !== 'NEXT' && canAutoStart(r)) {
      problems.push(`${r.id}: ${r.status} must never auto-start`);
    }
    if (r.ownerTapNeeded && canAutoStart(r)) {
      problems.push(`${r.id}: tap-needed row must never auto-start`);
    }
    const blob = JSON.stringify(r);
    if (/sk-[A-Za-z0-9]|Bearer\s+[A-Za-z0-9._-]{12,}|api[_-]?key\s*[:=]\s*\S+/i.test(blob)) {
      problems.push(`${r.id}: credential-shaped value in registry`);
    }
  }
  const sorted = [...orders].sort((a, b) => a - b);
  sorted.forEach((o, i) => {
    if (o !== i + 1) problems.push(`order gap: expected ${i + 1}, got ${o}`);
  });
  if (HOOKS_BASELINE.present + HOOKS_BASELINE.partial
    + HOOKS_BASELINE.gatedMissing !== HOOKS_BASELINE.total) {
    problems.push('hooks baseline counts do not add up');
  }
  if (canExecuteTransaction() !== false) {
    problems.push('canExecuteTransaction must return false');
  }
  return problems;
}
