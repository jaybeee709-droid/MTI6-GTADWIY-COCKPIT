/* API panel truth checker (Wave 2 C2, 2026-12-15).
 * Pins the panel denominator by NAME, not by arithmetic:
 * exactly the 84 keyless provider names (Tiers 1-14 x 6) plus
 * exactly the 7 keyed-seam names, disjoint, keyed outside the
 * keyless total. Pins the 90-vs-91 trap: the assigned-
 * principal registry is 91 entries / 82 wired (catalog parts
 * 19 + 49 + 23 = 91, wired:true 19 + 43 + 20 = 82; living
 * docs corrected from the stale "registry (90)" 2026-12-15,
 * derivation pinned below), and 84 + 7 also equals
 * 91 — a coincidence of two different universes, never a
 * citable panel total. Tier 15 candidates (6, NOT_CONNECTED)
 * are in neither name set. No network. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const M = await loadBundled(
  'packages/knowledge-data/src/api-tier-metadata.ts', 'api-tier-metadata-panel-truth');
const R = await loadBundled(
  'packages/knowledge-data/src/api-registry-core.ts', 'api-registry-core-panel-truth');
const C = await loadBundled(
  'packages/knowledge-data/src/api-tier15-candidates.ts', 'api-tier15-candidates-panel-truth');
const { check, report } = makeChecks('API panel truth (84 + 7 names)');

const keyless = M.API_TIER_PROVIDERS.flatMap((t) => t.providers);
const keyed = M.KEYED_SEAMS;

check('84 keyless names: Tiers 1-14 x 6, ids + names unique',
  keyless.length === 84 && M.API_TIER_KEYLESS_COUNT === 84
  && M.API_TIER_PROVIDERS.every((t, i) => t.tier === i + 1 && t.providers.length === 6)
  && new Set(keyless.map((p) => p.id)).size === 84
  && new Set(keyless.map((p) => p.name)).size === 84);
check('7 keyed-seam names exact, outside the 84',
  keyed.length === 7 && M.API_TIER_KEYED_COUNT === 7
  && keyed.map((s) => s.id).join(',') ===
    'lifi,relay,openaq,nasa-firms,coinmarketcap,helius,locationiq'
  && new Set(keyed.map((s) => s.name)).size === 7);
check('84 and 7 disjoint by id and by name (names only, no overlap)',
  keyed.every((s) => !keyless.some((p) => p.id === s.id || p.name === s.name)));
check('Tier 15 candidate names in neither set (NOT_CONNECTED, uncounted)',
  C.TIER15_CANDIDATES.length === 6
  && C.TIER15_CANDIDATES.every((c) => c.status === 'NOT_CONNECTED'
    && !keyless.some((p) => p.id === c.id || p.name === c.name)
    && !keyed.some((s) => s.id === c.id || s.name === c.name)));

const panel = readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8');
check('web panel header derives 84 from TIER1..14 lengths, not a literal total',
  panel.includes('TIER1_PROVIDERS.length') && panel.includes('TIER14_PROVIDERS.length')
  && panel.includes('GOVERNED KEYLESS PROVIDERS')
  && !/\b91\s+(GOVERNED|keyless|providers)/i.test(panel)
  && !panel.includes('84 + 7'));
check('web panel keyed section: names from KEYED_SEAMS only, not counted in keyless',
  panel.includes('KEYED_SEAMS.map') && panel.includes('seamDef.name')
  && panel.includes('Not counted in the'));
check('web panel cards: 86 = 84 keyless cards + OpenAQ + NASA FIRMS seam cards',
  (panel.match(/<Card title=/g) ?? []).length === 86
  && panel.includes('OPENAQ STATIONS (KEYED SEAM)')
  && panel.includes('NASA FIRMS FIRE DETECTIONS (KEYED SEAM)'));
check('web panel mounts no Tier 15 candidate',
  !panel.includes('TIER15') && !panel.includes('tier15'));

const mobile = readFileSync('mobile/src/components/ApiTierPanel.tsx', 'utf8');
check('mobile panel reads same shared counts (84 + 7 names home, Tiers 1-14)',
  mobile.includes('API_TIER_KEYLESS_COUNT') && mobile.includes('API_TIER_KEYED_COUNT')
  && mobile.includes('Tiers 1–14') && !mobile.includes('TIER15'));

// 90 vs 91: three denominators, never conflated.
check('registry denominator is 91 entries / 82 wired (not 90, not the panel)',
  R.API_REGISTRY.length === 91
  && R.API_REGISTRY.filter((e) => e.wired).length === 82
  && R.API_REGISTRY.length !== M.API_TIER_KEYLESS_COUNT);
check('84 + 7 = 91 is arithmetic coincidence only, never cited as a total',
  M.API_TIER_KEYLESS_COUNT + M.API_TIER_KEYED_COUNT === R.API_REGISTRY.length
  && !panel.includes('91 GOVERNED'));

// Living docs carry the measured registry count + derivation;
// dated historical docs keep at-base bodies under a superseded
// banner (COUNTS-REFRESH policy), so only living docs are pinned
// free of the stale claim here. The stale string may appear in
// a living doc only as the named correction, never as the count.
for (const docPath of [
  'docs/COUNTS-REFRESH-2026-12-15.md',
  'docs/HANDOFF-2026-12-15-NEXT-STACK.md',
  'docs/START-HERE-2026-12-14.md',
  'docs/API-TIER15-WIRING-MAP-2026-12-15.md',
]) {
  const doc = readFileSync(docPath, 'utf8').replace(/\s+/g, ' ');
  check(`${docPath}: registry 91/82 with derivation, no stale 90 claim`,
    (doc.includes('91 entries / 82 wired')
      || doc.includes('registry (91 entries), and wired (82)'))
    && doc.includes('19 + 49 + 23') && doc.includes('19 + 43 + 20'));
  check(`${docPath}: stale 90 named only as corrected, if at all`,
    !/Not the 90-provider registry|registry \(90\), and wired/.test(doc));
}

check('mobile panel complete: closes JSX/function (was truncated at 036c1a6)',
  mobile.trimEnd().endsWith('});')
  && mobile.includes('export default function ApiTierPanel()')
  && mobile.includes('API_TIER_PROVIDERS.map')
  && mobile.includes('KEYED_SEAMS.map'));
check('mobile panel metadata only: no fetch/effect, health UNKNOWN, env names only',
  !/fetch\(|useEffect/.test(mobile)
  && mobile.includes('health here is UNKNOWN, never claimed live')
  && mobile.includes('state="UNKNOWN"')
  && mobile.includes('env var {s.envVar} (name only)')
  && mobile.includes('key state UNKNOWN on mobile'));

report();
