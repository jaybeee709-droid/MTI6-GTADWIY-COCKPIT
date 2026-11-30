/* Local Hands — actions (split from local-hands.ts, Tier A 2026-11-30).
 *
 * local-hands-actions.ts — every function: devices, the scope
 * allowlist, and the command lifecycle (issue / approve / refuse /
 * execute-handoff / companion reports / summaries). Types, storage
 * keys, and the storage helpers live in local-hands-types.ts.
 */
import {
  LOCAL_HANDS_COMMANDS_KEY,
  LOCAL_HANDS_DEVICES_KEY,
  LOCAL_HANDS_SCOPE_KEY,
  MAX_COMMANDS,
  readJson,
  stamp,
  uid,
  writeJson,
  type HandsCommandRequest,
  type HandsExecuteResult,
  type HandsIssueResult,
  type LocalHandsCommand,
  type LocalHandsCommandKind,
  type LocalHandsDevice,
  type LocalHandsPlatform,
  type LocalHandsRefusalReason,
  type LocalHandsScopeEntry,
  type LocalHandsScopeKind,
} from './local-hands-types';

// ---------------------------------------------------------------------------
// Devices
// ---------------------------------------------------------------------------

export function loadHandsDevices(): LocalHandsDevice[] {
  const raw = readJson<unknown>(LOCAL_HANDS_DEVICES_KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (d): d is LocalHandsDevice =>
      !!d && typeof d === 'object' && typeof (d as LocalHandsDevice).id === 'string',
  );
}

function saveHandsDevices(devices: LocalHandsDevice[]): LocalHandsDevice[] {
  writeJson(LOCAL_HANDS_DEVICES_KEY, devices);
  return devices;
}

/** Guess the platform of the device this browser runs on, from
 * the user agent — a label for the record only, never a claim
 * about a companion. */
export function guessThisDevicePlatform(): LocalHandsPlatform {
  try {
    const ua = navigator.userAgent.toLowerCase();
    if (/android/.test(ua)) return 'android';
    if (/iphone|ipad|ipod/.test(ua)) return 'ios';
    if (/windows/.test(ua)) return 'windows';
    if (/mac os/.test(ua)) return 'macos';
    if (/linux/.test(ua)) return 'linux';
  } catch {
    /* no navigator — unknown */
  }
  return 'unknown';
}

export function thisDeviceLabel(): string {
  try {
    const platform = navigator.platform || 'this device';
    return `This device (${platform})`;
  } catch {
    return 'This device';
  }
}

/** Register a device record. The record starts NOT_INSTALLED:
 * registering a device claims nothing about a companion — it
 * only names the device so its hands state can be tracked. */
export function registerHandsDevice(label: string, platform: LocalHandsPlatform): LocalHandsDevice {
  const now = stamp();
  const device: LocalHandsDevice = {
    id: uid(),
    label: label.trim().slice(0, 80) || 'Unnamed device',
    platform,
    state: 'NOT_INSTALLED',
    permissionsGranted: [],
    companionVersion: null,
    registeredAt: now,
    updatedAt: now,
    lastSeenAt: null,
    ownerAttested: true,
  };
  saveHandsDevices([...loadHandsDevices(), device]);
  return device;
}

export function removeHandsDevice(deviceId: string): LocalHandsDevice[] {
  return saveHandsDevices(loadHandsDevices().filter((d) => d.id !== deviceId));
}

/**
 * Owner-attested companion state: the owner taps this in the
 * panel AFTER installing the companion on the device and granting
 * its permissions there. The web page cannot verify either step,
 * so the record stays ownerAttested: true and the panel labels
 * it as such. Passing no permissions records INSTALLED_NO_PERMISSION.
 */
export function markCompanionState(
  deviceId: string,
  permissionsGranted: string[],
  companionVersion: string | null,
): LocalHandsDevice | null {
  const devices = loadHandsDevices();
  const device = devices.find((d) => d.id === deviceId);
  if (!device) return null;
  device.permissionsGranted = permissionsGranted
    .map((p) => p.trim())
    .filter(Boolean)
    .slice(0, 20);
  device.companionVersion = companionVersion ? companionVersion.trim().slice(0, 40) : null;
  device.state =
    device.permissionsGranted.length > 0 ? 'READY' : 'INSTALLED_NO_PERMISSION';
  device.updatedAt = stamp();
  device.ownerAttested = true;
  saveHandsDevices(devices);
  return device;
}

/** Mark a READY device UNREACHABLE (no companion report lately).
 * Only ever set from a real absence of reports — never assumed. */
