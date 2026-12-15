// Lane 4 (2026-12-15): Globe derived counts + LIVE definition +
// green-for-presence + Daily Victory border + 360px bubbles.
// Run: node scripts/globe-derived-test.mjs
import { existsSync, readFileSync } from 'node:fs';
import { makeChecks, loadBundled, finish } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('Globe derived (Lane 4)');
const read = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : '');
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

const modes = await loadBundled('packages/knowledge-data/src/globe-view-modes.ts', 'globe-view-modes-derived');
const census = modes.globeModeCensus();
check('modes census derived 28 = 6/12/10', census.total === 28 && census.live === 6 && census.partial === 12 && census.future === 10);
check('mode state == derived state for all (no drift)', modes.globeModeViolations().length === 0);
check('LIVE modes: unavailable empty, extras named notClaimed',
  modes.GLOBE_VIEW_MODES.filter((m) => m.state === 'LIVE')
    .every((m) => m.unavailable.length === 0 && (m.notClaimed?.length ?? 0) > 0));
check('PARTIAL modes: unavailable names NOT_CONNECTED',
  modes.GLOBE_VIEW_MODES.filter((m) => m.state === 'PARTIAL')
    .every((m) => m.unavailable.join(' ').includes('NOT_CONNECTED')));

const enc = await loadBundled('packages/knowledge-data/src/encyclopedia-core.ts', 'encyclopedia-core-derived');
check('encyclopedia counts derived: families/majors from registries, total = sum',
  enc.ENCYCLOPEDIA_COUNTS.families === enc.ENCYCLOPEDIA_FAMILIES.length
  && enc.ENCYCLOPEDIA_COUNTS.majors === enc.CANONICAL_60.length
  && enc.ENCYCLOPEDIA_COUNTS.total === enc.ENCYCLOPEDIA_COUNTS.families + enc.ENCYCLOPEDIA_COUNTS.majors
    + enc.ENCYCLOPEDIA_COUNTS.types + enc.ENCYCLOPEDIA_COUNTS.strategies
    + enc.ENCYCLOPEDIA_COUNTS.actions + enc.ENCYCLOPEDIA_COUNTS.subActions);

const cards = read('src/worlds/GlobeUniverseCards.tsx');
const cardsCode = strip(cards);
check('cards: all counts derived, intel line per card',
  cards.includes('dex58Counts()') && cards.includes('CANONICAL_TRIBE.length')
  && cards.includes('APPROVED_ANGEL_IDS.length') && cards.includes('ENCYCLOPEDIA_COUNTS')
  && (cards.match(/intel: 'Intel:/g) ?? []).length === 7
  && cards.includes('CAN_EXECUTE=false'));
check('cards: no hand count literals, single gold #D9A441, no green/red',
  !/56\/58|53\/58|2,784|'7 ANGELS'|'12 Tribe/.test(cardsCode)
  && !/#FFC94D|#32D74B|#FF3B30/i.test(cardsCode) && cardsCode.includes('#D9A441'));

const globeScope = ['src/worlds/GlobeInfrastructurePanel.tsx', 'src/worlds/GlobeSidebar-2.tsx',
  'src/worlds/GlobeViewModeOrb.tsx', 'src/worlds/PlanetaryControlCenter.tsx']
  .map((f) => strip(read(f))).join('\n');
check('green-for-presence absent in infra/sidebar/orb/PCC (cyan live)',
  !/#32D74B/i.test(globeScope) && globeScope.includes('#00B7FF'));
const golds = new Set((['src/worlds/GlobeUniverseCards.tsx', 'src/worlds/GlobeHeader.tsx']
  .map(read).join('\n') + read('packages/knowledge-data/src/globe-view-modes.ts'))
  .match(/#(?:D9A441|FFC94D|F2C14E|FFD700|E3B341)/gi)?.map((g) => g.toUpperCase()));
check('two golds unified: only #D9A441 in globe scope', golds.size === 1 && golds.has('#D9A441'));

const dv = strip(read('src/DailyVictoryPanel.tsx'));
check('Daily Victory green border/badge only when verified (FULL_CELEBRATION)',
  dv.includes("const verified = report.result === 'FULL_CELEBRATION'")
  && dv.includes("verified ? 'border-[#32D74B]/50")
  && !/border-\[#32D74B\][^']*'\s*:/.test(dv.replace("verified ? 'border-[#32D74B]/50 bg-[#32D74B]/10' : 'border-white/10 bg-[#151515]'", '')));

const depth = read('src/worlds/GlobeLivingDepth.tsx');
check('360px bubbles: half-viewport cap below sm, star lifted on mobile',
  depth.includes('max-w-[min(260px,calc(50vw-3.75rem))] sm:max-w-[260px]')
  && depth.includes("star: 'right-14 bottom-24 md:right-24 md:bottom-14'"));
check('360px arithmetic: left bubble ends < centre < right bubble starts',
  56 + (360 / 2 - 60) < 180 && 360 - 56 - (360 / 2 - 60) > 180);

const orb = read('src/worlds/GlobeViewModeOrb.tsx');
check('orb: notClaimed rendered NOT CLAIMED + intel line',
  orb.includes('NOT CLAIMED:') && orb.includes('Intel Fabric prepare-only'));
check('mobile: notClaimed rendered', read('mobile/src/components/GlobeViewModesPanel.tsx').includes('NOT CLAIMED:'));

finish(report);
