/* AGI bot presenter layer for the 58 Crypto/DEX screens
 * (Daniel + Muse + Copilot twist, 2026-12-12).
 *
 * Every one of the 58 screens gets an embodied bot presenter:
 * STAR supervises (he/him, Daniel's portrait, gem crown, ruby
 * chains); a canonical Tribe principal presents in rotation;
 * an approved Angel stands support on security screens.
 * Rotation is PRESENTATION only — it never assigns a role or
 * task (roles stay owner-assigned records in Bot Operations)
 * and never claims the bot is working this screen live.
 *
 * Visual route, honestly stated (Daniel's AGI direction):
 *  Phase 1 LIVE: embodied illustration + STAR's real portrait,
 *    blinking, expression/talking from real UI state only,
 *    holographic presenter frame, resizable big-screen stage.
 *  Phase 2 PLANNED / NOT_CONNECTED: generated photoreal digital
 *    humans with lip-sync (HeyGen/D-ID/Synthesia-class provider;
 *    no provider connected, no paid signup without Daniel).
 *  Phase 3 PLANNED: MetaHuman-quality body/gesture.
 * Nothing here is claimed photoreal today. Execution stays
 * NOT_CONNECTED for every bot on every screen, every mode. */
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import { WORKSPACE_COVERAGE } from './workspace-coverage-data';
import { TRIBE_PRINCIPALS } from './worlds-data';
import { ANGEL_LOOKS, type BotExpression } from './bot-embodiment';
import { assignedMode, modeRationale, modeSuitable, type WorkspaceMode } from './workspace-modes';
import { workersActiveLine } from './workforce-truth';

export type PresenterKind = 'STAR' | 'TRIBE' | 'ANGEL';

export interface ScreenPresenter {
  workspaceId: string;
  kind: PresenterKind;
  botId: string;
  name: string;
  supportAngelId: string | null;
  supportAngelName: string | null;
  supervisor: 'STAR';
  presentationOnly: true;
}

const STAR_SCREENS = new Set(['home', 'bot-ops']);
const ANGEL_SUPPORT: Record<string, string> = {
  security: 'angel-michael',
  insurance: 'angel-raphael',
  'flash-loans': 'angel-uriel',
  liquidations: 'angel-gabriel',
};

export function presenterFor(workspaceId: string): ScreenPresenter {
  const idx = CRYPTO_WORKSPACES.findIndex((w) => w.id === workspaceId);
  const supportAngelId = ANGEL_SUPPORT[workspaceId] ?? null;
  const supportAngelName = supportAngelId
    ? ANGEL_LOOKS.find((a) => a.id === supportAngelId)?.name ?? null
    : null;
  if (idx < 0 || STAR_SCREENS.has(workspaceId)) {
    return {
      workspaceId, kind: 'STAR', botId: 'star', name: 'STAR',
      supportAngelId, supportAngelName, supervisor: 'STAR', presentationOnly: true,
    };
  }
  const p = TRIBE_PRINCIPALS[idx % TRIBE_PRINCIPALS.length];
  return {
    workspaceId, kind: 'TRIBE', botId: p.id, name: p.displayName,
    supportAngelId, supportAngelName, supervisor: 'STAR', presentationOnly: true,
  };
}

export const AGI_VISUAL_PHASES = [
  { phase: 1, label: 'Embodied illustration + STAR portrait, blink/expression, holographic presenter', state: 'LIVE' },
  { phase: 2, label: 'Generated photoreal digital humans, lip-sync voice', state: 'PLANNED_NOT_CONNECTED' },
  { phase: 3, label: 'MetaHuman-quality body, gesture, multi-avatar meetings', state: 'PLANNED' },
] as const;

/** Expression from real screen state only: gated/record screens
 *  think (waiting on Daniel), automatic observation is idle-
 *  watching, manual high-risk is alert-straight. Talking is
 *  never derived here — only real speech sets it. */
export function presenterExpression(workspaceId: string, mode: WorkspaceMode): BotExpression {
  const w = CRYPTO_WORKSPACES.find((x) => x.id === workspaceId);
  if (w?.gated) return 'thinking';
  if (mode === 'MANUAL' && modeSuitable(workspaceId) && assignedMode(workspaceId) === 'MANUAL')
    return 'alert';
  if (mode === 'MANUAL_BOT_ASSIST') return 'thinking';
  return 'idle';
}

