/* Everything enterable + break-in consequences, GTADWIY Free-Roam
 * (owner Dec 26: "Everything is enterable not just buildings houses
 * cars, restaurants churches everywhere and everything u can break
 * in places with the right tools get shot at if the people is like
 * dat maybe not in low crime areas but high yea u liable to get
 * hurt messing with people or there stuff").
 *
 * TRUTH, plain: this is GAME SIMULATION only. Every place, person,
 * area trait, tool, alarm, police response and injury here is
 * simulated. Real crime data, real occupants and real interiors
 * stay NOT_CONNECTED. Tools are game items with stats (skill / time
 * / noise) — this file contains NO real-world break-in instructions
 * and teaches none. Consequences are the point: messing with SIM
 * people or their stuff in a rough SIM area can get the character
 * confronted, shot at, hurt, wanted, fined (fake credits) or jailed
 * (game turns). Public/open places and your own places are legal
 * entry with no consequences. CAN_EXECUTE=false, affectsCanonical=
 * false: nothing here touches real money, data or permissions. */

export const ENTERABLE_EVERYTHING_CAN_EXECUTE = false as const;
export const GAME_SIM_LABEL =
  'GAME SIMULATION — simulated places, people, areas and consequences. Real crime/interior data NOT_CONNECTED.';
export type SimTruth = 'SIMULATED_GAME';
export type RealDataState = 'NOT_CONNECTED';

/* ---- Areas: simulated neighbourhood trait, never real crime data ---- */
export type AreaLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export interface SimArea {
  level: AreaLevel; label: string;
  /** Chance an occupant confronts instead of calling police. */
  confrontChance: number;
  /** Chance a confronting occupant is armed and fires. */
  armedChance: number;
  /** Simulated police response, game minutes (lower = faster). */
  policeMinutes: number;
  note: string;
}
export const SIM_AREAS: SimArea[] = [
  { level: 'LOW', label: '🟢 Low-crime area (SIM)', confrontChance: 0.1, armedChance: 0.05, policeMinutes: 3, note: 'Quiet SIM streets: people mostly call police, police come fast.' },
  { level: 'MEDIUM', label: '🟡 Medium area (SIM)', confrontChance: 0.35, armedChance: 0.25, policeMinutes: 6, note: 'Mixed SIM streets: some people confront, some call.' },
  { level: 'HIGH', label: '🔴 High-crime area (SIM)', confrontChance: 0.65, armedChance: 0.55, policeMinutes: 12, note: 'Rough SIM streets: people protect their stuff, police come slow. You are liable to get hurt.' },
];
export const simArea = (level: AreaLevel): SimArea =>
  SIM_AREAS.find((a) => a.level === level) ?? SIM_AREAS[1];

