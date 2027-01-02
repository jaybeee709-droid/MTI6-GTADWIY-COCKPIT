// MTI6 Owner Commands (2027-01-01) — Daniel tells his bots what to do by
// voice, text, or sign language through the camera when he turns it on.
// Extends the sealed Owner Personal Session; does not duplicate it.
// No-leak law: bots see vault existence only, never password or personal
// values. Camera is on only by Daniel, never watching otherwise.
// Execution DISABLED; every row canExecute false; prepare/report only.

import {
  COMPARTMENTS,
  FORBIDDEN_FIELDS,
  botProjection,
  signInAssistDecision,
} from './personal-session';

export type OwnerCommandState =
  | 'READY_IN_PAGE'
  | 'PREPARED'
  | 'NO_DATA'
  | 'NOT_CONNECTED';

export interface OwnerCommandChannel {
  id: string;
  label: string;
  howDanielTurnsItOn: string;
  howItTurnsOff: string;
  whatBotsReceive: string;
  whatBotsNeverReceive: string;
  state: OwnerCommandState;
  canExecute: false;
}

export const OWNER_COMMAND_CHANNELS: OwnerCommandChannel[] = [
  {
    id: 'text',
    label: 'Text commands',
    howDanielTurnsItOn: 'Daniel types in Bot Operations chat; plain words count, no magic phrase',
    howItTurnsOff: 'Daniel stops typing or says stop; nothing listens in the background',
    whatBotsReceive: 'The command text Daniel sent, and nothing else from his phone',
    whatBotsNeverReceive: 'Passwords, personal values, private messages, or anything he did not send',
    state: 'READY_IN_PAGE',
    canExecute: false,
  },
  {
    id: 'voice',
    label: 'Voice commands',
    howDanielTurnsItOn: 'Daniel taps the mic himself; listening starts only on his tap, indicator showing',
    howItTurnsOff: 'Daniel taps stop, says stop, or the command ends; mic closes, no always-listening',
    whatBotsReceive: 'The words of that one command as text, repeated back to Daniel plainly',
    whatBotsNeverReceive: 'Background audio, other people talking, or a stored voiceprint for anyone else',
    state: 'PREPARED',
    canExecute: false,
  },
  {
    id: 'sign-camera',
    label: 'Sign language through camera',
    howDanielTurnsItOn: 'Daniel taps camera on himself; camera opens only on his tap, indicator showing',
    howItTurnsOff: 'Daniel taps camera off, signs stop, or the command ends; camera closes at once',
    whatBotsReceive: 'Hand and pose signs of that one command, turned into plain text for Daniel to confirm',
    whatBotsNeverReceive: 'Watching when off, face recognition, identity checks, room recording, or stored video',
    state: 'NOT_CONNECTED',
    canExecute: false,
  },
];

export interface OwnerCommandStep {
  id: string;
  label: string;
  rule: string;
  canExecute: false;
}

export const OWNER_COMMAND_FLOW: OwnerCommandStep[] = [
  { id: 'receive', label: 'Receive', rule: 'One command at a time from the channel Daniel turned on; nothing captured before or after', canExecute: false },
  { id: 'repeat-back', label: 'Repeat back plain', rule: 'Bots say the command back in one plain line so Daniel hears what they understood', canExecute: false },
  { id: 'classify', label: 'Classify the lane', rule: 'Inside work needs no permission ask; a reserved gate stops and asks Daniel', canExecute: false },
  { id: 'do-inside', label: 'Do inside work', rule: 'Building, sweeping, searching, preparing and reporting happen without asking each step', canExecute: false },
  { id: 'confirm-gate', label: 'Confirm reserved gate', rule: 'Exact screen, one field, one tap by Daniel; bots never tap it for him', canExecute: false },
  { id: 'report', label: 'Report good or not good', rule: 'Plain report of what was done, what is held, and the one next tap if any', canExecute: false },
];

export interface OwnerCommandIntent {
  id: string;
  label: string;
  channels: string;
  gate: string;
  state: OwnerCommandState;
  canExecute: false;
}

export const OWNER_COMMAND_INTENTS: OwnerCommandIntent[] = [
  { id: 'build', label: 'Build the platform', channels: 'voice/text/sign-camera', gate: 'none-inside', state: 'PREPARED', canExecute: false },
  { id: 'sweep-search', label: 'Sweep and search for what we need', channels: 'voice/text/sign-camera', gate: 'none-inside', state: 'PREPARED', canExecute: false },
  { id: 'money-hunt', label: 'Hunt money ways and prepare them', channels: 'voice/text/sign-camera', gate: 'money-signing', state: 'PREPARED', canExecute: false },
  { id: 'status-report', label: 'Tell me where everything stands', channels: 'voice/text/sign-camera', gate: 'none-inside', state: 'PREPARED', canExecute: false },
  { id: 'check-bill', label: 'Check a bill or email and tell me', channels: 'voice/text/sign-camera', gate: 'none-inside', state: 'PREPARED', canExecute: false },
  { id: 'sign-in-assist', label: 'Prepare a sign-in for my tap', channels: 'voice/text/sign-camera', gate: 'passwords', state: 'PREPARED', canExecute: false },
  { id: 'camera-on', label: 'Camera on for sign commands', channels: 'text/voice', gate: 'none-inside', state: 'NOT_CONNECTED', canExecute: false },
  { id: 'camera-off', label: 'Camera off now', channels: 'voice/text/sign-camera', gate: 'none-inside', state: 'NOT_CONNECTED', canExecute: false },
  { id: 'stop', label: 'Stop everything', channels: 'voice/text/sign-camera', gate: 'none-inside', state: 'PREPARED', canExecute: false },
  { id: 'save-handoff', label: 'Save the handoff everywhere', channels: 'voice/text/sign-camera', gate: 'none-inside', state: 'PREPARED', canExecute: false },
];

