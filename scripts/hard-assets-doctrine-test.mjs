// Hard Assets doctrine + mobile/tablet parity + vault/holdings
// (2026-12-13). Proves: docs/HARD-ASSETS.md carries the full spec
// (Earnings branch, families/levels 1-10, dashboard, dealer engine
// prepare-only, World Engine Map vs Crypto Globe distinction,
// authenticity/compliance, tokenized-as-claim, profits-only rule,
// LIVE vs PLANNED honesty table with nothing self-declared LIVE);
// the Expo panel is mounted in Earnings with 7 sections, 44px
// targets, phone=tablet setup and honest NO_DATA states; the
// holdings form is owner-entered only, provenance-required,
// UNVERIFIED on entry, UNKNOWN never zero. On-device render proof
// remains Daniel's pending step and is NOT claimed here.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
import { readFileSync } from 'node:fs';

const { check, report } = makeChecks('hard-assets-doctrine');
const read = (f) => readFileSync(f, 'utf8');
const doc = read('docs/HARD-ASSETS.md');
const panel = read('mobile/src/components/HardAssetsPanel.tsx');
const earnings = read('mobile/src/screens/EarningsScreen.tsx');

// --- Doctrine completeness ---
for (const needle of [
  'branch of Earnings World',
  'World Engine Map',
  'Crypto Globe',
  'master map',
  'levels 1–10',
  'Dealer engine (prepare-only)',
  'OWNER APPROVAL',
  'Authenticity & compliance',
  'Tokenized hard assets',
  'digital claim',
  'physical in hand',
  'Profits-only rule',
  'verified profits',
  'only loss Daniel bears',
  'his own spending',
  'UNKNOWN is never zero',
  'No numeric scores',
  'UNVERIFIED stays UNVERIFIED',
  'LIVE vs PLANNED honesty table',
  'nothing self-declares',
  'Home safe',
  'Professional segregated',
  'Professional allocated',
  'unallocated claim',
  'owner-entered only',
  'full cost stack',
  'exit side',
  'Bot functions (prepare-only)',
  'Mobile / tablet parity',
  'Integration point',
]) {
  check(`doctrine covers: ${needle}`, doc.toLowerCase().includes(needle.toLowerCase()));
}
check('doctrine declares no capability LIVE',
  !/\|\s*\*\*LIVE\*\*/.test(doc) && doc.includes('NOT_CONNECTED') && doc.includes('PLANNED'));
check('doctrine forbids execution/distribution fabrication',
  doc.includes('DISABLED by design') && doc.includes('never distributed'));

// --- Shared-structure module (self-contained; integration point noted) ---
const ha = await loadBundled('mobile/src/data/hardAssets.ts', 'hard-assets');
check('7 sections in order',
  ha.HARD_ASSET_SECTIONS.join(',') === 'Overview,Metals,Gems,Dealers,Tokenized,Vault,Alerts');
check('6 families', ha.HARD_ASSET_FAMILIES.length === 6);
check('levels 1-10 ladder intact',
  ha.HARD_ASSET_LEVELS.length === 10 &&
  ha.HARD_ASSET_LEVELS.every((l, i) => l.level === i + 1));
check('no structural violations', ha.hardAssetViolations().length === 0,
  ha.hardAssetViolations().join('; '));
check('no section claims LIVE/VERIFIED',
  Object.values(ha.HARD_ASSET_SECTION_STATE).every(
    (s) => ['NOT_CONNECTED', 'UNKNOWN', 'UNVERIFIED'].includes(s.state)));
check('storage classes: home/segregated/allocated/UNKNOWN',
  ha.STORAGE_CLASSES.map((c) => c.id).join(',') ===
    'HOME_SAFE,PROFESSIONAL_SEGREGATED,PROFESSIONAL_ALLOCATED,UNKNOWN');

// --- Holdings form: owner-entered only, honest defaults ---
const good = ha.validateHoldingInput(
  { familyId: 'metals', itemLabel: 'Example label entered by owner', provenance: 'Owner statement' },
  '2026-12-13T00:00:00.000Z');
check('valid owner entry records UNVERIFIED + UNKNOWN defaults',
  good.ok && good.record.authenticity === 'UNVERIFIED' &&
  good.record.quantity === '' && good.record.locationLabel === 'UNKNOWN' &&
  good.record.insurance === 'UNKNOWN' && good.record.storageClass === 'UNKNOWN');
check('provenance required',
  !ha.validateHoldingInput({ familyId: 'metals', itemLabel: 'x', provenance: ' ' }).ok);
check('item label required',
  !ha.validateHoldingInput({ familyId: 'metals', itemLabel: '', provenance: 'y' }).ok);
check('unknown family refused',
  !ha.validateHoldingInput({ familyId: 'crypto', itemLabel: 'x', provenance: 'y' }).ok);
check('estimated quantity refused (UNKNOWN never faked)',
  !ha.validateHoldingInput(
    { familyId: 'gems', itemLabel: 'x', provenance: 'y', quantity: 'about 3' }).ok);
check('whole piece count accepted as owner-entered',
  ha.validateHoldingInput(
    { familyId: 'gems', itemLabel: 'x', provenance: 'y', quantity: '3' }).ok);

// --- Expo panel wiring + parity ---
check('panel mounted in EarningsScreen (branch, no new section)',
  earnings.includes("import HardAssetsPanel from '../components/HardAssetsPanel'") &&
  earnings.includes('<HardAssetsPanel />'));
check('panel uses shared responsive parity + 44px touch floor',
  panel.includes('useResponsive') && panel.includes('touch.min') &&
  panel.includes('layout.isTablet'));
check('panel renders all 7 sections from the single definition',
  panel.includes('HARD_ASSET_SECTIONS.map'));
check('panel honest NO_DATA / NOT_CONNECTED / UNKNOWN states',
  panel.includes('NO_DATA') && panel.includes('NOT_CONNECTED') && panel.includes('UNKNOWN'));
check('panel vault form: provenance + UNVERIFIED + UNKNOWN defaults',
  panel.includes('RECORD HOLDING (UNVERIFIED)') &&
  panel.includes('blank = UNKNOWN') &&
  panel.includes('validateHoldingInput'));
check('panel states profits-only + prepare-only + map distinction',
  panel.includes('verified profits') && panel.includes('Bots prepare only') &&
  panel.includes('World Engine Map') && panel.includes('Crypto Globe'));
check('panel seeds no holdings/prices/dealers (no fake data literals)',
  !/holdings:\s*\[\s*\{/.test(panel) && !/\$\d/.test(panel) &&
  !/spotPrice|dealerName|balance:/.test(panel));
check('panel has no numeric score / execution affordance',
  !/score\s*[:=]\s*\d/i.test(panel) && !/EXECUTE|BUY NOW|SELL NOW/.test(panel));

finish(report);