export function markDeviceUnreachable(deviceId: string): LocalHandsDevice | null {
  const devices = loadHandsDevices();
  const device = devices.find((d) => d.id === deviceId);
  if (!device || device.state !== 'READY') return device ?? null;
  device.state = 'UNREACHABLE';
  device.updatedAt = stamp();
  saveHandsDevices(devices);
  return device;
}

// ---------------------------------------------------------------------------
// Scope allowlist — starts EMPTY. The owner adds what STAR may touch.
// ---------------------------------------------------------------------------

export function loadHandsScope(): LocalHandsScopeEntry[] {
  const raw = readJson<unknown>(LOCAL_HANDS_SCOPE_KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (e): e is LocalHandsScopeEntry =>
      !!e && typeof e === 'object' && typeof (e as LocalHandsScopeEntry).id === 'string',
  );
}

function saveHandsScope(entries: LocalHandsScopeEntry[]): LocalHandsScopeEntry[] {
  writeJson(LOCAL_HANDS_SCOPE_KEY, entries);
  return entries;
}

export function addScopeEntry(
  kind: LocalHandsScopeKind,
  target: string,
): LocalHandsScopeEntry | null {
  const clean = target.trim().slice(0, 120);
  if (!clean) return null;
  const entries = loadHandsScope();
  const existing = entries.find(
    (e) => e.kind === kind && e.target.toLowerCase() === clean.toLowerCase(),
  );
  if (existing) return existing;
  const entry: LocalHandsScopeEntry = { id: uid(), kind, target: clean, addedAt: stamp() };
  saveHandsScope([...entries, entry]);
  return entry;
}

export function removeScopeEntry(entryId: string): LocalHandsScopeEntry[] {
  return saveHandsScope(loadHandsScope().filter((e) => e.id !== entryId));
}

/** Is this command target inside the owner's allowlist? A scope
 * entry matches by kind + target (case-insensitive). A 'tap' or
 * 'type' command is matched against 'action' entries named for
 * the screen/field it targets, plus any 'screen' entry for that
 * screen — the owner allows places, not arbitrary taps. */
export function isInScope(kind: LocalHandsCommandKind, target: string): boolean {
  const entries = loadHandsScope();
  const t = target.trim().toLowerCase();
  if (t === '') return false;
  if (kind === 'open-app') return entries.some((e) => e.kind === 'app' && e.target.toLowerCase() === t);
  if (kind === 'open-screen') return entries.some((e) => e.kind === 'screen' && e.target.toLowerCase() === t);
  if (kind === 'change-setting') return entries.some((e) => e.kind === 'setting' && e.target.toLowerCase() === t);
  // tap / type: allowed only where the owner allowed the screen
  // or an action naming the target.
  return entries.some(
    (e) =>
      (e.kind === 'action' && e.target.toLowerCase() === t) ||
      (e.kind === 'screen' && e.target.toLowerCase() === t),
  );
}

// ---------------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------------

export function loadHandsCommands(): LocalHandsCommand[] {
  const raw = readJson<unknown>(LOCAL_HANDS_COMMANDS_KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (c): c is LocalHandsCommand =>
      !!c && typeof c === 'object' && typeof (c as LocalHandsCommand).id === 'string',
  );
}

function saveHandsCommands(commands: LocalHandsCommand[]): LocalHandsCommand[] {
  writeJson(LOCAL_HANDS_COMMANDS_KEY, commands.slice(0, MAX_COMMANDS));
  return commands;
}

function recordRefusedCommand(
  req: HandsCommandRequest,
  deviceLabel: string,
  reason: LocalHandsRefusalReason,
  detail: string,
): LocalHandsCommand {
  const now = stamp();
  const command: LocalHandsCommand = {
    id: uid(),
    issuedAt: now,
    principal: req.principal,
    targetDeviceId: req.targetDeviceId,
    targetDeviceLabel: deviceLabel,
    kind: req.kind,
    target: req.target.trim().slice(0, 200),
    detail: (req.detail ?? '').trim().slice(0, 500),
    state: 'REFUSED',
    approvedAt: null,
    executedAt: null,
    refusedAt: now,
    refusalReason: reason,
    refusalDetail: detail,
    evidence: [`${now} — REFUSED (${reason}): ${detail}`],
  };
  saveHandsCommands([command, ...loadHandsCommands()]);
  return command;
}

/* Issue a command. Governance order, mirroring bot-browser:
 * valid request → target device exists → target in the scope
 * allowlist. A failure records a REFUSED command with the exact
 * reason — the queue never silently drops a request, and nothing
 * is queued that the owner has not allowed. A valid request lands
 * PENDING and waits for the owner's approval tap; nothing
 * executes here. */
