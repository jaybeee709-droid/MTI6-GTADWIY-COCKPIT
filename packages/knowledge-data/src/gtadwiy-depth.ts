// GTADWIY Free Roam depth (owner Dec 14-15, 2026) — districts,
// checkpoint quests, enterable building panels, STAR roaming visual.
//
// Honesty law: districts and buildings are derived from RECORDED
// cockpit data only — the 25 real cockpit screens grouped into
// districts, each screen a building whose interior PANEL is the real
// recorded cockpit screen. 3D interiors, shopping, simulated travel
// and avatar presence do not exist and stay NOT_CONNECTED /
// CONSTRUCTION, labelled. Quest progress comes only from recorded
// local actions (district visits, building-panel entries, saved
// checkpoints) — empty means empty, nothing is seeded, no XP or
// earnings figures are invented. STAR roaming is a visual
// representation of recorded operations, positioned from the latest
// recorded activity; live telemetry is NOT_CONNECTED. CAN_EXECUTE
// stays false platform-wide; entering a building navigates the
// cockpit, it never executes anything.

export const GTADWIY_PROGRESS_KEY = 'mti6_gtadwiy_progress_v1';
export const GTADWIY_DEPTH_CHECKED = '2026-12-15';

// --- Districts from recorded data -------------------------------------
// Every one of the 25 cockpit screens belongs to exactly one district.
// `anchorPlaceId` ties the district to a named GTADWIY place
// (src/gtadwiy.ts GTADWIY_PLACES). Screen labels/descriptions are the
// recorded cockpit menu text, not invented world data.

export interface GtadwiyDistrictBuilding {
  worldId: string; // real cockpit screen id
  label: string;
  recordedDesc: string;
  // The interior panel is the recorded cockpit screen itself.
  interiorPanel: 'RECORDED_PANEL';
  // No 3D interior exists for any building.
  interior3d: 'NOT_CONNECTED';
}

export interface GtadwiyDistrict {
  id: string;
  label: string;
  anchorPlaceId: string;
  theme: string;
  buildings: GtadwiyDistrictBuilding[];
}

const b = (worldId: string, label: string, recordedDesc: string): GtadwiyDistrictBuilding => ({
  worldId,
  label,
  recordedDesc,
  interiorPanel: 'RECORDED_PANEL',
  interior3d: 'NOT_CONNECTED',
});