/* ---- Tools: game items with stats only, no how-to ---- */
export type ToolId = 'none' | 'lockpick' | 'crowbar' | 'bolt-cutters' | 'glass-cutter' | 'slim-jim' | 'ladder' | 'keycard-clone';
export interface GameTool {
  id: ToolId; label: string;
  /** Highest lock level this game tool can beat (0-3). */
  beatsLock: number;
  /** 0 quiet .. 3 loud. Loud draws attention. */
  noise: number;
  /** Game minutes the attempt takes. */
  minutes: number;
  /** Fake-credit shop price in the game. */
  priceCredits: number;
  fits: EntryKind[];
}
export type EntryKind = 'door' | 'window' | 'gate' | 'vehicle-door' | 'hatch' | 'roof';
export const GAME_TOOLS: GameTool[] = [
  { id: 'none', label: '✋ No tool (open / unlocked only)', beatsLock: 0, noise: 0, minutes: 1, priceCredits: 0, fits: ['door', 'window', 'gate', 'vehicle-door', 'hatch', 'roof'] },
  { id: 'lockpick', label: '🗝️ Lockpick set (game)', beatsLock: 2, noise: 0, minutes: 4, priceCredits: 250, fits: ['door', 'gate'] },
  { id: 'crowbar', label: '🔧 Crowbar (game)', beatsLock: 2, noise: 3, minutes: 2, priceCredits: 120, fits: ['door', 'window', 'gate', 'hatch'] },
  { id: 'bolt-cutters', label: '✂️ Bolt cutters (game)', beatsLock: 2, noise: 1, minutes: 2, priceCredits: 180, fits: ['gate'] },
  { id: 'glass-cutter', label: '💎 Glass cutter (game)', beatsLock: 1, noise: 1, minutes: 3, priceCredits: 200, fits: ['window'] },
  { id: 'slim-jim', label: '🚗 Slim jim (game)', beatsLock: 2, noise: 0, minutes: 3, priceCredits: 150, fits: ['vehicle-door'] },
  { id: 'ladder', label: '🪜 Ladder (game)', beatsLock: 1, noise: 1, minutes: 3, priceCredits: 90, fits: ['roof', 'window'] },
  { id: 'keycard-clone', label: '💳 Keycard cloner (game)', beatsLock: 3, noise: 0, minutes: 2, priceCredits: 900, fits: ['door'] },
];
export const gameTool = (id: ToolId): GameTool =>
  GAME_TOOLS.find((t) => t.id === id) ?? GAME_TOOLS[0];

/* ---- Places: everything enterable ---- */
export interface EntryPoint {
  id: string; label: string; kind: EntryKind;
  /** 0 open/unlocked, 1 weak, 2 standard, 3 strong. */
  lockLevel: number;
  /** Public/open or yours: legal entry, no break-in, no consequences. */
  legal: boolean;
}
export interface EnterablePlace {
  id: string; label: string;
  category: 'home' | 'vehicle' | 'food' | 'worship' | 'shop' | 'public' | 'work' | 'outdoor';
  rooms: string[];
  entries: EntryPoint[];
  /** Simulated occupants usually inside (0-1 chance someone is in). */
  occupiedChance: number;
  /** Alarm fitted (SIM): loud entry or forced door can trip it. */
  alarm: boolean;
  truth: SimTruth; realData: RealDataState;
  note: string;
}
const P = (p: Omit<EnterablePlace, 'truth' | 'realData'>): EnterablePlace =>
  ({ ...p, truth: 'SIMULATED_GAME', realData: 'NOT_CONNECTED' });
const E = (id: string, label: string, kind: EntryKind, lockLevel: number, legal = false): EntryPoint =>
  ({ id, label, kind, lockLevel, legal });