export interface OwnerCommandGate {
  id: string;
  label: string;
  confirmRule: string;
  canExecute: false;
}

export const OWNER_COMMAND_RESERVED_GATES: OwnerCommandGate[] = [
  { id: 'money-signing', label: 'Money signing', confirmRule: 'Bots prepare the exact trade or payment; Daniel approves and signs himself, every time', canExecute: false },
  { id: 'production', label: 'Production and main', confirmRule: 'No merge to main or production change on a voice, text or sign command alone; Daniel rules it plainly', canExecute: false },
  { id: 'passwords', label: 'Passwords', confirmRule: 'Bots never receive, see, type or store a password; Daniel enters it himself on the exact screen', canExecute: false },
  { id: 'destructive', label: 'Destructive actions', confirmRule: 'Deleting, resetting or overwriting stops for Daniel to confirm the exact item first', canExecute: false },
  { id: 'credentials', label: 'Credentials and keys', confirmRule: 'Key values live in the vault or server only; bots see existence and status, never the value', canExecute: false },
];

export interface OwnerCommandNoLeakRule {
  id: string;
  rule: string;
  canExecute: false;
}

export const OWNER_COMMAND_NO_LEAK: OwnerCommandNoLeakRule[] = [
  { id: 'vault-existence-only', rule: 'Bots see that a vault compartment exists and its status only, never what is inside it', canExecute: false },
  { id: 'never-password-values', rule: 'Bots never see password or personal information values, by any channel, ever', canExecute: false },
  { id: 'no-secret-fields', rule: 'No command, form or record in this module holds a secret field or a personal value', canExecute: false },
  { id: 'camera-daniel-only', rule: 'Camera turns on only by Daniel, indicator showing, and closes the moment he turns it off', canExecute: false },
  { id: 'no-watching-otherwise', rule: 'No watching, listening or recording when a channel is off; no background capture of any kind', canExecute: false },
  { id: 'frames-not-stored', rule: 'Sign-camera frames are read for that one command and discarded; no video is stored or sent out', canExecute: false },
  { id: 'no-face-recognition', rule: 'No facial recognition, no identifying Daniel or anyone else, no tracking people', canExecute: false },
  { id: 'sign-in-tap', rule: 'Sign-in assist is prepare-only on sites Daniel allowlisted, and only after his tap', canExecute: false },
  { id: 'stop-word', rule: 'Stop by voice, text or sign halts the lane at once and closes mic and camera', canExecute: false },
];

export const OWNER_COMMAND_TRUTH = {
  execution: 'DISABLED',
  cameraDefault: 'OFF',
  micDefault: 'OFF',
  watchingWhenOff: 'NEVER',
  botVaultView: 'EXISTENCE_ONLY',
  signRecognitionQuality: 'NO_DATA',
  voiceRecognitionQuality: 'NO_DATA',
  connectedLive: 0,
  note: 'Channels are prepared models, not live connections; quality is NO_DATA until Daniel tests them on his phone and it is measured',
} as const;

/** Reuse the sealed session rules; this module adds no new secret path. */
export const ownerCommandVaultView = botProjection;
export const ownerCommandSignInDecision = signInAssistDecision;
export const ownerCommandForbiddenFields = FORBIDDEN_FIELDS;
export const ownerCommandCompartments = COMPARTMENTS;

export interface OwnerCommandCounts {
  channels: number;
  flowSteps: number;
  intents: number;
  reservedGates: number;
  noLeakRules: number;
  compartments: number;
  forbiddenFields: number;
  censusRows: number;
  connectedLive: number;
  execution: 'DISABLED';
}

export function ownerCommandCounts(): OwnerCommandCounts {
  return {
    channels: OWNER_COMMAND_CHANNELS.length,
    flowSteps: OWNER_COMMAND_FLOW.length,
    intents: OWNER_COMMAND_INTENTS.length,
    reservedGates: OWNER_COMMAND_RESERVED_GATES.length,
    noLeakRules: OWNER_COMMAND_NO_LEAK.length,
    compartments: COMPARTMENTS.length,
    forbiddenFields: FORBIDDEN_FIELDS.length,
    censusRows:
      OWNER_COMMAND_CHANNELS.length +
      OWNER_COMMAND_FLOW.length +
      OWNER_COMMAND_INTENTS.length +
      OWNER_COMMAND_RESERVED_GATES.length +
      OWNER_COMMAND_NO_LEAK.length,
    connectedLive: 0,
    execution: 'DISABLED',
  };
}
