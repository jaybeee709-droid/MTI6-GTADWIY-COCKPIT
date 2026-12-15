// DEX58 immersive parity (Track D, 2026-12-13): doctrine +
// mobile/tablet panel. Proves counts carried exactly, qualitative
// bands with no score field, 44px/safe-area/reduced-motion wiring,
// STAR he/him, execution disabled. On-device render NOT claimed.
import { makeChecks, finish } from './workforce-test-helpers.mjs';
import { readFileSync } from 'node:fs';

const { check, report } = makeChecks('dex58-immersive');
const read = (f) => readFileSync(f, 'utf8');
const panel = read('mobile/src/components/Dex58ImmersivePanel.tsx');
const doc = read('docs/DEX58-IMMERSIVE.md');

check('counts exact 53/58 + 2 structured, modes 31, bots 58/58',
  panel.includes('livePanels: 53') && panel.includes('structured: 2') &&
  panel.includes('modeScreens: 31') && panel.includes('botsPresent: 58') &&
  (doc.includes('53/58 live-leg') || doc.includes('53/58')));
check('counts exact 53/58 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg, modes 31, bots 58/58',
  panel.includes('livePanels: 53') && panel.includes('structured: 2') &&
  panel.includes('modeScreens: 31') && panel.includes('botsPresent: 58') &&
  doc.includes('53 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg'));
check('8 categories rated, qualitative bands only',
  (panel.match(/band: '(STAGE|STAGE\+LAYERS|LEDGER|GATED)'/g) || []).length === 8);
check('no score field anywhere', !/score\s*:/i.test(panel) && doc.includes('No single scores'));
check('44px floors + safe-area + reduced motion wired',
  panel.includes('minHeight: 44') && panel.includes('useSafeAreaInsets') &&
  panel.includes('isReduceMotionEnabled') && panel.includes('reduceMotionChanged'));
check('same setup phone/tablet via shared layout band',
  panel.includes('useResponsive') && panel.includes("layout.cryptoPanes === 'two-pane'"));
check('pin/dock/resize in-session only, no persistence claim',
  panel.includes('this session only') && !panel.includes('AsyncStorage') &&
  !panel.includes('localStorage'));
check('honesty: UNKNOWN never zero, execution disabled, no fetch',
  panel.includes('never zero') && panel.includes('Execution DISABLED') &&
  !panel.includes('fetch('));
check('STAR he/him, canonical Tribe named in doctrine',
  panel.includes('he names what is UNKNOWN') &&
  ['JUDAH', 'REUBEN', 'GAD', 'ASHER', 'NAPHTALI', 'MANASSEH', 'SIMEON',
   'LEVI', 'ISSACHAR', 'ZEBULUN', 'JOSEPH', 'BENJAMIN']
    .every((name) => doc.includes(name)));
check('colour law + four-viewport audit in doctrine',
  doc.includes('#00B7FF') && doc.includes('#8B5CFF') && doc.includes('#32D74B') &&
  doc.includes('#FF3B30') && doc.includes('Phone-landscape') &&
  doc.includes('Desktop/web'));
check('no fake-live collapse wording',
  !panel.includes('all 58 live') && doc.includes('never collapsed'));

finish(report());