export const ENTERABLE_PLACES: EnterablePlace[] = [
  P({ id: 'house', label: '🏠 House', category: 'home', rooms: ['Living room', 'Kitchen', 'Bedroom', 'Bathroom', 'Garage'], occupiedChance: 0.7, alarm: true, note: 'Somebody’s SIM home — occupants protect it.', entries: [E('front', 'Front door', 'door', 2), E('back', 'Back door', 'door', 1), E('window', 'Side window', 'window', 1)] }),
  P({ id: 'apartment', label: '🏢 Apartment', category: 'home', rooms: ['Hall', 'Living room', 'Bedroom', 'Kitchen'], occupiedChance: 0.65, alarm: false, note: 'SIM neighbours hear loud entries.', entries: [E('front', 'Apartment door', 'door', 2), E('window', 'Balcony window', 'window', 1), E('roof', 'Roof hatch', 'roof', 2)] }),
  P({ id: 'trailer', label: '🚐 Trailer', category: 'home', rooms: ['Living space', 'Kitchenette', 'Bed nook'], occupiedChance: 0.6, alarm: false, note: 'Thin SIM walls — noise carries.', entries: [E('front', 'Trailer door', 'door', 1), E('window', 'Small window', 'window', 1)] }),
  P({ id: 'car', label: '🚗 Car', category: 'vehicle', rooms: ['Driver seat', 'Passenger seat', 'Back seat', 'Trunk'], occupiedChance: 0.15, alarm: true, note: 'SIM car alarm is loud.', entries: [E('driver', 'Driver door', 'vehicle-door', 2), E('window', 'Side window', 'window', 1)] }),
  P({ id: 'truck', label: '🛻 Truck', category: 'vehicle', rooms: ['Cab', 'Truck bed', 'Toolbox'], occupiedChance: 0.15, alarm: true, note: 'SIM work truck, tools in the back.', entries: [E('driver', 'Cab door', 'vehicle-door', 2), E('hatch', 'Toolbox hatch', 'hatch', 1)] }),
  P({ id: 'boat', label: '⛵ Boat', category: 'vehicle', rooms: ['Deck', 'Cabin', 'Helm'], occupiedChance: 0.25, alarm: false, note: 'SIM marina neighbours watch the docks.', entries: [E('gate', 'Dock gate', 'gate', 1), E('hatch', 'Cabin hatch', 'hatch', 2)] }),
  P({ id: 'plane', label: '✈️ Small plane', category: 'vehicle', rooms: ['Cockpit', 'Cabin', 'Cargo hold'], occupiedChance: 0.1, alarm: true, note: 'SIM airfield security patrols.', entries: [E('door', 'Cabin door', 'vehicle-door', 2), E('hatch', 'Cargo hatch', 'hatch', 2)] }),
  P({ id: 'restaurant', label: '🍽️ Restaurant', category: 'food', rooms: ['Dining room', 'Kitchen', 'Office', 'Storage'], occupiedChance: 0.8, alarm: true, note: 'Open hours = legal entry. After hours is a break-in.', entries: [E('front', 'Front door (open hours)', 'door', 0, true), E('back', 'Kitchen back door', 'door', 2), E('window', 'Side window', 'window', 1)] }),
  P({ id: 'church', label: '⛪ Church', category: 'worship', rooms: ['Nave', 'Hall', 'Office', 'Choir loft'], occupiedChance: 0.4, alarm: false, note: 'Doors open for services = legal entry. Locked office is not.', entries: [E('front', 'Main doors (service hours)', 'door', 0, true), E('side', 'Side door', 'door', 1), E('window', 'Stained window', 'window', 1)] }),
  P({ id: 'shop', label: '🏪 Shop', category: 'shop', rooms: ['Sales floor', 'Stockroom', 'Office'], occupiedChance: 0.75, alarm: true, note: 'Open = legal. After hours the alarm and SIM owner matter.', entries: [E('front', 'Front door (open hours)', 'door', 0, true), E('back', 'Stockroom door', 'door', 2), E('roof', 'Roof hatch', 'roof', 2)] }),
  P({ id: 'school', label: '🏫 School', category: 'public', rooms: ['Lobby', 'Classroom', 'Gym', 'Office'], occupiedChance: 0.5, alarm: true, note: 'SIM staff and cameras after hours.', entries: [E('front', 'Main doors (school hours)', 'door', 0, true), E('side', 'Side door', 'door', 2), E('window', 'Classroom window', 'window', 1)] }),
  P({ id: 'hospital', label: '🏥 Hospital', category: 'public', rooms: ['Lobby', 'Ward', 'Pharmacy', 'Office'], occupiedChance: 0.9, alarm: true, note: 'Lobby is public; locked wards are not.', entries: [E('front', 'Lobby doors (public)', 'door', 0, true), E('ward', 'Ward door', 'door', 3), E('hatch', 'Service hatch', 'hatch', 2)] }),
  P({ id: 'warehouse', label: '🏭 Warehouse', category: 'work', rooms: ['Loading bay', 'Storage aisles', 'Office'], occupiedChance: 0.35, alarm: true, note: 'SIM guard dog territory in rough areas.', entries: [E('gate', 'Yard gate', 'gate', 2), E('door', 'Office door', 'door', 2), E('roof', 'Roof hatch', 'roof', 1)] }),
  P({ id: 'garage', label: '🔩 Garage / auto shop', category: 'work', rooms: ['Workshop', 'Office', 'Parts store'], occupiedChance: 0.45, alarm: true, note: 'SIM mechanics keep tools — and tempers.', entries: [E('front', 'Shop door (open hours)', 'door', 0, true), E('gate', 'Yard gate', 'gate', 2), E('window', 'Back window', 'window', 1)] }),
  P({ id: 'campground', label: '🏕️ Campground', category: 'outdoor', rooms: ['Sites loop', 'Bathhouse', 'Office'], occupiedChance: 0.5, alarm: false, note: 'Open grounds; other people’s tents are their stuff.', entries: [E('gate', 'Camp gate (open)', 'gate', 0, true), E('office', 'Office door', 'door', 1)] }),
  P({ id: 'own-home', label: '🔑 Your own home (game)', category: 'home', rooms: ['Living room', 'Kitchen', 'Bedroom'], occupiedChance: 0, alarm: false, note: 'Yours — legal entry, no consequences.', entries: [E('front', 'Your front door', 'door', 0, true)] }),
];
export const enterablePlace = (id: string): EnterablePlace | null =>
  ENTERABLE_PLACES.find((p) => p.id === id) ?? null;