export function issueHandsCommand(req: HandsCommandRequest): HandsIssueResult {
  const device = loadHandsDevices().find((d) => d.id === req.targetDeviceId);
  const deviceLabel = device ? device.label : '(unknown device)';
  if (!req.target || !req.target.trim()) {
    const detail = 'No target — a command needs an app, screen, setting, or tap target to act on.';
    return {
      ok: false,
      command: recordRefusedCommand(req, deviceLabel, 'REFUSED_INVALID', detail),
      reason: 'REFUSED_INVALID',
      detail,
    };
  }
  if (!device) {
    const detail = 'No such device is registered for local hands — register the device in Settings > Devices first.';
    return {
      ok: false,
      command: recordRefusedCommand(req, deviceLabel, 'REFUSED_NO_DEVICE', detail),
      reason: 'REFUSED_NO_DEVICE',
      detail,
    };
  }
  if (!isInScope(req.kind, req.target)) {
    const detail = `Target "${req.target.trim()}" is not in the scope allowlist — the owner adds what STAR may touch in Settings > Devices > Local Hands. The allowlist starts empty.`;
    return {
      ok: false,
      command: recordRefusedCommand(req, deviceLabel, 'REFUSED_OUT_OF_SCOPE', detail),
      reason: 'REFUSED_OUT_OF_SCOPE',
      detail,
    };
  }
  const now = stamp();
  const command: LocalHandsCommand = {
    id: uid(),
    issuedAt: now,
    principal: req.principal,
    targetDeviceId: req.targetDeviceId,
    targetDeviceLabel: device.label,
    kind: req.kind,
    target: req.target.trim().slice(0, 200),
    detail: (req.detail ?? '').trim().slice(0, 500),
    state: 'PENDING',
    approvedAt: null,
    executedAt: null,
    refusedAt: null,
    refusalReason: null,
    refusalDetail: null,
    evidence: [
      `${now} — Issued by ${req.principal} for ${device.label}; PENDING owner approval. Nothing has executed.`,
    ],
  };
  saveHandsCommands([command, ...loadHandsCommands()]);
  return { ok: true, command };
}

/** Owner approves a PENDING command. Approval alone executes
 * nothing — it only moves the command to APPROVED, ready for
 * the handoff step. */
export function approveHandsCommand(commandId: string): LocalHandsCommand | null {
  const commands = loadHandsCommands();
  const command = commands.find((c) => c.id === commandId);
  if (!command || command.state !== 'PENDING') return command ?? null;
  const now = stamp();
  command.state = 'APPROVED';
  command.approvedAt = now;
  command.evidence.push(`${now} — APPROVED by the owner. Not yet handed off; nothing has executed.`);
  saveHandsCommands(commands);
  return command;
}

/** Owner refuses a PENDING (or APPROVED, not yet handed off)
 * command. The reason is recorded verbatim. */
export function refuseHandsCommand(
  commandId: string,
  reason: string,
): LocalHandsCommand | null {
  const commands = loadHandsCommands();
  const command = commands.find((c) => c.id === commandId);
  if (!command || (command.state !== 'PENDING' && command.state !== 'APPROVED'))
    return command ?? null;
  const now = stamp();
  command.state = 'REFUSED';
  command.refusedAt = now;
  command.refusalReason = 'REFUSED_BY_OWNER';
  command.refusalDetail = reason.trim().slice(0, 300) || 'Refused by the owner (no reason given).';
  command.evidence.push(`${now} — REFUSED by the owner: ${command.refusalDetail}`);
  saveHandsCommands(commands);
  return command;
}

/* Hand an APPROVED command to the companion channel. This is the
 * only place a command moves toward execution, and it runs only
 * on an APPROVED command whose device is READY. The web app
 * cannot perform the device action itself, so EXECUTED here
 * records the HANDOFF — "handed to the companion on <device> at
 * <time>, awaiting the companion's execution report" — never a
 * claim that the device acted. The companion's own result is
 * recorded separately by recordCompanionReport() when it arrives.
 * A device that is not READY refuses with the exact reason. */