/** Recorded lines only: registry/coverage/mode facts. No live
 *  figures, no activity claims, no profit language. */
export function presenterLines(workspaceId: string, mode: WorkspaceMode, measuredWorkersActive: number | null = null): string[] {
  const w = CRYPTO_WORKSPACES.find((x) => x.id === workspaceId);
  const cov = WORKSPACE_COVERAGE[workspaceId];
  if (!w || !cov) return ['NO_DATA — workspace not in the recorded registry.'];
  const p = presenterFor(workspaceId);
  const lines = [
    `${p.name} presenting ${w.title} — STAR supervises. Presentation rotation only; no role is assigned by this screen.`,
    `Recorded status: ${w.status}${w.gated ? ' · OWNER-GATED seat' : ''} · ladder top ${cov.ladderTop || w.ladderTop} · execution DISABLED.`,
  ];
  if (modeSuitable(workspaceId)) {
    lines.push(`Operating mode: ${mode.replace(/_/g, ' ')} — ${modeRationale(workspaceId)}`);
    lines.push(mode === 'AUTOMATIC'
      ? 'Automatic = observation, practice and preparation only. Never trades, signs or moves funds.'
      : mode === 'MANUAL_BOT_ASSIST'
        ? 'Bot assist prepares OBSERVE → ANALYZE → RECOMMEND → SIMULATE → PREPARE and stops at OWNER APPROVAL.'
        : 'Manual: you drive; panels observe on demand.');
  } else {
    lines.push('No operating mode on this screen — knowledge/gated/record surface; nothing runs on its own.');
  }
  if (cov.botRoles.length)
    lines.push(`Recorded bot role codes: ${cov.botRoles.join(' · ')} — assignments are owner records in Bot Operations; ${workersActiveLine(measuredWorkersActive)}.`);
  if (p.supportAngelName)
    lines.push(`${p.supportAngelName} (Angel, separate registry) stands security support — alerts only when confirmed and active.`);
  lines.push('Visuals Phase 1 illustration (STAR face = Daniel portrait). Photoreal digital-human Phase 2 is PLANNED / NOT_CONNECTED — no provider claimed.');
  return lines;
}

export function presenterLayerViolations(): string[] {
  const bad: string[] = [];
  if (CRYPTO_WORKSPACES.length !== 58) bad.push(`workspaces-${CRYPTO_WORKSPACES.length}-not-58`);
  const tribeIds = new Set(TRIBE_PRINCIPALS.map((p) => p.id));
  const seenTribe = new Set<string>();
  for (const w of CRYPTO_WORKSPACES) {
    const p = presenterFor(w.id);
    if (!p.name || p.supervisor !== 'STAR' || !p.presentationOnly) bad.push(`${w.id}:presenter-shape`);
    if (p.kind === 'TRIBE') {
      if (!tribeIds.has(p.botId)) bad.push(`${w.id}:non-canonical-tribe`);
      seenTribe.add(p.botId);
    }
    if (p.supportAngelId && !ANGEL_LOOKS.some((a) => a.id === p.supportAngelId))
      bad.push(`${w.id}:unapproved-angel`);
    for (const mode of ['AUTOMATIC', 'MANUAL', 'MANUAL_BOT_ASSIST'] as WorkspaceMode[]) {
      const text = presenterLines(w.id, mode).join(' ');
      if (!/execution DISABLED/.test(text)) bad.push(`${w.id}/${mode}:execution-not-disabled`);
      if (/photoreal.*(live|now|active)/i.test(text) && !/PLANNED/.test(text))
        bad.push(`${w.id}/${mode}:photoreal-claim`);
      if (/guaranteed|will profit|auto-?trade/i.test(text)) bad.push(`${w.id}/${mode}:claim`);
    }
  }
  if (seenTribe.size !== 12) bad.push(`tribe-presenters-${seenTribe.size}-not-12`);
  if (AGI_VISUAL_PHASES[0].state !== 'LIVE' || AGI_VISUAL_PHASES[1].state !== 'PLANNED_NOT_CONNECTED')
    bad.push('phase-states');
  return bad;
}