/* ---- Player state (game only, fake credits) ---- */
export interface PlayerState {
  health: number;        // 0-100
  wanted: number;        // 0-5 stars
  credits: number;       // fake game credits
  jailTurns: number;     // >0 = locked up, turns left
  insidePlaceId: string | null;
  room: string | null;
  affectsCanonical: false;
}
export const NEW_PLAYER: PlayerState = {
  health: 100, wanted: 0, credits: 500, jailTurns: 0,
  insidePlaceId: null, room: null, affectsCanonical: false,
};

/* Deterministic seeded roll: same inputs, same outcome — tests and
 * replays agree, no Math.random. */
export function simRoll(seedText: string): number {
  let h = 2166136261;
  for (let i = 0; i < seedText.length; i++) { h ^= seedText.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 10000) / 10000;
}

export type EntryOutcome =
  | 'LEGAL_ENTRY' | 'ENTERED_QUIET' | 'ENTERED_ALARM' | 'FAILED_LOCK'
  | 'SPOTTED_POLICE' | 'CONFRONTED' | 'SHOT_AT' | 'CAUGHT_JAIL';
export interface EntryResult {
  outcome: EntryOutcome;
  entered: boolean;
  player: PlayerState;
  headline: string;
  detail: string;
  truth: SimTruth;
}

/** Attempt to enter a place. Legal entry always works clean.
 * Forced entry: tool must fit + beat the lock; noise/alarm/area/
 * occupants decide consequences. High-crime SIM areas: occupants
 * confront and may shoot — health drops, flee or fall. Police
 * arrival adds wanted stars, a fake-credit fine, or jail turns. */
