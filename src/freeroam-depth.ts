// GTADWIY Free Roam depth (owner Dec 19, 2026 evening).
// Businesses + investment signals PREPARE_ONLY, floor plans public /
// procedural CONCEPTUAL where unverified, character switching across
// STAR + Tribes + Angels (own bots only — no tracking people),
// walk/run/ride/fly, minimap compass. CAN_EXECUTE=false.
export const FREEROAM_CAN_EXECUTE = false as const;

export const FREEROAM_CHARACTERS = [
  'STAR','JUDAH','REUBEN','GAD','ASHER','NAPHTALI','MANASSEH','SIMEON',
  'LEVI','ISSACHAR','ZEBULUN','JOSEPH','BENJAMIN',
  'MICHAEL','GABRIEL','RAPHAEL','URIEL','RAGUEL','SARIEL','REMIEL',
] as const;
export type FreeroamCharacter = (typeof FREEROAM_CHARACTERS)[number];

export const FREEROAM_MOVEMENT = [
  { id: 'walk', label: '🚶 Walk', speed: 1 },
  { id: 'run', label: '🏃 Run', speed: 2.5 },
  { id: 'ride', label: '🚗 Ride', speed: 6 },
  { id: 'fly', label: '🛩 Fly', speed: 12 },
] as const;
export type FreeroamMovement = (typeof FREEROAM_MOVEMENT)[number]['id'];

// Own-bot team positions on the conceptual minimap (percent coords).
// These are the owner's bots in the simulation layer, never people.
export const FREEROAM_TEAM_DOTS: Record<FreeroamCharacter, { x: number; y: number; heading: number }> =
  Object.fromEntries(FREEROAM_CHARACTERS.map((c, i) => [c, {
    x: 12 + ((i * 37) % 76), y: 14 + ((i * 53) % 72), heading: (i * 47) % 360,
  }])) as Record<FreeroamCharacter, { x: number; y: number; heading: number }>;

export interface FreeroamBusiness {
  id: string; label: string; kind: string;
  state: 'UNVERIFIED' | 'NOT_CONNECTED';
  investSignal: 'PREPARE_ONLY' | 'NO_DATA';
  note: string;
}
// Business slots surface in place info; specific businesses are
// UNVERIFIED until public-source evidence is recorded — never invented
// as live, investment is a prepare-only checklist, no execution.
export const FREEROAM_BUSINESSES: FreeroamBusiness[] = [
  { id: 'retail', label: 'Retail / shops', kind: 'commerce', state: 'UNVERIFIED', investSignal: 'PREPARE_ONLY', note: 'Public listings queue: verify ownership, footfall, lease before any signal.' },
  { id: 'food', label: 'Food / restaurants', kind: 'hospitality', state: 'UNVERIFIED', investSignal: 'PREPARE_ONLY', note: 'Health grade + reviews from public sources only.' },
  { id: 'property', label: 'Property / buildings', kind: 'real-estate', state: 'NOT_CONNECTED', investSignal: 'NO_DATA', note: 'Public records queue; price/rent NO_DATA until recorded.' },
  { id: 'services', label: 'Services / trades', kind: 'services', state: 'UNVERIFIED', investSignal: 'PREPARE_ONLY', note: 'Licence + public reviews queue.' },
  { id: 'energy', label: 'Energy / charging', kind: 'infrastructure', state: 'UNVERIFIED', investSignal: 'PREPARE_ONLY', note: 'Public permits + grid data queue.' },
  { id: 'logistics', label: 'Logistics / transport', kind: 'transport', state: 'NOT_CONNECTED', investSignal: 'NO_DATA', note: 'Public schedules only; no private tracking.' },
];

export const FREEROAM_INVEST_CHECKLIST = [
  'Verify business exists (public registry)', 'Ownership / licence public record',
  'Revenue evidence — NO_DATA until recorded', 'Risk + downside named',
  'Cap + stop set', 'Owner approves — bots prepare only',
] as const;

// Floor plans: procedural rooms, CONCEPTUAL where unverified. Public
// sources (OSM building outlines, public listings) queue for evidence;
// no scraping social/private sources.
export const FREEROAM_FLOORPLAN = {
  state: 'CONCEPTUAL' as const,
  source: 'Procedural layout — unverified. Public-source evidence queue (OSM/public listings); no social/private scraping.',
  rooms: [
    { id: 'lobby', label: 'Lobby', x: 4, y: 62, w: 34, h: 34 },
    { id: 'main', label: 'Main floor', x: 40, y: 34, w: 56, h: 62 },
    { id: 'office', label: 'Office', x: 4, y: 4, w: 34, h: 28 },
    { id: 'storage', label: 'Storage', x: 40, y: 4, w: 26, h: 28 },
    { id: 'stairs', label: 'Stairs / lift', x: 68, y: 4, w: 28, h: 28 },
    { id: 'exit', label: 'Exit', x: 4, y: 34, w: 34, h: 26 },
  ],
};

export interface FreeroamCommand { id: string; character: string; text: string; state: 'PREPARE_ONLY'; at: string }
const KEY = 'mti6_freeroam_commands_v1';
export function loadFreeroamCommands(s: Storage | null): FreeroamCommand[] {
  try { const p = JSON.parse(s?.getItem(KEY) ?? '[]'); return Array.isArray(p) ? p : []; } catch { return []; }
}
export function recordFreeroamCommand(s: Storage | null, character: string, text: string, now: Date): FreeroamCommand[] {
  const next = [{ id: `cmd-${now.getTime()}`, character, text: text.trim(), state: 'PREPARE_ONLY' as const, at: now.toISOString() },
    ...loadFreeroamCommands(s)].slice(0, 50);
  try { s?.setItem(KEY, JSON.stringify(next)); } catch { /* local only */ }
  return next;
}
export function validateFreeroamDepth(): string[] {
  const e: string[] = [];
  if (FREEROAM_CHARACTERS.length !== 20) e.push('roster 20');
  if (FREEROAM_CHARACTERS[0] !== 'STAR') e.push('STAR default');
  if (FREEROAM_MOVEMENT.length !== 4) e.push('movement 4');
  if (!FREEROAM_BUSINESSES.every((b) => b.investSignal !== 'PREPARE_ONLY' || b.state !== undefined)) e.push('invest prepare');
  if (FREEROAM_FLOORPLAN.state !== 'CONCEPTUAL') e.push('floorplan conceptual');
  return e;
}
