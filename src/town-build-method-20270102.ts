/* Town build method (owner Jan 2, 2027: "Putting town build method in
 * repo family — pipeline, categories, counts per town, labels, Union
 * Square worked example.").
 * This module is the machine-readable mirror of
 * docs/TOWN-BUILD-METHOD-2027-01-02.md. It does not add a town batch
 * and does not duplicate an engine: categories, labels and platforms
 * are imported from the same registries every town batch uses
 * (enterable-places, exterior-town-fill, camera-gap-hunts,
 * research2928-worldcams, cameras-place-picker), so the method can
 * never drift from the code. Union Square below is a WORKED EXAMPLE
 * of one town through the full method, not a landed town batch:
 * exact search at development a723213 found 0 hits for
 * "Union Square" in src/, docs/ and scripts/ — it is not in the
 * platform yet, and this example does not claim it is.
 * Execution DISABLED. canExecute false everywhere. */
import {
  ENTERABLE_PLACE_CATEGORIES, enterableInfoLabel,
  type EnterableInfoLabel,
} from './enterable-places.ts';
import {
  EXTERIOR_PLATFORMS, EXTERIOR_HUNT_CATEGORIES,
} from './exterior-town-fill.ts';
import { CAMERA_GAP_HUNTS } from './camera-gap-hunts.ts';
import { WORLD_CAM_ROWS } from './research2928-worldcams.ts';
import type { CamerasPlacePickerModel } from './cameras-place-picker';

export const TOWN_BUILD_METHOD_EXECUTION = 'DISABLED' as const;
export const townBuildMethodCanExecute = (): false => false;

/* ------------------------------------------------------------------ */
/* 1. Pipeline — how every town batch is built, start to landed.       */
/* ------------------------------------------------------------------ */

export interface TownPipelineStep {
  n: number; id: string; step: string; detail: string; gate: string;
}

export const TOWN_PIPELINE: TownPipelineStep[] = [
  { n: 1, id: 'fetch-first', step: 'Fetch first, check where development is',
    detail: 'Another worker also pushes development. Fetch origin/development and origin/main before building; build on the current head, never on a stale clone. Main stays untouched, PR #1 HOLD.',
    gate: 'main untouched; execution DISABLED' },
  { n: 2, id: 'check-repo-duplicates', step: 'Check the repo first so nothing duplicates',
    detail: "Exact search in src/ for each named town: town: '<Town Name>'. A town already built is never rebuilt under the same name.",
    gate: '0 hits required for every name that ships' },
  { n: 3, id: 'substitute-variants', step: 'Substitute North/South variants, verified 0',
    detail: 'When a named town is already built, substitute a North/South (then East/West) variant and verify the variant itself is 0 hits before using it. Report how many of the 20 were already built and what they became.',
    gate: 'every substituted variant verified 0 hits' },
  { n: 4, id: 'twenty-at-a-time', step: '20 towns at a time',
    detail: 'Owner ruling Jan 1, 2027: towns build 20 at a time. One batch = 20 towns, one region/country run at a time (e.g. east coast south to north), so counts stay exact: 20 x 21 enterable, 20 x 12 exterior, 20 x 3 platforms.',
    gate: 'batch is exactly 20 towns' },
  { n: 5, id: 'lane-build', step: 'Lane build in its own worktree, no push',
    detail: 'Each batch builds in a detached worktree on current origin/development: src/town-batch-<series>-<date>.ts + scripts/town-batch-<series>-<date>-test.mjs, staged under ~/workspace/lanes-<lane>-<date>/. The lane never pushes and never saves to Drive/email.',
    gate: 'lane reports counts/test/files only' },
  { n: 6, id: 'lane-test', step: 'Lane test green, read the actual output',
    detail: 'Run the batch test standalone and read the pass/fail text itself (a piped tail masks the exit code). Lane counts are provisional until integration dedupe and recount on the integrated head.',
    gate: 'test exit 0, 0 fail, read directly' },
  { n: 7, id: 'integrate-fetch-first', step: 'Integrate on current head, fetch first again',
    detail: 'Integrator fetches again (head may have moved), copies only the lane files into a fresh integration worktree on origin/development, reruns the lane tests there.',
    gate: 'only the lane files added, nothing overwritten' },
  { n: 8, id: 'build', step: 'Full build',
    detail: 'NODE_OPTIONS=--max-old-space-size=3072 npm run build; read the real exit code. Restore icons/ if the build touched it. Heavy checks run once at integration, not across parallel lanes.',
    gate: 'build exit 0' },
  { n: 9, id: 'smoke', step: 'Route smoke 92/92',
    detail: 'NODE_PATH=$HOME/workspace/tools/jsdomtest/node_modules node scripts/route-smoke-test.mjs; the text "92/92 checks passed" must be read, not assumed from the chain.',
    gate: 'smoke 92/92 checks passed' },
  { n: 10, id: 'push-development-only', step: 'Push development only',
    detail: 'Stage exactly the batch files (text only, no node_modules symlink, no sync JSON) and push to development with a message carrying the new counts, build/smoke result, main untouched, execution DISABLED, no Drive/email save until 97%. A runtime approval card may appear; that is not the owner withholding approval.',
    gate: 'development only; never main, never force-push' },
  { n: 11, id: 'verify-remote', step: 'Verify remote, then sync record + memory',
    detail: 'Fetch and confirm the new head and that main did not move. Only then write the snapshot sync record for the staged files and append the memory note with head + counts. A failed/uncertain push never advances the record — verify what actually landed before retrying.',
    gate: 'remote verified before sync record' },
  { n: 12, id: 'clean-and-next', step: 'Clean worktrees, spawn the next batch',
    detail: 'Remove lane/integration worktrees, prune, then spawn the next 20 towns (and the alternating sweep/profiles lane). Build silently; surface only completion, a genuine gate, an unavoidable owner tap, or a decision only the owner can make.',
    gate: 'no scratch left to choke the next batch' },
];

