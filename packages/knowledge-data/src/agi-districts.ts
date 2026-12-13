/* AGI presence / districts / doctrine contract (Daniel,
 * 2026-12-13). Single home in packages/knowledge-data: the web
 * Globe headquarters overlay and the Expo phone/tablet AGI
 * panel both consume THIS module — neither copies district,
 * facility, team or doctrine truth.
 *
 * Daniel's distinction, encoded: Traditional AI answers in a
 * chat window. The MTI6 AGI World is a living command world —
 * STAR (he/him, Daniel's own portrait, supervisor above the
 * principals) orchestrates the canonical 12 Tribe principals
 * across named districts/facilities on the Globe, with visible
 * presence and recorded work. That vision is built honestly:
 * LIVE means measured/recorded state handed in by the caller,
 * PLANNED / NOT_CONNECTED means exactly that, and no surface
 * may fake work to fill a district.
 *
 * Hard rules, in code not just copy:
 *  - Districts/facilities are HEADQUARTERS OVERLAY identity.
 *    They carry NO geographic pin, lat/lon or place claim.
 *  - A district team is derived ONLY from recorded principal
 *    assignments (+ the approved Angel registry for Security).
 *    Unmeasured assignments read UNKNOWN, never zero, and an
 *    empty recorded team reads NO_TEAM_RECORDED — no bot is
 *    seated by invention. Role labels are assignments only;
 *    canonical Tribe identity is permanent.
 *  - Delivery and Real Estate are NOT_CONNECTED / PLANNED
 *    until a real provider/record exists. No fake pins,
 *    routes, listings, earnings or activity.
 *  - UNKNOWN is never zero. There is no district score.
 *  - Execution is DISABLED for every district/team: bots
 *    prepare to PREPARED, Daniel approves and signs.
 *  - Red is not a district colour: red stays reserved for a
 *    CONFIRMED + ACTIVE alert (decided by the alert model,
 *    surfaced here only as a passed-in flag). */
import {
  APPROVED_ANGELS, CANONICAL_ROSTER, CANONICAL_TRIBE,
  type BotPresence, type PresenceState,
} from './bot-presence-v4';
import { layoutFor, TOUCH_TARGET_MIN, TEXT_SIZE_FLOOR } from './parity-surface';

export type DistrictId =
  | 'research' | 'security' | 'crypto' | 'infrastructure'
  | 'delivery' | 'commerce' | 'real-estate' | 'government';

export type DistrictState = 'RECORDED' | 'PLANNED' | 'NOT_CONNECTED';

export interface DistrictDef {
  id: DistrictId;
  label: string;
  icon: string;
  /** Accent is identity only — never a status colour, never red. */
  accent: string;
  purpose: string;
  /** Catalog/surface state of the district itself. RECORDED
   *  means a real recorded surface/catalog exists in MTI6;
   *  it does NOT claim live activity inside the district. */
  state: DistrictState;
  stateBasis: string;
  /** Assignment-label keywords that seat a recorded principal
   *  on this district's team. Matching is a contract, not a
   *  claim: no recorded assignment, no seat. */
  assignmentKeywords: readonly string[];
  /** Query aliases for "STAR, show me the X team". */
  aliases: readonly string[];
  routeTab: string;
  placement: 'HEADQUARTERS_OVERLAY_ONLY';
  geoPin: null;
  execution: 'DISABLED';
}

const district = (d: Omit<DistrictDef, 'placement' | 'geoPin' | 'execution'>): DistrictDef => ({
  ...d, placement: 'HEADQUARTERS_OVERLAY_ONLY', geoPin: null, execution: 'DISABLED',
});

