/* MTI6 device / preview check registry (2026-12-23, lane C).
 *
 * These are the checks only Daniel, or his real device, can prove:
 * preview unlock, Galaxy 360px render, restart persistence, Browser
 * Read APPROVE (shadow), graphics AUTO tier on device, the 6 modes
 * manual override, per-screen settings, and live digital speak.
 *
 * Truth discipline (locked model):
 *  - Every check starts UNMEASURED. UNMEASURED is not 0, not FAIL,
 *    and never PASS. No code in this file can measure a device.
 *  - The classifier marks PASS only from dated evidence input:
 *    a real calendar date (not in the future), a named source
 *    (DANIEL or DEVICE, allowed for that check), and a plain note
 *    saying what was seen. Anything missing -> UNMEASURED.
 *  - FAIL likewise needs dated evidence; a bare "fail", 0, false,
 *    or a missing note is UNMEASURED, not FAIL.
 *  - Old evidence stays PASS/FAIL but is flagged stale so it gets
 *    checked again; it is never silently refreshed.
 *  - Plain labels and big-tap data (56px targets, short tap words)
 *    so Daniel can read and tap each check easily.
 *  - Execution DISABLED. This registry changes no canonical data,
 *    IDs, taxonomy, provenance, verification, financial state,
 *    permissions, authority, routing, or credentials.
 *  - Erasable TS only, no imports, no network, no storage. */

export const DEVICE_CHECKS_DATE = '2026-12-23';
export const DEVICE_CHECKS_EXECUTION = 'DISABLED' as const;
/** Big-tap floor for every check row (above the 48px minimum). */
export const DEVICE_CHECK_TAP_TARGET_PX = 56;
/** Evidence older than this is flagged stale (status unchanged). */
export const DEVICE_CHECK_STALE_AFTER_DAYS = 30;

/** Execution stays disabled by design; this lane changes nothing. */
export function canExecuteTransaction(): false { return false; }

export type DeviceCheckStatus = 'UNMEASURED' | 'PASS' | 'FAIL';
export type DeviceCheckSource = 'DANIEL' | 'DEVICE';

export type DeviceCheckId =
  | 'preview-unlock'
  | 'galaxy-360-render'
  | 'restart-persistence'
  | 'browser-read-approve-shadow'
  | 'graphics-auto-tier-device'
  | 'six-modes-manual-override'
  | 'per-screen-settings'
  | 'live-digital-speak';

export interface DeviceCheckDef {
  id: DeviceCheckId;
  /** Plain label Daniel reads. Short words, no jargon. */
  label: string;
  /** Even shorter words for the big tap row. */
  tapLabel: string;
  tapTargetPx: number;
  /** What to do, in plain steps. */
  steps: readonly string[];
  /** What the evidence note must say was seen. */
  evidenceNeeded: string;
  /** Who can prove it. DANIEL-only checks need Daniel's own tap. */
  allowedSources: readonly DeviceCheckSource[];
  /** Always UNMEASURED in the registry; only evidence classifies. */
  status: 'UNMEASURED';
  execution: 'DISABLED';
}

function def(d: Omit<DeviceCheckDef, 'tapTargetPx' | 'status' | 'execution'>): DeviceCheckDef {
  return Object.freeze({
    ...d,
    steps: Object.freeze([...d.steps]),
    allowedSources: Object.freeze([...d.allowedSources]),
    tapTargetPx: DEVICE_CHECK_TAP_TARGET_PX,
    status: 'UNMEASURED' as const,
    execution: 'DISABLED' as const,
  });
}