/* ------------------------------------------------------------------ */
/* 2. Categories — imported, never retyped.                            */
/* ------------------------------------------------------------------ */

export const TOWN_ENTERABLE_CATEGORIES = ENTERABLE_PLACE_CATEGORIES.map((c) => ({
  id: c.id, label: c.label, botCreator: c.botCreator,
  entryRule: c.entryRule, exactSourceNeeded: c.exactSourceNeeded,
  reconstructionRule: c.reconstructionRule, refusal: c.refusal,
}));

export const TOWN_EXTERIOR_CATEGORIES = EXTERIOR_HUNT_CATEGORIES.map((c) => ({
  id: c.id, label: c.label, hunt: c.hunt,
  lawfulSources: c.lawfulSources, refused: c.refused,
  floorplanRule: c.floorplanRule,
}));

/** Exterior platforms are official-link only. Each town carries the
 *  3 platforms for its country (e.g. US: zillow/redfin/realtor;
 *  Sri Lanka batches: LankaPropertyWeb/ikman/House.lk as local defs).
 *  Search happens on the official site; no listing, price or photo
 *  is copied into MTI6. Rate/limit UNKNOWN until measured. */
export const TOWN_PLATFORM_RULE = {
  perTown: 3,
  use: 'OFFICIAL_LINK_ONLY' as const,
  rateLimit: 'UNKNOWN' as const,
  limitLeft: 'UNKNOWN' as const,
  registry: EXTERIOR_PLATFORMS.map((p) => ({ id: p.id, provider: p.provider, url: p.url })),
  rule: 'Official https link-out only; no scraping past rules, no copied listing photos/plans/prices, no private-home interiors.',
};

/* ------------------------------------------------------------------ */
/* 3. Counts per town and per batch.                                   */
/* ------------------------------------------------------------------ */