export function attemptEntry(
  player: PlayerState, place: EnterablePlace, entry: EntryPoint,
  tool: GameTool, area: SimArea, attemptNo: number,
): EntryResult {
  const base = { truth: 'SIMULATED_GAME' as const };
  if (player.jailTurns > 0) {
    return { ...base, outcome: 'CAUGHT_JAIL', entered: false, player,
      headline: '🔒 You are locked up (game).',
      detail: `${player.jailTurns} jail turn(s) left. Wait it out.` };
  }
  if (entry.legal || entry.lockLevel === 0) {
    return { ...base, outcome: 'LEGAL_ENTRY', entered: true,
      player: { ...player, insidePlaceId: place.id, room: place.rooms[0] },
      headline: `🚪 You walked into the ${place.label} — legal entry.`,
      detail: 'Open/public or yours. No break-in, no consequences.' };
  }
  if (!tool.fits.includes(entry.kind) || tool.beatsLock < entry.lockLevel) {
    return { ...base, outcome: 'FAILED_LOCK', entered: false, player,
      headline: `🔒 The ${entry.label} held.`,
      detail: tool.id === 'none'
        ? 'Locked — you need the right game tool for this entry.'
        : `${tool.label} cannot beat a level-${entry.lockLevel} ${entry.kind} lock in the game. Try another tool or entry.` };
  }
  const key = `${place.id}|${entry.id}|${tool.id}|${area.level}|${attemptNo}`;
  const occupied = simRoll(`${key}|occupied`) < place.occupiedChance;
  const alarmTripped = place.alarm && (tool.noise >= 2 || simRoll(`${key}|alarm`) < 0.35);
  const attention = Math.min(0.95,
    0.12 + tool.noise * 0.18 + (alarmTripped ? 0.35 : 0)
    + (area.level === 'LOW' ? 0.15 : area.level === 'HIGH' ? -0.05 : 0));
  const noticed = simRoll(`${key}|noticed`) < attention;

  if (occupied && noticed && simRoll(`${key}|confront`) < area.confrontChance) {
    if (simRoll(`${key}|armed`) < area.armedChance) {
      const damage = 15 + Math.floor(simRoll(`${key}|damage`) * 30);
      const health = Math.max(0, player.health - damage);
      const down = health <= 0;
      return { ...base, outcome: 'SHOT_AT', entered: false,
        player: { ...player, health: down ? 50 : health,
          wanted: Math.min(5, player.wanted + 2),
          credits: down ? Math.max(0, player.credits - 200) : player.credits,
          insidePlaceId: null, room: null },
        headline: down
          ? '💥 Shot and down — you wake at the SIM hospital.'
          : '💥 Shot at! The SIM occupant fired — you ran hurt.',
        detail: down
          ? `Messing with people’s stuff in a ${area.level.toLowerCase()}-crime SIM area got you hurt bad. Hospital patched you to 50 health, fake bill 200 credits, wanted +2.`
          : `−${damage} health. In a ${area.level.toLowerCase()}-crime SIM area people protect their stuff. Wanted +2 — lie low or pay the fine.` };
    }
    return { ...base, outcome: 'CONFRONTED', entered: false,
      player: { ...player, health: Math.max(0, player.health - 8),
        wanted: Math.min(5, player.wanted + 1), insidePlaceId: null, room: null },
      headline: '✊ Confronted! The SIM occupant chased you off.',
      detail: '−8 health from the scuffle, wanted +1. They called it in.' };
  }
  if (noticed && simRoll(`${key}|police`) < (area.policeMinutes <= 3 ? 0.65 : area.policeMinutes <= 6 ? 0.45 : 0.25)) {
    const fine = 100 + player.wanted * 100;
    const jail = player.wanted >= 3;
    return { ...base, outcome: jail ? 'CAUGHT_JAIL' : 'SPOTTED_POLICE', entered: false,
      player: { ...player, wanted: jail ? 0 : Math.min(5, player.wanted + 1),
        credits: Math.max(0, player.credits - fine),
        jailTurns: jail ? 3 : player.jailTurns, insidePlaceId: null, room: null },
      headline: jail ? '🚔 Caught — jail time (game).' : '🚔 Spotted — SIM police stopped you.',
      detail: jail
        ? `Too wanted. 3 jail turns, fake fine ${fine} credits, wanted cleared.`
        : `Fake fine ${fine} credits, wanted +1. Police took ~${area.policeMinutes} game minutes in this SIM area.` };
  }
  return { ...base,
    outcome: alarmTripped ? 'ENTERED_ALARM' : 'ENTERED_QUIET', entered: true,
    player: { ...player, insidePlaceId: place.id, room: place.rooms[0],
      wanted: alarmTripped ? Math.min(5, player.wanted + 1) : player.wanted },
    headline: alarmTripped
      ? `🚨 You got into the ${place.label} — alarm tripped!`
      : `🤫 You slipped into the ${place.label} quiet.`,
    detail: alarmTripped
      ? 'Wanted +1. Look around fast, then get out — police are coming in game time.'
      : occupied
        ? 'Someone is inside (SIM) and has not noticed — yet. Tread soft.'
        : 'Nobody inside (SIM). Look around, then leave clean.' };
}

