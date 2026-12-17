/* API counts derivation checker (Wave 3 W3-2, 2026-12-15).
 * Three denominators, never conflated, all derived:
 *  - assigned-principal registry: API_REGISTRY.length (91) /
 *    wired:true (82) — the tier9-13 header comments said the
 *    stale 90; they now read 91-entry like tier14.
 *  - API panel: 84 keyless (Tiers 1-14 x 6, derived reduce) +
 *    7 keyed seams (KEYED_SEAMS.length), outside the 84.
 *  - Tier 15 candidates: 6, NOT_CONNECTED, in neither count.
 * Also pins the truncated-merge repairs: mobile CommandBar had
 * a duplicated unclosed searchLocalRecords + leftover hits JSX
 * and mobile StarCommandPanel an unclosed <Text> — both failed
 * to parse at 93890af while text-only checkers stayed green.
 * Both must parse, and CommandBar counts derive from
 * deepSearch indexed/totalHits, never literals. No network,
 * no signup, no keys, nothing connected. */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { loadBundled, makeChecks, ESBUILD } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('API counts derivation (91/82 vs 84+7, Tier15 NOT_CONNECTED)');

const R = await loadBundled('packages/knowledge-data/src/api-registry-core.ts', 'api-counts-registry');
const M = await loadBundled('packages/knowledge-data/src/api-tier-metadata.ts', 'api-counts-metadata');
const C = await loadBundled('packages/knowledge-data/src/api-tier15-candidates.ts', 'api-counts-tier15');
const G = await loadBundled('packages/knowledge-data/src/global-search.ts', 'api-counts-global-search');
const S = await loadBundled('packages/knowledge-data/src/star-command.ts', 'api-counts-star-command');

check('registry derived: 91 entries / 82 wired',
  R.API_REGISTRY.length === 91
  && R.API_REGISTRY.filter((e) => e.wired).length === 82);
check('panel derived: 84 keyless (14 tiers x 6) + 7 keyed seams separate',
  M.API_TIER_KEYLESS_COUNT === 84
  && M.API_TIER_KEYLESS_COUNT === M.API_TIER_PROVIDERS.reduce((n, t) => n + t.providers.length, 0)
  && M.API_TIER_KEYED_COUNT === 7 && M.API_TIER_KEYED_COUNT === M.KEYED_SEAMS.length);
check('Tier15 candidates: 6, all NOT_CONNECTED, in neither panel set',
  C.TIER15_CANDIDATES.length === 6
  && C.TIER15_CANDIDATES.every((c) => c.status === 'NOT_CONNECTED'
    && !M.API_TIER_PROVIDERS.some((t) => t.providers.some((p) => p.id === c.id))
    && !M.KEYED_SEAMS.some((s) => s.id === c.id)));

for (const n of [9, 10, 11, 12, 13, 14]) {
  const src = readFileSync(`src/live-data-tier${n}.ts`, 'utf8');
  check(`tier${n} header: 91-entry registry / 82-wired, no stale 90`,
    src.includes('91-entry registry / 82-wired count')
    && !src.includes('90-provider registry'));
}

// Search index denominator derives from the registry and is
// labelled registry, never panel (84+7 is a different surface).
const probe = G.deepSearch('zzz-no-such-record', []);
check('deepSearch indexed.api derives from API_REGISTRY.length (91)',
  probe.indexed.api === R.API_REGISTRY.length && probe.indexed.api !== M.API_TIER_KEYLESS_COUNT);
const apiHit = G.deepSearch(R.API_REGISTRY[0].name, []);
const apiGroup = apiHit.groups.find((g) => g.kind === 'api');
check('api search group labelled API Registry, provenance names not-panel',
  !!apiGroup && apiGroup.label === 'API Registry'
  && apiGroup.hits.every((h) => h.provenance.includes('not the panel count')));

// Truncated-merge repairs: both mobile components parse.
for (const f of ['mobile/src/components/CommandBar.tsx', 'mobile/src/components/StarCommandPanel.tsx']) {
  let parsed = true;
  try {
    execFileSync(ESBUILD, [f, '--loader:.tsx=tsx',
      `--outfile=${path.join(mkdtempSync(path.join(tmpdir(), 'api-counts-parse-')), 'parse.js')}`],
      { stdio: 'pipe' });
  } catch { parsed = false; }
  check(`${f} parses (truncated merge repaired)`, parsed);
}
const bar = readFileSync('mobile/src/components/CommandBar.tsx', 'utf8');
check('CommandBar: one searchLocalRecords, no orphan refs, counts derived',
  (bar.match(/export function searchLocalRecords/g) ?? []).length === 1
  && !bar.includes('CRYPTO_WORKSPACES') && !bar.includes('encyclopediaSearch')
  && !/^\s+hits\.map/m.test(bar)
  && bar.includes('deep.totalHits') && bar.includes('deep.indexed')
  && !bar.includes('90-provider'));
const mobilePanel = readFileSync('mobile/src/components/StarCommandPanel.tsx', 'utf8');
const webPanel = readFileSync('src/worlds/StarCommandPanel.tsx', 'utf8');
check('StarCommandPanel (web+mobile): counts via starCommandSummary, no literal census',
  mobilePanel.includes('starCommandSummary(') && webPanel.includes('starCommandSummary(')
  && !mobilePanel.includes('53/58') && !webPanel.includes('53/58'));
const cold = S.starCommandSummary({ presence: [], assignments: {}, missions: [] });
const angelsQuest = cold.quests.find((q) => q.id === 'angels');
check('angels quest total derives from APPROVED_ANGELS.length',
  !!angelsQuest && angelsQuest.total === cold.angels.approved
  && angelsQuest.recorded === cold.angels.approved);
check('star command honesty audit clean, workers 0 NOT_CONNECTED',
  S.starCommandHonestyViolations().length === 0
  && cold.workers.count === 0 && cold.workers.state === 'NOT_CONNECTED');

report();
