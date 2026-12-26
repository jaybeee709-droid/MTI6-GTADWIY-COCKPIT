/* STAR local brain — intent matchers (split from star-local.ts, Tier A 2026-11-30).
 *
 * star-local-intents.ts — the small per-intent helpers answerLocally
 * dispatches to: handsIssueFromChat (Local Hands commands from chat)
 * and workspaceWhy (§69 — the recorded chain behind a workspace).
 * FROM_RECORDS lives here because every helper below uses it; the
 * router (star-local-core.ts) and the answer builders
 * (star-local-answers.ts) import it from here.
 */
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import { WORKSPACE_COVERAGE } from './workspace-coverage-data';
import { issueHandsCommand, loadHandsDevices } from './local-hands';
import { rpcStarLine } from './rpc-federation';
import { federatedStarLine } from './federated-data';
import { sovereignStarLine } from './sovereign-federation';
import { acquisitionStarLine, compliantCrawlerStarLine } from './data-acquisition';
import { harvesterRotationStarLine } from './bot-harvester-rotation';
import { earningsStarLine } from './earnings-world';
import {
  AGI_DISTRICTS, AGI_DOCTRINE, NEVER_FAKE_WORK_RULE,
  districtSummary, parseShowMeTeamQuery, starShowMeTeamLine,
} from './agi-districts';
import { loadAssignments } from './principal-assignments';

export const FROM_RECORDS = 'From the platform\u2019s own records: ';

// v248 part 2 — Local Hands: STAR issues device commands from chat
// into the PENDING queue only. Nothing executes without the owner's
// per-action approval tap in Settings > Devices. The command's
// target must be in the owner's scope allowlist and its device
// registered; the device's READY state is checked at handoff, not
// at issue — a command may wait PENDING while the owner installs
// the companion.
const HANDS_SCREENS: Record<string, string> = {
  'DEX and CEX World': 'DEX and CEX World',
  globe: 'World Globe',
  'world globe': 'World Globe',
  settings: 'Settings',
  'bot operations': 'Bot Operations',
  opportunities: 'Opportunities',
  earnings: 'Earnings',
  encyclopedia: 'Encyclopedia',
  security: 'Security',
  accounts: 'Accounts',
  positions: 'Positions',
  devices: 'Devices',
};

export function handsIssueFromChat(q: string): string | null {
  const openMatch = q.match(/open\s+(.+?)\s+on my\s+(phone|device|pc|computer|tablet)\b/);
  const tapMatch = q.match(/tap\s+(.+?)\s+on my\s+(phone|device|pc|computer|tablet)\b/);
  const settingMatch = q.match(/change\s+(.+?)\s+on my\s+(phone|device|pc|computer|tablet)\b/);
  const match = openMatch ?? tapMatch ?? settingMatch;
  if (!match) return null;
  const spoken = match[1].trim();
  const devices = loadHandsDevices();
  if (devices.length === 0) {
    return `${FROM_RECORDS}I cannot do that yet — no device has a local-hands companion registered. A web page cannot reach outside the browser sandbox, so the hands must live on the device: install the companion on the device, grant its permissions there, and register it in Settings > Devices > Local Hands first. Nothing was queued.`;
  }
  // If the owner named a device, use it; otherwise the single
  // registered device; more than one unnamed means ask.
  const named = devices.find((d) => q.includes(d.label.toLowerCase()));
  const device = named ?? (devices.length === 1 ? devices[0] : null);
  if (!device) {
    return `${FROM_RECORDS}you have ${devices.length} devices registered for local hands (${devices.map((d) => d.label).join(', ')}) — say which one, e.g. "open ${spoken} on my ${devices[0].label}". Nothing was queued.`;
  }
  let kind: 'open-app' | 'open-screen' | 'tap' | 'change-setting' = 'open-app';
  let target = spoken;
  if (openMatch) {
    const screen = HANDS_SCREENS[spoken.toLowerCase()];
    if (screen) {
      kind = 'open-screen';
      target = screen;
    }
  } else if (tapMatch) {
    kind = 'tap';
  } else {
    kind = 'change-setting';
  }
  const result = issueHandsCommand({
    principal: 'STAR',
    targetDeviceId: device.id,
    kind,
    target,
  });
  if (!result.ok) {
    return `${FROM_RECORDS}that command was refused and recorded: ${result.detail} Nothing was queued, nothing executed.`;
  }
  return `${FROM_RECORDS}queued as PENDING for ${device.label} — "${kind === 'open-screen' ? 'open screen' : kind} ${target}". It waits for your approval in Settings > Devices > Local Hands; nothing executes without your tap, and the device must be READY (companion installed + permissions granted) before the handoff.`;
}