export function executeApprovedHandsCommand(commandId: string): HandsExecuteResult {
  const commands = loadHandsCommands();
  const command = commands.find((c) => c.id === commandId);
  if (!command) {
    // No record to refuse against — nothing was recorded, and
    // nothing is invented. Callers treat null as "no such command".
    return {
      ok: false,
      command: null,
      reason: 'REFUSED_INVALID',
      detail: 'No such command.',
    };
  }
  if (command.state !== 'APPROVED') {
    const detail =
      command.state === 'PENDING'
        ? 'Command is still PENDING — the owner approves it first; nothing executes without approval.'
        : `Command is ${command.state} — only an APPROVED command can be handed off.`;
    return { ok: false, command, reason: 'REFUSED_INVALID', detail };
  }
  const device = loadHandsDevices().find((d) => d.id === command.targetDeviceId);
  if (!device || device.state !== 'READY') {
    const now = stamp();
    const stateLabel = device ? device.state : 'NOT REGISTERED';
    const detail =
      device && device.state === 'INSTALLED_NO_PERMISSION'
        ? `Device ${device.label} is INSTALLED_NO_PERMISSION — the companion is installed but its permissions are not granted on the device. Grant them on the device first.`
        : device && device.state === 'UNREACHABLE'
          ? `Device ${device.label} is UNREACHABLE — its companion has not reported in. Check the device and the companion.`
          : device
            ? `Device ${device.label} is ${stateLabel} — install the companion on the device and grant its permissions first.`
            : 'Target device is no longer registered — register it in Settings > Devices first.';
    command.state = 'REFUSED';
    command.refusedAt = now;
    command.refusalReason = 'REFUSED_NOT_READY';
    command.refusalDetail = detail;
    command.evidence.push(`${now} — REFUSED (REFUSED_NOT_READY): ${detail}`);
    saveHandsCommands(commands);
    return { ok: false, command, reason: 'REFUSED_NOT_READY', detail };
  }
  const now = stamp();
  command.state = 'EXECUTED';
  command.executedAt = now;
  command.evidence.push(
    `${now} — Handed off to the companion on ${device.label} (handoff record — the web page cannot act on the device itself). Awaiting the companion's execution report; until it arrives, this is a handoff, not proof the device acted.`,
  );
  saveHandsCommands(commands);
  return { ok: true, command };
}

/**
 * Record a companion's execution report for a handed-off
 * command. In this build no transport exists, so this is called
 * only from the design's future heartbeat path — it is here so
 * the record shape is settled before any transport is built.
 * `outcome` is the companion's own word: what it did, or why it
 * could not (NOT_POSSIBLE with the reason — never a fake success).
 */
export function recordCompanionReport(
  commandId: string,
  outcome: string,
  evidence: string,
): LocalHandsCommand | null {
  const commands = loadHandsCommands();
  const command = commands.find((c) => c.id === commandId);
  if (!command) return null;
  command.evidence.push(
    `${stamp()} — Companion report (${outcome}): ${evidence.slice(0, 500)}`,
  );
  saveHandsCommands(commands);
  return command;
}

export function handsSummary(): {
  devices: number;
  ready: number;
  scopeEntries: number;
  pending: number;
  executed: number;
  refused: number;
} {
  const devices = loadHandsDevices();
  const commands = loadHandsCommands();
  return {
    devices: devices.length,
    ready: devices.filter((d) => d.state === 'READY').length,
    scopeEntries: loadHandsScope().length,
    pending: commands.filter((c) => c.state === 'PENDING').length,
    executed: commands.filter((c) => c.state === 'EXECUTED').length,
    refused: commands.filter((c) => c.state === 'REFUSED').length,
  };
}

/** STAR's honest answer about device control, from the real
 * state — used by star-local.ts and the system prompt. */
export function localHandsSummaryText(): string {
  const s = handsSummary();
  const devices = loadHandsDevices();
  const stateLine =
    s.devices === 0
      ? 'no device has a local-hands companion yet — every device reads NOT_INSTALLED until the companion is installed on it and its permissions are granted there'
      : devices
          .map(
            (d) =>
              `${d.label} (${d.platform}): ${d.state}${d.ownerAttested ? ' (owner-attested — the web page cannot verify a companion itself)' : ''}`,
          )
          .join('; ');
  return `From the platform's own records: local hands — the on-device piece that taps, types, opens apps, and changes settings — ${stateLine}. ${s.ready} of ${s.devices} device(s) READY. The scope allowlist holds ${s.scopeEntries} entr${s.scopeEntries === 1 ? 'y' : 'ies'} (it starts empty; STAR can touch nothing until the owner adds it). Command queue: ${s.pending} pending approval, ${s.executed} handed off to a companion, ${s.refused} refused. Every command needs the owner's explicit per-action approval — nothing executes on approval alone in the browser, and the web page cannot act on a device itself: an approved command is handed to the companion on the device, and only the companion's own report proves the device acted. A web page cannot reach outside the browser sandbox, which is why the hands must live on the device. See Settings > Devices > Local Hands.`;
}
