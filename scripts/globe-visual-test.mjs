// Lane P (2026-12-14): Globe visual — universe entry cards + header/core
// colour law. Source-contract checks only (no bundling): the cards quote
// measured pins distinctly (DEX 53 live-leg + 2 structured + 3
// gated/no-feed + 0 no-live-leg = 58, modes 31,
// bots 58/58, 7 ANGELS, wallet NOT_CONNECTED, encyclopedia UNVERIFIED),
// never use verified-green #32D74B for presence or alarm red, keep 44px
// touch targets in a 2-col phone grid; GlobeHeader imports/renders the
// cards and its OPEN EARNINGS is gold #D9A441 (value), not violet;
// WorldGlobe-core OPEN EARNINGS WORLD is gold, the top-left cluster
// wraps within the viewport, and no mic emoji remains.
// Run from the worktree root: node scripts/globe-visual-test.mjs
import { existsSync, readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { dex58Counts } = await loadBundled('src/dex58-immersive.ts', 'dex58-immersive-globe-visual');
const DEX = dex58Counts();

const { check, report } = makeChecks('Globe visual (Lane P)');
const read = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : '');
/* Colour-absence checks run on code, not prose: the cards' header
 * comment names #32D74B to document that it is deliberately unused. */
const stripComments = (s) =>
  s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
/* The button element carrying a label: text from its opening tag
 * (searched backwards) through the label itself. */
const buttonSegment = (src, label) => {
  /* Rendered label only: preceded by the button tag's closing '>',
   * not a mention in a header comment. */
  let at = -1;
  for (let i = src.indexOf(label); i !== -1; i = src.indexOf(label, i + 1)) {
    if (src.slice(0, i).trimEnd().endsWith('>')) { at = i; break; }
  }
  if (at === -1) return '';
  const open = src.lastIndexOf('<button', at);
  return src.slice(open === -1 ? Math.max(0, at - 600) : open, at + label.length);
};

/* GlobeUniverseCards: exists + measured pins, quoted distinctly */
const cardsPath = 'src/worlds/GlobeUniverseCards.tsx';
check('cards: GlobeUniverseCards.tsx exists', existsSync(cardsPath));
const cards = read(cardsPath);
const cardsCode = stripComments(cards);
/* Rendered headline/detail are templates over dex58Counts(), so pin
 * the derived values (53+2 of 58) plus the exact templates — a literal
 * '53/58 LIVE' never appears in source. */
check('cards: DEX 53/58 live headline', DEX.live === 53 && DEX.total === 58
  && cards.includes('headline: `${DEX.live}/${DEX.total} LIVE-LEG`'));
check('cards: +2 structured kept distinct', DEX.structured === 2
  && cards.includes('detail: `+${DEX.structured} structured'));
check('cards: modes 31', DEX.modes === 31 && cards.includes('modes ${DEX.modes}'));
check('cards: bots 58/58', DEX.bots === 58 && cards.includes('bots ${DEX.bots}/${DEX.total}'));
check('cards: 7 ANGELS derived', cards.includes('headline: `${APPROVED_ANGEL_IDS.length} ANGELS`'));
// Lane 4: counts DERIVED from registries — source must quote the
// derivation, never a hand-typed pin that can drift.
check('cards: DEX headline derived partition', cards.includes('${DEX.live}/${DEX.total} LIVE-LEG'));
check('cards: structured+gated kept distinct, derived', cards.includes('${DEX.structured} structured') && cards.includes('${DEX.gatedOrNoFeed} gated/no-feed'));
check('cards: modes derived', cards.includes('modes ${DEX.modes}'));
check('cards: bots derived', cards.includes('bots ${DEX.bots}/${DEX.total}'));
check('cards: ANGELS derived from approved registry', cards.includes('${APPROVED_ANGEL_IDS.length} ANGELS'));
check('cards: wallet NOT_CONNECTED', /WALLET[\s\S]{0,200}NOT_CONNECTED/.test(cards));
check('cards: encyclopedia UNVERIFIED', /ENCYCLOPEDIA[\s\S]{0,200}UNVERIFIED/.test(cards));

/* Colour law: no verified-green for presence, no alarm red */
check('cards: no #32D74B green in code', !/#32D74B/i.test(cardsCode));
check('cards: no red hex #FF3B30/#FF0000 in code',
  !/#FF3B30/i.test(cardsCode) && !/#FF0000/i.test(cardsCode));

/* Phone layout: 44px targets, 2-col grid */
check('cards: min-h-[44px] touch targets', cards.includes('min-h-[44px]'));
check('cards: grid-cols-2 phone grid', cards.includes('grid-cols-2'));

/* GlobeHeader: imports + renders cards, OPEN EARNINGS gold not violet */
const header = read('src/worlds/GlobeHeader.tsx');
check('header: imports GlobeUniverseCards',
  /import \{ GlobeUniverseCards \} from '\.\/GlobeUniverseCards'/.test(header));
check('header: renders <GlobeUniverseCards', /<GlobeUniverseCards[\s/>]/.test(header));
const headerEarnings = buttonSegment(header, 'OPEN EARNINGS');
check('header: OPEN EARNINGS gold #D9A441', headerEarnings.includes('#D9A441'));
check('header: OPEN EARNINGS not violet #8B5CFF', !/#8B5CFF/i.test(headerEarnings));

/* WorldGlobe-core: gold earnings entry, wrapping cluster, no mic emoji */
const core = read('src/worlds/WorldGlobe-core.tsx');
const coreEarnings = buttonSegment(core, 'OPEN EARNINGS WORLD');
check('core: OPEN EARNINGS WORLD gold #D9A441', coreEarnings.includes('#D9A441'));
check('core: cluster max-w-[calc(100vw-7rem)] flex-wrap',
  /max-w-\[calc\(100vw-7rem\)\] flex-wrap/.test(core));
check('core: no 🎙 emoji', !core.includes('🎙'));

finish(report);