// §69 WHY? for a named workspace: the recorded chain behind what
// the workspace shows, from the registry + coverage records only.
export function workspaceWhy(q: string): string | null {
  if (!/(why|shown|showing|see this)/.test(q)) return null;
  const hit = CRYPTO_WORKSPACES.find((w) => q.includes(w.title.toLowerCase()));
  if (!hit) return null;
  const cov = WORKSPACE_COVERAGE[hit.id];
  if (!cov) return null;
  return `${FROM_RECORDS}${hit.title} is shown because the CW-2 registry records it with status ${hit.status}${hit.gated ? ' (an owner-gated seat)' : ''}. Its content derives one way only: registry record \u2192 CW-1 resolver coverage \u2192 ${cov.majors.length} primary and ${cov.secondaryMajors.length} secondary backbone majors \u2192 their recorded types and strategies. Its ladder tops out at ${cov.ladderTop || hit.ladderTop} and execution is disabled. If a section of it reads empty, that is the record's true state — nothing is filled in.`;
}


/** RPC Federation conversation: STAR answers from the recorded
 *  federation; measured health lives in the workshop probe. */
export function rpcFederationAnswer(q: string): string | null {
  if (!/(rpc|node health|every rpc|rpc federation|rpc health|infrastructure layer)/.test(q)) return null;
  return `${FROM_RECORDS}${rpcStarLine()} Open DEX and CEX World → RPC Infrastructure for the workshop tier rooms and measured probe.`;
}

/** Bot harvester rotation: who harvests what, under STAR. */
export function harvesterRotationAnswer(q: string): string | null {
  if (!/(harvester rotation|bot rotation|who (is )?harvest|which bot|collector (tribe|role|lane)|harvest lane)/.test(q)) return null;
  return `${FROM_RECORDS}${harvesterRotationStarLine()} Live assignments land in each server tick record (Bot Operations \u2192 server runtime); an assignment without an observed outcome reads NO_DATA/QUEUED, never dressed up.`;
}

/** Acquisition: priority queue, vault names, harvesters, archive. */
export function acquisitionAnswer(q: string): string | null {
  if (!/(acquisition|harvester|crawler|scraping policy|key vault|vault registry|archive policy|priority queue|collect(ion)? policy|lawful collect)/.test(q)) return null;
  return `${FROM_RECORDS}${acquisitionStarLine()} ${compliantCrawlerStarLine()} ${harvesterRotationStarLine()}`;
}

/** Earnings World: recorded opportunities only, D4 location law. */
export function earningsAnswer(q: string): string | null {
  if (!/(earnings world|earnings categor|gig economy|side hustle|jobs feed|opportunity collector|how much.*(earn|made)|bots? earn)/.test(q)) return null;
  return `${FROM_RECORDS}${earningsStarLine()} Open Earnings World for the map and recorded opportunities.`;
}

/** Federated Data conversation: STAR answers from the recorded
 *  catalog; live health comes from each leg's verify action. */
export function federatedDataAnswer(q: string): string | null {
  if (!/(federated|sovereign|super fallback|every api|all the apis|coinmarketcap|cmc\b|primary secondary|fallback chain|data architecture|gateway cache|lane health|cache layer|refresh interval)/.test(q)) return null;
  return `${FROM_RECORDS}${federatedStarLine()} ${sovereignStarLine()} Open DEX and CEX World \u2192 RPC Infrastructure for the full catalog, CMC read, and sovereign super fallback.`;
}

/** AGI districts / doctrine conversation (2026-12-13):
 *  "STAR, show me the X team" answers from recorded
 *  assignments only; doctrine questions answer Traditional
 *  AI vs MTI6 AGI World with LIVE vs PLANNED honesty.
 *  Presence is not measured in chat, so it reads UNKNOWN —
 *  the Globe headquarters overlay measures page/server state. */
export function agiDistrictAnswer(q: string): string | null {
  const districtId = parseShowMeTeamQuery(q);
  if (districtId) {
    const assignments = loadAssignments();
    const summary = districtSummary(districtId, {
      assignments: Object.fromEntries(
        Object.entries(assignments).map(([id, a]) => [id, a.currentRole])),
      tasks: Object.fromEntries(
        Object.entries(assignments).map(([id, a]) => [id, a.currentTask])),
      presence: null,
      openTasks: null,
    });
    return `${FROM_RECORDS}${starShowMeTeamLine(summary)} Open World Globe → DISTRICTS for the headquarters overlay (no geographic pins, recorded state only).`;
  }
  if (/(agi operating model|traditional ai|agi world|never fake work|agi districts|globe districts)/.test(q)) {
    const rows = AGI_DOCTRINE.map((r) =>
      `${r.topic} [${r.state}]: Traditional AI — ${r.traditionalAi} MTI6 AGI World — ${r.mti6AgiWorld}`).join(' ');
    return `${FROM_RECORDS}${NEVER_FAKE_WORK_RULE} Districts: ${AGI_DISTRICTS.map((d) => `${d.label} (${d.state})`).join(', ')}. ${rows} Full doctrine: docs/AGI-OPERATING-MODEL.md. Execution DISABLED; UNKNOWN never zero; no single score.`;
  }
  return null;
}