/** The 8 Globe districts, in Daniel's order. */
export const AGI_DISTRICTS: DistrictDef[] = [
  district({
    id: 'research', label: 'Research', icon: '🔬', accent: '#00B7FF',
    purpose: 'Governed research, encyclopedia knowledge and recorded discovery under STAR.',
    state: 'RECORDED',
    stateBasis: 'Recorded research/knowledge surfaces exist (Encyclopedia, governed search, bot research records). Live activity shows only from recorded assignments/tasks.',
    assignmentKeywords: ['research', 'knowledge', 'intelligence'],
    aliases: ['research', 'knowledge', 'intelligence'],
    routeTab: 'intelligence',
  }),
  district({
    id: 'security', label: 'Security', icon: '🛡️', accent: '#FFB020',
    purpose: 'Angel security registry, alerts and risk watch. Red only when CONFIRMED + ACTIVE.',
    state: 'RECORDED',
    stateBasis: 'Recorded Angel/alert registry exists. No always-on watcher is claimed; alert work surfaces when a confirmed alert is recorded.',
    assignmentKeywords: ['security', 'alert', 'risk', 'monitoring'],
    aliases: ['security', 'angel', 'angels', 'alert', 'alerts'],
    routeTab: 'alerts',
  }),
  district({
    id: 'crypto', label: 'Crypto', icon: '₿', accent: '#8B5CFF',
    purpose: 'Crypto Globe / DEX preparation: discover, rank, explain, prepare to PREPARED.',
    state: 'RECORDED',
    stateBasis: 'Recorded Crypto/DEX surfaces exist; per-screen live legs are labelled on those screens. Crypto stays sphere-only — no crypto pins on the flat Globe (D6).',
    assignmentKeywords: ['crypto', 'dex', 'yield', 'routing', 'wallet'],
    aliases: ['crypto', 'dex'],
    routeTab: 'missions',
  }),
  district({
    id: 'infrastructure', label: 'Infrastructure', icon: '⚙️', accent: '#00B7FF',
    purpose: 'Federation, RPC/network health records, builder/engineering work and provider contracts.',
    state: 'RECORDED',
    stateBasis: 'Recorded federation/acquisition catalogs exist; health is measured only by a real gateway probe, otherwise UNMEASURED.',
    assignmentKeywords: ['infrastructure', 'builder', 'engineering', 'network', 'operations', 'automation'],
    aliases: ['infrastructure', 'infra', 'engineering', 'network', 'builder', 'operations'],
    routeTab: 'infrastructure',
  }),
  district({
    id: 'delivery', label: 'Delivery', icon: '📦', accent: '#B8B8B8',
    purpose: 'Deliveries and logistics in the Living World — when a real provider connects.',
    state: 'NOT_CONNECTED',
    stateBasis: 'NOT_CONNECTED / PLANNED: no carrier/food/logistics provider is connected. No delivery pins, routes, ETAs or activity are shown until one is.',
    assignmentKeywords: ['delivery', 'logistics'],
    aliases: ['delivery', 'deliveries', 'logistics'],
    routeTab: 'sources',
  }),
  district({
    id: 'commerce', label: 'Commerce', icon: '🏪', accent: '#FFB020',
    purpose: 'Earnings/commerce opportunities from recorded records only (D4 location law).',
    state: 'PLANNED',
    stateBasis: 'PLANNED as a staffed district: recorded earnings categories exist, but no commerce provider or recorded commerce team is connected. Totals stay UNAVAILABLE, never zero-filled.',
    assignmentKeywords: ['commerce', 'earnings', 'market'],
    aliases: ['commerce', 'earnings', 'market'],
    routeTab: 'earnings',
  }),
  district({
    id: 'real-estate', label: 'Real Estate', icon: '🏠', accent: '#B8B8B8',
    purpose: 'Property/rental intelligence — when lawful recorded sources connect.',
    state: 'NOT_CONNECTED',
    stateBasis: 'NOT_CONNECTED / PLANNED: no lawful real-estate provider or recorded listing source is connected. No listings, prices or property pins are invented.',
    assignmentKeywords: ['real estate', 'property', 'rental'],
    aliases: ['real estate', 'real-estate', 'property', 'rental', 'rentals'],
    routeTab: 'sources',
  }),
  district({
    id: 'government', label: 'Government', icon: '🏛️', accent: '#C7D2FE',
    purpose: 'Civic/government recorded sources and compliance awareness, lawful sources only.',
    state: 'PLANNED',
    stateBasis: 'PLANNED as a staffed district: no government provider/team is connected yet. Recorded public-source catalogs remain labelled by source; nothing civic is claimed live.',
    assignmentKeywords: ['government', 'civic', 'compliance'],
    aliases: ['government', 'gov', 'civic'],
    routeTab: 'sources',
  }),
];