export const DEVICE_CHECKS: readonly DeviceCheckDef[] = Object.freeze([
  def({
    id: 'preview-unlock',
    label: 'Preview unlock works',
    tapLabel: 'Unlock preview',
    steps: ['Open the preview link on the phone.', 'Tap unlock.', 'See the home screen open.'],
    evidenceNeeded: 'Note says the preview opened past the lock, and on what phone.',
    allowedSources: ['DANIEL'],
  }),
  def({
    id: 'galaxy-360-render',
    label: 'Galaxy small screen looks right',
    tapLabel: 'Galaxy screen',
    steps: ['Open MTI6 on the Galaxy.', 'Look at home, drawer, and STAR ball.', 'Nothing cut off, nothing sliding sideways.'],
    evidenceNeeded: 'Note says what was seen at 360px wide on the Galaxy, with no cut-off parts.',
    allowedSources: ['DANIEL', 'DEVICE'],
  }),
  def({
    id: 'restart-persistence',
    label: 'Settings stay after restart',
    tapLabel: 'Restart stays',
    steps: ['Change one setting.', 'Close MTI6 fully, then open it again.', 'The setting is still how you left it.'],
    evidenceNeeded: 'Note names the setting changed and that it was still set after reopening.',
    allowedSources: ['DANIEL', 'DEVICE'],
  }),
  def({
    id: 'browser-read-approve-shadow',
    label: 'Browser Read approve tap (shadow)',
    tapLabel: 'Approve tap',
    steps: ['Open Browser Read in the preview.', 'Tap APPROVE.', 'It records the tap only. Nothing is fetched live.'],
    evidenceNeeded: 'Note says Daniel tapped APPROVE and the shadow record showed WOULD_ALLOW.',
    allowedSources: ['DANIEL'],
  }),
  def({
    id: 'graphics-auto-tier-device',
    label: 'Graphics AUTO picks for this phone',
    tapLabel: 'Graphics AUTO',
    steps: ['Open graphics settings.', 'Leave it on AUTO.', 'Read the tier it picked for this phone.'],
    evidenceNeeded: 'Note names the tier picked on the device (LOW, MEDIUM, HIGH, or ULTRA) and the mode shown.',
    allowedSources: ['DANIEL', 'DEVICE'],
  }),
  def({
    id: 'six-modes-manual-override',
    label: 'All 6 looks switch by hand',
    tapLabel: '6 looks switch',
    steps: [
      'Tap each look: ARROWS, REALISTIC, 3D, LIVE DIGITAL, HOLOGRAM, ROBOT / MECH.',
      'Each one shows.',
      'Your pick stays until you change it.',
    ],
    evidenceNeeded: 'Note says all 6 looks were tapped by hand, each showed, and the pick stuck over AUTO.',
    allowedSources: ['DANIEL', 'DEVICE'],
  }),
  def({
    id: 'per-screen-settings',
    label: 'Each screen keeps its own settings',
    tapLabel: 'Screen settings',
    steps: ['Change a setting on one screen.', 'Go to another screen and back.', 'Only the first screen changed.'],
    evidenceNeeded: 'Note names the two screens and the setting that stayed on its own screen.',
    allowedSources: ['DANIEL', 'DEVICE'],
  }),
  def({
    id: 'live-digital-speak',
    label: 'Live digital voice speaks out loud',
    tapLabel: 'Voice speaks',
    steps: ['Pick LIVE DIGITAL.', 'Tap speak.', 'Hear the voice out loud on the phone.'],
    evidenceNeeded: 'Note says the voice was heard out loud on the device, and what it said.',
    allowedSources: ['DANIEL', 'DEVICE'],
  }),
]);

export const DEVICE_CHECK_TRUTH = {
  defaultStatus: 'UNMEASURED',
  passNeedsDatedEvidence: true,
  failNeedsDatedEvidence: true,
  unmeasuredIsZero: false,
  unmeasuredIsPass: false,
  affectsCanonical: false,
  execution: 'DISABLED',
} as const;

export function getDeviceCheck(id: string): DeviceCheckDef | null {
  return DEVICE_CHECKS.find((c) => c.id === id) ?? null;
}