export const GTADWIY_DISTRICTS: GtadwiyDistrict[] = [
  {
    id: 'command',
    label: 'Command District',
    anchorPlaceId: 'star-hq',
    theme: 'World Engine reality layer + cockpit status',
    buildings: [
      b('globe', 'World Map', 'The master surface — flat map, layers, real geography'),
      b('cockpit-status', 'Cockpit Status', 'Shell, data & connection status'),
      b('settings', 'Settings World', 'Cockpit preferences & shell options'),
    ],
  },
  {
    id: 'crypto',
    label: 'Crypto District',
    anchorPlaceId: 'manhattan',
    theme: 'DEX and CEX World workspaces and market screens',
    buildings: [
      b('crypto', 'DEX and CEX World', '24 contents · 58 workspaces — feeds NOT_CONNECTED'),
      b('crypto-market', 'Crypto Market', 'Market screens — feeds NOT_CONNECTED'),
      b('crypto-workspaces', 'Crypto Workspaces', 'All 58 crypto workspaces'),
    ],
  },
  {
    id: 'earnings',
    label: 'Earnings District',
    anchorPlaceId: 'manhattan',
    theme: 'Earnings catalogue, opportunities, Money Radar — PREPARED is terminal',
    buildings: [
      b('earnings', 'Earnings World', '20 earning categories — catalogue, nothing live'),
      b('opportunities', 'Opportunities', 'Pipeline ends at PREPARED — none live'),
      b('money-radar', 'Money Radar', 'Scan surface — signals vs the stored baseline, feeds NOT_CONNECTED until a scan runs'),
      b('opportunity-dashboard', 'Opportunity Dashboard', 'Pipeline ends at PREPARED — costs UNKNOWN, no return figures, nothing executes'),
    ],
  },
  {
    id: 'treasury',
    label: 'Treasury District',
    anchorPlaceId: 'brooklyn-bridge',
    theme: 'Wallet, positions, accounts — nothing connected, holdings UNAVAILABLE',
    buildings: [
      b('wallet', 'Urban Wallet', 'Currencies & rails — no wallet connected'),
      b('positions', 'Positions & Assets', 'Holdings UNAVAILABLE — nothing connected'),
      b('accounts-finance', 'Accounts & Finance', 'Accounts, rails & finance profile'),
    ],
  },
  {
    id: 'bot-ops',
    label: 'Bot Operations District',
    anchorPlaceId: 'research-tower',
    theme: 'STAR + 12 Tribe principals, propose-only; workers heartbeat-gated',
    buildings: [
      b('bots', 'Bot Operations', 'STAR + 12 Tribe principals — propose-only'),
      b('bot-profile', 'Bot Profile', 'Bot identities, roles & assignments'),
      b('operations', 'Operations', 'Operations console'),
      b('web-bot-work', 'Web — Bot Work', 'Web work queue for bots'),
    ],
  },
  {
    id: 'knowledge',
    label: 'Knowledge District',
    anchorPlaceId: 'research-tower',
    theme: 'Encyclopedia 2,784 records UNVERIFIED + the record',
    buildings: [
      b('encyclopedia', 'Encyclopedia', '2,784 activity records — all UNVERIFIED'),
      b('knowledge', 'Knowledge', 'Notes, references & the record'),
    ],
  },
  {
    id: 'mission',
    label: 'Mission District',
    anchorPlaceId: 'bronx',
    theme: 'Mission Control boards, resources, analytics',
    buildings: [
      b('mission-tasks', 'Mission Control Tasks', 'Mission Control task board'),
      b('mission-projects', 'Mission Control Projects', 'Mission Control project board'),
      b('resource-tracker', 'Resource Tracker', 'Provider registry & capability chains'),
      b('data-analytics', 'Data Analytics', 'Charts & analysis'),
    ],
  },
  {
    id: 'security',
    label: 'Security District',
    anchorPlaceId: 'star-hq',
    theme: 'AngelSecurity — 7 Angels, alerts measured only when recorded',
    buildings: [
      b('security', 'Security World', 'AngelSecurity — alerts UNMEASURED in this build'),
    ],
  },
  {
    id: 'gtadwiy-plaza',
    label: "Yahawah's World Plaza",
    anchorPlaceId: 'bronx',
    theme: 'Free-roam layer over the World Engine — this place',
    buildings: [
      b('gtadwiy', "Yahawah's World", 'Free-roam layer over World Engine — interiors NOT_CONNECTED, checkpoints local-recorded'),
    ],
  },
];

// Owner Dec 27 "Fix this": the five former construction sites are
// BUILT as labelled simulation (src/yahawah-built-systems.ts +
// BuiltSystemsPanel). The real-world versions stay NOT_CONNECTED.
export interface GtadwiyConstructionSite {
  id: string;
  label: string;
  state: 'BUILT_SIMULATED';
  connection: 'NOT_CONNECTED';
  note: string;
}

export const GTADWIY_CONSTRUCTION_SITES: GtadwiyConstructionSite[] = [
  { id: 'interiors-3d', label: '3D Building Interiors', state: 'BUILT_SIMULATED', connection: 'NOT_CONNECTED', note: 'Built simulated: walk rooms/floors/stairs in Built now panel. Real interior data NOT_CONNECTED.' },
  { id: 'shopping-interiors', label: 'Shopping Interiors', state: 'BUILT_SIMULATED', connection: 'NOT_CONNECTED', note: 'Built simulated: enter shops, fake-credit buying, in-game delivery. No real merchant or money, ever in game.' },
  { id: 'simulated-travel', label: 'Simulated Travel', state: 'BUILT_SIMULATED', connection: 'NOT_CONNECTED', note: 'Built simulated: fly/walk/drive/teleport/zoom journeys between named places. No real trip.' },
  { id: 'avatar-presence', label: 'Avatar Presence', state: 'BUILT_SIMULATED', connection: 'NOT_CONNECTED', note: 'Built simulated: STAR/worker avatars walk the simulated city, labelled SIM. Live telemetry NOT_CONNECTED.' },
  { id: 'photoreal-city', label: 'Photoreal City', state: 'BUILT_SIMULATED', connection: 'NOT_CONNECTED', note: 'Built simulated: day/sunset/night realistic skyline tiers. Never called photoreal; provider imagery gated.' },
];