export const districtById = (id: DistrictId): DistrictDef =>
  AGI_DISTRICTS.find((d) => d.id === id) ?? AGI_DISTRICTS[0];

/* ---------------- facilities ----------------
 * Named headquarters facilities inside districts. Virtual
 * command identity only — no building, address or pin is
 * claimed. State follows the same honesty vocabulary. */
export interface FacilityDef {
  id: string;
  label: string;
  icon: string;
  districtId: DistrictId;
  purpose: string;
  state: DistrictState;
  stateBasis: string;
  placement: 'HEADQUARTERS_OVERLAY_ONLY';
  geoPin: null;
  execution: 'DISABLED';
}

const facility = (f: Omit<FacilityDef, 'placement' | 'geoPin' | 'execution'>): FacilityDef => ({
  ...f, placement: 'HEADQUARTERS_OVERLAY_ONLY', geoPin: null, execution: 'DISABLED',
});

export const AGI_FACILITIES: FacilityDef[] = [
  facility({
    id: 'research-facility', label: 'Research Facility', icon: '🔬', districtId: 'research',
    purpose: 'Where recorded research/knowledge work is reviewed with STAR.',
    state: 'RECORDED',
    stateBasis: 'Recorded research surfaces back this room; a bot is "in" it only via a recorded assignment/task.',
  }),
  facility({
    id: 'engineering-workshop', label: 'Engineering Workshop', icon: '🛠️', districtId: 'infrastructure',
    purpose: 'Builder/engineering bench: federation, RPC workshop and build records.',
    state: 'RECORDED',
    stateBasis: 'Recorded builder/federation surfaces back this room; health/activity only from measured reads.',
  }),
  facility({
    id: 'security-ops-center', label: 'Security Ops Center', icon: '🛡️', districtId: 'security',
    purpose: 'Angel registry + alert review. Red only for CONFIRMED + ACTIVE.',
    state: 'RECORDED',
    stateBasis: 'Recorded Angel/alert registry backs this room; no always-on watcher claimed.',
  }),
  facility({
    id: 'global-network-ops', label: 'Global Network Ops', icon: '🛰️', districtId: 'infrastructure',
    purpose: 'Global provider/network catalog and measured probe results.',
    state: 'PLANNED',
    stateBasis: 'PLANNED as an always-on ops floor (VPS runtime not live); today it shows recorded catalog + measured probe state only, UNMEASURED until probed.',
  }),
];

export const facilitiesForDistrict = (id: DistrictId): FacilityDef[] =>
  AGI_FACILITIES.filter((f) => f.districtId === id);

/* ---------------- recorded team derivation ---------------- */

export interface DistrictRecordedInputs {
  /** botId -> recorded assignment role label (or null).
   *  null (whole map) = assignments UNMEASURED on this
   *  surface (e.g. mobile has no mirrored assignment store):
   *  team reads UNKNOWN, never an invented roster or zero. */
  assignments: Record<string, string | null> | null;
  /** botId -> recorded current task note, when the surface
   *  has one. Absent/null = task UNKNOWN for seated members. */
  tasks?: Record<string, string | null> | null;
  /** Measured presence rows (bot-presence-v4 derivePresence).
   *  Absent/null = presence UNKNOWN for every member. */
  presence?: BotPresence[] | null;
  /** botId -> recorded open-task count. Absent/null (or a
   *  missing bot) = UNKNOWN, never zero. */
  openTasks?: Record<string, number> | null;
  /** True ONLY for a CONFIRMED + ACTIVE alert (alert model
   *  decides). The one flag that may paint Security red. */
  confirmedActiveAlert?: boolean;
}

export interface DistrictTeamMember {
  id: string;
  name: string;
  kind: 'TRIBE' | 'ANGEL';
  /** Recorded assignment label, or registry basis for Angels. */
  assignment: string;
  task: string | null;
  taskState: 'RECORDED' | 'UNKNOWN';
  presenceState: PresenceState | 'UNKNOWN';
  presenceBasis: string;
  openTasks: number | null;
}

export type TeamState = 'RECORDED' | 'NO_TEAM_RECORDED' | 'UNKNOWN';