export const TOWN_COUNTS = {
  townsPerBatch: 20,
  perTown: {
    enterable: ENTERABLE_PLACE_CATEGORIES.length, // 21
    exterior: EXTERIOR_HUNT_CATEGORIES.length, // 12
    platforms: TOWN_PLATFORM_RULE.perTown, // 3
    totalRows:
      ENTERABLE_PLACE_CATEGORIES.length +
      EXTERIOR_HUNT_CATEGORIES.length +
      TOWN_PLATFORM_RULE.perTown, // 36
    // townCount UNKNOWN on every enterable + exterior row: 21 + 12.
    countsUnknown:
      ENTERABLE_PLACE_CATEGORIES.length + EXTERIOR_HUNT_CATEGORIES.length, // 33
  },
  perBatch: {
    towns: 20,
    enterableRows: 20 * ENTERABLE_PLACE_CATEGORIES.length, // 420
    exteriorRows: 20 * EXTERIOR_HUNT_CATEGORIES.length, // 240
    platformRows: 20 * TOWN_PLATFORM_RULE.perTown, // 60
    // 420 enterable UNKNOWN + 240 exterior UNKNOWN = 660.
    townCountsUnknown:
      20 * (ENTERABLE_PLACE_CATEGORIES.length + EXTERIOR_HUNT_CATEGORIES.length),
    verified: 0,
    connected: 0,
    live: 0,
  },
  rule: 'Counts UNKNOWN until a lawful measured source is on record — unmeasured is UNKNOWN, never zero; absence never renders green.',
};

/* ------------------------------------------------------------------ */
/* 4. Labels — the only words a town row may carry.                    */
/* ------------------------------------------------------------------ */

export interface TownLabelRule { label: string; meaning: string; when: string }

export const TOWN_LABELS: TownLabelRule[] = [
  { label: 'RECONSTRUCTION',
    meaning: 'Bot-built wisely from footprint/type, labelled in the info. Not exact, never presented as the real place.',
    when: 'Default for every public enterable/exterior pattern row with no verified source on record (420/420 per batch today).' },
  { label: 'VERIFIED',
    meaning: 'Exact from a verified source on record, with provenance.',
    when: 'Only with a verified source + public/owner consent via enterableInfoLabel. Honestly 0 per town and per batch today; identity/name matching alone never promotes a row.' },
  { label: 'NO_DATA',
    meaning: 'Refused / unknown. Private and restricted interiors, unmeasured counts, and every fallback chain end here.',
    when: 'Private/restricted without owner-provided verified source (420/420 private rows refused per batch); camera counts without picker evidence; fallback always ends NO_DATA.' },
  { label: 'FICTIONAL',
    meaning: 'Game/story place, fictional in every mode.',
    when: 'Only for invented game/story places; never for a real town row.' },
  { label: 'LIVE',
    meaning: 'Real movement/feed, proven by a dated probe.',
    when: 'LIVE only on a dated probe of a public lawful feed. Live is 0 in every town batch; a catalog row, a schedule or a satellite image is never LIVE.' },
  { label: 'SCHEDULED',
    meaning: 'Position estimated from a timetable/route, not tracked.',
    when: 'Planes/boats/trains/transit playback from published schedules, labelled "SCHEDULED — position estimated from timetable, not tracked". No timetable, no icon.' },
  { label: 'SIMULATION',
    meaning: 'In-platform simulation only, labelled as such.',
    when: 'Locked/after-hours entry of a reconstruction inside the platform (avatar in sim). Never real break-in, lockpicking, trespass or instructions for them; real private interiors stay NO_DATA and real locked stays locked.' },
];

/* ------------------------------------------------------------------ */
/* 5. Standing town rules.                                             */
/* ------------------------------------------------------------------ */

export const TOWN_BUILD_RULES = [
  'CHECK THE REPO FIRST: exact town search, duplicates substituted with North/South variants verified 0 hits; nothing duplicates.',
  '20 TOWNS AT A TIME: 21 enterable + 12 exterior + 3 platforms per town; batch 420 / 240 / 60; counts UNKNOWN 660, never zero-for-absence.',
  'LABELS ONLY VIA enterableInfoLabel: RECONSTRUCTION labelled in info; VERIFIED honestly 0 until a verified source is on record; private/restricted NO_DATA refused.',
  'NO INVENTED PLACES: no invented places, listings, prices, photos, menus, inventory or occupants. Exact only when VERIFIED, otherwise bot-built and labelled.',
  'EXTERIOR OFFICIAL-LINK ONLY: 3 country platforms per town, search on the official site, nothing copied into MTI6, rate/limit UNKNOWN.',
  'CAMERAS country -> region -> town: lawful hunts only (official traffic/transport/city public feeds, link-out until rights recorded); transit public exterior only; never private CCTV, residential/doorbell, enforcement/plate/face, credential-gated feeds or scraped streams; people anonymous; town counts UNKNOWN without picker evidence.',
  'NEIGHBORHOODS WHOLE COMMUNITY: ghetto to suburbs, projects to penthouses, nothing left out; respectful, no poverty tourism, people anonymous, badge every visual (AUTHENTIC / LIVE / AI-GENERATED / AI-ENHANCED / RECONSTRUCTION / UNVERIFIED).',
  'LIVE ONLY ON DATED PROBE; SCHEDULED labelled estimated-from-timetable; SIMULATION only for locked places in-platform; satellite is dated, never real-time.',
  'LAWFUL SOURCES ONLY: official sources before permitted public collection, provenance on every record; no CAPTCHA/auth/paywall bypass, no ToS evasion, no private harvesting; sites not known to scam people — if they are pulling scams, we are out.',
  'Fallback always ends NO_DATA; canExecute false; execution DISABLED; bots discover/rank/explain/prepare, the owner approves and signs.',
] as const;