export function gtadwiyDistrictCensus() {
  const buildings = GTADWIY_DISTRICTS.flatMap((d) => d.buildings);
  return {
    districts: GTADWIY_DISTRICTS.length,
    buildings: buildings.length,
    recordedPanels: buildings.filter((x) => x.interiorPanel === 'RECORDED_PANEL').length,
    interiors3dConnected: buildings.filter((x) => x.interior3d !== 'NOT_CONNECTED').length,
    constructionSites: GTADWIY_CONSTRUCTION_SITES.length,
    uniqueWorldIds: new Set(buildings.map((x) => x.worldId)).size,
  };
}

export function districtForWorld(worldId: string): GtadwiyDistrict | null {
  return GTADWIY_DISTRICTS.find((d) => d.buildings.some((x) => x.worldId === worldId)) ?? null;
}

export function districtForPlace(placeId: string): GtadwiyDistrict | null {
  return GTADWIY_DISTRICTS.find((d) => d.anchorPlaceId === placeId) ?? null;
}

// --- Recorded progress (quests) ---------------------------------------
// Progress is recorded local action only: district visits and
// building-panel entries with timestamps, plus STAR panel views.
// Nothing is seeded; a fresh profile is honestly empty.

export interface GtadwiyProgress {
  visitedDistricts: Record<string, string>; // districtId -> ISO first visit
  enteredBuildings: Record<string, string>; // worldId -> ISO first entry
  starViews: number;
  updatedAt: string | null;
}

export const EMPTY_GTADWIY_PROGRESS: GtadwiyProgress = {
  visitedDistricts: {},
  enteredBuildings: {},
  starViews: 0,
  updatedAt: null,
};

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

const isRecord = (v: unknown): v is Record<string, string> =>
  !!v && typeof v === 'object' && !Array.isArray(v) &&
  Object.values(v as Record<string, unknown>).every((x) => typeof x === 'string');

export function loadGtadwiyProgress(storage: Pick<Storage, 'getItem'> | null): GtadwiyProgress {
  if (!storage) return { visitedDistricts: {}, enteredBuildings: {}, starViews: 0, updatedAt: null };
  try {
    const raw = storage.getItem(GTADWIY_PROGRESS_KEY);
    if (!raw) return { visitedDistricts: {}, enteredBuildings: {}, starViews: 0, updatedAt: null };
    const parsed = JSON.parse(raw) as Partial<GtadwiyProgress>;
    const districtIds = new Set(GTADWIY_DISTRICTS.map((d) => d.id));
    const worldIds = new Set(GTADWIY_DISTRICTS.flatMap((d) => d.buildings.map((x) => x.worldId)));
    const visited = isRecord(parsed.visitedDistricts)
      ? Object.fromEntries(Object.entries(parsed.visitedDistricts).filter(([k]) => districtIds.has(k)))
      : {};
    const entered = isRecord(parsed.enteredBuildings)
      ? Object.fromEntries(Object.entries(parsed.enteredBuildings).filter(([k]) => worldIds.has(k)))
      : {};
    return {
      visitedDistricts: visited,
      enteredBuildings: entered,
      starViews: typeof parsed.starViews === 'number' && parsed.starViews >= 0 ? Math.floor(parsed.starViews) : 0,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    };
  } catch {
    return { visitedDistricts: {}, enteredBuildings: {}, starViews: 0, updatedAt: null };
  }
}