export interface DistrictSummary {
  district: DistrictDef;
  facilities: FacilityDef[];
  supervisor: { name: 'STAR'; pronouns: 'he/him'; basis: string };
  teamState: TeamState;
  team: DistrictTeamMember[];
  /** Measured seated count; null when assignments unmeasured. */
  teamCount: number | null;
  /** Only Security may be red, only on confirmed+active. */
  tone: 'red' | 'amber' | 'neutral';
  lines: string[];
  execution: 'DISABLED';
}

const assignmentMatches = (assignment: string, keywords: readonly string[]): boolean => {
  const a = assignment.toLowerCase();
  return keywords.some((k) => a.includes(k));
};

export function districtSummary(id: DistrictId, inputs: DistrictRecordedInputs): DistrictSummary {
  const district = districtById(id);
  const facilities = facilitiesForDistrict(id);
  const presenceById = new Map((inputs.presence ?? []).map((p) => [p.id, p]));
  const member = (
    botId: string, name: string, kind: 'TRIBE' | 'ANGEL', assignment: string,
  ): DistrictTeamMember => {
    const p = presenceById.get(botId);
    const task = inputs.tasks?.[botId] ?? null;
    return {
      id: botId, name, kind, assignment,
      task, taskState: task ? 'RECORDED' : 'UNKNOWN',
      presenceState: p ? p.state : 'UNKNOWN',
      presenceBasis: p ? p.evidence : 'Presence not measured on this surface — UNKNOWN, not claimed.',
      openTasks: inputs.openTasks && typeof inputs.openTasks[botId] === 'number'
        ? inputs.openTasks[botId] : null,
    };
  };

  let teamState: TeamState;
  let team: DistrictTeamMember[] = [];
  if (inputs.assignments === null) {
    teamState = 'UNKNOWN';
  } else {
    team = CANONICAL_ROSTER
      .filter((b) => b.kind === 'TRIBE')
      .filter((b) => {
        const a = inputs.assignments?.[b.id];
        return typeof a === 'string' && a.length > 0 && assignmentMatches(a, district.assignmentKeywords);
      })
      .map((b) => member(b.id, b.name, 'TRIBE', inputs.assignments?.[b.id] as string));
    // Security also seats the approved Angel registry — as
    // recorded registry standby, never as Tribe members and
    // never as measured activity.
    if (id === 'security') {
      team = [...team, ...APPROVED_ANGELS.map((name) =>
        member(`angel-${name.toLowerCase()}`, name, 'ANGEL',
          'Approved Angel registry — security standby (separate registry, never Tribe)'))];
    }
    teamState = team.length > 0 ? 'RECORDED' : 'NO_TEAM_RECORDED';
  }

  const tone: DistrictSummary['tone'] =
    id === 'security' && inputs.confirmedActiveAlert === true ? 'red'
      : district.state !== 'RECORDED' ? 'amber' : 'neutral';

  const lines: string[] = [
    `${district.label} District · ${district.state} — ${district.stateBasis}`,
    'Headquarters overlay identity only: no geographic pin, place or building is claimed.',
    teamState === 'UNKNOWN'
      ? 'Team: UNKNOWN — recorded assignments are not measured/mirrored on this surface. No roster invented, count is not zero.'
      : teamState === 'NO_TEAM_RECORDED'
        ? 'Team: NO_TEAM_RECORDED — no principal carries a recorded assignment for this district yet. Assign deliberately; nobody is seated by invention.'
        : `Team: ${team.length} recorded seat(s) from assignments/registry below — presence per member is measured or UNKNOWN, never dressed up.`,
    'Execution DISABLED: this team prepares to PREPARED; Daniel approves and signs.',
  ];
  if (id === 'security') {
    lines.push(inputs.confirmedActiveAlert === true
      ? 'CONFIRMED + ACTIVE alert recorded — Security may show red.'
      : 'No CONFIRMED + ACTIVE alert flag — Security does not show red.');
  }

  return {
    district, facilities,
    supervisor: {
      name: 'STAR', pronouns: 'he/him',
      basis: 'STAR (he/him) supervises every district; he is never assigned a district seat.',
    },
    teamState, team,
    teamCount: inputs.assignments === null ? null : team.length,
    tone, lines, execution: 'DISABLED',
  };
}