/** Move room to room inside; leaving clears the inside state. */
export function moveInside(player: PlayerState, place: EnterablePlace, room: string): PlayerState {
  if (player.insidePlaceId !== place.id || !place.rooms.includes(room)) return player;
  return { ...player, room };
}
export function leavePlace(player: PlayerState): PlayerState {
  return { ...player, insidePlaceId: null, room: null };
}
/** Lie low / rest: wanted cools, health recovers, jail turns pass. */
export function restTurn(player: PlayerState): PlayerState {
  return { ...player,
    health: Math.min(100, player.health + 20),
    wanted: Math.max(0, player.wanted - 1),
    jailTurns: Math.max(0, player.jailTurns - 1),
    insidePlaceId: null, room: null };
}
/** Pay the fake fine to clear wanted stars. */
export function payFine(player: PlayerState): PlayerState {
  const fine = player.wanted * 150;
  if (player.wanted === 0 || player.credits < fine) return player;
  return { ...player, credits: player.credits - fine, wanted: 0 };
}

export const PLAYER_KEY = 'mti6.enterable-everything.v1';
export function sanitizePlayer(raw: unknown): PlayerState {
  const r = (raw ?? {}) as Partial<PlayerState>;
  const num = (v: unknown, lo: number, hi: number, dflt: number) =>
    typeof v === 'number' && Number.isFinite(v)
      ? Math.min(hi, Math.max(lo, Math.floor(v))) : dflt;
  return {
    health: num(r.health, 0, 100, 100),
    wanted: num(r.wanted, 0, 5, 0),
    credits: num(r.credits, 0, 1000000, 500),
    jailTurns: num(r.jailTurns, 0, 99, 0),
    insidePlaceId: typeof r.insidePlaceId === 'string'
      && enterablePlace(r.insidePlaceId) ? r.insidePlaceId : null,
    room: typeof r.room === 'string' ? r.room.slice(0, 60) : null,
    affectsCanonical: false,
  };
}
export function loadPlayer(storage?: Pick<Storage, 'getItem'> | null): PlayerState {
  try {
    const s = storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    return sanitizePlayer(JSON.parse(s?.getItem(PLAYER_KEY) ?? 'null'));
  } catch { return sanitizePlayer(null); }
}
export function savePlayer(
  player: PlayerState,
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null,
): PlayerState {
  const clean = sanitizePlayer(player);
  try {
    const s = storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    s?.setItem(PLAYER_KEY, JSON.stringify(clean));
  } catch { /* keep in-memory */ }
  return clean;
}

/** Honesty guard: simulation must never pose as real data, real
 * crime stats, or executable action. Empty = ok. */
export function enterableEverythingViolations(): string[] {
  const v: string[] = [];
  if (ENTERABLE_EVERYTHING_CAN_EXECUTE !== false) v.push('execute-not-disabled');
  if (!GAME_SIM_LABEL.includes('SIMULATION') || !GAME_SIM_LABEL.includes('NOT_CONNECTED')) {
    v.push('label-not-honest');
  }
  for (const p of ENTERABLE_PLACES) {
    if (p.truth !== 'SIMULATED_GAME') v.push(`${p.id}:truth`);
    if (p.realData !== 'NOT_CONNECTED') v.push(`${p.id}:real-data-claimed`);
    if (p.rooms.length === 0 || p.entries.length === 0) v.push(`${p.id}:not-enterable`);
  }
  const cats = new Set(ENTERABLE_PLACES.map((p) => p.category));
  for (const c of ['home', 'vehicle', 'food', 'worship', 'shop', 'public', 'work', 'outdoor'] as const) {
    if (!cats.has(c)) v.push(`missing-category:${c}`);
  }
  const low = simArea('LOW'); const high = simArea('HIGH');
  if (!(high.confrontChance > low.confrontChance && high.armedChance > low.armedChance)) {
    v.push('area-consequences-not-ordered');
  }
  return v;
}