/* ------------------------------------------------------------------ */
/* 6. Worked example — Union Square, New York City, one town through   */
/*    the full method. Example only: not a landed town (see header).   */
/* ------------------------------------------------------------------ */

const FB = ['official-open-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'];
const CAM_FB = ['official public feed with recorded licence', 'official portal LINK_OUT', 'catalog row UNMEASURED', 'NO_DATA'];
const EXCLUSIONS = 'Never hunt: private CCTV, residential/doorbell, enforcement/plate/face, credential-gated feeds, scraped HLS/RTSP.';

export const UNION_SQUARE_EXAMPLE = (() => {
  const def = {
    id: 'union-square-nyc',
    town: 'Union Square',
    area: 'Neighborhood',
    region: 'New York',
    country: 'United States of America',
    platformIds: ['zillow', 'redfin', 'realtor'],
    lawfulSources:
      'Official venue/agency public map or plan, NYC open data / Union Square data where published, OSM/Overture footprints — provenance recorded per place; whole community ghetto to suburbs, respectful, no poverty tourism.',
    cameraHunts: [
      'NYSDOT / 511NY official traffic cameras — link-out only until rights recorded; enforcement cameras never hunted.',
      'Union Square public transport public exterior webcams only — never platform CCTV.',
      'City/county official public webcams only, licence recorded per feed.',
    ],
  };
  const countryRow = WORLD_CAM_ROWS.find((r) => r.country === def.country) ?? null;
  return {
    workedExample: true as const,
    landedTown: false as const,
    repoState:
      "Checked at development a723213 (Jan 2, 2027): exact search town: 'Union Square' and plain 'Union Square' = 0 hits in src/, docs/ and scripts/. Union Square is NOT in the platform yet; this is the method worked through on it, ready to ship in a future 20-town batch (e.g. the east-coast series reaching New York) with no substitution needed.",
    ...def,
    pickerPath: [def.country, def.region, def.town],
    enterable: ENTERABLE_PLACE_CATEGORIES.map((c) => {
      const pattern = enterableInfoLabel({ categoryId: c.id });
      const priv = enterableInfoLabel({ categoryId: c.id, sensitivity: 'PRIVATE' });
      return {
        townId: def.id, categoryId: c.id, label: c.label, botCreator: c.botCreator,
        townCount: 'UNKNOWN' as const, patternLabel: pattern.label, patternReason: pattern.reason,
        privateLabel: priv.label, exactSourceNeeded: c.exactSourceNeeded,
        huntOwed: `${def.town} ${c.label}: lawful public source hunt owed before any exact/VERIFIED claim; until then bot-built RECONSTRUCTION labelled in info.`,
        lawfulSources: def.lawfulSources, fallback: FB, canExecute: false as const,
      };
    }),
    exterior: EXTERIOR_HUNT_CATEGORIES.map((c) => ({
      townId: def.id, categoryId: c.id, label: c.label,
      townCount: 'UNKNOWN' as const, buildingCount: 'UNKNOWN' as const,
      huntOwed: `${def.town} ${c.label}: ${c.hunt}`,
      lawfulSources: `${c.lawfulSources} ${def.town}: ${def.lawfulSources}`,
      refused: c.refused, floorplanRule: c.floorplanRule,
      fallback: c.fallback, canExecute: false as const,
    })),
    platforms: def.platformIds.map((pid) => {
      const p = EXTERIOR_PLATFORMS.find((x) => x.id === pid);
      if (!p) throw new Error(`unknown platform ${pid}`);
      return {
        id: p.id, provider: p.provider, town: `${def.town}, ${def.country}`,
        use: 'OFFICIAL_LINK_ONLY' as const, url: p.url,
        rateLimit: 'UNKNOWN' as const, limitLeft: 'UNKNOWN' as const,
        note: `${p.note} ${def.town} search happens on the official site; no listing, price or photo copied into MTI6.`,
        canExecute: false as const,
      };
    }),
    cameras: {
      path: [def.country, def.region, def.town],
      townState: 'GAP_HUNT_OWED' as const,
      countryCoverage: countryRow
        ? { cls: countryRow.cls, provider: countryRow.provider, note: countryRow.note }
        : { cls: 'NO_DATA_GAP', provider: 'UNKNOWN', note: `No ${def.country} coverage row on record.` },
      hunts: def.cameraHunts, exclusions: EXCLUSIONS,
      pickerGapHunts: CAMERA_GAP_HUNTS.filter((h) => h.id.startsWith('gap-picker')).map((h) => h.id),
      fallback: CAM_FB, canExecute: false as const,
    },
    canExecute: false as const,
  };
})();