export const allDistrictSummaries = (inputs: DistrictRecordedInputs): DistrictSummary[] =>
  AGI_DISTRICTS.map((d) => districtSummary(d.id, inputs));

/* ---------------- "STAR, show me the X team" ---------------- */

/** Parse a headquarters summon. Returns the district only
 *  when the text actually asks to show a team/district/
 *  headquarters — a bare district word in other talk is not
 *  a summon, and an unknown team returns null (the surface
 *  says so instead of guessing a district). */
export function parseShowMeTeamQuery(raw: string): DistrictId | null {
  const q = ` ${raw.toLowerCase().replace(/[^a-z0-9-]+/g, ' ').trim()} `;
  const asksToShow =
    /\b(show|open|bring|summon|display|see)\b/.test(q) &&
    /\b(team|district|headquarters|hq|facility|ops)\b/.test(q);
  if (!asksToShow) return null;
  // Longest alias first so "real estate" beats "estate"-style
  // fragments and "security ops" resolves to Security.
  const candidates = AGI_DISTRICTS
    .flatMap((d) => d.aliases.map((alias) => ({ id: d.id, alias })))
    .sort((a, b) => b.alias.length - a.alias.length);
  for (const c of candidates) {
    if (q.includes(` ${c.alias} `) || q.includes(` ${c.alias}-`)) return c.id;
  }
  return null;
}

/** STAR's recorded-state answer line for a summon. He speaks
 *  only what the summary records — no invented activity. */
export function starShowMeTeamLine(summary: DistrictSummary): string {
  const { district, teamState, team } = summary;
  if (district.state === 'NOT_CONNECTED') {
    return `STAR: ${district.label} District is NOT_CONNECTED / PLANNED — ${district.stateBasis} I will not invent a team, pin or activity for it.`;
  }
  if (teamState === 'UNKNOWN') {
    return `STAR: ${district.label} headquarters is open. Team state is UNKNOWN on this surface — recorded assignments are not measured here, so I seat nobody by invention.`;
  }
  if (teamState === 'NO_TEAM_RECORDED') {
    return `STAR: ${district.label} headquarters is open. NO_TEAM_RECORDED — no principal carries a recorded ${district.label} assignment yet.`;
  }
  const names = team.map((m) => `${m.name} (${m.assignment}; presence ${m.presenceState})`).join(', ');
  return `STAR: ${district.label} team from recorded state — ${names}. Execution stays DISABLED; we prepare, Daniel approves and signs.`;
}

/* ---------------- doctrine ----------------
 * docs/AGI-OPERATING-MODEL.md is the long form; these rows are
 * the same doctrine as a shared contract so web + mobile show
 * identical LIVE vs PLANNED honesty. */

export interface DoctrineRow {
  id: string;
  topic: string;
  traditionalAi: string;
  mti6AgiWorld: string;
  state: 'LIVE_RECORDED' | 'PLANNED' | 'NOT_CONNECTED';
  basis: string;
}