function persist(storage: StorageLike | null, progress: GtadwiyProgress): GtadwiyProgress {
  try {
    storage?.setItem(GTADWIY_PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Storage unavailable: session-recorded only, claim nothing persisted.
  }
  return progress;
}

export function recordDistrictVisit(
  storage: StorageLike | null,
  districtId: string,
  now: Date,
): GtadwiyProgress {
  const progress = loadGtadwiyProgress(storage);
  if (!GTADWIY_DISTRICTS.some((d) => d.id === districtId)) return progress;
  if (!progress.visitedDistricts[districtId]) {
    progress.visitedDistricts[districtId] = now.toISOString();
  }
  progress.updatedAt = now.toISOString();
  return persist(storage, progress);
}

export function recordBuildingEntry(
  storage: StorageLike | null,
  worldId: string,
  now: Date,
): GtadwiyProgress {
  const progress = loadGtadwiyProgress(storage);
  const district = districtForWorld(worldId);
  if (!district) return progress;
  if (!progress.enteredBuildings[worldId]) {
    progress.enteredBuildings[worldId] = now.toISOString();
  }
  if (!progress.visitedDistricts[district.id]) {
    progress.visitedDistricts[district.id] = now.toISOString();
  }
  progress.updatedAt = now.toISOString();
  return persist(storage, progress);
}

export function recordStarView(storage: StorageLike | null, now: Date): GtadwiyProgress {
  const progress = loadGtadwiyProgress(storage);
  progress.starViews += 1;
  progress.updatedAt = now.toISOString();
  return persist(storage, progress);
}

// --- Checkpoint quests (recorded-only) --------------------------------

export interface GtadwiyQuest {
  id: string;
  label: string;
  requirement: string;
  recorded: number;
  target: number;
  state: 'COMPLETE_RECORDED' | 'IN_PROGRESS_RECORDED' | 'NOT_STARTED';
}

export function gtadwiyQuests(progress: GtadwiyProgress, checkpointCount: number): GtadwiyQuest[] {
  const visited = Object.keys(progress.visitedDistricts).length;
  const entered = Object.keys(progress.enteredBuildings).length;
  const defs: Array<[string, string, string, number, number]> = [
    ['first-roam', 'First Roam', 'Visit 1 district', visited, 1],
    ['district-scout', 'District Scout', 'Visit 3 districts', visited, 3],
    ['checkpoint-keeper', 'Checkpoint Keeper', 'Save 1 local checkpoint', checkpointCount, 1],
    ['building-inspector', 'Building Inspector', 'Enter 3 building panels', entered, 3],
    ['star-watcher', 'STAR Watcher', 'Open the STAR roaming panel', progress.starViews, 1],
    ['cartographer', 'Cartographer', `Visit all ${GTADWIY_DISTRICTS.length} districts`, visited, GTADWIY_DISTRICTS.length],
  ];
  return defs.map(([id, label, requirement, recorded, target]) => ({
    id,
    label,
    requirement,
    recorded: Math.min(recorded, target),
    target,
    state: recorded >= target ? 'COMPLETE_RECORDED' : recorded > 0 ? 'IN_PROGRESS_RECORDED' : 'NOT_STARTED',
  }));
}

// --- STAR roaming visual ------------------------------------------------
// Position derives from the latest RECORDED activity only. No recorded
// activity = STAR holds at Command District / STAR Headquarters and
// says so. Live telemetry is NOT_CONNECTED; this is a visual
// representation of operations, never a live avatar.

export interface GtadwiyStarRoaming {
  districtId: string;
  districtLabel: string;
  basis: 'RECORDED_ACTIVITY' | 'NO_RECORDED_ACTIVITY';
  lastRecordedAt: string | null;
  telemetry: 'NOT_CONNECTED';
  label: string;
}

export function starRoamingState(
  progress: GtadwiyProgress,
  latestCheckpointPlaceId: string | null,
  latestCheckpointAt: string | null,
): GtadwiyStarRoaming {
  const candidates: Array<{ districtId: string; at: string }> = [];
  for (const [districtId, at] of Object.entries(progress.visitedDistricts)) {
    candidates.push({ districtId, at });
  }
  for (const [worldId, at] of Object.entries(progress.enteredBuildings)) {
    const district = districtForWorld(worldId);
    if (district) candidates.push({ districtId: district.id, at });
  }
  if (latestCheckpointPlaceId && latestCheckpointAt) {
    const district = districtForPlace(latestCheckpointPlaceId);
    if (district) candidates.push({ districtId: district.id, at: latestCheckpointAt });
  }
  candidates.sort((x, y) => y.at.localeCompare(x.at));
  const latest = candidates[0] ?? null;
  const district = latest
    ? GTADWIY_DISTRICTS.find((d) => d.id === latest.districtId) ?? GTADWIY_DISTRICTS[0]
    : GTADWIY_DISTRICTS[0];
  return {
    districtId: district.id,
    districtLabel: district.label,
    basis: latest ? 'RECORDED_ACTIVITY' : 'NO_RECORDED_ACTIVITY',
    lastRecordedAt: latest?.at ?? null,
    telemetry: 'NOT_CONNECTED',
    label: latest
      ? `STAR roaming visual at ${district.label} — from latest recorded activity ${latest.at}. Visual representation of operations, not a live avatar; telemetry NOT_CONNECTED.`
      : 'STAR holds at Command District (STAR Headquarters) — no recorded roam activity yet. Visual representation of operations, not a live avatar; telemetry NOT_CONNECTED.',
  };
}

// STAR trail: last recorded district transitions (design slice B) —
// derived from recorded timestamps only, capped, chronological. No
// recorded activity = empty trail, never a fabricated patrol path.
export interface GtadwiyStarTrailPoint {
  districtId: string;
  districtLabel: string;
  at: string;
}

export function starRoamingTrail(progress: GtadwiyProgress, cap = 8): GtadwiyStarTrailPoint[] {
  const points: GtadwiyStarTrailPoint[] = [];
  for (const [districtId, at] of Object.entries(progress.visitedDistricts)) {
    const district = GTADWIY_DISTRICTS.find((d) => d.id === districtId);
    if (district) points.push({ districtId, districtLabel: district.label, at });
  }
  for (const [worldId, at] of Object.entries(progress.enteredBuildings)) {
    const district = districtForWorld(worldId);
    if (district) points.push({ districtId: district.id, districtLabel: district.label, at });
  }
  points.sort((x, y) => x.at.localeCompare(y.at));
  const deduped = points.filter((p, i) => i === 0 || p.districtId !== points[i - 1].districtId);
  return deduped.slice(-cap);
}

// Quest chain position: first incomplete quest is NEXT; later
// incomplete quests are LOCKED behind it (definitions order is the
// chain). Completed quests stay COMPLETE_RECORDED regardless of order
// — recorded fact is never rewritten.
export type GtadwiyQuestChainState = 'COMPLETE_RECORDED' | 'NEXT' | 'LOCKED';

export function gtadwiyQuestChain(quests: GtadwiyQuest[]): Array<GtadwiyQuest & { chainState: GtadwiyQuestChainState }> {
  let nextAssigned = false;
  return quests.map((q) => {
    if (q.state === 'COMPLETE_RECORDED') return { ...q, chainState: 'COMPLETE_RECORDED' as const };
    if (!nextAssigned) {
      nextAssigned = true;
      return { ...q, chainState: 'NEXT' as const };
    }
    return { ...q, chainState: 'LOCKED' as const };
  });
}

export const GTADWIY_DEPTH_HONESTY = {
  districts: 'Districts are the 25 recorded cockpit screens grouped — no invented city data',
  buildings: 'Entering a building opens its recorded cockpit panel; 3D interiors NOT_CONNECTED',
  quests: 'Quest progress is recorded local action only — empty means empty, no seeded progress',
  star: 'STAR roaming is a visual representation of recorded operations; telemetry NOT_CONNECTED',
  construction: 'Planned systems are labelled construction sites — nothing claimed built',
} as const;
