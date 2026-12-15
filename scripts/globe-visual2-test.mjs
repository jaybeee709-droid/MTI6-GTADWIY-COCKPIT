// Lane 28 (2026-12-15): Globe visual 2 — universe card status pills,
// orb state ring/label, PARTIAL amber everywhere, FUTURE dashed,
// recorded-focus violet treatment. Source-contract checks only.
// Run: node scripts/globe-visual2-test.mjs
import { existsSync, readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { dex58Counts } = await loadBundled('src/dex58-immersive.ts', 'dex58-immersive-globe-visual2');
const DEX = dex58Counts();

const { check, report } = makeChecks('Globe visual 2 (Lane 28)');
const read = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : '');
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

const cards = read('src/worlds/GlobeUniverseCards.tsx');
const cardsCode = strip(cards);
/* SRC GAP (flagged, not edited here): Lane 28 card redesign — status
 * pill per card, top-accent/shadow/press depth, GTADWIY PARTIAL card —
 * is NOT in GlobeUniverseCards.tsx at this base; cards carry tone +
 * accent border only. Pins below assert that rendered truth so the
 * gap stays explicit instead of claiming the redesign shipped. */
check('cards: no status pill rendered, tone only (SRC GAP vs Lane 28)', !cards.includes('card.status')
  && cards.includes("tone: 'live' | 'caution' | 'star' | 'value'")
  && cards.includes("headline: 'NOT_CONNECTED'") && cards.includes("detail: '28 families"));
check('cards: label + headline truncate, button min-w-0', cards.includes('tracking-widest truncate')
  && cards.includes('text-white truncate') && cards.includes('min-h-[44px] min-w-0'));
check('cards: accent border + gradient + hover/focus, no shadow/press (SRC GAP vs Lane 28)',
  cards.includes('borderColor: `${card.accent}55`')
  && cards.includes('bg-gradient-to-b from-[#0B1220] to-[#050505]')
  && cards.includes('hover:bg-[#00B7FF]/5')
  && cards.includes('focus-visible:outline focus-visible:outline-2')
  && !cards.includes('borderTopColor') && !cards.includes('active:scale-[0.98]'));
check('cards: colour law no green/red code', !/#32D74B/i.test(cardsCode)
  && !/#FF3B30/i.test(cardsCode) && !/#FF0000/i.test(cardsCode));
check('cards: pins intact 53/58+2 screens data', DEX.live === 53 && DEX.total === 58
  && DEX.structured === 2 && DEX.modes === 31 && DEX.bots === 58
  && cards.includes('headline: `${DEX.live}/${DEX.total} LIVE`')
  && cards.includes('detail: `+${DEX.structured} structured'));
check('cards: counts derived, no hand literals (Lane 4)', cards.includes('dex58Counts()')
  && cards.includes('CANONICAL_TRIBE.length') && cards.includes('APPROVED_ANGEL_IDS.length')
  && cards.includes('ENCYCLOPEDIA_COUNTS') && !/56\/58|2,784 RECORDS|'7 ANGELS'/.test(cardsCode));

const orb = read('src/worlds/GlobeViewModeOrb.tsx');
const orbCode = strip(orb);
check('orb: PARTIAL amber chip', /PARTIAL: 'border-\[#FFB020\]\/60 text-\[#FFB020\]'/.test(orb));
check('orb: no silver PARTIAL anywhere', !orbCode.includes('#C8CFD8'));
check('orb: FUTURE dashed chip + row', orb.includes("FUTURE: 'border-dashed")
  && orb.includes('border-dashed border-white/15'));
check('orb: state ring + micro-label + aria mode/state', orb.includes('STATE_RING')
  && orb.includes('{orbState}') && orb.includes('View mode:'));
check('orb: CUSTOM violet, open violet', orb.includes("CUSTOM: '#8B5CFF'")
  && orb.includes("open ? '#8B5CFF'"));
check('orb: sticky sheet header with plain counts', orb.includes('sticky top-0')
  && orb.includes('LIVE ·') && orb.includes('PARTIAL ·') && orb.includes('FUTURE'));
check('orb: future still no-op, 44px rows', orb.includes('canApplyGlobeMode')
  && orb.includes('does not change the map') && orb.includes('min-h-[44px]'));
check('orb: colour law no green/red code', !/#32D74B/i.test(orbCode)
  && !/#FF3B30/i.test(orbCode) && !/#FF0000/i.test(orbCode));

const depth = read('src/worlds/GlobeLivingDepth.tsx');
check('recorded focus: violet pill + not-live sublabel', depth.includes('RECORDED FOCUS')
  && depth.includes('Saved viewpoint — not live')
  && depth.includes('border-[#8B5CFF]/50'));
check('recorded focus: no pulse loop claim', !/animate-pulse/.test(strip(depth).split('RECORDED FOCUS ONLY')[1]?.slice(0, 900) ?? ''));

const mobile = read('mobile/src/components/GlobeViewModesPanel.tsx');
check('mobile: FUTURE dashed + PARTIAL caution + 44px token', mobile.includes("borderStyle: 'dashed'")
  && mobile.includes('statePartial') && mobile.includes('touch.min'));

check('cards: GTADWIY card absent from universe cards (SRC GAP vs Lane 28)',
  !cards.includes("id: 'gtadwiy'") && !cards.includes('FREE ROAM'));
check('orb: derivation globeType-aware (collision fix)', orb.includes('currentGlobeType')
  && orb.includes('candidates.find'));

finish(report);