export const AGI_DOCTRINE: DoctrineRow[] = [
  {
    id: 'surface', topic: 'Where the AI lives',
    traditionalAi: 'A chat window that answers and forgets the room.',
    mti6AgiWorld: 'A living command world: Globe districts/facilities, visible STAR + Tribe presence, themed workspaces.',
    state: 'LIVE_RECORDED',
    basis: 'Globe shell, districts overlay and presence board render recorded state today; richer embodiment is PLANNED.',
  },
  {
    id: 'identity', topic: 'Who the bots are',
    traditionalAi: 'Anonymous model, renamed per prompt.',
    mti6AgiWorld: 'STAR (he/him, Daniel’s portrait) supervises the canonical 12 Tribe principals; Angels are a separate approved registry. Roles are assignments, never renames.',
    state: 'LIVE_RECORDED',
    basis: 'Canonical roster is enforced in code (bot-presence-v4 roster guard).',
  },
  {
    id: 'work', topic: 'How work is shown',
    traditionalAi: 'Text claims work happened.',
    mti6AgiWorld: 'Never fake work: activity shows only from recorded assignments/tasks, measured presence, or a fresh measured server tick.',
    state: 'LIVE_RECORDED',
    basis: 'Unmeasured = UNKNOWN/PLANNED standby; stale ticks downgrade; no recorded line = no invented line.',
  },
  {
    id: 'presence', topic: 'Presence',
    traditionalAi: 'Always-on by assertion.',
    mti6AgiWorld: 'Measured presence: LIVE / PAGE_OPEN / SERVER_TICK / PLANNED / NOT_CONNECTED, each with evidence.',
    state: 'LIVE_RECORDED',
    basis: 'Page/server presence is derived from measured inputs only; always-on VPS presence is PLANNED until the runtime is live.',
  },
  {
    id: 'districts', topic: 'Districts & facilities',
    traditionalAi: 'No place, no team, no headquarters.',
    mti6AgiWorld: '8 Globe districts + named facilities as headquarters overlay identity — no geographic pins, Delivery/Real Estate NOT_CONNECTED until providers connect.',
    state: 'PLANNED',
    basis: 'Overlay + recorded team derivation are live in this contract; staffed Delivery/Real Estate/Commerce/Government districts remain PLANNED/NOT_CONNECTED.',
  },
  {
    id: 'execution', topic: 'Money / execution',
    traditionalAi: 'May act or claim to act on accounts.',
    mti6AgiWorld: 'Bots discover, rank, explain and prepare to PREPARED. Daniel approves and signs in his own wallet.',
    state: 'NOT_CONNECTED',
    basis: 'Financial execution is DISABLED for every bot/district — by design, not by outage.',
  },
  {
    id: 'truth', topic: 'Truth discipline',
    traditionalAi: 'Confident single answers/scores.',
    mti6AgiWorld: 'UNKNOWN never zero, no single score, provenance/reality labels, red only CONFIRMED + ACTIVE.',
    state: 'LIVE_RECORDED',
    basis: 'Encoded across the shared contracts; absence reads NO_DATA/UNKNOWN, never green.',
  },
];

export const NEVER_FAKE_WORK_RULE =
  'Never fake work: no district, facility, team, pin, route, listing, balance, trade or activity is shown unless a recorded assignment/task, a measured read, or a connected provider backs it. PLANNED and NOT_CONNECTED are honest states, not gaps to decorate.';

/* ---------------- mobile/tablet parity layout ----------------
 * Same district panel on phone, tablet and web: layout comes
 * from the shared parity-surface bands, so the AGI panel
 * cannot drift between form factors. */

export interface AgiPanelLayout {
  band: string;
  isTablet: boolean;
  /** District cards per row. */
  columns: number;
  /** Headquarters detail beside the grid on tablet/large. */
  panes: 'single' | 'two-pane';
  touchTargetMin: number;
  textSizeFloor: number;
}

export function agiPanelLayout(width: number, height: number): AgiPanelLayout {
  const layout = layoutFor(width, height);
  return {
    band: layout.band,
    isTablet: layout.isTablet,
    columns: layout.isTablet ? 4 : 2,
    panes: layout.isTablet ? 'two-pane' : 'single',
    touchTargetMin: TOUCH_TARGET_MIN,
    textSizeFloor: TEXT_SIZE_FLOOR,
  };
}