/** Registry self-check: shape problems only, never device state. */
export function validateDeviceChecks(): string[] {
  const bad: string[] = [];
  if (DEVICE_CHECKS.length !== 8) bad.push('checks-not-8');
  if (new Set(DEVICE_CHECKS.map((c) => c.id)).size !== DEVICE_CHECKS.length) bad.push('dup-ids');
  for (const c of DEVICE_CHECKS) {
    if (c.status !== 'UNMEASURED') bad.push(`${c.id}:status-not-unmeasured`);
    if (c.execution !== 'DISABLED') bad.push(`${c.id}:execution-not-disabled`);
    if (c.tapTargetPx < 48) bad.push(`${c.id}:tap-too-small`);
    if (!c.label.trim() || !c.tapLabel.trim()) bad.push(`${c.id}:blank-label`);
    if (c.tapLabel.length > 24) bad.push(`${c.id}:tap-label-too-long`);
    if (c.steps.length === 0 || c.steps.some((s) => !s.trim())) bad.push(`${c.id}:blank-steps`);
    if (!c.evidenceNeeded.trim()) bad.push(`${c.id}:blank-evidence-needed`);
    if (c.allowedSources.length === 0) bad.push(`${c.id}:no-source`);
  }
  if (canExecuteTransaction() !== false) bad.push('execution-enabled');
  return bad;
}

/* ------------------------------------------------------------------ */
/* Evidence + classifier                                               */
/* ------------------------------------------------------------------ */

export interface DeviceCheckEvidence {
  checkId: string;
  outcome: 'PASS' | 'FAIL';
  /** ISO date (YYYY-MM-DD) or datetime the check was seen. */
  date: string;
  source: DeviceCheckSource;
  /** Plain note: what was actually seen. Required. */
  note: string;
  deviceLabel?: string;
}

export interface DeviceCheckResult {
  id: string;
  label: string;
  tapLabel: string;
  tapTargetPx: number;
  status: DeviceCheckStatus;
  /** Plain one-line state for Daniel. Never shows UNMEASURED as 0. */
  plainLine: string;
  reason: string;
  evidenceDate: string | null;
  source: DeviceCheckSource | null;
  note: string | null;
  /** True when dated evidence is old; status is kept, recheck due. */
  stale: boolean;
  execution: 'DISABLED';
}

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/;

/** Real calendar date part of an ISO date/datetime, else null. */
function realDatePart(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const m = DATE_RE.exec(value.trim());
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (m[4] !== undefined && (Number(m[4]) > 23 || Number(m[5]) > 59 || Number(m[6] ?? 0) > 59)) return null;
  const t = Date.UTC(y, mo - 1, d);
  const back = new Date(t);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return null;
  return `${m[1]}-${m[2]}-${m[3]}`;
}