/** Example camera counts only from injected picker evidence. */
export function unionSquareCameraCounts(model?: CamerasPlacePickerModel | null) {
  const def = UNION_SQUARE_EXAMPLE;
  const country = model?.countries.find((c) => c.name === def.country);
  const region = country?.states.find((s) => s.name === def.region);
  const town = region?.towns.find((t) => t.town.town === def.town);
  if (!town) {
    return {
      wired: 'UNKNOWN' as const, catalog: 'UNKNOWN' as const,
      faded: 'UNKNOWN' as const, gap: 'UNKNOWN' as const,
      source: `No ${def.town} town node in picker model / none injected: counts UNKNOWN (never zero-for-absence), hunt owed.`,
    };
  }
  const c = town.countsByMedia['live-cameras'];
  return {
    wired: c.wired, catalog: c.catalog, faded: c.faded, gap: c.gap,
    source: `Derived from injected cameras-place-picker model for ${def.town}.`,
  };
}

export function townBuildMethodCounts() {
  const t = UNION_SQUARE_EXAMPLE;
  const labelSplit: Record<EnterableInfoLabel, number> = {
    VERIFIED: 0, RECONSTRUCTION: 0, FICTIONAL: 0, NO_DATA: 0,
  };
  let privateRefused = 0, unknown = 0;
  for (const r of t.enterable) {
    labelSplit[r.patternLabel]++;
    if (r.privateLabel === 'NO_DATA') privateRefused++;
    if (r.townCount === 'UNKNOWN') unknown++;
  }
  unknown += t.exterior.filter((r) => r.townCount === 'UNKNOWN').length;
  return {
    pipelineSteps: TOWN_PIPELINE.length,
    enterableCategories: TOWN_ENTERABLE_CATEGORIES.length,
    exteriorCategories: TOWN_EXTERIOR_CATEGORIES.length,
    labels: TOWN_LABELS.length,
    rules: TOWN_BUILD_RULES.length,
    perTown: TOWN_COUNTS.perTown,
    perBatch: TOWN_COUNTS.perBatch,
    example: {
      town: t.town, landedTown: t.landedTown,
      enterableRows: t.enterable.length,
      exteriorRows: t.exterior.length,
      platformRows: t.platforms.length,
      labelSplit, privateRefused, verifiedToday: labelSplit.VERIFIED,
      countsUnknown: unknown,
    },
    connected: 0, live: 0, execution: TOWN_BUILD_METHOD_EXECUTION,
  };
}