/** Whole-contract honesty audit, run by tests and surfaces. */
export function agiDistrictsViolations(): string[] {
  const bad: string[] = [];
  const expected: DistrictId[] = [
    'research', 'security', 'crypto', 'infrastructure',
    'delivery', 'commerce', 'real-estate', 'government',
  ];
  if (JSON.stringify(AGI_DISTRICTS.map((d) => d.id)) !== JSON.stringify(expected))
    bad.push('districts-not-canonical-8');
  if (new Set(AGI_DISTRICTS.map((d) => d.id)).size !== 8) bad.push('duplicate-district-ids');
  for (const d of AGI_DISTRICTS) {
    if (d.geoPin !== null || d.placement !== 'HEADQUARTERS_OVERLAY_ONLY')
      bad.push(`geo-pin-claimed-${d.id}`);
    if (d.execution !== 'DISABLED') bad.push(`execution-not-disabled-${d.id}`);
    if (/^#ff3b30$/i.test(d.accent)) bad.push(`red-district-accent-${d.id}`);
    if (!d.purpose || !d.stateBasis || d.aliases.length === 0)
      bad.push(`district-incomplete-${d.id}`);
    if ((d.id === 'delivery' || d.id === 'real-estate') && d.state !== 'NOT_CONNECTED')
      bad.push(`${d.id}-not-not-connected`);
  }
  const facilityLabels = AGI_FACILITIES.map((f) => f.label);
  for (const label of ['Research Facility', 'Engineering Workshop', 'Security Ops Center', 'Global Network Ops'])
    if (!facilityLabels.includes(label)) bad.push(`facility-missing-${label}`);
  for (const f of AGI_FACILITIES) {
    if (f.geoPin !== null || f.execution !== 'DISABLED') bad.push(`facility-dishonest-${f.id}`);
    if (!AGI_DISTRICTS.some((d) => d.id === f.districtId)) bad.push(`facility-orphan-${f.id}`);
  }
  // Unmeasured assignments: UNKNOWN team, null count, no seats.
  const unknown = districtSummary('research', { assignments: null });
  if (unknown.teamState !== 'UNKNOWN' || unknown.teamCount !== null || unknown.team.length !== 0)
    bad.push('unmeasured-team-not-unknown');
  // Recorded-but-empty: NO_TEAM_RECORDED, measured zero seats.
  const empty = districtSummary('research', { assignments: {} });
  if (empty.teamState !== 'NO_TEAM_RECORDED' || empty.teamCount !== 0)
    bad.push('empty-team-not-no-team-recorded');
  // Security seats Angels as registry, never Tribe; red gated.
  const security = districtSummary('security', { assignments: {} });
  if (security.team.filter((m) => m.kind === 'ANGEL').length !== APPROVED_ANGELS.length)
    bad.push('security-angels-not-registry-4');
  if (security.tone === 'red') bad.push('security-red-without-confirmed-active');
  if (districtSummary('security', { assignments: {}, confirmedActiveAlert: true }).tone !== 'red')
    bad.push('security-not-red-on-confirmed-active');
  if (districtSummary('research', { assignments: {}, confirmedActiveAlert: true }).tone === 'red')
    bad.push('non-security-red');
  // Canonical identity only: seated names ⊆ Tribe + Angels.
  const seated = allDistrictSummaries({
    assignments: Object.fromEntries(CANONICAL_TRIBE.map((n, i) => [
      `tribe-${n.toLowerCase()}`,
      ['Research', 'Security', 'Yield', 'Builder', 'Delivery', 'Commerce', 'Real Estate', 'Government'][i % 8],
    ])),
  }).flatMap((s) => s.team.map((m) => m.name));
  const allowed = new Set<string>([...CANONICAL_TRIBE, ...APPROVED_ANGELS]);
  if (seated.some((n) => !allowed.has(n))) bad.push('non-canonical-seated-name');
  // Summon parser: exact districts, no guessing.
  if (parseShowMeTeamQuery('STAR, show me the research team') !== 'research')
    bad.push('summon-research-failed');
  if (parseShowMeTeamQuery('show me the real estate team') !== 'real-estate')
    bad.push('summon-real-estate-failed');
  if (parseShowMeTeamQuery('show me the moon team') !== null)
    bad.push('summon-guessed-unknown-team');
  if (parseShowMeTeamQuery('research is interesting') !== null)
    bad.push('summon-fired-without-ask');
  // Doctrine: distinction present, execution disabled, no score.
  if (!AGI_DOCTRINE.some((r) => r.id === 'execution' && r.state === 'NOT_CONNECTED'))
    bad.push('doctrine-execution-not-disabled');
  if (AGI_DOCTRINE.some((r) => 'score' in r)) bad.push('doctrine-score-present');
  if (!NEVER_FAKE_WORK_RULE.includes('Never fake work')) bad.push('never-fake-work-missing');
  const phone = agiPanelLayout(390, 844);
  const tablet = agiPanelLayout(1024, 1366);
  if (phone.panes !== 'single' || tablet.panes !== 'two-pane' || tablet.columns !== 4 || phone.columns !== 2)
    bad.push('agi-panel-parity-layout-wrong');
  if (phone.touchTargetMin < 44 || phone.textSizeFloor < 10)
    bad.push('agi-panel-floors-below-minimum');
  return bad;
}