function ageDays(from: string, today: string): number {
  return Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

function unmeasured(check: DeviceCheckDef | null, id: string, reason: string): DeviceCheckResult {
  const label = check?.label ?? 'Unknown check';
  return {
    id, label,
    tapLabel: check?.tapLabel ?? 'Unknown',
    tapTargetPx: check?.tapTargetPx ?? DEVICE_CHECK_TAP_TARGET_PX,
    status: 'UNMEASURED',
    plainLine: `${label}: not checked on device yet`,
    reason, evidenceDate: null, source: null, note: null,
    stale: false, execution: 'DISABLED',
  };
}

/**
 * Classify one check from evidence input. Only dated, sourced,
 * noted evidence can yield PASS or FAIL; everything else (missing,
 * 0, false, a bare word, a bad/future date, the wrong source, a
 * note that is blank) stays UNMEASURED. `today` is injectable so
 * tests are deterministic; it defaults to the real current date.
 */
export function classifyDeviceCheck(
  id: string,
  evidence?: unknown,
  opts?: { today?: string },
): DeviceCheckResult {
  const check = getDeviceCheck(id);
  if (!check) return unmeasured(null, id, 'unknown-check');
  if (evidence === null || evidence === undefined) return unmeasured(check, id, 'no-evidence');
  if (typeof evidence !== 'object') return unmeasured(check, id, 'evidence-not-an-object');
  const e = evidence as Partial<DeviceCheckEvidence>;
  if (e.checkId !== id) return unmeasured(check, id, 'evidence-for-other-check');
  if (e.outcome !== 'PASS' && e.outcome !== 'FAIL') return unmeasured(check, id, 'outcome-not-pass-or-fail');
  if (e.source !== 'DANIEL' && e.source !== 'DEVICE') return unmeasured(check, id, 'source-not-daniel-or-device');
  if (!check.allowedSources.includes(e.source)) return unmeasured(check, id, 'source-not-allowed-for-this-check');
  const date = realDatePart(e.date);
  if (!date) return unmeasured(check, id, 'date-missing-or-not-real');
  const today = realDatePart(opts?.today) ?? new Date().toISOString().slice(0, 10);
  if (date > today) return unmeasured(check, id, 'date-in-future');
  const note = typeof e.note === 'string' ? e.note.trim() : '';
  if (note.length < 3) return unmeasured(check, id, 'note-missing-what-was-seen');

  const stale = ageDays(date, today) > DEVICE_CHECK_STALE_AFTER_DAYS;
  const who = e.source === 'DANIEL' ? 'Daniel saw it' : 'device showed it';
  return {
    id, label: check.label, tapLabel: check.tapLabel, tapTargetPx: check.tapTargetPx,
    status: e.outcome,
    plainLine: `${check.label}: ${e.outcome === 'PASS' ? 'works' : 'does not work'} — ${who} on ${date}${stale ? ' (old, check again)' : ''}`,
    reason: stale ? 'dated-evidence-stale' : 'dated-evidence',
    evidenceDate: date, source: e.source, note, stale, execution: 'DISABLED',
  };
}

export interface DeviceCheckSummary {
  results: DeviceCheckResult[];
  /** Census of the registry classification, not a device claim. */
  passCount: number;
  failCount: number;
  unmeasuredCount: number;
  unknownIds: string[];
  plainLine: string;
  execution: 'DISABLED';
}

/**
 * Classify all 8 checks from a list of evidence. Per check, the
 * latest valid dated evidence wins; on a same-day tie FAIL wins
 * (never let a same-day pass hide a fail). Invalid entries are
 * ignored and never erase a check back to a claimed state — a
 * check with no valid evidence is UNMEASURED.
 */
export function classifyAllDeviceChecks(
  evidenceList?: readonly unknown[] | null,
  opts?: { today?: string },
): DeviceCheckSummary {
  const list = Array.isArray(evidenceList) ? evidenceList : [];
  const unknownIds: string[] = [];
  const best = new Map<string, DeviceCheckResult>();
  for (const item of list) {
    const id = (item as Partial<DeviceCheckEvidence> | null)?.checkId;
    if (typeof id !== 'string' || !getDeviceCheck(id)) {
      if (typeof id === 'string' && !unknownIds.includes(id)) unknownIds.push(id);
      continue;
    }
    const r = classifyDeviceCheck(id, item, opts);
    if (r.status === 'UNMEASURED') continue;
    const prev = best.get(id);
    if (!prev || (r.evidenceDate as string) > (prev.evidenceDate as string)
      || (r.evidenceDate === prev.evidenceDate && r.status === 'FAIL')) {
      best.set(id, r);
    }
  }
  const results = DEVICE_CHECKS.map(
    (c) => best.get(c.id) ?? classifyDeviceCheck(c.id, undefined, opts),
  );
  const passCount = results.filter((r) => r.status === 'PASS').length;
  const failCount = results.filter((r) => r.status === 'FAIL').length;
  const unmeasuredCount = results.filter((r) => r.status === 'UNMEASURED').length;
  const plainLine = unmeasuredCount === results.length
    ? 'Not checked on device yet — every check is UNMEASURED'
    : `${passCount} work, ${failCount} do not work, ${unmeasuredCount} not checked yet`;
  return { results, passCount, failCount, unmeasuredCount, unknownIds, plainLine, execution: 'DISABLED' };
}