export function townBuildMethodProblems(): string[] {
  const out: string[] = [];
  if (TOWN_ENTERABLE_CATEGORIES.length !== 21) out.push('enterable categories must be 21');
  if (TOWN_EXTERIOR_CATEGORIES.length !== 12) out.push('exterior categories must be 12');
  if (TOWN_COUNTS.perTown.totalRows !== 36) out.push('per-town rows must be 21+12+3=36');
  if (TOWN_COUNTS.perTown.countsUnknown !== 33) out.push('per-town counts UNKNOWN must be 33');
  if (TOWN_COUNTS.perBatch.enterableRows !== 420) out.push('batch enterable must be 420');
  if (TOWN_COUNTS.perBatch.exteriorRows !== 240) out.push('batch exterior must be 240');
  if (TOWN_COUNTS.perBatch.platformRows !== 60) out.push('batch platforms must be 60');
  if (TOWN_COUNTS.perBatch.townCountsUnknown !== 660) out.push('batch counts UNKNOWN must be 660');
  if (TOWN_COUNTS.perBatch.verified !== 0) out.push('batch VERIFIED honestly 0');
  const stepIds = new Set(TOWN_PIPELINE.map((s) => s.id));
  if (stepIds.size !== TOWN_PIPELINE.length) out.push('pipeline step ids unique');
  for (const need of ['fetch-first', 'check-repo-duplicates', 'substitute-variants',
    'twenty-at-a-time', 'lane-build', 'lane-test', 'integrate-fetch-first',
    'build', 'smoke', 'push-development-only', 'verify-remote', 'clean-and-next'])
    if (!stepIds.has(need)) out.push(`pipeline missing ${need}`);
  for (const need of ['RECONSTRUCTION', 'VERIFIED', 'NO_DATA', 'FICTIONAL', 'LIVE', 'SCHEDULED', 'SIMULATION'])
    if (!TOWN_LABELS.some((l) => l.label === need)) out.push(`label missing ${need}`);

  const t = UNION_SQUARE_EXAMPLE;
  if (t.landedTown !== false) out.push('Union Square example must not claim landed');
  if (new Set(t.enterable.map((r) => r.categoryId)).size !== ENTERABLE_PLACE_CATEGORIES.length)
    out.push('example enterable categories not exactly once');
  if (new Set(t.exterior.map((r) => r.categoryId)).size !== EXTERIOR_HUNT_CATEGORIES.length)
    out.push('example exterior categories not exactly once');
  if (t.platforms.length !== 3) out.push('example platforms must be 3');
  for (const r of t.enterable) {
    if (r.townCount !== 'UNKNOWN') out.push(`example/${r.categoryId}: count UNKNOWN until measured`);
    if (r.patternLabel === 'VERIFIED') out.push(`example/${r.categoryId}: VERIFIED without source`);
    if (r.privateLabel !== 'NO_DATA') out.push(`example/${r.categoryId}: private must refuse NO_DATA`);
    if (r.fallback[r.fallback.length - 1] !== 'NO_DATA') out.push(`example/${r.categoryId}: fallback NO_DATA`);
    if (r.canExecute !== false) out.push(`example/${r.categoryId}: canExecute false`);
  }
  for (const r of t.exterior) {
    if (r.townCount !== 'UNKNOWN' || r.buildingCount !== 'UNKNOWN')
      out.push(`example/${r.categoryId}: exterior counts UNKNOWN`);
    if (!r.floorplanRule.includes('RECONSTRUCTION'))
      out.push(`example/${r.categoryId}: reconstruction label required`);
    if (r.fallback[r.fallback.length - 1] !== 'NO_DATA' || r.canExecute !== false)
      out.push(`example/${r.categoryId}: fallback/execute honest`);
  }
  for (const p of t.platforms) {
    if (p.use !== 'OFFICIAL_LINK_ONLY' || !p.url.startsWith('https://'))
      out.push(`example/${p.id}: official https link-out only`);
    if (p.rateLimit !== 'UNKNOWN' || p.limitLeft !== 'UNKNOWN')
      out.push(`example/${p.id}: rate/limit UNKNOWN honest`);
  }
  const cam = unionSquareCameraCounts(null);
  if (cam.wired !== 'UNKNOWN' || cam.gap !== 'UNKNOWN')
    out.push('example camera counts UNKNOWN without picker evidence');
  if (JSON.stringify(t.cameras.path) !== JSON.stringify([t.country, t.region, t.town]))
    out.push('example camera path country -> region -> town');
  if (t.cameras.fallback[t.cameras.fallback.length - 1] !== 'NO_DATA')
    out.push('example camera fallback NO_DATA');
  if (!t.cameras.hunts.length || !/private CCTV/.test(t.cameras.exclusions))
    out.push('example camera hunts + exclusions required');
  if (t.canExecute !== false) out.push('example canExecute false');
  if (townBuildMethodCanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}
